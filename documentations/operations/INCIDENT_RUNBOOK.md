# Incident triage

Check health, status and recent logs. First verify whether the frontend, backend or PostgreSQL failed. For report-only failures inspect REPORT_SOURCE and worker/replica status. Check recent role changes or deactivation for authorization issues. Use a correlation ID to locate the corresponding operation. Preserve the affected volumes and evidence. Restart only the affected component after identifying the dependency that failed.
