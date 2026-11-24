# Query plan analysis

The captured plans used 50,000 generated rows inside an isolated PostgreSQL transaction followed by ROLLBACK. The first query aggregates one owner across a seven-day lower bound. The second reads 25 rows in date/id order. Inspect estimates, actual rows, buffer hits and execution time in the [execution artifact](../artifacts/database-query-plans/report.txt). These warm local plans apply to this data distribution.
