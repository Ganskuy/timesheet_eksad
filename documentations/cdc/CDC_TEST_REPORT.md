# CDC verification
The isolated PostgreSQL logical replication slot exported a consistent snapshot while the test committed new activity. AT-06 checked the destination after concurrent inserts, updates, deletes and a rolled-back source transaction. AT-07 stopped the worker and MongoDB separately and waited for catch-up after restart. AT-08 exercised projection/checkpoint atomicity, a post-commit process termination and stale delivery. AT-09 compared scoped report readers and verified the unavailable MongoDB reader response.

Reconciliation found seven activities and 420 minutes on each side. It counted zero missing, extra or incorrect documents during a stable comparison. This verifies convergence for the tested workload. Loss of the replication slot requires the recovery procedure.

[Executed results](../artifacts/test-results/acceptance.txt) · [Reconciliation JSON](../artifacts/reconciliation/disposable.json) · [Recovery](../operations/CDC_RECOVERY.md)
