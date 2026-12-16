# PenPen RPG v32.4.5 — Independent damage stacks

Baseline: v32.4.4. Visual-only update; no save migration or hosting changes. Skill redesign remains deferred.

- Each accepted attack cast carries an ordered token through melee, scheduled skills, projectiles and damaging mobility. Reflected or standalone strikes use independent tokens. Each token holds a WeakMap keyed by enemy object, not spawn ID, so each target and respawn has an independent stack.
- A stack anchors at its first actual impact. Subsequent hits from that cast share the anchor and maintain a newest-line-at-bottom layout. A new cast cannot move, reset, merge with, or evict the earlier cast. Expiration alone does not shift surviving lines.
- The renderer paints older casts first, newer casts last; within a cast, it paints upper baselines before lower ones. Late impacts of earlier casts remain behind newer casts. Non-damage effect slots keep their relative order.
- Up to 12 visible damage lines per cast per target (actual skill definitions already cap at 12). No new per-enemy stack cap; existing global 900-effect admission guard remains for extreme effect loads. Completed visual lines expire independently; no new fade or lifetime adjustments.
- Retained: normal/critical size 27/30 world units with CSS-pixel minima, 23-unit pitch, 0.85/1.10 s lifetimes, existing pop/fade, 23 CSS px/s float speed, green EXP and cyan-teal Tuna at 18 units/minimum CSS px. No changes to attack damage, hit schedule, stats, buffs, loot, EXP, equipment, or maps.

## Implementation

Runtime changes limited to `dist/js/core/game.js`, `dist/js/combat/combat.js`, `dist/js/combat/projectiles.js`, `dist/js/combat/motion.js`, and `dist/js/render/renderer.js`. Earlier tests of the shared enemy stack were revised to exercise per-cast limits and paint order. New independent-stack tests cover multiple overlapping attacks, late hits, mixed critical/normal expiry, separate enemy objects, real scheduled skills and repeated melee attacks.

## Installation

Back up `savefile/`. Overlay the patch on v32.4.4, or extract the full archive into a new folder and transfer `savefile/`. Run `Play PenPen RPG.bat` as usual. No native Windows or live browser testing; visual overlap and performance under extreme combat density remain to be checked in-game.
