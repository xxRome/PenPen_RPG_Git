# PenPen RPG v36.1 verification

| Check | Result |
|---|---|
| Node test suite | 251 passed, 46 existing skips, 0 failures |
| Python unittest discovery | 31 passed |
| Runtime JavaScript syntax | 71 files checked |
| Production skill drawing | 576 sampled frames, all 16 skills across unlocked milestones |
| Punggol Coast renderer | 48 frames, all 16 skills at 1348×758, 844×390 and 390×844 |
| Original runtime artwork | 18 WebP files matched byte for byte, including three reused sprites |

The 13 tests in tests/v36.1-duo.test.js cover unlocks and MP, 200 levels of mean offensive budgets and weights, melee displacement and recoil, wave combos, boss targeting, loss of lock, Momentum and buffs, slam timing, surf activation, reversal, cleanup, falling and obstruction, ribbon handoffs, Seal consumption, Flow, resistance, live cone checks, release, glide buffering and class changes. The existing lethal-hit tests also verify the revised classes award once and finish their damage numbers.

Legacy tests were adapted for the new effect containers, timing and panel rows, asset counts and icon changes. Historical clock, budget and ST-lead assertions use the underlying native spells for the two revised heroes. Individual combo steps can fall below those historical ST thresholds. The stage factors and cast times follow the supplied designs. No additional tests were skipped.

The render harness stepped the game at 120 Hz with @napi-rs/canvas and decoded WebP artwork. Isolated samples used levels 1, 10, 20, 30, 40, 50, 60, 80, 100 and 150, left-facing below 150 and right-facing at 150. The review ZIP contains 120 isolated level-150 samples and 48 actual map frames. Map captures use the production Renderer and simulated encounter positions, with the browser HUD excluded. Representative frames were inspected visually. No claim of exact pixel equivalence.

The provided Playwright scripts could not launch because the Chromium executable was absent behind the installed launcher. Browser input, physical touch, the Windows launcher, deployment, offline caching, sustained frame rate and device memory remain unverified. Test the actual mobile hold, cancel and steering behavior before publishing. No hosted environment was modified.
