# Set up a local workspace

Use macOS (Intel or Apple Silicon), Linux with the Docker Compose plugin, or Windows with Docker Desktop and a WSL2 terminal. Run commands from a writable local checkout. On Windows launch with `py -3` if Python is installed under that launcher. Keep Docker running while the application is in use. The local build needs registry and Maven/npm/PyPI network access. Budget multiple GB for images, build cache and data. The assessment machine used an ARM64 Docker VM with 8 CPUs and approximately 3.8 GiB assigned RAM. Concurrent builds, two database stacks and observability consume additional memory.

Obtain the provided repository locally. For a Git handoff, run `git clone <the repository URL supplied by the assessor> timesheet`, then `cd timesheet`. No remote is supplied by this checkout.

```sh
python3 --version
docker version
docker compose version
python3 main.py init
python3 main.py doctor
python3 main.py up
python3 main.py status
python3 main.py health
```

Init creates the root venv and a mode-0600 .env on Unix. Open .env locally for seed credentials. Change WEB_PORT before startup if 8186 is occupied. Keep initialization credentials stable after the databases have initialized. Editing a password in .env alone does not rotate the stored database credential. System timestamps use timezone-aware PostgreSQL values. A work date is a calendar date.

For a smaller environment, run `python3 main.py down` followed by `python3 main.py up --core-only`. For dashboards use `python3 main.py up --observability`. Normal startup applies Flyway and idempotently seeds the fictitious admin and user accounts. Three active projects are created in V1. With the database running, `python3 main.py migrate` or `python3 main.py seed` recreates the backend and re-executes both startup checks. Historical accounts keep their current credentials and role.

| Interface | Address or command |
|---|---|
| Frontend | http://localhost:8186 |
| API documentation | http://localhost:8186/swagger-ui/index.html |
| Readiness | http://localhost:8186/health |
| Grafana | http://localhost:3196 ; username admin, password in GRAFANA_PASSWORD |
| Prometheus | http://localhost:9196 |
| PostgreSQL interactive (local operator) | docker compose exec postgresql psql -U postgres -d timesheet |
| MongoDB interactive | docker compose exec mongodb mongosh -u root --authenticationDatabase admin -p |
| MongoDB report source | Set REPORT_SOURCE=mongodb in .env and run python3 main.py up. Switch back to postgresql the same way. |

```sh
python3 main.py test --unit
python3 main.py test --integration
python3 main.py test --e2e
python3 main.py test --security
python3 main.py test --cdc
python3 main.py test --all
python3 main.py benchmark
python3 main.py reconcile
python3 main.py backup
python3 main.py restore --file backups/your-archive.dump
python3 main.py down
```

Restore prompts for RESTORE and creates a separately named recovery database. Use the filename printed by backup. Backups contain private data including credential hashes and session state. The normal startup path keeps ports on loopback. Before serving over HTTPS, configure TLS termination and set COOKIE_SECURE=true.

## Mulai cepat

Jalankan Docker, buka terminal di direktori proyek, lalu jalankan `python3 main.py init` dan `python3 main.py up`. Buka localhost:8186 dan masuk memakai akun di .env. Untuk demo inti tanpa MongoDB, pilih `up --core-only` dari kondisi berhenti. Periksa `python3 main.py status` dan `python3 main.py health`. Akhiri dengan `python3 main.py down` agar volume data tetap tersimpan.
