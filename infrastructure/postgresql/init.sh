#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -v app="$APP_PASSWORD" -v migration="$MIGRATION_PASSWORD" -v cdc="$CDC_PASSWORD" <<'SQL'
CREATE ROLE timesheet_app LOGIN PASSWORD :'app';
CREATE ROLE migrator LOGIN PASSWORD :'migration';
CREATE ROLE timesheet_cdc REPLICATION LOGIN PASSWORD :'cdc';
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT CREATE ON SCHEMA public TO migrator;
SQL
