CREATE TABLE users (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name varchar(120) NOT NULL CHECK(trim(name)<>''),
 email varchar(254) NOT NULL, password_hash text NOT NULL, role text NOT NULL CHECK(role IN ('ADMIN','USER')),
 active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email ON users(lower(email));
CREATE TABLE projects (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, code text UNIQUE NOT NULL, name text NOT NULL, active boolean NOT NULL DEFAULT true);
INSERT INTO projects(code,name) VALUES ('OPS','Platform operations'),('DEV','Product engineering'),('RND','Research and design');
CREATE TABLE timesheets (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, user_id bigint NOT NULL REFERENCES users, project_id bigint NOT NULL REFERENCES projects,
 work_date date NOT NULL, activity varchar(240) NOT NULL CHECK(trim(activity)<>''), duration_minutes integer NOT NULL CHECK(duration_minutes>0),
 notes varchar(2000), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX timesheet_owner_date ON timesheets(user_id,work_date DESC,id DESC);
CREATE INDEX timesheet_date ON timesheets(work_date DESC,id DESC);
CREATE INDEX timesheet_project_date ON timesheets(project_id,work_date);
CREATE TABLE audit_events(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor_id bigint, action text NOT NULL, resource_type text NOT NULL, resource_id bigint, outcome text NOT NULL, correlation_id text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE spring_session(primary_id char(36) PRIMARY KEY, session_id char(36) UNIQUE NOT NULL, creation_time bigint NOT NULL,last_access_time bigint NOT NULL,max_inactive_interval integer NOT NULL,expiry_time bigint NOT NULL, principal_name varchar(100));
CREATE INDEX session_expiry ON spring_session(expiry_time);
CREATE TABLE spring_session_attributes(session_primary_id char(36) REFERENCES spring_session ON DELETE CASCADE, attribute_name varchar(200) NOT NULL, attribute_bytes bytea NOT NULL, PRIMARY KEY(session_primary_id,attribute_name));
GRANT SELECT,INSERT,UPDATE ON users TO timesheet_app;
GRANT SELECT ON projects TO timesheet_app;
GRANT SELECT,INSERT,UPDATE,DELETE ON timesheets,spring_session,spring_session_attributes TO timesheet_app;
GRANT INSERT ON audit_events TO timesheet_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO timesheet_app;
GRANT SELECT ON timesheets TO timesheet_cdc;
