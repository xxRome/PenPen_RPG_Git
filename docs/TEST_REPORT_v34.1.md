# v34.1 verification — Three-second regeneration

- JavaScript: 173 passed, 0 failed, 46 historical skips unchanged (219 total).
- Seven new targeted tests: synchronized passive/equipment ticks at 3s and 6s; fractional HP carry and frame-rate independence at 30/60/120 Hz; buff expiry and prorating; maximum-resource clamping, no full-resource banking, immediate direct recovery; active-play clock and map/revive lifecycle; multiple tick boundaries in one update; stats panel text.
- Python: 31 passed, 0 failed (`PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=. pytest -q -p no:cacheprovider tests/test_*.py`).
- Runtime JavaScript syntax: 51/51 files passed `node --check`.
- No asset changes, save schema changes or historical test modifications. The v34.0 Kujipen combo and v32.4.6 damage renderer remain unchanged. The only skill presentation change is a note for timed regeneration buffs.
- Complete ZIP and overlay verified against the v34.0 archive, including SHA-256 manifest and unchanged launcher.
- No live browser, Windows or mobile gameplay test performed for this release. Discrete recovery can change short-term resource availability, even with unchanged average recovery rates. Buff partial intervals use time-proportional accrual instead of the old whole-second payout. Transient accrued recovery is lost on reload/revive/Reborn.
