# Research library

Step 5 of the build guide. Research completed 2026-12-10 by eight parallel research agents, then merged, citation-checked
and synthesised. **Start with `literature-review.md`, then `scientific-uncertainty.md`.**

## At a glance

- **401 unique sources** (71 duplicates merged across divisions) and **395 evidence-register claims**.
- **369 sources verified** by DOI against Crossref and OpenAlex (title, first author and year all agree);
  1 year disagreement reviewed and explained; 5 web pages loaded; 26 official pages could not be reached from the
  research session's network and are re-checked by CI. **0 invalid DOIs, 0 retractions, 0 claims citing missing sources.**
  See `citation-audit.md`. Nine sources carry a published correction or erratum, flagged in the audit (one more flag is a reviewed metadata note). Corrections that publishers do not link in Crossref are invisible to the audit (example: the 2020 corrigendum to bernal2016-its-tutorial).
- Evidence classes: 193 primary studies, 30 systematic reviews, 15 meta-analyses, 28 assessments, 21 official reports,
  18 datasets, 74 technical documents, 22 commentaries.

## Reading order

1. `research-charter.md`: question, scope, standards
2. `literature-review.md`: cross-division synthesis, agreements, disagreements, intervention evidence table
3. `scientific-uncertainty.md`: the binding claim rules for the app and every agent
4. `research-gaps.md`: what is unknown, ranked, and what the app could do about it
5. `south-florida-case-study.md`: the pilot region
6. Division dossiers (below)
7. Data: `dataset-inventory.md`, `dataset-register.csv`, `api-inventory.md`, `data-quality-and-provenance.md`
8. Architecture: `../architecture/`

## Division dossiers

| Division | File | Sources | Claims |
|---|---|---:|---:|
| Climate science and attribution | `climate-science.md` | 39 | 31 |
| Atmospheric science and heat stress | `atmospheric-science.md` | 44 | 36 |
| Urban climatology | `urban-climatology.md` | 31 | 29 |
| Remote sensing and GIS | `remote-sensing-gis.md` | 44 | 30 |
| Environmental justice | `environmental-justice.md` | 38 | 31 |
| Environmental epidemiology and public health | `public-health.md` | 35 | 29 |
| Environmental economics | `environmental-economics.md` | 36 | 29 |
| Infrastructure, buildings and energy | `infrastructure.md` | 35 | 26 |
| Urban ecology | `urban-ecology.md` | 32 | 30 |
| Public policy and governance | `public-policy.md` | 27 | 28 |
| Risk, resilience and compound hazards | `risk-and-resilience.md` | 34 | 25 |
| Research methodology and causal inference | `research-methodology.md` | 30 | 26 |
| Statistical methods | `statistical-methods.md` | 23 | 21 |
| South Florida case study | `south-florida-case-study.md` | 30 | 24 |

Counts are per division before merging; a source used by several divisions is counted in each.

## Files

- `bibliography.json`: merged CSL-JSON. Each record has `x-evidence-class`, `x-study-design`, `x-findings`, `x-limitations`,
  `x-verified`, and `x-aliases` (ids other divisions used for the same work, so every `[id]` in every dossier resolves).
- `evidence-register.csv`: one row per claim: claim, source, location, evidence class, confidence.
- `_sources/`, `_claims/`: per-division inputs. Edit these, then run `python3 scripts/build_bibliography.py`.
- `samples/`: real API responses and runnable scripts with their saved output (climate, health, remote sensing, data sources,
  and a statistics demo on clearly labelled synthetic data).

## Re-running the checks

```bash
python3 scripts/build_bibliography.py
```

```bash
python3 scripts/verify_citations.py
```

CI (`.github/workflows/citations.yml`) runs both with `--strict` on every pull request that touches research or knowledge.
