# Official acceptance results

| PRD test | Requirement | Verified behavior | Executable | Result |
|---|---|---|---|---|
| AT-01 | FR-AUTH-01/02 | Valid and invalid login, disabled account, session invalidation | [tests/acceptance/core.py](../tests/acceptance/core.py) | PASS |
| AT-02 | FR-USER-01/02 | Admin changed name and role and deactivated the account. Duplicate email returned 409, USER calls to account-management endpoints returned 403, and the inactive account retained ownership of its entry. | [tests/acceptance/core.py](../tests/acceptance/core.py) | PASS |
| AT-03 | FR-TIME-01/02/03/04 | Create and update accepted 90 minutes, invalid durations returned 400, an invalid project returned a field error, and detail returned 404 after deletion. | [tests/acceptance/core.py](../tests/acceptance/core.py) | PASS |
| AT-04 | FR-TIME-02/03/04, FR-REPORT-02 | The seeded User could not access another owner's list entry, detail or report scope. The seeded Admin could inspect the User's entry. Both roles were denied cross-owner changes. | [tests/acceptance/core.py](../tests/acceptance/core.py) | PASS |
| AT-05 | FR-REPORT-01 | The API and SQL both returned 120 → 90 → 60 minutes. A second project on the same day was excluded. Counts, grouped totals, hour-minute strings, inclusive dates, empty results and reversed dates matched expectations. | [tests/acceptance/core.py](../tests/acceptance/core.py) | PASS |
| AT-06 | FR-CDC-01/02 | Concurrent snapshot and writes, insert/update/delete, rollback | [tests/acceptance/cdc.py](../tests/acceptance/cdc.py) | PASS |
| AT-07 | FR-CDC-03 | Worker and destination interruptions and catch-up | [tests/acceptance/cdc.py](../tests/acceptance/cdc.py) | PASS |
| AT-08 | FR-CDC-03 | Atomic checkpoint, post-commit interruption, stale replay and deletion order | [tests/acceptance/cdc.py](../tests/acceptance/cdc.py) | PASS |
| AT-09 | FR-CDC-04 | Identical scoped queries on both sources and projection reconciliation | [tests/acceptance/cdc.py](../tests/acceptance/cdc.py) | PASS |
| AT-10 | Setup and documentation | Fresh isolated installation, migration, seed, restart-safe init and restore into a separate database | [scripts/testing/clean_setup.py](../scripts/testing/clean_setup.py) | PASS |

[26 November re-audit evidence](IMPLEMENTATION_STATUS.md#official-prd-re-audit--26-november-2026) · [Initial execution results](artifacts/test-results/acceptance.txt) · [Initial projection comparison](artifacts/reconciliation/disposable.json)
