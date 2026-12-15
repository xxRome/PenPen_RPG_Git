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
  }
])
export const futureSectors=Object.freeze([
  {
    "sector": 2,
    "maps": [
      {
        "id": 28,
        "name": "Haw Par Villa",
        "code": "CC25",
        "level": 60
      },
      {
        "id": 27,
        "name": "Kent Ridge",
        "code": "CC24",
        "level": 62
      },
      {
        "id": 26,
        "name": "one-north",
        "code": "CC23",
        "level": 64
      },
      {
        "id": 25,
        "name": "Buona Vista",
        "code": "CC22",
        "level": 66
      },
      {
        "id": 24,
        "name": "Holland Village",
        "code": "CC21",
        "level": 68
      },
      {
        "id": 23,
        "name": "Botanic Gardens",
        "code": "CC19",
        "level": 70
      }
    ]
  },
  {
    "sector": 3,
    "maps": [
      {
        "id": 21,
        "name": "Bishan",
        "code": "CC15",
        "level": 72
      },
      {
        "id": 37,
        "name": "Lorong Chuan",
        "code": "CC14",
        "level": 74
      },
      {
        "id": 38,
        "name": "Serangoon CCL",
        "code": "CC13",
        "level": 76
      },
      {
        "id": 39,
        "name": "Tai Seng",
        "code": "CC11",
        "level": 78
      },
      {
        "id": 20,
        "name": "MacPherson",
        "code": "CC10",
        "level": 80
      },
      {
        "id": 19,
        "name": "Paya Lebar",
        "code": "CC9",
        "level": 82
      }
    ]
  },
  {
    "sector": 4,
    "maps": [
      {
        "id": 40,
        "name": "Mountbatten",
        "code": "CC7",
        "level": 84
      },
      {
        "id": 17,
        "name": "Stadium",
        "code": "CC6",
        "level": 86
      },
      {
        "id": 41,
        "name": "Nicoll Highway",
        "code": "CC5",
        "level": 88
      },
      {
        "id": 16,
        "name": "Promenade",
        "code": "CC4",
        "level": 90
      },
      {
        "id": 15,
        "name": "Esplanade",
        "code": "CC3",
        "level": 92
      },
      {
        "id": 14,
        "name": "Bras Basah",
        "code": "CC2",
        "level": 94
      }
    ]
  },
  {
    "sector": 5,
    "maps": [
      {
        "id": 42,
        "name": "Dhoby Ghaut CCL",
        "code": "CC1",
        "level": 96
      },
      {
        "id": 43,
        "name": "City Hall",
        "code": "NS25",
        "level": 98
      },
      {
        "id": 44,
        "name": "Raffles Place",
        "code": "NS26",
        "level": 100
      },
      {
        "id": 31,
        "name": "Marina Bay",
        "code": "NS27",
        "level": 102
      },
      {
        "id": 32,
        "name": "Bayfront",
        "code": "CC34",
        "level": 104
      },
      {
        "id": 45,
        "name": "Downtown",
        "code": "DT17",
        "level": 106
      }
    ]
  }
])
export const campaignEndLevel=circleAreas.at(-1).level+2
export const activeSector=Math.max(...circleAreas.map(z=>z.sector??1))
export const nextSector=futureSectors.find(z=>z.sector>activeSector)
export const retiredCircleIds=Object.freeze([18,22,30])
// Old CCL IDs remain valid for migration, including temporarily inactive areas.
export const legacyCircleIds=Object.freeze(Array.from({length:19},(_,i)=>i+14))
