# PenPen RPG v36.0 — Test report

## Executed checks

| Check | Result |
|---|---|
| `node --test tests/*.test.js` | 238 passed, 46 historical skips, zero failures |
| `PYTHONPATH=. pytest -q tests/test_*.py` | 32 passed |
| `node --check` on runtime JS | 67/67 passed |
| New `tests/v36.0-pengy.test.js` | 12/12 passed (included in 238) |
| Original supplied `tests/test_preview.py` | 136/136 skill checks, 13/13 mechanic checks; zero errors or HTTP(S) requests; no 390px width overflow |
| `tools/check_pengy_v36.py` | 162 native render cases, zero page errors, 12 native viewport captures, 8 approved preview samples |
| Original asset comparison | 455 of 463 pre-existing assets byte-identical; eight authorized Pengy ability icons replaced; one original WebP added |
| Original Pengy body and Ultimate backdrop | Exact supplied SHA-256 hashes matched |

Production unit coverage: full native 200-level reference budgets and line weights, v9 power/recovery, unlocks, both directions, tier boundaries, exact hit timings including ST, caps, Z combo stage count/expiry, recipe cap and generation, A/S and mark expiry, boss priority and single multiplier, cast snapshot, no-target/removed/dead target behavior and native overkill lines, slide ground/air, ledge and obstruction/boundary behavior, held repeat and lock, SP/gear speed, low MP, class/map/death/save resets. Existing tests were updated only for retired Pengy assertions and explicitly authorized icon changes. No new skips.

Browser harness: original module bodies with test-only import/asset wrappers, no hosted browser navigation (blocked by environment); render at levels 1/10/20/30/60/80/100/150/200 with both directions, all unlocked skills and each Z stage. Capture six ST timeline phases at Lv150, eight approved reference samples, and ST/MT2/Ultimate/Slide on real map geometry at 390×844, 844×390 and 1280×720. Results JSON and screenshot samples supplied separately. Frames reviewed include mobile ST and landscape Ultimate; not every frame was manually inspected. `PENGY_REGENERATE_ICONS=1` is optional for deliberate icon regeneration and not needed for routine browser checks.

Limitations: this is deterministic simulated stepping with actual renderer and resident assets, not a real-time benchmark or full live hosted game session. No physical phone touch/native Windows testing, first-use cache latency or sustained FPS profiling. Large art can be cropped at viewport edges. Ultimate cosmetic rain uses a common captured floor rather than per-pastry platform tracing. No claim of exact pixel-by-pixel equivalence. Live gear-build damage balance not playtested. See handover for all adaptations.
