# v30.8.0-preview.1 test report

- Parent archive: SHA-256 and CRC verified; 460/460 manifest entries matched.
- Before changes: `npm test` — 96 passed; `python -B -m unittest discover -s tests -p 'test_*.py'` — 20 passed.
- After changes: `npm test` — 101 passed, 0 failed; Python unittest — 21 passed, 0 failed.
- `node --check` on all 45 `dist` JS modules — passed.
- Pillow complete decode of 292 WebP assets — passed.
- Strict runtime scope: four geometries, eight panorama/thumbnail assets, two map/migration JS modules and local_server.py; all other parent runtime paths unchanged.
- Stable map IDs/route, previous dimensions, combat/stat properties, enemy/elite slots, coin/chest/stamp counts, platform overlap, patrol bounds, exits, world anchored rendering, new migration idempotence and permanent local save backup checked.
- Launcher SHA-256 unchanged: d0d5f2a01853a6163cd3fa62c98f260afc49446146cb88dab89fe3d7d97d87e0.
- Approved PNG SHA-256 unchanged: 667caaa4a24e0ad7a297edff7bf642f1b40e19fc4af6bc94d91852abcf0ba608.
- Static overview and left/centre/right street/top-tier camera crops inspected. Art quality is incomplete; see handover. Native Windows launch, live browser playtest, and frame-rate measurement not performed.
