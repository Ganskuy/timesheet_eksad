# Local development

The root CLI uses Docker for the complete runtime. For faster frontend iteration, use Node 24 and npm ci in frontend. Run npm test, npm run lint, npm run build and npm run dev. The Vite development proxy expects a local backend at 127.0.0.1:18486. The production image uses same-origin Nginx.

Use backend/mvnw from the backend directory with a Java 21+ JDK. Run ./mvnw test for unit and architecture checks. Run ./mvnw -Dtest=PostgresIT test with Docker available to test migration and rollback against real PostgreSQL. On Windows call mvnw.cmd. Testcontainers launches independent, short-lived containers.

Worker development uses only the root venv. Run venv/bin/python -m pip install -r services/cdc-worker/requirements-dev.txt, then venv/bin/python -m pytest services/cdc-worker and venv/bin/ruff check services/cdc-worker. To exercise real replication use python3 main.py test --cdc. Always retain the shared role/ownership filter when adding report readers.

CI uses a dedicated trusted Linux shell runner tagged eksad-docker. It requires Docker Compose, JDK 21, Node 24, Python 3.10+, Trivy, registry/package network access and permission to start disposable Docker containers. Restrict jobs to trusted source. Maven Wrapper and npm ci use the repository manifests. CI failures in scanner gates require review of the individual findings.

On macOS, an iCloud-evicted Maven target directory can stall JaCoCo while the JVM writes coverage at shutdown. Keep a local copy of build inputs and generated files available, or run the regression in a fresh checkout outside cloud-managed Documents. For local GitLab-equivalent contract validation, run `npx --no-install openapi-typescript ../documentations/api/openapi.yaml -o src/contract.ts --check` from frontend after npm ci. The browser HTML report is generated under .runtime/playwright-report and the pipeline publishes it with the assessment artifacts.
