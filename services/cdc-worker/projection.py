"""Deterministic mapping from source columns to the reporting projection."""

from datetime import date

FIELDS = ("id", "user_id", "project_id", "work_date", "activity", "duration_minutes", "notes")


def position(value):
    hi, lo = value.split("/")
    return (int(hi, 16) << 32) + int(lo, 16)


def document(row, lsn):
    doc = {k: row[k] for k in FIELDS}
    for key in ("id", "user_id", "project_id", "duration_minutes"):
        if type(doc[key]) is not int or doc[key] <= 0:
            raise ValueError("Invalid source integer")
    doc["work_date"] = date.fromisoformat(str(doc["work_date"])).isoformat()
    doc["_id"] = doc.pop("id")
    doc["lsn"] = lsn
    return doc


def change_values(change):
    return dict(zip(change["columnnames"], change["columnvalues"], strict=True))
