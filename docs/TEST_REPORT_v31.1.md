# v31.1 test report

- JavaScript: 136/136 passed (`node --test tests/*.test.js`).
- Python: 27/27 passed (`PYTHONPATH=. pytest -q tests/test_*.py`).
- JS syntax: 46/46 checked.
- WebP decoding: 429/429 passed.
- Explicit tests cover initial shared weapon, equip/unequip, character switching, stat application once, legacy upgrade retention, shops/loot, level gate, scope and permanent backup.
- All 59 map files/assets and launcher preserved byte-for-byte (runtime scope test against v31.0). Historical test allowances extended only for authorized changed runtime files.
- Native Windows and live browser gameplay not tested.
