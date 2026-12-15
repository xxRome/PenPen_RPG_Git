# PenPen RPG v30.1 — Sector 2 handover

**Baseline:** v30.0.0 complete game. **Release:** 30.1.0. Sector 2 only; Sectors 3–5 remain reserved. The complete ZIP includes the unchanged Windows BAT launcher and Python save server. Use clean extraction and copy a backed-up savefile folder. No schema change: envelope 1, game version 5, campaignVersion 1.

## Campaign

25 active physical areas (14 NEL + 11 CCL combat districts). Ordered CCL IDs: `[33,34,35,29,36,28,27,26,25,24,23]`. Sector 1 stays intact; after clearing Wholesale Warlord and reaching Lv60, use the right portal in Pasir Panjang to enter Haw Par Villa. Continue right through Kent Ridge, one-north, Buona Vista, Holland Village and Botanic Gardens. New entry gates require earlier first clears and destination levels. Existing visited destinations remain eligible for express travel. Botanic Gardens is the current terminal; Bishan (ID 21, Lv72) is reserved for Sector 3. Reborn now requires visiting all 25 maps, clearing all eleven CCL bosses and reaching Lv72. Previously completed Sector 1 does not need to be repeated. No new transfers to other MRT lines are enabled.

| Map | ID | Code | Entry–exit | Population | Quota | Regular HP | Elite HP | Boss HP | Mob XP | Boss XP | First-clear XP | Minimum total XP |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Haw Par Villa | 28 | CC25 | 60–62 | 66 | 24 | 85,000 | 204,000 | 760,000 | 138 | 552 | 106 | 3,970 |
| Kent Ridge | 27 | CC24 | 62–64 | 68 | 24 | 115,000 | 276,000 | 1,080,000 | 142 | 568 | 114 | 4,090 |
| one-north | 26 | CC23 | 64–66 | 70 | 24 | 133,000 | 319,200 | 1,240,000 | 146 | 584 | 122 | 4,210 |
| Buona Vista | 25 | CC22 | 66–68 | 66 | 24 | 150,000 | 360,000 | 1,410,000 | 150 | 600 | 130 | 4,330 |
| Holland Village | 24 | CC21 | 68–70 | 72 | 24 | 170,000 | 408,000 | 1,600,000 | 154 | 616 | 138 | 4,450 |
| Botanic Gardens | 23 | CC19 | 70–72 | 74 | 24 | 195,000 | 468,000 | 1,850,000 | 158 | 632 | 146 | 4,570 |

Sector 2: 416 spawn positions, 144 distinct defeats, six bosses, 25,620 EXP (21,312 regular/elite + 3,552 boss + 756 first-clear). Combined CCL route: 254 distinct mob defeats + 11 bosses, 43,670 EXP. Round 1 only; extra kills and round multipliers remain. Fixed quota 24 maintains a positive one-time clear reward with unchanged XP formulas. HP is initial tuning, not live-play-tested. Regular/elite/boss respawns remain 4/30/480 seconds. Existing loot, Pien, Tuna, equipment and skill mechanics remain unchanged.

## Art and layouts

| Map | Design landmarks | Regular mobs | Boss |
|---|---|---|---|
| Haw Par Villa | Entrance arch; Ten Courts of Hell complex; mythological statue gardens | Mythic Tiger Spirit; Stone Guardian | Jade Tiger King |
| Kent Ridge | NUS campus; National University Hospital; Kent Ridge Park | Flying Textbook; Lab Bot | Professor Acorn |
| one-north | Fusionopolis; Biopolis; Mediapolis | Prototype Robot; Research Drone | Circuit Sovereign |
| Buona Vista | The Star Vista; Ministry of Education; Buona Vista MRT interchange | Microphone Mimic; Flying Books | Concert Maestro |
| Holland Village | Lorong Mambong shophouses; Holland Village Market and Food Centre; windmill motif | Espresso Slime; Cafe Cat | Barista Bear |
| Botanic Gardens | National Orchid Garden; Bandstand; Swan Lake | Orchid Wisp; Garden Monitor Lizard | Orchid Empress |

All six original panoramas and matching thumbnails restored byte-for-byte from v29.1, as well as twelve sprites for the four existing combat rosters. Two older mob sprites copied under separate Buona Vista keys: Esplanade microphone and Kent Ridge textbook. Four new standalone generated sprites extracted and color-keyed from a 2x2 magenta sheet (Concert Maestro, Orchid Wisp, Garden Monitor Lizard, Orchid Empress). Native runtime assets are WebP. All 237 preexisting v30.0 assets unchanged; 30 added (12 backgrounds/thumbnails, 12 restored enemy sprites, 2 reused copies, 4 new sprites). No artwork for later sectors added.

**Art limitation:** All three intended landmark names are configured for each map, but the restored panoramas are stylized approximations and do not verify all three distinct buildings visually. Buona Vista still shows Rochester Park rather than the revised MRT interchange; the Ministry of Education is not clearly identifiable. Holland Village does not visibly contain the requested windmill motif. Other architectural identifications are approximate (e.g. Ten Courts of Hell and Mediapolis not separately labeled). Attempts to generate clean revised scenery returned labeled promotional boards, rejected as runtime artwork. The two concept boards are optional reference sources only; they contain illustrative values and are not release evidence. These refinements remain outstanding. New sprites may contain small magenta edges from color-keying. Preview contact sheet shows actual packaged files.

Platform layouts use three elevated levels and five to seven platforms. Buona Vista and Botanic Gardens use the existing town service layout (four shops; regular mobs only on ledges). Their bosses still spawn near the street-level exit; the entire street is not mob-proof during a boss fight, but existing shop/portal protection applies. No new NSL/EWL/DTL transfer portals. Keppel detour unchanged.

## Save and expansion

No campaign version bump; existing v30.0 map records, HP, timers, character gear, stats, economy, inventory, contract, legacy archive and progress retained. Old pre-v30 legacy CCL records are still archived by existing migration; old visits do not count for the new sector. The server uses the refreshed `dist/campaign-map-ids.json`. No additional automatic pre-v30.1 backup added because no schema migration is necessary; manually back up the v30.0 save before updating. Older releases cannot load newly active map IDs; do not downgrade without restoring a backup. No personal saves included.

Remaining route and reserved IDs: see `dist/js/world/circle.js` and the Sector 3–5 design tables in `docs/PenPen_RPG_v30.0_Handover.md`. Append subsequent records with `sector:3`, update registry and tests, retain all active IDs. Never reassign retired IDs 18, 22, 30. No PWA/public deployment. No equipment or NEL changes.
