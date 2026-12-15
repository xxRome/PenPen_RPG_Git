# v28.3 test report

- Baseline: 35/35 Node tests passed before implementation.
- Final: 40/40 Node tests passed, 4/4 Python HTTP/save tests passed.
- 44 JS modules syntax checked. Existing path/asset validation, all 33 map configurations and 72 mock-canvas skill previews pass.
- New HUD deadline tests: 200 full refreshes per 10 seconds at 60/90/120/144 Hz; immediate forced updates, identity/level/map/line changes, long-gap and clock reset; static integration assertion for gate/resize/frame path.
- New chest culling test: no gradient or draw work for offscreen or opened chests; visible and edge cases retain glow.
- New asset checksum regression: exactly 32 non-Hougang panoramas changed; every other asset identical to baseline archive. All panoramas decode at original dimensions and meet documented compression thresholds. Representative crops visually inspected offline; not in-browser rendering.
- Local HTTP and save round-trip, same-size/same-mtime ETag invalidation, MIME and retry tests pass.
- Chromium local navigation fails with net::ERR_BLOCKED_BY_ADMINISTRATOR. Live gameplay, actual HUD responsiveness, actual CPU/FPS/RAM and load timing unverified. Windows BAT unchanged but not run on Windows.
- No user save included. No changes to game progression or save schema.
