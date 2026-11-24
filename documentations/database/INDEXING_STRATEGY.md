# Index selection

The unique lower(email) index supports login and duplicate-email enforcement under concurrent inserts. The owner/date/id and date/id indices match deterministic descending entry lists. A project/date index supports project-filtered periods. Foreign keys preserve historical associations. See the measured [query plans](../artifacts/database-query-plans/report.txt) for a synthetic owner/date workload.
