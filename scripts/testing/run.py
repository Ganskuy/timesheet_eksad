"""Build a unique disposable Compose project for acceptance and interruption tests."""

import os
from pathlib import Path
import re
import secrets
import shutil
import socket
import time
import json
import subprocess
import sys
import uuid

ROOT = Path(__file__).resolve().parents[2]
SUITE = sys.argv[1]
ENV = os.environ.copy()
for line in (ROOT / ".env.example").read_text().splitlines():
    if "=" in line and not line.startswith("#"):
        k, v = line.split("=", 1)
        ENV[k] = secrets.token_hex(20) if v == "GENERATE" else v
        if k.startswith("BENCHMARK_"):
            ENV[k] = os.environ.get(k, v)
with socket.socket() as probe:
    probe.bind(("127.0.0.1", 0))
    ENV["WEB_PORT"] = str(probe.getsockname()[1])
PROJECT = "eksad-test-" + uuid.uuid4().hex[:12]
COMPOSE = ["docker", "compose", "-p", PROJECT]
ENV["TEST_URL"] = "http://127.0.0.1:" + ENV["WEB_PORT"]
ENV["TEST_PROJECT"] = PROJECT
ENV["SCREENSHOT_DIR"] = str(ROOT / "documentations/artifacts/screenshots")
ENV["TEST_PG_CONTAINER"] = PROJECT + "-postgresql-1"


def run(*args, env=ENV, **opts):
    return subprocess.run(args, env=env, cwd=ROOT, check=True, **opts)


def native_java():
    if os.name == "nt" or not shutil.which("javac"):
        return False
    info = subprocess.run(["javac", "-version"], capture_output=True, text=True)
    version = re.search(r"javac (\d+)", info.stdout + info.stderr)
    return info.returncode == 0 and version is not None and int(version.group(1)) >= 21


def units():
    if native_java():
        run(str(ROOT / "backend" / "mvnw"), "-f", "backend/pom.xml", "-q", "test")
    else:
        run("docker", "build", "--target", "unit", "backend")
    run(
        "docker",
        "build",
        "--target",
        "build",
        "-f",
        "frontend/Dockerfile",
        "-t",
        "eksad-web-tests:local",
        ".",
    )
    run("docker", "run", "--rm", "eksad-web-tests:local", "npm", "test")
    run(
        sys.executable,
        "-m",
        "pip",
        "install",
        "-r",
        "services/cdc-worker/requirements-dev.txt",
    )
    run(sys.executable, "-m", "pytest", "-q", "services/cdc-worker/tests")


def browser():
    report_dir = ROOT / ".runtime" / "playwright-report"
    report_dir.mkdir(parents=True, exist_ok=True)
    chrome = Path("/Applications/Google Chrome.app").exists() or shutil.which(
        "google-chrome"
    )
    if chrome and (ROOT / "frontend/node_modules/.bin/playwright").is_file():
        run(
            "frontend/node_modules/.bin/playwright",
            "test",
            "--config",
            "frontend/playwright.config.ts",
            env=ENV
            | {
                "CHROME_CHANNEL": "chrome",
                "PLAYWRIGHT_HTML_OUTPUT_DIR": str(report_dir),
            },
        )
        return
    run(
        "docker",
        "build",
        "--target",
        "browser",
        "-t",
        "eksad-browser-tests:local",
        "-f",
        "frontend/Dockerfile",
        ".",
    )
    run(
        "docker",
        "run",
        "--rm",
        "--network",
        PROJECT + "_default",
        "-e",
        "TEST_URL=http://nginx:8080",
        "-v",
        f"{report_dir}:/report",
        "-e",
        "PLAYWRIGHT_HTML_OUTPUT_DIR=/report",
        "-v",
        f"{ENV['SCREENSHOT_DIR']}:/screenshots",
        "-e",
        "SCREENSHOT_DIR=/screenshots",
        "-e",
        "ADMIN_EMAIL",
        "-e",
        "ADMIN_PASSWORD",
        "-e",
        "USER_EMAIL",
        "-e",
        "USER_PASSWORD",
        "eksad-browser-tests:local",
        "npx",
        "playwright",
        "test",
    )


def benchmark_recovery(artifact):
    """Measure replay of one committed 1,000-row backlog on disposable volumes."""
    dc = [*COMPOSE, "--profile", "cdc"]
    run(*dc, "up", "-d", "--wait", "cdc-worker")
    run(*dc, "stop", "cdc-worker")
    run(
        *dc,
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
        "-c",
        "insert into timesheets(user_id,project_id,work_date,activity,duration_minutes) "
        "select 1,1,date '2026-02-28','Catch-up fixture',60 from generate_series(1,1000)",
    )
    start = time.monotonic()
    run(*dc, "start", "cdc-worker")
    deadline = start + 180
    while time.monotonic() < deadline:
        check = subprocess.run(
            [*dc, "exec", "-T", "cdc-worker", "python", "reconcile.py"],
            cwd=ROOT,
            env=ENV,
            capture_output=True,
            text=True,
        )
        if check.returncode == 0:
            elapsed = time.monotonic() - start
            recovery = dict(
                backlogRows=1000,
                secondsToVerifiedParity=elapsed,
                rowsPerSecondIncludingRestart=1000 / elapsed,
                reconciliation=json.loads(check.stdout),
            )
            artifact.with_suffix(".recovery.json").write_text(
                json.dumps(recovery, indent=2) + "\n"
            )
            return
        time.sleep(0.5)
    raise RuntimeError("CDC backlog did not converge within 180 seconds")


def main():
    if SUITE in ("all", "unit"):
        units()
    if SUITE in ("all", "integration"):
        if native_java():
            run(
                str(ROOT / "backend" / "mvnw"),
                "-f",
                "backend/pom.xml",
                "-q",
                "-Dtest=PostgresIT",
                "test",
            )
        else:
            run(
                "docker",
                "build",
                "--target",
                "build",
                "-t",
                "eksad-java-tests:local",
                "backend",
            )
            run(
                "docker",
                "run",
                "--rm",
                "-v",
                "/var/run/docker.sock:/var/run/docker.sock",
                "--add-host",
                "host.docker.internal:host-gateway",
                "-e",
                "TESTCONTAINERS_HOST_OVERRIDE=host.docker.internal",
                "eksad-java-tests:local",
                "./mvnw",
                "-q",
                "-Dtest=PostgresIT",
                "test",
            )
    if SUITE == "unit":
        return
    try:
        run(*COMPOSE, "up", "-d", "--build", "--wait", "--wait-timeout", "240")
        if SUITE == "benchmark":
            rows = int(os.environ.get("BENCHMARK_ROWS", "1000"))
            if not 1 <= rows <= 100000:
                raise ValueError("BENCHMARK_ROWS must be 1 to 100000")
            fixture = f"""insert into timesheets(user_id,project_id,work_date,activity,duration_minutes)
                select 1+n%2,1+n%3,date '2026-01-01'+(n%90),'Synthetic work',1+n%240 from generate_series(1,{rows}) n;
                analyze timesheets;"""
            run(
                *COMPOSE,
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
                "-c",
                fixture,
            )
            artifact = (
                ROOT
                / "documentations/artifacts/benchmark-results"
                / f"mixed-{rows}.txt"
            )
            with artifact.open("w") as out:
                print(
                    f"Rows: {rows}; PostgreSQL reader; no separate warm-up; epoch {int(time.time())}",
                    file=out,
                    flush=True,
                )
                command = [
                    *COMPOSE,
                    "--profile",
                    "benchmark",
                    "run",
                    "--rm",
                    "benchmark",
                ]
                with subprocess.Popen(
                    command, cwd=ROOT, env=ENV, stdout=out, stderr=subprocess.STDOUT
                ) as load:
                    stats = artifact.with_suffix(".resources.txt")
                    with stats.open("w") as samples:
                        while load.poll() is None:
                            run(
                                "docker",
                                "stats",
                                "--no-stream",
                                "--format",
                                "{{.Name}} {{.CPUPerc}} {{.MemUsage}}",
                                PROJECT + "-backend-1",
                                PROJECT + "-postgresql-1",
                                stdout=samples,
                            )
                            metrics = run(
                                *COMPOSE,
                                "exec",
                                "-T",
                                "backend",
                                "curl",
                                "-fsS",
                                "http://localhost:8080/actuator/prometheus",
                                capture_output=True,
                                text=True,
                            )
                            samples.writelines(
                                line + "\n"
                                for line in metrics.stdout.splitlines()
                                if line.startswith(
                                    (
                                        "hikaricp_connections_active{",
                                        "hikaricp_connections_pending{",
                                        "hikaricp_connections_max{",
                                    )
                                )
                            )
                            samples.flush()
                            time.sleep(0.5)
                    if load.returncode:
                        diagnostic = ROOT / ".runtime" / (PROJECT + "-benchmark.log")
                        diagnostic.parent.mkdir(exist_ok=True)
                        with open(
                            os.open(
                                diagnostic, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600
                            ),
                            "w",
                        ) as logs:
                            run(
                                *COMPOSE,
                                "logs",
                                "--no-color",
                                "backend",
                                "postgresql",
                                stdout=logs,
                            )
                        print(
                            "Disposable benchmark diagnostics:", diagnostic, flush=True
                        )
                        raise subprocess.CalledProcessError(load.returncode, command)
            if os.environ.get("BENCHMARK_CDC") == "1":
                benchmark_recovery(artifact)
            print(artifact)
        if SUITE in ("all", "integration", "security"):
            run(sys.executable, "scripts/testing/contract.py")
            run(sys.executable, "tests/acceptance/core.py")
        if SUITE in ("all", "integration"):
            run(sys.executable, "tests/resilience/core_restart.py")
        if SUITE in ("all", "e2e"):
            browser()
        if SUITE in ("all", "cdc"):
            run(sys.executable, "tests/acceptance/cdc.py")
    finally:
        # Project and credentials were generated here; only these disposable volumes are removed.
        run(*COMPOSE, "--profile", "cdc", "down", "--volumes", "--remove-orphans")


if __name__ == "__main__":
    main()
