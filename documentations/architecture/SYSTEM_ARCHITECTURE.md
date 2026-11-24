# System architecture

```mermaid
flowchart LR
  Browser["React browser"] -->|same origin| Nginx
  Nginx -->|session cookie + CSRF| Security["Spring Security"]
  Security --> API["Domain REST controllers"]
  API --> Service["Transactional services"]
  Service --> Repo["JPA and parameterized JDBC"]
  Repo --> PG[(PostgreSQL)]
  PG -->|logical WAL| Worker["Python / wal2json"]
  Worker -->|projection + checkpoint| Mongo[(MongoDB replica set)]
  Service -->|configured report reader| Mongo
  Prometheus -->|scrape| Worker
  Prometheus -->|scrape| Security
  Grafana --> Prometheus
```

A synchronous request runs authorization and business rules in one JVM. PostgreSQL commits each timesheet change with its audit event. The asynchronous projection can trail the latest commit. A stopped worker does not participate in the PostgreSQL request path. The backend resolves identity from PostgreSQL before it chooses either reporting implementation.
