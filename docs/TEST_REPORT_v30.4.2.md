# v30.4.2 test report

- v30.4.1 archive CRC and 421 manifest entries verified against extracted baseline.
- Node regression suite: 80 passed, 0 failed, 0 skipped. Python unittest: 17 passed, 0 failed.
- 45 runtime JS modules parsed. All 292 WebP files decoded. Coast geometry, platform spacing and runtime background extent unchanged.
- Runtime changes restricted to two Coast artwork files; all JS/CSS/HTML, local server, other assets and BAT unchanged.
- Compared actual background crops at the same 1:1 world viewport; no game sprites/platforms composited. Live browser and native Windows testing not performed. No personal save accessed.
- Patch CRC verified and overlay compared byte-for-byte against the updated full tree; no removed paths, no save data included.
