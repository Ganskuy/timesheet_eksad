# End-to-end reliability evaluation

Perform manual changes only with fictitious users. For the automated scenarios, run from the repository root after `python3 main.py init`. The test CLI creates a separate Compose project, assigns a temporary loopback port and unique credentials, then removes only that project's generated volumes. The normal stack may remain running subject to Docker memory capacity. Detailed recorded outcomes are in ../REQUIREMENTS_TRACEABILITY_MATRIX.md.

| ID / requirement | Test data, action and checks | Pass criterion | Command |
|---|---|---|---|
| AT-01 / FR-AUTH-01,02 | Login a fresh active user. Compare unknown email and wrong password. Logout, then read /api/me. Login, deactivate via the admin session, repeat the read. Reactivate without accessing the old session and check it again. | Same credential error, valid session identifier rotated on login, subsequent read returns 401 after logout or deactivation; reactivation cannot revive old session | python3 main.py test --security |
| AT-02 / FR-USER-01,02 | Admin creates a fresh account, submits its uppercase email again, changes name and role, deactivates it. Use the same browser session before and after role change. Run duplicate-email race. | Creation 201, duplicate 409, /api/users enforces the current role, concurrent creates produce one row | python3 main.py test --integration |
| AT-03 / FR-TIME-01..04 | Create with 90 minutes, read, PUT 90, try null, zero, negative, fractional, numeric string and overflow inputs, then delete. Try a nonexistent date and supplied owner field. | Valid CRUD succeeds; invalid values return 400; deleted detail 404 | python3 main.py test --integration |
| AT-04 / FR-TIME, FR-REPORT-02 | Create as each role. Read user list/detail/report as another user and admin. Attempt mutations by each non-owner. | Admin can inspect; both roles are denied cross-owner mutations and user can only query personal data | python3 main.py test --security |
| AT-05 / FR-REPORT-01 | On 2026-02-28, same user/project: POST 90 and 30, PUT first to 60, DELETE second. GET /api/reports/timesheets with matching inclusive start/end. Verify SUM in PostgreSQL at each step; use next day for empty report and swap start/end for invalid range. | REST, browser and SQL yield 120 → 90 → 60; empty groups with zero, reversed range 400 | python3 main.py test --integration and python3 main.py test --e2e |
| AT-06 / FR-CDC-01,02 | Test-only process gate pauses initial load while PostgreSQL commits INSERT, UPDATE, DELETE and rolls a transaction back. Release gate. Compare every projected field. | Worker reaches its barrier, no snapshot gap or rolled-back value; reconciliation counts match | python3 main.py test --cdc |
| AT-07 / FR-CDC-03 | Stop the isolated worker, write through API, restart. Stop MongoDB, change duration, verify PostgreSQL report and restore MongoDB. | Core API stays usable, worker catches up and reconciles | python3 main.py test --cdc |
| AT-08 / FR-CDC-03 | Crash the isolated worker after Mongo commit and before the WAL feedback; commit DELETE while stopped. Restart and deliberately replay a transaction below the checkpoint. | Deleted row stays absent, no duplicate, no checkpoint regression | python3 main.py test --cdc |
| AT-09 / FR-CDC-04 | Quiesce changes, compare both sources for the same date, project and user sessions. Stop selected MongoDB reader. | All reported fields except source indicator match, forbidden scope remains 403, unavailable MongoDB returns 503 | python3 main.py test --cdc |
| AT-10 / setup | Fresh generated Compose project and empty volumes. Run setup, verify health, projects and seed logins, then run the automated suites. | Database initializes from migrations, seed is repeatable, tests and interfaces work using documented commands | python3 main.py init; python3 main.py up; python3 main.py test --all |

## Personal browser check

Open localhost:8186 and follow ../DEMO_GUIDE.md. Use the date and project filters on both Overview and Timesheets. For pagination create 11 entries for one fictitious user and select Next; the second page should show the remaining entry. Select its activity name for details. Refresh the page and verify session persistence. Sign out, then use Back and refresh to verify cached data are inaccessible. Check that the browser never displays password hashes, session cookie contents or stack traces.

## Read-only verification on the primary stack

```sh
python3 main.py status
python3 main.py health
python3 main.py reconcile
docker compose exec -T postgresql psql -U postgres -d timesheet -c "SELECT user_id,project_id,count(*),sum(duration_minutes) FROM timesheets GROUP BY 1,2 ORDER BY 1,2"
docker compose exec -T postgresql psql -U postgres -d timesheet -c "SELECT slot_name,active,wal_status,confirmed_flush_lsn FROM pg_replication_slots"
```

## Disposable reliability and performance checks

The CDC suite owns its stop/start lifecycle. Do not reproduce its fault-injection steps in the primary environment. For a manual isolated restart scenario, use a separate checkout and unique COMPOSE_PROJECT_NAME, WEB_PORT and credentials. After startup, save an entry, record its ID, restart the backend and PostgreSQL one at a time, and wait for readiness. Reauthenticate if necessary. The saved row and sum must persist through both restarts. During downtime the HTTP request may fail; investigate any successful response that loses committed data. Restart optional monitors independently to verify they are outside the API request path.

Run `python3 main.py benchmark` to provision an isolated local environment for load. Check HTTP failures, measured durations, sample count, concurrency and reader source. Query-plan evidence includes a 50,000-row synthetic transaction rolled back on the isolated database. Compare like-for-like input sizes before attributing performance changes. A functional acceptance pass does not establish a latency SLO.
