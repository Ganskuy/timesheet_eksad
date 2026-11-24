# Readiness checks

GET /health at the web origin proxies backend readiness, including SQL connectivity. Docker independently checks PostgreSQL, replica initialization, MongoDB and worker readiness. mongodb-init exiting 0 is expected. /api/operations/cdc is an administrator-only worker probe. A healthy core does not imply current projection parity; use reconciliation after catch-up.

[Observed local services, scrape targets and dashboard](../artifacts/execution-evidence/health.txt)
