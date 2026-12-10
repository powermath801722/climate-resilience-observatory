# Page spec: "About this layer" (ILLUSTRATIVE)

Status: **illustrative** page spec showing how Wren turns the provenance sidecar into a readable page. Field names are
from `docs/research/data-quality-and-provenance.md` section 1; wording is placeholder for scientists.

## Purpose

One page per layer that answers, in order: what is this, how was it made, how sure are we, what it must not be used for,
where it came from. It is the destination of every "Sources and caveats" link (resident journey stage 7).

## Structure (heading order = reading order for screen readers)

| H | Section | Content (sidecar field) | Audience note |
|---|---|---|---|
| h1 | Layer title | `title`; status badges from `status_flags` | all |
| h2 | In one paragraph | `description` + the one caveat that matters most (for LST: "surface, not air temperature") | residents stop here |
| h2 | The five labels | metric + `units`; data type (`variable_kind`, `source_version`); place and scale (`spatial_unit`, `geography_vintage`); time (`temporal_coverage`, `temporal_aggregation`, `time_zone`); uncertainty (`uncertainty`) | students |
| h2 | What it can and cannot tell you | two lists, from the dataset's "Supports / Cannot support" in dataset-inventory.md | planners |
| h2 | How it was made | `processing_steps` as numbered steps with parameters; missing-data handling (`missing_data`) | researchers |
| h2 | Sources | `source_ids` with citations, `licence`, `attribution`, `request_urls` (redacted), `retrieved_at` | researchers |
| h2 | Reproduce it | release version, pipeline commit, manifest and checksums link | researchers |
| h2 | Related evidence | linked claims with evidence grade badges | all |

## Behaviour

- Reachable from the legend, the tract sheet and the table in at most two steps.
- Works offline for the cached release (Pip's offline label shown at top).
- Long technical sections collapsed by default with real buttons (`aria-expanded`), never hover.
- "Copy citation" button gives a plain-text citation including release version.
- Help link in the same position as on every other page (WCAG 2.2 SC 3.2.6).

## Not on this page

Personal advice, causal statements, or any number without its labels.
