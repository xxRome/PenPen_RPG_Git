# v30.5 verification

- Immediate baseline manifest: 432/432 SHA-256 matched.
- `npm test`: 86/86 passed, 0 failures.
- `python -m unittest discover -s tests`: 18/18 passed, 0 failures.
- Runtime JS syntax: 45/45.
- WebP verify and full decode: 292/292.
- Geometry comparison: all 26 unrequested map+layout hashes unchanged.
- Runtime change scope: ten artwork files, network/districts/journey modules, local server migration backup only. BAT unchanged.
- Camera coordinate tests and static preview inspection passed; live browser, actual gameplay timing, actual performance and Windows launcher behavior not tested.
- Landmark height and building accuracy deviations: see handover.
