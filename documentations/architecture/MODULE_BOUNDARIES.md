# Module boundaries

Authentication validates credentials through Accounts. Timesheets depends on Projects to validate a new selection and Audit to record mutations. Reports shares Filter.scoped with Timesheets. The Mongo reader looks up current display names in PostgreSQL. Neither MongoDB nor the web client can assign the actor for a write. The worker imports no backend code; its explicit column whitelist and reconciliation compare the two schemas.
