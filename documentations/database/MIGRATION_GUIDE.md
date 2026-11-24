# Migrations

Apply migrations through backend startup. V1 defines business tables, session storage, seed projects and grants. V2 adds CDC barriers, V3 adds persistent session revocation and V4 adds the feedback guard. Add a new V-number for changes. Inspect installed versions using `SELECT version,description,success FROM flyway_schema_history ORDER BY installed_rank;`. A checksum failure requires investigation of the applied SQL and source history. Back up before schema changes.
