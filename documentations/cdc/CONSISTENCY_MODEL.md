# Consistency model

PostgreSQL reports reflect committed changes. MongoDB reads a snapshot transaction with a readiness check and the same authorization scope. Source names come from PostgreSQL. Data may lag following a write or when the worker is stopped. A missing ready checkpoint or unavailable MongoDB returns 503 when explicitly selected. Change REPORT_SOURCE to choose the reader and recreate the backend. /api/reports/activity-trend always reads PostgreSQL and is labeled accordingly.
