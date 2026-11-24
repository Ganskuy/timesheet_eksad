CREATE TABLE cdc_feedback_guard (
 slot_name text PRIMARY KEY,
 lineage uuid NOT NULL,
 applied_lsn pg_lsn NOT NULL
);
GRANT SELECT,INSERT,UPDATE ON cdc_feedback_guard TO timesheet_cdc;
