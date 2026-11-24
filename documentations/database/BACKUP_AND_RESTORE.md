# Backups

Use `python3 main.py backup` to stream a PostgreSQL custom-format archive to backups/. File permissions are private on Unix. Restore creates a new database and requires confirmation. The archive excludes the Mongo projection; rebuilding it from the restored PostgreSQL source needs a new coordinated slot/snapshot. Follow the [recovery procedure](../operations/DATABASE_RECOVERY.md).
