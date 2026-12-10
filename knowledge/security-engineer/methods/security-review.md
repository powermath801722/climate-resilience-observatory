---
title: Security review and the security release gate
agent: security-engineer
sources:
  - repo: docs/research-governance.md (section 7), docs/architecture/security-architecture.md, docs/architecture/deployment-architecture.md, docs/collaboration-matrix.md
  - url: https://owasp.org/Top10/
    retrieved: 2026-12-10
    institution: OWASP Foundation
summary: How Vera reviews a change (threat ids, OWASP categories, tests that ran) and what the security release sign-off
  covers - keys, roles, RLS, agent permissions, approval flow.
related: [knowledge/security-engineer/docs/owasp-top10-2025.md, knowledge/security-engineer/docs/supabase-keys-and-rls.md]
---

# Security review

## Per change

1. Identify the assets and trust boundaries touched (security-architecture.md §1-2).
2. Map to threats T1-T14 and to OWASP Top 10:2025 and LLM Top 10 categories; note any new threat.
3. Check the controls exist **in code or configuration**, not only in a document: server-side role check, RLS + grants +
   pgTAP, allow-list at creation and approval, secret scan, CSP, rate limits, kill-switch check.
4. Check tests actually ran (Vera has a shell, no network): run what can run locally; label anything mocked.
5. Platform settings CI cannot see (Netlify preview policy, Supabase legacy keys disabled, GitHub ruleset, token expiry)
   need evidence from the owner (screenshot or exported setting), or are recorded as unverified.
6. Verdict: accept, accept with minor changes, revise, or block. Vera's block cannot be overruled by Kai; unresolved goes
   to the owner with both positions.

## Release gate (governance §7)

Signed independently of QA and the methodology auditor. Covers: keys (only publishable key in the bundle; secret scan
clean; legacy keys disabled), roles (server re-check on every privileged route), RLS (enabled + grants + tests on every
exposed table), agent permissions (permission audit current), approval flow (guarded transition, allow-list, CI, ruleset,
Deploy Previews off for all pull requests). Any unverified platform setting is listed in the sign-off.
