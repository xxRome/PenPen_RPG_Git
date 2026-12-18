# PenPen Quest — Buy Quantity for Food & Drinks (based on v36.4)

Drop these files over your local repo folder, keeping the folder structure, then commit/push as usual.

## What changed
- `dist/js/core/game.js` — `buy(item, qty = 1)` now supports a quantity: charges qty × price, adds qty to stock. Invalid qty (<1, fractional, NaN) or insufficient Tuna buys nothing — no partial purchases. Default qty 1 keeps existing callers working.
- `dist/js/core/app.js` — Tapping/clicking a price at the Hawker stall (food) or Drinks stall no longer buys one immediately. It opens a "Buy · <item>" popup: player types a quantity (number field, focused + selected), sees the live total and how many they can afford, then presses "Confirm buy" (or Enter). Confirm returns to the shop with a "Bought N × <item>" toast. Cancel / Back to shop makes no purchase. If they can't afford even one, the popup just says so with a Back button.
- `dist/js/ui/panels.js` — Shop tip updated: "Tap a price, choose a quantity, then confirm to buy."
- `dist/css/style.css` — Styling for the quantity popup (input + live total).
- `tests/v36.5-buy-quantity.test.js` — 6 new tests: food qty, drinks qty, default single buy, invalid/unaffordable qty buys nothing, vendor + level locks, and the UI flow wiring.

Gear shops (Decathlon/Uniqlo) are untouched — this is food/drinks only, as requested.

## Test results
- New tests: 6/6 pass.
- Full suite: 319 tests, 272 pass, 1 fail, 46 skipped.
- Clean v36.4 baseline: 313 tests, 266 pass, 1 fail, 46 skipped.
- The 1 failure is the same pre-existing stale scope test in both runs ("55 unaffected v31.2 layouts and all artwork unchanged" — Play PenPen RPG.bat hash), unrelated to this change. No regressions.
