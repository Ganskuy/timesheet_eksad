# Metric queries

| Signal | PromQL |
|---|---|
| API throughput | sum(rate(http_server_requests_seconds_count[1m])) |
| Mean request time | sum(rate(http_server_requests_seconds_sum[5m])) / sum(rate(http_server_requests_seconds_count[5m])) |
| JVM bytes | sum(jvm_memory_used_bytes) |
| Active SQL connections | hikaricp_connections_active |
| Projection caught up at last startup | cdc_ready |
| Retry count | cdc_retries_total |
| WAL bytes retained | cdc_retained_bytes |
| Applied transactions | rate(cdc_transactions_total[5m]) |
| Transport lag in bytes | cdc_transport_lag_bytes |
| Snapshot underway | cdc_snapshot_active |
| Last reconciliation success | cdc_last_reconciliation_passed |
| Last applied timestamp | cdc_last_applied_timestamp_seconds |
| Durable event boundary | cdc_checkpoint |

Metrics avoid actor IDs, email, activity text and request-specific labels.
