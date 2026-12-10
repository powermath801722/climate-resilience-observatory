---
title: OWASP Top 10:2025 for web applications, mapped to the Observatory
agent: security-engineer
sources:
  - url: https://owasp.org/Top10/
    retrieved: 2026-12-10
    institution: OWASP Foundation (served at top10.owasp.org/2025/)
  - repo: docs/architecture/security-architecture.md, docs/architecture/deployment-architecture.md, docs/architecture/decisions/ADR-0007-supabase-auth-keys-and-roles.md, docs/architecture/decisions/ADR-0008-testing-and-accessibility-gate.md
summary: The ten 2025 categories (list confirmed on owasp.org), each mapped to where it bites this architecture and the
  control already designed (threat ids T1-T14) or the gap.
related: [knowledge/security-engineer/docs/owasp-llm-top10-2025.md, docs/architecture/security-architecture.md]
---

# OWASP Top 10:2025

`https://owasp.org/Top10/` redirected to the 2025 edition on 2026-12-10 ("This is the **2025** version"). Only the list
and titles were read; the category pages (descriptions, CWE mappings) were not. The 2021 edition is superseded.

| ID | Category (official title) | Where it applies here | Designed control / gap |
|---|---|---|---|
| A01:2025 | Broken Access Control | Agent Console APIs, `change_proposals`, `audit_log`, draft claims | T1: JWT verified server-side, `super_admin` from `user_roles` on every request; RLS on every exposed table; pgTAP tests (ADR-0007, ADR-0008) |
| A02:2025 | Security Misconfiguration | Netlify headers/CSP, previews with secrets, Supabase keys, PostGIS in `public` | Strict CSP and headers planned (deployment-architecture.md §4); no `agent/*` previews (ADR-0009); PostGIS in `extensions` (ADR-0004) |
| A03:2025 | Software Supply Chain Failures | npm and Python dependencies, GitHub Actions, agent-authored PRs | Lockfiles (pipeline), base-branch checker copies in CI; dependency scanning **not yet designed** |
| A04:2025 | Cryptographic Failures | Secrets at rest and in transit, audit hash chain | Secrets only in platform env stores; `audit_log` hash chain (T9); TLS by platforms |
| A05:2025 | Injection | SQL via RPCs, HTML from model output, shell in pipeline | Parameterised RPCs; Markdown with HTML disabled + CSP (T12); strict tool schemas (T4d) |
| A06:2025 | Insecure Design | Approval flow, kill switch, queue | Threat model (STRIDE + LLM01), three-layer kill switch, guarded approval transition (T10) |
| A07:2025 | Authentication Failures | Email magic link, Google OAuth, admin accounts | Supabase Auth; custom SMTP before invites; optional MFA for `super_admin` (T1) |
| A08:2025 | Software or Data Integrity Failures | Evidence library, release bundles, CI gate | Append-only claims with `supersedes`; manifests with SHA-256; CI from base branch; ruleset on `main` (**not yet enabled**, STATUS.md D) |
| A09:2025 | Security Logging and Alerting Failures | 24 h Netlify log retention on Free | `audit_log` and `agent_messages`; alerts on kill switch, approvals, PR creation, failures, spend (security-architecture.md §7) |
| A10:2025 | Mishandling of Exceptional Conditions | Guard hook, background retries, refusals and `max_tokens` | Guard fails closed (exit 2 on any exception); idempotent steps; ADR-0005 handles `refusal` and `max_tokens` |

## Limitations

Category descriptions and CWE lists were not read; the mapping above is ours, from the repo threat model. Re-read the
category pages (through the agent-builder or a research agent; Vera has no web access) before citing their content.
