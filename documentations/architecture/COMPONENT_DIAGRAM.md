# Domain components

```mermaid
flowchart TB
 AuthApi --> AuthService --> Accounts
 UserApi --> UserService --> Accounts
 ProjectApi --> ProjectService --> Projects
 TimeApi --> TimeService --> Entries
 TimeService --> Projects
 TimeService --> Audit
 UserService --> Audit
 ReportApi --> ReportService
 ReportService --> Filter
 ReportService --> ReportRepository
 ReportService --> MongoReportRepository
 OperationsApi --> ProjectionStatus
```
Spring MVC binds request records. Domain services own permission decisions. Repository beans bind SQL parameters and map results; Projects uses Spring Data JPA. ArchitectureTest rejects direct controller dependencies on JDBC, persistence and MongoDB APIs.
