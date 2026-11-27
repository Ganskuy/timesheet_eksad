# EKSAD Timesheet documentation

Start with the [local setup](SETUP_GUIDE.md) or the [Indonesian assessment walkthrough](DEMO_GUIDE.md). The [acceptance matrix](REQUIREMENTS_TRACEABILITY_MATRIX.md) maps the official PRD to executable tests. The [engineering audit](FINAL_ENGINEERING_AUDIT.md) records release decisions.

## Project guides

- [Configuration reference](CONFIGURATION_REFERENCE.md)
- [Demo guide](DEMO_GUIDE.md)
- [Development guide](DEVELOPMENT_GUIDE.md)
- [Final engineering audit](FINAL_ENGINEERING_AUDIT.md)
- [Implementation plan](IMPLEMENTATION_PLAN.md)
- [Implementation status](IMPLEMENTATION_STATUS.md)
- [Known limitations](KNOWN_LIMITATIONS.md)
- [Prd](PRD.md)
- [Requirements traceability matrix](REQUIREMENTS_TRACEABILITY_MATRIX.md)
- [Setup guide](SETUP_GUIDE.md)
- [Troubleshooting](TROUBLESHOOTING.md)
- [User guide](USER_GUIDE.md)

## Api

- [Api reference](api/API_REFERENCE.md)
- [Authentication](api/AUTHENTICATION.md)
- [Error reference](api/ERROR_REFERENCE.md)
- [openapi.yaml](api/openapi.yaml)
- [postman_collection.json](api/postman_collection.json)
- [postman_environment.json](api/postman_environment.json)

## Architecture

- [Flowchart end-to-end dan lokasi kode](architecture/END_TO_END_FLOW.md)
- [Component diagram](architecture/COMPONENT_DIAGRAM.md)
- [Data flow diagram](architecture/DATA_FLOW_DIAGRAM.md)
- [Dependency map](architecture/DEPENDENCY_MAP.md)
- [Module boundaries](architecture/MODULE_BOUNDARIES.md)
- [Request flow](architecture/REQUEST_FLOW.md)
- [Scalability and tradeoffs](architecture/SCALABILITY_AND_TRADEOFFS.md)
- [Sequence diagrams](architecture/SEQUENCE_DIAGRAMS.md)
- [System architecture](architecture/SYSTEM_ARCHITECTURE.md)

## Artifacts / architecture diagrams

- [data-flow.mmd](artifacts/architecture-diagrams/data-flow.mmd)

## Artifacts / benchmark results

- [cold-start-repeats.json](artifacts/benchmark-results/cold-start-repeats.json)
- [core-read.txt](artifacts/benchmark-results/core-read.txt)
- [first-mixed-5000.resources.txt](artifacts/benchmark-results/first-mixed-5000.resources.txt)
- [first-mixed-5000.txt](artifacts/benchmark-results/first-mixed-5000.txt)
- [mixed-1000.txt](artifacts/benchmark-results/mixed-1000.txt)
- [mixed-10000.txt](artifacts/benchmark-results/mixed-10000.txt)
- [mixed-100000.txt](artifacts/benchmark-results/mixed-100000.txt)
- [mixed-5000.recovery.json](artifacts/benchmark-results/mixed-5000.recovery.json)
- [mixed-5000.resources.txt](artifacts/benchmark-results/mixed-5000.resources.txt)
- [mixed-5000.txt](artifacts/benchmark-results/mixed-5000.txt)

## Artifacts / coverage

- [unit-decisions.json](artifacts/coverage/unit-decisions.json)

## Artifacts / database query plans

- [report.txt](artifacts/database-query-plans/report.txt)

## Artifacts / execution evidence

- [browser.txt](artifacts/execution-evidence/browser.txt)
- [com.eksad.timesheet.ArchitectureTest.txt](artifacts/execution-evidence/com.eksad.timesheet.ArchitectureTest.txt)
- [com.eksad.timesheet.PolicyTest.txt](artifacts/execution-evidence/com.eksad.timesheet.PolicyTest.txt)
- [com.eksad.timesheet.PostgresIT.txt](artifacts/execution-evidence/com.eksad.timesheet.PostgresIT.txt)
- [com.eksad.timesheet.ServiceTest.txt](artifacts/execution-evidence/com.eksad.timesheet.ServiceTest.txt)
- [core.txt](artifacts/execution-evidence/core.txt)
- [frontend.txt](artifacts/execution-evidence/frontend.txt)
- [health.txt](artifacts/execution-evidence/health.txt)
- [npm-audit.json](artifacts/execution-evidence/npm-audit.json)
- [python.txt](artifacts/execution-evidence/python.txt)

## Artifacts / playwright

- [workflows.txt](artifacts/playwright/workflows.txt)

## Artifacts / reconciliation

- [disposable.json](artifacts/reconciliation/disposable.json)

## Artifacts / screenshots

- [authorized-report.png](artifacts/screenshots/authorized-report.png)

## Artifacts / security scans

- [baseline-dependencies.json](artifacts/security-scans/baseline-dependencies.json)
- [baseline-frontend-image.json](artifacts/security-scans/baseline-frontend-image.json)
- [release.json](artifacts/security-scans/release.json)

## Artifacts / test results

- [acceptance.txt](artifacts/test-results/acceptance.txt)

## Cdc

- [Cdc architecture](cdc/CDC_ARCHITECTURE.md)
- [Cdc test report](cdc/CDC_TEST_REPORT.md)
- [Checkpoint and recovery](cdc/CHECKPOINT_AND_RECOVERY.md)
- [Consistency model](cdc/CONSISTENCY_MODEL.md)
- [Event processing](cdc/EVENT_PROCESSING.md)
- [Failure scenarios](cdc/FAILURE_SCENARIOS.md)
- [Initial snapshot](cdc/INITIAL_SNAPSHOT.md)
- [Reconciliation guide](cdc/RECONCILIATION_GUIDE.md)

## Database

- [Backup and restore](database/BACKUP_AND_RESTORE.md)
- [Data dictionary](database/DATA_DICTIONARY.md)
- [Data model](database/DATA_MODEL.md)
- [Erd](database/ERD.md)
- [Indexing strategy](database/INDEXING_STRATEGY.md)
- [Migration guide](database/MIGRATION_GUIDE.md)
- [Query analysis](database/QUERY_ANALYSIS.md)

## Decisions

- [Architecture decisions](decisions/ARCHITECTURE_DECISIONS.md)

## Observability

- [Grafana guide](observability/GRAFANA_GUIDE.md)
- [Health checks](observability/HEALTH_CHECKS.md)
- [Logging guide](observability/LOGGING_GUIDE.md)
- [Metrics reference](observability/METRICS_REFERENCE.md)
- [Monitoring guide](observability/MONITORING_GUIDE.md)

## Operations

- [Cdc recovery](operations/CDC_RECOVERY.md)
- [Database recovery](operations/DATABASE_RECOVERY.md)
- [Incident runbook](operations/INCIDENT_RUNBOOK.md)
- [Local operations guide](operations/LOCAL_OPERATIONS_GUIDE.md)
- [Production readiness](operations/PRODUCTION_READINESS.md)
- [Recovery runbook](operations/RECOVERY_RUNBOOK.md)

## Performance

- [Benchmark methodology](performance/BENCHMARK_METHODOLOGY.md)
- [Benchmark results](performance/BENCHMARK_RESULTS.md)
- [Bottleneck analysis](performance/BOTTLENECK_ANALYSIS.md)
- [Optimization recommendations](performance/OPTIMIZATION_RECOMMENDATIONS.md)

## Prompt logs

- [Ai output review](prompt-logs/AI_OUTPUT_REVIEW.md)
- [Human verification guide](prompt-logs/HUMAN_VERIFICATION_GUIDE.md)
- [Original implementation prompt](prompt-logs/ORIGINAL_IMPLEMENTATION_PROMPT.md)
- [Prompt history](prompt-logs/PROMPT_HISTORY.md)

## Security

- [Authorization matrix](security/AUTHORIZATION_MATRIX.md)
- [Dependency audit](security/DEPENDENCY_AUDIT.md)
- [Security architecture](security/SECURITY_ARCHITECTURE.md)
- [Security limitations](security/SECURITY_LIMITATIONS.md)
- [Security test report](security/SECURITY_TEST_REPORT.md)
- [Threat model](security/THREAT_MODEL.md)

## Testing

- [Automated test report](testing/AUTOMATED_TEST_REPORT.md)
- [End to end test guide](testing/END_TO_END_TEST_GUIDE.md)
- [Final test summary](testing/FINAL_TEST_SUMMARY.md)
- [Integration test report](testing/INTEGRATION_TEST_REPORT.md)
- [Manual acceptance tests](testing/MANUAL_ACCEPTANCE_TESTS.md)
- [Regression test report](testing/REGRESSION_TEST_REPORT.md)
- [Resilience test report](testing/RESILIENCE_TEST_REPORT.md)
- [Test execution guide](testing/TEST_EXECUTION_GUIDE.md)
- [Test strategy](testing/TEST_STRATEGY.md)
