---
name: health-data-governance
description: "Govern access to and use of health outcome data (Florida ESSENCE, vital statistics) under data-use agreements - aggregate data only, no PHI, small-cell suppression. Apply before requesting, storing, analysing or displaying any health counts."
---

# Health data governance

## Purpose
The Observatory has no heat-health outcome data today; Florida ESSENCE or vital statistics would need data-use agreements
(docs/research/dataset-inventory.md). When such data arrive, they must stay aggregate, outside the public repository, and
suppressed where cells are small. The environmental-epidemiologist owns health-data access and agreements (docs/expert-roster.md).

## When to use
- Planning or requesting ED-visit, hospitalisation or death data for Miami-Dade, Broward or Palm Beach.
- Running the DLNM / case-crossover template on authorised data (research-gaps.md Tier 1 gap 2).
- Designing a health page, chart or table that shows counts or rates.
- Any proposal to store health data in Supabase, Storage, the repo or agent knowledge files.

## Inputs
- A signed data-use agreement (DUA) or written terms from the data steward, naming permitted uses, geography, time
  resolution, storage, retention, publication review and the small-cell rule.
- The analysis plan (heat-health-epidemiology skill) specifying the minimum aggregation needed.
- Security architecture: docs/architecture/security-architecture.md; data principles: docs/architecture/data-architecture.md §1.

## Procedure
1. Request the least detailed data that answers the question: aggregate daily counts by county (or larger strata) and
   broad age/sex groups, not records. Never request names, addresses, dates of birth or record identifiers.
2. Record the DUA terms in the dataset's provenance (`licence`, `status_flags`, `known_limitations`) without restating
   anything the DUA marks confidential.
3. Keep raw health extracts out of the repository (it is public, ADR-0009), out of Postgres (the schema has no person-level
   health data) and out of `knowledge/`. Process only where the DUA permits; publish only derived aggregates.
4. Apply the small-cell suppression threshold stated in the DUA or by the data steward. This repo does not set a number:
   record which rule applied and its source. Apply complementary suppression so suppressed cells cannot be recovered from
   totals, margins or neighbouring tables.
5. Prefer model outputs (exposure-response curves, relative risks with CIs, attributable fractions with intervals) over raw
   small counts for display.
6. Before release, have outputs checked against the DUA by the steward where required, then by the methodology-auditor
   (health claims are audited in full, research-governance.md §5) and the security-engineer (security gate §7).
7. CDC PLACES is public model output, not outcome data: it needs no DUA but must never be used to evaluate programmes.

## Quality bar
- Aggregate data only; no PHI collected or stored (research-governance.md §8).
- Every displayed health number traceable to a permitted aggregate and a stated suppression rule.
- No statement about a resident, household or building from area data.
- Access, storage and retention match the DUA exactly.

## Common failure modes
- Inventing a suppression threshold, or applying one without complementary suppression.
- Committing a "small sample" extract or putting it in a test fixture or agent knowledge file.
- Fine geography plus fine time plus subgroup producing identifiable cells.
- Showing raw tract rates for small populations instead of smoothed rates with uncertainty.
- Treating syndromic definitions as comparable across facilities or years (public-health.md).

## Validate
- Checklist: DUA on file; provenance fields filled; no record-level data in repo, database or logs (grep the diff);
  suppression rule cited; complementary suppression checked on every published table.
- Security-engineer review of storage and access; methodology-auditor sign-off on health claims.

## Knowledge
- docs/research/public-health.md (datasets, outcome ascertainment limits)
- docs/research/dataset-inventory.md (health outcomes not in register; DUAs needed)
- docs/research-governance.md §5, §7, §8
- docs/architecture/data-architecture.md, docs/architecture/security-architecture.md
- docs/architecture/decisions/ADR-0009-owner-decisions-2026-12-10.md (public repository)
- knowledge/environmental-epidemiologist/ (step 8)
