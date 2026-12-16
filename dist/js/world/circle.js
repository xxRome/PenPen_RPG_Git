// Ordered campaign sectors. Only entries in circleAreas are playable. IDs are
// persistent save keys, independent of route position. Add later sectors here,
// retaining their old IDs where applicable and allocating new IDs above 36.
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
    "population": 52,
    "hp": 25000,
    "bossHP": 200000,
    "species": [
      "Luggage Mimic",
      "Cable Car Sprite"
    ],
    "boss": "Harbour Admiral",
    "landmarks": [
      "VivoCity",
      "HarbourFront Centre",
      "Singapore Cable Car"
    ],
    "rows": [
      [
        8,
        43,
        55,
        92
      ],
      [
        18,
        79
      ],
      [
        8,
        42,
        58,
        93
      ]
    ],
    "styles": [
      0,
      2
    ]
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
    "population": 54,
    "hp": 35000,
    "bossHP": 280000,
    "species": [
      "Cargo Container Mimic",
      "Forklift Bot"
    ],
    "boss": "Container Colossus",
    "landmarks": [
      "Keppel Distripark",
      "Singapore Art Museum at Tanjong Pagar Distripark",
      "Church of St Teresa"
    ],
    "rows": [
      [
        7,
        45,
        55,
        94
      ],
      [
        11,
        37,
        49,
        88
      ],
      [
        23,
        77
      ]
    ],
    "styles": [
      0,
      0
    ]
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
    "population": 56,
    "hp": 45000,
    "bossHP": 360000,
    "species": [
      "Long-tailed Macaque",
      "Forest Vine Spirit"
    ],
    "boss": "Canopy Guardian",
    "landmarks": [
      "Henderson Waves",
      "Alkaff Mansion",
      "Telok Blangah Hill Park"
    ],
    "rows": [
      [
        7,
        32,
        42,
        70,
        78,
        94
      ],
      [
        14,
        48,
        59,
        87
      ],
      [
        26,
        74
      ]
    ],
    "styles": [
      1,
      2
    ]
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
    "population": 60,
    "hp": 55000,
    "bossHP": 460000,
    "species": [
      "Coastal Crab",
      "Mangrove Spirit"
    ],
    "boss": "Mangrove Monarch",
    "landmarks": [
      "Dragon's Teeth Gate",
      "Berlayer Creek",
      "Fort Labrador"
    ],
    "rows": [
      [
        6,
        43,
        54,
        94
      ],
      [
        14,
        46,
        56,
        87
      ],
      [
        24,
        78
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "labrador1",
      "labrador3"
    ],
    "guardian": "labrador5"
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
    "population": 62,
    "hp": 67000,
    "bossHP": 600000,
    "species": [
      "Vegetable Crate Mimic",
      "Rogue Pallet Jack"
    ],
    "boss": "Wholesale Warlord",
    "landmarks": [
      "Pasir Panjang Food Centre",
      "Reflections at Bukit Chandu",
      "Pasir Panjang Wholesale Centre"
    ],
    "rows": [
      [
        8,
        39,
        50,
        91
      ],
      [
        12,
        46,
        57,
        86
      ],
      [
        21,
        77
      ]
    ],
    "styles": [
      0,
      0
    ]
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
    "population": 66,
    "hp": 85000,
    "bossHP": 760000,
    "species": [
      "Mythic Tiger Spirit",
      "Stone Guardian"
    ],
    "boss": "Jade Tiger King",
    "landmarks": [
      "Entrance arch",
      "Ten Courts of Hell complex",
      "Mythological statue gardens"
    ],
    "rows": [
      [
        7,
        41,
        54,
        94
      ],
      [
        14,
        46,
        58,
        87
      ],
      [
        24,
        76
      ]
    ],
    "styles": [
      0,
      1
    ],
    "skins": [
      "hawpar1",
      "hawpar3"
    ],
    "guardian": "hawpar5"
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
    "population": 68,
    "hp": 115000,
    "bossHP": 1080000,
    "species": [
      "Flying Textbook",
      "Lab Bot"
    ],
    "boss": "Professor Acorn",
    "landmarks": [
      "NUS campus",
      "National University Hospital",
      "Kent Ridge Park"
    ],
    "rows": [
      [
        8,
        38,
        49,
        91
      ],
      [
        12,
        81
      ],
      [
        7,
        43,
        58,
        94
      ]
    ],
    "styles": [
      2,
      0
    ],
    "skins": [
      "kent1",
      "kent3"
    ],
    "guardian": "kent5"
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
    "population": 70,
    "hp": 133000,
    "bossHP": 1240000,
    "species": [
      "Prototype Robot",
      "Research Drone"
    ],
    "boss": "Circuit Sovereign",
    "landmarks": [
      "Fusionopolis",
      "Biopolis",
      "Mediapolis"
    ],
    "rows": [
      [
        6,
        39,
        51,
        94
      ],
      [
        14,
        47,
        59,
        86
      ],
      [
        24,
        78
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "onenorth1",
      "onenorth3"
    ],
    "guardian": "onenorth5"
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
    "population": 66,
    "hp": 150000,
    "bossHP": 1410000,
    "species": [
      "Microphone Mimic",
      "Flying Books"
    ],
    "boss": "Concert Maestro",
    "landmarks": [
      "The Star Vista",
      "Ministry of Education",
      "Buona Vista MRT interchange"
    ],
    "rows": [
      [
        6,
        46,
        54,
        94
      ],
      [
        9,
        44,
        56,
        91
      ],
      [
        13,
        47,
        53,
        87
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "buona1",
      "buona3"
    ],
    "guardian": "buona5",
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
    "population": 72,
    "hp": 170000,
    "bossHP": 1600000,
    "species": [
      "Espresso Slime",
      "Cafe Cat"
    ],
    "boss": "Barista Bear",
    "landmarks": [
      "Lorong Mambong shophouses",
      "Holland Village Market and Food Centre",
      "Holland Village windmill motif"
    ],
    "rows": [
      [
        7,
        34,
        42,
        67,
        75,
        94
      ],
      [
        14,
        45,
        55,
        86
      ],
      [
        24,
        77
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "holland1",
      "holland3"
    ],
    "guardian": "holland5"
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
    "population": 74,
    "hp": 195000,
    "bossHP": 1850000,
    "species": [
      "Orchid Wisp",
      "Garden Monitor Lizard"
    ],
    "boss": "Orchid Empress",
    "landmarks": [
      "National Orchid Garden",
      "Bandstand",
      "Swan Lake"
    ],
    "rows": [
      [
        6,
        43,
        56,
        94
      ],
      [
        10,
        46,
        54,
        90
      ],
      [
        14,
        48,
        52,
        86
      ]
    ],
    "styles": [
      2,
      0
    ],
    "skins": [
      "botanic1",
      "botanic3"
    ],
    "guardian": "botanic5",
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
    "population": 76,
    "hp": 220000,
    "bossHP": 2100000,
    "species": [
      "Football Mimic",
      "Park Otter"
    ],
    "boss": "Riverside Striker",
    "landmarks": [
      "Junction 8",
      "Bishan Stadium",
      "Bishan–Ang Mo Kio Park"
    ],
    "rows": [
      [
        6,
        43,
        55,
        94
      ],
      [
        10,
        46,
        54,
        90
      ],
      [
        14,
        48,
        52,
        86
      ]
    ],
    "styles": [
      0,
      1
    ],
    "skins": [
      "stadium1",
      "bishan3"
    ],
    "guardian": "bishan5",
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
    "population": 76,
    "hp": 240000,
    "bossHP": 2320000,
    "species": [
      "Schoolbag Mimic",
      "Rogue Office Bot"
    ],
    "boss": "Tech Park Titan",
    "landmarks": [
      "New Tech Park / NTP+",
      "Australian International School",
      "St Gabriel's Primary School"
    ],
    "rows": [
      [
        7,
        36,
        44,
        69,
        77,
        94
      ],
      [
        14,
        46,
        56,
        88
      ],
      [
        24,
        78
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "lorong1",
      "lorong2"
    ],
    "guardian": "lorong5"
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
    "population": 78,
    "hp": 270000,
    "bossHP": 2560000,
    "species": [
      "Rogue Trolley",
      "Shopping Bag Mimic"
    ],
    "boss": "NEX Mall Guardian",
    "landmarks": [
      "NEX",
      "Serangoon MRT interchange",
      "Serangoon Central HDB estate"
    ],
    "rows": [
      [
        6,
        46,
        54,
        94
      ],
      [
        10,
        44,
        56,
        90
      ],
      [
        14,
        48,
        52,
        86
      ]
    ],
    "styles": [
      0,
      1
    ],
    "skins": [
      "trolley",
      "serangoon-cc3"
    ],
    "guardian": "serangoon-cc5",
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
    "population": 80,
    "hp": 300000,
    "bossHP": 2850000,
    "species": [
      "Industrial Robot",
      "Mechanical Gear Sprite"
    ],
    "boss": "Factory Overseer",
    "landmarks": [
      "18 Tai Seng",
      "BreadTalk IHQ building",
      "Paya Lebar iPark"
    ],
    "rows": [
      [
        8,
        42,
        54,
        94
      ],
      [
        14,
        47,
        57,
        87
      ],
      [
        24,
        77
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "taiseng1",
      "taiseng3"
    ],
    "guardian": "taiseng5"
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
    "population": 82,
    "hp": 340000,
    "bossHP": 3250000,
    "species": [
      "Market Rat",
      "Workshop Slime"
    ],
    "boss": "Circuit Road Mechanic",
    "landmarks": [
      "Circuit Road HDB estate",
      "Circuit Road Food Centre",
      "MacPherson industrial workshops"
    ],
    "rows": [
      [
        6,
        44,
        56,
        94
      ],
      [
        10,
        46,
        54,
        90
      ],
      [
        14,
        48,
        52,
        86
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "marketrat",
      "macpherson3"
    ],
    "guardian": "macpherson5",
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
    "population": 84,
    "hp": 365000,
    "bossHP": 3500000,
    "species": [
      "Parcel Mimic",
      "Delivery Drone"
    ],
    "boss": "Postal Commander",
    "landmarks": [
      "Paya Lebar Quarter",
      "Paya Lebar Square",
      "SingPost Centre"
    ],
    "rows": [
      [
        7,
        43,
        55,
        93
      ],
      [
        11,
        46,
        54,
        89
      ],
      [
        15,
        48,
        52,
        85
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "paya1",
      "drone"
    ],
    "guardian": "paya5",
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
    "mapSize": "B",
    "theme": "market",
    "quota": 24,
    "population": 86,
    "hp": 400000,
    "bossHP": 3850000,
    "species": [
      "Fried Carrot Cake Slime",
      "Food Tray Mimic"
    ],
    "boss": "Hawker King",
    "landmarks": [
      "Old Airport Road Food Centre",
      "Goodman Arts Centre",
      "Kallang Estate"
    ],
    "rows": [
      [
        7,
        43,
        55,
        94
      ],
      [
        13,
        85
      ],
      [
        8,
        45,
        55,
        91
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "mountbatten-sector4-1",
      "mountbatten-sector4-2"
    ],
    "guardian": "mountbatten-sector4-boss",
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
    "mapSize": "C",
    "theme": "park",
    "quota": 24,
    "population": 88,
    "hp": 440000,
    "bossHP": 4200000,
    "species": [
      "Football Mimic",
      "Shuttlecock Sprite"
    ],
    "boss": "Lion Captain",
    "landmarks": [
      "National Stadium",
      "Indoor Stadium",
      "Kallang Wave Mall"
    ],
    "rows": [
      [
        7,
        45,
        55,
        94
      ],
      [
        17,
        83
      ],
      [
        8,
        42,
        58,
        92
      ],
      [
        29,
        71
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "stadium-sector4-1",
      "stadium-sector4-2"
    ],
    "guardian": "stadium-sector4-boss",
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
    "mapSize": "C",
    "theme": "railway",
    "quota": 24,
    "population": 90,
    "hp": 480000,
    "bossHP": 4600000,
    "species": [
      "Traffic Cone Mimic",
      "Roadwork Bot"
    ],
    "boss": "Highway Titan",
    "landmarks": [
      "Golden Mile Complex",
      "The Concourse",
      "Nicoll Highway Bridge"
    ],
    "rows": [
      [
        8,
        91
      ],
      [
        6,
        42,
        57,
        94
      ],
      [
        18,
        50,
        56,
        82
      ],
      [
        28,
        74
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "nicoll-sector4-1",
      "nicoll-sector4-2"
    ],
    "guardian": "nicoll-sector4-boss",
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
    "mapSize": "C",
    "theme": "plaza",
    "quota": 24,
    "population": 92,
    "hp": 525000,
    "bossHP": 5000000,
    "species": [
      "Fountain Spirit",
      "Ferris Wheel Sprite"
    ],
    "boss": "Golden Fortune Guardian",
    "landmarks": [
      "Suntec City",
      "Fountain of Wealth",
      "Singapore Flyer"
    ],
    "rows": [
      [
        7,
        46,
        54,
        93
      ],
      [
        11,
        47,
        53,
        89
      ],
      [
        15,
        48,
        52,
        85
      ],
      [
        25,
        75
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "promenade-sector4-1",
      "promenade-sector4-2"
    ],
    "guardian": "promenade-sector4-boss",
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
    "population": 94,
    "hp": 575000,
    "bossHP": 5500000,
    "species": [
      "Microphone Mimic",
      "Musical Note Wisp"
    ],
    "boss": "Maestro Forte",
    "landmarks": [
      "Esplanade Theatres",
      "Jubilee Bridge",
      "Merlion Park"
    ],
    "rows": [
      [
        6,
        46,
        54,
        94
      ],
      [
        15,
        85
      ],
      [
        9,
        45,
        55,
        91
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "esplanade-sector4-1",
      "esplanade-sector4-2"
    ],
    "guardian": "esplanade-sector4-boss",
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
    "mapSize": "B",
    "theme": "heritage",
    "quota": 24,
    "population": 96,
    "hp": 625000,
    "bossHP": 6000000,
    "species": [
      "Paint Slime",
      "Book Sprite"
    ],
    "boss": "Palette Prince",
    "landmarks": [
      "National Museum",
      "CHIJMES",
      "SMU"
    ],
    "rows": [
      [
        7,
        44,
        55,
        93
      ],
      [
        13,
        86
      ],
      [
        8,
        47,
        57,
        92
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "bras-sector4-1",
      "bras-sector4-2"
    ],
    "guardian": "bras-sector4-boss",
    "town": false
  }
,
  {
    "id": 42,
    "name": "Dhoby Ghaut CCL",
    "code": "CC1",
    "level": 96,
    "sector": 5,
    "bg": "dhoby-cc",
    "length": 4000,
    "mapSize": "C",
    "theme": "plaza",
    "quota": 24,
    "population": 98,
    "hp": 685000,
    "bossHP": 6550000,
    "species": [
      "Shopping Bag Mimic",
      "Cinema Reel Sprite"
    ],
    "boss": "Plaza Phantom",
    "landmarks": [
      "Plaza Singapura",
      "The Cathay",
      "Istana Park"
    ],
    "rows": [
      [
        7,
        46,
        54,
        93
      ],
      [
        11,
        47,
        53,
        89
      ],
      [
        15,
        48,
        52,
        85
      ],
      [
        25,
        75
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "dhoby-cc-sector5-1",
      "dhoby-cc-sector5-2"
    ],
    "guardian": "dhoby-cc-sector5-boss",
    "town": true
  },
  {
    "id": 43,
    "name": "City Hall",
    "code": "NS25",
    "level": 98,
    "sector": 5,
    "bg": "cityhall",
    "length": 4000,
    "mapSize": "A",
    "theme": "heritage",
    "quota": 24,
    "population": 100,
    "hp": 750000,
    "bossHP": 7150000,
    "species": [
      "Heritage Statue Golem",
      "Gallery Frame Mimic"
    ],
    "boss": "Civic Guardian",
    "landmarks": [
      "National Gallery",
      "St Andrew’s Cathedral",
      "Raffles City"
    ],
    "rows": [
      [
        6,
        48,
        52,
        94
      ],
      [
        10,
        47,
        53,
        90
      ],
      [
        14,
        46,
        54,
        86
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "cityhall-sector5-1",
      "cityhall-sector5-2"
    ],
    "guardian": "cityhall-sector5-boss",
    "town": true
  },
  {
    "id": 44,
    "name": "Raffles Place",
    "code": "NS26",
    "level": 100,
    "sector": 5,
    "bg": "raffles",
    "length": 4000,
    "mapSize": "C",
    "theme": "plaza",
    "quota": 24,
    "population": 102,
    "hp": 820000,
    "bossHP": 7800000,
    "species": [
      "Briefcase Mimic",
      "Gold Coin Sprite"
    ],
    "boss": "Bull Market Sovereign",
    "landmarks": [
      "UOB Plaza",
      "One Raffles Place",
      "Fullerton Hotel"
    ],
    "rows": [
      [
        8,
        45,
        55,
        92
      ],
      [
        15,
        47,
        53,
        85
      ],
      [
        10,
        44,
        56,
        90
      ],
      [
        27,
        73
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "raffles-sector5-1",
      "raffles-sector5-2"
    ],
    "guardian": "raffles-sector5-boss",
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
    "mapSize": "C",
    "theme": "harbour",
    "quota": 24,
    "population": 104,
    "hp": 900000,
    "bossHP": 8550000,
    "species": [
      "Waterfront Spirit",
      "Luxury Yacht Mimic"
    ],
    "boss": "Marina Leviathan",
    "landmarks": [
      "Marina One",
      "Singapore Conference Hall",
      "Marina Bay waterfront"
    ],
    "rows": [
      [
        7,
        47,
        53,
        93
      ],
      [
        13,
        46,
        54,
        87
      ],
      [
        10,
        42,
        58,
        90
      ],
      [
        25,
        75
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "marina-sector5-1",
      "marina-sector5-2"
    ],
    "guardian": "marina-sector5-boss",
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
    "mapSize": "C",
    "theme": "park",
    "quota": 24,
    "population": 106,
    "hp": 985000,
    "bossHP": 9350000,
    "species": [
      "Supertree Spirit",
      "Crystal Lotus Sprite"
    ],
    "boss": "Skyline Empress",
    "landmarks": [
      "Marina Bay Sands",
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
      ]
    ],
    "styles": [
      1,
      0
    ],
    "skins": [
      "bayfront-sector5-1",
      "bayfront-sector5-2"
    ],
    "guardian": "bayfront-sector5-boss",
    "town": true
  },
  {
    "id": 45,
    "name": "Downtown",
    "code": "DT17",
    "level": 106,
    "sector": 5,
    "bg": "downtown",
    "length": 4000,
    "mapSize": "C",
    "theme": "digital",
    "quota": 24,
    "population": 108,
    "hp": 1080000,
    "bossHP": 10200000,
    "species": [
      "Financial Terminal Bot",
      "Stock Chart Sprite"
    ],
    "boss": "Market Overlord",
    "landmarks": [
      "Marina Bay Financial Centre",
      "Asia Square",
      "One Raffles Quay"
    ],
    "rows": [
      [
        7,
        44,
        56,
        93
      ],
      [
        15,
        85
      ],
      [
        8,
        43,
        57,
        92
      ],
      [
        28,
        72
      ]
    ],
    "styles": [
      0,
      2
    ],
    "skins": [
      "downtown-sector5-1",
      "downtown-sector5-2"
    ],
    "guardian": "downtown-sector5-boss",
    "town": false
  }
])
export const futureSectors=Object.freeze([])
export const campaignEndLevel=circleAreas.at(-1).level+2
export const activeSector=Math.max(...circleAreas.map(z=>z.sector??1))
export const nextSector=futureSectors.find(z=>z.sector>activeSector)
export const retiredCircleIds=Object.freeze([18,22,30])
// Old CCL IDs remain valid for migration, including temporarily inactive areas.
export const legacyCircleIds=Object.freeze(Array.from({length:19},(_,i)=>i+14))
