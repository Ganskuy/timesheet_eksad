# Snapshot boundary

CREATE_REPLICATION_SLOT exports the snapshot. The SQL session imports it before querying timesheets; the replication connection remains open. Existing rows are read in primary-key order in batches. The reader requires a ready checkpoint and cannot serve a partial initial load. A committed barrier after the load ensures changes accrued during the scan have been applied. The test injection gate pauses a real snapshot before it finishes so concurrent mutations can be observed deterministically.
