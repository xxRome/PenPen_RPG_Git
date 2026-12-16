# PenPen RPG v31.0 — DTL grey-box implementation

Baseline: v30.13.2 complete game (619 manifest hashes verified).

## Implemented scope

- Sixteen new DTL stops after Downtown (DT17); stable IDs 46–61. DT31 and DT33 are skipped. The former Downtown map ID 45, geometry and artwork are unchanged; it gains only the outbound portal. All 42 other existing maps and all existing artwork remain byte-identical or identical in resolved map layout.
- New templates use 4000 world units width, 156-unit vertical spacing, A = 4 elevated tiers, 624 runtime height, 4000×2250 (16:9); B = 6 elevated tiers, 936 runtime height, 4000×3000 (4:3). Legacy template definitions are kept separately.
- Blank RGB(128,128,128) WebP panoramas (Q88 method 6) and thumbnails (Q85 method 6). No landmark scenery generated. `blankBackground` controls neutral fallback; set false when installing finished artwork. Retain world anchoring.
- DTL route tab and blue track; save line DT; visited-only express travel. No new interchange links to other lines except via Downtown.
- Tampines is safe across all tiers: zero regular/elite enemies, no boss, food/drinks/weapons/clothing shops and free recovery. Three once-per-round stamps distribute exactly `xpGap(146,148)` XP. They must be collected before first entry to Upper Changi.
- Reborn requires all 59 visits (14 NEL +29 CCL campaign +16 DTL), all 44 campaign boss first-clears (29 CCL +15 DTL), and Lv152. No extra Tampines boss. Existing round-reset behavior preserved.
- Enemy artwork is temporary reused existing WebP assets with unique DTL keys. No original sprites generated. Each combat map has two named species, one elite slot and one boss. Quota 24 distinct defeats; 480-second boss respawn, 2.4× elite HP and existing loot/EXP formulas.
- Provisional combat balancing: 2,000,000 HP at Lv120, grow ~9% every map slot, round to 10,000; boss HP 9.5× rounded to 10,000. Spawn population 110+2× route index (except zero in Tampines). No old combat stats altered. Lv108–120 gap is intentionally left to existing CCL grinding rather than awarding retroactive XP.
- Terrain cache expanded as necessary for the top tier and neutral fallback, without changing existing cache limits.

## New maps

| Map | Code | ID | Entry Lv | Type | Population | Regular HP | Boss HP | Landmarks |
|---|---|---:|---:|---|---:|---:|---:|---|
| Telok Ayer | DT18 | 46 | 120 | A | 110 | 2,000,000 | 19,000,000 | Thian Hock Keng Temple; Nagore Dargah; Lau Pa Sat |
| Chinatown DTL | DT19 | 47 | 122 | B | 112 | 2,180,000 | 20,710,000 | People’s Park Complex; Chinatown Complex; Buddha Tooth Relic Temple |
| Fort Canning | DT20 | 48 | 124 | B | 114 | 2,380,000 | 22,610,000 | Fort Canning Gate; Battlebox; Fort Canning Lighthouse |
| Bencoolen | DT21 | 49 | 126 | A | 116 | 2,590,000 | 24,600,000 | NAFA; Bencoolen Mosque; Sunshine Plaza |
| Jalan Besar | DT22 | 50 | 128 | A | 118 | 2,820,000 | 26,790,000 | Sim Lim Tower; Berseh Food Centre; Conserved shophouses |
| Bendemeer | DT23 | 51 | 130 | B | 120 | 3,080,000 | 29,260,000 | Aperia Mall; Jalan Besar Stadium; Kwong Wai Shiu Hospital |
| Geylang Bahru | DT24 | 52 | 132 | A | 122 | 3,350,000 | 31,820,000 | Geylang Bahru Market and Food Centre; GB Point; Kallang River |
| Mattar | DT25 | 53 | 134 | A | 124 | 3,660,000 | 34,770,000 | Masjid Sallim Mattar; Church of St Stephen; MacPherson Mall |
| MacPherson DTL | DT26 | 54 | 136 | B | 126 | 3,990,000 | 37,900,000 | MacPherson Community Club; Circuit Road Market; MacPherson MRT interchange |
| Ubi | DT27 | 55 | 138 | B | 128 | 4,340,000 | 41,230,000 | Automobile Megamart; Ubi Car Mall; Kampong Ubi Industrial Estate |
| Kaki Bukit | DT28 | 56 | 140 | B | 130 | 4,730,000 | 44,940,000 | Kaki Bukit Techpark; Eunos Techpark; TechView |
| Bedok North | DT29 | 57 | 142 | A | 132 | 5,160,000 | 49,020,000 | Bedok Town Park; Bedok North MRT entrance; Bedok North housing estate |
| Bedok Reservoir | DT30 | 58 | 144 | A | 134 | 5,630,000 | 53,480,000 | Bedok Reservoir Park; Forest Adventure; PAssion WaVe |
| Tampines | DT32 | 59 | 146 | B | 0 | 0 | 0 | Tampines Mall; Our Tampines Hub; Tampines 1 |
| Upper Changi | DT34 | 60 | 148 | A | 138 | 6,680,000 | 63,460,000 | SUTD campus; Changi Bethany Church; SUTD Sports Centre |
| Expo | DT35 | 61 | 150 | B | 140 | 7,280,000 | 69,160,000 | Singapore EXPO; Changi City Point; Changi Business Park |

## Future artwork

Refer to `PenPen_RPG_Master_Map_Generation_Spec.md` in docs and `DTL_DESIGN_v31.0.json` for map-specific requirements. Retain the agreed 30:70 (A) or 35:65 (B) landscape-to-sky height bands. Suggested lighting: Sector 1 8pm; Sector 2 9pm; Sector 3 10pm. Generate one scene at a time; no existing NEL/CCL artwork changes.

## Verification and limitations

132 JS tests and 26 Python tests passed. All 429 WebP files decoded and 46 JS files passed syntax checks. Full route simulated from an existing Downtown save; level gap explicitly bridged in test setup, combat tested by simulated damage rather than timed play. New strict scope test checks all baseline runtime hashes and resolved map layouts; historical scope assertions updated to allow only the newly authorized changes. Native Windows and live browser gameplay, mobile layout, combat time-to-kill and visual review remain untested.
