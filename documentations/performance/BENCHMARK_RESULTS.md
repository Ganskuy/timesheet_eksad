# Local benchmark results
Apple M2, 8 GiB host memory, ARM64 Docker Desktop, three virtual users, 15 seconds per mixed run and no separate warm-up. Each run created a new PostgreSQL instance and seeded two accounts, three projects and 90 days of deterministic activities. One virtual user read cross-user reports. Two read their personal reports and created, updated and deleted their own entries.

| Initial rows | Requests | Requests/s | Failed | HTTP p50 | HTTP p95 | HTTP p99 | Report p95 |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1,000 | 728 | 47.91 | 0 | 4.96 ms | 17.36 ms | 141.05 ms | 9.94 ms |
| 10,000 | 726 | 48.01 | 0 | 5.30 ms | 12.76 ms | 193.04 ms | 12.24 ms |
| 100,000 | 678 | 44.72 | 0 | 5.23 ms | 71.32 ms | 135.04 ms | 86.13 ms |

All runs met the internal 500 ms report p95 target. Increasing the seeded dataset from 10,000 to 100,000 rows raised report p95 from 12.24 to 86.13 ms. Timing includes startup traffic. There was one run per dataset, so host activity and cache state can affect differences. The 50,000-row query-plan fixture used the owner/date index for the paginated listing.

[1,000 rows](../artifacts/benchmark-results/mixed-1000.txt) · [10,000 rows](../artifacts/benchmark-results/mixed-10000.txt) · [100,000 rows](../artifacts/benchmark-results/mixed-100000.txt) · [Database plans](../artifacts/database-query-plans/report.txt)

## Resource sampling and CDC recovery

A separate 5,000-row, three-user, 60-second run completed 3,158 requests at 52.59 requests/s with zero failures and a report p95 of 10.23 ms. Sampled peak CPU was 192.34% for the API and 16.97% for PostgreSQL, where 100% corresponds to one logical CPU. Maximum observed memory was 379.6 MiB and 48.09 MiB respectively. The pool had at most one active connection at the sampling instants, eight configured slots and zero observed waiters. Short peaks can fall between samples.

After load stopped, the harness initialized the projection, stopped the consumer and committed 1,000 activities in a single SQL transaction. From restarting the worker to verified parity took 3.05 seconds, or 328 backlog rows/s including startup and reconciliation. Both stores contained 6,000 rows and 658,700 minutes, with zero missing, extra or incorrect documents. This measures one backlog shape.

An earlier 15-second instrumented run at 5,000 rows failed one delete request with HTTP 500 (1/697). The workload's strict check gate failed. The first run did not retain backend diagnostics. The longer repeat passed with failure-log capture enabled. The cause of the original response remains open.

[Failed run](../artifacts/benchmark-results/first-mixed-5000.txt) · [60-second repeat](../artifacts/benchmark-results/mixed-5000.txt) · [Resource and pool samples](../artifacts/benchmark-results/mixed-5000.resources.txt) · [Catch-up evidence](../artifacts/benchmark-results/mixed-5000.recovery.json)

Three further cold-start trials recreated the original 5,000-row, three-user, 15-second scenario on independent volumes, with diagnostic retention enabled. They completed 672, 752 and 626 requests with zero failures (2,050 combined). The original deletion error did not recur. [Cold-start results](../artifacts/benchmark-results/cold-start-repeats.json)
