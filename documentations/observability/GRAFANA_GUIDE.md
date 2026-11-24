# Grafana

Open localhost:3196 with username admin and the local GRAFANA_PASSWORD. The provisioned Timesheet operations dashboard uses the metrics datasource at http://prometheus:9090. Generate local read traffic and widen the time window if rate panels are empty immediately after startup. Dashboard definitions and datasource provisioning live under infrastructure/grafana.

The twelve panels cover API request rate, mean response time, HTTP server errors, JVM memory and CPU, active and waiting database connections, worker readiness, retries, throughput, retained WAL and transport lag. A quiet system can have no rate samples until the selected window contains scrapes and traffic.
