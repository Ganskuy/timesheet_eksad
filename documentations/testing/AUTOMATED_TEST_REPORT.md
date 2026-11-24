# Automated verification
| Layer | Executed result |
|---|---|
| Java | Service decisions, policy, architecture boundaries and real PostgreSQL tests passed |
| React | Six Vitest cases passed, frontend production build and ESLint passed |
| Python | Four projection unit tests passed |
| HTTP | Nine functional and security cases passed, plus restart and API contract checks |
| Browser | Two Playwright workflows passed |
| CDC | Four acceptance scenarios passed |
| Installation | Isolated start, migration, seed, reconciliation, backup and safe restore passed |

The JaCoCo artifact measures unit-executed service decisions. HTTP and browser runs target a separate application process and contribute no unit coverage.

[Execution evidence](../artifacts/execution-evidence/) · [Unit coverage](../artifacts/coverage/unit-decisions.json)

The Java results contain nine policy, service and architecture tests and one PostgreSQL integration test. The security filter's unit-only line coverage was zero. The separate authenticated HTTP workflows exercised its permission and revocation behavior. Local checks also parsed the GitLab configuration, verified the generated TypeScript contract against the OpenAPI document, and passed the Python linter and Java formatter.
