# Signal Desk
[Launch the labs](https://tylerseder.com/labs/index.html) · Built with HTML, CSS and browser APIs. No dependencies or uploads.

- **SOC Ops** — Compare events from three sources per case and choose a disposition. Export a shift handoff before restarting or refreshing. Decisions are scored against fictional scenarios, not a production response policy.
- **Access audit** — Edit the sample directory, choose an inactivity threshold and review exceptions. Use one unquoted five-field row per account, no header or embedded commas. Flag counts are per row. This assumes the input is an enabled account list. Validate exceptions with the owner.
- **File integrity** — Compare SHA-256 digests of two local files using Web Crypto. Establish trust in the baseline separately. Limited to 25 MiB each to bound memory use.

Run locally from this folder with `python3 -m http.server 8080 --bind 127.0.0.1` and open http://localhost:8080. Use synthetic records only. Exported JSON may contain your inputs.

## Acceptance checks
Complete six decisions, export and restart. Verify notes clear. Run the default audit for three flagged accounts, then set 92 days for two. Try a malformed row. Compare identical files for a match and try the built-in altered sample for a mismatch.
