# v32.3 verification

- 742/742 v32.2 manifest entries verified before editing.
- JavaScript: 116 passed, 46 inherited historical skips, zero failures (162 total). Four new tests cover caps and SP budget across representative levels through 500; level-up, UI button states and nine-character sharing; old save refunds and reload; unchanged skill stages, recovery, lines, targets and cooldowns plus retained SP damage/buff duration benefits. One old test was revised to expect cap-aware Max spending instead of exhausting all SP. No additional skips.
- Python: 30/30 passed, including a new permanent pre-migration backup test.
- Syntax: 46/46 JS files passed.
- Runtime diff against v32.2: exactly progression.js, panels.js, app.js, field-guide.html and local_server.py. All maps, art and launcher unchanged by hash.
- Native Windows and interactive browser gameplay not tested. No real-play DPS benchmark performed; damage can decrease for migrated over-cap builds until refunded points are reallocated.
