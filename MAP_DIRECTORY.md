# PenPen Quest — Map Directory (ID Registry)

**What this is:** the single registry of every map ID in PenPen Quest — shipped, retired, and reserved. If you allocate a map, you update this file in the same commit. Maintained at the repository root.
**ID scheme:** Singapore **1–999** · Malaysia **1000–1999** · Japan **2000–2999** · Korea **3000–3999**. The thousand a map ID starts with names its country.
**Source for shipped maps:** generated from the game's own world data (`dist/js/world/network.js`, `stages` array — the array index IS the map ID) at v56.08. 456 shipped maps: Singapore 126 (IDs 0–133 as listed below), and 66 per international block (1 airport + 5 hubs + 60 dungeon rooms each for Malaysia, Japan, Korea, Taiwan and China). Taiwan (4000–4069) joined in v57.04; China (5000–5069) joined in v58.00. Verified against the code at v56.08 — every Singapore ID, name and level in the table below matches `stages`, and the international ID ranges match exactly.
**Retired IDs — never reuse:** 18, 22, 30, 43, 44 (and, from v46, 130, 131, 132 after the airport renumbering below).

---

## Singapore (1–999) — shipped

| ID | Map | Lv | Type |
|---|---|---|---|
| 0 | Hougang Village NEL | 10 | NEL / field |
| 1 | Hougang Central NEL | 12 | NEL / field |
| 2 | Sengkang NEL | 5 | NEL / field |
| 3 | Punggol NEL | 3 | NEL / field |
| 4 | Serangoon NEL | 16 | NEL / field |
| 5 | Little India NEL | 24 | NEL / field |
| 6 | Dhoby Ghaut NEL | 28 | NEL / field |
| 7 | Clarke Quay NEL | 32 | NEL / field |
| 8 | Buangkok NEL | 7 | NEL / field |
| 9 | Punggol Coast NEL | 1 | NEL / field |
| 10 | Boon Keng NEL | 19 | NEL / field |
| 11 | Chinatown NEL | 38 | NEL / field |
| 12 | Outram Park NEL | 42 | NEL / field |
| 13 | HarbourFront NEL | 50 | NEL / field |
| 14 | Bras Basah CCL | 94 | CC line |
| 15 | Esplanade CCL | 92 | CC line |
| 16 | Promenade CCL | 90 | CC line |
| 17 | Stadium CCL | 86 | CC line |
| 18 | *— retired —* | | |
| 19 | Paya Lebar CCL | 82 | CC line |
| 20 | MacPherson CCL | 80 | CC line |
| 21 | Bishan CCL | 72 | CC line |
| 22 | *— retired —* | | |
| 23 | Botanic Gardens CCL | 70 | CC line |
| 24 | Holland Village CCL | 68 | CC line |
| 25 | Buona Vista CCL | 66 | CC line |
| 26 | one-north CCL | 64 | CC line |
| 27 | Kent Ridge CCL | 62 | CC line |
| 28 | Haw Par Villa CCL | 60 | CC line |
| 29 | Labrador Park CCL | 56 | CC line |
| 30 | *— retired —* | | |
| 31 | Marina Bay CCL | 102 | CC line |
| 32 | Bayfront CCL | 104 | CC line |
| 33 | HarbourFront CCL | 50 | CC line |
| 34 | Keppel CCL | 52 | CC line |
| 35 | Telok Blangah CCL | 54 | CC line |
| 36 | Pasir Panjang CCL | 58 | CC line |
| 37 | Lorong Chuan CCL | 74 | CC line |
| 38 | Serangoon CCL | 76 | CC line |
| 39 | Tai Seng CCL | 78 | CC line |
| 40 | Mountbatten CCL | 84 | CC line |
| 41 | Nicoll Highway CCL | 88 | CC line |
| 42 | Dhoby Ghaut CCL | 96 | CC line |
| 43 | *— retired —* | | |
| 44 | *— retired —* | | |
| 45 | Downtown DTL | 160 | DT line |
| 46 | Telok Ayer DTL | 162 | DT line |
| 47 | Chinatown DTL | 164 | DT line |
| 48 | Fort Canning DTL | 166 | DT line |
| 49 | Bencoolen DTL | 168 | DT line |
| 50 | Jalan Besar DTL | 170 | DT line |
| 51 | Bendemeer DTL | 172 | DT line |
| 52 | Geylang Bahru DTL | 174 | DT line |
| 53 | Mattar DTL | 176 | DT line |
| 54 | MacPherson DTL | 178 | DT line |
| 55 | Ubi DTL | 180 | DT line |
| 56 | Kaki Bukit DTL | 182 | DT line |
| 57 | Bedok North DTL | 184 | DT line |
| 58 | Bedok Reservoir DTL | 186 | DT line |
| 59 | Tampines DTL | 188 | DT line |
| 60 | Upper Changi DTL | 190 | DT line |
| 61 | Expo DTL | 192 | DT line |
| 62 | Promenade DTL | 120 | DT line |
| 63 | Bugis DTL | 122 | DT line |
| 64 | Rochor DTL | 124 | DT line |
| 65 | Little India DTL | 126 | DT line |
| 66 | Newton DTL | 128 | DT line |
| 67 | Stevens DTL | 130 | DT line |
| 68 | Botanic Gardens DTL | 132 | DT line |
| 69 | Tan Kah Kee DTL | 134 | DT line |
| 70 | Sixth Avenue DTL | 136 | DT line |
| 71 | King Albert Park DTL | 138 | DT line |
| 72 | Beauty World DTL | 140 | DT line |
| 73 | Hume DTL | 142 | DT line |
| 74 | Hillview DTL | 144 | DT line |
| 75 | Cashew DTL | 146 | DT line |
| 76 | Bukit Panjang DTL | 150 | DT line |
| 77 | Expo EWL | 200 | EW line |
| 78 | Changi Airport EWL | 200 | EW line |
| 79 | Pasir Ris EWL | 200 | EW line |
| 80 | Tampines EWL | 202 | EW line |
| 81 | Simei EWL | 204 | EW line |
| 82 | Tanah Merah EWL | 206 | EW line |
| 83 | Bedok EWL | 208 | EW line |
| 84 | Kembangan EWL | 210 | EW line |
| 85 | Eunos EWL | 212 | EW line |
| 86 | Paya Lebar EWL | 214 | EW line |
| 87 | Aljunied EWL | 216 | EW line |
| 88 | Kallang EWL | 218 | EW line |
| 89 | Lavender EWL | 220 | EW line |
| 90 | Bugis EWL | 222 | EW line |
| 91 | City Hall EWL | 224 | EW line |
| 92 | Raffles Place EWL | 226 | EW line |
| 93 | Tanjong Pagar EWL | 228 | EW line |
| 94 | Tiong Bahru EWL | 230 | EW line |
| 95 | Redhill EWL | 232 | EW line |
| 96 | Queenstown EWL | 234 | EW line |
| 97 | Commonwealth EWL | 236 | EW line |
| 98 | Buona Vista EWL | 238 | EW line |
| 99 | Dover EWL | 240 | EW line |
| 100 | Clementi EWL | 242 | EW line |
| 101 | Jurong East EWL | 244 | EW line |
| 102 | Changi Airport T3 | 200 | Interior (Type C) |
| 133 | Singapore Icons Promenade (Tutorial) | 1 | Tutorial (Type A footprint, international floor) |
| 103 | Jurong East NSL | 270 | NS line |
| 104 | Bukit Batok NSL | 272 | NS line |
| 105 | Bukit Gombak NSL | 274 | NS line |
| 106 | Choa Chu Kang NSL | 276 | NS line |
| 107 | Yew Tee NSL | 278 | NS line |
| 108 | Kranji NSL | 280 | NS line |
| 109 | Marsiling NSL | 282 | NS line |
| 110 | Woodlands NSL | 284 | NS line |
| 111 | Admiralty NSL | 286 | NS line |
| 112 | Sembawang NSL | 288 | NS line |
| 113 | Canberra NSL | 290 | NS line |
| 114 | Yishun NSL | 292 | NS line |
| 115 | Khatib NSL | 294 | NS line |
| 116 | Yio Chu Kang NSL | 296 | NS line |
| 117 | Ang Mo Kio NSL | 298 | NS line |
| 118 | Bishan NSL | 300 | NS line |
| 119 | Braddell NSL | 302 | NS line |
| 120 | Toa Payoh NSL | 304 | NS line |
| 121 | Novena NSL | 306 | NS line |
| 122 | Newton NSL | 308 | NS line |
| 123 | Orchard NSL | 310 | NS line |
| 124 | Somerset NSL | 312 | NS line |
| 125 | Dhoby Ghaut NSL | 314 | NS line |
| 126 | City Hall NSL | 316 | NS line |
| 127 | Raffles Place NSL | 318 | NS line |
| 128 | Marina Bay NSL | 320 | NS line |
| 129 | Marina South Pier NSL | 322 | NS line |

## International (1000–5999) — v47.00 (expanded in v52.00; Taiwan added in v57.04; China added in v58.00; counts re-verified at v56.08)

The airport maps and Changi T3 are Type C long interiors, 9600 × 800. Every international hub and dungeon room uses Type D, 4000 × 1500 with 176 pixels of walkable depth and a 50-pixel foreground. [Measured boundaries and room titles](docs/v47-international.md) are listed in progression order.

| Country block | Airport map | Hubs | Dungeon stage maps |
|---|---|---|---|
| **Malaysia** (1000–1999) | Penang Intl Airport (PEN) — was map 130 = **1000** | Penang 1001, Kedah 1002, Kuala Lumpur 1003, Melaka 1004, Johor 1005 | 1010–1069 |
| **Japan** (2000–2999) | Haneda Airport (HND) — was map 131 = **2000** | Tokyo 2001, Osaka 2004, Kyoto 2002, Fukuoka 2005, Sapporo 2003 | 2010–2069 |
| **South Korea** (3000–3999) | Incheon Intl Airport (ICN) — was map 132 = **3000** | Seoul 3001, Incheon 3004, Gyeongju 3005, Busan 3002, Jeju 3003 | 3010–3069 |
| **Taiwan** (4000–4999) | Taipei Taoyuan Intl Airport (TPE) — new in v57.04 = **4000** | Taipei 4001, Taichung 4002, Tainan 4003, Kaohsiung 4004, Hualien 4005 | 4010–4069 |
| **China** (5000–5999) | Shanghai Pudong Intl Airport (PVG) — new in v58.00 = **5000** | Shanghai 5001, Hangzhou 5002, Xi'an 5003, Chengdu 5004, Beijing 5005 | 5010–5069 |

| Dungeon | Lv | Hub (map ID) | Stage map IDs | Boss |
|---|---|---|---|---|
| KOMTAR Tower | 324 | Penang (1001) | 1010–1013 | Rogue Observation Deck Core |
| Clan Jetties | 329 | Penang (1001) | 1014–1017 | Jetty Smuggler Boss |
| Kek Lok Si Depths | 334 | Penang (1001) | 1018–1021 | Pagoda Guardian |
| Lembah Bujang — Candi Bukit Batu Pahat | 339 | Kedah (1002) | 1022–1025 | Candi Stone Guardian |
| Sungai Batu — Ancient Smeltworks | 345 | Kedah (1002) | 1026–1029 | Smeltworks Furnace Golem |
| Gunung Jerai | 350 | Kedah (1002) | 1030–1033 | Jerai Peak Spirit |
| Batu Caves | 355 | Kuala Lumpur (1003) | 1034–1037 | Cave Temple Guardian |
| Petronas Twin Towers | 361 | Kuala Lumpur (1003) | 1038–1041 | Twin Core AI |
| KL Tower | 366 | Kuala Lumpur (1003) | 1042–1045 | Broadcast Tower Warden |
| A Famosa Ruins | 371 | Melaka (1004) | 1046–1049 | Fortress Revenant |
| Jonker Night Market | 377 | Melaka (1004) | 1050–1053 | Night Market King |
| Melaka River — Straits Mosque | 382 | Melaka (1004) | 1054–1057 | River Tide Serpent |
| Kota Tinggi Falls | 387 | Johor (1005) | 1058–1061 | Falls Water Elemental |
| Gunung Ledang | 393 | Johor (1005) | 1062–1065 | Ledang Princess Shade |
| Danga Bay | 399 | Johor (1005) | 1066–1069 | Bay Carnival Boss |
| Gyeongbokgung | 403 | Seoul (3001) | 3010–3013 | Palace Gate General |
| N Seoul Tower | 408 | Seoul (3001) | 3014–3017 | Namsan Signal Wraith |
| DMZ Tunnels | 413 | Seoul (3001) | 3018–3021 | Tunnel Boring Machine |
| Songdo Central Park | 419 | Incheon (3004) | 3046–3049 | G-Tower Observation Core |
| Chinatown & Old Port | 424 | Incheon (3004) | 3050–3053 | Old Port Crane Golem |
| Wolmido Coast | 429 | Incheon (3004) | 3054–3057 | Wolmido Lighthouse Wraith |
| Bulguksa Temple | 435 | Gyeongju (3005) | 3058–3061 | Dabotap Pagoda Guardian |
| Royal Tombs & Cheomseongdae | 440 | Gyeongju (3005) | 3062–3065 | Silla Crown Tomb Warden |
| Anapji (Donggung Pond) | 445 | Gyeongju (3005) | 3066–3069 | Anapji Moon Pond Spirit |
| BIFF Square — Midnight Screening | 451 | Busan (3002) | 3022–3025 | Phantom Projectionist |
| Gamcheon Culture Village | 456 | Busan (3002) | 3026–3029 | Gamcheon Maze Keeper |
| Jagalchi Market | 461 | Busan (3002) | 3030–3033 | Jagalchi Kraken |
| Seongsan Ilchulbong | 467 | Jeju (3003) | 3034–3037 | Crater Sunrise Drake |
| Manjanggul Lava Tube | 472 | Jeju (3003) | 3038–3041 | Lava Tube Wyrm |
| Hallasan | 477 | Jeju (3003) | 3042–3045 | Hallasan Summit Spirit |
| Senso-ji Depths | 483 | Tokyo (2001) | 2010–2013 | Thunder Gate Oni |
| Akihabara Arcades | 488 | Tokyo (2001) | 2014–2017 | Arcade Cabinet Boss |
| Tokyo Skytree | 493 | Tokyo (2001) | 2018–2021 | Skytree Antenna Core |
| Dotonbori & Shinsaibashi | 499 | Osaka (2004) | 2046–2049 | Dotonbori Canal Diva |
| Osaka Castle | 504 | Osaka (2004) | 2050–2053 | Osaka Castle Keep Guardian |
| Shinsekai & Tsutenkaku | 509 | Osaka (2004) | 2054–2057 | Tsutenkaku Tower Idol |
| Fushimi Inari | 515 | Kyoto (2002) | 2022–2025 | Inari Fox Matriarch |
| Arashiyama Grove | 520 | Kyoto (2002) | 2026–2029 | Grove Bamboo Golem |
| Kinkaku-ji | 525 | Kyoto (2002) | 2030–2033 | Golden Phoenix |
| Nakasu Yatai | 531 | Fukuoka (2005) | 2058–2061 | Nakasu Yatai King |
| Canal City & Hakata | 536 | Fukuoka (2005) | 2062–2065 | Grand Canal Fountain Core |
| Ohori Park & Castle Ruins | 541 | Fukuoka (2005) | 2066–2069 | Fukuoka Castle Ruin Warden |
| Sapporo Clock Tower | 547 | Sapporo (2003) | 2034–2037 | Clockwork Curator |
| Mt Moiwa | 552 | Sapporo (2003) | 2038–2041 | Moiwa Night Panther |
| Shiroi Koibito Park — Finale | 557 | Sapporo (2003) | 2042–2045 | Grand Chocolatier (FINAL BOSS) |

| Taipei 101 & Xinyi | 563 | Taipei (4001) | 4010–4013 | The Damper Guardian |
| Shilin Night Market | 568 | Taipei (4001) | 4014–4017 | King Stinky Tofu |
| Jiufen & Shifen | 573 | Taipei (4001) | 4018–4021 | Lantern Storm Matriarch |
| Fengjia Night Market | 579 | Taichung (4002) | 4022–4025 | The Cutlet Colossus |
| Gaomei Wetlands | 584 | Taichung (4002) | 4026–4029 | Turbine Warden |
| Sun Moon Lake | 589 | Taichung (4002) | 4030–4033 | The Ghost Lake Ferry |
| Anping Old Street & Fort Zeelandia | 595 | Tainan (4003) | 4034–4037 | The Dutch Governor's Cannon |
| Chimei Museum | 600 | Tainan (4003) | 4038–4041 | The Stradivarius Revenant |
| Qigu Salt Mountain & Beimen | 605 | Tainan (4003) | 4042–4045 | The Salt Mountain Titan |
| Pier-2 & Love River | 611 | Kaohsiung (4004) | 4046–4049 | The Container Crane Golem |
| Fo Guang Shan | 616 | Kaohsiung (4004) | 4050–4053 | The Golden Pagoda Sentinel |
| Kenting & Eluanbi Lighthouse | 621 | Kaohsiung (4004) | 4054–4057 | The Eluanbi Lightkeeper |
| Qingshui Cliffs | 627 | Hualien (4005) | 4058–4061 | The Marble Cliff Face |
| Qixingtan Pebble Beach | 632 | Hualien (4005) | 4062–4065 | The Seventh Wave |
| Taroko Gorge | 637 | Hualien (4005) | 4066–4069 | Eternal Spring Warden (FINAL BOSS) |
| The Bund & Lujiazui | 643 | Shanghai (5001) | 5010–5013 | The Pearl Tyrant |
| Yu Garden & Old City | 648 | Shanghai (5001) | 5014–5017 | The Grand Rockery King |
| Zhujiajiao Water Town | 653 | Shanghai (5001) | 5018–5021 | The Fangsheng Bridge Keeper |
| West Lake | 659 | Hangzhou (5002) | 5022–5025 | The Leifeng Pagoda Warden |
| Longjing Tea Fields | 664 | Hangzhou (5002) | 5026–5029 | The First Tea Bush |
| Suzhou Gardens & Canals | 669 | Hangzhou (5002) | 5030–5033 | The Moon Gate Keeper |
| Terracotta Army | 675 | Xi'an (5003) | 5034–5037 | The First Emperor's Captain |
| City Wall & Bell Tower | 680 | Xi'an (5003) | 5038–5041 | The Bell of Eternal Dusk |
| Mount Hua | 685 | Xi'an (5003) | 5042–5045 | The Plank Path Serpent |
| Panda Base | 691 | Chengdu (5004) | 5046–5049 | The Bamboo Grove Elder |
| Leshan Giant Buddha & Mount Emei | 696 | Chengdu (5004) | 5050–5053 | The River Buddha's Shadow |
| Jiuzhaigou | 701 | Chengdu (5004) | 5054–5057 | The Fifth Lake Dragon |
| Forbidden City | 707 | Beijing (5005) | 5058–5061 | The Meridian Gatekeeper |
| Summer Palace | 712 | Beijing (5005) | 5062–5065 | The Longevity Hill Matriarch |
| Great Wall — Mutianyu | 717 | Beijing (5005) | 5066–5069 | The Wall Warden (FINAL BOSS) |

**Airport renumbering in v46.00:** PEN 130 → **1000**, HND 131 → **2000**, ICN 132 → **3000**, with a one-time save migration (`{130: 1000, 131: 2000, 132: 3000}`). After the move, 130–132 are retired.

**Free space:** Singapore's next free IDs continue from 134 within 1–999 (skipping retired; 133 was taken by the Tutorial Promenade in v50.00). Each country block has ~920 spare IDs — new hubs/dungeons for a country take the next free IDs inside its block, dungeon stage blocks stay 4-consecutive.
