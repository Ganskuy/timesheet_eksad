# HTTP contract

The [exported OpenAPI](openapi.yaml) contains the request and response DTOs. Use /api/auth/csrf first. Responses use camelCase for entry rows; mutation bodies and filters follow the PRD snake_case fields. Example create body:

```json
{"project_id":1,"work_date":"2026-02-28","activity":"Review migration","duration_minutes":90,"notes":null}
```

POST /api/timesheets returns 201 and the assigned ID. Use that ID with GET, PUT or DELETE. GET /api/reports/timesheets?date_from=2026-02-28&date_to=2026-02-28&project_id=1 returns totalMinutes, totalEntries, formatted, source and groups. Both dates are inclusive. The activity-trend endpoint returns up to 30 recorded days. Lists use zero-based page and size 1–100. See [Postman requests](postman_collection.json).

## Admin project and user reports

`POST /api/projects` accepts a code of 1–32 letters, digits, underscores or hyphens that starts with a letter or digit, plus a project name of up to 120 characters. It returns the active project on success. Codes are normalized to uppercase and duplicates return 409. Only administrators can create projects. Both roles can read and use active projects through `GET /api/projects`.

`GET /api/reports/users?page=0&size=10` returns up to 50 USER accounts per page with display names, emails and PostgreSQL totals grouped by project. Accounts with zero entries remain visible. Each response includes `hasNext`. `GET /api/reports/users/{id}` resolves the selected USER account for inspection. Both endpoints require an administrator. Personal views send the signed-in account ID as `user_id`. The inspection view sends the selected user ID to the existing report, activity, and trend endpoints. Those calls retain the existing authorization checks and report-source settings.
