# Security verification
HTTP tests exercised wrong credentials, inactive accounts, session revocation, missing CSRF tokens, admin route restrictions and cross-owner read/write attempts. A reactivated account could not reuse its old session. Concurrent duplicate creation produced one account. PostgreSQL and MongoDB report readers applied the same authorization scope. Browser tests verified role-sensitive navigation and workflows.

[Executed HTTP tests](../artifacts/execution-evidence/core.txt) · [Role matrix](AUTHORIZATION_MATRIX.md) · [Dependency findings](DEPENDENCY_AUDIT.md)

Live headers on the Nginx HTML response included Content-Security-Policy, X-Content-Type-Options (nosniff), Referrer-Policy (same-origin) and X-Frame-Options (DENY). The proxy explicitly merges parent headers when the frontend location adds its CSP.
