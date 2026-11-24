# Trust boundaries

| Asset or boundary | Threat | Control | Residual exposure |
|---|---|---|---|
| Session at browser boundary | Stolen or replayed cookie | HttpOnly, Strict SameSite, expiry, rotation on login, logout invalidation, revocation version | Local HTTP assumes a trusted host |
| Mutation endpoints | Forged cross-site submission | Spring synchronizer token; no permissive CORS | A compromised same-origin script has browser privileges |
| Timesheet IDs | Cross-owner edits or disclosure | Current identity lookup, service ownership checks, owner-conditioned writes | Administrators may inspect work content by design |
| Reports | Broad or stale authorization in projection | Shared authoritative Filter.scoped before reader selection | MongoDB reports can lag, particularly during worker outage |
| Persistence | Query manipulation and duplicate writes | Bound parameters, integrity constraints, row locks, per-form submission state | Sequential edits implement last committed edit wins |
| WAL consumer | Sensitive table capture or retained WAL | Restricted configured stream, isolated credentials, 512 MB slot retention cap, metrics | Replication credentials must be trusted; exhausted WAL requires rebuild |
| Local containers | Remote database or metrics exposure | Private database ports, loopback UI and metrics bindings, non-root app users | Docker control grants access to local infrastructure and secrets |
| Reports downloaded to desktop | Spreadsheet formula interpretation | Prefix risky cell starts and quote/escape CSV cells | Users control exported files after download |
