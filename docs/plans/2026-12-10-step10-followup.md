# Step 10 follow-up: closing residuals (2026-12-10)

Owner instruction: "look back at each of the steps, address them fully, and push everything to main."
The main session (as orchestrator) routed every agent-fixable residual from step 10 to its owner in one parallel wave
(R1), then a review wave (R2). Owner decisions stay open in `docs/STATUS.md`. Answers returned as text are recorded here.

## U-3 (design-review §12): data-pipeline engineer's answers


Task 1 done. Line 79 of /home/user/climate-resilience-observatory/docs/research/data-quality-and-provenance.md now says the Landsat overpass time is labelled from the observed item datetimes of each release. It gives the summer-2024 sample as 11:43-11:55 EDT and drops the fixed "about 15:40 UTC ≈ 10:40-11:40 local". Line 27 already said about 11:45 EDT in 2024, so I left it. I only edited the wording. I did not check the times against the STAC sample myself. They come from Priya's review.

U-3 answers. I confirmed these from the design docs and ADR text. No code ran.

(a) Finding #13, load only after merge by db-sync.yml: AGREE. The pipeline never holds SUPABASE_SECRET_KEY. It only builds and publishes a candidate bundle. db-sync loads on push to main, after verifying the manifest hashes. Needed change: the load must be idempotent, so a re-run gives the same rows. It should insert candidates as `candidate`, with `CURRENT` flipping status only after the merge. I will test the re-run on a local Supabase stack.

(b) Split into a read-only `build` job (holds the Census key) and a secret-free `publish` job (S3): AGREE. Needed change: `publish` must receive only the build artifact. It must re-check the artifact's sha256 against the manifest before it writes the draft Release. qa.py must also scan manifests for `key=`, `sig=` and token strings before the artifact is handed over.

(c) Long-format LST rows (lst_mean_degC, lst_p90_degC, clear_frac, st_unc_mean_K, n_valid_px), with n_obs and required uncertainty_text (ADR-0014): AGREE. This avoids a new column migration. Needed changes:
- The "no lst_* row without clear_frac and n_valid_px" check goes in both qa.py and db-sync.
- Overpass time and scene count go in the sidecar and in `dataset_versions`, since they have no tract_metrics column. This follows Priya's M5.
- I will report the database size after each load.

I do not decide the thresholds (N scenes, the 50% suppression cut-off). Those are for Theo and Priya.

## U-4 (design-review §12): geospatial-viz engineer's answer


U-4 answer (Juno). Nothing here was checked against maplibre.org this session, so every MapLibre behaviour below is unverified.

**Convention.** My plan (§5, line 106) never stated one. "z12-z13" was an unlabelled figure, so it is ambiguous and should not be read as either convention. Restate it in MapLibre zoom, which is the number `maxZoom` takes. MapLibre zoom is 512-px-tile zoom, so it runs one below the 256-px convention. That convention gap is unverified.

**Cap: MapLibre maxZoom 12, with 11 as the fallback.**
- Ground size per pixel at latitude about 26°N, calculated from the Web Mercator formula (not read from MapLibre docs): z11 about 34 m, z12 about 17 m, z13 about 8.6 m.
- Typical urban tracts are roughly 1-3 km across, so I estimate (not measured) they span about 60-120 px at z12.
- Landsat thermal is natively 100 m, so z13 and above would imply precision the data lacks.

The cap is a presentation choice for Sable and Wren to confirm.

**T5 and the final value.** As written, T5 fixes simplification tolerance and coordinate precision, not the cap. Rule I propose:
1. Set the cap to the highest zoom where the Hausdorff distance from display to analysis geometry is at most 1 px (about 17 m at z12).
2. Report the tract mis-assignment rate at that zoom.
3. If the rule fails at z12, drop the cap to z11.

**Feasibility, all unverified against docs.**
- **Two-stroke tract boundary:** feasible. It needs two `line` layers on one source, a wide casing and a narrow top line.
- **7 px selection ring:** feasible. A `line` layer filtered or styled by feature-state, with `line-width` 7. I have not checked clipping at tile edges.
- **Label chips:** feasible. A `symbol` layer with `icon-text-fit` and padding, a sprite, and a hosted glyph font. It needs a centroid point source. Collision handling can hide chips, which conflicts with T6 (every GEOID visible at every displayed zoom). So chips cannot be the only label carrier. The data table stays the complete fallback.

Files changed: none.

Needs review by: Sable (cap, ring, chips), Quinn (WCAG 1.4.11 contrast of the strokes).

Decisions for the owner: none from me. Sable and Wren confirm the cap.

## R2 review outcomes recorded by the architect (2026-12-10, Rowan)

- **U-1:** resolved by the methodology auditor's ruling 1 (`docs/research/audits/step10-rulings-2026-12-10.md`): default
  order tract id; no LST sort control on a snapshot layer or before the D15c/V6/V7 gate; bands, never overlap or ordinal
  rank, where sorting is offered; fixed-interval °C classes on snapshot layers. Recorded in `docs/architecture/design-review.md`
  §8 row 15 and §12.6.
- **U-3:** Dev's answers above recorded in design-review §12.6. Vera accepted the direction with conditions U1
  (separate-channel artifact hash as job outputs), U2 (insert-only idempotent `db-sync`, fail loudly on hash mismatch,
  guarded status flip, evidence rows `draft`/`ready` only) and U3 (token scan over every text file, exact and URL-encoded
  key) (`docs/security/step10-followup-review-2026-12-10.md` §3). Written into ADR-0014 item 3 and design-review §12.8.
  Each needs a test that fails without the control; none is written.
- **U-4:** Juno's answer above recorded in design-review §4 and §12.6: MapLibre `maxZoom` 12, fallback 11, by the T5
  1-px Hausdorff rule. Open for Sable and Wren (cap, ring, chips) and Quinn (stroke contrast).
- **ADR-0020, deployment §7, item 10:** Vera's conditions C1-C10, F1-F9 and D1-D4, and her item-10 recommendation, are
  mapped to documents in design-review §12.8. Owner decisions (item 10 option, F9 identity, C2 MFA, D2 reserve) stay open.
