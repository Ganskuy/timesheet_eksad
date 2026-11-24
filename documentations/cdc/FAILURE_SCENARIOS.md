# CDC failures

| Failure | Expected behavior |
|---|---|
| Worker absent | Source accepts writes; logical slot retains WAL up to configured cap |
| Mongo transaction interrupted | Uncommitted projection/checkpoint are rolled back |
| Process exits after Mongo commit | Restart reads durable checkpoint; replay is idempotent |
| Restored stale projection | Feedback guard detects checkpoint below acknowledged data |
| Invalidated slot or partial snapshot | Fail closed and follow controlled rebuild |
| Retention threshold exceeded | WAL may be removed; inspect wal_status and reconcile/rebuild |

See [recovery](../operations/CDC_RECOVERY.md) and the [acceptance guide](../testing/END_TO_END_TEST_GUIDE.md).
