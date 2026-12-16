# PenPen RPG v32.4.4 — Compact larger damage numbers

Baseline: v32.4.3.

- Normal damage font: 24 → 27 world units; minimum 27 CSS px.
- Critical damage font: 27 → 30 world units; minimum 30 CSS px.
- Uniform baseline pitch: 36 → 23 world units; minimum 23 CSS px. Selected using the bundled Nunito digit height (~0.725 em), plus outline; small overlaps are expected, particularly during the existing critical-hit pop. Exact overlap depends on glyphs and animation phase.
- Damage labels paint in ascending rendered baseline Y (top to bottom), including across stacks, so lower labels draw over higher ones. Existing non-damage effect slots and their relative order are retained. No mutation of simulation order.
- EXP/Tuna font, colors, layout, gains and timing unchanged (18-unit font, 18 CSS px minimum).
- Preserve the 12-line limit, damage colors, animation, lifetimes, name-relative scaling and all gameplay mechanics.
- No save migration or hosting changes.

## Installation

Back up savefile/ and overlay the patch on v32.4.3, or extract the complete archive and transfer savefile/. Run Play PenPen RPG.bat as usual.

## Limitations

No live browser or native Windows gameplay validation. Edge overlap was estimated using font metrics and verified with renderer tests; exact visual appearance should be checked in game. Long stacks may still extend above the viewport.
