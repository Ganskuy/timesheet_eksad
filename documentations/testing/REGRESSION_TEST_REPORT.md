# Regression results
Nine HTTP cases passed, including duplicate-account creation under contention, missing CSRF, pagination and session revocation after account reactivation. Two browser scenarios passed. The generated API matched the committed 12-path contract. Six frontend unit cases passed across form validation and session/error behavior.

[HTTP evidence](../artifacts/execution-evidence/core.txt) · [Browser results](../artifacts/execution-evidence/browser.txt) · [Frontend results](../artifacts/execution-evidence/frontend.txt)

The final CDC check originally performed a separate immediate comparison after report-source switching. The source or worker checkpoint can still advance at that instant. The harness now waits up to 120 seconds for a comparison that passes all stability and field checks and records that exact result. Timeout still fails the test.
