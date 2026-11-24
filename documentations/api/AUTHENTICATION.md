# Session protocol

1. GET /api/auth/csrf with a cookie jar. Retain the session cookie and the JSON token.
2. POST /api/auth/login with JSON email and password and X-CSRF-TOKEN. On success, use the replacement session cookie.
3. Obtain a fresh token for the authenticated session before mutations. GET /api/me returns the current account.
4. POST /api/auth/logout with the token and cookie. The server invalidates the session.

Session inactivity expires after 30 minutes. The role and active flag are read on protected requests. A version increment when deactivating an account prevents an old session becoming valid again upon reactivation. HTTP-only, SameSite=Strict cookies are issued. COOKIE_SECURE=false permits the explicit loopback HTTP setup.
