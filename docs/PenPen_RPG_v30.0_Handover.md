# PenPen RPG v30.0 — Sector 1 handover

**Baseline:** v29.1.0 complete game ZIP. **Current release:** 30.0.0. Sector 1 only; remaining sectors require the user's explicit authorization. Use clean extraction, not overlay, because obsolete CCL-only assets have been removed. Windows launcher is identical to v29.1. Existing save schema 5 and envelope 1 are retained.

## Active route

14 unchanged NEL physical areas plus five CCL combat areas = 19 playable areas. Original NEL HarbourFront (ID 13) remains a safe town. Its new CC29 elevated gate leads to HarbourFront CCL (ID 33). The clockwise campaign detours through Keppel before returning west towards Telok Blangah, as requested. CCL IDs are `[33,34,35,29,36]`, independent of route order. Returning via the left portal of HarbourFront CCL returns to NEL HarbourFront. All non-first gates require the previous boss clear and next level; visited destinations can be revisited. Express rides cannot discover unvisited destinations. End of Pasir Panjang is a terminal until Sector 2. Reborn remains available after visiting all 19 active maps, defeating all five CCL bosses and reaching Lv60 (provisional behavior for the staged release).

| Map | ID | Code | Levels | Population / quota | Regular HP | Elite HP | Boss HP | Mob XP | Boss XP | First-clear XP | Total minimum XP |
|---|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| HarbourFront CCL | 33 | CC29 | 50–52 | 52 / 20 | 25000 | 60000 | 200000 | 118 | 472 | 538 | 3370 |
| Keppel | 34 | CC30 | 52–54 | 54 / 21 | 35000 | 84000 | 280000 | 122 | 488 | 440 | 3490 |
| Telok Blangah | 35 | CC28 | 54–56 | 56 / 22 | 45000 | 108000 | 360000 | 126 | 504 | 334 | 3610 |
| Labrador Park | 29 | CC27 | 56–58 | 60 / 23 | 55000 | 132000 | 460000 | 130 | 520 | 220 | 3730 |
| Pasir Panjang | 36 | CC26 | 58–60 | 62 / 24 | 67000 | 160800 | 600000 | 134 | 536 | 98 | 3850 |

Round 1 minimum route is 110 unique mob defeats, five boss defeats and 18,050 EXP. `xpCost`, `mobXP`, repeat boss XP, Tuna/Pien, loot, enhancement values and round scaling are unchanged. First boss clear XP = `xpGap(level,level+2) - (quota+4)*mobXP(level)`, awarded only on first clear each round. Extra kills may exceed minimum target. HP values are proposed initial tuning, not validated live combat balance. NEL combat formulas unchanged. Regular/elite/boss respawns 4s/30s/480s. Elites are variants of the same two species and spawn on the highest platform row. New platform patterns have 5–6 platforms across three elevated levels. Ground-level portals are protected while standing at them; HarbourFront's NEL services remain safe.

| Map | Landmarks | Regular species | Boss |
|---|---|---|---|
| HarbourFront CCL | VivoCity; HarbourFront Centre; Singapore Cable Car | Luggage Mimic; Cable Car Sprite | Harbour Admiral |
| Keppel | Keppel Distripark; Singapore Art Museum at Tanjong Pagar Distripark; Church of St Teresa | Cargo Container Mimic; Forklift Bot | Container Colossus |
| Telok Blangah | Henderson Waves; Alkaff Mansion; Telok Blangah Hill Park | Long-tailed Macaque; Forest Vine Spirit | Canopy Guardian |
| Labrador Park | Dragon's Teeth Gate; Berlayer Creek; Fort Labrador | Coastal Crab; Mangrove Spirit | Mangrove Monarch |
| Pasir Panjang | Pasir Panjang Food Centre; Reflections at Bukit Chandu; Pasir Panjang Wholesale Centre | Vegetable Crate Mimic; Rogue Pallet Jack | Wholesale Warlord |

## Artwork and limitations

Five illustrated panoramic WebP files were cropped from a generated 2172×724 five-strip sheet. Each is approximately 2172×145; originals are much shallower than pre-v30 maps. The new-map-only panorama renderer scrolls the full scene with preserved aspect ratio and fills uncovered sky, instead of using the NEL's center crop/minimal parallax. Existing NEL backgrounds are byte-identical. New 360×200 thumbnails use center crops. Twelve isolated enemy sprites were cropped from a generated concept board, color-keyed, cleaned and resized to approximately 225px maximum dimension (300px for bosses); the source resolution is limited, so these are usable first-pass assets, not final high-resolution bespoke sprites. The three higher-quality existing Labrador enemy files were reused unchanged. All five panoramas are stylized approximations, not exact geographical reproductions. Visual runtime QA used image inspection and a mock canvas, not native browser gameplay; standalone concept boards are not screenshots of the released game.

Asset inventory: 237 files (235 WebPs, font and licence); compared with v29.1, 215 files byte-identical, 63 removed, 20 added, 2 changed (Labrador panorama and thumbnail). No retired or temporarily inactive maps' exclusive runtime assets remain. v29.1 complete game is the archival source for all removed artwork. Generated source sheets are separately supplied in the optional art-source archive.

## Save migration

`campaignVersion:1` identifies the new campaign. Legacy CCL records (IDs 14–32) and associated legacy contract are copied into `legacyCcl` for audit/future migration; active CCL clear flags, timers and visits are reset so old progress cannot bypass the rebuilt route. Existing character levels, XP, AP/SP, gear, loadouts, enhancements, currencies, supplies, NEL map states and player preferences persist. Legacy players saved in an old CCL area relocate to NEL HarbourFront if NEL completed or visited, otherwise to known home or Coast. Old CCL contracts become inactive; their data remains archived, no extra reward is paid. Rebuilt combat areas have their own new first-clear rewards. Permanent disk backup `savefile/penpen-save.pre-v30.json` is created on first migrated write; browser backup is best effort. Old files can be read by the server; new saves must use active IDs, including 33–36. `dist/campaign-map-ids.json` is the release registry for Python; tests assert it matches JS active IDs. No personal save included.

## Expansion architecture

`dist/js/world/circle.js` defines ordered active records, pending sector records with reserved IDs and levels, retired IDs, and derived active sector/end level. `network.js` builds a sparse stable-ID map registry and the campaign adjacency from the active records; keep the first 14 NEL IDs and existing Labrador ID. `districts.js` consumes data-driven platform rows/populations, `game.js` reads per-map HP/first-clear XP, and `journey.js` handles archive/migration/objective logic. `art-cache.js` uses the same active-map loader and bounded cache as v29.1. Future records may specify `town:true` and transfer metadata for protected services and elevated combat areas; validate safe lanes and gates on implementation. Existing non-CCL code and visuals should not be rewritten. To activate the next sector, append fully specified records in route order with `sector:2`, refresh the server registry, add runtime artwork, update field guide and tests, and keep existing v30 campaign records intact. Sector completion/Reborn then uses the new active endpoint. Do not recycle retired IDs 18 (Dakota), 22 (Caldecott), 30 (Cantonment). Pending IDs 14–32 that are retained stay reserved for their corresponding maps, not unrelated new maps.

## Confirmed future route (planning only; no assets or live code maps yet)

| Sector | Map | ID | Entry level | Planned landmarks | Planned mobs / boss |
|---|---|---:|---:|---|---|
| 2 | Haw Par Villa | 28 | 60 | Entrance arch; Ten Courts of Hell; statue gardens | Mythic Tiger Spirit, Stone Guardian / Jade Tiger King |
| 2 | Kent Ridge | 27 | 62 | NUS; NUH; Kent Ridge Park | Flying Textbook, Lab Bot / Professor Acorn |
| 2 | one-north | 26 | 64 | Fusionopolis; Biopolis; Mediapolis | Prototype Robot, Research Drone / Circuit Sovereign |
| 2 | Buona Vista | 25 | 66 | The Star Vista; Rochester Park; MRT interchange | Microphone Mimic, Speaker Bot / Concert Maestro |
| 2 | Holland Village | 24 | 68 | Lorong Mambong; market and food centre; One Holland Village | Espresso Slime, Cafe Cat / Barista Bear |
| 2 | Botanic Gardens | 23 | 70 | National Orchid Garden; Bandstand; Swan Lake | Orchid Wisp, Garden Monitor Lizard / Orchid Empress |
| 3 | Bishan | 21 | 72 | Junction 8; Bishan Stadium; Bishan–Ang Mo Kio Park | Football Mimic, Park Otter / Riverside Striker |
| 3 | Lorong Chuan | 37 | 74 | New Tech Park/NTP+; Australian International School; St Gabriel's Primary School | Schoolbag Mimic, Rogue Office Bot / Tech Park Titan |
| 3 | Serangoon CCL | 38 | 76 | NEX; MRT interchange; HDB estate | Rogue Trolley, Shopping Bag Mimic / NEX Mall Guardian |
| 3 | Tai Seng | 39 | 78 | 18 Tai Seng; BreadTalk IHQ; Paya Lebar iPark | Industrial Robot, Mechanical Gear Sprite / Factory Overseer |
| 3 | MacPherson | 20 | 80 | Circuit Road HDB; food centre; industrial workshops | Market Rat, Workshop Slime / Circuit Road Mechanic |
| 3 | Paya Lebar | 19 | 82 | PLQ; Paya Lebar Square; SingPost Centre | Parcel Mimic, Delivery Drone / Postal Commander |
| 4 | Mountbatten | 40 | 84 | Old Airport Road Food Centre; Goodman Arts Centre; Kallang Estate | Fried Carrot Cake Slime, Food Tray Mimic / Hawker King |
| 4 | Stadium | 17 | 86 | National Stadium; Indoor Stadium; Kallang Wave Mall | Football Mimic, Shuttlecock Sprite / Lion Captain |
| 4 | Nicoll Highway | 41 | 88 | Golden Mile Complex; The Concourse; Nicoll Highway Bridge | Traffic Cone Mimic, Roadwork Bot / Highway Titan |
| 4 | Promenade | 16 | 90 | Suntec City; Fountain of Wealth; Singapore Flyer | Fountain Spirit, Ferris Wheel Sprite / Golden Fortune Guardian |
| 4 | Esplanade | 15 | 92 | Esplanade Theatres; Jubilee Bridge; Merlion Park | Microphone Mimic, Musical Note Wisp / Maestro Forte |
| 4 | Bras Basah | 14 | 94 | National Museum; CHIJMES; SMU | Paint Slime, Book Sprite / Palette Prince |
| 5 | Dhoby Ghaut CCL | 42 | 96 | Plaza Singapura; The Cathay; Istana Park | Shopping Bag Mimic, Cinema Reel Sprite / Plaza Phantom |
| 5 | City Hall | 43 | 98 | National Gallery; St Andrew's Cathedral; Raffles City | Heritage Statue Golem, Gallery Frame Mimic / Civic Guardian |
| 5 | Raffles Place | 44 | 100 | UOB Plaza; One Raffles Place; Fullerton Hotel | Briefcase Mimic, Gold Coin Sprite / Bull Market Sovereign |
| 5 | Marina Bay | 31 | 102 | Marina One; Singapore Conference Hall; waterfront | Waterfront Spirit, Luxury Yacht Mimic / Marina Leviathan |
| 5 | Bayfront | 32 | 104 | Marina Bay Sands; ArtScience Museum; Supertree Grove | Supertree Spirit, Crystal Lotus Sprite / Skyline Empress |
| 5 | Downtown | 45 | 106 | MBFC; Asia Square; One Raffles Quay | Financial Terminal Bot, Stock Chart Sprite / Market Overlord |

Levels are provisional. Dhoby Ghaut starts at Lv96 and Downtown exits at Lv108. Later-sector art and balancing remain unimplemented; do not activate or generate without further instruction. Reuse approved assets when appropriate, but keep three landmarks, two regular species, one boss and protected interchanges. No PWA or public publishing.
