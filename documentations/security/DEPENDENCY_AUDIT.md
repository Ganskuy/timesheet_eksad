# Dependency and runtime audit
Trivy 0.69.3 scanned the Maven and npm dependency manifests and the packaged runtime images on 24 November 2026. Counts represent package/advisory occurrences at high or critical severity. Multiple packaged binaries can contain the same vulnerable module. The packaged backend scan included nested Java dependencies and the CDC image scan included installed Python packages.

| Component | Critical | High | Occurrences with a listed upstream fix |
|---|---:|---:|---:|
| source | 0 | 0 | 0 |
| backend | 0 | 0 | 0 |
| frontend | 0 | 0 | 0 |
| cdc | 0 | 0 | 0 |
| postgresql | 3 | 116 | 0 |
| mongo | 1 | 36 | 37 |
| prometheus | 0 | 2 | 2 |
| grafana | 0 | 0 | 0 |

Spring Boot 4.2.0 and its managed dependencies cleared the application dependency findings from the earlier baseline. The final packaged API, frontend and CDC images returned zero high or critical findings. The earlier reports in the artifact directory carry the baseline prefix.

**Release gate remains open.** PostgreSQL's Debian packages include critical findings in libsqlite3-0, libxml2 and zlib1g. The scanner listed no fixed package versions for this image. MongoDB tooling and the Prometheus binaries also retain findings. An upstream fixed module version does not establish that an equivalent vendor container is available. Rebuild or obtain updated supported images, retest fresh setup and CDC recovery, and rescan the deployment platform. Runtime reachability has not been established. Gate exceptions require an explicit release decision.

[Scanned targets, image identities and individual findings](../artifacts/security-scans/release.json) · [Controls and limitations](SECURITY_LIMITATIONS.md)

The vulnerability database was updated at 01:05 UTC and the Java index at 00:59 UTC on 24 November 2026. Packaged filesystem layer digests were compared with the local images after regression.
