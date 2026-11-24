# Transaction processing

wal2json nextlsn identifies the end of each committed transaction. INSERT and UPDATE map a whitelist of source columns to an upsert; DELETE uses the original primary key. Externally toasted fields omitted on an UPDATE are merged with the existing projection. A malformed field, unsupported operation or missing partial-update base fails processing. The worker does not log raw payloads. Source rollbacks never reach the projection.
