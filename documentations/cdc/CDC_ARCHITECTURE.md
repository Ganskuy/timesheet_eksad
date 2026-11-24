# Replication contract

A dedicated PostgreSQL replication user opens a logical connection with Psycopg 2 and acquires a session advisory lock on its control connection. The timesheet_v1 slot uses wal2json format 1. PostgreSQL 16.16 requires the plugin allowlist entry output_plugin_libraries=wal2json. Only public.timesheets and the private worker barrier table enter the decoded stream. The replication role is a trusted infrastructure principal.

Slot creation exports the consistent snapshot. The SQL reader imports that snapshot into a read-only repeatable-read transaction before its first data query. The replication connection stays open during initial load. A server-side cursor reads 500 rows at a time. MongoDB stores the source ID as _id. The report reader requires a ready checkpoint before accessing the collection. The worker enqueues a unique committed barrier after the snapshot and marks the projection ready only after processing that barrier.

A MongoDB transaction encompasses all source changes and the next LSN. The worker acknowledges after durable commit and ignores transactions at or behind the stored LSN. Stream filtering excludes credentials and sessions. A rollback produces no projected activity. At-least-once delivery can repeat a message following process loss. The transaction boundary and checkpoint prevent stale updates from recreating deleted records.

Primary references: [PostgreSQL replication protocol](https://www.postgresql.org/docs/16/protocol-replication.html), [wal2json options](https://github.com/eulerto/wal2json), [Psycopg replication objects](https://www.psycopg.org/docs/extras.html#replication-support-objects), [MongoDB transactions](https://www.mongodb.com/docs/languages/python/pymongo-driver/current/crud/transactions/).
