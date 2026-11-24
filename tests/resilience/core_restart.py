"""Restart only services whose names belong to this run's disposable project."""

import os
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "acceptance"))
from core import Client  # noqa: E402

project = os.environ["TEST_PROJECT"]
if not project.startswith("eksad-test-"):
    raise RuntimeError("Disposable Compose project required")
command = ["docker", "compose", "-p", project]
actor = Client()
actor.login(os.environ["USER_EMAIL"], os.environ["USER_PASSWORD"])
project_id = actor.call("GET", "/projects")[0]["id"]
entry = actor.call(
    "POST",
    "/timesheets",
    dict(
        project_id=project_id,
        work_date="2026-01-15",
        activity="Restart fixture",
        duration_minutes=73,
    ),
    201,
)
for service in ("backend", "postgresql"):
    subprocess.run(command + ["restart", service], check=True)
    subprocess.run(
        command
        + ["up", "-d", "--no-recreate", "--wait", "--wait-timeout", "120", "nginx"],
        check=True,
    )
    assert actor.call("GET", f"/timesheets/{entry['id']}")["durationMinutes"] == 73
actor.call("DELETE", f"/timesheets/{entry['id']}", status=204)
print(
    "PASS: PostgreSQL and backend restart preserve authenticated session and committed activity"
)
