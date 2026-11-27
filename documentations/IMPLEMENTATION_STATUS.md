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
## Official PRD re-audit — 26 November 2026

Reviewed all five pages of the final PRD v1.0 dated 23 November 2026 against the `timesheet_` checkout. The timesheet form now associates server validation errors with the relevant controls and preserves the current project choice when editing a historical entry. Reports show both raw minutes and hours/minutes for the overall total and for each user/project group. The README describes session behavior and database versions.

| Verification | Observed result |
|---|---|
| Final unit rerun | 9 Java unit and architecture tests, 8 frontend unit tests, and 4 Python unit tests passed |
| PostgreSQL and HTTP | 1 Testcontainers integration test and 9 final HTTP tests passed. The live OpenAPI contract matched 12 paths. |
| PRD fixture | 90-minute create and update succeeded. PostgreSQL and API matched 120 → 90 → 60 minutes. Seed-role ownership, project exclusion, account deactivation and historical ownership passed. |
| Browser | 4 scenarios passed. The report displayed 60 minutes and 1h 00m for the same row and summary. |
| CDC | AT-06 through AT-09 passed. The disposable source and projection contained 7 entries and 347 minutes, with zero missing, extra or incorrect records. |
| Fresh setup | AT-10 passed for generated credentials, migrations, seed, startup, reconciliation, backup and restore to a separate database. |

Executed `python3 main.py test --all`, then reran `test --unit` after the final form test and `test --security` after strengthening AT-02. Ran `venv/bin/python scripts/testing/clean_setup.py` independently. The active application was outside this audit's deployment scope. PRD section 9 still calls for the lab lead to confirm the optional CDC configuration and report-reader switching procedure.

[Acceptance matrix](REQUIREMENTS_TRACEABILITY_MATRIX.md) · [Browser report evidence](artifacts/screenshots/authorized-report.png)

## Shared PostgreSQL restored to V4 — 26 November 2026

Both checkouts resolved to the same Compose project, PostgreSQL volume and `timesheet` database. The live database had V5 from the sibling checkout. A disposable rehearsal restored the current V5 dump, rolled it back and matched the normalized public schema dump against the pre-V5 backup. A fresh live backup was saved privately at `backups/timesheet-1795700029262682000.dump` while writers were stopped.

The live transaction archived the V5 tables and removed V5 from the public migration history. The private `account_lifecycle_v5_archive` schema preserves the V5 user fields and the V5 migration record. It retained one username and one OTP challenge, with schema access denied to the application role. The normalized public schema matched the pre-V5 backup. Flyway history contains V1–V4. User, project and timesheet data matched before and after. Startup returned UP, and PostgreSQL and MongoDB reconciled at two entries and 360 minutes with no mismatches.

Use the `timesheet_` checkout for this shared database. Starting the sibling checkout against it can reapply V5.

## Credential checks before publication — 26 November 2026

The current local settings authenticated all four PostgreSQL roles over SCRAM, all three MongoDB accounts, and both Timesheet roles through login, current-account lookup and logout. A deliberately incorrect PostgreSQL credential failed authentication. The configured Grafana administrator authenticated in a disposable instance. The live stack reported UP, Flyway history remained at V4, and reconciliation matched two timesheets and 360 minutes. The final unit rerun passed. The staging check covers source and the placeholder-only environment template. Local credentials and backups are ignored.

## Personal admin views, employee reports and project creation

Admin Overview, Timesheets and My Reports use the signed-in admin's user ID. Users Reports provides an administrator-only PostgreSQL directory with project totals and a read-only employee overview. The directory uses the existing account display name and email. Both roles can record from the sidebar. Add Project is admin-only, and successful creation opens the recorder with the new active project selected.

Flyway V6 grants the runtime role column-level project insert permission. Project insertion and its audit event commit in one transaction. The project code is normalized to uppercase, and concurrent requests with the same code produce one creation and one conflict. V5 is reserved for the separate account-lifecycle migration.

The final `python3 main.py test --all` run passed 12 Java unit and architecture tests, 9 frontend unit tests, 4 Python unit tests, one real PostgreSQL integration test, 10 HTTP cases and five Playwright scenarios. The OpenAPI contract matched 14 paths. Service restart, CDC AT-06 through AT-09 and clean setup with backup and restore passed. Disposable reconciliation matched 10 records and 513 minutes with zero missing, extra or incorrect records. ESLint, Ruff and Java format checks passed.

## Report controls and workspace filters

The admin sidebar places Add Project between Record activity and Overview. The project dropdown aligns with the date controls, and Back to Users Reports has a visible border. Reports and the activity trend omit database labels. Date ranges and project choices are retained per signed-in account, menu and inspected employee during in-app navigation. Refreshing the page or signing out clears them.

The final `python3 main.py test --all` run passed 12 Java unit and architecture tests, 10 frontend unit tests, four Python unit tests, one PostgreSQL integration test, 10 HTTP cases and five Playwright scenarios. Browser coverage includes filter persistence for both roles and isolation between an administrator's own views and employee inspection. The 14-path OpenAPI contract check, backend and PostgreSQL restart test, and CDC AT-06 through AT-09 passed. Disposable reconciliation matched 10 records and 513 minutes with zero mismatches.

The local deployment rebuilt and replaced the Nginx frontend container. The API, PostgreSQL, MongoDB and CDC containers kept their existing IDs, and all services reported healthy. The new frontend bundle was served at `http://localhost:8186`, Flyway history remained at V1–V4 and V6, and live reconciliation matched two timesheets and 360 minutes with zero mismatches.

The Add Project follow-up gives the button a visible border and aligns its height, icon and label with Record activity. Ten frontend unit tests, lint and the production build passed. Chrome checks with stubbed API responses verified the layout at 1280px and 390px, keyboard focus and opening the project dialog. The frontend was redeployed locally, the updated stylesheet was served, and the application health check returned UP.

An invalid date or reversed date range displays one validation message linked to both date controls. Result sections stay visible while filtered requests pause, and results load again when the date range is corrected. All 12 frontend unit tests, lint and the production build passed. Chrome checks against the deployed frontend with stubbed API responses verified single-message rendering, visible sections, and recovery in Overview, Timesheets and My Reports for both a reversed range and a six-digit year. Local health returned UP.

## Record activity form

The shared form aligns the project dropdown with the date and duration controls. Work date, Project, Activity, and Duration have required markers. Submitting missing values shows a message beside each affected field and focuses the first one. Notes are labeled optional. The date and project still use the existing defaults when available.

All 13 frontend unit tests, lint, and the production build passed. All five Playwright scenarios passed against a disposable stack after the report test was updated to wait for its destination heading. Chrome checks against the deployed frontend with stubbed API responses verified dropdown alignment, missing-field feedback, and saving without notes for admin at 1280px and user at 390px. Local health returned UP, and PostgreSQL and MongoDB reconciled at three timesheets and 485 minutes with zero mismatches.

## README dan deliverable PRD

README utama menggunakan bahasa Indonesia dan mencakup versi dependensi, setup, konfigurasi, akun seed, serta perintah operasional dan pengujian. Indeks deliverable menautkan kode, kontrak API, model data, bukti acceptance test, catatan keputusan, keterbatasan, riwayat prompt, dan CDC. Versi serta perintah dicocokkan dengan manifest dan peluncur. Seluruh 35 tautan relatif ditemukan dan `git diff --check` lulus.

Ringkasan model data kini menjelaskan tabel, kunci, relasi, dan batasan berdasarkan migrasi Flyway. README memberi ringkasan OpenAPI dan tautan ke Swagger serta panduan autentikasi. Pemeriksaan `python3 main.py test --security` mencocokkan 14 jalur pada kontrak OpenAPI dengan API di lingkungan uji terpisah dan meluluskan 10 pengujian HTTP.

Panduan CDC berbahasa Indonesia mendokumentasikan cakupan proyeksi, alur snapshot dan WAL, lokasi kode sumber, konfigurasi pembaca, serta perintah rekonsiliasi dan uji CDC. Perintah dan cuplikan dicocokkan dengan repositori dan 21 tautan lokal ditemukan. Pembaruan dokumentasi ini merujuk pada bukti AT-06 sampai AT-09 yang sudah tercatat.

Panduan flowchart end-to-end berbahasa Indonesia mencakup startup, autentikasi, transaksi timesheet, rekap, administrasi, dan CDC. Enam diagram Mermaid berhasil dirender ke SVG di Chrome dan 52 tautan lokal pada panduan ditemukan.
