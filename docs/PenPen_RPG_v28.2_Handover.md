# PenPen RPG v28.2 — loading and memory optimization

Baseline: v28.1 clean runtime. Save schema 5; package version 28.2.0.

## Implementation
- `dist/js/render/art-cache.js`: shared artwork + current map loader. Shared includes characters, effect atlas, equipment, scenery, consumables, movement art, SVG icons and Punggol Coast enemy sprites required for the isolated skill rehearsal. The Coast panorama is not pinned.
- `mapAssets(id)` enumerates panorama, regular/elite species and boss artwork using the existing stable map IDs. No map, enemy or balance data changed.
- `ArtCache` deduplicates by artwork key, permits six concurrent decodes (previously 12), prioritizes foreground requests over queued preloads, retries failed images twice, and retains current map + up to two other settled maps via LRU. Pending work can temporarily exceed the settled limit. Eviction removes application references; browser garbage collection and internal caching remain browser-controlled.
- `adjacentMaps` follows existing exits (including transfer gates), forward neighbor first. Preload at most two direct neighbors sequentially; speculative preload never changes game progress or unlocks. Stale preloading sequences stop after their in-flight map completes.
- Startup reads and validates the save before loading its map. `load` events now include destination ID. Cold transitions pause simulation, input and rendering, show loading overlay and offer retry on failure. Warm transitions do not show loading overlay. Modal prompts during cold transitions are deferred until assets are ready. Existing save path and schema unchanged.
- Python server: SHA-256 ETag revalidation for WebP, WOFF2, JS, CSS. `Cache-Control: no-cache` allows browser storage but requires validation before reuse. Matching `If-None-Match` gives 304; changed content gives 200. Retry query bypasses cache. HTML, save API and errors remain `no-store`. Static hosting headers are outside this package.
- All 278 active WebP images and both other asset files (font and licence) match v28.1 hashes. No changes to art, balance, controls, HUD positions, or local launcher.

## Calculated loading payload (not measured timings)
| Case | WebP files | Encoded bytes | Theoretical RGBA bytes |
|---|---:|---:|---:|
| v28.1 eager renderer | 164 | 16098576 | 140951160 |
| v28.2 new game (Coast) | 77 | 3343342 | 35826404 |
| v28.2 Coast + first neighbor | 81 | 3861288 | 39510788 |
| v28.2 saved Hougang Village | 77 | 3805228 | 49214036 |

Measured file bytes and image dimensions; RGBA estimate = sum(width × height × 4). Excludes DOM images (including splash and hotbar), generated SVGs/canvases, browser cache, GPU memory and transient decode overhead. Not a measured RAM or startup-speed result.

## Upgrade
Stop server, back up savefile, extract full ZIP to fresh folder and copy savefile, or overlay incremental patch on v28.1 only. Launch BAT using same localhost origin. Public hosted build unchanged.

## Limitations
Automated tests use Node and strict mock canvas; real browser run was blocked by ERR_BLOCKED_BY_ADMINISTRATOR. Actual FPS, startup time, memory usage and keyboard/touch gameplay need local verification. No v28.3 recompression, HUD throttling, or renderer quality changes implemented.
