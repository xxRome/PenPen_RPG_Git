# PenPen RPG v30.10.0 — CCL Sector 3 handover

Authoritative implementation: v30.10.0 complete game. Supersedes v30.9 preview. Scope: six Sector 3 geometry and artwork changes; no new generation. All 30 in-scope maps are now installed, not necessarily visually approved. Hougang Village is excluded and unchanged. Sector 2 provisional artwork limitations remain as documented in v30.9. Sectors 4–5 remain inactive.

| Map | World length × top tier | Native source | Runtime artwork | Estimated / target landmark height |
|---|---|---|---|---|
| Bishan | 4000 × 492 | 1870 × 841 | 4000 × 1800 | 684 / 738 |
| Lorong Chuan | 3200 × 468 | 1672 × 941 | 3200 × 1800 | 720 / 702 |
| Serangoon CCL | 4000 × 656 | 1619 × 971 | 4000 × 2400 | 964 / 902 |
| Tai Seng | 4000 × 624 | 1619 × 971 | 4000 × 2400 | 793 / 858 |
| MacPherson | 3200 × 492 | 1672 × 941 | 3200 × 1800 | 746 / 738 |
| Paya Lebar | 4000 × 656 | 1619 × 971 | 4000 × 2400 | 941 / 902 |

## Runtime and saves
Exact-size opt-ins in `dist/js/world/network.js` preserve original design lengths and use CCL batch 3. Stable IDs 21,37,38,39,20,19; original route, shop services, mob and boss stats, quotas, rewards, levels, collectible/elite slot IDs, Reborn requirements and save schema unchanged. Geometry uses existing percentage-based rows and standard fourth tier where needed. `cclRevampBatch3Version=1` in `world/journey.js` scales only the current affected map position once, clamps it, and resumes at street level. `local_server.py` creates permanent `savefile/penpen-save.pre-v30.10.json` on first migrated disk write. Preserve historical migration markers. Save migration does not change campaign progress. Back up entire savefile folder before upgrading; never downgrade without restoring backup.

## Art
Source images are archived separately with reproducible `tools/prepare_ccl_sector3_art.py`. Panoramas Q88 method 6, thumbnails Q85 method 6. Full width, world-anchored renderer unchanged. All six specified landmark groups appear as illustrative scenes with signage; no new real exterior-photo verification. Proportional resizing, curb crop and blended sky extension applied; minor transitions and approximation of roof heights/architectural likeness remain. See `docs/ART_METADATA_v30.10.json` and static previews. No changes to earlier art. Future generations must explicitly specify target dimensions/aspect and landmark-to-sky height bands per master spec.

## Verification and delivery
112 JS tests, 23 Python tests, 45 JS syntax checks, 292 WebP decodes passed. See `docs/TEST_REPORT_v30.10.md`, `docs/MAP_BASELINE_v30.9.json`, `docs/MANIFEST_v30.10.json` and `docs/Master_Map_Revamp_Spec_v30.10.md`. No live browser or Windows playtest. Launcher byte-identical. Clean extraction is recommended, then copy backed-up savefile and run `Play PenPen RPG.bat` (localhost:8000). No personal saves included. Do not expand sectors 4–5 or revise prior areas without explicit instruction.
