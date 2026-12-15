# v29.1 verification

- Node v22.16.0: 57/57 passed, including 53 existing tests (one previous Potential value assertion updated from 12% to 18%) and four new tests covering exact values and every slot/tier pool, all nine scroll strength/grade combinations, failed/recovered scroll protection, max scroll use and star unlock, reload of Superior bonuses, strict marginal weapon star gains across levels and rarities, unchanged armor scaling, workshop gain display, and legacy save/pending Potential retention and new rerolls.
- Python 3.13.5: 12/12 passed, including permanent pre-v29.1 backup test and existing HTTP/save/launcher tests.
- All 45 JS module syntax checks, Python syntax checks, archive CRC and manifest verification; all 280 assets and BAT identical to v29.0.0. No user saves included.
- No real browser/Windows session or gameplay balance benchmark executed. Existing pre-v29 limitation on detecting entirely recovered historical failed scrolls remains.
