# Test strategy

Unit checks isolate service ownership decisions, input and presentation behavior, and deterministic projection mapping. ArchUnit guards controller/persistence dependencies. Testcontainers starts real PostgreSQL to migrate, validate constraints and verify rollback. HTTP acceptance uses independent sessions and genuine database rows. Playwright traverses the same production-built UI and Nginx entry point as the demo. CDC interruption tests use a separate Docker project, PostgreSQL logical decoding and a single-node Mongo replica set. No mocked database substitutes for the CDC acceptance path.

See the [scenario catalog](END_TO_END_TEST_GUIDE.md), [traceability matrix](../REQUIREMENTS_TRACEABILITY_MATRIX.md), and [execution evidence](../artifacts/execution-evidence/).
