# v31.3 verification
- Baseline v31.2 manifest verified; original JavaScript suite 141/141 passed before changes.
- Current JavaScript suite: 101 passed, 46 explicitly skipped, 0 failed (147 total). Six new combat/regression tests. See docs/SUPERSEDED_TESTS_v31.3.md for retired historical assertions. Skipped tests are not counted as passing.
- Python suite: 29 passed, 0 failed, including permanent pre-v31.3 save backup.
- Full campaign gate simulation: all 59 visits, 44 required campaign boss clears, Lv152+, Reborn transition. Simulated kills use the actual reward/clear logic, not live player timing.
- All 59 map layout hashes and existing artwork hashes match v31.2.
- Calibration: 72 headless moving-map samples (9 classes × 8 levels, 60 simulated seconds each), balanced AP, Common weapon, no SP, ample consumables. Reference rates (regular-equivalent kills/min): 19,52,84,54,91,159,149,232 at levels 1,12,32,50,80,106,120,150. Rates interpolated for untested levels. Stationary dummy boss estimates are not actual boss fights.
- Target combat grinding sum: 218 minutes plus Downtown preparation (target 13 minutes); excludes bosses, travel, shops and safe towns. Actual play varies by build and class.
- Native Windows and interactive browser testing not performed. No hosting changes.
