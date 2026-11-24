# Troubleshooting

| Symptom | Diagnosis | Recovery |
|---|---|---|
| Docker socket missing | docker info cannot reach the daemon | Start Docker Desktop or the Linux Docker daemon, then run python3 main.py doctor |
| WEB_PORT in use | Another process owns the loopback listener | Select a free WEB_PORT and run up |
| Seed credentials rejected | The existing database retains its original hash | Use credentials corresponding to that volume or an authorized account-management procedure |
| 403 saving a form | Session/token pair is expired or ownership is missing | Refresh, sign in again, and edit your own entry |
| MongoDB report 503 | Source was explicitly selected and is unavailable or has no ready checkpoint | Check worker status, MongoDB and replication slot; select postgresql for authoritative reporting |
| CDC refuses a slot/checkpoint mismatch | Snapshot interrupted, WAL removed, or data restored independently | Follow operations/CDC_RECOVERY.md. Preserve PostgreSQL data |
| Registry or package pull is slow | Fresh builds download substantial dependencies | Check free disk space, registry connectivity and Docker resource limits; repeat startup to reuse completed layers |
| Service health is starting | Docker is initializing a database or compiling images | Use python3 main.py logs and status; check one-shot init exit code |
