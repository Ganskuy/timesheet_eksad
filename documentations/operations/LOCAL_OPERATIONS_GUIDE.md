# Local operations

init generates the private environment and venv. doctor validates Docker and configuration. up builds and waits; down preserves persistent volumes. Use status, health and logs while running. Choose the full, core-only or observability profile at startup. Switching to a smaller profile on an existing stack is simplest with down followed by the desired up. Backup, then rehearse restore separately before a schema change.
