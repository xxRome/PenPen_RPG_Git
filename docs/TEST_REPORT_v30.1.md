# v30.1 verification report

Environment: Linux, Node v22.16.0, Python 3.13.5. Actual commands executed:
- `npm test`: 66 passed, 0 failed, 0 skipped.
- `python -m unittest discover -s tests -p 'test_*.py'`: 15 passed, 0 failed.
- All 45 runtime JS modules checked with `node --check`; `local_server.py` compiled with `py_compile`.
- Original v30.0 and v29.1 ZIP CRC checks passed. All 237 original v30.0 asset files and BAT launcher byte-identical. All 265 runtime WebPs decoded with Pillow. 24 restored artwork files match v29.1 under original paths; two additional reused copies match their source sprite bytes. Four new sprites decoded and contact sheet visually inspected.

Seven release-dependent assertions initially failed because they referenced the old map count, terminal level, pending IDs or asset inventory. Updated those release-dependent assertions while retaining the original gameplay assertions. Existing tests now cover the complete eleven-map campaign, all maps and 72 skills with a mock canvas, imports, loader/cache and save API. Added three JS tests for the cleared Sector 1 upgrade fixture, precise roster/regular patrol rules, and pre-v30 legacy archive handling; added one Python test for disk writes to all six reactivated IDs. Deterministic Round 1 route: 254 nonboss kills + 11 boss kills reach Lv72 with zero excess XP; validates exact first-clear rewards, gates, reload after each map, repeat rewards and Reborn. All 25 active map IDs and pending/retired IDs checked. No new game schema or launcher changes.

Limitations: instant-kill progression fixtures are arithmetic/logic tests, not gameplay duration or survival tests. No live browser or Windows BAT test performed for this release. Existing artwork is illustrative, and revised Buona Vista/Holland Village landmark artwork remains incomplete. Generated concept boards not packaged as live backgrounds. New sprite transparency was visually inspected, not guaranteed flawless at all zoom levels. No personal save accessed.
