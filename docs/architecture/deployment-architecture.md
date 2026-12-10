# Deployment architecture

Status: proposed (2026-12-10). Limits and prices: [platform-limits.md](platform-limits.md).

## 1. Environments

| Environment | Front end + functions | Database | Trigger |
|---|---|---|---|
| Local | `netlify dev` | Supabase local (CLI) or a dev project | developer |
| Preview | Netlify deploy preview per PR (**disabled for all pull requests until secrets can be scoped per context; decided 2026-12-10, ADR-0009**) | dev Supabase project, publishable key only | PR opened |
| Production | Netlify production deploy of `main` | production Supabase project | merge to `main` |

Supabase Free allows 2 active projects, which covers dev + prod during the build phase; Free projects pause after a week of
inactivity, so the dev project will pause between sessions.

## 2. Change path (the only way code reaches production)

```
agent proposal --(super_admin approves in app)--> branch agent/<id> + PR (GitHub REST, fine-grained token)
human commit   --------------------------------> branch + PR
                                   |
                                   v
                 CI (GitHub Actions, no secrets):
                   build, typecheck, unit tests, pgTAP RLS tests (local Supabase),
                   Playwright e2e + @axe-core/playwright (WCAG 2.0/2.1 A/AA tags),
                   allow-list check on diff, bundle secret scan, data contract tests
                                   |
                  ruleset on main: PR required, required status checks, no force push,
                  no deletion, empty bypass list
                                   |
                         human reviews + merges
                                   v
                     Netlify builds main -> production deploy
                     (each production deploy = 15 Netlify credits)
```

Database migrations are applied by a separate manual GitHub Actions workflow (`workflow_dispatch`, environment with required
reviewer) using the Supabase CLI, never by the app and never by agents (`supabase/**` is on the deny-list).

## 3. Secrets inventory

| Secret | Stored in | Used by | Rotation |
|---|---|---|---|
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Netlify env (build) | browser | not secret |
| `SUPABASE_SECRET_KEY` (`sb_secret_...`) | Netlify env (functions), GitHub Actions secret (pipeline, migrations) | server only | on incident; quarterly |
| `ANTHROPIC_API_KEY` | Netlify env (functions) | agent functions | quarterly; Console spend limit set |
| `GITHUB_TOKEN_AGENT` (fine-grained PAT, 1 repo, expiry) or GitHub App id + private key | Netlify env (functions) | PR creator | at expiry |
| SMTP credentials | Supabase Auth settings | Auth emails | provider policy |

Legacy `anon`/`service_role` keys must not be used; Supabase is deprecating them in early 2027.

## 4. Netlify configuration notes

- Functions in `netlify/functions/`; background functions via `config.background = true`; dispatcher via `config.schedule`.
- `config.rateLimit` on `agents-chat` and `jobs` (e.g. `windowSize: 60, windowLimit: 20, aggregateBy: ['ip','domain']`).
- Region: default `cmh` (US East, Ohio) is close to Supabase US-East regions; choose the Supabase region accordingly (open item).
- Headers: strict CSP (`connect-src` limited to the Supabase project, Anthropic not needed client-side), `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`.
- Service worker: cache app shell and the current data release; network-first for API calls; never cache `/api/*` responses
  containing agent output.

## 5. Plan sizing

- **Netlify:** Free gives 300 credits/month; 20 production deploys alone consume it, and overrun pauses all projects on the account.
  Recommend Personal ($9/month, 1,000 credits) once agent jobs and frequent merges start; Pro ($20) if deploy previews with scoped
  secrets are wanted.
- **Supabase:** Free for build phase; Pro (from $25/month) before public launch.
- **GitHub:** Free. Public repo keeps Actions at $0 on standard runners.
- **Anthropic:** pay-as-you-go with a Console spend limit (tier caps: Start $500, Build $1,000, Scale $200,000 per month).

## 6. Incident runbook (kill switch)

1. Set `app_settings.agents_enabled=false` and `proposals_enabled=false` (Supabase SQL editor if the app is unavailable).
2. Close open `agent/*` PRs; delete their branches.
3. Revoke GitHub token / suspend App installation.
4. Disable or rotate the Anthropic key; lower the spend limit.
5. If production is affected: Netlify one-click rollback to the last known-good deploy; lock auto-publishing.
6. Rotate the Supabase secret key if any function may have leaked it.
7. Review `audit_log`, `agent_messages`, `fetched_documents` for the triggering content; add it to the injection test set.
