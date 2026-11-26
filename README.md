# EKSAD Timesheet

A local, session-authenticated workspace for recording project activities and reporting work in minutes. Administrators manage accounts and inspect cross-user reports. Every edit and deletion requires ownership.

The sidebar includes **Record activity** for both roles. Administrators have personal **Overview**, **Timesheets** and **My Reports** views. **Users Reports** lists employee totals and opens a read-only overview for the selected employee. **Add Project** creates an active project and opens the activity form with that project selected.

## Run locally

Install Python 3.10+ and Docker with Compose 2.20+. Start Docker, open a terminal in the repository, then run:

```sh
python3 main.py init
python3 main.py up
python3 main.py health
```

Open [Timesheet](http://localhost:8186). Read ADMIN_EMAIL and ADMIN_PASSWORD or USER_EMAIL and USER_PASSWORD in your local, private `.env`. The initializer generates individual passwords and preserves an existing file.

```sh
python3 main.py up --core-only
python3 main.py up --observability
python3 main.py test --all
python3 main.py reconcile
python3 main.py down
```

The normal profile includes PostgreSQL, the Java API, Nginx serving React, MongoDB, replica-set initialization and the WAL consumer. The observability profile adds [Grafana](http://localhost:3196) and [Prometheus](http://localhost:9196). [Swagger UI](http://localhost:8186/swagger-ui/index.html) shares the application origin. Down preserves volumes. Test infrastructure uses separately generated credentials and temporary volumes.

PostgreSQL 16.16 is the source of truth and default report reader. The optional projection uses MongoDB 8.0.38 and wal2json 2.7. The setup guide describes how to select and compare the report readers. [Setup and CDC configuration](documentations/SETUP_GUIDE.md)

Browser authentication uses an HTTP-only cookie backed by JDBC sessions in PostgreSQL. Sessions expire after 30 minutes of inactivity. Logout invalidates the current session. Deactivation revokes existing sessions and reactivation requires a new sign-in. [Session protocol](documentations/api/AUTHENTICATION.md)

| Directory | Contents |
|---|---|
| backend | Java 21 target, Spring Boot 4.2.0, JDBC sessions, JPA projects, transactional JDBC repositories, Flyway migrations, OpenAPI |
| frontend | TypeScript 5.9.3, React 19.3.1, Vite 7.3.8, Tailwind 4.3.5, TanStack Query, React Hook Form, Zod, Recharts, browser tests |
| services/cdc-worker | Python 3.14.10 runtime, Psycopg 2, wal2json, transactional MongoDB projection |
| infrastructure | PostgreSQL bootstrap, same-origin Nginx, MongoDB replica initialization, dashboards |
| tests, scripts | Disposable acceptance environments, recovery tests and k6 workload |
| documentations | PRD, architecture, setup, audit, acceptance matrix and actual execution evidence |

See the [setup guide](documentations/SETUP_GUIDE.md), [assessment demo in Indonesian](documentations/DEMO_GUIDE.md), [documentation index](documentations/README.md) and [verification status](documentations/IMPLEMENTATION_STATUS.md).
