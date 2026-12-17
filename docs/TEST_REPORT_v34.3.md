# v34.3 test report

Baseline v34.2.1; approved reference package `Kujipen_MT1_Mobility_ST_Implementation(1).zip`.

## Executed checks

| Check | Result |
|---|---|
| `node --test tests/*.test.js` | 193 passed, 0 failed, 46 historical skips (239 total) |
| `PYTHONPATH=. pytest -q tests/test_*.py` | 31 passed |
| `node --check` on all dist/js JS files | 56 passed |
| New targeted skill tests | 7 passed |
| Controlled Chromium reference comparison | 34 tier/direction cases, zero page errors |
| Void Reaver sampled pose, position and timing | 828 samples, zero observed numerical difference in controlled geometry |
| Isolated skill preview configurations | 14 rendered (90 frames each) |
| Existing asset byte comparison | All unchanged |

Targeted tests cover X at 12 levels in both directions with lethal and durable targets (48 cases), C at seven levels in both directions (14 cases), V at ten levels in both directions (20 cases, each with four stages). Additional assertions: unlock and MP guards, target caps, split hits, per-line coefficients, return-to-origin, haste clamp, aerial momentum, map bounds/solids, valid recovery cancellation, second-blink expiration, boss priority, held V combo progression, combo expiry, dead target no retarget, full visual-only lethal-hit sequences, class switch cleanup and skill UI rows. Existing lethal/durable regression remains active. Seven earlier test files were updated for deliberately changed X/C/V definitions and controllers; no additional skips.

## Browser verification

Reference HTML and integrated modules were rendered independently using a controlled Chromium harness with actual game assets. X: Lv10/20/30/60/100/150/200, both directions. C: Lv10/60/100/200, both directions. V: Lv20/30/60/100/150/200, both directions, all stages painted. The 828 measured samples concern X pose/position/timing, not pixel-perfect comparison of every V or C animation. C destinations and V no-displacement checks also matched. Representative captures are in the separately delivered comparison JPG; comparison results JSON is in docs. Sprite and damage-text differences are intentional. No page errors in the controlled harness. The full live-game startup was not tested successfully because direct virtual-domain navigation was blocked by the environment; no native Windows or physical mobile tests were performed. Canvas submission timings are not a real-device frame-rate benchmark.

## Scope and limitations

Only Kujipen X/C/V gameplay is redesigned; Z recovery interoperability changed without changing its attack coefficients or choreography. Existing assets, local server, launcher, save format, hosting and unaffected skills retained. No damage-number renderer change, no balancing of supplied provisional coefficients. Real enemy geometry and wall handling replace reference test-arena geometry, actual MP consumption replaces test refill. Visual effects are not additional damage sources. Future combat tuning should benchmark complete cycles, MP sustain, boss and moving-map performance.
