// Ordered campaign sectors. Only entries in circleAreas are playable. IDs are
// persistent save keys, independent of route position. Add later sectors here,
// retaining their old IDs where applicable and allocating new IDs above 36.
// v40.00: City Hall (43) and Raffles Place (44) removed (IDs retired, never
// reused — they return as NSL/EWL maps with new IDs); Downtown (45) moved to
// the DTL East fork in downtown-line.js; Bayfront (32) is now the last CCL
// map and a mob-free interchange hub for both DTL forks.
// v42.19: Type B drops from 6 platform levels to 5 — every Type B record
// below (the mapSize 'B' sector records and the Type B pilot records)
// loses a row. Most lose their top row; Promenade, Marina Bay and Dhoby
// Ghaut CCL (towns) and Nicoll Highway instead drop their fifth row and
// keep the old single-segment top row as the new top tier (a two-segment
// top tier would give the towns a second elite lane, and Nicoll's high
// safe ledge would land out of jump reach), and HarbourFront CCL's
// third row is re-spaced so its step safe ledge stays reachable.
export const circleAreas=Object.freeze([
  {
    "id": 33,
    "name": "HarbourFront CCL",
    "code": "CC29",
    "bg": "harbour-cc",
    "length": 5000,
    "theme": "harbour",
    "level": 50,
    "quota": 20,
    "hp": 25000,
    "bossHP": 200000,
    "species": [
      "Cable Car Selfie Influencer",
      "Influencer's Ring-Light Tripod"
    ],
    "boss": "Harbour Tai Tai Admiral",
    "skins": [
      "harbour-cc-ccl-1",
      "harbour-cc-ccl-2"
    ],
    "guardian": "harbour-cc-ccl-boss",
    "landmarks": [
      "VivoCity",
      "HarbourFront Centre",
      "Singapore Cable Car"
    ],
    "rows": [
      [
        3,
        24,
        27,
        41,
        48,
        68,
        73,
        91
      ],
      [
        4,
        29,
        34,
        58,
        65,
        85
      ],
      [
        7,
        35,
        38,
        65
      ],
      [
        6,
        29,
        32,
        54
      ]
    ],
    "styles": [
      0,
      2
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2
  },
  {
    "id": 34,
    "name": "Keppel",
    "code": "CC30",
    "bg": "keppel",
    "length": 5200,
    "theme": "railway",
    "level": 52,
    "quota": 21,
    "hp": 35000,
    "bossHP": 280000,
    "species": [
      "Forklift Daredevil",
      "Daredevil's Forklift"
    ],
    "boss": "Keppel Container Colossus",
    "skins": [
      "keppel-ccl-1",
      "keppel-ccl-2"
    ],
    "guardian": "keppel-ccl-boss",
    "landmarks": [
      "Keppel Distripark",
      "Singapore Art Museum at Tanjong Pagar Distripark",
      "Church of St Teresa"
    ],
    "rows": [
      [
        3,
        31,
        36,
        58,
        62,
        92
      ],
      [
        4,
        24,
        31,
        44,
        48,
        66,
        72,
        89
      ],
      [
        4,
        38,
        42,
        69
      ]
    ],
    "styles": [
      0,
      0
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2
  },
  {
    "id": 35,
    "name": "Telok Blangah",
    "code": "CC28",
    "bg": "telok",
    "length": 5100,
    "theme": "park",
    "level": 54,
    "quota": 22,
    "hp": 45000,
    "bossHP": 360000,
    "species": [
      "Macaque-Feeding Tourist",
      "Tourist's Banana Crate"
    ],
    "boss": "Henderson Macaque Alpha",
    "landmarks": [
      "Henderson Waves",
      "Alkaff Mansion",
      "Telok Blangah Hill Park"
    ],
    "rows": [
      [
        4,
        20,
        23,
        39,
        46,
        69,
        72,
        91
      ],
      [
        4,
        26,
        33,
        61,
        66,
        85
      ],
      [
        5,
        37,
        42,
        66
      ],
      [
        5,
        33,
        37,
        55
      ]
    ],
    "styles": [
      1,
      2
    ],
    "skins": [
      "telok-ccl-1",
      "telok-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "telok-ccl-boss"
  },
  {
    "id": 29,
    "name": "Labrador Park",
    "code": "CC27",
    "bg": "labrador",
    "length": 5650,
    "theme": "harbour",
    "level": 56,
    "quota": 23,
    "hp": 55000,
    "bossHP": 460000,
    "species": [
      "Ghost-Hunter YouTuber",
      "Ghost Hunter's Camera Rig"
    ],
    "boss": "Fort Cannon Ghost",
    "landmarks": [
      "Dragon's Teeth Gate",
      "Berlayer Creek",
      "Fort Labrador"
    ],
    "rows": [
      [
        3,
        24,
        28,
        48,
        51,
        69,
        74,
        92
      ],
      [
        7,
        34,
        40,
        64,
        72,
        92
      ],
      [
        3,
        25,
        27,
        44,
        49,
        67
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "labrador-ccl-1",
      "labrador-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "labrador-ccl-boss"
  },
  {
    "id": 36,
    "name": "Pasir Panjang",
    "code": "CC26",
    "bg": "pasir",
    "length": 5400,
    "theme": "market",
    "level": 58,
    "quota": 24,
    "hp": 67000,
    "bossHP": 600000,
    "species": [
      "Wholesale Veggie Auntie",
      "Auntie's Cabbage Cart"
    ],
    "boss": "Wholesale Godfather",
    "skins": [
      "pasir-ccl-1",
      "pasir-ccl-2"
    ],
    "guardian": "pasir-ccl-boss",
    "landmarks": [
      "Pasir Panjang Food Centre",
      "Reflections at Bukit Chandu",
      "Pasir Panjang Wholesale Centre"
    ],
    "rows": [
      [
        6,
        23,
        28,
        48,
        52,
        71,
        75,
        93
      ],
      [
        3,
        20,
        24,
        39,
        46,
        63,
        69,
        92
      ],
      [
        5,
        22,
        28,
        46,
        53,
        71
      ]
    ],
    "styles": [
      0,
      0
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2
  },
  {
    "id": 28,
    "name": "Haw Par Villa",
    "code": "CC25",
    "level": 60,
    "sector": 2,
    "bg": "hawpar",
    "length": 5520,
    "theme": "heritage",
    "quota": 24,
    "hp": 85000,
    "bossHP": 760000,
    "species": [
      "Ten Courts Tour Guide",
      "Guide's Hell Diorama Cart"
    ],
    "boss": "Ten Courts Tiger King",
    "landmarks": [
      "Entrance arch",
      "Ten Courts of Hell complex",
      "Mythological statue gardens"
    ],
    "rows": [
      [
        3,
        35,
        38,
        61,
        67,
        93
      ],
      [
        5,
        29,
        36,
        54,
        59,
        82
      ],
      [
        6,
        30,
        35,
        58
      ]
    ],
    "styles": [
      0,
      1
    ],
    "skins": [
      "hawpar-ccl-1",
      "hawpar-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "hawpar-ccl-boss"
  },
  {
    "id": 27,
    "name": "Kent Ridge",
    "code": "CC24",
    "level": 62,
    "sector": 2,
    "bg": "kent",
    "length": 5350,
    "theme": "campus",
    "quota": 24,
    "hp": 115000,
    "bossHP": 1080000,
    "species": [
      "NUS Mugger Zombie",
      "Mugger's Textbook Trolley"
    ],
    "boss": "Bell-Curve Professor Acorn",
    "landmarks": [
      "NUS campus",
      "National University Hospital",
      "Kent Ridge Park"
    ],
    "rows": [
      [
        5,
        25,
        30,
        44,
        50,
        70,
        76,
        89
      ],
      [
        7,
        22,
        27,
        45,
        49,
        68,
        75,
        89
      ],
      [
        3,
        34,
        40,
        65
      ],
      [
        4,
        27,
        31,
        53
      ]
    ],
    "styles": [
      2,
      0
    ],
    "skins": [
      "kent-ccl-1",
      "kent-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "kent-ccl-boss"
  },
  {
    "id": 26,
    "name": "one-north",
    "code": "CC23",
    "level": 64,
    "sector": 2,
    "bg": "onenorth",
    "length": 5480,
    "theme": "digital",
    "quota": 24,
    "hp": 133000,
    "bossHP": 1240000,
    "species": [
      "Startup Hustle Bro",
      "Hustle Bro's Standing Desk"
    ],
    "boss": "Series Z Unicorn CEO",
    "landmarks": [
      "Fusionopolis",
      "Biopolis",
      "Mediapolis"
    ],
    "rows": [
      [
        3,
        26,
        32,
        59,
        65,
        91
      ],
      [
        3,
        28,
        30,
        55,
        59,
        81
      ],
      [
        5,
        22,
        28,
        51,
        57,
        76
      ],
      [
        3,
        25,
        28,
        54
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "onenorth-ccl-1",
      "onenorth-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "onenorth-ccl-boss"
  },
  {
    "id": 25,
    "name": "Buona Vista",
    "code": "CC22",
    "level": 66,
    "sector": 2,
    "bg": "buona",
    "length": 5350,
    "theme": "plaza",
    "quota": 24,
    "hp": 150000,
    "bossHP": 1410000,
    "species": [
      "Star Vista Busker Diva",
      "Diva's Speaker Trolley"
    ],
    "boss": "Concert Diva Maestro",
    "landmarks": [
      "The Star Vista",
      "Ministry of Education",
      "Buona Vista MRT interchange"
    ],
    "rows": [
      [
        6,
        48,
        54,
        91
      ],
      [
        4,
        45,
        49,
        84
      ],
      [
        5,
        47,
        54,
        98
      ],
      [
        6,
        47,
        53,
        89
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "buona-ccl-1",
      "buona-ccl-2"
    ],
    "platformSpacing": 195,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "buona-ccl-boss",
    "town": true
  },
  {
    "id": 24,
    "name": "Holland Village",
    "code": "CC21",
    "level": 68,
    "sector": 2,
    "bg": "holland",
    "length": 5200,
    "theme": "bazaar",
    "quota": 24,
    "hp": 170000,
    "bossHP": 1600000,
    "species": [
      "Brunch Influencer",
      "Influencer's Brunch Cart"
    ],
    "boss": "Latte Art Bear Godfather",
    "landmarks": [
      "Lorong Mambong shophouses",
      "Holland Village Market and Food Centre",
      "Holland Village windmill motif"
    ],
    "rows": [
      [
        7,
        33,
        35,
        56,
        63,
        83
      ],
      [
        4,
        28,
        30,
        57
      ],
      [
        6,
        27,
        33,
        50
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "holland-ccl-1",
      "holland-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "holland-ccl-boss"
  },
  {
    "id": 23,
    "name": "Botanic Gardens",
    "code": "CC19",
    "level": 70,
    "sector": 2,
    "bg": "botanic",
    "length": 5500,
    "theme": "garden",
    "quota": 24,
    "hp": 195000,
    "bossHP": 1850000,
    "species": [
      "Orchid Garden Tai Tai",
      "Tai Tai's Picnic Cart"
    ],
    "boss": "Orchid Empress Auntie",
    "landmarks": [
      "National Orchid Garden",
      "Bandstand",
      "Swan Lake"
    ],
    "rows": [
      [
        4,
        44,
        51,
        87
      ],
      [
        6,
        45,
        52,
        91
      ],
      [
        5,
        44,
        47,
        85
      ]
    ],
    "styles": [
      2,
      0
    ],
    "skins": [
      "botanic-ccl-1",
      "botanic-ccl-2"
    ],
    "platformSpacing": 195,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "botanic-ccl-boss",
    "town": true
  },
  {
    "id": 21,
    "name": "Bishan",
    "code": "CC15",
    "level": 72,
    "sector": 3,
    "bg": "bishan",
    "length": 5500,
    "theme": "park",
    "quota": 24,
    "hp": 220000,
    "bossHP": 2100000,
    "species": [
      "Tuition Kid",
      "Tuition Kid's Book Trolley"
    ],
    "boss": "Kiasu Tiger Mum",
    "landmarks": [
      "Junction 8",
      "Bishan Stadium",
      "Bishan–Ang Mo Kio Park"
    ],
    "rows": [
      [
        3,
        43,
        48,
        83
      ],
      [
        2,
        47,
        50,
        90
      ],
      [
        5,
        40,
        45,
        88
      ]
    ],
    "styles": [
      0,
      1
    ],
    "skins": [
      "bishan-ccl-1",
      "bishan-ccl-2"
    ],
    "platformSpacing": 195,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "bishan-ccl-boss",
    "town": true
  },
  {
    "id": 37,
    "name": "Lorong Chuan",
    "code": "CC14",
    "level": 74,
    "sector": 3,
    "bg": "lorong",
    "length": 5450,
    "theme": "campus",
    "quota": 24,
    "hp": 240000,
    "bossHP": 2320000,
    "species": [
      "Kopi Runner",
      "Runner's Kopi Cart"
    ],
    "boss": "Tech Park Landlord King",
    "landmarks": [
      "New Tech Park / NTP+",
      "Australian International School",
      "St Gabriel's Primary School"
    ],
    "rows": [
      [
        6,
        28,
        34,
        52,
        56,
        84
      ],
      [
        4,
        27,
        29,
        60
      ],
      [
        7,
        27,
        32,
        55
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "lorong-ccl-1",
      "lorong-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "lorong-ccl-boss"
  },
  {
    "id": 38,
    "name": "Serangoon CCL",
    "code": "CC13",
    "level": 76,
    "sector": 3,
    "bg": "serangoon-cc",
    "length": 5500,
    "theme": "mall",
    "quota": 24,
    "hp": 270000,
    "bossHP": 2560000,
    "species": [
      "NEX Dog Mum",
      "Dog Mum's Pet Stroller"
    ],
    "boss": "NEX Dogfather",
    "landmarks": [
      "NEX",
      "Serangoon MRT interchange",
      "Serangoon Central HDB estate"
    ],
    "rows": [
      [
        2,
        48,
        54,
        98
      ],
      [
        3,
        40,
        43,
        85
      ],
      [
        2,
        46,
        51,
        95
      ],
      [
        4,
        47,
        52,
        95
      ]
    ],
    "styles": [
      0,
      1
    ],
    "skins": [
      "serangoon-cc-ccl-1",
      "serangoon-cc-ccl-2"
    ],
    "platformSpacing": 195,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "serangoon-cc-ccl-boss",
    "town": true
  },
  {
    "id": 39,
    "name": "Tai Seng",
    "code": "CC11",
    "level": 78,
    "sector": 3,
    "bg": "taiseng",
    "length": 5650,
    "theme": "digital",
    "quota": 24,
    "hp": 300000,
    "bossHP": 2850000,
    "species": [
      "Night-Shift Bread Zombie",
      "Zombie's Croissant Cart"
    ],
    "boss": "Robo-Foreman Overseer",
    "landmarks": [
      "18 Tai Seng",
      "BreadTalk IHQ building",
      "Paya Lebar iPark"
    ],
    "rows": [
      [
        6,
        27,
        33,
        57,
        62,
        89
      ],
      [
        4,
        22,
        29,
        56,
        61,
        79
      ],
      [
        5,
        36,
        39,
        61
      ],
      [
        3,
        29,
        34,
        51
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "taiseng-ccl-1",
      "taiseng-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "taiseng-ccl-boss"
  },
  {
    "id": 20,
    "name": "MacPherson",
    "code": "CC10",
    "level": 80,
    "sector": 3,
    "bg": "macpherson",
    "length": 5600,
    "theme": "market",
    "quota": 24,
    "hp": 340000,
    "bossHP": 3250000,
    "species": [
      "Ah Beng Mechanic",
      "Ah Beng's Tyre Cart"
    ],
    "boss": "Towkay Mechanic",
    "landmarks": [
      "Circuit Road HDB estate",
      "Circuit Road Food Centre",
      "MacPherson industrial workshops"
    ],
    "rows": [
      [
        4,
        40,
        45,
        80
      ],
      [
        4,
        46,
        52,
        93
      ],
      [
        6,
        47,
        53,
        92
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "macpherson-ccl-1",
      "macpherson-ccl-2"
    ],
    "platformSpacing": 195,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "macpherson-ccl-boss",
    "town": true
  },
  {
    "id": 19,
    "name": "Paya Lebar",
    "code": "CC9",
    "level": 82,
    "sector": 3,
    "bg": "paya",
    "length": 5750,
    "theme": "plaza",
    "quota": 24,
    "hp": 365000,
    "bossHP": 3500000,
    "species": [
      "Off-Day Domestic Helper",
      "Helper's Picnic Trolley"
    ],
    "boss": "Off-Day Construction King",
    "landmarks": [
      "Paya Lebar Quarter",
      "Paya Lebar Square",
      "SingPost Centre"
    ],
    "rows": [
      [
        4,
        41,
        46,
        83
      ],
      [
        6,
        44,
        48,
        84
      ],
      [
        3,
        45,
        51,
        92
      ],
      [
        6,
        41,
        47,
        83
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "paya-ccl-1",
      "paya-ccl-2"
    ],
    "platformSpacing": 195,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "paya-ccl-boss",
    "town": true
  },
  {
    "id": 40,
    "name": "Mountbatten",
    "code": "CC7",
    "level": 84,
    "sector": 4,
    "bg": "mountbatten",
    "length": 3200,
    "mapSize": "A",
    "theme": "market",
    "quota": 24,
    "hp": 400000,
    "bossHP": 3850000,
    "species": [
      "Carrot Cake Hawker Uncle",
      "Hawker's Wok Cart"
    ],
    "boss": "Old Airport Hawker King",
    "landmarks": [
      "Old Airport Road Food Centre",
      "Goodman Arts Centre",
      "Kallang Estate"
    ],
    "rows": [
      [
        6,
        31,
        34,
        57,
        64,
        86
      ],
      [
        5,
        36,
        43,
        67
      ],
      [
        5,
        30,
        36,
        54
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "mountbatten-ccl-1",
      "mountbatten-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "mountbatten-ccl-boss",
    "town": false
  },
  {
    "id": 17,
    "name": "Stadium",
    "code": "CC6",
    "level": 86,
    "sector": 4,
    "bg": "stadium",
    "length": 4000,
    "mapSize": "B",
    "theme": "park",
    "quota": 24,
    "hp": 440000,
    "bossHP": 4200000,
    "species": [
      "Kallang Roar Football Uncle",
      "Uncle's Cooler Cart"
    ],
    "boss": "Kallang Roar Beer-Belly King",
    "landmarks": [
      "National Stadium",
      "Indoor Stadium",
      "Kallang Wave Mall"
    ],
    "rows": [
      [
        7,
        32,
        34,
        64,
        68,
        93
      ],
      [
        3,
        22,
        27,
        54,
        60,
        85
      ],
      [
        6,
        21,
        26,
        47,
        51,
        69
      ],
      [
        7,
        24,
        31,
        53
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "stadium-ccl-1",
      "stadium-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "stadium-ccl-boss",
    "town": false
  },
  {
    "id": 41,
    "name": "Nicoll Highway",
    "code": "CC5",
    "level": 88,
    "sector": 4,
    "bg": "nicoll",
    "length": 4000,
    "mapSize": "B",
    "theme": "railway",
    "quota": 24,
    "hp": 480000,
    "bossHP": 4600000,
    "species": [
      "Mookata Uncle",
      "Uncle's Mookata Grill Cart"
    ],
    "boss": "Golden Mile Disco King",
    "landmarks": [
      "Golden Mile Complex",
      "The Concourse",
      "Nicoll Highway Bridge"
    ],
    "rows": [
      [
        5,
        31,
        35,
        63,
        70,
        93
      ],
      [
        5,
        29,
        36,
        61,
        65,
        88
      ],
      [
        5,
        36,
        43,
        72
      ],
      [
        7,
        32,
        37,
        62
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "nicoll-ccl-1",
      "nicoll-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "nicoll-ccl-boss",
    "town": false
  },
  {
    "id": 16,
    "name": "Promenade",
    "code": "CC4",
    "level": 90,
    "sector": 4,
    "bg": "promenade",
    "length": 4000,
    "mapSize": "B",
    "theme": "plaza",
    "quota": 24,
    "hp": 525000,
    "bossHP": 5000000,
    "species": [
      "Fountain Wish Uncle",
      "Uncle's Coin Sack Cart"
    ],
    "boss": "Fountain Money God",
    "landmarks": [
      "Suntec City",
      "Fountain of Wealth",
      "Singapore Flyer"
    ],
    "rows": [
      [
        6,
        47,
        54,
        92
      ],
      [
        6,
        40,
        43,
        85
      ],
      [
        2,
        47,
        52,
        93
      ],
      [
        33,
        76
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "promenade-ccl-1",
      "promenade-ccl-2"
    ],
    "platformSpacing": 195,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "promenade-ccl-boss",
    "town": true
  },
  {
    "id": 15,
    "name": "Esplanade",
    "code": "CC3",
    "level": 92,
    "sector": 4,
    "bg": "esplanade",
    "length": 4000,
    "mapSize": "A",
    "theme": "river",
    "quota": 24,
    "hp": 575000,
    "bossHP": 5500000,
    "species": [
      "Usher Auntie",
      "Usher's Programme Trolley"
    ],
    "boss": "Durian Maestro Forte",
    "landmarks": [
      "Esplanade Theatres",
      "Jubilee Bridge",
      "Merlion Park"
    ],
    "rows": [
      [
        4,
        20,
        24,
        49,
        52,
        69,
        73,
        90
      ],
      [
        4,
        36,
        40,
        74
      ],
      [
        3,
        29,
        31,
        53
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "esplanade-ccl-1",
      "esplanade-ccl-2"
    ],
    "guardian": "esplanade-ccl-boss",
    "platformSpacing": 185,
    "layoutPilot": true,
    "town": false
  },
  {
    "id": 14,
    "name": "Bras Basah",
    "code": "CC2",
    "level": 94,
    "sector": 4,
    "bg": "bras",
    "length": 3200,
    "mapSize": "A",
    "theme": "heritage",
    "quota": 24,
    "hp": 625000,
    "bossHP": 6000000,
    "species": [
      "MIA Groupmate",
      "MIA's Laptop Trolley"
    ],
    "boss": "CHIJMES Wedding Crasher",
    "landmarks": [
      "National Museum",
      "CHIJMES",
      "SMU"
    ],
    "rows": [
      [
        3,
        29,
        32,
        52,
        57,
        77
      ],
      [
        3,
        24,
        28,
        60
      ],
      [
        4,
        27,
        34,
        54
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "bras-ccl-1",
      "bras-ccl-2"
    ],
    "platformSpacing": 185,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "bras-ccl-boss",
    "town": false
  },
  {
    "id": 42,
    "name": "Dhoby Ghaut CCL",
    "code": "CC1",
    "level": 96,
    "sector": 5,
    "bg": "dhoby-cc",
    "length": 4000,
    "mapSize": "B",
    "theme": "plaza",
    "quota": 24,
    "hp": 685000,
    "bossHP": 6550000,
    "species": [
      "Popcorn Hoarder",
      "Hoarder's Popcorn Trolley"
    ],
    "boss": "Plaza Phantom Queue God",
    "landmarks": [
      "Plaza Singapura",
      "The Cathay",
      "Istana Park"
    ],
    "rows": [
      [
        3,
        40,
        47,
        83
      ],
      [
        3,
        42,
        46,
        86
      ],
      [
        6,
        45,
        52,
        94
      ],
      [
        20,
        71
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "dhoby-cc-ccl-1",
      "dhoby-cc-ccl-2"
    ],
    "platformSpacing": 195,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "dhoby-cc-ccl-boss",
    "town": true
  },
  {
    "id": 31,
    "name": "Marina Bay",
    "code": "NS27",
    "level": 102,
    "sector": 5,
    "bg": "marina",
    "length": 4000,
    "mapSize": "B",
    "theme": "harbour",
    "quota": 24,
    "hp": 900000,
    "bossHP": 8550000,
    "species": [
      "Marina Bay Jogger Bro",
      "Bro's Protein Cart"
    ],
    "boss": "Marina Tai Tai Leviathan",
    "landmarks": [
      "Marina One",
      "Singapore Conference Hall",
      "Marina Bay waterfront"
    ],
    "rows": [
      [
        4,
        43,
        46,
        86
      ],
      [
        4,
        45,
        50,
        95
      ],
      [
        4,
        43,
        50,
        89
      ],
      [
        23,
        74
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "marina-ccl-1",
      "marina-ccl-2"
    ],
    "platformSpacing": 195,
    "layoutPilot": true,
    "layoutRollout": 2,
    "guardian": "marina-ccl-boss",
    "town": true
  },
  {
    "id": 32,
    "name": "Bayfront",
    "code": "CC34",
    "level": 104,
    "sector": 5,
    "bg": "bayfront",
    "length": 4000,
    "mapSize": "B",
    "theme": "park",
    "quota": 0,
    "hp": 0,
    "bossHP": 0,
    "species": [],
    "landmarks": [
      "ArtScience Museum",
      "Supertree Grove"
    ],
    "rows": [
      [
        6,
        45,
        55,
        94
      ],
      [
        11,
        48,
        52,
        89
      ],
      [
        17,
        46,
        54,
        83
      ],
      [
        26,
        74
      ],
      [
        21,
        47,
        53,
        79
      ]
    ],
    "styles": [
      1,
      0
    ],
    "town": true,
    "hub": true
  }
])
export const futureSectors=Object.freeze([])
export const campaignEndLevel=circleAreas.at(-1).level+2
export const activeSector=Math.max(...circleAreas.map(z=>z.sector??1))
export const nextSector=futureSectors.find(z=>z.sector>activeSector)
export const retiredCircleIds=Object.freeze([18,22,30,43,44])
// Old CCL IDs remain valid for migration, including temporarily inactive areas.
export const legacyCircleIds=Object.freeze(Array.from({length:19},(_,i)=>i+14))
