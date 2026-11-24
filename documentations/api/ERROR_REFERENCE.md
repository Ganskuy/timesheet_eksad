# HTTP errors

| Status | Meaning |
|---|---|
| 400 | Malformed JSON, unknown field, invalid role, duration, date filter or pagination |
| 401 | Missing, expired or revoked session; invalid login |
| 403 | Ownership, admin access or CSRF check failed |
| 404 | Requested object unavailable |
| 409 | Duplicate registered email, including a concurrent insert |
| 429 | Nginx login rate limit reached |
| 503 | Selected Mongo report source unavailable or still initializing |

API validation uses Problem Details; field errors are supplied where bean validation identifies a field. A proxy-level size or rate limit rejection uses the proxy response. Unexpected failures should be investigated with service logs and request IDs.
