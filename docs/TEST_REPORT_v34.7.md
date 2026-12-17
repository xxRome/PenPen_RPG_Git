# Test report — v34.7

Baseline: v34.6.1 Complete Game ZIP. Runtime changes limited to `dist/css/style.css`.

## Browser verification

Actual game HUD exercised in isolated Chromium, with actual UI modules and art, neutral background and stubbed world renderer. `tools/check_hud_v34_7.py` passed 14 distinct viewport sizes (1280×800, 1091×651, 1090×651, 1100×650, 844×390, 820×322, 780×300, 932×430, 740×360, 667×375, 568×320, 480×320, 390×844, 320×568) and return to desktop. Four long-text stress cases passed. All six skill slots remained accessible, all 14 underlying hotbar buttons retained, compact default six visible, desktop 14 visible. The Family button opened nine-character roster and selected Kujipen. Actual Controls menu reassigned both side skills and all four spare slots; five viewport checks passed with ten visible central buttons, and duplicate side assignment retained eleven central buttons. Desktop restored 14 visible buttons. No browser page errors. Long map name overlap and custom portrait overflow were identified during development and corrected before final pass.

At 844×390 (CSS px), comparison against v34.6.1 isolated HUD measurements: character height 48→39; shortcut panel 273.3×48→224×39; central hotbar 308.1×93.9→226.5×41.8 (67.3% smaller bounding area); central status + hotbar stack height 115.9→61.8. Side control dimensions unchanged. Measurements exclude shadows and are specific to default shortcut assignments.

## Regression and release checks

- Node regression suite: 204 passed, 0 failed, 46 historical skips, unchanged.
- Python regression suite: 32 passed.
- Syntax checks: 58 production JS files passed.
- Verify all release paths/hashes, overlay equivalence against baseline, explicit empty savefile directory, launcher unchanged, all game artwork unchanged, no save files included.

Limitations: isolated HUD test, not full-game browser session; physical touchscreen and native Windows testing outstanding. Smaller secondary touch targets are a deliberate space/readability tradeoff. Assigned extra shortcuts can create a second row on narrow screens. No live hosting deployment.
