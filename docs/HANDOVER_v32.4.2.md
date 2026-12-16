# PenPen RPG v32.4.2 — Combat text readability

Baseline: v32.4.1. No skill redesign, balance, map, equipment, save-schema or hosting changes.

## Rendering

The player name remains 20 world units. Normal damage uses the same base size, critical damage 23 units (+15%), EXP/Tuna rewards 18 units (90%). Combat text uses a shared world-space size multiplier `max(1, 1/max(0.01, cssScale))` for minimum 20/23/18 CSS px. At scales above 1 the labels grow with the player name; on smaller viewports the readability floor may make them larger than the name. The existing short impact pop remains (+10% normal, +20% critical initially). Uniform stack pitch is 32 world units with a 32 CSS px minimum, accommodating the critical pop. The previous reward cap of 13 CSS px is removed. Reward colours remain EXP #63D986 and Tuna #58DDEB, on a single centered line. Lifetimes, movement, damage amounts and reward amounts unchanged. No save migration. Windows launcher retained.

## Installation

Back up the existing savefile folder. Overlay the patch onto v32.4.1, or extract the complete archive and copy your savefile folder. Run `Play PenPen RPG.bat` as usual.

## Limitations

Automated verification passed. Actual gameplay readability and tall-stack clipping still require live visual testing; Chromium smoke launch timed out in the build environment. Native Windows execution not tested.
