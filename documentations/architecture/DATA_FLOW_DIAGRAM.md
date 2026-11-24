# Data flow and trust boundaries

```mermaid
flowchart LR
 subgraph Host
 B[Browser] --> N[Nginx]
 end
 subgraph PrivateNetwork
 N --> A[Spring application]
 A --> P[(Users, sessions and entries)]
 P -->|timesheets and catch-up barriers| W[Logical decoder]
 W --> M[(Reporting fields and LSN)]
 M -->|authorized reporting only| A
 end
```
User names, emails and hashes reside in PostgreSQL. Activity text and notes are present in the projection; operators should protect both database volumes. No browser connection goes directly to either database.
