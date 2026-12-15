# v30.4.1 test report

- Baseline v30.4 archive CRC and 416 manifest entries verified before editing.
- Node regression suite: 79 passed, 0 failed, 0 skipped. Python: 17 passed, 0 failed.
- 45 JS modules parsed; 292 WebP assets decoded.
- New regression test verifies only Coast panorama and thumbnail differ among runtime files, server and launcher; geometry remains 3200 x 1800 with platform elevations 156/312/468. All existing geometry, camera, asset, save migration and campaign regression tests pass.
- Live browser/native Windows play not tested; preview is an offline camera composition, not a gameplay screenshot. No personal saves used.
