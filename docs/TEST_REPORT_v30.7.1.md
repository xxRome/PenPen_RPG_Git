# Verification v30.7.1

- npm test: 96 passed, 0 failed.
- python -B -m unittest discover -s tests -p test_*.py: 20 passed.
- 45 JS syntax checks passed; 292 WebP decodes passed.
- Baseline 451 SHA-256 entries verified.
- Scope tests: 29 unchanged geometry hashes, 28 unchanged panorama/thumbnail pairs, launcher unchanged, three new asset pairs, migration checks.
- Static preview only; browser and Windows not tested.
