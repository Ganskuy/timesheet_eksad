# Implementation checkpoint — 24 November 2026
The core application, optional MongoDB reporting, CDC, observability stack, local lifecycle commands, CI definition and assessment documentation are implemented. AT-01 through AT-10 passed locally. The final frontend regression run passed six unit tests. All three benchmark sizes completed.

| Deliverable | Verification |
|---|---|
| Authentication, roles, activity and reports | Nine HTTP tests, two browser workflows and reference SQL totals |
| Projection and recovery | Snapshot and replay tests, MongoDB/worker interruption, reconciled 7 rows and 420 minutes |
| Setup and operations | Isolated installation, migration, seed, health, backup and restore |
| Quality and release | Java, React and Python tests, API contract check, local image scans and query plans |

Use the [acceptance matrix](REQUIREMENTS_TRACEABILITY_MATRIX.md) to locate each test and its evidence. See the [engineering audit](FINAL_ENGINEERING_AUDIT.md), [release assessment](operations/PRODUCTION_READINESS.md) and [known limitations](KNOWN_LIMITATIONS.md) before deployment.

## Release checkpoint

The corrected container images passed the isolated HTTP, CDC and fresh-setup checks. The application readiness probe, both Prometheus targets, two alert rules and the provisioned twelve-panel Grafana dashboard were checked locally. The 100,000-row report p95 was 86.13 ms. A separate 1,000-row backlog converged in 3.05 seconds. The release assessment retains two open issues: infrastructure image advisories and one intermittent HTTP 500 in the 5,000-row load test. See the benchmark report for follow-up runs.

Use `python3 main.py up --observability` for the verified local topology and `python3 main.py test --all` for regression. Execute `venv/bin/python scripts/testing/clean_setup.py` from the Git checkout for AT-10. Local evidence is recorded under artifacts. A remote GitLab pipeline and shared-environment deployment have not been executed.

The source and packaged API, frontend, worker and Grafana had zero high or critical findings in the final scans. PostgreSQL had 3 critical and 116 high occurrences, MongoDB tooling had 1 critical and 36 high, and Prometheus had 2 high. Three additional cold-start load trials completed 2,050 requests without reproducing the deletion failure. The security and load issues remain recorded for production qualification.

The closing `test --all` run exited successfully from a fresh local copy with a new virtual environment. AT-10 passed independently. The [test results](artifacts/test-results/acceptance.txt), [Playwright workflow results](artifacts/playwright/workflows.txt) and [runtime health](artifacts/execution-evidence/health.txt) capture the final verification. The documentation index and all local document links were checked. A delivery-file review found no matches for the generated passwords in the local .env.

A fresh local Git clone of implementation commit `6809d04` also passed the installation and backup/restore rehearsal. Its checkout contained no .env and generated its own seed credentials and volumes.

## API login follow-up — 26 November 2026

Login requests missing the CSRF header returned 403 for both seed accounts. Both accounts authenticated successfully with a token and its matching cookie. Swagger UI now fetches the token before same-origin API writes. Direct API requests with missing or invalid tokens receive an actionable 403. The OpenAPI drift check, nine HTTP security tests, and four browser scenarios passed locally, including Swagger sign-in and session verification for both roles.

The local launcher now accepts `.env` passwords of at least 10 characters. Disposable validation checks confirmed rejection at 9 characters and acceptance at 10 and 11. `python3 main.py doctor --observability` passed with the current local configuration. That check validates configuration and ports. Database authentication is verified separately at startup.
