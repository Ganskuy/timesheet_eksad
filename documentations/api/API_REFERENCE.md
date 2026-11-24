# HTTP contract

The [exported OpenAPI](openapi.yaml) contains the request and response DTOs. Use /api/auth/csrf first. Responses use camelCase for entry rows; mutation bodies and filters follow the PRD snake_case fields. Example create body:

```json
{"project_id":1,"work_date":"2026-02-28","activity":"Review migration","duration_minutes":90,"notes":null}
```

POST /api/timesheets returns 201 and the assigned ID. Use that ID with GET, PUT or DELETE. GET /api/reports/timesheets?date_from=2026-02-28&date_to=2026-02-28&project_id=1 returns totalMinutes, totalEntries, formatted, source and groups. Both dates are inclusive. The activity-trend endpoint returns up to 30 recorded days. Lists use zero-based page and size 1–100. See [Postman requests](postman_collection.json).
