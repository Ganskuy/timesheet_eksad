# Monitoring

Start with `python3 main.py up --observability`. Prometheus polls /actuator/prometheus on the backend and /metrics on the worker every ten seconds. Open Prometheus Targets to check scrape status before reading graphs. A missing sample is distinct from zero traffic. Evaluate API errors alongside JVM memory, connection pool usage, worker readiness and retained WAL.
