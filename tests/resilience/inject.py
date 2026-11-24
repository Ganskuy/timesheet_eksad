"""Test-container-only process gates at the imported snapshot and post-commit boundary."""

import os
import runpy
import time
from pathlib import Path
import projection
from pymongo.synchronous.client_session import ClientSession

original_document = projection.document
commit = ClientSession.with_transaction


def pause_first_row(*args):
    if Path("/tmp/gate-snapshot").exists():
        Path("/tmp/snapshot-open").touch()
        deadline = time.monotonic() + 120
        while not Path("/tmp/resume").exists():
            if time.monotonic() > deadline:
                raise RuntimeError("Snapshot test gate timed out")
            time.sleep(0.05)
        Path("/tmp/gate-snapshot").unlink()
    return original_document(*args)


def crash_after_commit(self, *args, **kwargs):
    result = commit(self, *args, **kwargs)
    marker = Path("/tmp/crash-after-commit")
    if marker.exists():
        marker.unlink()
        os._exit(73)
    return result


Path("/tmp/gate-snapshot").touch()
projection.document = pause_first_row
ClientSession.with_transaction = crash_after_commit
runpy.run_module("worker", run_name="__main__")
