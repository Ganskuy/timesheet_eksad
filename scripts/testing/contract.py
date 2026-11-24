"""Compare the committed OpenAPI document with the live, isolated Spring service."""

import json
import os
from pathlib import Path
from urllib.request import urlopen


def main():
    artifact = Path(__file__).resolve().parents[2] / "documentations/api/openapi.yaml"
    with urlopen(os.environ["TEST_URL"] + "/v3/api-docs", timeout=15) as response:
        live = json.load(response)
    if live != json.loads(artifact.read_text()):
        raise SystemExit(
            "OpenAPI drift: compare the running schema and regenerate the frontend contract"
        )
    print(f"OpenAPI contract PASS ({len(live['paths'])} paths)")


if __name__ == "__main__":
    main()
