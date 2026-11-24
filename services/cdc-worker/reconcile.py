"""Compare a stable source window with the projection and expose counts only."""

import json
import time
from contextlib import closing
from psycopg2.extras import RealDictCursor
from connections import SLOT, mongo, postgres
from projection import FIELDS, document
from comparison import differences


def compare():
    with closing(postgres()) as source, mongo() as client, source.cursor() as ctrl:
        ctrl.execute("select pg_current_wal_lsn()")
        before = ctrl.fetchone()[0]
        db = client.timesheet
        state = db.checkpoints.find_one({"_id": SLOT, "ready": True})
        if not state:
            raise RuntimeError("Projection not ready")
        with source.cursor(name="comparison", cursor_factory=RealDictCursor) as cur:
            cur.execute("select " + ",".join(FIELDS) + " from timesheets order by id")
            with db.timesheet_projection.find().sort("_id", 1).batch_size(500) as rows:
                result = differences((document(row, 0) for row in cur), (dict(row, lsn=0) for row in rows))
        ctrl.execute("select pg_current_wal_lsn()")
        result["stable"] = ctrl.fetchone()[0] == before and db.checkpoints.find_one({"_id": SLOT}) == state
        return result


if __name__ == "__main__":
    result = compare()
    valid = result["stable"] and not any(result[k] for k in ("missing", "extra", "incorrect"))
    with mongo() as client:
        client.timesheet.reconciliations.replace_one(
            {"_id": SLOT}, {"_id": SLOT, "passed": valid, "time": time.time(), **result}, upsert=True
        )
    print(json.dumps(result))
    raise SystemExit(0 if valid else 1)
