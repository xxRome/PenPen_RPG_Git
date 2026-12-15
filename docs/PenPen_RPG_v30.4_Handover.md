# PenPen RPG v30.4 — Four map-size pilots

Authoritative prerequisite v30.3.0. Scope only four pilot maps, no Sector 4/5 or other map revamp. All 31 active areas and campaign Lv1–84 remain. Read `CCL_BACKGROUND_STANDARD.md` (v30.4 addendum supersedes older dimensions for pilots only), `MAP_BASELINE_v30.3.json` and `TEST_REPORT_v30.4.md`.

| Map | ID | Type | Old width | New width x art height | Old/new elevated levels | Population | Landmarks |
|---|---:|---|---:|---|---|---:|---|
| Labrador Park | 29 | A | 4238 | 4000 x 1800 | 3/3 | 60 | Dragon's Teeth Gate, Berlayer Creek, Fort Labrador |
| Punggol Coast | 9 | B | 3360 | 3200 x 1800 | 4/3 | 45 | Punggol Digital District, SIT Campus, Punggol Coast Mall |
| one-north | 26 | C | 4110 | 4000 x 2400 | 3/4 | 70 | Fusionopolis, Biopolis, Mediapolis |
| Little India | 5 | D | 2415 | 2400 x 1800 | 3/3 | 17 | Tekka Centre, Sri Veeramakaliamman Temple |

## Implementation
- `world/network.js` declares four standard sizes, pilot-only opt-in, exact length and height, and landmark metadata. Old map constructor conversion still applies elsewhere. Pilot placement uses existing percentage rows with one coast row removed and a centred fourth one-north row. Little India retains third level to support transfer landings. Original trail objective and three stamps unchanged.
- `world/districts.js` regenerates affected geometry and preserves original monster/elite counts, chest and stamp counts, and coin-slot counts. Coin slots are deterministically redistributed across the new geometry; their IDs persist. Spawn slot IDs persist but positions and possibly which slot is elite may change. No mob/boss stats or EXP rules changed.
- `render/streets.js` uses per-zone backgroundHeight, same world translation as actors/platforms, no independent parallax. Only two NEL pilots switch to this branch; nonpilot CCL remains height 1800. Original NEL Hougang Village art and geometry unchanged.
- `world/journey.js` adds optional `mapGeometryVersion:1` (save schema remains 5). Old saves in a pilot map rescale current x by new/old runtime width and resume at street level once; other maps keep coordinates. New games and Reborn have the flag already. All active/inactive loot and kill slot records, boss clears, respawns, stamps, character/equipment and progression persist. Server creates `savefile/penpen-save.pre-v30.4.json` on the first flagged migration write, in addition to normal backups. Downgrades require restoring old backup.
- Eight runtime art files replaced: four panoramas + four thumbnails, no other assets modified. Artwork comes from a single clean generated four-scene sheet, not promotional artwork. `tools/prepare_pilot_backgrounds.py` reproduces runtime images from separately archived source. Crops trim dividers/asphalt and use modest aspect adaptation/resampling; exact runtime pixel dimensions are not original generation resolution. Some architectural details, signage and landmark likenesses remain approximate (e.g. Labrador gate, Punggol mall, Little India market). Not a photographic reconstruction. Camera-crop preview is an offline approximation using actual art and geometry, not a browser screenshot. Existing Sector 2/3 landmark discrepancies remain deferred.

## Follow-up
Playtest four pilot maps in native browser before approving all other 26 map revamps. Verify landmark framing, terrain contrast, platform reachability, mobile layout, performance and save reload. Do not change other maps until requested. Future sectors must use accepted templates and artwork standard. Preserve all stable IDs and launcher.
