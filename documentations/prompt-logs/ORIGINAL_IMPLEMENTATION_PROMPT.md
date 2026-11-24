# EKSAD TIMESHEET — ULTIMATE END-TO-END PRODUCTION-LIKE IMPLEMENTATION

## 1. ROLE AND PRIMARY OBJECTIVE

Act as a Principal Software Architect, Senior Full-Stack Engineer, Data Engineer, DevSecOps Engineer, Security Engineer, and QA Automation Engineer.

Your mission is to design, implement, integrate, test, audit, optimize, and comprehensively document a complete production-like Timesheet application based on the official EKSAD Timesheet Product Requirements Document (PRD) and supporting assignment materials provided in the workspace.

This project is part of a competitive technical assessment. The implementation must demonstrate exceptional engineering maturity, functional correctness, security, reliability, maintainability, scalability, observability, and reproducibility.

Do not merely generate a development plan, architecture proposal, prototype, or proof of concept. Execute the entire implementation end to end and deliver a fully functional, locally runnable application.

Prioritize engineering quality over unnecessary technological complexity.

All mandatory and optional PRD requirements, including Change Data Capture (CDC), must be implemented and verified.

---

## 2. NON-NEGOTIABLE ENGINEERING PRINCIPLES

Apply the following principles throughout implementation:

- SOLID principles.
- Separation of Concerns.
- Clean Code.
- DRY, KISS, and YAGNI.
- Strong modularity and explicit component boundaries.
- Domain-oriented package organization.
- Defense in Depth.
- Secure by Design and Secure by Default.
- Fail-safe error handling.
- Data integrity and transactional consistency.
- Deterministic and reproducible environments.
- Infrastructure as Code.
- Testability and regression protection.
- Minimal and justified dependencies.
- Production-grade documentation.
- Evidence-based engineering decisions.

Avoid:

- Unnecessary microservices.
- Circular dependencies.
- God classes and oversized functions.
- Hardcoded credentials and runtime configuration.
- Duplicated business logic.
- Unbounded database queries.
- Silent exception handling.
- Fake implementations, placeholders, and unfinished features.
- Fabricated testing results or performance metrics.
- Premature optimization.
- Technologies introduced solely to make the architecture appear sophisticated.

Every additional component must have a clear purpose, measurable benefit, and documented trade-off.

---

## 3. INITIAL DISCOVERY AND EXECUTION STRATEGY

Before modifying the codebase:

1. Inspect the entire connected workspace and existing repository.
2. Read AGENTS.md and other repository-specific instructions if present.
3. Locate and analyze the official EKSAD Timesheet PRD and supporting materials.
4. Extract all functional requirements, acceptance criteria, architectural constraints, API contracts, access-control rules, and deliverables.
5. Identify existing implementations that should be preserved or improved.
6. Inspect available system resources, development tools, Docker capabilities, and CPU architecture.
7. Verify framework compatibility and dependency versions using official documentation where available.
8. Create a requirement traceability matrix and prioritized implementation plan.

The official PRD takes precedence over assumptions and optional enhancements.

Do not implement features that contradict the PRD.

After discovery, proceed directly with implementation without waiting for approval unless encountering an unavoidable destructive operation or a material requirement conflict.

Maintain an implementation checklist and update it after each completed milestone.

Do not stop after producing the plan.

---

## 4. TARGET TECHNOLOGY STACK

Use the following technology stack unless a verified compatibility issue requires an equivalent alternative.

Document and justify any deviation.

### Frontend

- React.
- TypeScript with strict mode.
- Vite.
- Tailwind CSS.
- shadcn/ui.
- React Router.
- TanStack Query.
- TanStack Table where appropriate.
- React Hook Form.
- Zod.
- Recharts.
- Generated TypeScript API types from OpenAPI.
- ESLint and Prettier.
- Vitest.
- React Testing Library.
- Playwright.

### Backend

- Java 21 LTS.
- Spring Boot using a stable, supported, compatible release.
- Spring MVC with synchronous REST architecture.
- Spring Security.
- Spring Session JDBC.
- Spring Data JPA.
- Hibernate.
- Jakarta Bean Validation.
- Spring JDBC or parameterized native SQL for reporting.
- HikariCP.
- Flyway.
- Springdoc OpenAPI.
- Spring Boot Actuator.
- Micrometer.
- Maven Wrapper.
- JUnit using the framework-compatible version.
- Mockito.
- Testcontainers.
- JaCoCo.
- ArchUnit.
- Checkstyle or an equivalent maintainable Java quality tool.

### Primary Database

- PostgreSQL.
- Versioned Flyway migrations.
- Database constraints.
- Appropriate indexes.
- Transaction management.
- Explicit database roles and privileges.
- Separate migration and application privileges where practical.

### CDC and Data Engineering

- Python using a stable compatible version.
- Python virtual environment named `venv`.
- PostgreSQL Write-Ahead Log.
- PostgreSQL logical replication.
- wal2json.
- Psycopg 2 replication support.
- PyMongo.
- MongoDB.
- MongoDB replica set for transactional projection and checkpoint updates.
- Pydantic or equivalent typed configuration and event validation.
- Pytest.
- Ruff.

### Infrastructure and Observability

- Docker.
- Docker Compose.
- Nginx as same-origin reverse proxy and frontend static-file server.
- Prometheus.
- Grafana.
- Structured JSON logging.
- Correlation IDs.
- Health and readiness checks.
- k6 for performance testing.
- GitLab CI as the primary CI configuration for the EKSAD environment.
- Dependency and container vulnerability scanning.
- Trivy or equivalent maintained scanner.

Pin and lock compatible dependency versions. Do not blindly use floating latest tags.

Use multi-architecture compatible images where possible, especially for Apple Silicon and standard AMD64 environments.

---

## 5. REQUIRED SYSTEM ARCHITECTURE

Implement a Modular Monolith with domain-oriented modularization and the three backend layers mandated by the PRD.

### Main request flow

React Frontend → Nginx → Spring Security → Presentation/API Layer → Service/Logic Layer → Persistence Layer → PostgreSQL.

### CDC data flow

PostgreSQL → Logical WAL Decoding → Python CDC Worker → MongoDB Projection.

### Reporting flow

Report API → Authorization and Filter Validation → Report Service → PostgreSQL or explicitly configured MongoDB Report Reader.

PostgreSQL must always remain the authoritative source of truth.

MongoDB must never become the authoritative source for authentication, authorization, user management, or timesheet mutations.

### Backend layer responsibilities

**Presentation/API Layer**

- REST controllers.
- Request and response DTOs.
- Input structure validation.
- HTTP status mapping.
- OpenAPI documentation.
- No database access or complex business logic.

**Service/Logic Layer**

- Business rules.
- Resource ownership checks.
- Authorization enforcement.
- Transaction boundaries.
- Reporting orchestration.
- Audit event generation.
- Domain-specific exception handling.

**Persistence Layer**

- Entity mapping.
- Repositories.
- Parameterized queries.
- Aggregation queries.
- Database operations.
- No HTTP concerns.

Use domain modules for authentication, users, projects, timesheets, reports, and auditing.

Enforce architectural boundaries using ArchUnit tests.

Keep the architecture pragmatic. Do not introduce abstract interfaces, factories, adapters, or design patterns without a concrete justification.

---

## 6. REQUIRED REPOSITORY STRUCTURE

Create a clear, professional, readable repository hierarchy.

Use the following structure as the architectural baseline. Refine subdirectories when justified, but preserve clear separation between frontend, backend, CDC, infrastructure, tests, and documentation.

```text
timesheet/
├── main.py
├── AGENTS.md
├── README.md
├── Makefile
├── compose.yaml
├── .env
├── .env.example
├── .gitignore
├── .dockerignore
├── .editorconfig
├── .gitlab-ci.yml
│
├── venv/
│
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── layouts/
│   │   │   └── shared/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── projects/
│   │   │   ├── timesheets/
│   │   │   └── reports/
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   ├── api/
│   │   │   ├── validation/
│   │   │   └── configuration/
│   │   ├── routes/
│   │   ├── types/
│   │   ├── styles/
│   │   └── main.tsx
│   └── tests/
│
├── backend/
│   ├── Dockerfile
│   ├── pom.xml
│   ├── mvnw
│   ├── mvnw.cmd
│   ├── .mvn/
│   └── src/
│       ├── main/
│       │   ├── java/com/eksad/timesheet/
│       │   │   ├── TimesheetApplication.java
│       │   │   ├── auth/
│       │   │   ├── users/
│       │   │   ├── projects/
│       │   │   ├── timesheets/
│       │   │   │   ├── api/
│       │   │   │   ├── dto/
│       │   │   │   ├── service/
│       │   │   │   ├── domain/
│       │   │   │   └── persistence/
│       │   │   ├── reports/
│       │   │   ├── audit/
│       │   │   ├── security/
│       │   │   ├── configuration/
│       │   │   └── common/
│       │   │       ├── exceptions/
│       │   │       ├── validation/
│       │   │       └── observability/
│       │   └── resources/
│       │       ├── application.yml
│       │       └── db/migration/
│       └── test/
│           ├── java/
│           └── resources/
│
├── services/
│   └── cdc-worker/
│       ├── Dockerfile
│       ├── pyproject.toml
│       ├── requirements.lock
│       ├── src/
│       │   └── cdc_worker/
│       │       ├── main.py
│       │       ├── configuration/
│       │       ├── replication/
│       │       ├── snapshot/
│       │       ├── events/
│       │       ├── projection/
│       │       ├── checkpoint/
│       │       ├── recovery/
│       │       ├── reconciliation/
│       │       └── observability/
│       └── tests/
│           ├── unit/
│           └── integration/
│
├── infrastructure/
│   ├── nginx/
│   ├── postgresql/
│   ├── mongodb/
│   ├── prometheus/
│   ├── grafana/
│   │   ├── provisioning/
│   │   └── dashboards/
│   └── security/
│
├── scripts/
│   ├── bootstrap/
│   ├── database/
│   ├── testing/
│   ├── recovery/
│   └── benchmarking/
│
├── tests/
│   ├── e2e/
│   ├── acceptance/
│   ├── security/
│   ├── performance/
│   ├── resilience/
│   └── fixtures/
│
└── documentations/
    ├── README.md
    ├── IMPLEMENTATION_PLAN.md
    ├── IMPLEMENTATION_STATUS.md
    ├── REQUIREMENTS_TRACEABILITY_MATRIX.md
    ├── SETUP_GUIDE.md
    ├── USER_GUIDE.md
    ├── DEVELOPMENT_GUIDE.md
    ├── CONFIGURATION_REFERENCE.md
    ├── TROUBLESHOOTING.md
    ├── DEMO_GUIDE.md
    ├── KNOWN_LIMITATIONS.md
    ├── architecture/
    ├── api/
    ├── database/
    ├── security/
    ├── cdc/
    ├── observability/
    ├── testing/
    ├── performance/
    ├── operations/
    ├── decisions/
    ├── prompt-logs/
    └── artifacts/
```

The tree is a required organizational baseline, not permission to create empty or unnecessary files.

Every created directory and component must have a concrete implementation or documented purpose.

Each backend feature module must preserve the required Presentation, Service, and Persistence separation wherever applicable.

---

## 7. SINGLE ENTRY POINT — MAIN.PY

Create a professional, cross-platform `main.py` at the repository root.

It must serve as the primary orchestration entry point for the entire project and eliminate the need to manually execute complicated Docker Compose commands.

The main entry point must:

- Validate Python and Docker availability.
- Validate Docker Compose compatibility.
- Detect the host operating system and CPU architecture.
- Create the root `venv` if it does not exist.
- Install Python dependencies into `venv` only when required.
- Re-execute using the virtual environment interpreter when necessary.
- Validate `.env` configuration.
- Provide an explicit initialization command that creates `.env` from `.env.example` and securely generates local credentials where appropriate.
- Never overwrite an existing `.env` automatically.
- Detect required port conflicts.
- Validate Compose configuration without exposing secrets.
- Build and start required containers.
- Wait for readiness with bounded timeouts.
- Provide actionable error messages.
- Return meaningful exit codes.
- Handle interrupted processes safely.

Implement and document commands equivalent to:

```bash
python3 main.py init
python3 main.py up
python3 main.py up --core-only
python3 main.py up --observability
python3 main.py down
python3 main.py restart
python3 main.py status
python3 main.py health
python3 main.py logs
python3 main.py doctor
python3 main.py migrate
python3 main.py seed
python3 main.py test
python3 main.py test --unit
python3 main.py test --integration
python3 main.py test --e2e
python3 main.py test --security
python3 main.py test --cdc
python3 main.py test --all
python3 main.py benchmark
python3 main.py reconcile
python3 main.py backup
python3 main.py restore
```

The normal `up` command must start the complete application, including CDC.

Provide a lightweight core-only mode and an optional full observability profile to accommodate resource-constrained development devices.

Do not silently delete Docker volumes, databases, replication slots, or persistent data.

Destructive reset or restore operations must require explicit confirmation and clearly describe their consequences.

Use Python standard library capabilities for the orchestration entry point wherever practical.

Do not duplicate orchestration logic between main.py, Makefile, and shell scripts.

---

## 8. ENVIRONMENT AND DEPENDENCY MANAGEMENT

### Virtual environment

All Python dependencies installed on the host must be installed exclusively inside the root virtual environment named `venv`.

Never install Python dependencies globally.

Python Docker images must also use an isolated virtual environment, such as `/opt/venv`, with pinned dependencies.

Java dependencies must be managed through Maven Wrapper.

Frontend dependencies must be managed through npm and package-lock.json.

Do not attempt to install Java or Node.js dependencies into Python venv. Isolate their runtimes using Docker containers and their native dependency managers.

The host machine should only require Docker, Docker Compose, and Python for the primary workflow.

### Environment configuration

Centralize environment-specific runtime configuration in the root `.env`.

Include configuration for:

- Application environment and name.
- Frontend and backend ports.
- PostgreSQL host, port, database, users, and passwords.
- Migration database credentials where applicable.
- MongoDB configuration and credentials.
- Authentication and session settings.
- Cookie configuration.
- Initial seed credentials.
- CORS and trusted origins.
- Request timeouts.
- Database connection-pool settings.
- Logging levels.
- CDC replication slot and plugin settings.
- CDC retry and checkpoint settings.
- Reporting source configuration.
- Prometheus and Grafana settings.
- Performance testing parameters.
- Resource limits.
- Feature flags.

Provide a comprehensive `.env.example` containing safe placeholders and explanations.

Actual secrets must never be committed to Git.

Ensure `.env`, `venv`, generated credentials, database backups, and other sensitive runtime artifacts are ignored by Git.

Inject only the required subset of environment variables into each service.

Never expose backend secrets through Vite public environment variables or frontend build artifacts.

Keep dependency versions and deterministic structural configuration in their appropriate manifests rather than duplicating them in `.env`.

Document every environment variable, its purpose, expected type, default behavior, and whether it is sensitive.

---

## 9. CORE FUNCTIONAL IMPLEMENTATION

Implement all official functional requirements from the PRD.

### Authentication

Implement:

- Login.
- Logout.
- Current authenticated user endpoint.
- Secure password hashing using Spring Security PasswordEncoder.
- Server-side session management using Spring Session JDBC.
- Session expiration.
- Session fixation protection.
- Session invalidation.
- Immediate enforcement of account deactivation on subsequent protected requests.
- Immediate enforcement of role changes on subsequent protected requests.
- Authentication rate limiting.
- Generic failed-login responses to prevent account enumeration.
- Appropriate CSRF protection for state-changing requests.

Use HTTP-only cookies, appropriate SameSite settings, and Secure cookies in HTTPS environments.

Provide an explicitly documented local HTTP development configuration without weakening the production-oriented configuration.

Do not store authentication tokens in browser localStorage.

### User Management

Implement:

- Admin-only user creation.
- User listing and pagination.
- User name and role updates.
- User activation and deactivation.
- Case-insensitive email uniqueness.
- Secure initial credential handling.
- Validation of duplicate emails.
- Preservation of historical timesheet associations when users are deactivated.

Do not physically delete users whose records must remain associated with historical timesheets.

### Project Management

Implement:

- Project entity and repository.
- Deterministic project seed data.
- Active project selection.
- Authenticated project listing.
- Validation that newly selected projects are active.

Do not introduce unnecessary project administration workflows outside the PRD.

### Timesheet Management

Implement:

- Create timesheet.
- Read timesheet.
- Update timesheet.
- Delete timesheet.
- Paginated listing.
- Period filtering.
- Project filtering.
- Role-aware user filtering.
- Detail view.
- Optional notes.
- Positive integer duration validation.
- Strict date validation.
- Resource ownership enforcement.

The backend must derive the owner ID from the authenticated identity.

Never trust a client-provided user ID for creating or modifying ownership.

Reject empty, zero, negative, fractional, out-of-range, or malformed duration inputs.

Ensure JSON numeric coercion cannot silently convert invalid fractional duration into a valid integer.

Prevent duplicate submissions through appropriate frontend handling. Introduce server-side idempotency only where its semantics are clearly defined and justified.

Consider optimistic concurrency control to prevent lost updates, without unnecessarily expanding or breaking the PRD API contract.

### Authorization matrix

| Operation | USER | ADMIN |
|---|---|---|
| Login and logout | Allowed | Allowed |
| Read own timesheets | Allowed | Allowed |
| Create own timesheets | Allowed | Allowed |
| Update own timesheets | Allowed | Allowed |
| Delete own timesheets | Allowed | Allowed |
| Read other users' timesheets | Denied | Allowed |
| Update other users' timesheets | Denied | Denied |
| Delete other users' timesheets | Denied | Denied |
| Personal report | Allowed | Allowed |
| Cross-user report | Denied | Allowed |
| User management | Denied | Allowed |

Admin privileges must never bypass resource ownership requirements for timesheet mutations.

Enforce authorization in the backend for every relevant endpoint, repository query, and report source.

Do not rely on frontend route guards as the security boundary.

---

## 10. DATABASE DESIGN AND DATA INTEGRITY

Use PostgreSQL as the primary transactional database.

Implement at least:

- `users`
- `projects`
- `timesheets`
- Session management tables.
- Audit event tables.
- Flyway schema history.

Follow the official PRD fields and relationships.

Implement:

- Primary keys.
- Foreign keys.
- NOT NULL constraints.
- Case-insensitive email uniqueness.
- Unique project codes.
- Positive duration CHECK constraint.
- Valid role constraints.
- Appropriate timestamp types.
- PostgreSQL DATE for work_date.
- Explicit referential integrity policies.
- UTC for system timestamps.
- Transaction boundaries.
- Deterministic pagination ordering.
- Database indexes justified by query patterns.

Use Java LocalDate for business dates and appropriate UTC-aware types for system timestamps.

Use Flyway for schema initialization and versioned migrations.

Do not rely on automatic Hibernate schema mutation in the normal application environment.

Implement idempotent development and test seed mechanisms.

Use only fictitious seed data.

Design rollback, backup, and restore procedures without risking the primary development database.

Analyze reporting and pagination queries using EXPLAIN ANALYZE against representative test data.

Avoid unnecessary indexes, N+1 queries, unbounded result sets, and over-fetching.

Document database index decisions and relevant query plans.

---

## 11. REPORTING ENGINE

Implement an authoritative PostgreSQL reporting engine using parameterized aggregation queries.

Support:

- Total duration in minutes.
- Total duration in hours and minutes.
- Total number of entries.
- Aggregation by user.
- Aggregation by project.
- Date-range filters.
- Project filters.
- Admin-only user filters.
- Personal reports.
- Cross-user reports.
- Empty-result handling.
- Inclusive date boundaries.
- Consistent authorization enforcement.

Use SQL COUNT, SUM, and GROUP BY rather than loading every entity into application memory.

Use appropriate 64-bit numeric types for aggregated results.

Where multiple report values are returned, ensure they originate from a consistent database snapshot or single aggregation query.

After successful create, update, or delete transactions, subsequent authoritative PostgreSQL reports must reflect committed data.

Invalidate relevant TanStack Query caches after successful mutations.

Do not introduce stale server-side report caching for the authoritative reporting path.

### Mandatory report correctness scenario

Using the same user, project, and date:

1. Create an activity of 90 minutes.
2. Create an activity of 30 minutes.
3. Verify total equals 120 minutes.
4. Update the first activity to 60 minutes.
5. Verify total equals 90 minutes.
6. Delete the second activity.
7. Verify total equals 60 minutes.
8. Verify an empty period returns zero duration and an empty list.

Verify the results through the frontend, REST API, and direct PostgreSQL assertions.

Implement this sequence as an automated regression test.

---

## 12. REST API AND CONTRACT MANAGEMENT

Preserve the endpoint structure defined in the official PRD.

Implement at least:

```text
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/me

GET    /api/users
POST   /api/users
PATCH  /api/users/{id}

GET    /api/projects

GET    /api/timesheets
POST   /api/timesheets
GET    /api/timesheets/{id}
PUT    /api/timesheets/{id}
DELETE /api/timesheets/{id}

GET    /api/reports/timesheets
```

Add supporting endpoints only when necessary, such as CSRF initialization or protected operational endpoints.

Follow the required HTTP status codes:

- 200: Successful read, login, or update.
- 201: Resource creation.
- 204: Successful deletion or logout.
- 400: Invalid input.
- 401: Unauthenticated request.
- 403: Forbidden operation.
- 404: Resource not found.
- 409: Resource conflict.
- 503: Required report source unavailable or not ready.

Use a centralized error-handling mechanism and a consistent Problem Details-style response schema.

Include validation field errors and a correlation identifier where appropriate.

Never expose stack traces, SQL statements, internal credentials, password hashes, or other users' sensitive information.

Implement:

- OpenAPI documentation.
- Swagger UI.
- Exported OpenAPI JSON/YAML artifact.
- Request and response examples.
- Generated TypeScript API types.
- API contract verification in CI.
- Postman collection and example environment without real secrets.

Document any additional endpoint or HTTP status introduced for operational purposes.

---

## 13. PROFESSIONAL FRONTEND AND USER EXPERIENCE

Build a complete, modern, enterprise-style Timesheet web application.

Use a coherent visual design system with an accessible, professional, responsive interface.

Include:

### Authentication Page

- Login form.
- Input validation.
- Loading state.
- Generic authentication error.
- Appropriate session-expiration handling.

### Main Dashboard

- Total recorded duration.
- Total activities.
- Hours and minutes summary.
- Duration distribution by project.
- Activity trend over time.
- Recent timesheet entries.
- Date and project filters.

### Timesheet Management

- Responsive data table.
- Search or filtering where appropriate.
- Pagination.
- Create and edit forms.
- Field-level validation.
- Delete confirmation.
- Loading, empty, and error states.
- Accessible keyboard interactions.

### Admin Dashboard

- User management interface.
- Account creation.
- Role modification.
- Account status management.
- Cross-user reporting.
- User and project filters.

### Additional high-value UX

- Consistent design tokens.
- Accessible forms and dialogs.
- Meaningful feedback after mutations.
- Toast notifications.
- Skeleton loaders.
- Responsive layouts.
- Error boundaries.
- CSV export of authorized report results using safe CSV escaping.
- Explicit report data source indicators when MongoDB reporting is enabled.
- CDC synchronization status visible to authorized administrators.

Do not display misleading statistics or hardcoded dashboard data.

All dashboard information must be derived from authorized backend responses.

Clear sensitive client-side cached data on logout, authentication failure, and identity changes.

Avoid excessive global state and unnecessary state management frameworks.

---

## 14. ADVANCED CDC IMPLEMENTATION — MANDATORY FOR THIS SOLUTION

Implement the optional CDC requirement in its entirety as a high-value competitive differentiator.

CDC must be a real logical replication implementation, not periodic full-table polling disguised as CDC.

### CDC architecture

PostgreSQL WAL → wal2json → Python replication worker → Event validation → MongoDB projection → Durable checkpoint → Replication acknowledgment.

Use a dedicated Python worker with clearly separated modules for:

- Configuration.
- Replication connection.
- Initial snapshot.
- Event decoding.
- Event validation.
- Event ordering.
- Projection application.
- Checkpoint management.
- Recovery.
- Reconciliation.
- Logging and metrics.

### Initial snapshot

Implement a consistent initial snapshot coordinated with a PostgreSQL logical replication slot.

The implementation must:

- Establish a consistent WAL start position.
- Use a compatible exported snapshot mechanism.
- Load existing timesheet records.
- Preserve changes committed during the snapshot.
- Prevent snapshot and streaming gaps.
- Mark the projection ready only after initialization and required catch-up complete.
- Handle initial snapshot failure safely.
- Support controlled reinitialization when the previous snapshot cannot be resumed.

Use a staging projection or equivalent safe initialization mechanism so partially loaded data is never presented as a complete report source.

Verify the exact behavior of the selected PostgreSQL, wal2json, and Psycopg versions using official documentation and real integration tests.

Do not guess replication API behavior.

### Change event processing

Support:

- INSERT.
- UPDATE.
- DELETE.
- Transaction commit ordering.
- Multiple events within a transaction.
- Rollback isolation.
- Duplicate delivery.
- Worker restart.
- MongoDB interruption.
- PostgreSQL interruption.
- Malformed event detection.

Only committed source changes may modify the MongoDB projection.

Restrict the replication stream and projection to required timesheet data.

Never replicate password hashes, authentication credentials, or session data.

Do not log raw sensitive event payloads.

### MongoDB projection

Use the PostgreSQL timesheet ID as the MongoDB `_id`.

Store the minimum data required for reporting, including source IDs, dates, duration, relevant timesheet fields, and event position metadata.

Retrieve current user and project names from PostgreSQL when required.

Use appropriate MongoDB indexes for report queries.

### Checkpoint and delivery semantics

Implement reliable at-least-once processing with idempotent final state.

Do not make unsupported exactly-once delivery claims.

Use a single active replication consumer or enforce equivalent single-writer ownership.

Maintain a durable checkpoint representing successfully applied source transactions.

Use MongoDB replica set transactions to atomically commit projection changes and checkpoint state where supported by the verified design.

Requirements:

- Never acknowledge WAL progress before successful durable application.
- Preserve source transaction ordering.
- Prevent checkpoint regression.
- Prevent duplicate projection records.
- Prevent stale UPDATE replay from resurrecting deleted records.
- Correctly handle crash-after-write-before-acknowledgment scenarios.
- Resume from the last successfully committed checkpoint.
- Fail explicitly rather than silently skipping an unprocessable event.

Use bounded retries with exponential backoff and jitter.

Handle permanent failures differently from transient failures.

Document oversized transaction handling, replication-slot failure, and controlled rebuild procedures.

### Source selection and consistency

Implement PostgreSQL as the default authoritative report source.

Implement MongoDB as an optional configurable report reader with the same response schema and authorization rules.

MongoDB reports must be explicitly identified as eventually consistent.

Resolve current identity, role, account status, and permitted data scope through the authoritative backend security model.

Do not rely on replicated authorization data.

If MongoDB is explicitly selected but unavailable or not ready, return HTTP 503 according to the PRD.

If a fallback mode is implemented, make the fallback explicit, observable, and configurable.

Core PostgreSQL functionality must remain available during CDC or MongoDB failure.

Do not claim zero-lag or immediate MongoDB consistency unless it is proven by the implementation.

### Reconciliation

Implement a reconciliation utility that compares PostgreSQL and MongoDB after synchronization has caught up.

Verify:

- Source and projection record IDs.
- Record counts.
- Duration values.
- Total duration.
- User and project groupings.
- Filtered report results.
- Missing records.
- Extra records.
- Incorrect records.
- Deleted-record consistency.

Use a controlled comparison boundary or quiescent test dataset to avoid incorrectly reporting concurrent source writes as discrepancies.

Generate a machine-readable reconciliation artifact.

### CDC monitoring

Expose metrics and operational status for:

- Worker readiness.
- Snapshot status.
- Last successfully processed event.
- Checkpoint position.
- Replication lag.
- Retained WAL.
- Processing rate.
- Processing errors.
- Retry counts.
- Last reconciliation result.

Ensure replication slots cannot silently accumulate WAL indefinitely without an observable warning or documented operational response.

### CDC acceptance criteria

Implement and execute all official CDC acceptance tests:

- AT-06: Initial snapshot, concurrent changes, INSERT, UPDATE, DELETE, and rollback.
- AT-07: Worker or MongoDB outage followed by recovery.
- AT-08: Event replay after successful write but before checkpoint or acknowledgment, including update/delete ordering.
- AT-09: PostgreSQL and MongoDB report reconciliation.

Additionally, implement deterministic failure-injection tests around transaction application, checkpoint persistence, and WAL acknowledgment.

---

## 15. SECURITY HARDENING

Implement a documented security baseline aligned with relevant OWASP application security practices.

Include:

- Authentication and authorization enforcement.
- Role-Based Access Control.
- Object-level authorization.
- Protection against IDOR/BOLA.
- CSRF protection.
- XSS prevention.
- SQL injection prevention.
- Parameterized database queries.
- Password hashing.
- Session revocation.
- Session fixation prevention.
- Authentication rate limiting.
- Restricted CORS.
- Content Security Policy where compatible.
- Appropriate security headers.
- Input size limits.
- Pagination limits.
- Safe error responses.
- Least-privilege database accounts.
- Restricted internal service networking.
- Secret isolation.
- Sensitive log redaction.
- Dependency vulnerability scanning.
- Container image scanning.
- Non-root application containers.

Bind publicly exposed local development ports to localhost unless external access is explicitly configured.

Do not expose database, replication, Prometheus, or administrative interfaces unnecessarily.

Provide an optional local HTTPS configuration if practical, while documenting certificate setup and local HTTP limitations.

Implement a threat model covering authentication, access control, database access, report data leakage, browser security, CDC, and infrastructure boundaries.

Do not claim formal security certification or complete protection against all vulnerabilities.

---

## 16. AUDIT TRAIL

Implement an application audit trail for important security and business events.

Include:

- Successful authentication events.
- Relevant failed authentication attempts.
- Logout.
- User creation.
- User role changes.
- Account activation and deactivation.
- Timesheet creation.
- Timesheet modification.
- Timesheet deletion.
- Relevant administrative operations.

Audit records should contain appropriate metadata:

- Event ID.
- Actor ID.
- Action.
- Resource type.
- Resource ID.
- Timestamp.
- Outcome.
- Correlation ID.

Use transactional audit persistence for successful business mutations where appropriate.

Ensure failed operations are not incorrectly recorded as successful.

Avoid logging passwords, session identifiers, raw sensitive notes, or unnecessary personal information.

Restrict access to audit information.

Do not describe ordinary database audit tables as tamper-proof or immutable unless those properties are actually enforced.

---

## 17. OBSERVABILITY AND RESILIENCE

Implement operational visibility across the backend and CDC worker.

### Structured logging

Use consistent structured logs containing:

- Timestamp.
- Severity.
- Service name.
- Environment.
- Correlation ID.
- Operation name.
- Outcome.
- Duration where appropriate.
- Safe error metadata.

Implement request correlation across Nginx and backend components.

For CDC, use source event or transaction identifiers for processing correlation.

### Metrics

Use Spring Boot Actuator, Micrometer, and Prometheus.

Collect:

- HTTP request throughput.
- Request latency.
- Error rates.
- JVM memory usage.
- CPU utilization where available.
- Database connection-pool usage.
- Database query performance indicators.
- CDC processing throughput.
- CDC lag.
- CDC errors and retries.
- Service readiness.

Avoid unbounded metric label cardinality.

### Grafana

Provision working dashboards automatically through configuration files.

Include dashboards for:

1. Application health and API performance.
2. JVM and database connection health.
3. CDC processing and replication lag.
4. Relevant resource and error metrics.

Dashboards must use real collected metrics.

Do not create decorative dashboards disconnected from the application.

### Resilience

Implement:

- Explicit connection and request timeouts.
- Bounded retry policies.
- Exponential backoff and jitter for transient worker failures.
- Graceful shutdown.
- Database connection recovery.
- Readiness and liveness checks.
- Controlled failure responses.
- Resource cleanup.
- Correct transaction rollback.
- Graceful degradation when optional infrastructure is unavailable.

Avoid blindly retrying non-idempotent mutations.

Core service readiness must not depend on Grafana, Prometheus, or optional MongoDB availability.

---

## 18. DOCKER COMPOSE AND LOCAL INFRASTRUCTURE

Create a reproducible Docker Compose environment.

Expected services:

```text
nginx
backend
postgresql
mongodb
mongodb-init
cdc-worker
prometheus
grafana
```

Additional one-shot migration or initialization containers may be introduced when justified.

Serve the production-built React frontend through Nginx.

Provide a separate development workflow with hot reload only when beneficial.

Implement:

- Multi-stage Docker builds.
- Non-root application containers.
- Pinned base images.
- Persistent database volumes.
- Internal Docker networks.
- Explicit health checks.
- Correct dependency initialization order.
- MongoDB replica set initialization.
- PostgreSQL logical replication configuration.
- wal2json availability verification.
- Database migration.
- Safe seed execution.
- Configurable resource limits.
- Graceful shutdown.
- Explicit local port exposure.
- Optional observability profiles.
- Lightweight core-only execution.

Ensure Docker Compose configuration is compatible with Apple Silicon where reasonably possible.

Avoid unnecessary forced AMD64 emulation.

Optimize the development environment for limited local memory without sacrificing correctness.

The application must support a clean setup from a fresh repository clone.

Do not require manual installation of Java, Maven, Node.js, PostgreSQL, MongoDB, or Grafana on the host for the primary workflow.

---

## 19. COMPREHENSIVE AUTOMATED TESTING

Implement a complete multi-layer test strategy.

### Backend unit testing

Test:

- Authentication logic.
- User-management rules.
- Ownership checks.
- Timesheet validation.
- Reporting calculations.
- Date filters.
- Error mapping.
- Audit behavior.
- Concurrency-related business rules.

### Backend integration testing

Use Spring Boot integration tests and Testcontainers with real PostgreSQL.

Test:

- Database migrations.
- Repository queries.
- Database constraints.
- Authentication sessions.
- Session revocation.
- API authorization.
- CRUD operations.
- Transaction rollback.
- Report accuracy.
- Concurrent operations.
- Duplicate email races.
- Invalid numeric inputs.
- Data integrity.

Do not substitute H2 or mocked persistence for PostgreSQL-specific integration scenarios.

### Frontend testing

Use Vitest and React Testing Library.

Test:

- Login form.
- Form validation.
- Role-aware navigation.
- API error handling.
- Report rendering.
- Loading states.
- Empty states.
- Mutation behavior.
- Session expiration.

### End-to-end testing

Use Playwright against the actual running application.

Implement complete browser workflows for both USER and ADMIN.

Test:

- Login and logout.
- Admin user creation.
- Duplicate email rejection.
- User-role changes.
- Account deactivation.
- Session rejection after deactivation.
- Timesheet creation.
- Timesheet editing.
- Timesheet deletion.
- Report updates.
- Pagination.
- Date and project filtering.
- Unauthorized resource access.
- Empty report behavior.
- Browser refresh and session persistence.
- Backend failure feedback.
- Relevant responsive layouts.

### Security testing

Implement negative test cases including:

- Unauthenticated protected requests.
- User accessing admin endpoints.
- User accessing another user's timesheet.
- User modifying another user's timesheet.
- Admin modifying another user's timesheet.
- Unauthorized report filtering.
- Client-provided ownership manipulation.
- Invalid CSRF token.
- Session reuse after logout.
- Session reuse after account deactivation.
- Stale authorization after role changes.
- SQL injection inputs.
- XSS-related inputs.
- Login rate-limit behavior.
- Sensitive information leakage.
- Oversized or malformed input.

### CDC testing

Use real PostgreSQL logical replication and MongoDB integration environments.

Mock external behavior only for isolated unit tests, not for final CDC correctness claims.

### Resilience testing

Inject failures including:

- Backend restart.
- PostgreSQL restart.
- CDC worker restart.
- MongoDB restart.
- Interrupted CDC processing.
- Database connection interruption.
- Duplicate CDC event replay.
- Optional monitoring service unavailability.

Verify recovery behavior and committed-data integrity.

Run destructive and failure-injection tests in isolated disposable test environments, never against the primary development database.

### Mandatory acceptance tests

Implement all official EKSAD acceptance tests, AT-01 through AT-10.

Create a traceability matrix linking:

Requirement ID → Acceptance Test ID → Implementation Module → Automated Test → Test Evidence → Final Status.

Use explicit statuses:

- PASS
- FAIL
- NOT RUN
- BLOCKED

Never report a test as passed unless it has actually executed successfully.

---

## 20. PERFORMANCE ENGINEERING

Implement reproducible k6 performance tests.

Cover:

- Login under appropriate controlled load.
- Timesheet listing.
- Timesheet creation.
- Timesheet update.
- Timesheet deletion.
- Personal reports.
- Cross-user reports.
- Concurrent read and write operations.

Use deterministic synthetic datasets.

Provide configurable dataset sizes, such as:

- 1,000 timesheet records.
- 10,000 timesheet records.
- 100,000 timesheet records.

Use realistic combinations of users, projects, dates, and durations.

Measure:

- p50 latency.
- p95 latency.
- p99 latency.
- Throughput.
- Error rate.
- CPU consumption where measurable.
- Memory consumption.
- Database query performance.
- Connection-pool behavior.
- CDC processing throughput.
- CDC catch-up behavior.

Use an initial report API p95 target of 500 ms under a documented representative local workload.

Treat this as an internal engineering target, not an official EKSAD requirement or an established production SLA.

Record the actual hardware, CPU architecture, container limits, dataset size, concurrency, warm-up period, and test duration.

Investigate bottlenecks using evidence before optimizing.

Do not introduce Redis or additional caching infrastructure unless measurements demonstrate a meaningful need and consistency can be preserved.

Generate raw benchmark results and a readable performance report.

---

## 21. CI/CD AND ENGINEERING QUALITY GATES

Implement a GitLab CI pipeline suitable for the EKSAD repository environment.

Include stages for:

1. Configuration validation.
2. Formatting and linting.
3. Type checking.
4. Backend unit tests.
5. Frontend unit tests.
6. Python unit tests.
7. Architecture tests.
8. Integration tests.
9. Application builds.
10. Dependency vulnerability scanning.
11. Docker image builds and scanning.
12. E2E and CDC acceptance tests.
13. Test artifact publishing.

Design test stages around the actual runner capabilities required by Docker and Testcontainers.

Document runner prerequisites.

Implement reproducible dependency installation.

Publish applicable JUnit XML, coverage reports, security reports, Playwright reports, and benchmark artifacts.

Fail appropriate quality gates when:

- Required tests fail.
- Compilation fails.
- Type checking fails.
- Architecture constraints are violated.
- Migration validation fails.
- API contract verification fails.
- Critical security findings remain unresolved.

Do not silently suppress security findings or disable failing tests.

If a vulnerability exception is unavoidable, document its severity, rationale, mitigation, and review requirement.

Target strong test coverage for critical business logic rather than inflating coverage through trivial tests.

Aim for at least 90% meaningful coverage of critical service and security decision logic where practical.

Do not claim remote CI success unless the pipeline has actually executed remotely.

---

## 22. REQUIRED DOCUMENTATION AND ARTIFACTS

Create one centralized documentation directory named exactly `documentations`.

All documentation must reflect the final implemented codebase, not an outdated initial design.

Create at least the following documentation.

### General

- `README.md`
- `IMPLEMENTATION_PLAN.md`
- `IMPLEMENTATION_STATUS.md`
- `REQUIREMENTS_TRACEABILITY_MATRIX.md`
- `SETUP_GUIDE.md`
- `USER_GUIDE.md`
- `DEVELOPMENT_GUIDE.md`
- `CONFIGURATION_REFERENCE.md`
- `TROUBLESHOOTING.md`
- `DEMO_GUIDE.md`
- `KNOWN_LIMITATIONS.md`

### Architecture

```text
architecture/
├── SYSTEM_ARCHITECTURE.md
├── COMPONENT_DIAGRAM.md
├── REQUEST_FLOW.md
├── SEQUENCE_DIAGRAMS.md
├── MODULE_BOUNDARIES.md
├── DATA_FLOW_DIAGRAM.md
├── DEPENDENCY_MAP.md
└── SCALABILITY_AND_TRADEOFFS.md
```

Use Mermaid or equivalent version-controlled diagram sources.

Include:

- System context diagram.
- Container diagram.
- Backend component diagram.
- Authentication sequence.
- Timesheet CRUD sequence.
- Report-generation sequence.
- CDC synchronization sequence.
- CDC recovery sequence.
- Trust boundaries.
- Technology relationships.

### Database

```text
database/
├── DATA_MODEL.md
├── ERD.md
├── DATA_DICTIONARY.md
├── MIGRATION_GUIDE.md
├── INDEXING_STRATEGY.md
├── QUERY_ANALYSIS.md
└── BACKUP_AND_RESTORE.md
```

### API

```text
api/
├── API_REFERENCE.md
├── AUTHENTICATION.md
├── ERROR_REFERENCE.md
├── openapi.yaml
└── postman_collection.json
```

### Security

```text
security/
├── SECURITY_ARCHITECTURE.md
├── THREAT_MODEL.md
├── AUTHORIZATION_MATRIX.md
├── SECURITY_TEST_REPORT.md
├── DEPENDENCY_AUDIT.md
└── SECURITY_LIMITATIONS.md
```

### CDC

```text
cdc/
├── CDC_ARCHITECTURE.md
├── INITIAL_SNAPSHOT.md
├── EVENT_PROCESSING.md
├── CHECKPOINT_AND_RECOVERY.md
├── CONSISTENCY_MODEL.md
├── RECONCILIATION_GUIDE.md
├── FAILURE_SCENARIOS.md
└── CDC_TEST_REPORT.md
```

### Observability

```text
observability/
├── MONITORING_GUIDE.md
├── METRICS_REFERENCE.md
├── LOGGING_GUIDE.md
├── GRAFANA_GUIDE.md
└── HEALTH_CHECKS.md
```

### Testing

```text
testing/
├── TEST_STRATEGY.md
├── TEST_EXECUTION_GUIDE.md
├── END_TO_END_TEST_GUIDE.md
├── MANUAL_ACCEPTANCE_TESTS.md
├── AUTOMATED_TEST_REPORT.md
├── REGRESSION_TEST_REPORT.md
├── INTEGRATION_TEST_REPORT.md
├── RESILIENCE_TEST_REPORT.md
└── FINAL_TEST_SUMMARY.md
```

### Performance

```text
performance/
├── BENCHMARK_METHODOLOGY.md
├── BENCHMARK_RESULTS.md
├── BOTTLENECK_ANALYSIS.md
└── OPTIMIZATION_RECOMMENDATIONS.md
```

### Operations

```text
operations/
├── LOCAL_OPERATIONS_GUIDE.md
├── INCIDENT_RUNBOOK.md
├── RECOVERY_RUNBOOK.md
├── DATABASE_RECOVERY.md
├── CDC_RECOVERY.md
└── PRODUCTION_READINESS.md
```

### Engineering decisions

Create Architecture Decision Records documenting:

- Spring Boot selection over Quarkus.
- Modular Monolith selection.
- Session-based authentication selection.
- PostgreSQL as source of truth.
- Direct SQL aggregation.
- CDC implementation strategy.
- MongoDB projection and consistency model.
- Docker Compose orchestration.
- Dependency and security decisions.
- Rejected alternatives and trade-offs.

### AI Prompt Logs

```text
prompt-logs/
├── ORIGINAL_IMPLEMENTATION_PROMPT.md
├── PROMPT_HISTORY.md
├── AI_OUTPUT_REVIEW.md
└── HUMAN_VERIFICATION_GUIDE.md
```

Capture the actual prompts available in the session, tool/model information when verifiable, implementation decisions, AI-generated output that was accepted or rejected, identified issues, corrective actions, and validation results.

Do not invent historical prompts, model identities, human reviews, or unavailable conversation records.

Do not expose hidden model reasoning or secrets.

### Generated artifacts

```text
artifacts/
├── test-results/
├── coverage/
├── playwright/
├── screenshots/
├── benchmark-results/
├── reconciliation/
├── security-scans/
├── database-query-plans/
├── architecture-diagrams/
└── execution-evidence/
```

Store sanitized, reproducible, meaningful artifacts generated from actual executions.

Do not commit sensitive data, credentials, session storage, browser authentication state, database dumps containing secrets, or unnecessary large binary artifacts.

Where a tool produces an artifact that cannot safely be committed, document how to regenerate it locally.

Create a documentation index that links every important guide and artifact.

All source code, technical identifiers, and code comments must be written in professional English.

Write technical documentation in clear English, with an Indonesian quick-start and assessment demonstration guide.

---

## 23. DETAILED SETUP GUIDE

The SETUP_GUIDE.md must be comprehensive enough for a new developer with no prior familiarity with the project.

Include:

- Hardware and software prerequisites.
- macOS, Linux, and relevant Windows/WSL considerations.
- Apple Silicon compatibility.
- Docker installation verification.
- Python installation verification.
- Repository cloning.
- Virtual environment initialization.
- `.env` initialization.
- Credential configuration.
- Port configuration.
- Starting the full application.
- Starting core-only mode.
- Enabling observability.
- Database initialization.
- Migration.
- Seed execution.
- Accessing the frontend.
- Accessing Swagger UI.
- Accessing Grafana.
- Accessing Prometheus.
- Connecting to PostgreSQL and MongoDB.
- Running all test suites.
- Running performance benchmarks.
- Running CDC reconciliation.
- Stopping services safely.
- Backup and restore.
- Troubleshooting common issues.

Provide exact commands that match the final implementation.

Document how users obtain generated seed credentials from their local `.env` without committing actual credentials to documentation.

Do not leave setup instructions dependent on undocumented manual actions.

---

## 24. DETAILED END-TO-END RELIABILITY TEST GUIDE

Create `documentations/testing/END_TO_END_TEST_GUIDE.md`.

This document must allow me to personally evaluate the reliability of the application, even without reviewing every source file.

For each scenario, provide:

- Test ID.
- Related PRD requirement.
- Test objective.
- Required preconditions.
- Test data.
- Exact execution steps.
- Expected result.
- API verification.
- Database verification where applicable.
- Expected logs or metrics where applicable.
- Pass/fail criteria.
- Actual executed result, if available.
- Artifact reference.
- Cleanup or recovery instructions.

Include detailed manual scenarios covering:

### Functional reliability

- Login and logout.
- Admin and User role separation.
- User management.
- Full timesheet CRUD.
- Report calculation sequence of 120 → 90 → 60 minutes.
- Empty reports.
- Date boundaries.
- Invalid durations.
- Pagination.
- Duplicate email handling.

### Security reliability

- Unauthorized access.
- Resource ownership bypass attempts.
- Admin mutation restrictions.
- Session invalidation.
- Role changes.
- Account deactivation.
- Invalid request handling.
- Sensitive data exposure checks.

### Transactional reliability

- Concurrent changes.
- Duplicate email race conditions.
- Failed transactions.
- Data consistency after rollback.
- Prevention of unintended lost updates where implemented.

### Infrastructure reliability

- Restart the backend.
- Restart PostgreSQL.
- Stop MongoDB.
- Stop the CDC worker.
- Restore services.
- Verify core functionality during optional service failure.
- Verify data persistence after container restart.
- Verify health and readiness transitions.

### CDC reliability

- Snapshot while source changes occur.
- INSERT synchronization.
- UPDATE synchronization.
- DELETE synchronization.
- Rollback isolation.
- Worker restart recovery.
- MongoDB outage recovery.
- Event duplication.
- Checkpoint replay.
- Update/delete ordering.
- PostgreSQL/MongoDB report comparison.
- Projection catch-up.

### Performance reliability

- Baseline load test.
- Concurrent workloads.
- Large-dataset reporting.
- Database query-plan verification.
- Resource monitoring.
- CDC catch-up measurement.

Provide copy-paste-ready commands and clearly identify which commands are safe for the primary local environment and which require an isolated disposable test environment.

---

## 25. COMPETITIVE DEMONSTRATION STRATEGY

Create a professional assessment demonstration guide.

The demonstration must showcase:

1. Architecture overview.
2. Technology-stack relationships.
3. Modular codebase structure.
4. One-command local startup.
5. Login and role-based navigation.
6. Admin user management.
7. Timesheet CRUD.
8. The official 120 → 90 → 60-minute report calculation.
9. PostgreSQL data verification.
10. Unauthorized access rejection.
11. Automated acceptance test evidence.
12. API documentation.
13. Grafana metrics.
14. CDC synchronization.
15. Worker failure and restart recovery.
16. MongoDB reconciliation.
17. Engineering decisions and trade-offs.
18. Known limitations.

Prioritize the mandatory assessment requirements before advanced functionality.

Use deterministic demonstration data and a repeatable demo procedure.

Provide a short core-only demonstration and an extended technical demonstration including CDC and observability.

Do not fabricate assessment scoring or claim guaranteed superiority over other participants.

---

## 26. IMPLEMENTATION ORDER

Execute the implementation in the following phases.

### Phase 1 — Discovery and architecture

- Analyze requirements.
- Create implementation plan.
- Establish repository structure.
- Define architecture.
- Verify dependencies.
- Create traceability matrix.

### Phase 2 — Infrastructure foundation

- Docker Compose.
- Environment management.
- main.py orchestration.
- PostgreSQL.
- Flyway.
- Frontend and backend scaffolding.
- CI foundation.

### Phase 3 — Core backend

- Authentication.
- Security.
- User management.
- Project listing.
- Timesheet management.
- Reporting.
- API contracts.
- Audit trail.

### Phase 4 — Frontend implementation

- Design system.
- Authentication pages.
- Dashboard.
- Timesheet management.
- Admin management.
- Reports.
- Error handling.
- API integration.

### Phase 5 — Core verification

- Unit testing.
- Integration testing.
- E2E testing.
- Security testing.
- Official core acceptance tests.

Resolve all core functional failures before proceeding.

### Phase 6 — CDC implementation

- WAL configuration.
- Initial snapshot.
- Logical replication.
- MongoDB projection.
- Checkpoint management.
- Recovery.
- Reconciliation.
- CDC integration tests.

### Phase 7 — Observability and engineering hardening

- Structured logging.
- Metrics.
- Grafana.
- Security scanning.
- Performance benchmarking.
- Resilience testing.
- Resource optimization.

### Phase 8 — Final audit and documentation

- End-to-end architecture review.
- Functional review.
- Security review.
- Reliability review.
- Performance review.
- Dependency review.
- Documentation completion.
- Final clean-environment verification.

Continue through every phase until the implementation is complete or a genuine external blocker prevents further progress.

If an optional infrastructure component is blocked, preserve the verified core implementation and document the precise blocker rather than replacing it with a fake implementation.

---

## 27. FINAL COMPREHENSIVE ENGINEERING AUDIT

After implementation, perform a systematic review of the entire codebase.

Review:

- Functional correctness.
- Requirement compliance.
- Authentication bypass.
- Authorization bypass.
- Resource ownership.
- Data integrity.
- Transaction boundaries.
- Session management.
- Concurrency risks.
- Race conditions.
- Query efficiency.
- Dependency vulnerabilities.
- Secret exposure.
- Error handling.
- Resource leaks.
- CDC event ordering.
- Checkpoint consistency.
- Recovery behavior.
- Container security.
- Observability.
- Performance bottlenecks.
- Code maintainability.
- Dead code.
- Duplicate logic.
- Unnecessary dependencies.
- Documentation accuracy.
- Test gaps.

Classify findings by severity:

- P0: Critical.
- P1: High.
- P2: Medium.
- P3: Low.

Implement justified fixes and improvements for all actionable findings within the project scope.

Re-run relevant regression tests after each significant fix.

Do not degrade existing functionality or security to make tests pass.

Do not rewrite a working architecture without measurable justification.

Create `documentations/FINAL_ENGINEERING_AUDIT.md` containing:

- Finding ID.
- Severity.
- Affected files.
- Root cause.
- Impact.
- Implemented correction.
- Verification.
- Remaining limitations.

---

## 28. DEFINITION OF DONE

The implementation is considered complete only when the following conditions are satisfied and supported by actual verification evidence:

- All mandatory PRD requirements are implemented.
- All optional CDC requirements are implemented.
- The required three-layer backend architecture is preserved.
- Repository structure is modular and readable.
- Frontend and backend operate correctly together.
- Docker Compose can initialize the application from a clean environment.
- main.py provides the documented orchestration workflow.
- Python dependencies are isolated in venv.
- Runtime configuration is centralized through `.env`.
- Actual credentials are not committed.
- Database migrations and seed mechanisms work.
- Authentication and authorization tests pass.
- User and Admin ownership restrictions are enforced.
- PostgreSQL report calculations are correct.
- Official acceptance tests AT-01 through AT-10 pass.
- CDC snapshot and replication work.
- CDC restart and replay recovery work.
- PostgreSQL and MongoDB reconcile correctly after catch-up.
- Unit, integration, E2E, security, and resilience tests are executed.
- Applicable performance benchmarks are executed and documented.
- Observability components expose working metrics.
- Relevant critical and high-severity findings are resolved or explicitly documented as unresolved blockers.
- Documentation matches the final implementation.
- Setup and testing guides contain verified executable commands.
- Generated artifacts represent actual execution results.
- No unfinished placeholders remain in required functionality.

If any condition cannot be satisfied, explicitly report its status, reason, impact, and reproduction steps.

Never hide an incomplete requirement behind a successful build or a high code coverage percentage.

---

## 29. EXECUTION CONSTRAINTS

Do not:

- Deploy the application to an external production environment.
- Push to a remote repository.
- Create paid external infrastructure.
- Introduce cloud service dependencies.
- Expose credentials.
- Perform destructive operations against existing user data.
- Remove existing working functionality without justification.
- Skip required tests.
- Fabricate implementation or test evidence.
- Implement approval workflows, payroll, corporate SSO, HR integrations, overtime calculations, daily duration caps, historical date restrictions, or overlapping schedule restrictions that are explicitly outside the PRD scope.

Do not introduce Kafka, RabbitMQ, Kubernetes, Redis, service mesh, AI chatbots, or unrelated infrastructure solely for architectural complexity.

Use local, reproducible, open-source infrastructure wherever practical.

Optimize execution efficiency by inspecting relevant files, avoiding repeated full-codebase scans, reusing valid test results when the affected code has not changed, and running a final comprehensive regression suite after implementation.

If the session is interrupted by a context or execution limit, persist the actual implementation progress, completed verification, remaining tasks, and resume instructions in IMPLEMENTATION_STATUS.md.

Do not treat context exhaustion as project completion.

---

## 30. REQUIRED FINAL DELIVERY REPORT

After completing implementation and verification, provide a concise but comprehensive final engineering report containing:

1. Executive implementation summary.
2. Final architecture.
3. Final technology stack and actual versions.
4. Implemented mandatory requirements.
5. Implemented optional enhancements.
6. Repository structure summary.
7. Actual test execution results.
8. Official acceptance test status from AT-01 to AT-10.
9. Security findings and resolution status.
10. Performance benchmark results.
11. CDC synchronization and reconciliation results.
12. Current service health.
13. Known limitations and unresolved blockers.
14. Exact commands required to start the project.
15. Exact commands required to execute tests.
16. Important documentation and artifact paths.
17. Final engineering readiness assessment.

Clearly separate verified results from assumptions, targets, and unexecuted checks.

Your primary objective is to deliver a technically excellent, fully functional, reliable, secure, demonstrable, and maintainable Timesheet application that satisfies the official EKSAD requirements and demonstrates mature production engineering practices.

Begin by inspecting the workspace and official PRD, then proceed with the entire implementation lifecycle.

Do not stop at planning. Implement, execute, verify, fix, and document.