#!/usr/bin/env python3
"""WCAG 2.2 contrast ratios for a PROPOSED Observatory palette, including text over a dimmed glass layer.

Worked example for knowledge/ui-designer-apple-liquid-glass (step 8). Standard library only, no network.
Run from the repo root:  python3 -I knowledge/ui-designer-apple-liquid-glass/examples/wcag_contrast_palette.py

Formulas (W3C, Understanding SC 1.4.3, fetched 2026-12-10):
  relative luminance L = 0.2126 R + 0.7152 G + 0.0722 B, with each sRGB channel c = C8/255 linearised as
  c/12.92 if c <= 0.04045 else ((c + 0.055)/1.055) ** 2.4
  contrast ratio = (L1 + 0.05) / (L2 + 0.05), L1 the lighter. Thresholds are not rounded: 4.499 fails 4.5.
Thresholds used:
  text 4.5:1, large text 3:1 (SC 1.4.3, AA); UI components and graphical objects 3:1 (SC 1.4.11, AA, read as summary).
Glass scenario: Apple HIG Materials (fetched 2026-12-10) suggests a dark dimming layer of 35 % opacity behind clear
Liquid Glass over bright content. Here we approximate that layer by alpha-compositing black at 0.35 over each map
colour. Real Liquid Glass also blurs and adjusts luminosity, so this is a lower-bound sanity check, not a rendering.

ALL COLOURS ARE PROPOSALS for review by Wren (UX) and Quinn (QA); none is approved. The heat ramp is the same
placeholder used in knowledge/geospatial-viz-engineer/examples so the two roles test one palette.
"""


def hex_to_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def rgb_to_hex(rgb) -> str:
    return "#" + "".join(f"{max(0, min(255, round(c))):02x}" for c in rgb)


def lin(c8: float) -> float:
    c = c8 / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def luminance(h: str) -> float:
    r, g, b = hex_to_rgb(h)
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def contrast(a: str, b: str) -> float:
    la, lb = luminance(a), luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


def over(top: str, alpha: float, bottom: str) -> str:
    """Simple sRGB alpha compositing of `top` at `alpha` over `bottom` (approximation)."""
    t, b = hex_to_rgb(top), hex_to_rgb(bottom)
    return rgb_to_hex(alpha * tc + (1 - alpha) * bc for tc, bc in zip(t, b))


SURFACES = {"surface-light": "#ffffff", "surface-dark": "#111418"}
TEXT = {"text-primary-light": "#1b1f24", "text-secondary-light": "#4a5563",
        "text-primary-dark": "#f2f4f7", "text-secondary-dark": "#aab4c3"}
HEAT_SEQ = ["#fff3d6", "#fdc98a", "#f39a5a", "#d4613a", "#8f2d1f"]          # placeholder sequential (LST magnitude)
DIVERGING = ["#2f5d8a", "#8fb2d4", "#f2f2f2", "#e3a07b", "#a8432a"]         # placeholder diverging, mid = neutral
UI = {"focus-ring": "#0b5fff", "accent": "#1f6feb", "flag-hatch": "#3d3d3d", "tract-outline": "#1f1f1f"}

rows: list[tuple[str, str, str, float, float, bool]] = []


def chk(kind: str, fg_name: str, fg: str, bg_name: str, bg: str, need: float) -> None:
    r = contrast(fg, bg)
    rows.append((kind, f"{fg_name} {fg}", f"{bg_name} {bg}", r, need, r >= need))


# 1. Text on panels (SC 1.4.3, 4.5:1)
for t in ("text-primary-light", "text-secondary-light"):
    chk("text", t, TEXT[t], "surface-light", SURFACES["surface-light"], 4.5)
for t in ("text-primary-dark", "text-secondary-dark"):
    chk("text", t, TEXT[t], "surface-dark", SURFACES["surface-dark"], 4.5)

# 2. UI components and focus indicators (SC 1.4.11, 3:1)
for u in ("focus-ring", "accent", "tract-outline", "flag-hatch"):
    chk("non-text", u, UI[u], "surface-light", SURFACES["surface-light"], 3.0)
chk("non-text", "focus-ring", UI["focus-ring"], "surface-dark", SURFACES["surface-dark"], 3.0)

# 3. Legend swatches against the legend panel (advisory: 3:1 makes the swatch edge visible; a border can substitute)
for i, c in enumerate(HEAT_SEQ, 1):
    chk("swatch(adv)", f"heat-{i}", c, "surface-light", SURFACES["surface-light"], 3.0)

# 4. Text placed directly on each map class (labels on fills): dark or light text, whichever is better
for i, c in enumerate(HEAT_SEQ, 1):
    best = max((TEXT["text-primary-light"], "dark text"), (TEXT["text-primary-dark"], "light text"),
               key=lambda t: contrast(t[0], c))
    chk("text-on-map", best[1], best[0], f"heat-{i}", c, 4.5)

# 5. White text on clear glass over each map class with a 35 % black dimming layer (HIG suggestion, approximated)
for i, c in enumerate(HEAT_SEQ, 1):
    dimmed = over("#000000", 0.35, c)
    chk("glass-35%", "white text", "#ffffff", f"heat-{i}+dim", dimmed, 4.5)

print(f"{'kind':12} {'foreground':28} {'background':26} {'ratio':>7} {'need':>5}  result")
for kind, fg, bg, r, need, ok in rows:
    print(f"{kind:12} {fg:28} {bg:26} {r:7.2f} {need:5.1f}  {'PASS' if ok else 'FAIL'}")

# 6. Ordering checks for scales
seq_l = [luminance(c) for c in HEAT_SEQ]
mono = all(a > b for a, b in zip(seq_l, seq_l[1:]))
adj = [contrast(a, b) for a, b in zip(HEAT_SEQ, HEAT_SEQ[1:])]
print("\nsequential heat ramp relative luminance:", ", ".join(f"{v:.3f}" for v in seq_l))
print(f"monotonic (light -> dark): {'PASS' if mono else 'FAIL'}")
print("adjacent-step contrast ratios:", ", ".join(f"{v:.2f}" for v in adj),
      f"(min {min(adj):.2f}; no WCAG threshold applies between fills, smaller steps are harder to tell apart)")
div_l = [luminance(c) for c in DIVERGING]
mid = len(DIVERGING) // 2
sym = all(div_l[i] < div_l[mid] for i in range(len(DIVERGING)) if i != mid)
print("diverging relative luminance:", ", ".join(f"{v:.3f}" for v in div_l))
print(f"diverging midpoint is the lightest class: {'PASS' if sym else 'FAIL'}")

fails = [r for r in rows if not r[5]]
print(f"\n{len(rows) - len(fails)}/{len(rows)} contrast checks pass.")
for kind, fg, bg, r, need, _ in fails:
    print(f"  FAIL {kind}: {fg} on {bg} = {r:.2f} < {need}")
print("Not checked: colour-vision-deficiency simulation; real Liquid Glass blur/luminosity; Increase Contrast and")
print("dark-mode variants of every token; rendering on device in sunlight.")
