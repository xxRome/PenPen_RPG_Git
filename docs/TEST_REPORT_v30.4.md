# v30.4 verification

Baseline: exact uploaded v30.3 complete ZIP opened and CRC verified. Captured each runtime zone plus generated layout in a SHA-256 fixture (`MAP_BASELINE_v30.3.json`).

- Node v22.16.0: 78 tests passed, 0 failed, 0 skipped. Existing 73 tests retained (background-height and intentional artwork exception assertions adapted); 5 new pilot tests. Full existing NEL and CCL route tests still pass.
- Python 3.13.5: 17 tests passed, 0 failed. New permanent geometry backup test uses temporary save storage.
- New tests: only four maps change geometry; exactly eight pilot art files change relative to v30.3 manifest; dimensions/landmark metadata/platform count/population/elite/collectible counts; positions and patrol bounds/support for platforms, nodes, gates and loot; unique coin slots; camera/shake/jump headroom in landscape; previous save active/inactive records retained, one-time position rescaling, new game/unaffected maps unchanged.
- Existing import/asset references, all skill previews, game save and HTTP tests pass. 27 nonpilot runtime configurations and generated layouts match prior SHA-256 exactly. Actual image previews visually inspected (offline camera crops; no runtime screenshots).
- Live Chromium attempted on loopback: `net::ERR_BLOCKED_BY_ADMINISTRATOR`. Native Windows and real keyboard/touch play not tested. No personal saves accessed. Actual gameplay/platform reachability under movement and FPS/RAM still require user playtest. Art landmarks stylised/approximate; source scene cropped and upscaled, not native-size illustrations.

- Syntax: all 45 JS modules and local Python server/tool passed. All 292 WebP files decoded. 286 of 294 original asset files unchanged. Windows launcher SHA-256 unchanged. ZIP contents checked against release manifest.
