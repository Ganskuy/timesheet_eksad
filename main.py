"""Local EKSAD Timesheet lifecycle. Run with --help for supported operations."""

import argparse
import os
import platform
from pathlib import Path
import secrets
import socket
import re
import shutil
import subprocess
import sys
import time
import urllib.request
import venv

ROOT = Path(__file__).resolve().parent
COMPOSE = ["docker", "compose"]
ALL = ["--profile", "cdc", "--profile", "observability"]


def run(*args, **kwargs):
    return subprocess.run(list(args), check=True, cwd=ROOT, **kwargs)


def initialize():
    path = ROOT / ".env"
    if path.exists():
        print("Existing .env preserved")
        return
    data = (ROOT / ".env.example").read_text()
    with os.fdopen(
        os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w"
    ) as out:
        for line in data.splitlines():
            if line.endswith("=GENERATE"):
                line = line.removesuffix("GENERATE") + secrets.token_hex(24)
            print(line, file=out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "command",
        choices="init up down restart status health logs doctor migrate seed test benchmark reconcile backup restore".split(),
    )
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--core-only", action="store_true")
    modes.add_argument("--observability", action="store_true")
    suites = parser.add_mutually_exclusive_group()
    for name in ("unit", "integration", "e2e", "security", "cdc", "all"):
        suites.add_argument("--" + name, action="store_const", dest="suite", const=name)
    parser.add_argument("--file", type=Path)
    a = parser.parse_args()
    if sys.version_info < (3, 10):
        parser.error("Python 3.10 or later is required")
    executable = (
        ROOT / "venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    )
    if not executable.exists():
        venv.create(ROOT / "venv", with_pip=True)
    if Path(sys.prefix).resolve() != (ROOT / "venv").resolve():
        os.execv(
            str(executable), [str(executable), str(ROOT / "main.py"), *sys.argv[1:]]
        )
    if a.command == "init":
        initialize()
        return
    if not shutil.which("docker"):
        parser.error("Install Docker with the Compose plugin")
    version = run(
        *COMPOSE, "version", "--short", capture_output=True, text=True
    ).stdout.strip()
    match = re.search(r"(\d+)\.(\d+)", version)
    if not match or tuple(map(int, match.groups())) < (2, 20):
        parser.error("Docker Compose 2.20 or later is required")
    print("Docker Compose", version, flush=True)
    run("docker", "info", stdout=subprocess.DEVNULL)
    if a.command == "doctor":
        print(platform.platform(), platform.machine(), sys.version)
    if not (ROOT / ".env").exists():
        parser.error("Run python3 main.py init first")
    run(*COMPOSE, *ALL, "config", "--quiet")
    env = dict(
        line.split("=", 1)
        for line in (ROOT / ".env").read_text().splitlines()
        if line.strip() and not line.startswith("#")
    )
    minimum_password_length = 10
    for key, value in env.items():
        if key.endswith("_PASSWORD") and (
            value == "GENERATE" or len(value) < minimum_password_length
        ):
            parser.error(
                f"Configure a unique secret of at least {minimum_password_length} characters for {key}"
            )
    if env.get("REPORT_SOURCE") not in ("postgresql", "mongodb"):
        parser.error("REPORT_SOURCE must be postgresql or mongodb")
    if env.get("COOKIE_SECURE") not in ("true", "false"):
        parser.error("COOKIE_SECURE must be true or false")
    port = env.get("WEB_PORT", "")
    if not port.isdigit() or not 1 <= int(port) <= 65535:
        parser.error("WEB_PORT must be between 1 and 65535")
    if a.command in ("up", "doctor"):
        ports = {"nginx": int(port)}
        if a.observability:
            ports.update(prometheus=9196, grafana=3196)
        for service, number in ports.items():
            existing = subprocess.run(
                [
                    *COMPOSE,
                    *ALL,
                    "port",
                    service,
                    {"nginx": "8080", "prometheus": "9090", "grafana": "3000"}[service],
                ],
                capture_output=True,
                text=True,
                cwd=ROOT,
            )
            if existing.stdout.strip().endswith(":" + str(number)):
                continue
            with socket.socket() as probe:
                try:
                    probe.bind(("127.0.0.1", number))
                except OSError:
                    parser.error(f"Local port {number} is occupied ({service})")
    profiles = [] if a.core_only else ALL if a.observability else ["--profile", "cdc"]
    if a.command in ("up", "restart", "migrate", "seed"):
        if a.command == "restart":
            run(*COMPOSE, *ALL, "down")
        if a.command in ("migrate", "seed"):
            run(*COMPOSE, "up", "-d", "--wait", "postgresql")
            run(
                *COMPOSE,
                "up",
                "-d",
                "--build",
                "--wait",
                "--force-recreate",
                "--no-deps",
                "backend",
            )
        else:
            run(
                *COMPOSE,
                *profiles,
                "up",
                "-d",
                "--build",
                "--wait",
                "--wait-timeout",
                "240",
            )
    elif a.command in ("down", "status", "logs"):
        run(
            *COMPOSE,
            *ALL,
            {"down": "down", "status": "ps", "logs": "logs"}[a.command],
            *(["--tail", "100"] if a.command == "logs" else []),
        )
    elif a.command == "health":
        with urllib.request.urlopen(
            "http://127.0.0.1:" + env["WEB_PORT"] + "/health", timeout=5
        ) as r:
            print(r.read().decode())
    elif a.command == "reconcile":
        run(*COMPOSE, "exec", "-T", "cdc-worker", "python", "reconcile.py")
    elif a.command == "test":
        run(sys.executable, "scripts/testing/run.py", a.suite or "all")
    elif a.command == "benchmark":
        run(sys.executable, "scripts/testing/run.py", "benchmark")
    elif a.command == "backup":
        directory = ROOT / "backups"
        directory.mkdir(mode=0o700, exist_ok=True)
        dest = directory / ("timesheet-" + str(time.time_ns()) + ".dump")
        with os.fdopen(
            os.open(dest, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600), "wb"
        ) as out:
            run(
                *COMPOSE,
                "exec",
                "-T",
                "postgresql",
                "pg_dump",
                "-Fc",
                "-U",
                "postgres",
                "timesheet",
                stdout=out,
            )
        print(dest)
    elif a.command == "restore":
        if not a.file or not a.file.is_file():
            parser.error("Supply --file backups/<archive>.dump")
        print("Restore creates a new recovery database alongside the active database.")
        if input("Type RESTORE to continue: ") != "RESTORE":
            parser.error("Restore cancelled")
        db = "recovery_" + str(time.time_ns())
        run(*COMPOSE, "exec", "-T", "postgresql", "createdb", "-U", "postgres", db)
        with a.file.open("rb") as archive:
            run(
                *COMPOSE,
                "exec",
                "-T",
                "postgresql",
                "pg_restore",
                "--single-transaction",
                "-U",
                "postgres",
                "-d",
                db,
                stdin=archive,
            )
        print(db)


if __name__ == "__main__":
    try:
        main()
    except (OSError, subprocess.CalledProcessError, KeyboardInterrupt) as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(130 if isinstance(exc, KeyboardInterrupt) else 1)
