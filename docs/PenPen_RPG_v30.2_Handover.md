# PenPen RPG v30.2 — Sector 3 handover

**Baseline:** v30.1.0 Complete Game. **Release:** 30.2.0. Only Sector 3 added; Sectors 4–5 reserved. Use a clean extraction and copy a backed-up `savefile/`. Windows BAT and Python server unchanged. Save envelope 1, game schema 5, campaignVersion 1 remain unchanged. No PWA/deployment or unrelated changes.

## Campaign

31 active areas: 14 NEL + 17 CCL districts. CCL route IDs: `[33,34,35,29,36,28,27,26,25,24,23,21,37,38,39,20,19]`. Following Orchid Empress's first clear and Lv72, continue right from Botanic Gardens into Bishan, then Lorong Chuan, Serangoon CCL, Tai Seng, MacPherson and Paya Lebar. Previous visits accessible; undiscovered areas require sequential first clears and levels. Paya Lebar is current terminal; Mountbatten (ID 40, Lv84) reserved. Reborn now requires Lv84, visits to all 31 active areas, and all 17 CCL first clears. NEL Serangoon (ID 4, Lv16) remains safe; Serangoon CCL (ID 38, Lv76) uses same panorama but distinct layout, gate, combat, rewards and save key. No NEL shortcut into CCL Serangoon. No new MRT-line transfers. Retired IDs 18/22/30 not reused.

| Map | ID | Code | Entry–exit | Population | Quota | Regular HP | Elite HP | Boss HP | Mob XP | Boss XP | First-clear XP | Minimum total XP |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Bishan | 21 | CC15 | 72–74 | 76 | 24 | 220,000 | 528,000 | 2,100,000 | 162 | 648 | 154 | 4,690 |
| Lorong Chuan | 37 | CC14 | 74–76 | 76 | 24 | 240,000 | 576,000 | 2,320,000 | 166 | 664 | 162 | 4,810 |
| Serangoon CCL | 38 | CC13 | 76–78 | 78 | 24 | 270,000 | 648,000 | 2,560,000 | 170 | 680 | 170 | 4,930 |
| Tai Seng | 39 | CC11 | 78–80 | 80 | 24 | 300,000 | 720,000 | 2,850,000 | 174 | 696 | 178 | 5,050 |
| MacPherson | 20 | CC10 | 80–82 | 82 | 24 | 340,000 | 816,000 | 3,250,000 | 178 | 712 | 186 | 5,170 |
| Paya Lebar | 19 | CC9 | 82–84 | 84 | 24 | 365,000 | 876,000 | 3,500,000 | 182 | 728 | 194 | 5,290 |

Sector 3: 476 spawn positions, 144 distinct defeats and six bosses, 29,940 EXP (24,768 regular/elite + 4,128 boss + 1,044 first-clear). Combined CCL minimum: 398 distinct defeats + 17 bosses, 73,610 EXP; Round 1 reaches Lv84 exactly from Lv50. Quota 24 preserves positive first-clear XP under the existing formula. HP/population are proposed initial tuning, not timed playtest results. Existing loot, Tuna, Pien and respawn rules 4/30/480 seconds unchanged. Bishan, Serangoon CCL, MacPherson and Paya Lebar use four shops at street level and elevated regular patrols; bosses may be near street exits. Three elevated levels, five to six platforms. Existing shop/portal protection, not an entirely mob-proof street during boss fights.

## Art direction and actual packaged assets

| Map | Requested landmarks (configured) | Regular mobs | Boss |
|---|---|---|---|
| Bishan | Junction 8; Bishan Stadium; Bishan–Ang Mo Kio Park | Football Mimic; Park Otter | Riverside Striker |
| Lorong Chuan | New Tech Park / NTP+; Australian International School; St Gabriel's Primary School | Schoolbag Mimic; Rogue Office Bot | Tech Park Titan |
| Serangoon CCL | NEX; Serangoon MRT interchange; Serangoon Central HDB estate | Rogue Trolley; Shopping Bag Mimic | NEX Mall Guardian |
| Tai Seng | 18 Tai Seng; BreadTalk IHQ building; Paya Lebar iPark | Industrial Robot; Mechanical Gear Sprite | Factory Overseer |
| MacPherson | Circuit Road HDB estate; Circuit Road Food Centre; MacPherson industrial workshops | Market Rat; Workshop Slime | Circuit Road Mechanic |
| Paya Lebar | Paya Lebar Quarter; Paya Lebar Square; SingPost Centre | Parcel Mimic; Delivery Drone | Postal Commander |

Bishan, MacPherson and Paya Lebar panoramas/thumbnails restored byte-for-byte from v29.1. Serangoon CCL references original existing safe-map artwork without changing it. Lorong Chuan and Tai Seng use clean crops (535x100 / 535x98) of a generated concept board; headers, UI and panel borders excluded. These contain the three intended building signs but are low-resolution stylised first passes, not architectural reproductions. The original restored panoramas are higher-resolution. Serangoon shows NEX and nearby HDB-like buildings, but MRT interchange is not independently identifiable; MacPherson shows Ubi Techpark, HDB-like buildings and Circuit Road food stalls rather than clearly distinct workshops; Paya Lebar Square not clearly identifiable separately from PLQ and SingPost Centre. Bishan shows Junction 8, sports field and park. All landmark names are configured; not all landmark depictions are confirmed. Prior Sector 2 Buona Vista/Holland Village refinements still outstanding. No future-sector art added.

13 new sprites: nine from a standalone 3x3 magenta sheet, four from clean isolated concept-board crops (Workshop Slime, Circuit Road Mechanic, Parcel Mimic, Postal Commander). Four latter sprites lower resolution; small color-key/fringe artifacts possible. Football Mimic restored from v29.1 Stadium sprite; Rogue Office Bot is a copy of existing Prototype Robot (separate key prevents changing one-north mob names); Rogue Trolley, Market Rat and Delivery Drone directly reuse existing keys and names. This yields exactly 12 regular roster entries plus six bosses, all six boss sprites new. Added 25 runtime WebPs (10 panorama/thumbnail files, 15 enemy files); all 267 original v30.1 asset files unchanged. Separate art-source ZIP contains actual sources, not executable data or release evidence. Preview shows actual packaged art, not an in-game screenshot.

## Save compatibility and expansion

No save-schema migration needed from v30.1. Existing records, gear, balances, settings, timers, and legacy archive remain. Pre-v30 legacy records remain archived even for reactivated IDs. Disk allowlist is refreshed in `dist/campaign-map-ids.json`; the existing server reads it. No new automatic backup file; manually back up v30.1 save before upgrade. Older versions cannot open new map IDs. No personal saves accessed or shipped. Subsequent sector definitions remain reserved in `dist/js/world/circle.js`; append records without reassigning IDs, refresh registry and update endpoint tests. Read previous handovers for the full original design and Sector 4–5 pending plans.
