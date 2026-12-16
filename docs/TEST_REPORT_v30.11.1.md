# v30.11.1 test report

- JavaScript: 115/115 passed (`node --test tests/*.test.js`).
- Python: 23/23 passed (`PYTHONPATH=. python -m pytest -q -p no:cacheprovider tests/test_*.py`).
- All 292 runtime WebP files decoded.
- Only four runtime files changed from v30.11: Keppel panorama/thumbnail and HarbourFront CCL panorama/thumbnail (restored exactly from v30.10.1).
- All geometry, save logic, other artwork and BAT launcher identical to v30.11.
- No native Windows or live browser gameplay test performed.
