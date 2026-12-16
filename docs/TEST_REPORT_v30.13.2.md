# v30.13.2 test report

- JavaScript: 128/128 passed (node --test tests/*.test.js).
- Python: 25/25 passed (PYTHONPATH=. pytest -q tests/test_*.py).
- WebP decoding: 352/352 passed.
- Baseline manifest: 613/613 verified.
- Exactly two runtime files changed (Downtown panorama and thumbnail); all other runtime files including launcher are byte-identical.
- Release manifest and patch overlay validated during packaging.
- Native Windows and live browser gameplay not tested.
