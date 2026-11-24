"""Exercise the documented CLI in a new checkout, with fresh volumes and local credentials."""

import os
import re
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import tempfile
import uuid

ROOT = Path(__file__).resolve().parents[2]


def main():
    project = "eksad-test-setup-" + uuid.uuid4().hex[:8]
    env = os.environ | {"COMPOSE_PROJECT_NAME": project}
    paths = subprocess.check_output(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        cwd=ROOT,
    ).split(b"\0")
    with tempfile.TemporaryDirectory(prefix="eksad-clean-") as temp:
        copy = Path(temp)
        for raw in paths:
            if raw:
                relative = Path(os.fsdecode(raw))
                dest = copy / relative
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(ROOT / relative, dest)

        def cli(*args, **kwargs):
            return subprocess.run(
                [sys.executable, "main.py", *args],
                env=env,
                cwd=copy,
                check=True,
                text=True,
                **kwargs,
            )

        cli("init")
        initial = (copy / ".env").read_bytes()
        cli("init")
        assert (copy / ".env").read_bytes() == initial
        with socket.socket() as port:
            port.bind(("127.0.0.1", 0))
            (copy / ".env").write_text(
                initial.decode().replace(
                    "WEB_PORT=8186", "WEB_PORT=" + str(port.getsockname()[1])
                )
            )
        try:
            cli("doctor")
            cli("up")
            cli("health")
            cli("reconcile")
            cli("backup")
            (dump,) = (copy / "backups").glob("*.dump")
            restored = cli(
                "restore", "--file", str(dump), input="RESTORE\n", capture_output=True
            )
            match = re.search(r"(recovery_[0-9]+)\s*$", restored.stdout)
            assert match, "Restore did not return a recovery database name"
            db = match.group(1)
            check = subprocess.check_output(
                [
                    "docker",
                    "compose",
                    "exec",
                    "-T",
                    "postgresql",
                    "psql",
                    "-U",
                    "postgres",
                    "-d",
                    db,
                    "-Atc",
                    "select count(*) from users",
                ],
                env=env,
                cwd=copy,
                text=True,
            )
            assert int(check) == 2
            cli("down")
            print(
                "AT-10 PASS: fresh checkout, preserved init credentials, migration, seed, all-service readiness, reconciliation, backup, recovery copy and safe shutdown"
            )
        finally:
            subprocess.run(
                [
                    "docker",
                    "compose",
                    "--profile",
                    "cdc",
                    "down",
                    "--volumes",
                    "--remove-orphans",
                ],
                cwd=copy,
                env=env,
                check=True,
            )


if __name__ == "__main__":
    main()
