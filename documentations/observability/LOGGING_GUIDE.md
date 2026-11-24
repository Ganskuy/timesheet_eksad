# Logging

Run python3 main.py logs for bounded recent service output. The JVM emits ECS JSON. The security filter propagates a validated proxy request ID into MDC and response headers. Successful business changes insert an audit row inside the same transaction. Worker retry logs include error class and attempt without raw event contents. Share only the relevant sanitized excerpt; Docker environment and session tables contain secrets.

The CDC worker logs the WAL position as correlationId after acknowledging a nonempty source transaction. Entries include UTC timestamp, service, environment, change count and elapsed milliseconds. Row payloads are excluded.
