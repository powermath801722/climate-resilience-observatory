# W1 evidence: pinned GitHub Actions SHAs (2026-12-11)

Run by the main session on 2026-12-11 with `git ls-remote https://github.com/actions/<name> refs/tags/<tag> refs/tags/<tag>^{}`.
No `^{}` line was returned for any tag, so each is a lightweight tag that points straight at the commit.

| Action | Tag | ls-remote output | Pinned in |
|---|---|---|---|
| actions/checkout | v4.2.2 | `11bd71901bbe5b1630ceea73d27597364c9af683 refs/tags/v4.2.2` | ci.yml, pipeline.yml |
| actions/setup-python | v5.6.0 | `a26af69be951a213d495a4c3e4e4022e16d87065 refs/tags/v5.6.0` | ci.yml, pipeline.yml |
| actions/upload-artifact | v4.6.2 | `ea165f8d65b6e75b540449e92b4886f43607fa02 refs/tags/v4.6.2` | pipeline.yml |
| actions/download-artifact | v4.3.0 | `d3f86a106a0bac45b974a628896c90dbdf5c8093 refs/tags/v4.3.0` | pipeline.yml |
| actions/setup-node | v4.4.0 | `49933ea5288caeca8642d1e84afbd3f7d6820020 refs/tags/v4.4.0` | ci.yml |

All pinned SHAs match. W2 (Environments `pipeline` and `publish` limited to `main`; `pipeline` holds only
`CENSUS_API_KEY`) is owner evidence from the GitHub settings page and is still outstanding.
