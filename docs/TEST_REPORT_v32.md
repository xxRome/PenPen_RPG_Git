# v32.0 verification

Baseline: v31.3.0; all 726 manifest hashes verified before editing. Fixture source code also verified against baseline manifest.

- Node tests: 105 passed, 46 historical skips inherited from v31.3, 0 failed (151 total). Four new tests cover 495 skill configurations across 9 classes, 11 levels and 5 attack categories; individual stack spacing across three viewport scales; critical damage and lifetime; actual scheduled hits and effect tails across 36 casts.
- Python: 29 passed. JavaScript syntax: 46/46. WebP decode: 432/432.
- Chromium live render attempt was blocked by environment policy (ERR_BLOCKED_BY_ADMINISTRATOR); no interactive visual verification. Native Windows untested.
- No save schema change. No changes to enemy HP, XP, map data, equipment, artwork, hosting or launcher. Nominal damage, range, target counts, cooldowns, SP scaling and first-to-last-hit intervals preserved. Fewer independent crit rolls and per-hit rounding may alter realized damage or overkill slightly.
- Stacks show up to 12 individual lines per enemy; oldest replaced on further hits, existing 900-effect creation safeguard retained. No summed/grouped numbers. Fixed baseline pitch 145/12 CSS px; normal/crit size 11/13 CSS px before bounce. Existing compact number formatter retained.
- Non-Ultimate tail 0.14s after scheduled final hit, Ultimate tail >=0.68s (Pen Ah minimum 2.1s total). Buff cast decoration 0.48s, mobility 0.44s; sustained buff mechanics unchanged. Shorter sparks, rings, projectile trails, hit flashes; Scoopen wave front fades independently after initial pulse. Existing visual assets retained.
