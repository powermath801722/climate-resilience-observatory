---
name: reproducible-research
description: "Write analysis and pipeline scripts that save their real output beside the code, use fixed seeds, pin the environment and record inputs with hashes. Apply to every script whose result is quoted in a dossier, claim or app layer."
---

# Reproducible research

## Purpose
Any number in the Observatory must be regenerable by someone else from the repository. The pattern is the one already in
docs/research/samples/: a runnable script, its saved real output, its inputs or a trimmed copy with checksums, and enough
environment detail to rerun it. Closed or unrecorded steps hide MAUP-type choices ([brunsdon2020-reproducible-spatial-data-science], research-methodology.md).

## When to use
- Writing any analysis, sample or teaching script (research samples, analysis/ for the statistician).
- Building or changing a pipeline step (docs/architecture/research-pipeline.md; ADR-0002 puts heavy processing in GitHub Actions).
- Quoting a number from code in a dossier, claim or page.
- Reviewing another agent's script.

## Inputs
- The question and parameters written down before running.
- Input sources with URL, version and retrieval date (data-quality-and-provenance.md §1).
- A Python environment you can record (version and package versions; the pipeline uses a lockfile, uv.lock or conda-lock).

## Procedure
1. Put a header docstring in the script: purpose, data type (real or SYNTHETIC), inputs, run command, and what the output
   may and may not be used for. Synthetic outputs print a banner, as in morans_i_permutation_synthetic.py.
2. Fix every source of randomness with a named constant seed and print it (the demo uses `SEED = 20261210` with
   `numpy.random.default_rng`). Record permutations, bootstrap draws and imputation counts.
3. Make network fetches cacheable and logged: exact URL (keys redacted), User-Agent, HTTP status, retrieved_at; keep the raw
   response or a trimmed copy plus SHA-256 (pattern: docs/research/samples/data-sources/, samples/climate/miami_era5_cmip6.py).
4. Run it for real and save the actual stdout/results next to the script (`<name>_output.txt` or `.json`). Never hand-edit
   output; never paste numbers that the saved output does not contain.
5. Record environment notes: Python version, key package versions, OS, date run, git commit; for pipeline releases the
   `manifest.json` contract (git SHA, lockfile hash, inputs with sha256, parameters, outputs with hashes, runner image).
6. Rerun from a clean checkout and diff against the saved output; nondeterminism is a bug to fix or document.
7. Label mocks, fixtures and synthetic data as such everywhere they appear; they are never evidence about a place.

## Quality bar
- Script plus saved real output plus inputs (or checksums) plus environment notes, committed together.
- Every quoted number traceable to a line of saved output.
- Same seed, same inputs, same output.
- No secrets in code, logs or saved responses (`key=REDACTED`); Census and other keys stay in Actions secrets.

## Common failure modes
- Output regenerated but not saved, or saved from an earlier version of the script.
- Unseeded permutations giving different pseudo-p values on each run.
- Live API data quoted without retrieval date or with a moving model mix (Open-Meteo `best_match`; pin `models=`).
- Mocked or cached results reported as live.
- Environment drift: results that depend on an unrecorded library version.

## Validate
- `python3 docs/research/samples/methods/morans_i_permutation_synthetic.py | diff - docs/research/samples/methods/morans_i_permutation_synthetic_output.txt`
  (template for any script with saved output).
- `python3 scripts/build_bibliography.py` and `python3 scripts/verify_citations.py --strict` if the work cites sources.
- Pipeline: the `verify` job re-runs steps 6-8 on a sample and fails beyond tolerance (research-pipeline.md).
- Reviewer per roster re-runs at least one script before sign-off.

## Knowledge
- docs/research/samples/ (methods, climate, data-sources, remote-sensing, health)
- docs/architecture/research-pipeline.md, docs/architecture/decisions/ADR-0002-heavy-processing-in-github-actions.md
- docs/research/data-quality-and-provenance.md
- docs/research/research-methodology.md (open code and data)
- knowledge/climatologist/, knowledge/remote-sensing-specialist/, knowledge/statistician/, knowledge/data-pipeline-engineer/ (step 8)
