# Request flow

Nginx serves the compiled SPA and forwards /api requests over the internal network. The browser retains an HttpOnly session cookie. A safe GET initializes CSRF, then mutations carry X-CSRF-TOKEN. The backend loads the account for the session, checks its version and gives the service the current role. The UI invalidates affected query data after a successful mutation. Rejected mutations leave authoritative totals unchanged. See [session protocol](../api/AUTHENTICATION.md).
