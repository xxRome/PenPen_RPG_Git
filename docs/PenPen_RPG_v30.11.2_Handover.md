# PenPen RPG v30.11.2 — Sector 1 supplied artwork update

Baseline: v30.11.1. Only Labrador Park, Telok Blangah and Pasir Panjang panoramas/thumbnails replaced with the explicitly supplied WebP images. No image generation, no geometry changes, no new save migration. Keppel and HarbourFront CCL remain byte-identical.

| Map | Stable ID | Geometry | Background | Source |
|---|---:|---:|---:|---|
| Labrador Park | 29 | 4000 × 468 | 4000 × 1800 | Labrador Park MapBackground.webp |
| Telok Blangah | 35 | 4000 × 624 | 4000 × 2400 | Telok Blangah MapBackground.webp |
| Pasir Panjang | 36 | 4000 × 468 | 4000 × 1800 | Pasir Panjang MapBackground.webp |

The uploaded images are the authoritative compositions; approximately matching the requested 35:65 vertical rule, not a measured exact ratio. Preserve their framing and road foreground; proportional Lanczos fit with negligible edge cropping only. Source WebP images are already compressed, so resizing and Q88 re-encoding cannot recover native detail. Thumbnails Q85, both method 6. No sky extension or architecture edits. See ART_METADATA_v30.11.2.json for source and output hashes.

Historical scope tests updated for the authorized changes; historical metadata and manifests retained. New strict scope test compares all runtime files against v30.11.1. No native Windows or live browser gameplay testing. See TEST_REPORT_v30.11.2.md for results.

Installation: close the game/local server, back up savefile, extract the patch over v30.11.1 or extract the complete game into a new folder and copy the savefile folder, then run Play PenPen RPG.bat.
