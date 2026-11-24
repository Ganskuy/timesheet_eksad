# Final engineering audit
| Priority | Component and issue | Implemented change | Verification |
|---|---|---|---|
| High | Authentication could reuse a stale session after account reactivation | Persist and check account session version | HTTP reactivation regression passed |
| High | Reporting and mutation scope differs by operation | Resolve actor on the server, bind reads to role and changes to owner | AT-04 and AT-09 passed |
| High | An advanced acknowledgement could skip a projection change | Commit projection and checkpoint atomically, retain a WAL barrier and reject stale replay | AT-06 through AT-09 passed |
| High | Old dependency and runtime package findings | Updated Spring Boot, repackaged Nginx and reduced worker runtime | See dependency audit for remaining advisories |
| Medium | Metrics response failed scraper content negotiation | Set the supported exposition content type | Both Prometheus targets observed up |
| Medium | Restore rehearsal could overwrite source data | Restore into a separate database with explicit confirmation | AT-10 passed on a disposable volume |
| Medium | Broad reports can consume resources | Bound grouping and collect query plans and load results | Mixed workloads completed through 100,000 rows |

[Readiness decision](operations/PRODUCTION_READINESS.md) · [Traceability](REQUIREMENTS_TRACEABILITY_MATRIX.md) · [Performance](performance/BENCHMARK_RESULTS.md)

One instrumented load run returned an unexplained HTTP 500 on deletion. A 60-second repeat completed 3,158 requests successfully. Keep this issue open for sustained-load qualification and use the retained diagnostic logs on recurrence. [Benchmark report](performance/BENCHMARK_RESULTS.md)

## Delivered runtime

The browser calls the Java API through same-origin Nginx. The API resolves the actor from a PostgreSQL-backed session and applies role and ownership rules before reading or writing activities. Committed activity changes flow through a single WAL consumer into MongoDB. Optional MongoDB reports use the same actor scope as PostgreSQL reports.

| Component | Delivered version |
|---|---|
| API | Java 21.0.13 runtime, Spring Boot 4.2.0, Springdoc 3.2.1 |
| Browser | React 19.3.1, TypeScript 5.9.3, Vite 7.3.8, Tailwind CSS 4.3.5 |
| HTTP proxy | Nginx 1.30.7 |
| Database | PostgreSQL 16.16, wal2json 2.7, Flyway migrations V1–V4 |
| Projection | Python 3.14.10, psycopg2-binary 2.9.13, PyMongo 4.20.1, MongoDB 8.0.38 |
| Monitoring and load | Prometheus 3.16.0, Grafana 13.2.6, k6 1.3.0 |

The frontend, backend, CDC worker and infrastructure definitions live in separate directories. The [root guide](../README.md) maps the repository. The [setup guide](SETUP_GUIDE.md) covers initialization, profile selection and generated seed credentials. The [test execution guide](testing/TEST_EXECUTION_GUIDE.md) covers the regression and independent restoration rehearsal. The [health snapshot](artifacts/execution-evidence/health.txt) records the local service checks.
