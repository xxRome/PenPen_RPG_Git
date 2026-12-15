# v30.3 verification

- Node v22.16.0: 73/73 JavaScript tests passed; all 45 runtime JS modules passed `node --check`.
- Python 3.13.5: 16/16 unittest tests passed.
- All 292 WebP assets decoded successfully using Pillow. All 17 CCL panorama dimensions matched actual runtime width × 1800.
- 276 existing assets byte-identical; exactly 16 existing CCL panorama files replaced and two new Serangoon CCL map images added. Original NEL art, enemy sprites, icons and launcher unchanged.
- New tests cover geometry, map-edge camera positions, high-platform/jump headroom and exact renderer destination rectangle. Existing save, cache, progression and mocked renderer tests pass.
- CCL panorama encoded total (counting Serangoon shared source once for CCL): 3,084,788 → 7,813,280 bytes. Largest three decoded 32-bit RGBA panoramas alone could occupy 87.8 MiB, excluding GPU copies and other assets; not a measured RAM figure.
- No live browser or native Windows playtest. Art extension uses procedural scenery; low-resolution originals and previous landmark limitations remain.
