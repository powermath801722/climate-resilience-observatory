# Open questions (software-architect)

| # | Question | Why it matters | Who can resolve |
|---|---|---|---|
| 1 | Current-release pointer: `data/releases/CURRENT` or `app_settings.current_data_release`? | Two sources of truth for what the public sees | Rowan proposes an ADR (see the illustrative ADR-0012); Vera reviews; owner decides |
| 2 | Which roles may publish: `super_admin` only, `editor`, or `reviewer`? | data-architecture.md and research-governance.md disagree; RLS policies depend on it | Owner, with Miriam and Sol (auth) |
| 3 | Add `grade`, `grade_framework`, `grade_reason` to the planned `claims` table | The register has them since step 8; the schema does not | Rowan with Dev (pipeline import) |
| 4 | Host for large tiles (HTTP Range support) | Deferred in ADR-0009; blocks PMTiles | Rowan with Nico and Juno; owner |
| 5 | Update system-architecture.md §7 and §8 to reflect ADR-0009 to 0011 | Readers see stale open decisions | Rowan |
| 6 | Does a PAT-opened PR trigger `pull_request` CI? | If not, the CI gate for agent PRs fails open | Rowan or Ezra to verify on docs.github.com |
| 7 | `main` ruleset (STATUS.md decision D) | CODEOWNERS and required checks are not enforced without it | Owner |

## Sources to add (for the evidence librarian)

None: this role relies on platform documentation, recorded in platform-limits.md.
