"""Run inside the isolated test worker. Interrupt the real Mongo transaction before checkpoint write."""

from unittest.mock import patch
from pymongo.synchronous.collection import Collection
from connections import mongo, SLOT
from worker import apply_transaction

with mongo() as client, client.start_session() as session:
    db = client.timesheet
    previous = db.timesheet_projection.find_one()
    checkpoint = db.checkpoints.find_one({"_id": SLOT})
    fields = {k: v for k, v in previous.items() if k not in ("_id", "lsn")}
    fields.update(id=previous["_id"], duration_minutes=previous["duration_minutes"] + 1)
    event = dict(
        schema="public",
        table="timesheets",
        kind="update",
        columnnames=list(fields),
        columnvalues=list(fields.values()),
    )
    try:
        with patch.object(
            Collection,
            "update_one",
            side_effect=RuntimeError("injected checkpoint failure"),
        ):
            session.with_transaction(
                lambda s: apply_transaction(s, db, [event], checkpoint["lsn"] + 1)
            )
    except RuntimeError as exc:
        assert str(exc) == "injected checkpoint failure"
    else:
        raise AssertionError("Expected the checkpoint operation to fail")
    assert db.timesheet_projection.find_one({"_id": previous["_id"]}) == previous
    assert db.checkpoints.find_one({"_id": SLOT}) == checkpoint
