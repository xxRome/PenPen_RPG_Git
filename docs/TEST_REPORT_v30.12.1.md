# v30.12.1 test report

- JavaScript regression tests: 122/122 passed (including new immediate-baseline scope test).
- Python unittest: 24/24 passed.
- Runtime JS syntax checks: 45/45 passed.
- WebP decode: 322/322 passed; all five replacement panoramas and thumbnails have exact target sizes.
- Exactly ten runtime files replaced. All gameplay code, map geometry, progression, save logic, launcher, and other assets unchanged.
- No additional save migration. Previous Sector 4 progression tests pass.
- Preview images visually reviewed. Esplanade keeps the supplied water foreground and loses top sky to fit Type A; no stretching or sky synthesis. Exact landmark ratios and architectural likeness not independently certified. Mountbatten remains provisional.
- Native Windows and live browser gameplay untested.
