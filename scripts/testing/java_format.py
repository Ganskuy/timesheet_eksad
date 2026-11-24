"""Check Java formatting with a verified formatter, cached outside source control."""

import hashlib
from pathlib import Path
import subprocess
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[2]
VERSION = "1.28.0"
DIGEST = "32342e7c1b4600f80df3471da46aee8012d3e1445d5ea1be1fb71289b07cc735"
cache = ROOT / ".runtime/java-format.jar"
cache.parent.mkdir(exist_ok=True)
if not cache.is_file() or hashlib.sha256(cache.read_bytes()).hexdigest() != DIGEST:
    url = f"https://repo.maven.apache.org/maven2/com/google/googlejavaformat/google-java-format/{VERSION}/google-java-format-{VERSION}-all-deps.jar"
    with urlopen(url, timeout=45) as response:
        data = response.read()
    if hashlib.sha256(data).hexdigest() != DIGEST:
        raise SystemExit("Formatter checksum mismatch")
    cache.write_bytes(data)
sources = sorted((ROOT / "backend/src").rglob("*.java"))
subprocess.run(
    [
        "java",
        "-jar",
        str(cache),
        "--dry-run",
        "--set-exit-if-changed",
        *map(str, sources),
    ],
    check=True,
)
