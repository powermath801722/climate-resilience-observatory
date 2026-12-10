# Knowledge: ui-designer-apple-liquid-glass (Sable)

Who uses it: Sable, before proposing tokens, colour scales or component specs, and when reviewing Juno's map and chart
work. Deeper than the preloaded skills (accessible-visualization, accessibility-audit); read on demand.

Last updated: 2026-12-10 (step 8).

## Reading order

1. `docs/03-wcag22-contrast-requirements.md`: the measurable bar and formula.
2. `docs/01-apple-hig-principles-for-a-scientific-platform.md`: sizes, colour meaning, charts, where HIG yields to claim rules.
3. `docs/02-liquid-glass-and-materials.md`: glass for controls only; data on solid ground.
4. `docs/04-heat-and-uncertainty-colour-scales.md`: heat ramps and uncertainty encodings.
5. `methods/01-palette-validation.md`, `methods/02-glass-over-map-legibility.md`.
6. `examples/wcag_contrast_palette.py` (+ output) and `examples/legend-card-spec.illustrative.md`.
7. `limitations.md`, `open-questions.md`.

## Which file answers which question

| Question | File |
|---|---|
| Does this colour pair pass WCAG? How is the ratio computed? | docs/03, examples/wcag_contrast_palette.py |
| Can I put the legend on Liquid Glass? | docs/02 (no: content layer), methods/02 |
| What minimum text and target sizes? | docs/01 |
| How should a heat ramp and uncertainty look? | docs/04 |
| What does a finished component spec contain? | examples/legend-card-spec.illustrative.md |
| What is still undecided? | open-questions.md |

## Example (Python 3, standard library)

```
python3 -I knowledge/ui-designer-apple-liquid-glass/examples/wcag_contrast_palette.py
```

Sable's own tools have no shell; ask the orchestrator to have an agent with Bash (or CI) run it, and attach the output.
