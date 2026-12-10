# Platform limits and prices (verified 2026-12-10)

Every row below was read on the official page listed, retrieved **2026-12-10**. Prices and limits change; re-verify before any
budget or capacity commitment. Where a figure was *not* verified, the row says so explicitly. Nothing in this file is from memory.

Retrieval method: `curl` for platform.claude.com (Markdown endpoints); Firecrawl scrape/search for hosts the session proxy blocked
(docs.netlify.com, netlify.com, supabase.com, docs.github.com, developer.mozilla.org, web.dev, playwright.dev, maplibre.org,
docs.protomaps.com, leafletjs.com, genai.owasp.org, observablehq.com, highcharts.com).

## 1. Netlify

| Item | Value | Source |
|---|---|---|
| Synchronous function execution limit | 60 s, not configurable | https://docs.netlify.com/build/functions/configuration/ (Default values table) |
| Scheduled function execution limit | 30 s, not configurable | same page |
| Background function execution limit | 15 min, not configurable | same page; also https://docs.netlify.com/build/functions/background-functions.md |
| Background function behaviour | client gets an immediate `202`; on error, retry after 1 min, then again 2 min later; no response streaming | https://docs.netlify.com/build/functions/background-functions.md |
| Background functions plan availability | "available on Credit-based plans, including Free, Personal, and Pro" and Enterprise | same page |
| Default function memory | 1024 MB (configurable via `memory` or `vcpu` 0.5–2) | configuration page; https://docs.netlify.com/build/functions/api.md |
| Buffered request/response payload | 6 MB | configuration page |
| Streamed response | 60 s execution limit, 20 MB response | https://docs.netlify.com/build/functions/api.md (Streaming responses) and configuration page |
| Background request/response payload | 256 KB | configuration page |
| Default region | `cmh` (US East, Ohio), configurable | configuration page |
| Function rate limiting | `config.rateLimit` (`windowSize`, `windowLimit`, `aggregateBy` ip/domain, action `rate_limit` or `rewrite`); "code-based rules" on every plan | https://docs.netlify.com/build/functions/api.md ; https://www.netlify.com/pricing/ |
| `context.waitUntil()` | work after the response counts toward the function's execution limit and billing | https://docs.netlify.com/build/functions/api.md |
| Scheduled functions | cron expressions in code or `netlify.toml`; cannot be invoked by URL; run only on published deploys; no payload | https://docs.netlify.com/build/functions/scheduled-functions.md (read as a Firecrawl page summary) |
| Env vars in `netlify.toml` | not available to functions; set them in the UI/CLI/API | https://docs.netlify.com/build/functions/environment-variables/ (read as a page summary) |
| Env var scoping per deploy context | **not included on Free or Personal** (Pro and above) | https://www.netlify.com/pricing/ (comparison table) |
| Blobs object size / metadata | max 5 GB per object; 2 KB metadata; keys up to 600 bytes; store names up to 64 bytes | https://docs.netlify.com/build/data-and-storage/netlify-blobs.md |
| Blobs consistency | eventual by default (updates propagate within 60 s); strong consistency opt-in; last write wins, no concurrency control | same page |
| Blobs runtime | Go functions cannot access Blobs | same page |
| Free plan | $0, **300 credit limit/month**, hard limit, no add-on credits | https://www.netlify.com/pricing/ |
| Personal plan | $9/month, 1,000 credits; add-on $5 per 500 credits | same |
| Pro plan | $20/month, from 3,000 credits (tiers up to 20,000); add-on $10 per 1,500 | same |
| Credit rates (calculator) | production deploy 15 credits each; compute (Functions, Agent Runners, Database) 10 credits/GB-hour; server compute 3 credits/GB-hour; bandwidth 20 credits/GB; web requests 2 credits per 10k; AI inference 180 credits per $1 | same |
| Exceeding credits | site enters a paused state until the next billing cycle; "if one project exceeds its limits, all projects on your account will be paused"; alerts at 50/75/100 % | same (FAQ) |
| Deploy previews | "Unlimited deploy previews" listed for Free | same |
| Functions log retention | Free 24 h; Personal/Pro 7 days | same |
| Netlify Server (Early Access) | long-lived Node server; Free: 1 instance, 1 GB, 30-min requests | same (not evaluated further; Early Access) |

Derived (our arithmetic, not a Netlify statement): one 15-minute background run at the default 1024 MB is 0.25 GB-h = 2.5 credits.
120 such runs would consume the entire Free allowance. 20 production deploys alone = 300 credits.

## 2. Supabase

| Item | Value | Source |
|---|---|---|
| Free plan | $0; paused after 1 week of inactivity; limit of 2 active projects; 50,000 MAU; 500 MB database; shared CPU, 500 MB RAM; 5 GB egress; 5 GB cached egress; 1 GB file storage | https://supabase.com/pricing |
| Pro plan | from $25/month; 100,000 MAU; 8 GB disk/project; 250 GB egress; 100 GB storage; daily backups kept 7 days; includes $10/month compute credit | same |
| Storage max file size | Free 50 MB; Pro/Team 500 GB | https://supabase.com/docs/guides/storage/uploads/file-limits |
| Auth built-in email sending | **2 emails per hour** with the built-in provider, every plan; configurable only with custom SMTP or Send Email hook | https://supabase.com/docs/guides/auth/rate-limits |
| Auth sign-up/sign-in endpoints | 30 requests / 5 min per IP (burst 30) | same |
| Auth token endpoint | 150 requests / 5 min per IP (burst 30) | same |
| OTP / magic link | 60 s window per user | same |
| API keys | publishable `sb_publishable_...` (safe in browser; only reaches what RLS allows); secret `sb_secret_...` (bypasses RLS; backend only). `anon` and `service_role` keys are being deprecated in early 2027 | https://supabase.com/docs/guides/getting-started/api-keys |
| Google sign-in | `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })` | https://supabase.com/docs/guides/auth/social-sign-in/auth-google |
| PostGIS | supported extension; enable from dashboard; recommended in a dedicated schema (security advisor flags it in `public`) | https://supabase.com/docs/guides/database/extensions/postgis (read as page summary) |
| RLS | `anon` vs `authenticated` roles; grants + policies; index policy columns; test with pgTAP; secret key bypasses RLS | https://supabase.com/docs/guides/database/postgres/row-level-security (page summary) |
| Queues | Supabase Queues: Postgres-native durable queue built on `pgmq`, guaranteed delivery | https://supabase.com/docs/guides/queues |

## 3. Anthropic Claude API

| Item | Value | Source |
|---|---|---|
| Current model IDs | `claude-fable-5-2`, `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-haiku-5-5` (dateless IDs are pinned snapshots) | https://platform.claude.com/docs/en/about-claude/models/overview.md |
| Recommendation in docs | "start with Claude Opus 5.5 for most workloads"; Haiku 5.5 "for high-volume, latency-sensitive tasks such as classification, extraction, and routing" | same |
| Prices (input / output per MTok) | Fable 5.2 $8/$40; Opus 5.5 $4/$20; Sonnet 5.5 $2/$10; Haiku 5.5 $0.10/$0.50 (prompts ≤100k tokens), $0.50/$2.50 (>100k) | same; https://platform.claude.com/docs/en/about-claude/pricing.md |
| Context / max output | 1M tokens context; 128K max output (all four) | models overview |
| Default effort | Fable 5.2 `high`; Opus 5.5 `medium`; Sonnet 5.5 `high`; Haiku 5.5 `medium` | models overview |
| Thinking | Adaptive; always on for Fable 5.2 and Opus 5.5 | models overview |
| Batch API | 50 % off input and output | pricing page |
| Prompt caching | 5-min TTL default (refreshed free on use), 1-h TTL optional; 5-min writes 1.25x, 1-h writes 2x base input; reads 0.1x base, except 0.05x on Opus 5.5 and Sonnet 5.5 and 0.025x on Fable 5.1/5.2 | https://platform.claude.com/docs/en/build-with-claude/prompt-caching.md |
| Minimum cacheable prompt | 512 tokens for Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5 | same |
| Spend caps by tier | Start $500/month, Build $1,000, Scale $200,000; own lower limit settable in Console; at the limit requests return HTTP 400 `invalid_request_error` | https://platform.claude.com/docs/en/api/rate-limits.md |
| Tool use | client tools run in your app (`stop_reason: "tool_use"`); server tools (`web_search`, `web_fetch`, `code_execution`) run on Anthropic infrastructure | https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview.md |
| Retirement | Opus 5.5 not sooner than 2027-09-22; Sonnet 5.5 not sooner than 2027-09-28; Haiku 5.5 not sooner than 2027-10-07 | models overview |

API behaviour notes used in the design (from Anthropic's Claude API reference bundled with the Claude Code `claude-api` skill, cached
2026-11-03, consistent with the pages above): forced `tool_choice` (`any`/`tool`) returns 400 on Opus 5.5 and Sonnet 5.5 (use `auto` +
`strict: true`); `thinking: {type: "disabled"}` returns 400 on Opus 5.5; refusals arrive as HTTP 200 with `stop_reason: "refusal"`.

## 4. GitHub

| Item | Value | Source |
|---|---|---|
| Create blob `POST /repos/{o}/{r}/git/blobs` | fine-grained token: Contents (write) | https://docs.github.com/en/rest/git/blobs |
| Create tree `POST /git/trees` | Contents (write); omitting `base_tree` deletes all unlisted files | https://docs.github.com/en/rest/git/trees |
| Create commit `POST /git/commits` | Contents (write) | https://docs.github.com/en/rest/git/commits |
| Create ref `POST /git/refs` | Contents (write), or Contents (write) **and Workflows (write)** (the latter needed when workflow files are touched); cannot create refs in an empty repo | https://docs.github.com/en/rest/git/refs |
| Update ref `PATCH /git/refs/{ref}` | same permission sets; `force` default false (fast-forward only) | same |
| Create pull request `POST /pulls` | Pull requests (write); creating content too quickly may trigger secondary rate limits | https://docs.github.com/en/rest/pulls/pulls |
| Get tree recursive | max 100,000 entries / 7 MB | trees page |
| Fine-grained PAT scope | choose "Only select repositories"; tokens always include read-only access to all public repositories | https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens |
| Actions job time, GitHub-hosted | 6 h per job | https://docs.github.com/en/actions/reference/limits |
| Actions job time, self-hosted | 5 days | same |
| Actions workflow run | 35 days; matrix ≤256 jobs; ≤50 re-runs | same |
| Single-CPU runners | 15-minute job timeout | https://docs.github.com/en/actions/reference/runners/github-hosted-runners (search excerpt) |
| GitHub Free (personal and orgs) | 500 MB artifact storage; **$12 USD included compute usage/month**; 10 GB cache per repository | https://docs.github.com/en/billing/concepts/product-billing/github-actions |
| Public repos | standard GitHub-hosted runners in public repositories and self-hosted runners do not reduce included usage | same (page summary) |
| Rulesets | rules include require PR before merging, required status checks ("all required status checks must pass"), signed commits, restrict deletions/force pushes, file path/size restrictions, bypass list | https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets |

Not verified in this session: per-minute runner price for private repos; the permission needed for the `workflow_dispatch` REST
endpoint; whether PRs opened by a PAT trigger `pull_request` workflows; how Actions handles secrets for PRs from same-repo branches.

## 5. Web platform, testing, maps, charts, security

| Item | Value | Source |
|---|---|---|
| PWA installability | needs a web app manifest and HTTPS (or localhost); manifest includes `name`, `icons`, `start_url`, `display`; `beforeinstallprompt` for custom prompts (not all browsers) | https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable (page summary) |
| Chromium manifest | at least one of `short_name`/`name`; icons at least 192x192 and 512x512; `start_url` required | https://web.dev/articles/add-manifest |
| iOS/iPadOS | no install prompt; users add manually via Share menu "Add to Home Screen" | https://web.dev/learn/pwa/installation (page summary) |
| Android | install prompt varies; may install as WebAPK, shortcut, etc. | same |
| Playwright + axe | `@axe-core/playwright`, `AxeBuilder.analyze()`, `withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa'])` | https://playwright.dev/docs/accessibility-testing |
| MapLibre GL JS | open-source TypeScript library; WebGL rendering of vector tiles | https://maplibre.org/maplibre-gl-js/docs/ |
| PMTiles | single archive read with HTTP Range Requests; public-bucket hosting lets anyone download the whole tileset | https://docs.protomaps.com/pmtiles/ ; https://docs.protomaps.com/guide/security-privacy |
| Leaflet | open-source JS map library, "about 40 KB of JS" | https://leafletjs.com/ |
| Observable Plot | `ariaLabel`/`ariaDescription` on plot and per mark | https://observablehq.com/plot/features/accessibility |
| Highcharts | accessibility module: keyboard navigation, screen-reader support, sonification (licence terms not checked) | https://www.highcharts.com/docs/accessibility/accessibility-module-feature-overview |
| OWASP LLM01:2025 | direct and indirect prompt injection; mitigations include constraining model behaviour, validating outputs, filtering inputs, human approval for high-risk actions | https://genai.owasp.org/llmrisk/llm01-prompt-injection/ (page summary) |
