# Engineering decisions

| Choice | Alternatives and reason | Consequence |
|---|---|---|
| Spring Boot MVC | Quarkus also meets the PRD. Boot integrates Security, JDBC sessions, Flyway and Actuator in the same runtime. | One JVM image and Spring upgrade testing |
| Modular monolith | Microservices add network and transaction boundaries without an independent scaling requirement | Domains communicate in process |
| Server sessions | Self-contained bearer tokens complicate immediate role/deactivation enforcement | Database-backed sessions and current-account lookup |
| PostgreSQL authority | A document source alone would weaken relational constraints and atomic business/audit writes | SQL is mandatory for identity and mutations |
| Direct aggregation | Loading entities for SUM/COUNT scales with raw entries | SQL groups inside PostgreSQL; Mongo aggregate is optional |
| Logical WAL and wal2json | Polling cannot reliably represent committed transaction history and deletes | Replication privileges, slot retention and recovery procedures |
| Transactional Mongo projection | Independent row and checkpoint writes permit torn progress | Replica set required, single writer and durable checkpoint |
| Compose | Cluster orchestration exceeds a single-host assessment | Local repeatability with named volumes and profiles |
| Version upgrades | Initial dependency scan flagged Spring, Tomcat, PostgreSQL driver and Jackson | Updated backend BOM and reran functional checks; OS scanner evidence tracked separately |
