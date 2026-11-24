# Official acceptance results

| PRD test | Requirement | Verified behavior | Executable | Result |
|---|---|---|---|---|
| AT-01 | FR-AUTH-01/02 | Valid and invalid login, disabled account, session invalidation | [tests/acceptance/core.py](../tests/acceptance/core.py) | PASS |
| AT-02 | FR-USER-01/02 | Admin account lifecycle, duplicate email, restricted admin routes | [tests/acceptance/core.py](../tests/acceptance/core.py) | PASS |
| AT-03 | FR-TIME-01/02/03/04 | CRUD, integer minutes, 90-minute entry and invalid durations | [tests/acceptance/core.py](../tests/acceptance/core.py) | PASS |
| AT-04 | FR-TIME-02/03/04, FR-REPORT-02 | Owner-only access for users and owner-only changes for both roles | [tests/acceptance/core.py](../tests/acceptance/core.py) | PASS |
| AT-05 | FR-REPORT-01 | SQL aggregation, inclusive bounds, empty result, invalid range and project filter | [tests/acceptance/core.py](../tests/acceptance/core.py) | PASS |
| AT-06 | FR-CDC-01/02 | Concurrent snapshot and writes, insert/update/delete, rollback | [tests/acceptance/cdc.py](../tests/acceptance/cdc.py) | PASS |
| AT-07 | FR-CDC-03 | Worker and destination interruptions and catch-up | [tests/acceptance/cdc.py](../tests/acceptance/cdc.py) | PASS |
| AT-08 | FR-CDC-03 | Atomic checkpoint, post-commit interruption, stale replay and deletion order | [tests/acceptance/cdc.py](../tests/acceptance/cdc.py) | PASS |
| AT-09 | FR-CDC-04 | Identical scoped queries on both sources and projection reconciliation | [tests/acceptance/cdc.py](../tests/acceptance/cdc.py) | PASS |
| AT-10 | Setup and documentation | Fresh isolated installation, migration, seed, restart-safe init and restore into a separate database | [scripts/testing/clean_setup.py](../scripts/testing/clean_setup.py) | PASS |

[Sanitized execution results](artifacts/test-results/acceptance.txt) · [Projection comparison](artifacts/reconciliation/disposable.json)
