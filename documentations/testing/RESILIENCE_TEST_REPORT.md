# Recovery results
A database and API restart preserved the authenticated session and committed activity. The CDC suite interrupted the consumer and MongoDB, injected a transaction failure, and exercised recovery from a post-commit interruption. The fresh installation test restored a PostgreSQL backup into a separate database and verified the seeded accounts. These tests used disposable environments. Hardware loss, multi-host failover and prolonged outages require separate qualification.

[Recovery and acceptance evidence](../artifacts/test-results/acceptance.txt) · [CDC results](../cdc/CDC_TEST_REPORT.md)

A separate recovery workload replayed 1,000 committed rows after intentionally stopping the consumer. Both data stores reconciled at 6,000 rows and 658,700 minutes after 3.05 seconds from worker restart. [Measured recovery](../artifacts/benchmark-results/mixed-5000.recovery.json)
