# v33.2 verification

- Full JavaScript regression: 158 passed, 0 failed, 46 historical skips unchanged (204 total).
- Python: 31 passed, 0 failed.
- Runtime JavaScript syntax: 48/48 files pass `node --check`.
- Seven new tests cover initial pauses and speed variation, independent deterministic RNG, roaming outside old patrol limits, idle periods and acceleration, all 4,607 non-boss spawn territories across 59 maps (200 movement steps each), immediate aggro during pauses, fresh respawns and immutable templates, safe displacement, boss arena boundaries and immobilization.
- Historical v33 aggro regression updated only for the authorized roaming behaviour (initial pause and expanded unprovoked movement bounds). All eleven v33 aggro tests and all four v33.1 density tests pass.
- Existing map layout and artwork regression checks pass. No combat formulas or save schema changed.
- No live browser/Windows testing. Actual feel and grinding time remain unmeasured.
- Complete archive integrity, manifest SHA-256 verification and patch overlay byte equivalence checked during packaging.
