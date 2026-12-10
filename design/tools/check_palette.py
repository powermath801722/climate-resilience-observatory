#!/usr/bin/env python3
"""Palette checker for design/visualization-standards.md and design/visual-direction.md (revision C).

Standard library only, no network. Run (needs a shell; Sable has none):
    python3 -I design/tools/check_palette.py
Formulas: WCAG 2.2 SC 1.4.3 relative luminance and contrast ratio (thresholds not rounded).

Reporting rules (Round C, Quinn S-1):
  * Every row prints exactly one verdict: PASS, PASS-FRAMED, FAIL, WAIVED, PARKED or INFO.
  * FAIL rows are counted in the summary and set exit status 1. Nothing is hidden from the count.
  * WAIVED rows carry their reason on the same line and are counted and listed separately. A waiver is a
    design proposal; it only stands once qa-accessibility-engineer accepts it.
  * PASS-FRAMED: the raw fill-versus-surface ratio is under 3:1, so the object edge is carried by a frame
    (ink-outline) that itself passes 3:1. This is the "swatch frame" rule.
  * INFO rows have no threshold (for example adjacent-step ratios); they are listed but never counted as passes.
It does NOT simulate colour-vision deficiency, increased-contrast mode, sunlight or real devices.
Every colour is a PROPOSAL until this has been run and reviewed.
"""
import sys


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lin(c8):
    c = c8 / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def lum(h):
    r, g, b = rgb(h)
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def cr(a, b):
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


# ---------------------------------------------------------------- tokens (must match visual-direction.md 5)
TOK = {
    "light": {"text-primary": "#1b1f24", "text-secondary": "#4a5563", "accent": "#1a5fd0",
              "focus-ring": "#0b5fff", "border-strong": "#6b7686", "ink-outline": "#1f1f1f",
              "casing": "#ffffff"},
    "dark": {"text-primary": "#f2f4f7", "text-secondary": "#aab4c3", "accent": "#6ea8ff",
             "focus-ring": "#8ab4ff", "border-strong": "#8a95a5", "ink-outline": "#d0d6df",
             "casing": "#111418"},
}
# Map selection ring and casing (R-1): identical in both themes because the fills are identical in both themes.
SEL_RING, SEL_CASING = "#1f1f1f", "#ffffff"
SURF = {  # "chip" is the chip/caveat surface in light and surface-raised in dark
    "light": {"surface": "#ffffff", "canvas": "#f5f6f8", "chip": "#eef1f5"},
    "dark": {"surface": "#111418", "canvas": "#0b0e11", "chip": "#1a1f26"},
}
BUTTON_LABEL = {"light": "#ffffff", "dark": "#0b0e11"}  # label on the filled accent button

RAMPS = {  # light -> dark; identical in both themes
    "ember": ["#fff3d6", "#fdc98a", "#f39a5a", "#d4613a", "#8f2d1f"],
    "plum": ["#f3effa", "#cfc3ea", "#a692d6", "#7658b8", "#3f2a7a"],
    "teal": ["#eef7f6", "#b9e0dc", "#78c0ba", "#2f8f8c", "#0f5456"],
}
NODATA_FILL = "#a7adb5"      # neutral grey: "no value shown" (no data and suppressed). Not part of any ramp.
INK_DARK, INK_LIGHT = "#1f1f1f", "#ffffff"   # pattern and boundary inks; chosen per class
LABEL_TEXT_DARK, LABEL_TEXT_LIGHT = "#1b1f24", "#f2f4f7"
CATEGORICAL = ["#009E73", "#0072B2", "#D55E00", "#CC79A7", "#000000"]  # max 5 (revision D, S-8 waiver withdrawn)
CATEGORICAL_REMOVED = ["#E69F00", "#56B4E9", "#F0E442"]  # failed 3:1 on white; no waiver
DARK_CATEGORICAL_SUBSTITUTE = {"#000000": "#f2f4f7"}  # black cannot show on a dark surface
PARKED_DIVERGING = {"div-blue-orange (removed from v1, S-17)": ["#2f5d8a", "#8fb2d4", "#f2f2f2", "#e3a07b", "#a8432a"]}

# Components that put text on a surface. Rule R-NTF: no text on a class fill, ever. A component whose background
# starts with "class:" is a FAIL. Table cells are never tinted with a class fill. Juno mirrors this list as a
# layer-config test (map text layers must use a label chip sprite).
COMPONENTS = {
    "value card": ("text-primary", "surface"),
    "legend row text": ("text-primary", "surface"),
    "legend source line": ("text-secondary", "surface"),
    "five-label strip": ("text-primary", "surface"),
    "caveat strip": ("text-primary", "chip"),
    "caveat strip link": ("accent", "chip"),
    "alert strip": ("text-primary", "surface"),
    "data-type chip": ("text-primary", "chip"),
    "measured/modelled tag": ("text-primary", "surface"),
    "method-warning chip": ("text-primary", "surface"),
    "map label chip": ("text-primary", "surface"),
    "map flag icon plate (icon)": ("text-primary", "surface"),
    "table cell (never tinted)": ("text-primary", "surface"),
    "table cell secondary": ("text-secondary", "surface"),
    "tooltip": ("text-primary", "surface"),
    "map control plate (icon, opaque)": ("text-primary", "surface"),
    "tab bar (opaque)": ("text-primary", "surface"),
    "tab bar secondary label": ("text-secondary", "surface"),
    "notice (offline)": ("text-primary", "chip"),
    "segmented control, selected": ("text-primary", "surface"),
    "segmented control, unselected": ("text-primary", "chip"),
    "text on class fill (FORBIDDEN, must stay absent)": None,
}

COUNTS = {"PASS": 0, "PASS-FRAMED": 0, "FAIL": 0, "WAIVED": 0, "PARKED": 0, "INFO": 0}
FAILS, WAIVERS = [], []


def emit(section, name, verdict, detail, note=""):
    COUNTS[verdict] += 1
    if verdict == "FAIL":
        FAILS.append(f"{section}: {name} ({detail})")
    if verdict == "WAIVED":
        WAIVERS.append(f"{section}: {name} ({detail}) reason: {note}")
    print(f"{verdict:11} {section:9} {name:52} {detail}{'  | ' + note if note else ''}")


def check(section, name, fg, bg, need, waiver=None):
    r = cr(fg, bg)
    detail = f"{fg} on {bg} {r:6.2f} need {need}"
    if r >= need:
        emit(section, name, "PASS", detail)
    elif waiver:
        emit(section, name, "WAIVED", detail, waiver)
    else:
        emit(section, name, "FAIL", detail)


def framed(section, name, fill, theme):
    """Fill versus the theme surface: raw 3:1, else the ink-outline frame must pass 3:1."""
    s = SURF[theme]["surface"]
    raw = cr(fill, s)
    fr = cr(TOK[theme]["ink-outline"], s)
    detail = f"{fill} on {s} raw {raw:5.2f}, frame {fr:5.2f}"
    if raw >= 3.0:
        emit(section, name, "PASS", detail)
    elif fr >= 3.0:
        emit(section, name, "PASS-FRAMED", detail, "edge carried by the frame, raw fill below 3:1")
    else:
        emit(section, name, "FAIL", detail)


def class_fills():
    for rn, ramp in RAMPS.items():
        for i, c in enumerate(ramp, 1):
            yield f"{rn} class {i}", c, rn
    yield "no-data/suppressed grey", NODATA_FILL, "grey"


def ink_for(fill):
    """Per-class pattern/boundary ink: the one with the higher ratio (crossover at luminance about 0.209)."""
    return INK_DARK if cr(INK_DARK, fill) >= cr(INK_LIGHT, fill) else INK_LIGHT


# ================================================================ A. text on surfaces (1.4.3)
print("== A. Text and links on every surface, both themes (need 4.5)")
for theme in ("light", "dark"):
    for fgname in ("text-primary", "text-secondary", "accent"):
        for sname, sval in SURF[theme].items():
            check("A-text", f"{fgname} on {sname} {theme}", TOK[theme][fgname], sval, 4.5)
    check("A-text", f"button label on accent {theme}", BUTTON_LABEL[theme], TOK[theme]["accent"], 4.5)

# ================================================================ B. non-text on surfaces (1.4.11, 2.4.13 proposal)
print("\n== B. Focus ring, borders and swatch frame on every surface (need 3)")
for theme in ("light", "dark"):
    for tk in ("focus-ring", "border-strong", "ink-outline"):
        for sname, sval in SURF[theme].items():
            check("B-nontext", f"{tk} on {sname} {theme}", TOK[theme][tk], sval, 3.0)

# ================================================================ C. components: text never on a class fill (S-2)
print("\n== C. Component text/background manifest (rule R-NTF: no text on class fills)")
for comp, spec in COMPONENTS.items():
    if spec is None:
        emit("C-ntf", comp, "INFO", "no component may be added here; a background starting with 'class:' is a FAIL")
        continue
    fgname, bgname = spec
    if str(bgname).startswith("class:"):
        emit("C-ntf", comp, "FAIL", f"{fgname} on {bgname}", "text on a class fill")
        continue
    for theme in ("light", "dark"):
        check("C-ntf", f"{comp} {theme}", TOK[theme][fgname], SURF[theme][bgname], 4.5 if fgname != "ink" else 3.0)

# ================================================================ D. text placed directly on class fills (waived by rule)
print("\n== D. Text directly on class fills: avoided by rule R-NTF, so below-4.5 rows are WAIVED with the rule as reason")
for name, c, fam in class_fills():
    best = max(cr(LABEL_TEXT_DARK, c), cr(LABEL_TEXT_LIGHT, c))
    detail = f"{c} best text {best:5.2f} (dark {cr(LABEL_TEXT_DARK, c):.2f}, light {cr(LABEL_TEXT_LIGHT, c):.2f}) need 4.5"
    if best >= 4.5:
        emit("D-fill", name, "PASS", detail)
    else:
        emit("D-fill", name, "WAIVED", detail,
             "R-NTF: no text on class fills; label chip only (enforced by section C and Juno's layer-config test)")

# ================================================================ E. ramps
print("\n== E. Ramps: luminance order, swatch frames")
for rn, ramp in RAMPS.items():
    ls = [lum(c) for c in ramp]
    mono = all(a > b for a, b in zip(ls, ls[1:]))
    emit("E-ramp", f"{rn} monotonic lightness", "PASS" if mono else "FAIL", f"L={[round(v, 3) for v in ls]}")
    adj = [cr(a, b) for a, b in zip(ramp, ramp[1:])]
    emit("E-ramp", f"{rn} adjacent-step ratios", "INFO", f"{[round(v, 2) for v in adj]}",
         "no WCAG threshold between fills; the map is a pattern view, legend text and table carry values")
    for theme in ("light", "dark"):
        for i, c in enumerate(ramp, 1):
            framed("E-swatch", f"{rn} class {i} swatch {theme}", c, theme)
for theme in ("light", "dark"):
    framed("E-swatch", f"no-data grey swatch {theme}", NODATA_FILL, theme)

# ================================================================ F. no data must not look like the lowest class (S-12)
print("\n== F. No-data grey is not near-white and differs from every lowest class (design threshold 1.8, not a WCAG value)")
for rn, ramp in RAMPS.items():
    r = cr(NODATA_FILL, ramp[0])
    emit("F-nodata", f"no-data grey vs {rn} class 1", "PASS" if r >= 1.8 else "FAIL",
         f"{NODATA_FILL} vs {ramp[0]} {r:5.2f} need 1.8")
for theme in ("light", "dark"):
    s = SURF[theme]["surface"]
    r = cr(NODATA_FILL, s)
    emit("F-nodata", f"no-data grey vs {theme} surface (must not equal the page)", "PASS" if r >= 1.8 else "FAIL",
         f"{r:5.2f} need 1.8")
for rn, ramp in RAMPS.items():
    for i, c in enumerate(ramp, 1):
        if abs(lum(c) - lum(NODATA_FILL)) < 0.05:
            emit("F-nodata", f"greyscale collision grey vs {rn} class {i}", "INFO",
                 f"L {lum(c):.3f} vs {lum(NODATA_FILL):.3f}",
                 "same lightness; hue, pattern and legend text separate them; CVD simulation still to run")

# ================================================================ G. pattern ink on each class (S-4)
print("\n== G. Pattern ink against the fill it sits on (per-class ink; need 3)")
for name, c, fam in class_fills():
    ink = ink_for(c)
    use = "dots (caution)" if fam != "grey" else "hatch (suppressed)"
    check("G-pattern", f"{name}: {use} ink {'dark' if ink == INK_DARK else 'light'}", ink, c, 3.0)

# ================================================================ H. tract boundary ink (S-6)
print("\n== H. Tract boundary: two strokes (dark 1 px and white 1 px); at least one must reach 3:1 on every fill")
for name, c, fam in class_fills():
    best = max(cr(INK_DARK, c), cr(INK_LIGHT, c))
    emit("H-bound", name, "PASS" if best >= 3.0 else "FAIL",
         f"{c} dark {cr(INK_DARK, c):.2f}, white {cr(INK_LIGHT, c):.2f}, best {best:.2f} need 3.0")

# ================================================================ I. selection ring (S-5)
print("\n== I. Selection: 2 px casing, 3 px ring, 2 px casing. Pass: ring vs casing >= 3, and on every fill ring or casing >= 3")
check("I-ring", "ring vs casing (both themes)", SEL_RING, SEL_CASING, 3.0)
for name, c, fam in class_fills():
    r_ring = cr(SEL_RING, c)
    r_case = cr(SEL_CASING, c)
    best = max(r_ring, r_case)
    emit("I-ring", f"{name}: ring or casing vs fill", "PASS" if best >= 3.0 else "FAIL",
         f"ring {r_ring:5.2f}, casing {r_case:5.2f}, best {best:5.2f} need 3.0")

# ================================================================ J. categorical (S-8)
print("\n== J. Categorical set (source unverified: evidence-librarian to verify before adoption)")
for theme in ("light", "dark"):
    s = SURF[theme]["surface"]
    for c in CATEGORICAL:
        use = DARK_CATEGORICAL_SUBSTITUTE.get(c, c) if theme == "dark" else c
        r = cr(use, s)
        detail = f"{use} on {s} {r:5.2f} need 3.0"
        if r >= 3.0:
            emit("J-categ", f"{c} {theme} marks and lines", "PASS", detail)
        else:
            fr = cr(TOK[theme]["ink-outline"], s)
            emit("J-categ", f"{c} {theme} marks and lines", "FAIL", detail + f", frame {fr:.2f}",
                 "no waiver: remove the colour from the allowed set")
for c in CATEGORICAL_REMOVED:
    emit("J-categ", f"{c} removed from the allowed set", "PARKED",
         f"{c} on #ffffff {cr(c, SURF['light']['surface']):5.2f}", "below 3:1 on white; S-8 waiver rejected")

# ================================================================ K. evidence-grade bar (S-16)
print("\n== K. Evidence-grade bar: filled and outlined-empty segments on the chip surface (need 3)")
for theme in ("light", "dark"):
    check("K-grade", f"filled segment (text-primary) on chip {theme}", TOK[theme]["text-primary"], SURF[theme]["chip"], 3.0)
    check("K-grade", f"empty segment outline (border-strong) on chip {theme}", TOK[theme]["border-strong"],
          SURF[theme]["chip"], 3.0)

# ================================================================ L. parked
print("\n== L. Parked, not in v1")
for n, ramp in PARKED_DIVERGING.items():
    emit("L-parked", n, "PARKED", f"{ramp}", "orange arm duplicated the ember family; no diverging scale ships in v1")

# ================================================================ summary
print("\n== SUMMARY")
print("verdict counts: " + ", ".join(f"{k}={v}" for k, v in COUNTS.items()))
print(f"{COUNTS['FAIL']} FAIL")
for f in FAILS:
    print("  FAIL   " + f)
print(f"{COUNTS['WAIVED']} WAIVED (each stands only once qa-accessibility-engineer accepts it)")
for w in WAIVERS:
    print("  WAIVED " + w)
print("Not checked here: colour-vision-deficiency simulation; increased-contrast and forced-colors modes; "
      "sunlight rendering; real devices; MapLibre rendering of patterns, boundaries and the ring (Juno, with screenshots).")
sys.exit(1 if COUNTS["FAIL"] else 0)
