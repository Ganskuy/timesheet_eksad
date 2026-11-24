# Service dependencies

PostgreSQL initializes roles before Flyway connects. Backend readiness includes database availability; the Nginx health route calls backend readiness. The worker requires an initialized MongoDB replica set, the migrated PostgreSQL schema and permissions on the slot. Prometheus scrapes the backend and worker independently. Grafana queries Prometheus via its provisioned internal URL. A stopped optional monitor leaves business requests available.
