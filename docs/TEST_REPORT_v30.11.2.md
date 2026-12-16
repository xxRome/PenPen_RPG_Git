# v30.11.2 verification report

- Verified baseline ZIP CRC and 514 historical manifest entries.
- JavaScript: 116/116 passed (`node --test tests/*.test.js`).
- Python: 23/23 passed (`PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=. python -m pytest -q -p no:cacheprovider tests/test_*.py`).
- Runtime JS syntax: 45/45 passed.
- Runtime WebP decoding: 292/292 passed.
- Exact six-file runtime change scope verified. Keppel and HarbourFront CCL and all other runtime assets and code, local server and launcher unchanged.
- Panorama and thumbnail dimensions verified. Static full panorama and left/centre/right street/upper-tier overlay previews inspected. Full foreground road retained as supplied; ratio approximate, not forced.
- Native Windows and live browser gameplay testing not performed.
- Complete archive and patch overlay verified by packaging script after report creation.
