// Downtown Line forks (v40.00 rebuild). The v31 grey-box DTL was scrapped
// and rebuilt fresh: every record carries an explicit line + branch.
// West fork (IDs 62-76, Lv120-150) starts at Promenade DTL via Bayfront's
// west portal. East fork (IDs kept, 45-61, Lv160-192) starts at Downtown,
// entered only via Bayfront's east portal after the west fork is cleared
// and the player reaches Lv160. All fork backgrounds are BLANK
// (blankBackground: true, no panorama/thumbnail assets) until the art pass.
// v42.00: Promenade DTL (id 62) is the first fork map to receive its art —
// it no longer carries blankBackground and loads its panorama/thumbnail;
// the other 31 fork maps stay blank.
// v42.02: DTL batch 1 — Bugis (63), Rochor (64), Little India DTL (65) and
// Newton (66) receive their art the same way; the other 27 fork maps stay
// blank. Bugis's third landmark is now "Bugis+" (xxRome's call).
// v42.03: DTL West loop completed — Stevens (67), Botanic Gardens DTL (68),
// Tan Kah Kee (69), Sixth Avenue (70), King Albert Park (71), Beauty World
// (72), Hume (73), Hillview (74), Cashew (75) and Bukit Panjang (76) receive
// their art the same way; all 15 West fork maps are now live and exactly
// the 17 East fork maps stay blank.
// v42.04: DTL East loop completed — Downtown (45), Telok Ayer (46),
// Chinatown DTL (47), Fort Canning (48), Bencoolen (49), Jalan Besar (50),
// Bendemeer (51), Geylang Bahru (52), Mattar (53), MacPherson DTL (54),
// Ubi (55), Kaki Bukit (56), Bedok North (57), Bedok Reservoir (58),
// Tampines (59), Upper Changi (60) and Expo (61) receive their art the
// same way; all 32 DTL fork maps are now live and no fork map is blank.
// v42.19: Type B drops from 6 platform levels to 5 (dtlMapSizes) — the
// thirteen Type B fork records lose their top row, and each gains a
// coinCount pin (120; Tampines 95) so district() preserves its exact
// coin count across the row removal. Type A records are untouched.
// v42.37: platform-layout rollout Batch 3 — the fifteen West records
// join the v42.33 pilot spec: each carries platformSpacing 185,
// layoutPilot, layoutRollout:3 and a platformLevels pin (Type A 3 /
// Type B 4) with seeded rows frozen as data (mulberry32 seeded from
// the stage id, validated through district(); generator:
// mobhp-work/gen-v42.37-layouts.mjs). Coin pickups are removed on
// all fifteen (the Type B coinCount pins stay, ignored at build);
// chests and the single-elite rule are preserved. Bugis (63) is
// town:true — it takes town-style rows at the 185 campaign spacing
// with a single-segment top tier so its single marketLane elite
// survives (the v42.36 unauthored-elite town treatment). The East
// records are untouched (Batch 4).
// v42.38: platform-layout rollout Batch 4 — the sixteen East
// records (ids 45-60) join the pilot spec the same way, which
// COMPLETES the rollout: every map in the game now builds on the
// new layouts and coin pickups are gone game-wide. Each East
// record carries platformSpacing 185, layoutPilot, layoutRollout:4
// and a platformLevels pin (Type A 3 / Type B 4) with seeded rows
// frozen as data (mulberry32 seeded from the stage id, validated
// through district(); generator: mobhp-work/gen-v42.38-layouts.mjs).
// Coin pickups are removed on all sixteen (the Type B coinCount
// pins stay, ignored at build); chests and the single-elite rule
// are preserved. Tampines (59) is the fork's safe hub (town:true,
// safeHub:true, no mobs): it keeps its existing first row verbatim
// as its single tier at the new spacing, and its rest node, shops
// and exits stay at ground, byte-identical.
// v42.39: WEST ROSTER REDESIGNED (xxRome, via the EWL Expansion chat) —
// the placeholder names and the shared "placeholder-cube" skin are gone.
// Every west map now follows the pairing rule: species 1 is a human chibi
// themed to the station, species 2 is an object closely related to that
// chibi (their tool/cart/belongings), and the boss is its own themed
// design. Skins are per-map <bg>-west-1/-2/-boss.
// v42.40: EAST ROSTER REDESIGNED the same way — the v31 carry-over
// identities are replaced by chibi + related-object pairs on all 16 east
// combat maps (Tampines stays a mob-free hub), with new art installed in
// place under the existing <bg>-east-1/-2/-boss skins.
export const dtlWestAreas=Object.freeze([
  {
    "id": 62,
    "name": "Promenade DTL",
    "code": "DT15",
    "level": 120,
    "line": "DT",
    "branch": "west",
    "bg": "promenade-dtl",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "plaza",
    "quota": 24,
    "hp": 548416,
    "bossHP": 32904960,
    "species": [
      "Flyer Ticket Usher",
      "Golden Ticket Trolley"
    ],
    "boss": "Fountain of Wealth Golem",
    "landmarks": [
      "Suntec City",
      "Fountain of Wealth",
      "Singapore Flyer"
    ],
    "rows": [
      [
        4,
        26,
        30,
        44,
        47,
        69,
        73,
        93
      ],
      [
        7,
        22,
        26,
        43,
        46,
        68,
        72,
        91
      ],
      [
        5,
        24,
        28,
        53,
        59,
        86
      ],
      [
        7,
        26,
        29,
        46,
        50,
        69
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "promenade-dtl-west-1",
      "promenade-dtl-west-2"
    ],
    "guardian": "promenade-dtl-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 4,
    "town": false,
    "safeHub": false
  },
  {
    "id": 63,
    "name": "Bugis",
    "code": "DT14",
    "level": 122,
    "line": "DT",
    "branch": "west",
    "bg": "bugis",
    "length": 4000,
    "mapSize": "A",
    "theme": "bazaar",
    "quota": 24,
    "hp": 580648,
    "bossHP": 34838880,
    "species": [
      "Bazaar Stall Keeper",
      "Bazaar Clothes Rack"
    ],
    "boss": "Bugis Bag Colossus",
    "landmarks": [
      "Bugis Junction",
      "Bugis Street Market",
      "Bugis+"
    ],
    "rows": [
      [
        3,
        41,
        44,
        81
      ],
      [
        5,
        43,
        49,
        91
      ],
      [
        18,
        73
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "bugis-west-1",
      "bugis-west-2"
    ],
    "guardian": "bugis-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 3,
    "town": true,
    "safeHub": false
  },
  {
    "id": 64,
    "name": "Rochor",
    "code": "DT13",
    "level": 124,
    "line": "DT",
    "branch": "west",
    "bg": "rochor",
    "length": 4000,
    "mapSize": "A",
    "theme": "heritage",
    "quota": 24,
    "hp": 614261,
    "bossHP": 36855660,
    "species": [
      "Sim Lim Tech Geek",
      "Geek's PC Tower"
    ],
    "boss": "Rochor Block Golem",
    "landmarks": [
      "Sim Lim Square",
      "LASALLE College of the Arts",
      "Rochor Centre"
    ],
    "rows": [
      [
        3,
        19,
        22,
        46,
        49,
        67,
        73,
        93
      ],
      [
        4,
        24,
        28,
        45,
        49,
        68,
        71,
        90
      ],
      [
        7,
        20,
        28,
        41,
        48,
        68,
        73,
        92
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "rochor-west-1",
      "rochor-west-2"
    ],
    "guardian": "rochor-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 3,
    "town": false,
    "safeHub": false
  },
  {
    "id": 65,
    "name": "Little India DTL",
    "code": "DT12",
    "level": 126,
    "line": "DT",
    "branch": "west",
    "bg": "little-india-dtl",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "bazaar",
    "quota": 24,
    "hp": 649293,
    "bossHP": 38957580,
    "species": [
      "Garland Seller",
      "Garland Flower Cart"
    ],
    "boss": "Temple Gopuram Golem",
    "landmarks": [
      "Mustafa Centre",
      "Little India Arcade",
      "Sri Srinivasa Perumal Temple"
    ],
    "rows": [
      [
        4,
        26,
        29,
        45,
        48,
        69,
        72,
        92
      ],
      [
        4,
        21,
        28,
        48,
        54,
        72,
        76,
        93
      ],
      [
        3,
        21,
        24,
        40,
        47,
        67,
        73,
        89
      ],
      [
        5,
        26,
        30,
        51,
        55,
        76
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "little-india-dtl-west-1",
      "little-india-dtl-west-2"
    ],
    "guardian": "little-india-dtl-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 4,
    "town": false,
    "safeHub": false
  },
  {
    "id": 66,
    "name": "Newton",
    "code": "DT11",
    "level": 128,
    "line": "DT",
    "branch": "west",
    "bg": "newton",
    "length": 4000,
    "mapSize": "A",
    "theme": "market",
    "quota": 24,
    "hp": 685783,
    "bossHP": 41146980,
    "species": [
      "Newton Hawker Chef",
      "Hawker Charcoal Grill"
    ],
    "boss": "Chilli Crab Pot Colossus",
    "landmarks": [
      "Newton Food Centre",
      "Newton Circus",
      "Emerald Hill"
    ],
    "rows": [
      [
        6,
        20,
        24,
        44,
        47,
        67,
        72,
        93
      ],
      [
        7,
        22,
        25,
        45,
        50,
        69,
        75,
        92
      ],
      [
        5,
        22,
        28,
        46,
        50,
        67,
        74,
        92
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "newton-west-1",
      "newton-west-2"
    ],
    "guardian": "newton-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 3,
    "town": false,
    "safeHub": false
  },
  {
    "id": 67,
    "name": "Stevens",
    "code": "DT10",
    "level": 130,
    "line": "DT",
    "branch": "west",
    "bg": "stevens",
    "length": 4000,
    "mapSize": "A",
    "theme": "walkway",
    "quota": 24,
    "hp": 723771,
    "bossHP": 43426260,
    "species": [
      "Country Club Golfer",
      "Golfer's Bag Cart"
    ],
    "boss": "Country Club Trophy Golem",
    "landmarks": [
      "Singapore Island Country Club",
      "Raffles Town Club",
      "Tanglin Community Club"
    ],
    "rows": [
      [
        4,
        21,
        26,
        42,
        45,
        68,
        72,
        90
      ],
      [
        4,
        19,
        22,
        39,
        46,
        61,
        66,
        90
      ],
      [
        6,
        25,
        32,
        46,
        49,
        65,
        69,
        90
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "stevens-west-1",
      "stevens-west-2"
    ],
    "guardian": "stevens-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 3,
    "town": false,
    "safeHub": false
  },
  {
    "id": 68,
    "name": "Botanic Gardens DTL",
    "code": "DT9",
    "level": 132,
    "line": "DT",
    "branch": "west",
    "bg": "botanic-dtl",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "park",
    "quota": 24,
    "hp": 763295,
    "bossHP": 45797700,
    "species": [
      "Orchid Gardener",
      "Gardener's Wheelbarrow"
    ],
    "boss": "Bandstand Orchid Treant",
    "landmarks": [
      "Jacob Ballas Children's Garden",
      "Singapore Botanic Gardens Bandstand",
      "National Orchid Garden"
    ],
    "rows": [
      [
        7,
        25,
        31,
        52,
        55,
        71,
        73,
        90
      ],
      [
        6,
        21,
        29,
        47,
        53,
        70,
        73,
        92
      ],
      [
        6,
        18,
        24,
        42,
        49,
        67,
        72,
        89
      ],
      [
        5,
        34,
        38,
        64
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "botanic-dtl-west-1",
      "botanic-dtl-west-2"
    ],
    "guardian": "botanic-dtl-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 4,
    "town": false,
    "safeHub": false
  },
  {
    "id": 69,
    "name": "Tan Kah Kee",
    "code": "DT8",
    "level": 134,
    "line": "DT",
    "branch": "west",
    "bg": "tan-kah-kee",
    "length": 4000,
    "mapSize": "A",
    "theme": "campus",
    "quota": 24,
    "hp": 804397,
    "bossHP": 48263820,
    "species": [
      "Hwa Chong Student",
      "Student's Trolley School Bag"
    ],
    "boss": "Clock Tower Scholar Golem",
    "landmarks": [
      "Hwa Chong Institution",
      "Nanyang Girls' High School",
      "Coronation Plaza"
    ],
    "rows": [
      [
        5,
        22,
        26,
        42,
        45,
        63,
        66,
        89
      ],
      [
        7,
        21,
        26,
        45,
        48,
        65,
        71,
        92
      ],
      [
        7,
        22,
        28,
        48,
        53,
        74,
        80,
        93
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "tan-kah-kee-west-1",
      "tan-kah-kee-west-2"
    ],
    "guardian": "tan-kah-kee-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 3,
    "town": false,
    "safeHub": false
  },
  {
    "id": 70,
    "name": "Sixth Avenue",
    "code": "DT7",
    "level": 136,
    "line": "DT",
    "branch": "west",
    "bg": "sixth-avenue",
    "length": 4000,
    "mapSize": "A",
    "theme": "street",
    "quota": 24,
    "hp": 847117,
    "bossHP": 50827020,
    "species": [
      "Saddle Club Rider",
      "Rider's Saddle Stand"
    ],
    "boss": "Grand Horse Statue Golem",
    "landmarks": [
      "Sixth Avenue Centre",
      "Hollandse Club",
      "Bukit Timah Saddle Club"
    ],
    "rows": [
      [
        4,
        19,
        23,
        41,
        48,
        69,
        73,
        92
      ],
      [
        6,
        23,
        31,
        50,
        55,
        70,
        72,
        91
      ],
      [
        3,
        19,
        25,
        46,
        51,
        66,
        73,
        89
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "sixth-avenue-west-1",
      "sixth-avenue-west-2"
    ],
    "guardian": "sixth-avenue-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 3,
    "town": false,
    "safeHub": false
  },
  {
    "id": 71,
    "name": "King Albert Park",
    "code": "DT6",
    "level": 138,
    "line": "DT",
    "branch": "west",
    "bg": "king-albert-park",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "railway",
    "quota": 24,
    "hp": 891496,
    "bossHP": 53489760,
    "species": [
      "Heritage Train Conductor",
      "Conductor's Signal Lantern"
    ],
    "boss": "Station Locomotive Golem",
    "landmarks": [
      "King Albert Park Building",
      "Bukit Timah Railway Station",
      "Rail Corridor"
    ],
    "rows": [
      [
        4,
        20,
        26,
        47,
        50,
        67,
        71,
        93
      ],
      [
        3,
        20,
        26,
        47,
        50,
        70,
        74,
        91
      ],
      [
        3,
        26,
        33,
        56,
        62,
        89
      ],
      [
        6,
        35,
        41,
        71
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "king-albert-park-west-1",
      "king-albert-park-west-2"
    ],
    "guardian": "king-albert-park-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 4,
    "town": false,
    "safeHub": false
  },
  {
    "id": 72,
    "name": "Beauty World",
    "code": "DT5",
    "level": 140,
    "line": "DT",
    "branch": "west",
    "bg": "beauty-world",
    "length": 4000,
    "mapSize": "A",
    "theme": "market",
    "quota": 24,
    "hp": 937577,
    "bossHP": 56254620,
    "species": [
      "Beauty Salon Stylist",
      "Stylist's Salon Trolley"
    ],
    "boss": "Vanity Mirror Colossus",
    "landmarks": [
      "Beauty World Centre",
      "Cheong Chin Nam Road",
      "Bukit Timah Market & Food Centre"
    ],
    "rows": [
      [
        7,
        28,
        31,
        48,
        52,
        70,
        74,
        91
      ],
      [
        4,
        23,
        29,
        44,
        50,
        65,
        68,
        90
      ],
      [
        4,
        20,
        25,
        44,
        51,
        67,
        71,
        89
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "beauty-world-west-1",
      "beauty-world-west-2"
    ],
    "guardian": "beauty-world-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 3,
    "town": false,
    "safeHub": false
  },
  {
    "id": 73,
    "name": "Hume",
    "code": "DT4",
    "level": 142,
    "line": "DT",
    "branch": "west",
    "bg": "hume",
    "length": 4000,
    "mapSize": "A",
    "theme": "kampong",
    "quota": 24,
    "hp": 985401,
    "bossHP": 59124060,
    "species": [
      "Heritage Firefighter",
      "Firefighter's Hose Cart"
    ],
    "boss": "Old Fire Engine Golem",
    "landmarks": [
      "Former Bukit Timah Fire Station",
      "Dairy Farm Nature Park",
      "Hume Avenue"
    ],
    "rows": [
      [
        5,
        27,
        30,
        45,
        49,
        70,
        73,
        89
      ],
      [
        4,
        21,
        26,
        45,
        51,
        73,
        78,
        93
      ],
      [
        5,
        20,
        24,
        45,
        49,
        64,
        69,
        90
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "hume-west-1",
      "hume-west-2"
    ],
    "guardian": "hume-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 3,
    "town": false,
    "safeHub": false
  },
  {
    "id": 74,
    "name": "Hillview",
    "code": "DT3",
    "level": 144,
    "line": "DT",
    "branch": "west",
    "bg": "hillview",
    "length": 4000,
    "mapSize": "A",
    "theme": "park",
    "quota": 24,
    "hp": 1035012,
    "bossHP": 62100720,
    "species": [
      "Rail Mall Cyclist",
      "Cyclist's Cargo Bicycle"
    ],
    "boss": "Quarry Rock Golem",
    "landmarks": [
      "The Rail Mall",
      "HillV2",
      "Bukit Batok Nature Park"
    ],
    "rows": [
      [
        6,
        26,
        29,
        45,
        51,
        67,
        70,
        92
      ],
      [
        7,
        28,
        31,
        47,
        53,
        68,
        73,
        90
      ],
      [
        6,
        23,
        29,
        47,
        51,
        64,
        71,
        91
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "hillview-west-1",
      "hillview-west-2"
    ],
    "guardian": "hillview-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 3,
    "town": false,
    "safeHub": false
  },
  {
    "id": 75,
    "name": "Cashew",
    "code": "DT2",
    "level": 146,
    "line": "DT",
    "branch": "west",
    "bg": "cashew",
    "length": 4000,
    "mapSize": "A",
    "theme": "garden",
    "quota": 24,
    "hp": 1086453,
    "bossHP": 65187180,
    "species": [
      "Pond Fisherman",
      "Fisherman's Rowboat"
    ],
    "boss": "Pang Sua Boardwalk Golem",
    "landmarks": [
      "Zhenghua Park",
      "Pang Sua Pond",
      "Bukit Panjang Park"
    ],
    "rows": [
      [
        4,
        21,
        26,
        49,
        52,
        70,
        75,
        91
      ],
      [
        4,
        21,
        25,
        41,
        48,
        69,
        74,
        93
      ],
      [
        6,
        22,
        28,
        47,
        51,
        67,
        73,
        91
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "cashew-west-1",
      "cashew-west-2"
    ],
    "guardian": "cashew-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 3,
    "town": false,
    "safeHub": false
  },
  {
    "id": 76,
    "name": "Bukit Panjang",
    "code": "DT1",
    "level": 150,
    "line": "DT",
    "branch": "west",
    "bg": "bukit-panjang",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "mall",
    "quota": 24,
    "hp": 1195000,
    "bossHP": 71700000,
    "species": [
      "LRT Station Attendant",
      "Attendant's Ticket Gate"
    ],
    "boss": "LRT Train Golem",
    "landmarks": [
      "Hillion Mall",
      "Bukit Panjang Plaza",
      "Bukit Panjang LRT"
    ],
    "rows": [
      [
        7,
        24,
        29,
        43,
        47,
        66,
        70,
        91
      ],
      [
        4,
        23,
        29,
        42,
        49,
        67,
        74,
        91
      ],
      [
        5,
        23,
        29,
        47,
        52,
        67,
        74,
        89
      ],
      [
        6,
        24,
        28,
        53,
        59,
        80
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "bukit-panjang-west-1",
      "bukit-panjang-west-2"
    ],
    "guardian": "bukit-panjang-west-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 3,
    "platformLevels": 4,
    "town": false,
    "safeHub": false
  }
])
export const dtlEastAreas=Object.freeze([
  {
    "id": 45,
    "name": "Downtown",
    "code": "DT17",
    "level": 160,
    "bg": "downtown",
    "length": 4000,
    "mapSize": "A",
    "theme": "digital",
    "quota": 24,
    "hp": 1501525,
    "bossHP": 90091500,
    "species": [
      "CBD Banker",
      "Banker's Briefcase Trolley"
    ],
    "boss": "Financial Tower Golem",
    "landmarks": [
      "Marina Bay Financial Centre",
      "Asia Square",
      "One Raffles Quay"
    ],
    "rows": [
      [
        6,
        24,
        27,
        45,
        52,
        70,
        75,
        93
      ],
      [
        4,
        19,
        23,
        40,
        47,
        62,
        68,
        91
      ],
      [
        7,
        22,
        29,
        48,
        52,
        72,
        77,
        92
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "downtown-east-1",
      "downtown-east-2"
    ],
    "guardian": "downtown-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 3,
    "town": false,
    "line": "DT",
    "branch": "east",
  },
  {
    "id": 46,
    "name": "Telok Ayer",
    "code": "DT18",
    "level": 162,
    "bg": "telok-ayer",
    "length": 4000,
    "mapSize": "A",
    "theme": "heritage",
    "quota": 24,
    "hp": 1569228,
    "bossHP": 94153680,
    "species": [
      "Satay Master",
      "Satay Master's Grill"
    ],
    "boss": "Temple Guardian Golem",
    "landmarks": [
      "Thian Hock Keng Temple",
      "Nagore Dargah",
      "Lau Pa Sat"
    ],
    "rows": [
      [
        6,
        21,
        25,
        44,
        49,
        66,
        71,
        91
      ],
      [
        5,
        20,
        22,
        40,
        47,
        63,
        69,
        89
      ],
      [
        7,
        20,
        27,
        42,
        48,
        66,
        72,
        91
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "telok-ayer-east-1",
      "telok-ayer-east-2"
    ],
    "guardian": "telok-ayer-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 3,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 47,
    "name": "Chinatown DTL",
    "code": "DT19",
    "level": 164,
    "bg": "chinatown-dtl",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "heritage",
    "quota": 24,
    "hp": 1639174,
    "bossHP": 98350440,
    "species": [
      "Lion Dance Performer",
      "Lion Dance Drum"
    ],
    "boss": "Golden Lion Colossus",
    "landmarks": [
      "People’s Park Complex",
      "Chinatown Complex",
      "Buddha Tooth Relic Temple"
    ],
    "rows": [
      [
        3,
        22,
        25,
        47,
        50,
        70,
        74,
        90
      ],
      [
        7,
        24,
        28,
        47,
        54,
        70,
        73,
        93
      ],
      [
        3,
        27,
        31,
        53,
        60,
        84
      ],
      [
        4,
        30,
        36,
        60
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "chinatown-dtl-east-1",
      "chinatown-dtl-east-2"
    ],
    "guardian": "chinatown-dtl-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 4,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 48,
    "name": "Fort Canning",
    "code": "DT20",
    "level": 166,
    "bg": "fort-canning",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "park",
    "quota": 24,
    "hp": 1711411,
    "bossHP": 102684660,
    "species": [
      "Fort Artillery Soldier",
      "Soldier's Cannon"
    ],
    "boss": "Fort Gate Stone Golem",
    "landmarks": [
      "Fort Canning Gate",
      "Battlebox",
      "Fort Canning Lighthouse"
    ],
    "rows": [
      [
        3,
        18,
        20,
        39,
        42,
        64,
        69,
        89
      ],
      [
        6,
        25,
        30,
        50,
        54,
        71,
        75,
        90
      ],
      [
        6,
        30,
        37,
        63,
        70,
        89
      ],
      [
        5,
        36,
        43,
        69
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "fort-canning-east-1",
      "fort-canning-east-2"
    ],
    "guardian": "fort-canning-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 4,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 49,
    "name": "Bencoolen",
    "code": "DT21",
    "level": 168,
    "bg": "bencoolen",
    "length": 4000,
    "mapSize": "A",
    "theme": "plaza",
    "quota": 24,
    "hp": 1785990,
    "bossHP": 107159400,
    "species": [
      "NAFA Art Student",
      "Art Student's Easel"
    ],
    "boss": "Sketchbook Colossus",
    "landmarks": [
      "NAFA",
      "Bencoolen Mosque",
      "Sunshine Plaza"
    ],
    "rows": [
      [
        3,
        26,
        29,
        47,
        50,
        72,
        77,
        93
      ],
      [
        3,
        21,
        24,
        39,
        45,
        65,
        71,
        92
      ],
      [
        3,
        18,
        23,
        40,
        47,
        66,
        71,
        89
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "bencoolen-east-1",
      "bencoolen-east-2"
    ],
    "guardian": "bencoolen-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 3,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 50,
    "name": "Jalan Besar",
    "code": "DT22",
    "level": 170,
    "bg": "jalan-besar",
    "length": 4000,
    "mapSize": "A",
    "theme": "digital",
    "quota": 24,
    "hp": 1862958,
    "bossHP": 111777480,
    "species": [
      "Electrician",
      "Electrician's Cable Spool"
    ],
    "boss": "Circuit Breaker Golem",
    "landmarks": [
      "Sim Lim Tower",
      "Berseh Food Centre",
      "Conserved shophouses"
    ],
    "rows": [
      [
        4,
        19,
        23,
        42,
        48,
        69,
        74,
        91
      ],
      [
        6,
        28,
        33,
        49,
        56,
        70,
        75,
        93
      ],
      [
        6,
        25,
        33,
        47,
        54,
        71,
        74,
        92
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "jalan-besar-east-1",
      "jalan-besar-east-2"
    ],
    "guardian": "jalan-besar-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 3,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 51,
    "name": "Bendemeer",
    "code": "DT23",
    "level": 172,
    "bg": "bendemeer",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "market",
    "quota": 24,
    "hp": 1942367,
    "bossHP": 116542020,
    "species": [
      "Stadium Footballer",
      "Footballer's Ball Trolley"
    ],
    "boss": "Floodlight Golem",
    "landmarks": [
      "Aperia Mall",
      "Jalan Besar Stadium",
      "Kwong Wai Shiu Hospital"
    ],
    "rows": [
      [
        3,
        25,
        28,
        49,
        53,
        73,
        77,
        93
      ],
      [
        4,
        20,
        23,
        45,
        51,
        69,
        76,
        91
      ],
      [
        6,
        20,
        27,
        43,
        49,
        66,
        72,
        92
      ],
      [
        7,
        25,
        28,
        54,
        60,
        81
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "bendemeer-east-1",
      "bendemeer-east-2"
    ],
    "guardian": "bendemeer-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 4,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 52,
    "name": "Geylang Bahru",
    "code": "DT24",
    "level": 174,
    "bg": "geylang-bahru",
    "length": 4000,
    "mapSize": "A",
    "theme": "riverside",
    "quota": 24,
    "hp": 2024267,
    "bossHP": 121456020,
    "species": [
      "Market Fishmonger",
      "Fishmonger's Ice Cart"
    ],
    "boss": "Kallang River Crab Golem",
    "landmarks": [
      "Geylang Bahru Market and Food Centre",
      "GB Point",
      "Kallang River"
    ],
    "rows": [
      [
        6,
        25,
        28,
        44,
        48,
        65,
        70,
        92
      ],
      [
        3,
        22,
        27,
        45,
        51,
        69,
        76,
        93
      ],
      [
        4,
        20,
        25,
        43,
        49,
        64,
        70,
        90
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "geylang-bahru-east-1",
      "geylang-bahru-east-2"
    ],
    "guardian": "geylang-bahru-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 3,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 53,
    "name": "Mattar",
    "code": "DT25",
    "level": 176,
    "bg": "mattar",
    "length": 4000,
    "mapSize": "A",
    "theme": "street",
    "quota": 24,
    "hp": 2108708,
    "bossHP": 126522480,
    "species": [
      "Mattar Grocer",
      "Grocer's Veggie Handcart"
    ],
    "boss": "Bell Tower Golem",
    "landmarks": [
      "Masjid Sallim Mattar",
      "Church of St Stephen",
      "MacPherson Mall"
    ],
    "rows": [
      [
        4,
        21,
        27,
        49,
        54,
        74,
        78,
        93
      ],
      [
        5,
        22,
        25,
        45,
        49,
        68,
        73,
        90
      ],
      [
        6,
        27,
        32,
        47,
        51,
        69,
        75,
        89
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "mattar-east-1",
      "mattar-east-2"
    ],
    "guardian": "mattar-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 3,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 54,
    "name": "MacPherson DTL",
    "code": "DT26",
    "level": 178,
    "bg": "macpherson-dtl",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "railway",
    "quota": 24,
    "hp": 2195743,
    "bossHP": 131744580,
    "species": [
      "Circuit Road Hawker",
      "Hawker's Noodle Cart"
    ],
    "boss": "Community Lantern Golem",
    "landmarks": [
      "MacPherson Community Club",
      "Circuit Road Market",
      "MacPherson MRT interchange"
    ],
    "rows": [
      [
        4,
        22,
        26,
        47,
        49,
        67,
        72,
        89
      ],
      [
        7,
        30,
        37,
        61,
        67,
        89
      ],
      [
        7,
        26,
        30,
        47,
        53,
        69,
        75,
        90
      ],
      [
        5,
        31,
        37,
        58,
        62,
        80
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "macpherson-dtl-east-1",
      "macpherson-dtl-east-2"
    ],
    "guardian": "macpherson-dtl-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 4,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 55,
    "name": "Ubi",
    "code": "DT27",
    "level": 180,
    "bg": "ubi",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "railway",
    "quota": 24,
    "hp": 2285424,
    "bossHP": 137125440,
    "species": [
      "Ubi Car Mechanic",
      "Mechanic's Tyre Cart"
    ],
    "boss": "Engine Block Titan",
    "landmarks": [
      "Automobile Megamart",
      "Ubi Car Mall",
      "Kampong Ubi Industrial Estate"
    ],
    "rows": [
      [
        5,
        23,
        28,
        44,
        49,
        68,
        74,
        93
      ],
      [
        6,
        24,
        29,
        44,
        52,
        69,
        74,
        93
      ],
      [
        4,
        19,
        26,
        42,
        48,
        64,
        70,
        89
      ],
      [
        7,
        24,
        30,
        51,
        58,
        81
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "ubi-east-1",
      "ubi-east-2"
    ],
    "guardian": "ubi-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 4,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 56,
    "name": "Kaki Bukit",
    "code": "DT28",
    "level": 182,
    "bg": "kaki-bukit",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "digital",
    "quota": 24,
    "hp": 2377803,
    "bossHP": 142668180,
    "species": [
      "Techpark Engineer",
      "Engineer's Server Rack"
    ],
    "boss": "Mainframe Colossus",
    "landmarks": [
      "Kaki Bukit Techpark",
      "Eunos Techpark",
      "TechView"
    ],
    "rows": [
      [
        5,
        24,
        29,
        46,
        50,
        70,
        76,
        92
      ],
      [
        7,
        27,
        32,
        48,
        51,
        69,
        73,
        89
      ],
      [
        3,
        18,
        24,
        43,
        47,
        61,
        68,
        89
      ],
      [
        3,
        38,
        44,
        71
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "kaki-bukit-east-1",
      "kaki-bukit-east-2"
    ],
    "guardian": "kaki-bukit-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 4,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 57,
    "name": "Bedok North",
    "code": "DT29",
    "level": 184,
    "bg": "bedok-north",
    "length": 4000,
    "mapSize": "A",
    "theme": "street",
    "quota": 24,
    "hp": 2472933,
    "bossHP": 148375980,
    "species": [
      "Bedok Courier Cyclist",
      "Courier's Cargo Bicycle"
    ],
    "boss": "HDB Block Golem",
    "landmarks": [
      "Bedok Town Park",
      "Bedok North MRT entrance",
      "Bedok North housing estate"
    ],
    "rows": [
      [
        5,
        26,
        31,
        51,
        54,
        67,
        72,
        92
      ],
      [
        4,
        19,
        26,
        48,
        54,
        73,
        77,
        93
      ],
      [
        7,
        21,
        27,
        41,
        48,
        69,
        73,
        93
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "bedok-north-east-1",
      "bedok-north-east-2"
    ],
    "guardian": "bedok-north-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 3,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 58,
    "name": "Bedok Reservoir",
    "code": "DT30",
    "level": 186,
    "bg": "bedok-reservoir",
    "length": 4000,
    "mapSize": "A",
    "theme": "water",
    "quota": 24,
    "hp": 2570867,
    "bossHP": 154252020,
    "species": [
      "Reservoir Kayaker",
      "Kayaker's Kayak"
    ],
    "boss": "Wakeboard Buoy Colossus",
    "landmarks": [
      "Bedok Reservoir Park",
      "Forest Adventure",
      "PAssion WaVe"
    ],
    "rows": [
      [
        5,
        22,
        28,
        42,
        45,
        65,
        71,
        91
      ],
      [
        6,
        25,
        32,
        48,
        52,
        68,
        74,
        92
      ],
      [
        6,
        22,
        27,
        45,
        50,
        70,
        75,
        89
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "bedok-reservoir-east-1",
      "bedok-reservoir-east-2"
    ],
    "guardian": "bedok-reservoir-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 3,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 59,
    "name": "Tampines",
    "code": "DT32",
    "level": 188,
    "bg": "tampines",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 95,
    "theme": "mall",
    "quota": 0,
    "hp": 0,
    "bossHP": 0,
    "species": [],
    "boss": null,
    "landmarks": [
      "Tampines Mall",
      "Our Tampines Hub",
      "Tampines 1"
    ],
    "rows": [
      [
        7,
        45,
        55,
        93
      ]
    ],
    "styles": [],
    "skins": [],
    "guardian": null,
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 1,
    "town": true,
    "safeHub": true,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 60,
    "name": "Upper Changi",
    "code": "DT34",
    "level": 190,
    "bg": "upper-changi",
    "length": 4000,
    "mapSize": "A",
    "theme": "digital",
    "quota": 24,
    "hp": 2775368,
    "bossHP": 166522080,
    "species": [
      "SUTD Student Inventor",
      "Inventor's Prototype Drone"
    ],
    "boss": "Campus Pillar Golem",
    "landmarks": [
      "SUTD campus",
      "Changi Bethany Church",
      "SUTD Sports Centre"
    ],
    "rows": [
      [
        5,
        21,
        27,
        49,
        53,
        73,
        77,
        93
      ],
      [
        7,
        25,
        28,
        44,
        51,
        71,
        78,
        91
      ],
      [
        7,
        26,
        32,
        52,
        59,
        71,
        78,
        93
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "upper-changi-east-1",
      "upper-changi-east-2"
    ],
    "guardian": "upper-changi-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 4,
    "platformLevels": 3,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  },
  {
    "id": 61,
    "name": "Expo",
    "code": "DT35",
    "level": 192,
    "bg": "expo",
    "length": 4000,
    "mapSize": "B",
    "coinCount": 120,
    "theme": "plaza",
    "quota": 24,
    "hp": 2882044,
    "bossHP": 172922640,
    "species": [
      "Expo Exhibition Staff",
      "Uptron Master's Certificate"
    ],
    "boss": "EXPO Hall Colossus",
    "landmarks": [
      "Singapore EXPO",
      "Changi City Point",
      "Changi Business Park"
    ],
    "rows": [
      [
        3,
        23,
        27,
        46,
        48,
        72,
        75,
        91
      ],
      [
        3,
        20,
        23,
        42,
        47,
        66,
        72,
        89
      ],
      [
        7,
        24,
        27,
        42,
        49,
        69,
        77,
        92
      ],
      [
        7,
        28,
        36,
        55,
        60,
        81
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "expo-east-1",
      "expo-east-2"
    ],
    "guardian": "expo-east-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "platformLevels": 4,
    "town": false,
    "safeHub": false,
    "line": "DT",
    "branch": "east"
  }
])
export const dtlEndLevel=dtlEastAreas.at(-1).level+2
