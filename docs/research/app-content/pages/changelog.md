---
title: Changelog
route: /about/changelog
page_spec: P24 (docs/product/page-specs.md)
status: draft, not published. A human publishes.
author: research-director (Miriam), 2026-12-11
revision: "2, 2026-12-11. Rev 1 after docs/research/audits/release1-content-audit-2026-12-11.md C17 (CH1). Rev 2 after docs/product/reviews/release1-flow-review-2026-12-11.md F-17: heading is 'Release 1 (in preparation; not yet published)'; release details render only when a release exists."
reviewers: methodology-auditor (Ingrid); environmental-epidemiologist (Ruth)
rules: "Newest release first. Retractions and corrections are shown, never removed (docs/research-governance.md, section 3). Every {{release.*}} value comes from the release manifest or the gate sign-off records; a missing value fails the build."
---

# Changelog

What changed on this site, and when. Corrections and retractions stay listed here; nothing is silently removed.

## Release 1 (in preparation; not yet published)

No data release has been published yet.

<!-- Build rule (not for display; flow review F-17, page-specs P24 S-empty): render the release-details list below only
when a release exists (ctx.release). With no release, show only the line above and the "Planned for Release 1" list. -->

- **Version:** `{{release.version}}`
- **Date:** `{{release.date}}`
- **Pipeline commit:** `{{release.pipeline_commit_sha}}`. **Manifest checksum:** `{{release.manifest_sha256}}`.
- **Sign-offs** (docs/research-governance.md, section 7):
  - Scientific (methodology auditor): `{{release.gates.scientific.date}}`
  - Security (security engineer): `{{release.gates.security.date}}`
  - Quality and accessibility (QA and accessibility engineer): `{{release.gates.quality.date}}`
- **Published by:** a person, the project owner, on `{{release.published_at}}`.

### Planned for Release 1

- First release of the site: Climate (Now, Past), the Atlas of tract map layers, Explore, the Adapt pages, the Evidence
  library, the transparency pages, and installation as an app with offline reading of pages already visited.
- **Data layers:** `{{release.layers_list}}` [build fills from the manifest: layer title, source version and period
  for each layer]. Details on [Data sources](/about/data-sources).
- **Evidence library:** `{{release.source_count}}` sources (citation details checked; findings not checked by that step).
- **Published claims:** `{{release.claims_published_count}}`, each with its sources and, where it applies, its certainty
  of evidence.

### Shown as "Not yet published" in this release

- Hot-night counts: waiting for a station comparison and an agreed definition (docs/product/page-specs.md, P03).
- Future climate ranges: waiting for a source with many models and at least two scenarios (page-specs P04).
- Surface temperature by population group: waiting for owner decisions and the methodology auditor's review
  (page-specs P12).
- `{{release.unpublished_other}}` [build fills any other block in the "not yet published" state at release time].

### Corrections and retractions

- None yet.

### Known limitations at release

See [Limitations](/about/limitations), which is dated to this release.
