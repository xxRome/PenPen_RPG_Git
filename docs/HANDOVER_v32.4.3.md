# PenPen RPG v32.4.3 — Larger damage numbers

Baseline: v32.4.2.

- Normal damage: 20 → 24 world units, minimum 24 CSS px.
- Critical damage: 23 → 27 world units, minimum 27 CSS px.
- Uniform damage stack pitch: 32 → 36 world units, minimum 36 CSS px, to accommodate the existing critical-hit pop and outline.
- Name-relative viewport scaling, 12-line limit, colours, pop animation and lifetimes remain unchanged.
- EXP and Tuna labels remain 18 units (minimum 18 CSS px), with unchanged colours, placement, timing and gain amounts.
- No gameplay, equipment, skill, map, save schema or hosting changes.

## Installation

Back up your savefile folder. Overlay the patch onto v32.4.2 or extract the complete archive and transfer your savefile folder. Run `Play PenPen RPG.bat` as usual.

## Limitations

Automated tests passed. No live browser or native Windows gameplay test was performed; the larger stacks may extend beyond the viewport top, especially on high platforms.
