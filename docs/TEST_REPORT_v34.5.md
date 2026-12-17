# Test report — v34.5

Baseline: v34.4 complete ZIP. Tests executed against the extracted, modified v34.5 source.

- `node --test tests/*.test.js`: 202 passed, 0 failed, 46 historical skips (248 tests). Five new tests cover exact XP thresholds/fraction migration, kill quotas and existing spawn counts, flat/capped HP restoration, JSON round trips and malformed saves.
- `PYTHONPATH=. pytest -q tests/test_*.py`: 32 passed, including one new test for persistent pre-migration and pre-import disk backups.
- `node --check` across all 58 production JavaScript modules: passed.
- Independent comparison against v34.4: all 59 map layouts match exactly; all mob/first-clear/stamp rewards, mob/boss HP, populations and spawn quotas unchanged. Only four intended boss target quotas differ.
- Five historical test files updated to reflect requested threshold, stamp XP surplus, food label, kill-quota hash normalization and launcher URL changes. No new skips.
- Isolated Chromium test using the production HTML/CSS, actual app menu and imported JavaScript modules, with storage shim and stubbed view/map cache: all six navigation buttons worked, desktop and 390×844 mobile captures produced, no horizontal modal overflow, JSON download parsed, cancelled/invalid imports rejected, valid import restored the edited test wallet and persisted backup, actual Save & Quit handler closed the script-created tab; parent launcher remained open. Zero page errors. This is not full live gameplay or actual browser-storage integration testing; the storage shim and renderer stubs are test-only.
- Real localhost full-game browser startup attempted: blocked by Chromium environment policy (`net::ERR_BLOCKED_BY_ADMINISTRATOR`). Real Python loopback server tests passed. Native Windows, real mobile devices and unrestricted full-game startup are not verified.
- All prior assets preserved byte-for-byte. Existing BAT preserved. No skill balance, rendering or hosting changes.

Packaging: verify full ZIP CRC, overlay equivalence with v34.4, and manifest of every other file. Browser captures provided separately. No actual savefile included.
