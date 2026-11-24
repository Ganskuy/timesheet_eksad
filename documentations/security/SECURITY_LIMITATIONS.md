# Security limitations

This local deployment assumes trust in the Docker daemon, operator, host filesystem and loopback clients. Seed credentials live in .env and are visible to an operator with Docker access. The backend container also has Flyway credentials during startup. Separate migration execution and managed secrets would be required for a hardened shared deployment. The local replica set has one member. Refer to DEPENDENCY_AUDIT.md before release.
