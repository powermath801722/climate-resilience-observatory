# Open questions (netlify-engineer)

Last updated 2026-12-10. Each names who can resolve it.

1. **Can Free set different env var values per deploy context?** Docs overview (no plan badge) vs pricing comparison
   ("not included on Free or Personal"). If yes, secrets could be blank in the Deploy Previews context, weakening the case
   for disabling all previews. Resolve: Nico, by checking the Netlify UI on the project (read-only), recorded with a date;
   security-engineer decides whether that changes T7.
2. **ADR-0009 says previews off for `agent/*` only; docs show only an all-PR switch.** Recommendation: disable all Deploy
   Previews. Resolve: owner (ADR-0009 amendment) with security-engineer.
3. **HSTS `includeSubDomains`/`preload` on a `*.netlify.app` subdomain or a future custom domain.** Resolve: owner once a
   domain is chosen; security-engineer.
4. **Permissions-Policy features.** Does the map need geolocation ("near me")? Sample uses `geolocation=(self)`. Resolve:
   UX designer (Wren) via orchestrator.
5. **CSP for map tiles and fonts.** Hosts depend on ADR-0003 tile hosting (deferred). Resolve: geospatial-viz-engineer and
   owner.
6. **Netlify CSP extension / nonce plugin vs a static hash/self-only policy.** The extension uses Edge Functions (compute
   credits). Resolve: Nico with security-engineer after measuring.
7. **Function memory.** Can I/O-bound background steps run at 512 MB to halve compute credits? Resolve: Nico and Ezra,
   by measuring one step.
8. **Untrusted deploys policy** for fork PRs on the public repository: confirm setting. Resolve: Nico (UI check).

## Sources to add (for the evidence librarian)
None. This role cites official documentation URLs, not literature.
