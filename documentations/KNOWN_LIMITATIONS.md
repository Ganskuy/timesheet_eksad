# Known limitations
The demonstration runs on one Docker host with one PostgreSQL primary and a single-member MongoDB replica set. Recovery testing covered process interruptions and logical restore. Hardware failover, point-in-time recovery and long-duration availability remain unqualified.

MongoDB reports can lag PostgreSQL. A lost slot or invalid checkpoint needs operator recovery. Broad report groupings are bounded to protect application memory. Local HTTP assumes a trusted loopback endpoint. External deployment requires TLS, managed secrets, tested backups, release scanning and operational ownership.

The measured workloads span 1,000 to 100,000 rows over short runs. They establish local latency at three virtual users. Capacity under sustained concurrency and production workload mix remains unmeasured.

[Security audit](security/DEPENDENCY_AUDIT.md) · [Release assessment](operations/PRODUCTION_READINESS.md)

One instrumented load run returned an unexplained HTTP 500 on deletion. A 60-second repeat completed 3,158 requests successfully. Keep this issue open for sustained-load qualification and use the retained diagnostic logs on recurrence. [Benchmark report](performance/BENCHMARK_RESULTS.md)
