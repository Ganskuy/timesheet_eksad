# Benchmark protocol

The first baseline exercised credential verification and personal PostgreSQL reports through Nginx on the primary local profile with an empty timesheet table. Its output is retained separately from the mixed benchmark. The mixed workload creates an isolated project and seeds deterministic activities across two users, three projects and 90 calendar dates. It issues concurrent listing and report reads, owner create/update/delete operations, and an admin cross-user report. Every operation checks its HTTP status. Login and first-query costs are included; there is no warm-up discarded from the results.

```sh
BENCHMARK_ROWS=1000 python3 main.py benchmark
BENCHMARK_ROWS=10000 python3 main.py benchmark
BENCHMARK_ROWS=100000 python3 main.py benchmark
```

The default is three virtual users for 15 seconds. The internal p95 target is 500 ms for the report operation. Native ARM64 Docker Desktop supplied eight vCPUs and approximately 3.8 GiB RAM; the JVM container limit is 640 MiB. Results depend on concurrent host activity. Output files include k6 checks, error rate, request count, throughput and duration percentiles. The local load test provides a regression baseline, not a production capacity estimate.

To include resource sampling and a 1,000-row recovery measurement, run the following from the repository. The fixture and interrupted worker are confined to disposable volumes.

```sh
BENCHMARK_ROWS=5000 BENCHMARK_DURATION=60s BENCHMARK_CDC=1 python3 main.py benchmark
```

The sampler records container CPU, working memory and Hikari gauges during the run. A failed workload preserves restricted backend and PostgreSQL diagnostic logs under the ignored .runtime directory before teardown.
