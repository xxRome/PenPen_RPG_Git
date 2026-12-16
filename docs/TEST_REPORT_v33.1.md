# v33.1 verification

- JavaScript full regression: 151 passed, 0 failed, 46 historical skips unchanged (197 total).
- Python: 31 passed, 0 failed.
- Runtime JavaScript syntax: 48 files passed `node --check`.
- Four new focused tests verify exact rounded counts, original retained spawn records and elite IDs, every populated platform retaining spawns, all 59 zone records and non-spawn map data unchanged, all 55 unaffected spawn arrays unchanged, live enemy counts, compatibility with saved sparse IDs, removal of obsolete respawn timers and repeat-kill progression.
- All eleven v33 aggro regression tests pass, including overlap, same-platform pursuit, respawn and boss boundaries.
- Two historical active tests adjusted only for the authorized population changes: the v30.4 pilot check expects the reduced coast count; the v31.3 full-layout hash test checks the 55 unaffected layouts, with all four changed layouts covered against the immediate v33 baseline by the new tests. No added skips.
- No browser or Windows live gameplay testing. Grinding times are not recalibrated or measured.
- Complete archive integrity, manifest SHA-256 hashes, unchanged artwork and overlay equivalence verified during packaging.
