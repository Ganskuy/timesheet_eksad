# Running tests

Initialize once with python3 main.py init. The default python3 main.py test and test --all run unit, architecture, Testcontainers, HTTP functional/security, browser and CDC checks. Each --unit, --integration, --security, --e2e or --cdc selects the corresponding subset. A native Java toolchain and Chrome with frontend dependencies can accelerate developer runs. Docker build targets provide alternate tooling. Run venv/bin/python scripts/testing/clean_setup.py from a Git checkout for the independent fresh-setup and backup/restore rehearsal.

Failure logs identify the HTTP route and expected/observed status or the named readiness boundary. Test credentials are random. Dispose of failure traces containing browser state locally. Only sanitized evidence belongs under documentations/artifacts. The dedicated disposable project is torn down on success or failure.
