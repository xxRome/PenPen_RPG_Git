# v27.2 test report

## Results
| Test area | Result |
|---|---|
| Focused Node tests | 16 passed, 0 failed |
| JavaScript syntax | All runtime modules passed |
| Progression | Level 50 at HarbourFront, 378 EXP remaining |
| SaveStore migration and persistence | Passed direct Python checks |
| Browser gameplay and rendering | Blocked by execution environment |
| Original full test suite | Unavailable because uploaded source archive was truncated |
| Actual timed campaign | Not verified |

## Controlled combat benchmark
DPS uses the real game simulation on fixed durable targets, deterministic RNG and common weapon at the level bracket, half available AP in the active damage stat, no SP and no enhancement. Target count 1 before Level 10, 5 afterwards; regular simulation 10 seconds. Boss simulation 30 seconds, single target. The seconds below are HP divided by sustained DPS, not measured kill times. Group throughput does not predict a single enemy's TTK. Movement, incoming attacks, downtime, target spread, cast timing, overkill, equipment and player skill materially affect real duration. Boss HP is potentially low later in the route; no unapproved change to the 8× formula.

| Map | Regular aggregate DPS range | Boss DPS range | Boss HP / DPS range (s) |
|---|---:|---:|---:|
| Punggol Coast | 42–122 | 44–122 | 5.90–16.36 |
| Punggol | 60–177 | 63–177 | 6.28–17.65 |
| Sengkang | 79–235 | 83–235 | 6.71–18.99 |
| Buangkok | 99–293 | 104–293 | 7.24–20.38 |
| Hougang Central | 1,821–4,853 | 509–883 | 4.32–7.50 |
| Boon Keng | 2,837–7,581 | 884–1,470 | 4.76–7.92 |
| Clarke Quay | 11,762–36,496 | 2,845–5,664 | 2.72–5.41 |
| Outram Park | 28,869–78,735 | 6,165–11,755 | 2.05–3.90 |

## Per-character data
Order: Ah Pen, Pen Ah, Kujipen, Scoopen, Penman, Pendy, Pengu, Pengy, Pinkypen.

```json
[
  {
    "map": "Punggol Coast",
    "level": 1,
    "hp": 90,
    "bossHP": 720,
    "dps": [
      59,
      49,
      122,
      61,
      63,
      50,
      42,
      53,
      56
    ],
    "bossDps": [
      59,
      50,
      122,
      59,
      58,
      49,
      44,
      50,
      54
    ],
    "mobHPSeconds": [
      1.53,
      1.84,
      0.74,
      1.48,
      1.43,
      1.8,
      2.14,
      1.7,
      1.61
    ],
    "bossHPSeconds": [
      12.2,
      14.4,
      5.9,
      12.2,
      12.41,
      14.69,
      16.36,
      14.4,
      13.33
    ]
  },
  {
    "map": "Punggol",
    "level": 3,
    "hp": 139,
    "bossHP": 1112,
    "dps": [
      83,
      71,
      177,
      89,
      91,
      72,
      60,
      76,
      80
    ],
    "bossDps": [
      83,
      72,
      177,
      85,
      83,
      71,
      63,
      72,
      78
    ],
    "mobHPSeconds": [
      1.67,
      1.96,
      0.79,
      1.56,
      1.53,
      1.93,
      2.32,
      1.83,
      1.74
    ],
    "bossHPSeconds": [
      13.4,
      15.44,
      6.28,
      13.08,
      13.4,
      15.66,
      17.65,
      15.44,
      14.26
    ]
  },
  {
    "map": "Sengkang",
    "level": 5,
    "hp": 197,
    "bossHP": 1576,
    "dps": [
      110,
      94,
      235,
      118,
      120,
      96,
      79,
      100,
      105
    ],
    "bossDps": [
      110,
      96,
      235,
      113,
      110,
      94,
      83,
      95,
      103
    ],
    "mobHPSeconds": [
      1.79,
      2.1,
      0.84,
      1.67,
      1.64,
      2.05,
      2.49,
      1.97,
      1.88
    ],
    "bossHPSeconds": [
      14.33,
      16.42,
      6.71,
      13.95,
      14.33,
      16.77,
      18.99,
      16.59,
      15.3
    ]
  },
  {
    "map": "Buangkok",
    "level": 7,
    "hp": 265,
    "bossHP": 2120,
    "dps": [
      138,
      117,
      293,
      146,
      150,
      120,
      99,
      125,
      131
    ],
    "bossDps": [
      138,
      119,
      293,
      140,
      137,
      118,
      104,
      119,
      128
    ],
    "mobHPSeconds": [
      1.92,
      2.26,
      0.9,
      1.82,
      1.77,
      2.21,
      2.68,
      2.12,
      2.02
    ],
    "bossHPSeconds": [
      15.36,
      17.82,
      7.24,
      15.14,
      15.47,
      17.97,
      20.38,
      17.82,
      16.56
    ]
  },
  {
    "map": "Hougang Central",
    "level": 12,
    "hp": 477,
    "bossHP": 3816,
    "dps": [
      2223,
      2268,
      4853,
      2674,
      2286,
      2474,
      2640,
      2738,
      1821
    ],
    "bossDps": [
      570,
      540,
      883,
      570,
      570,
      531,
      509,
      532,
      547
    ],
    "mobHPSeconds": [
      0.21,
      0.21,
      0.1,
      0.18,
      0.21,
      0.19,
      0.18,
      0.17,
      0.26
    ],
    "bossHPSeconds": [
      6.69,
      7.07,
      4.32,
      6.69,
      6.69,
      7.19,
      7.5,
      7.17,
      6.98
    ]
  },
  {
    "map": "Boon Keng",
    "level": 19,
    "hp": 875,
    "bossHP": 7000,
    "dps": [
      3464,
      3536,
      7581,
      4171,
      3566,
      3856,
      4115,
      4269,
      2837
    ],
    "bossDps": [
      984,
      936,
      1470,
      983,
      979,
      920,
      884,
      919,
      944
    ],
    "mobHPSeconds": [
      0.25,
      0.25,
      0.12,
      0.21,
      0.25,
      0.23,
      0.21,
      0.2,
      0.31
    ],
    "bossHPSeconds": [
      7.11,
      7.48,
      4.76,
      7.12,
      7.15,
      7.61,
      7.92,
      7.62,
      7.42
    ]
  },
  {
    "map": "Clarke Quay",
    "level": 32,
    "hp": 1925,
    "bossHP": 15400,
    "dps": [
      11762,
      13639,
      36496,
      21345,
      13385,
      20240,
      19433,
      14892,
      15386
    ],
    "bossDps": [
      2845,
      3074,
      5664,
      4339,
      3053,
      4005,
      3638,
      3160,
      3803
    ],
    "mobHPSeconds": [
      0.16,
      0.14,
      0.05,
      0.09,
      0.14,
      0.1,
      0.1,
      0.13,
      0.13
    ],
    "bossHPSeconds": [
      5.41,
      5.01,
      2.72,
      3.55,
      5.04,
      3.85,
      4.23,
      4.87,
      4.05
    ]
  },
  {
    "map": "Outram Park",
    "level": 42,
    "hp": 3009,
    "bossHP": 24072,
    "dps": [
      28869,
      36532,
      78735,
      47670,
      35717,
      55953,
      53062,
      38251,
      42412
    ],
    "bossDps": [
      6165,
      6707,
      11755,
      11197,
      6509,
      9224,
      8281,
      6847,
      8588
    ],
    "mobHPSeconds": [
      0.1,
      0.08,
      0.04,
      0.06,
      0.08,
      0.05,
      0.06,
      0.08,
      0.07
    ],
    "bossHPSeconds": [
      3.9,
      3.59,
      2.05,
      2.15,
      3.7,
      2.61,
      2.91,
      3.52,
      2.8
    ]
  }
]
```

## Node test output
```text
TAP version 13
# NEL simulated progression (map, entry, startXP, exit, endXP, total defeats): [["Punggol Coast",1,0,3,10,19],["Punggol",3,10,5,12,20],["Sengkang",5,12,7,14,21],["Buangkok",7,14,10,0,35],["Hougang Village",10,0,12,0,0],["Hougang Central",12,0,16,10,52],["Serangoon",16,10,19,10,0],["Boon Keng",19,10,24,42,69],["Little India",24,42,28,42,0],["Dhoby Ghaut",28,42,32,42,0],["Clarke Quay",32,42,38,28,85],["Chinatown",38,28,42,28,0],["Outram Park",42,28,50,78,112],["HarbourFront",50,78,50,378,0]]
# Subtest: fixed formulas and level 50 cumulative requirement
ok 1 - fixed formulas and level 50 cumulative requirement
  ---
  duration_ms: 2.063911
  type: 'test'
  ...
# Subtest: all original map IDs and safe/hostile layouts
ok 2 - all original map IDs and safe/hostile layouts
  ---
  duration_ms: 14.01684
  type: 'test'
  ...
# Subtest: new game, distinct quota, tutorial and level gates
ok 3 - new game, distinct quota, tutorial and level gates
  ---
  duration_ms: 28.668474
  type: 'test'
  ...
# Subtest: complete NEL using ordinary XP, first clear, and exact stamps
ok 4 - complete NEL using ordinary XP, first clear, and exact stamps
  ---
  duration_ms: 67.599854
  type: 'test'
  ...
# Subtest: boss timer persists, ticks off-map, respawns, and pays Pien repeatedly
ok 5 - boss timer persists, ticks off-map, respawns, and pays Pien repeatedly
  ---
  duration_ms: 4.381073
  type: 'test'
  ...
# Subtest: elite cooldown and ordinary respawn
ok 6 - elite cooldown and ordinary respawn
  ---
  duration_ms: 5.728997
  type: 'test'
  ...
# Subtest: old v27 XP fraction, gear and cleared boss migration; idempotent reload
ok 7 - old v27 XP fraction, gear and cleared boss migration; idempotent reload
  ---
  duration_ms: 8.296815
  type: 'test'
  ...
# Subtest: fresh legacy home level 1 recovers to new start
ok 8 - fresh legacy home level 1 recovers to new start
  ---
  duration_ms: 4.639256
  type: 'test'
  ...
# Subtest: legacy damaged boss HP migrates proportionally
ok 9 - legacy damaged boss HP migrates proportionally
  ---
  duration_ms: 2.10943
  type: 'test'
  ...
# Subtest: home facilities, training and board leave live resources intact
ok 10 - home facilities, training and board leave live resources intact
  ---
  duration_ms: 66.307962
  type: 'test'
  ...
# Subtest: all 72 skill preview actions still construct after start change
ok 11 - all 72 skill preview actions still construct after start change
  ---
  duration_ms: 156.877066
  type: 'test'
  ...
# Subtest: CCL locked even at high level before finale; visited legacy maps remain usable
ok 12 - CCL locked even at high level before finale; visited legacy maps remain usable
  ---
  duration_ms: 0.716726
  type: 'test'
  ...
# Subtest: previously summoned boss can resume despite new quota
ok 13 - previously summoned boss can resume despite new quota
  ---
  duration_ms: 0.69835
  type: 'test'
  ...
# Subtest: CCL boss respawns after eight minutes, without repeating first clear
ok 14 - CCL boss respawns after eight minutes, without repeating first clear
  ---
  duration_ms: 1.793925
  type: 'test'
  ...
# Subtest: hub stamps are one-time rewards, no duplicate XP after reload
ok 15 - hub stamps are one-time rewards, no duplicate XP after reload
  ---
  duration_ms: 1.167684
  type: 'test'
  ...
# Subtest: Reborn resets boss and map flags but preserves character progression
ok 16 - Reborn resets boss and map flags but preserves character progression
  ---
  duration_ms: 1.085241
  type: 'test'
  ...
1..16
# tests 16
# suites 0
# pass 16
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 535.76568

```
