# v31.2 regression report

- JS: 141/141 passed (`node --test tests/*.test.js`).
- Python: 28/28 passed (`PYTHONPATH=. pytest -q tests/test_*.py`).
- Syntax: 46/46 JavaScript files passed.
- WebP decoding: 432/432 passed.
- New tests cover exact Potential weights by tier, four-to-seven slot migration and reload, all three accessory purchases/drops/equip/enhancement/reroll/sell actions, equipped stat totals, CDR cap, UI asset references, exact runtime scope and permanent disk save backup.
- Historical tests retain original checks with narrowly scoped additions for new equipment slots and icons.
- No native Windows or interactive browser testing; combat balancing has not been measured.
