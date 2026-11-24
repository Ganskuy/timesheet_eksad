# Optimization criteria

Use the same dataset sizes, filter selectivity, concurrency and machine for comparisons. Inspect EXPLAIN (ANALYZE, BUFFERS) before adding an index. Profile Hikari wait time and PostgreSQL CPU before increasing the API pool. Keep authoritative reads free of report caches. If deep offset pagination becomes expensive, introduce cursor pagination as a separately versioned API change with deterministic date/ID ordering. Measure worker lag during representative write bursts before increasing slot retention.
