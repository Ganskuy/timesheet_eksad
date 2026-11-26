# Session protocol

In Swagger UI, open `POST /api/auth/login`, select **Try it out**, and enter the account email and password. Swagger fetches a fresh CSRF token before sending a write request and the browser keeps the session cookie. `GET /api/me` shows the authenticated account and role.

For Postman, run **Initialize CSRF** before **Sign in** and keep the cookie jar enabled. Use the same origin for both calls. A 403 mentioning CSRF means the token and cookie need to be fetched together. An incorrect email or password returns 401.

The initial admin and user come from the corresponding email and password variables in the private local environment. The seed creates missing accounts and stores bcrypt hashes in PostgreSQL. Existing accounts retain their stored credentials when configuration changes.

1. GET /api/auth/csrf with a cookie jar. Retain the session cookie and the JSON token.
2. POST /api/auth/login with JSON email and password and X-CSRF-TOKEN. On success, use the replacement session cookie.
3. Obtain a fresh token for the authenticated session before mutations. GET /api/me returns the current account.
4. POST /api/auth/logout with the token and cookie. The server invalidates the session.

Session inactivity expires after 30 minutes. The role and active flag are read on protected requests. A version increment when deactivating an account prevents an old session becoming valid again upon reactivation. HTTP-only, SameSite=Strict cookies are issued. COOKIE_SECURE=false permits the explicit loopback HTTP setup.
