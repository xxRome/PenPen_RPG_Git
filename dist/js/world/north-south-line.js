// PenPen Quest — North South Line (NSL) campaign records, v44.00+.
// The NSL areas only: the Jurong East NSL -> Marina South Pier NSL
// main chain. Zone building, chain wiring and the special portals
// live in network.js; spawn counts are data in mob-spawns.js. HP/XP
// numbers are the base (pre-x2.5) values from the NSL levels sheet —
// the NSL x2.5 HP rule is applied once, by line tag, in network.js
// (NSL_HP_MULTIPLIER).
// ID NOTE (v44.00): the plan proposed IDs 102-128, but v43.11 shipped
// Changi Airport T3 as id 102 — the whole NSL block shifts up by one:
// IDs 103-129 in chain order. Retired IDs 18/22/30/43/44 stay retired.
// Records land in cluster batches: v44.00 = Jurong East -> Kranji
// (103-108); later batches append in chain order.
export const nslAreas = Object.freeze([
{
  "id": 103,
  "name": "Jurong East NSL",
  "code": "NS1",
  "level": 270,
  "bg": "jurong-east-nsl",
  "length": 4000,
  "mapSize": "B",
  "theme": "mall",
  "quota": 2488,
  "hp": 2716723,
  "bossHP": 163003380,
  "species": [
    "Kiasu Interchange Auntie",
    "Runaway Warehouse Trolley"
  ],
  "boss": "Bulk-Buy Matriarch",
  "landmarks": [
    "Westgate",
    "Jurong Regional Library",
    "JEM"
  ],
  "rows": [
    [
      4,
      25,
      27,
      43,
      46,
      62,
      65,
      90
    ],
    [
      7,
      27,
      32,
      46,
      49,
      66,
      73,
      92
    ],
    [
      6,
      22,
      29,
      47,
      53,
      71,
      75,
      91
    ],
    [
      7,
      26,
      29,
      48,
      54,
      80
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "jurong-east-nsl-nsl-1",
    "jurong-east-nsl-nsl-2"
  ],
  "guardian": "jurong-east-nsl-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 104,
  "name": "Bukit Batok NSL",
  "code": "NS2",
  "level": 272,
  "bg": "bukit-batok",
  "length": 4000,
  "mapSize": "A",
  "theme": "park",
  "quota": 2488,
  "hp": 2772480,
  "bossHP": 166348800,
  "species": [
    "Birdwatcher Uncle",
    "Rogue Birding Scope"
  ],
  "boss": "Nature Park Rock Warden",
  "landmarks": [
    "Bukit Batok Central",
    "West Mall",
    "Bukit Batok Nature Park"
  ],
  "rows": [
    [
      6,
      22,
      28,
      44,
      47,
      66,
      70,
      91
    ],
    [
      7,
      24,
      27,
      46,
      50,
      69,
      76,
      89
    ],
    [
      7,
      21,
      26,
      44,
      51,
      72,
      77,
      91
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "bukit-batok-nsl-1",
    "bukit-batok-nsl-2"
  ],
  "guardian": "bukit-batok-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 105,
  "name": "Bukit Gombak NSL",
  "code": "NS3",
  "level": 274,
  "bg": "bukit-gombak",
  "length": 4000,
  "mapSize": "A",
  "theme": "park",
  "quota": 2488,
  "hp": 2828988,
  "bossHP": 169739280,
  "species": [
    "Quarry Lake Fisherman",
    "Rogue Fishing Rod & Tackle Box"
  ],
  "boss": "Little Guilin Cliff Golem",
  "landmarks": [
    "Little Guilin",
    "Bukit Gombak Stadium",
    "Gombak shophouses"
  ],
  "rows": [
    [
      3,
      17,
      21,
      38,
      44,
      64,
      69,
      89
    ],
    [
      7,
      21,
      25,
      42,
      47,
      69,
      73,
      90
    ],
    [
      5,
      23,
      30,
      48,
      53,
      69,
      74,
      90
    ]
  ],
  "styles": [
    0,
    1
  ],
  "skins": [
    "bukit-gombak-nsl-1",
    "bukit-gombak-nsl-2"
  ],
  "guardian": "bukit-gombak-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 106,
  "name": "Choa Chu Kang NSL",
  "code": "NS4",
  "level": 276,
  "bg": "choa-chu-kang",
  "length": 4000,
  "mapSize": "B",
  "theme": "mall",
  "quota": 2488,
  "hp": 2886253,
  "bossHP": 173175180,
  "species": [
    "Qingming Ah Ma",
    "Rogue Joss Paper Burner"
  ],
  "boss": "Seventh Month Getai King",
  "landmarks": [
    "Lot One Shoppers' Mall",
    "Choa Chu Kang Park",
    "Keat Hong CC"
  ],
  "rows": [
    [
      5,
      26,
      30,
      47,
      51,
      68,
      75,
      93
    ],
    [
      5,
      22,
      25,
      43,
      49,
      69,
      73,
      89
    ],
    [
      3,
      26,
      33,
      58,
      63,
      81
    ],
    [
      5,
      28,
      34,
      57
    ]
  ],
  "styles": [
    0,
    1
  ],
  "skins": [
    "choa-chu-kang-nsl-1",
    "choa-chu-kang-nsl-2"
  ],
  "guardian": "choa-chu-kang-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 107,
  "name": "Yew Tee NSL",
  "code": "NS5",
  "level": 278,
  "bg": "yew-tee",
  "length": 4000,
  "mapSize": "A",
  "theme": "park",
  "quota": 2488,
  "hp": 2944280,
  "bossHP": 176656800,
  "species": [
    "Book-Out NSF",
    "Possessed Field Pack"
  ],
  "boss": "Encik Titan",
  "landmarks": [
    "Yew Tee Point",
    "Yew Tee Square",
    "Pang Sua Park Connector"
  ],
  "rows": [
    [
      3,
      24,
      27,
      46,
      51,
      70,
      73,
      93
    ],
    [
      3,
      24,
      31,
      51,
      58,
      72,
      75,
      93
    ],
    [
      7,
      24,
      32,
      48,
      51,
      69,
      76,
      91
    ]
  ],
  "styles": [
    0,
    1
  ],
  "skins": [
    "yew-tee-nsl-1",
    "yew-tee-nsl-2"
  ],
  "guardian": "yew-tee-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 108,
  "name": "Kranji NSL",
  "code": "NS7",
  "level": 280,
  "bg": "kranji",
  "length": 4000,
  "mapSize": "A",
  "theme": "park",
  "quota": 2584,
  "hp": 3003073,
  "bossHP": 180184380,
  "species": [
    "Punter Uncle",
    "Possessed Starting Gate"
  ],
  "boss": "Golden Horse Golem",
  "landmarks": [
    "Singapore Turf Club",
    "Kranji War Memorial",
    "Sungei Buloh Wetland Reserve"
  ],
  "rows": [
    [
      4,
      21,
      24,
      44,
      50,
      71,
      74,
      89
    ],
    [
      5,
      23,
      28,
      48,
      51,
      68,
      75,
      91
    ],
    [
      7,
      22,
      26,
      41,
      45,
      66,
      72,
      91
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "kranji-nsl-1",
    "kranji-nsl-2"
  ],
  "guardian": "kranji-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
}
])
export const nslEndLevel = 324
