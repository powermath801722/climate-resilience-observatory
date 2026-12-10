---
title: Netlify environment variables for functions - where secrets live and how previews leak them
agent: security-engineer
sources:
  - url: https://docs.netlify.com/build/functions/environment-variables/
    retrieved: 2026-12-10
    institution: Netlify Docs (read in full)
  - repo: docs/architecture/platform-limits.md (Netlify rows), docs/architecture/decisions/ADR-0009-owner-decisions-2026-12-10.md, docs/architecture/deployment-architecture.md
summary: Variables reach functions only when set in the UI, CLI or API (not netlify.toml); scopes need Pro; every deploy,
  previews included, gets the values set at deploy time - which is why agent-branch previews are off.
related: [knowledge/security-engineer/docs/github-fine-grained-pats.md, .claude/skills/netlify-deploy/SKILL.md]
---

# Netlify environment variables

## From the page (retrieved 2026-12-10)

- Variables are available to functions, including scheduled and background functions, and are read as
  `process.env.NAME`.
- Declare them in the Netlify UI, CLI or API. "Environment variables declared in a Netlify configuration file
  (`netlify.toml`) are not available to serverless functions."
- "On the Pro plan and above, you can set specific scopes"; for a variable to reach functions at runtime its scope must
  include **Functions**.
- "Each deploy, including Deploy Previews and branch deploys, uses the environment variable values that were set at the
  time of deployment. To apply updated environment variable values, create a new deploy." Rotation therefore needs a
  redeploy.
- Lambda compatibility mode: all variables together cannot exceed 4 KB.
- On credit-based plans, AI Gateway variables for common model providers are set automatically unless you provide your
  own keys. **Review item:** confirm which variables Netlify injects, so an unexpected provider key is not available to
  agent-authored code.
- Only `URL`, `SITE_NAME`, `SITE_ID` of the read-only build variables are available to functions at runtime.

## Consequences here

- Per-context scoping (production vs deploy preview) is a Pro feature (platform-limits.md: not on Free or Personal). On
  Free, a deploy preview of an agent-written branch would run functions with production secrets; the owner turned off
  previews for `agent/*` (ADR-0009 item 3). Verify the setting in the Netlify UI at step 12; it is a configuration, not
  code, so CI cannot see it.
- Secrets inventory (deployment-architecture.md §3): `SUPABASE_SECRET_KEY`, `ANTHROPIC_API_KEY`, `GITHUB_TOKEN_AGENT` in
  function env only; publishable key and URL may be build-time.
- Never accept a PR that adds secrets to `netlify.toml` or to front-end env prefixes that are bundled.

## Not read

Netlify headers and `_headers` documentation (listed in the role's knowledge) was not fetched in this session; the
header plan in deployment-architecture.md §4 is unverified against current docs.
