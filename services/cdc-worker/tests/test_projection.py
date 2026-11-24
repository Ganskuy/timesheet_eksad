import pytest
from projection import document, position, change_values


def test_lsn_order():
    assert position("1/0") == position("0/FFFFFFFF") + 1


def test_private_columns_are_excluded():
    row = dict(
        id=1,
        user_id=2,
        project_id=3,
        work_date="2026-02-28",
        activity="Review",
        duration_minutes=90,
        notes=None,
        password_hash="excluded",
    )
    result = document(row, 42)
    assert result["_id"] == 1 and result["lsn"] == 42
    assert "password_hash" not in result
    for invalid in (0, -1, 1.5, True):
        with pytest.raises(ValueError):
            document(row | dict(duration_minutes=invalid), 42)


def test_malformed_event_stops_processing():
    with pytest.raises(ValueError):
        change_values({"columnnames": ["id", "duration_minutes"], "columnvalues": [1]})


def test_comparison_distinguishes_missing_extra_and_modified_records():
    from comparison import differences

    def rows(pairs):
        return (dict(_id=k, duration_minutes=v) for k, v in pairs)

    result = differences(rows([(1, 10), (3, 20), (5, 30)]), rows([(2, 10), (3, 22), (5, 30)]))
    assert result == dict(
        missing=1, extra=1, incorrect=1, sourceCount=3, projectionCount=3, sourceMinutes=60, projectionMinutes=62
    )
