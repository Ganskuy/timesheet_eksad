# Recovery order

Restore PostgreSQL availability first; verify migration history and role grants. Bring up backend and confirm /health and seed authentication. Start Nginx; verify personal report scope. Restore MongoDB replica-set availability and start the single worker. Compare a quiescent projection before enabling MongoDB reports. Bring up Prometheus and Grafana last. See [database recovery](DATABASE_RECOVERY.md) and [CDC recovery](CDC_RECOVERY.md).
