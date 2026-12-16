# v32.4.6 verification

- JavaScript: 136 passed, 0 failed, 46 historical skips unchanged. Three new animation tests; three existing test files revised for intentional lifetime and font changes.
- Python: 31 passed, 0 failed.
- Runtime JavaScript syntax: 47 files passed `node --check`.
- Actual damage label renderer checked for constant 27/30 nominal font size and immediate rise at multiple viewport scales, with 0.8 s lifetime and linear fade after 0.32 s.
- Five 12-line casts at 0.18 s intervals retain 60 independent labels, correct per-cast paint order and exact damage. Delayed hits retain individual lifetime and shared cast pitch. Existing all-class stack tests pass.
- Reward tests pass unchanged. Reward rendering and reward gain creation remain identical to v32.4.5.
- Chromium headless startup timed out. No live browser screenshot or native Windows gameplay test. Exact visual overlap and font fallback need in-game checking.
- Full ZIP integrity, manifest and patch overlay verified during packaging.
