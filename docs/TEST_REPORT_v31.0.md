# v31.0 regression report

- Baseline ZIP CRC and 619 manifest hashes verified.
- Node: 132/132 tests passed (`node --test tests/*.test.js`).
- Python: 26/26 tests passed (`PYTHONPATH=. pytest -q tests/test_*.py`).
- Syntax: 46/46 JavaScript files passed `node --check`.
- Assets: 429/429 WebP decoded. All 16 panoramas and 16 thumbnails verified at exact dimensions and solid RGB128.
- Strict scope: 12 authorized existing runtime code/registry/UI changes and 78 new runtime files (32 grey assets, 45 temporary enemy sprites, one map module); all original runtime art and the launcher unchanged. All 43 former map layouts unchanged except Downtown's outbound gate.
- New tests cover full DTL progression, 16 save IDs, all map visits/boss conditions, the safe hub's stamps and recovery, exact template geometry, reachability and supported portals/services.
- Historical tests updated for expansion-dependent scope/count/level changes.
- Not tested: live browser rendering, timed combat, native Windows.
