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
// (103-108); v44.01 = Marsiling -> Khatib (109-115); v44.02 =
// Yio Chu Kang -> Toa Payoh (116-120); v44.03 = Novena -> Marina
// South Pier (121-129), completing the line.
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
},
{
  "id": 109,
  "name": "Marsiling NSL",
  "code": "NS8",
  "level": 282,
  "bg": "marsiling",
  "length": 4000,
  "mapSize": "A",
  "theme": "market",
  "quota": 2584,
  "hp": 3062637,
  "bossHP": 183758220,
  "species": [
    "Causeway Biker",
    "Rogue Kapcai"
  ],
  "boss": "Checkpoint Jam Hydra",
  "landmarks": [
    "Marsiling Lane Market",
    "Marsiling Community Club",
    "Woodlands Checkpoint vista"
  ],
  "rows": [
    [
      6,
      24,
      27,
      44,
      47,
      69,
      73,
      89
    ],
    [
      7,
      22,
      26,
      43,
      47,
      66,
      71,
      89
    ],
    [
      6,
      22,
      30,
      45,
      51,
      69,
      74,
      91
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "marsiling-nsl-1",
    "marsiling-nsl-2"
  ],
  "guardian": "marsiling-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 110,
  "name": "Woodlands NSL",
  "code": "NS9",
  "level": 284,
  "bg": "woodlands-nsl",
  "length": 4000,
  "mapSize": "B",
  "theme": "mall",
  "quota": 2584,
  "hp": 3122978,
  "bossHP": 187378680,
  "species": [
    "Malaysian Worker",
    "Rogue Passport"
  ],
  "boss": "Causeway Colossus",
  "landmarks": [
    "Causeway Point",
    "Woodlands Civic Centre",
    "Admiralty Park"
  ],
  "rows": [
    [
      7,
      28,
      31,
      52,
      56,
      70,
      73,
      93
    ],
    [
      5,
      20,
      24,
      44,
      50,
      64,
      68,
      89
    ],
    [
      6,
      19,
      26,
      46,
      51,
      66,
      72,
      90
    ],
    [
      7,
      34,
      38,
      65
    ]
  ],
  "styles": [
    0,
    1
  ],
  "skins": [
    "woodlands-nsl-nsl-1",
    "woodlands-nsl-nsl-2"
  ],
  "guardian": "woodlands-nsl-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 111,
  "name": "Admiralty NSL",
  "code": "NS10",
  "level": 286,
  "bg": "admiralty",
  "length": 4000,
  "mapSize": "A",
  "theme": "kampong",
  "quota": 2584,
  "hp": 3184100,
  "bossHP": 191046000,
  "species": [
    "Void Deck Chess Uncle",
    "Rogue Xiangqi Table"
  ],
  "boss": "Kampung Stack Elder",
  "landmarks": [
    "Kampung Admiralty",
    "Admiralty Park",
    "Galaxy Community Club"
  ],
  "rows": [
    [
      3,
      17,
      20,
      40,
      47,
      66,
      69,
      89
    ],
    [
      6,
      22,
      27,
      48,
      52,
      70,
      74,
      91
    ],
    [
      6,
      22,
      26,
      45,
      49,
      69,
      75,
      91
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "admiralty-nsl-1",
    "admiralty-nsl-2"
  ],
  "guardian": "admiralty-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 112,
  "name": "Sembawang NSL",
  "code": "NS11",
  "level": 288,
  "bg": "sembawang",
  "length": 4000,
  "mapSize": "A",
  "theme": "park",
  "quota": 2584,
  "hp": 3246009,
  "bossHP": 194760540,
  "species": [
    "Hot Spring Egg Auntie",
    "Rogue Egg Basket"
  ],
  "boss": "Hot Spring Boiler Golem",
  "landmarks": [
    "Sun Plaza",
    "Sembawang Shopping Centre",
    "Sembawang Park jetty"
  ],
  "rows": [
    [
      3,
      25,
      28,
      51,
      53,
      70,
      75,
      92
    ],
    [
      4,
      19,
      23,
      45,
      48,
      66,
      70,
      92
    ],
    [
      6,
      26,
      28,
      49,
      51,
      67,
      74,
      93
    ]
  ],
  "styles": [
    0,
    2
  ],
  "skins": [
    "sembawang-nsl-1",
    "sembawang-nsl-2"
  ],
  "guardian": "sembawang-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 113,
  "name": "Canberra NSL",
  "code": "NS12",
  "level": 290,
  "bg": "canberra",
  "length": 4000,
  "mapSize": "A",
  "theme": "plaza",
  "quota": 2680,
  "hp": 3308709,
  "bossHP": 198522540,
  "species": [
    "BTO Newlywed",
    "Rogue Flat-Pack Box"
  ],
  "boss": "Key Collector Golem",
  "landmarks": [
    "Canberra Plaza",
    "Bukit Canberra",
    "Canberra Community Club"
  ],
  "rows": [
    [
      5,
      24,
      28,
      46,
      49,
      69,
      74,
      92
    ],
    [
      6,
      28,
      33,
      49,
      52,
      72,
      78,
      92
    ],
    [
      5,
      25,
      32,
      45,
      48,
      67,
      73,
      89
    ]
  ],
  "styles": [
    0,
    1
  ],
  "skins": [
    "canberra-nsl-1",
    "canberra-nsl-2"
  ],
  "guardian": "canberra-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 114,
  "name": "Yishun NSL",
  "code": "NS13",
  "level": 292,
  "bg": "yishun",
  "length": 4000,
  "mapSize": "B",
  "theme": "mall",
  "quota": 2680,
  "hp": 3372206,
  "bossHP": 202332360,
  "species": [
    "Cat Feeder Auntie",
    "Rogue Cat Tree"
  ],
  "boss": "Void Cat Emperor",
  "landmarks": [
    "Northpoint City",
    "Yishun Park",
    "Nee Soon Central Community Club"
  ],
  "rows": [
    [
      4,
      28,
      31,
      46,
      50,
      70,
      76,
      92
    ],
    [
      4,
      23,
      27,
      46,
      51,
      68,
      72,
      89
    ],
    [
      5,
      22,
      27,
      44,
      50,
      68,
      72,
      89
    ],
    [
      5,
      19,
      23,
      44,
      50,
      72
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "yishun-nsl-1",
    "yishun-nsl-2"
  ],
  "guardian": "yishun-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 115,
  "name": "Khatib NSL",
  "code": "NS14",
  "level": 294,
  "bg": "khatib",
  "length": 4000,
  "mapSize": "A",
  "theme": "water",
  "quota": 2680,
  "hp": 3436504,
  "bossHP": 206190240,
  "species": [
    "Kayak Bro",
    "Rogue Kayak"
  ],
  "boss": "Seletar Otter Warlord",
  "landmarks": [
    "Khatib Central",
    "Lower Seletar Reservoir Park",
    "Yishun Polyclinic"
  ],
  "rows": [
    [
      4,
      27,
      32,
      49,
      53,
      71,
      76,
      93
    ],
    [
      3,
      23,
      29,
      46,
      51,
      68,
      71,
      90
    ],
    [
      7,
      25,
      30,
      48,
      55,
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
    "khatib-nsl-1",
    "khatib-nsl-2"
  ],
  "guardian": "khatib-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 116,
  "name": "Yio Chu Kang NSL",
  "code": "NS15",
  "level": 296,
  "bg": "yio-chu-kang",
  "length": 4000,
  "mapSize": "A",
  "theme": "park",
  "quota": 2680,
  "hp": 3501608,
  "bossHP": 210096480,
  "species": [
    "Badminton Ah Pek",
    "Possessed Badminton Racket"
  ],
  "boss": "Shuttle Titan",
  "landmarks": [
    "Yio Chu Kang Stadium",
    "Yio Chu Kang Community Club",
    "Yio Chu Kang Ave 9 HDB blocks"
  ],
  "rows": [
    [
      3,
      23,
      27,
      40,
      45,
      66,
      72,
      91
    ],
    [
      7,
      21,
      26,
      42,
      47,
      65,
      69,
      89
    ],
    [
      7,
      25,
      32,
      47,
      53,
      69,
      75,
      92
    ]
  ],
  "styles": [
    0,
    2
  ],
  "skins": [
    "yio-chu-kang-nsl-1",
    "yio-chu-kang-nsl-2"
  ],
  "guardian": "yio-chu-kang-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 117,
  "name": "Ang Mo Kio NSL",
  "code": "NS16",
  "level": 298,
  "bg": "ang-mo-kio",
  "length": 4000,
  "mapSize": "B",
  "theme": "plaza",
  "quota": 2680,
  "hp": 3567524,
  "bossHP": 214051440,
  "species": [
    "Karaoke Uncle",
    "Rogue Speaker Stack"
  ],
  "boss": "Getai Song King Phantom",
  "landmarks": [
    "AMK Hub",
    "Ang Mo Kio Town Garden West",
    "Ang Mo Kio Public Library"
  ],
  "rows": [
    [
      4,
      26,
      30,
      49,
      55,
      72,
      75,
      92
    ],
    [
      3,
      18,
      22,
      41,
      47,
      68,
      72,
      89
    ],
    [
      6,
      20,
      26,
      46,
      51,
      70,
      77,
      91
    ],
    [
      6,
      33,
      35,
      67
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "ang-mo-kio-nsl-1",
    "ang-mo-kio-nsl-2"
  ],
  "guardian": "ang-mo-kio-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 118,
  "name": "Bishan NSL",
  "code": "NS17",
  "level": 300,
  "bg": "bishan-nsl",
  "length": 4000,
  "mapSize": "B",
  "theme": "mall",
  "quota": 2775,
  "hp": 3634256,
  "bossHP": 218055360,
  "species": [
    "Tiger Mum",
    "Possessed Tuition Trolley"
  ],
  "boss": "PSLE Titan",
  "landmarks": [
    "Junction 8",
    "Bishan-Ang Mo Kio Park",
    "Bishan Public Library"
  ],
  "rows": [
    [
      3,
      21,
      24,
      42,
      46,
      68,
      71,
      93
    ],
    [
      3,
      20,
      25,
      43,
      48,
      71,
      75,
      92
    ],
    [
      4,
      25,
      29,
      47,
      52,
      70,
      74,
      91
    ],
    [
      3,
      30,
      33,
      58
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "bishan-nsl-nsl-1",
    "bishan-nsl-nsl-2"
  ],
  "guardian": "bishan-nsl-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 119,
  "name": "Braddell NSL",
  "code": "NS18",
  "level": 302,
  "bg": "braddell",
  "length": 4000,
  "mapSize": "A",
  "theme": "heritage",
  "quota": 2775,
  "hp": 3701809,
  "bossHP": 222108540,
  "species": [
    "Dumb Journalist",
    "Rogue Marionette News Stack"
  ],
  "boss": "Editor Puppetmaster Golem",
  "landmarks": [
    "Raffles Institution",
    "Braddell HDB blocks",
    "SPH News Centre"
  ],
  "rows": [
    [
      4,
      25,
      30,
      46,
      50,
      65,
      71,
      91
    ],
    [
      7,
      26,
      32,
      54,
      58,
      73,
      78,
      92
    ],
    [
      6,
      23,
      29,
      46,
      50,
      67,
      74,
      90
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "braddell-nsl-1",
    "braddell-nsl-2"
  ],
  "guardian": "braddell-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 120,
  "name": "Toa Payoh NSL",
  "code": "NS19",
  "level": 304,
  "bg": "toa-payoh",
  "length": 4000,
  "mapSize": "B",
  "theme": "heritage",
  "quota": 2775,
  "hp": 3770189,
  "bossHP": 226211340,
  "species": [
    "Retro Playground Kid",
    "Possessed Dragon Slide"
  ],
  "boss": "Great Dragon of Toa Payoh",
  "landmarks": [
    "HDB Hub",
    "Toa Payoh Town Park",
    "SAFRA Toa Payoh"
  ],
  "rows": [
    [
      4,
      24,
      31,
      51,
      55,
      74,
      79,
      93
    ],
    [
      6,
      24,
      28,
      41,
      47,
      68,
      70,
      90
    ],
    [
      6,
      25,
      32,
      51,
      54,
      68,
      74,
      90
    ],
    [
      7,
      29,
      36,
      52,
      57,
      78
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "toa-payoh-nsl-1",
    "toa-payoh-nsl-2"
  ],
  "guardian": "toa-payoh-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 121,
  "name": "Novena NSL",
  "code": "NS20",
  "level": 306,
  "bg": "novena",
  "length": 4000,
  "mapSize": "A",
  "theme": "mall",
  "quota": 2775,
  "hp": 3839400,
  "bossHP": 230364000,
  "species": [
    "Atas Specialist Doctor",
    "Possessed Consultation Bill"
  ],
  "boss": "Medical Bill Titan",
  "landmarks": [
    "Velocity@Novena Square",
    "Tan Tock Seng Hospital",
    "Square 2"
  ],
  "rows": [
    [
      5,
      23,
      26,
      45,
      51,
      69,
      72,
      91
    ],
    [
      3,
      22,
      25,
      44,
      50,
      70,
      77,
      89
    ],
    [
      3,
      21,
      28,
      48,
      52,
      66,
      73,
      89
    ]
  ],
  "styles": [
    0,
    1
  ],
  "skins": [
    "novena-nsl-1",
    "novena-nsl-2"
  ],
  "guardian": "novena-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 122,
  "name": "Newton NSL",
  "code": "NS21",
  "level": 308,
  "bg": "newton-nsl",
  "length": 4000,
  "mapSize": "A",
  "theme": "market",
  "quota": 2775,
  "hp": 3909447,
  "bossHP": 234566820,
  "species": [
    "Newton Tout Uncle",
    "Rogue BBQ Grill"
  ],
  "boss": "Satay Smoke Golem",
  "landmarks": [
    "Newton Food Centre",
    "Goldhill Plaza",
    "Newton station entrance"
  ],
  "rows": [
    [
      3,
      20,
      25,
      41,
      46,
      66,
      69,
      92
    ],
    [
      6,
      22,
      26,
      42,
      47,
      65,
      71,
      90
    ],
    [
      7,
      25,
      31,
      44,
      48,
      66,
      72,
      89
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "newton-nsl-nsl-1",
    "newton-nsl-nsl-2"
  ],
  "guardian": "newton-nsl-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 123,
  "name": "Orchard NSL",
  "code": "NS22",
  "level": 310,
  "bg": "orchard",
  "length": 4000,
  "mapSize": "B",
  "theme": "mall",
  "quota": 2871,
  "hp": 3980336,
  "bossHP": 238820160,
  "species": [
    "Orchard Tai Tai",
    "Possessed Designer Bags"
  ],
  "boss": "Orchard Light-Up Titan",
  "landmarks": [
    "ION Orchard",
    "Ngee Ann City (Takashimaya)",
    "Wisma Atria"
  ],
  "rows": [
    [
      5,
      23,
      30,
      51,
      53,
      72,
      75,
      89
    ],
    [
      7,
      24,
      30,
      47,
      52,
      70,
      74,
      89
    ],
    [
      7,
      24,
      31,
      47,
      52,
      69,
      73,
      89
    ],
    [
      7,
      25,
      33,
      57,
      60,
      81
    ]
  ],
  "styles": [
    0,
    1
  ],
  "skins": [
    "orchard-nsl-1",
    "orchard-nsl-2"
  ],
  "guardian": "orchard-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 124,
  "name": "Somerset NSL",
  "code": "NS23",
  "level": 312,
  "bg": "somerset",
  "length": 4000,
  "mapSize": "A",
  "theme": "mall",
  "quota": 2871,
  "hp": 4052070,
  "bossHP": 243124200,
  "species": [
    "Hipster Youth Shopper",
    "Rogue Yo-Chi Froyo Cup"
  ],
  "boss": "Self-Serve Froyo Titan",
  "landmarks": [
    "313@somerset",
    "Orchard Central",
    "Somerset Skate Park"
  ],
  "rows": [
    [
      4,
      20,
      26,
      43,
      47,
      69,
      72,
      93
    ],
    [
      5,
      23,
      27,
      47,
      52,
      72,
      79,
      93
    ],
    [
      6,
      29,
      35,
      56,
      63,
      89
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "somerset-nsl-1",
    "somerset-nsl-2"
  ],
  "guardian": "somerset-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "NS",
  "branch": "main"
},
{
  "id": 125,
  "name": "Dhoby Ghaut NSL",
  "code": "NS24",
  "level": 314,
  "bg": "dhoby-nsl",
  "length": 4000,
  "mapSize": "B",
  "theme": "plaza",
  "quota": 2871,
  "hp": 4124656,
  "bossHP": 247479360,
  "species": [
    "SOTA Arts Student",
    "Possessed Easel"
  ],
  "boss": "Triple-Line Hydra",
  "landmarks": [
    "Plaza Singapura",
    "The Istana",
    "SOTA"
  ],
  "rows": [
    [
      3,
      19,
      22,
      41,
      46,
      68,
      71,
      92
    ],
    [
      5,
      22,
      27,
      45,
      50,
      63,
      70,
      91
    ],
    [
      7,
      32,
      37,
      54,
      58,
      82
    ],
    [
      5,
      27,
      31,
      55
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "dhoby-nsl-nsl-1",
    "dhoby-nsl-nsl-2"
  ],
  "guardian": "dhoby-nsl-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 126,
  "name": "City Hall NSL",
  "code": "NS25",
  "level": 316,
  "bg": "city-hall-nsl",
  "length": 4000,
  "mapSize": "B",
  "theme": "heritage",
  "quota": 2871,
  "hp": 4198098,
  "bossHP": 251885880,
  "species": [
    "Funan Gadget Uncle",
    "Possessed Gaming Rig"
  ],
  "boss": "Padang Dome Spirit",
  "landmarks": [
    "Raffles City",
    "National Gallery Singapore",
    "St Andrew's Cathedral"
  ],
  "rows": [
    [
      5,
      23,
      27,
      44,
      46,
      70,
      74,
      93
    ],
    [
      7,
      30,
      35,
      58,
      64,
      92
    ],
    [
      6,
      22,
      28,
      46,
      53,
      69,
      73,
      89
    ],
    [
      4,
      22,
      30,
      51,
      54,
      75
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "city-hall-nsl-nsl-1",
    "city-hall-nsl-nsl-2"
  ],
  "guardian": "city-hall-nsl-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 127,
  "name": "Raffles Place NSL",
  "code": "NS26",
  "level": 318,
  "bg": "raffles-place-nsl",
  "length": 4000,
  "mapSize": "B",
  "theme": "street",
  "quota": 2871,
  "hp": 4272402,
  "bossHP": 256344120,
  "species": [
    "CBD Fitness Bro",
    "Rogue Spin Bike"
  ],
  "boss": "Skyline Rent Titan",
  "landmarks": [
    "One Raffles Place",
    "The Fullerton Hotel",
    "Merlion Park"
  ],
  "rows": [
    [
      6,
      24,
      27,
      43,
      46,
      66,
      72,
      91
    ],
    [
      4,
      19,
      23,
      44,
      51,
      72,
      77,
      91
    ],
    [
      5,
      23,
      30,
      43,
      49,
      64,
      70,
      90
    ],
    [
      6,
      25,
      33,
      53,
      56,
      81
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "raffles-place-nsl-nsl-1",
    "raffles-place-nsl-nsl-2"
  ],
  "guardian": "raffles-place-nsl-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 128,
  "name": "Marina Bay NSL",
  "code": "NS27",
  "level": 320,
  "bg": "marina-bay-nsl",
  "length": 4000,
  "mapSize": "B",
  "theme": "harbour",
  "quota": 2967,
  "hp": 4347571,
  "bossHP": 260854260,
  "species": [
    "Casino Auntie",
    "Rogue Slot Machine"
  ],
  "boss": "SkyPark Ship Golem",
  "landmarks": [
    "Marina Bay Sands",
    "Gardens by the Bay",
    "Marina Bay Financial Centre"
  ],
  "rows": [
    [
      4,
      23,
      26,
      42,
      45,
      67,
      70,
      93
    ],
    [
      5,
      22,
      27,
      46,
      53,
      71,
      76,
      92
    ],
    [
      5,
      22,
      27,
      45,
      52,
      66,
      70,
      89
    ],
    [
      5,
      32,
      36,
      66
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "marina-bay-nsl-nsl-1",
    "marina-bay-nsl-nsl-2"
  ],
  "guardian": "marina-bay-nsl-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
},
{
  "id": 129,
  "name": "Marina South Pier NSL",
  "code": "NS28",
  "level": 322,
  "bg": "marina-south-pier",
  "length": 4000,
  "mapSize": "B",
  "theme": "harbour",
  "quota": 2967,
  "hp": 4423611,
  "bossHP": 265416660,
  "species": [
    "Ferry Captain",
    "Rogue Life Ring"
  ],
  "boss": "Southern Seas Leviathan",
  "landmarks": [
    "Marina South Pier terminal",
    "Marina Bay Cruise Centre",
    "Gardens by the Bay (Bay South)"
  ],
  "rows": [
    [
      5,
      23,
      26,
      45,
      49,
      68,
      71,
      93
    ],
    [
      3,
      22,
      25,
      39,
      44,
      65,
      70,
      89
    ],
    [
      6,
      24,
      31,
      47,
      53,
      72,
      75,
      89
    ],
    [
      7,
      25,
      32,
      56,
      61,
      81
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "marina-south-pier-nsl-1",
    "marina-south-pier-nsl-2"
  ],
  "guardian": "marina-south-pier-nsl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "NS",
  "branch": "main"
}
])
export const nslEndLevel = 324
