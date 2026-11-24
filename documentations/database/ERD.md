# Relational model

```mermaid
erDiagram
 USERS ||--o{ TIMESHEETS : owns
 PROJECTS ||--o{ TIMESHEETS : classifies
 SPRING_SESSION ||--o{ SPRING_SESSION_ATTRIBUTES : contains
 USERS { bigint id PK }
 PROJECTS { bigint id PK }
 TIMESHEETS { bigint id PK
 bigint user_id FK
 bigint project_id FK
 date work_date
 int duration_minutes }
```

The database restricts deletion of referenced users and projects. Only expiring session attributes cascade. Audit references are descriptive IDs and remain readable by a trusted operator independently of business-row retention.
