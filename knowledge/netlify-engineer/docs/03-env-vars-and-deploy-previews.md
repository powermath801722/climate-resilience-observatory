---
title: Environment variables, deploy contexts and Deploy Previews on Free
agent: netlify-engineer
sources:
  - {url: "https://docs.netlify.com/build/environment-variables/overview/", retrieved: "2026-12-10", institution: "Netlify"}
  - {url: "https://docs.netlify.com/build/functions/environment-variables/", retrieved: "2026-12-10", institution: "Netlify (search excerpt)"}
  - {url: "https://docs.netlify.com/build/environment-variables/get-started/", retrieved: "2026-12-10", institution: "Netlify (search excerpt)"}
  - {url: "https://docs.netlify.com/deploy/deploy-types/deploy-previews/", retrieved: "2026-12-10", institution: "Netlify"}
  - {url: "https://www.netlify.com/pricing/", retrieved: "2026-12-10", institution: "Netlify (via docs/architecture/platform-limits.md \u00a71)"}
summary: Variable scopes (Builds/Functions/Runtime/Post processing) are Pro and Enterprise only. Variables in netlify.toml are not available to functions and override UI values. Deploy Previews are on by default for every PR to the production branch and can only be switched off for all new PRs in the UI.
related: [docs/architecture/security-architecture.md T7, docs/architecture/decisions/ADR-0009-owner-decisions-2026-12-10.md (decision 3), docs/architecture/deployment-architecture.md §1 §3, methods/01-config-change-checklist.md]
---

# Environment variables and Deploy Previews

## Environment variables (overview page, read 2026-12-10)
- Two storage methods. UI/CLI/API: stored on Netlify, available to builds **and** functions, changes in the team audit
  log. `netlify.toml`: stored in the repository, available to builds only, **not** to Functions/Edge Functions.
- "Environment variables set in `netlify.toml` override environment variables set with the same key name using the
  Netlify UI, CLI, and API." A committed `netlify.toml` key with the same name as a secret silently shadows it for builds.
- **Scopes** (Builds, Functions, Runtime, Post processing): "This feature is available on Pro and Enterprise plans."
- **Value per deploy context** (Production, Deploy Previews, Branch deploys, Preview server, Local development, plus
  per-branch values with `release/*`-style wildcards): the overview page shows no plan badge on this section. The pricing
  comparison (platform-limits.md §1) says env var scoping per deploy context is not included on Free or Personal. The two
  sources do not clearly agree; see open-questions.md. Until verified in the UI, assume Free **cannot** keep production
  secrets out of previews.
- Variables can be marked "Contains secret values" (Secrets Controller); plan availability not read.
- Limits: keys alphanumeric/underscore, start with a letter, <= 255 chars; values <= 5,000 chars; functions in Lambda
  compatibility mode share a 4 KB total.
- Values are fixed at deploy time: "To apply updated environment variable values, create a new deploy." (functions env
  page). On Free, every such production redeploy costs 15 credits.
- Public repositories: Deploy Previews from forks follow the project's **untrusted deploys policy**.

## Deploy Previews (deploy-previews page, read 2026-12-10)
- Built automatically for pull requests in a connected repo, when the PR's base branch is the production branch or a
  branch with branch deploys enabled. Agent PRs target `main`, so they qualify.
- URL pattern `deploy-preview-<PR number>--<site>.netlify.app`; previews get `X-Robots-Tag: noindex`.
- Off switch: **Project configuration > Developer settings > Continuous deployment > Branches and deploy contexts >
  Configure**, "disable Deploy Previews for all new pull / merge requests". The page documents no per-branch-prefix
  toggle (e.g. only `agent/*`).
- Deploy Previews cost 0 credits (docs/02); the risk is secrets, not money.

## How this applies to the Observatory
- Secrets (`SUPABASE_SECRET_KEY`, `ANTHROPIC_API_KEY`, `GITHUB_TOKEN_AGENT`) only in the Netlify UI/CLI, never in
  `netlify.toml` (it would also be public: the repository is public, ADR-0009 decision 2).
- ADR-0009 decision 3 wants previews off for `agent/*`. With only an all-PR switch documented, the safe implementable
  setting is **Deploy Previews disabled for all PRs** (security-architecture.md T7 allows this). Verify after any build
  settings change that a new PR gets no preview, and record it.
- Do not add a `[context.deploy-preview.environment]` block with secrets; the get-started page itself warns against
  committing sensitive values.
