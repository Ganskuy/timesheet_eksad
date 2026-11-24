# Security controls

Spring Session JDBC persists an opaque server-side session. Password verification uses bcrypt and a dummy hash when an email is unknown. Nginx restricts login rate and body size; the application validates typed DTOs and rejects unsupported JSON fields. Hibernate automatic schema mutation is disabled. The runtime role cannot administer the database. PostgreSQL logical replication is a trusted service capability; control of that account has broader implications than the configured timesheet-only stream.
