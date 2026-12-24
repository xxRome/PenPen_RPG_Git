// PenPen Quest — East West Line (EWL) campaign records, v43.00.
// The 25 EWL areas only: the Expo EWL safe hub, the Changi Airport
// branch and the Pasir Ris -> Jurong East main chain. Zone building,
// chain wiring and the special portals live in network.js; spawn
// counts are data in mob-spawns.js. HP/XP numbers are the base
// (pre-x2) values from the EWL levels sheet — the EWL x2 HP rule is
// applied once, by line tag, in network.js (EWL_HP_MULTIPLIER).
export const ewlAreas = Object.freeze([
{
  "id": 77,
  "name": "Expo EWL",
  "code": "CG1",
  "level": 200,
  "bg": "expo-ewl",
  "length": 4000,
  "mapSize": "A",
  "theme": "mall",
  "quota": 0,
  "hp": 0,
  "bossHP": 0,
  "species": [],
  "boss": null,
  "landmarks": [
    "Singapore EXPO",
    "Changi City Point",
    "UE BizHub East"
  ],
  "rows": [
    [
      6,
      38,
      52,
      86
    ]
  ],
  "styles": [],
  "skins": [],
  "guardian": null,
  "platformSpacing": 195,
  "layoutPilot": true,
  "platformLevels": 1,
  "town": true,
  "safeHub": true,
  "line": "EW",
  "branch": "hub"
},
{
  "id": 78,
  "name": "Changi Airport EWL",
  "code": "CG2",
  "level": 200,
  "bg": "changi-airport",
  "length": 4000,
  "mapSize": "B",
  "theme": "plaza",
  "quota": 1818,
  "hp": 1200000,
  "bossHP": 72000000,
  "species": [
    "Void Porter",
    "Runaway Luggage Cart"
  ],
  "boss": "Suitcase Golem",
  "landmarks": [
    "Terminal 2",
    "Control Tower",
    "Jewel dome"
  ],
  "rows": [
    [
      35,
      54,
      72,
      85
    ],
    [
      23,
      46,
      56,
      79
    ],
    [
      37,
      60
    ],
    [
      44,
      64
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "changi-airport-ewl-1",
    "changi-airport-ewl-2"
  ],
  "guardian": "changi-airport-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "EW",
  "branch": "changi"
},
{
  "id": 79,
  "name": "Pasir Ris EWL",
  "code": "EW1",
  "level": 200,
  "bg": "pasir-ris",
  "length": 4000,
  "mapSize": "B",
  "theme": "park",
  "quota": 1818,
  "hp": 1200000,
  "bossHP": 72000000,
  "species": [
    "Beachgoer",
    "Rogue Beach Umbrella"
  ],
  "boss": "Wild Wet Slider",
  "landmarks": [
    "White Sands",
    "Downtown East",
    "Pasir Ris Park"
  ],
  "rows": [
    [
      21,
      43,
      55,
      83
    ],
    [
      44,
      69
    ],
    [
      38,
      58
    ],
    [
      19,
      39,
      52,
      76
    ]
  ],
  "styles": [
    0,
    2
  ],
  "skins": [
    "pasir-ris-ewl-1",
    "pasir-ris-ewl-2"
  ],
  "guardian": "pasir-ris-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "EW",
  "branch": "main"
},
{
  "id": 80,
  "name": "Tampines EWL",
  "code": "EW2",
  "level": 202,
  "bg": "tampines-ewl",
  "length": 4000,
  "mapSize": "B",
  "theme": "mall",
  "quota": 1818,
  "hp": 1232591,
  "bossHP": 73955460,
  "species": [
    "Mall Shopper",
    "Possessed Shopping Bags"
  ],
  "boss": "Hub Guardian",
  "landmarks": [
    "Tampines Mall",
    "Our Tampines Hub",
    "Century Square"
  ],
  "rows": [
    [
      35,
      56
    ],
    [
      20,
      42,
      64,
      77
    ],
    [
      29,
      43
    ],
    [
      9,
      25,
      31,
      57,
      69,
      91
    ]
  ],
  "styles": [
    0,
    1
  ],
  "skins": [
    "tampines-ewl-ewl-1",
    "tampines-ewl-ewl-2"
  ],
  "guardian": "tampines-ewl-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "EW",
  "branch": "main"
},
{
  "id": 81,
  "name": "Simei EWL",
  "code": "EW3",
  "level": 204,
  "bg": "simei",
  "length": 4000,
  "mapSize": "A",
  "theme": "street",
  "quota": 1818,
  "hp": 1265760,
  "bossHP": 75945600,
  "species": [
    "Void Nurse",
    "Wheelchair Drifter"
  ],
  "boss": "Phantom Cart",
  "landmarks": [
    "Changi General Hospital",
    "Eastpoint Mall",
    "Simei HDBs"
  ],
  "rows": [
    [
      9,
      29,
      35,
      48,
      57,
      71,
      79,
      94
    ],
    [
      20,
      48,
      64,
      89
    ],
    [
      43,
      58
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "simei-ewl-1",
    "simei-ewl-2"
  ],
  "guardian": "simei-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 82,
  "name": "Tanah Merah EWL",
  "code": "EW4",
  "level": 206,
  "bg": "tanah-merah",
  "length": 4000,
  "mapSize": "A",
  "theme": "railway",
  "quota": 1818,
  "hp": 1299511,
  "bossHP": 77970660,
  "species": [
    "Lost Commuter",
    "Rogue Fare Gantry"
  ],
  "boss": "Viaduct Sentinel",
  "landmarks": [
    "Bedok South HDBs",
    "Tanah Merah station",
    "East Coast Park entrance"
  ],
  "rows": [
    [
      15,
      39,
      54,
      82
    ],
    [
      9,
      35,
      40,
      62,
      70,
      92
    ],
    [
      29,
      42
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "tanah-merah-ewl-1",
    "tanah-merah-ewl-2"
  ],
  "guardian": "tanah-merah-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 83,
  "name": "Bedok EWL",
  "code": "EW5",
  "level": 208,
  "bg": "bedok",
  "length": 4000,
  "mapSize": "A",
  "theme": "market",
  "quota": 1818,
  "hp": 1333849,
  "bossHP": 80030940,
  "species": [
    "Hawker Runner",
    "Rogue Hawker Tray"
  ],
  "boss": "Reservoir Warden",
  "landmarks": [
    "Heartbeat@Bedok",
    "Bedok Mall + Interchange",
    "Bedok Reservoir"
  ],
  "rows": [
    [
      6,
      33,
      39,
      59,
      68,
      90
    ],
    [
      23,
      45,
      66,
      84
    ],
    [
      37,
      56
    ]
  ],
  "styles": [
    0,
    2
  ],
  "skins": [
    "bedok-ewl-1",
    "bedok-ewl-2"
  ],
  "guardian": "bedok-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 84,
  "name": "Kembangan EWL",
  "code": "EW6",
  "level": 210,
  "bg": "kembangan",
  "length": 4000,
  "mapSize": "A",
  "theme": "kampong",
  "quota": 1914,
  "hp": 1368779,
  "bossHP": 82126740,
  "species": [
    "Void Resident",
    "Possessed Letterbox"
  ],
  "boss": "Shophouse Keeper",
  "landmarks": [
    "Masjid Kassim",
    "Jln Kembangan shophouses",
    "Kembangan Plaza"
  ],
  "rows": [
    [
      7,
      31,
      42,
      60,
      72,
      89
    ],
    [
      36,
      57
    ],
    [
      44,
      65
    ]
  ],
  "styles": [
    0,
    1
  ],
  "skins": [
    "kembangan-ewl-1",
    "kembangan-ewl-2"
  ],
  "guardian": "kembangan-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 85,
  "name": "Eunos EWL",
  "code": "EW7",
  "level": 212,
  "bg": "eunos",
  "length": 4000,
  "mapSize": "A",
  "theme": "bazaar",
  "quota": 1914,
  "hp": 1404306,
  "bossHP": 84258360,
  "species": [
    "Market Vendor",
    "Rogue Durian Stall"
  ],
  "boss": "Serai Spice Golem",
  "landmarks": [
    "Geylang Serai Market",
    "Joo Chiat Complex",
    "Haig Road Market"
  ],
  "rows": [
    [
      9,
      32,
      36,
      63,
      73,
      92
    ],
    [
      33,
      49
    ],
    [
      16,
      33,
      61,
      77
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "eunos-ewl-1",
    "eunos-ewl-2"
  ],
  "guardian": "eunos-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 86,
  "name": "Paya Lebar EWL",
  "code": "EW8",
  "level": 214,
  "bg": "paya-lebar-ewl",
  "length": 4000,
  "mapSize": "B",
  "theme": "mall",
  "quota": 1914,
  "hp": 1440435,
  "bossHP": 86426100,
  "species": [
    "Office Worker",
    "Rogue Printer"
  ],
  "boss": "PLQ Executive",
  "landmarks": [
    "PLQ Mall",
    "Paya Lebar Square",
    "SingPost Centre"
  ],
  "rows": [
    [
      7,
      31,
      39,
      61,
      68,
      92
    ],
    [
      10,
      25,
      37,
      58,
      66,
      91
    ],
    [
      38,
      52
    ],
    [
      27,
      46,
      66,
      80
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "paya-lebar-ewl-ewl-1",
    "paya-lebar-ewl-ewl-2"
  ],
  "guardian": "paya-lebar-ewl-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "EW",
  "branch": "main"
},
{
  "id": 87,
  "name": "Aljunied EWL",
  "code": "EW9",
  "level": 216,
  "bg": "aljunied",
  "length": 4000,
  "mapSize": "A",
  "theme": "street",
  "quota": 1914,
  "hp": 1477171,
  "bossHP": 88630260,
  "species": [
    "Void Ah Beng",
    "Rogue Mahjong Table"
  ],
  "boss": "Lorong Boss",
  "landmarks": [
    "Sims Place Market",
    "Geylang shophouses",
    "Aljunied HDBs"
  ],
  "rows": [
    [
      8,
      36,
      48,
      66,
      74,
      94
    ],
    [
      18,
      38,
      58,
      78
    ],
    [
      35,
      62
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "aljunied-ewl-1",
    "aljunied-ewl-2"
  ],
  "guardian": "aljunied-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 88,
  "name": "Kallang EWL",
  "code": "EW10",
  "level": 218,
  "bg": "kallang",
  "length": 4000,
  "mapSize": "B",
  "theme": "riverside",
  "quota": 1914,
  "hp": 1514519,
  "bossHP": 90871140,
  "species": [
    "Sports Fan",
    "Rogue Stadium Seat"
  ],
  "boss": "Stadium Roar Spirit",
  "landmarks": [
    "Kallang Wave Mall",
    "National Stadium",
    "Kallang Riverside"
  ],
  "rows": [
    [
      13,
      34,
      58,
      85
    ],
    [
      25,
      38,
      65,
      80
    ],
    [
      19,
      46,
      58,
      81
    ],
    [
      32,
      56
    ]
  ],
  "styles": [
    0,
    1
  ],
  "skins": [
    "kallang-ewl-1",
    "kallang-ewl-2"
  ],
  "guardian": "kallang-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "EW",
  "branch": "main"
},
{
  "id": 89,
  "name": "Lavender EWL",
  "code": "EW11",
  "level": 220,
  "bg": "lavender",
  "length": 4000,
  "mapSize": "A",
  "theme": "street",
  "quota": 2010,
  "hp": 1552484,
  "bossHP": 93149040,
  "species": [
    "Queueing Applicant",
    "Rogue Queue Barrier"
  ],
  "boss": "ICA Clerk Phantom",
  "landmarks": [
    "ICA Building",
    "V Hotel",
    "Jalan Besar shophouses"
  ],
  "rows": [
    [
      15,
      42,
      55,
      80
    ],
    [
      17,
      44,
      61,
      83
    ],
    [
      40,
      54
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "lavender-ewl-1",
    "lavender-ewl-2"
  ],
  "guardian": "lavender-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 90,
  "name": "Bugis EWL",
  "code": "EW12",
  "level": 222,
  "bg": "bugis-ewl",
  "length": 4000,
  "mapSize": "B",
  "theme": "bazaar",
  "quota": 2010,
  "hp": 1591072,
  "bossHP": 95464320,
  "species": [
    "Tourist",
    "Possessed Camera"
  ],
  "boss": "Golden Dome Guardian",
  "landmarks": [
    "Sultan Mosque",
    "Haji Lane",
    "Bugis Street Market"
  ],
  "rows": [
    [
      20,
      47,
      69,
      82
    ],
    [
      36,
      64
    ],
    [
      27,
      44,
      64,
      80
    ],
    [
      26,
      50,
      66,
      84
    ]
  ],
  "styles": [
    0,
    2
  ],
  "skins": [
    "bugis-ewl-ewl-1",
    "bugis-ewl-ewl-2"
  ],
  "guardian": "bugis-ewl-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "EW",
  "branch": "main"
},
{
  "id": 91,
  "name": "City Hall EWL",
  "code": "EW13",
  "level": 224,
  "bg": "city-hall-ewl",
  "length": 4000,
  "mapSize": "B",
  "theme": "heritage",
  "quota": 2010,
  "hp": 1630286,
  "bossHP": 97817160,
  "species": [
    "Void Tour Guide",
    "Rogue Tour Flag"
  ],
  "boss": "Cathedral Bell Spirit",
  "landmarks": [
    "St Andrew's Cathedral",
    "Raffles City",
    "Capitol Singapore"
  ],
  "rows": [
    [
      14,
      40,
      57,
      78
    ],
    [
      22,
      42,
      53,
      80
    ],
    [
      42,
      59
    ],
    [
      19,
      39,
      55,
      75
    ]
  ],
  "styles": [
    0,
    2
  ],
  "skins": [
    "city-hall-ewl-ewl-1",
    "city-hall-ewl-ewl-2"
  ],
  "guardian": "city-hall-ewl-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "EW",
  "branch": "main"
},
{
  "id": 92,
  "name": "Raffles Place EWL",
  "code": "EW14",
  "level": 226,
  "bg": "raffles-place-ewl",
  "length": 4000,
  "mapSize": "B",
  "theme": "plaza",
  "quota": 2010,
  "hp": 1670132,
  "bossHP": 100207920,
  "species": [
    "CBD Banker",
    "Rogue ATM"
  ],
  "boss": "Merlion Void",
  "landmarks": [
    "Merlion",
    "UOB Plaza",
    "One Raffles Place"
  ],
  "rows": [
    [
      13,
      28,
      42,
      62,
      74,
      90
    ],
    [
      39,
      54
    ],
    [
      20,
      38,
      59,
      85
    ],
    [
      11,
      39,
      63,
      80
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "raffles-place-ewl-ewl-1",
    "raffles-place-ewl-ewl-2"
  ],
  "guardian": "raffles-place-ewl-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "EW",
  "branch": "main"
},
{
  "id": 93,
  "name": "Tanjong Pagar EWL",
  "code": "EW15",
  "level": 228,
  "bg": "tanjong-pagar",
  "length": 4000,
  "mapSize": "A",
  "theme": "plaza",
  "quota": 2010,
  "hp": 1710615,
  "bossHP": 102636900,
  "species": [
    "CBD Worker",
    "Rogue Office Chair"
  ],
  "boss": "Duxton Sky Warden",
  "landmarks": [
    "Pinnacle@Duxton",
    "Guoco Tower",
    "Tanjong Pagar Plaza"
  ],
  "rows": [
    [
      9,
      34,
      41,
      67,
      78,
      95
    ],
    [
      17,
      41,
      59,
      84
    ],
    [
      54,
      77
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "tanjong-pagar-ewl-1",
    "tanjong-pagar-ewl-2"
  ],
  "guardian": "tanjong-pagar-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 94,
  "name": "Tiong Bahru EWL",
  "code": "EW16",
  "level": 230,
  "bg": "tiong-bahru",
  "length": 4000,
  "mapSize": "A",
  "theme": "market",
  "quota": 2105,
  "hp": 1751740,
  "bossHP": 105104400,
  "species": [
    "Hipster Barista",
    "Rogue Coffee Cart"
  ],
  "boss": "Hawker King",
  "landmarks": [
    "Tiong Bahru Market",
    "Art-deco SIT flats",
    "Tiong Bahru Plaza"
  ],
  "rows": [
    [
      6,
      26,
      30,
      57,
      65,
      92
    ],
    [
      38,
      54
    ],
    [
      39,
      60
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "tiong-bahru-ewl-1",
    "tiong-bahru-ewl-2"
  ],
  "guardian": "tiong-bahru-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 95,
  "name": "Redhill EWL",
  "code": "EW17",
  "level": 232,
  "bg": "redhill",
  "length": 4000,
  "mapSize": "A",
  "theme": "street",
  "quota": 2105,
  "hp": 1793513,
  "bossHP": 107610780,
  "species": [
    "Void Cyclist",
    "Rogue Bicycle"
  ],
  "boss": "Canal Sentinel",
  "landmarks": [
    "Enabling Village",
    "Redhill Market",
    "Alexandra Canal HDBs"
  ],
  "rows": [
    [
      13,
      34,
      45,
      59,
      68,
      87
    ],
    [
      22,
      37,
      64,
      85
    ],
    [
      46,
      70
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "redhill-ewl-1",
    "redhill-ewl-2"
  ],
  "guardian": "redhill-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 96,
  "name": "Queenstown EWL",
  "code": "EW18",
  "level": 234,
  "bg": "queenstown",
  "length": 4000,
  "mapSize": "A",
  "theme": "heritage",
  "quota": 2105,
  "hp": 1835936,
  "bossHP": 110156160,
  "species": [
    "Student",
    "Rogue Bookshelf"
  ],
  "boss": "Librarian Phantom",
  "landmarks": [
    "Queenstown Library",
    "SkyVille@Dawson",
    "Queensway Shopping Centre"
  ],
  "rows": [
    [
      12,
      32,
      46,
      63,
      75,
      92
    ],
    [
      25,
      50
    ],
    [
      28,
      52
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "queenstown-ewl-1",
    "queenstown-ewl-2"
  ],
  "guardian": "queenstown-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 97,
  "name": "Commonwealth EWL",
  "code": "EW19",
  "level": 236,
  "bg": "commonwealth",
  "length": 4000,
  "mapSize": "A",
  "theme": "campus",
  "quota": 2105,
  "hp": 1879017,
  "bossHP": 112741020,
  "species": [
    "Void Uncle",
    "Rogue Kopitiam Table"
  ],
  "boss": "Tanglin Halt Elder",
  "landmarks": [
    "Tanglin Halt HDBs",
    "Commonwealth Crescent Market",
    "Queensway flats"
  ],
  "rows": [
    [
      42,
      63
    ],
    [
      33,
      50
    ],
    [
      7,
      23,
      36,
      59,
      67,
      89
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "commonwealth-ewl-1",
    "commonwealth-ewl-2"
  ],
  "guardian": "commonwealth-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 98,
  "name": "Buona Vista EWL",
  "code": "EW20",
  "level": 238,
  "bg": "buona-vista-ewl",
  "length": 4000,
  "mapSize": "B",
  "theme": "campus",
  "quota": 2105,
  "hp": 1922760,
  "bossHP": 115365600,
  "species": [
    "Uni Student",
    "Rogue Lab Cart"
  ],
  "boss": "Star Performer Void",
  "landmarks": [
    "The Star Vista",
    "Rochester Mall",
    "Ghim Moh HDBs"
  ],
  "rows": [
    [
      17,
      41,
      60,
      85
    ],
    [
      21,
      41,
      63,
      89
    ],
    [
      37,
      64
    ],
    [
      46,
      69
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "buona-vista-ewl-ewl-1",
    "buona-vista-ewl-ewl-2"
  ],
  "guardian": "buona-vista-ewl-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "EW",
  "branch": "main"
},
{
  "id": 99,
  "name": "Dover EWL",
  "code": "EW21",
  "level": 240,
  "bg": "dover",
  "length": 4000,
  "mapSize": "A",
  "theme": "campus",
  "quota": 2201,
  "hp": 1967170,
  "bossHP": 118030200,
  "species": [
    "Poly Student",
    "Rogue Skateboard"
  ],
  "boss": "Poly Project Golem",
  "landmarks": [
    "Singapore Polytechnic",
    "Dover HDBs",
    "Ulu Pandan Canal"
  ],
  "rows": [
    [
      5,
      27,
      36,
      53,
      63,
      76,
      81,
      94
    ],
    [
      28,
      43
    ],
    [
      43,
      64
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "dover-ewl-1",
    "dover-ewl-2"
  ],
  "guardian": "dover-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 3,
  "line": "EW",
  "branch": "main"
},
{
  "id": 100,
  "name": "Clementi EWL",
  "code": "EW22",
  "level": 242,
  "bg": "clementi",
  "length": 4000,
  "mapSize": "B",
  "theme": "mall",
  "quota": 2201,
  "hp": 2012251,
  "bossHP": 120735060,
  "species": [
    "Tuition Kid",
    "Rogue Assessment Book"
  ],
  "boss": "Tuition Master",
  "landmarks": [
    "Clementi Mall",
    "Clementi Interchange",
    "321 Clementi"
  ],
  "rows": [
    [
      38,
      51
    ],
    [
      15,
      43,
      62,
      88
    ],
    [
      37,
      63
    ],
    [
      26,
      50,
      65,
      82
    ]
  ],
  "styles": [
    0,
    1
  ],
  "skins": [
    "clementi-ewl-1",
    "clementi-ewl-2"
  ],
  "guardian": "clementi-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "EW",
  "branch": "main"
},
{
  "id": 101,
  "name": "Jurong East EWL",
  "code": "EW24",
  "level": 244,
  "bg": "jurong-east-ewl",
  "length": 4000,
  "mapSize": "B",
  "theme": "plaza",
  "quota": 2201,
  "hp": 2058009,
  "bossHP": 123480540,
  "species": [
    "Mall Hopper",
    "Rogue Escalator"
  ],
  "boss": "Jurong Gateway Titan",
  "landmarks": [
    "JEM",
    "Westgate",
    "Jurong East Interchange"
  ],
  "rows": [
    [
      14,
      36,
      58,
      96
    ],
    [
      35,
      52
    ],
    [
      28,
      53
    ],
    [
      4,
      30,
      38,
      64,
      73,
      94
    ]
  ],
  "styles": [
    0,
    0
  ],
  "skins": [
    "jurong-east-ewl-ewl-1",
    "jurong-east-ewl-ewl-2"
  ],
  "guardian": "jurong-east-ewl-ewl-boss",
  "platformSpacing": 185,
  "layoutPilot": true,
  "platformLevels": 4,
  "line": "EW",
  "branch": "main"
},
])
export const ewlEndLevel = ewlAreas.at(-1).level + 2
