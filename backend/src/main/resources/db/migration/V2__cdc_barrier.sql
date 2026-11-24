CREATE TABLE cdc_barriers(id uuid PRIMARY KEY);
GRANT SELECT, INSERT, DELETE ON cdc_barriers TO timesheet_cdc;
