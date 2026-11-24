# Data dictionary

| Relation | Key fields and meaning |
|---|---|
| users | id, display name, case-insensitive unique email, bcrypt hash, constrained role, active flag, timestamps, session_version |
| projects | id, unique code, name, active selection flag |
| timesheets | id, owning user_id, project_id, work_date, activity up to 240 characters, positive int duration_minutes, optional notes up to 2,000 characters, timestamps |
| audit_events | event ID, actor ID when known, action, resource type and ID, outcome, correlation ID, creation time |
| spring_session / spring_session_attributes | Session identity and expiry with serialized attributes; cascading attribute cleanup |
| cdc_barriers | Unique per-startup marker inserted and deleted by the worker |
| cdc_feedback_guard | Slot name, projection lineage and greatest projection-bearing LSN approved for feedback |
| flyway_schema_history | Applied migration version, checksum and result |

Mongo timesheet_projection uses the source ID as _id. Checkpoints record a durable LSN, lineage, catch-up marker and readiness.
