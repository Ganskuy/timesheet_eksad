# Request and replication sequences

```mermaid
sequenceDiagram
participant B as Browser
participant A as Java API
participant P as PostgreSQL
participant W as CDC worker
participant M as MongoDB
B->>A: Initialize CSRF and login
A->>P: Verify active account and bcrypt hash
A->>P: Replace anonymous session with authenticated session
B->>A: Save activity with session and CSRF token
A->>P: Read current identity, validate project
A->>P: Commit owned entry and audit event
A-->>B: Return saved entry
B->>A: Read filtered report
A->>P: Scoped COUNT and SUM by user and project
A-->>B: Groups and total minutes
P-->>W: Committed transaction and next LSN
W->>M: Commit projection and checkpoint together
W-->>P: Acknowledge durable flush LSN
```

```mermaid
sequenceDiagram
participant W as Restarted worker
participant P as PostgreSQL
participant M as MongoDB
W->>P: Acquire advisory lock and inspect slot
W->>M: Read durable LSN
alt boundary consistent
W->>P: Start replication and enqueue catch-up barrier
W->>M: Apply ordered changes beyond durable LSN
W->>M: Mark ready when barrier commits
else missing or divergent state
W-->>W: Stop and require controlled recovery
end
```
