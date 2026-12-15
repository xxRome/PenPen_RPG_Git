# v28.2 regression report

- Baseline: 26/26 Node tests passed before changes.
- Final: 35/35 Node tests passed (26 carried forward, including updated startup expectations, plus 9 new cache tests).
- Python HTTP server: 4/4 passed. Validated 200/304, explicit MIME, retry cache bypass, same-size/same-mtime content change, restart, no-store HTML/error/save API, host validation, save write/backup.
- All 33 maps: current artwork enumeration matches actual enemy rosters; no asset key collisions. Mock renderer draws three positions per map and 72 animated skill previews with strict missing-image assertion.
- Concurrent preload and travel, cache bound, shared assets, failure retry, warm travel no extra decode, save reload covered.
- Baseline v28.1 save fixture generated with Lv35, character selection, points, Tuna and map selection, loaded in v28.2 with identical serialized values.
- Asset checksums: all 280 files under dist/assets unchanged (278 WebP images, font and licence).
- Live browser attempt: Chromium `Page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR` on the local server. Browser integration, input, actual visual output, measured FPS/load times/RAM unverified.
- Windows BAT unchanged; Windows execution not tested.
- No live user save accessed or included.
