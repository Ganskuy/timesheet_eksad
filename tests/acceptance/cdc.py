"""Official CDC acceptance using isolated Docker volumes and the real report API."""

import os
import subprocess
import time
import uuid
from core import Client

project = os.environ["TEST_PROJECT"]
if not project.startswith("eksad-test-"):
    raise SystemExit("A fresh disposable test project is required")
compose = [
    "docker",
    "compose",
    "-p",
    project,
    "-f",
    "compose.yaml",
    "-f",
    "tests/resilience/compose.yaml",
    "--profile",
    "cdc",
]


def dc(*args, capture=False, env=None):
    return subprocess.run(
        compose + list(args), check=True, env=env, text=True, capture_output=capture
    )


def wait(check, seconds=120):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        observed = check()
        if observed:
            return observed
        time.sleep(0.5)
    raise AssertionError("Timed out waiting for " + check.__name__)


def worker_flag():
    return (
        subprocess.run(
            compose + ["exec", "-T", "cdc-worker", "test", "-f", "/tmp/snapshot-open"],
            capture_output=True,
        ).returncode
        == 0
    )


def reconciled():
    result = subprocess.run(
        compose + ["exec", "-T", "cdc-worker", "python", "reconcile.py"],
        capture_output=True,
        text=True,
    )
    return result.stdout.strip() if result.returncode == 0 else None


def crashed():
    return (
        dc(
            "ps", "-a", "--format", "{{.ExitCode}}", "cdc-worker", capture=True
        ).stdout.strip()
        == "73"
    )


def sql(statement):
    return dc(
        "exec",
        "-T",
        "postgresql",
        "psql",
        "-v",
        "ON_ERROR_STOP=1",
        "-U",
        "postgres",
        "-d",
        "timesheet",
        "-Atc",
        statement,
        capture=True,
    ).stdout.strip()


def main():
    admin = Client()
    admin.login(os.environ["ADMIN_EMAIL"], os.environ["ADMIN_PASSWORD"])
    client = Client()
    email = uuid.uuid4().hex + "@example.test"
    password = uuid.uuid4().hex
    uid = admin.call(
        "POST",
        "/users",
        dict(name="CDC fixture", email=email, role="USER", password=password),
        201,
    )["id"]
    client.login(email, password)
    pid = client.call("GET", "/projects")[0]["id"]
    body = dict(
        project_id=pid,
        activity="Snapshot row",
        duration_minutes=90,
        work_date="2026-02-28",
    )

    def create():
        return client.call("POST", "/timesheets", body, 201)["id"]

    initial = create()
    dc("build", "cdc-worker")
    dc("up", "-d", "--no-recreate", "cdc-worker")
    wait(worker_flag)
    during = create()
    client.call("PUT", f"/timesheets/{initial}", body | dict(duration_minutes=30))
    client.call("DELETE", f"/timesheets/{during}", status=204)
    sql(
        f"begin; update timesheets set duration_minutes=111 where id={initial}; rollback"
    )
    dc("exec", "-T", "cdc-worker", "touch", "/tmp/resume")
    wait(reconciled)
    print("AT-06 PASS: concurrent snapshot, committed writes and rollback", flush=True)
    dc("exec", "-T", "cdc-worker", "python", "checkpoint_abort.py")
    dc("stop", "cdc-worker")
    second = create()
    dc("start", "cdc-worker")
    wait(reconciled)
    dc("stop", "mongodb")
    client.call("PUT", f"/timesheets/{second}", body | dict(duration_minutes=17))
    client.call("GET", "/reports/timesheets")
    dc("start", "mongodb")
    wait(reconciled)
    print("AT-07 PASS: worker and MongoDB outages recovered", flush=True)
    dc("exec", "-T", "cdc-worker", "touch", "/tmp/crash-after-commit")
    client.call("PUT", f"/timesheets/{second}", body | dict(duration_minutes=55))
    wait(crashed)
    client.call("DELETE", f"/timesheets/{second}", status=204)
    dc("start", "cdc-worker")
    wait(reconciled)
    dc(
        "exec",
        "-T",
        "cdc-worker",
        "python",
        "-c",
        """from connections import mongo,SLOT
from worker import apply_transaction
with mongo() as client,client.start_session() as session:
 db=client.timesheet
 state=db.checkpoints.find_one({'_id':SLOT})
 session.with_transaction(lambda s:apply_transaction(s,db,[{'schema':'public','table':'timesheets','kind':'update'}],state['lsn']-1))
 assert db.checkpoints.find_one({'_id':SLOT})['lsn']>=state['lsn']
""",
    )
    wait(reconciled)
    print("AT-08 PASS: post-commit process exit and stale replay", flush=True)
    path = (
        f"/reports/timesheets?project_id={pid}&date_from=2026-02-28&date_to=2026-02-28"
    )
    expected = client.call("GET", path)
    expected_admin = admin.call("GET", path + "&user_id=" + str(uid))
    for source in ["mongodb", "postgresql"]:
        dc(
            "up",
            "-d",
            "--no-deps",
            "--wait",
            "backend",
            env=os.environ | {"REPORT_SOURCE": source},
        )
        # Nginx resolves the service address at startup.
        dc("restart", "nginx")
        dc("up", "-d", "--no-recreate", "--no-deps", "--wait", "nginx")
        got = client.call("GET", path)
        assert got["source"] == source and got | {"source": "postgresql"} == expected
        assert (
            admin.call("GET", path + "&user_id=" + str(uid)) | {"source": "postgresql"}
            == expected_admin
        )
        client.call("GET", path + "&user_id=" + str(uid + 1), status=403)
        if source == "mongodb":
            dc("stop", "mongodb")
            client.call("GET", path, status=503)
            dc("start", "mongodb")
            wait(reconciled)
    print(wait(reconciled))
    print(
        "AT-09 PASS: scoped API parity, unavailable-source response and reconciliation",
        flush=True,
    )


if __name__ == "__main__":
    main()
