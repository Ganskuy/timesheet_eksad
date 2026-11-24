# Permissions

| Operation | USER | ADMIN |
|---|---|---|
| Create / inspect / change / remove own entry | Yes | Yes |
| Inspect another owner or filter that owner's report | No | Yes |
| Change or remove another owner's entry | No | No |
| Manage accounts and inspect worker status | No | Yes |
| Select an active project | Yes | Yes |

A disabled account is rejected by the backend. IDs in create/update payloads cannot assign ownership. PostgreSQL and Mongo report readers receive the same validated scope.
