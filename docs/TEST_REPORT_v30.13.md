# v30.13.0-preview.1 verification

- Baseline v30.12.1: ZIP CRC and 569 manifest hashes verified before edits.
- `node --test tests/*.test.js`: 127 passed, 0 failed.
- `PYTHONPATH=. pytest -q tests/test_*.py`: 25 passed, 0 failed.
- JS syntax checks: 45 passed.
- Runtime WebP decode: 352 passed.
- Full simulated minimum XP progression from HarbourFront CCL through Downtown to level 108: passed (715 distinct regular defeats; boss first-clear XP schedule unchanged).
- New strict runtime scope check: exactly three prior runtime files changed and thirty asset additions; no prior runtime asset changed. All 37 previous layouts unchanged; Bras Basah gains only the outbound connection.
- Reborn: missing any individual map visit, any one CCL boss first clear, or the level threshold blocks Reborn; successful replay retains progression and resets visits.
- Legacy reactivated IDs archive correctly; disk save roundtrips all six new IDs.
- Native Windows, live browser and timed combat balancing not performed.
- Visual QA: evening ambience achieved but all six art compositions remain provisional, overshoot 35% landmark band, and Downtown uses a panel-derived temporary image with visible joins. No claim of full architectural or visual compliance.
