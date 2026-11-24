"""A single logical slot feeds one ordered, transactionally checkpointed projection."""

import json
from datetime import datetime, timezone
import os
import random
import threading
import time
import uuid
from contextlib import closing
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import psycopg2
from psycopg2 import sql
from psycopg2.extras import LogicalReplicationConnection, RealDictCursor
from pymongo.errors import ConnectionFailure, OperationFailure
from prometheus_client import Counter, Gauge, generate_latest, CONTENT_TYPE_LATEST

from connections import SLOT, mongo, postgres
from projection import FIELDS, change_values, document, position

ready = threading.Event()
readiness = Gauge("cdc_ready", "Projection has processed its startup barrier")
retries = Counter("cdc_retries", "Transient connection retries")
applied = Counter("cdc_transactions", "Committed source transactions applied")
retained = Gauge("cdc_retained_bytes", "Bytes retained by the slot")
checkpoint = Gauge("cdc_checkpoint", "Durable source WAL position")


last_applied = Gauge("cdc_last_applied_timestamp_seconds", "Last durable stream application")
lag = Gauge("cdc_transport_lag_bytes", "Current WAL minus confirmed feedback")
last_check = Gauge("cdc_last_reconciliation_passed", "Latest completed reconciliation (NaN before first run)")
snapshot_active = Gauge("cdc_snapshot_active", "Initial snapshot currently copying")
errors = Counter("cdc_processing_errors", "Worker processing errors")


def log_event(operation, outcome, *, level="INFO", **fields):
    print(
        json.dumps(
            {
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "severity": level,
                "service": "cdc-worker",
                "environment": os.environ.get("APP_ENV", "local"),
                "operation": operation,
                "outcome": outcome,
                **fields,
            }
        ),
        flush=True,
    )


class Health(BaseHTTPRequestHandler):
    def do_GET(self):
        metrics = self.path == "/metrics"
        self.send_response(200 if metrics or (self.path == "/ready" and ready.is_set()) else 503)
        self.send_header("Content-Type", CONTENT_TYPE_LATEST if metrics else "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(generate_latest() if metrics else str(ready.is_set()).encode())

    def log_message(self, *args):
        pass


def snapshot(replication, db, marker):
    replication.execute(f"CREATE_REPLICATION_SLOT {SLOT} LOGICAL wal2json EXPORT_SNAPSHOT")
    _, start, name, _ = replication.fetchone()
    with closing(postgres()) as source:
        source.set_session(isolation_level="REPEATABLE READ", readonly=True)
        with source.cursor() as control:
            control.execute(sql.SQL("SET TRANSACTION SNAPSHOT {}").format(sql.Literal(name)))
        with source.cursor(name="initial_rows", cursor_factory=RealDictCursor) as rows:
            rows.execute("SELECT " + ",".join(FIELDS) + " FROM timesheets ORDER BY id")
            while batch := rows.fetchmany(500):
                db.timesheet_projection.insert_many([document(r, position(start)) for r in batch])
    db.timesheet_projection.create_index([("user_id", 1), ("work_date", 1), ("project_id", 1)])
    db.checkpoints.insert_one({"_id": SLOT, "lsn": position(start), "ready": False, "marker": marker})
    return position(start)


def apply_transaction(session, db, changes, end):
    state = db.checkpoints.find_one({"_id": SLOT}, session=session)
    if state["lsn"] >= end:
        return
    for event in changes:
        table = event["table"]
        if event["schema"] != "public" or table not in ("timesheets", "cdc_barriers"):
            raise ValueError("Unexpected source relation")
        kind = event["kind"]
        if table == "cdc_barriers":
            if kind == "insert" and change_values(event)["id"] == state["marker"]:
                state["ready"] = True
        elif kind in ("insert", "update"):
            values = change_values(event)
            if kind == "update" and not set(FIELDS).issubset(values):
                # Logical decoding may omit unchanged externally toasted values.
                previous = db.timesheet_projection.find_one({"_id": values["id"]}, session=session)
                if previous is None:
                    raise ValueError("Partial update lacks a base record")
                values = previous | values
            row = document(values, end)
            db.timesheet_projection.replace_one({"_id": row["_id"]}, row, upsert=True, session=session)
        elif kind == "delete":
            keys = event["oldkeys"]
            source_id = dict(zip(keys["keynames"], keys["keyvalues"], strict=True))["id"]
            db.timesheet_projection.delete_one({"_id": source_id}, session=session)
        else:
            raise ValueError("Unsupported source operation")
    db.checkpoints.update_one({"_id": SLOT}, {"$set": {"lsn": end, "ready": state["ready"]}}, session=session)


def stream():
    with (
        closing(postgres(connection_factory=LogicalReplicationConnection)) as repl,
        mongo() as client,
        closing(postgres()) as control,
    ):
        db = client.timesheet
        cursor = repl.cursor()
        control.autocommit = True
        q = control.cursor()
        q.execute("select pg_try_advisory_lock(521910)")
        if not q.fetchone()[0]:
            raise RuntimeError("Another replication consumer owns the writer lock")
        q.execute("select confirmed_flush_lsn::text from pg_replication_slots where slot_name=%s", (SLOT,))
        slot = q.fetchone()
        state = db.checkpoints.find_one({"_id": SLOT})
        marker = str(uuid.uuid4())
        q.execute("select lineage::text,applied_lsn::text from cdc_feedback_guard where slot_name=%s", (SLOT,))
        guard = q.fetchone()
        if not slot and not state and not guard and db.timesheet_projection.estimated_document_count() == 0:
            snapshot_active.set(1)
            try:
                start = snapshot(cursor, db, marker)
            finally:
                snapshot_active.set(0)
            lineage = str(uuid.uuid4())
        elif slot and state and slot[0]:
            start = state["lsn"]
            if guard:
                if state.get("lineage") != guard[0] or position(guard[1]) > start:
                    raise RuntimeError("Projection lineage or durable checkpoint mismatch")
                lineage = guard[0]
            else:
                # Upgrade an existing projection only after a quiescent, field-for-field comparison.
                from reconcile import compare

                check = compare()
                if not check["stable"] or any(check[k] for k in ("missing", "extra", "incorrect")):
                    raise RuntimeError("Legacy checkpoint requires quiescent reconciliation")
                lineage = str(uuid.uuid4())
        else:
            raise RuntimeError("Slot and checkpoint mismatch; controlled rebuild required")
        if not guard:
            q.execute(
                "insert into cdc_feedback_guard values (%s,%s,%s)",
                (SLOT, lineage, f"{start >> 32:X}/{start & 0xFFFFFFFF:X}"),
            )
        db.checkpoints.update_one({"_id": SLOT}, {"$set": {"lineage": lineage, "marker": marker, "ready": False}})
        q.execute("insert into cdc_barriers values (%s)", (marker,))
        q.execute("delete from cdc_barriers where id=%s", (marker,))
        cursor.start_replication(
            slot_name=SLOT,
            start_lsn=start,
            decode=True,
            status_interval=5,
            options={"include-lsn": "1", "add-tables": "public.timesheets,public.cdc_barriers"},
        )
        with client.start_session() as session:

            def receive(msg):
                started = time.monotonic()
                event = json.loads(msg.payload)
                end = position(event["nextlsn"])
                session.with_transaction(lambda s: apply_transaction(s, db, event["change"], end))
                if event["change"]:
                    q.execute(
                        "update cdc_feedback_guard set applied_lsn=greatest(applied_lsn,%s::pg_lsn) where slot_name=%s and lineage=%s",
                        (event["nextlsn"], SLOT, lineage),
                    )
                    if q.rowcount != 1:
                        raise RuntimeError("Source feedback guard lost")
                msg.cursor.send_feedback(flush_lsn=end, force=True)
                if event["change"]:
                    log_event(
                        "replication",
                        "acknowledged",
                        correlationId=event["nextlsn"],
                        changes=len(event["change"]),
                        durationMs=round((time.monotonic() - started) * 1000, 2),
                    )
                checkpoint.set(end)
                applied.inc()
                last_applied.set_to_current_time()
                if not ready.is_set() and db.checkpoints.find_one({"_id": SLOT, "ready": True}):
                    ready.set()
                    readiness.set(1)

            cursor.consume_stream(receive)


def monitor():
    while True:
        try:
            with closing(postgres()) as conn, conn.cursor() as cur:
                cur.execute(
                    "select pg_wal_lsn_diff(pg_current_wal_lsn(),restart_lsn),pg_wal_lsn_diff(pg_current_wal_lsn(),confirmed_flush_lsn) from pg_replication_slots where slot_name=%s",
                    (SLOT,),
                )
                row = cur.fetchone()
                if row and row[0] is not None:
                    retained.set(float(row[0]))
                    lag.set(float(row[1]))
        except psycopg2.OperationalError:
            retained.set(float("nan"))
        try:
            with mongo() as client:
                status = client.timesheet.reconciliations.find_one({"_id": SLOT})
                last_check.set(int(status["passed"]) if status else float("nan"))
        except (ConnectionFailure, OperationFailure):
            last_check.set(float("nan"))
        time.sleep(10)


if __name__ == "__main__":
    threading.Thread(target=ThreadingHTTPServer(("0.0.0.0", 9101), Health).serve_forever, daemon=True).start()
    threading.Thread(target=monitor, daemon=True).start()
    for attempt in range(16):
        try:
            stream()
        except (psycopg2.OperationalError, ConnectionFailure, OperationFailure) as exc:
            ready.clear()
            readiness.set(0)
            errors.inc()
            retries.inc()
            log_event("replication", "retry", level="WARNING", error=type(exc).__name__, attempt=attempt + 1)
            time.sleep(random.uniform(1, min(30, 2 ** (attempt + 1))))
    raise SystemExit("Retry budget exhausted")
