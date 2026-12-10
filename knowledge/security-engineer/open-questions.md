# Open questions (security-engineer)

| # | Question | Why it matters | Who can resolve |
|---|---|---|---|
| 1 | Enable the `main` ruleset (required checks, code-owner review, no force push, empty bypass) | CODEOWNERS, CI gate and `.github/` protection depend on it (STATUS.md D) | Owner |
| 2 | Do PRs opened with the PAT trigger `pull_request` CI? | If not, agent PRs could merge without the gate | Rowan or Ezra (docs.github.com); owner tests |
| 3 | Which variables does Netlify's AI Gateway inject automatically on credit-based plans? | Unexpected provider keys in function env | Nico (netlify-engineer) |
| 4 | Fix the ownership mismatch for `security-architecture.md` | Vera cannot write the threat model | Owner (roster); Ada proposes |
| 5 | Add socket/subprocess network patterns and interpreter-write cases to the guard tests | Two demonstrated gaps | Owner applies; Ada proposes; Vera reviews |
| 6 | Move to a GitHub App before required reviews are wanted | PAT author = approver | Owner (ADR-0009 item 1) |
| 7 | Any allow-listed docs host with user-generated subdomains? | Subdomain matching widens the allow-list | Vera with Ada |

## Sources to add (for the evidence librarian)

None for the bibliography (security sources are vendor documentation, recorded with URL and date here and in
`docs/architecture/platform-limits.md`).
