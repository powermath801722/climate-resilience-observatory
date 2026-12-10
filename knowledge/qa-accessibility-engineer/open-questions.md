# Open questions (qa-accessibility-engineer)

Last updated 2026-12-10. Each names who can resolve it.

1. **Add `wcag22aa` to ADR-0008's required tag list.** The accessibility-audit skill already uses it; ADR-0008 lists only
   2.0/2.1 tags. Resolve: software-architect proposes an ADR amendment; owner accepts.
2. **Device and assistive-technology coverage for release.** Which real devices (iPhone/VoiceOver, Android/TalkBack) are
   available, and who runs them? Without them, sign-off states "not tested". Resolve: project owner.
3. **Flaky-test policy.** Is any waiver allowed for flaky tests at release, and who signs it? methods/01 proposes "no,
   unless owner-accepted with an issue". Resolve: owner with research-director (research-governance.md §7).
4. **Trace artifact retention** in GitHub Actions (traces may include test tokens). Resolve: security-engineer.
5. **Mock marker convention** (`[mock]` in title, `@mock` tag, `mock_` fixture prefix) must be the same in every test suite
   so the formatter can enforce it. Resolve: Quinn proposes; orchestrator applies across engineers.
6. **Phone layout matrix** (which Playwright device profiles, which widths besides 320 CSS px). Resolve: UX designer (Wren)
   and pwa-mobile-engineer (Pip).

## Sources to add (for the evidence librarian)
None. This role cites standards and tool documentation, not literature.
