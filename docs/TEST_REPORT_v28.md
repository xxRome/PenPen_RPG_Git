# v28 test report

Command: node --test tests/*.test.js

```
TAP version 13
# NEL simulated progression (map, entry, startXP, exit, endXP, total defeats): [["Punggol Coast",1,0,3,10,19],["Punggol",3,10,5,12,20],["Sengkang",5,12,7,14,21],["Buangkok",7,14,10,0,35],["Hougang Village",10,0,12,0,0],["Hougang Central",12,0,16,10,52],["Serangoon",16,10,19,10,0],["Boon Keng",19,10,24,42,69],["Little India",24,42,28,42,0],["Dhoby Ghaut",28,42,32,42,0],["Clarke Quay",32,42,38,28,85],["Chinatown",38,28,42,28,0],["Outram Park",42,28,50,78,112],["HarbourFront",50,78,50,378,0]]
# Subtest: fixed formulas and level 50 cumulative requirement
ok 1 - fixed formulas and level 50 cumulative requirement
  ---
  duration_ms: 1.508423
  type: 'test'
  ...
# Subtest: all original map IDs and safe/hostile layouts
ok 2 - all original map IDs and safe/hostile layouts
  ---
  duration_ms: 9.068715
  type: 'test'
  ...
# Subtest: new game, distinct quota, tutorial and level gates
ok 3 - new game, distinct quota, tutorial and level gates
  ---
  duration_ms: 14.268275
  type: 'test'
  ...
# Subtest: complete NEL using ordinary XP, first clear, and exact stamps
ok 4 - complete NEL using ordinary XP, first clear, and exact stamps
  ---
  duration_ms: 65.162249
  type: 'test'
  ...
# Subtest: boss timer persists, ticks off-map, respawns, and pays Pien repeatedly
ok 5 - boss timer persists, ticks off-map, respawns, and pays Pien repeatedly
  ---
  duration_ms: 2.969194
  type: 'test'
  ...
# Subtest: elite cooldown and ordinary respawn
ok 6 - elite cooldown and ordinary respawn
  ---
  duration_ms: 4.127537
  type: 'test'
  ...
# Subtest: old v27 XP fraction, gear and cleared boss migration; idempotent reload
ok 7 - old v27 XP fraction, gear and cleared boss migration; idempotent reload
  ---
  duration_ms: 2.6894
  type: 'test'
  ...
# Subtest: fresh legacy home level 1 recovers to new start
ok 8 - fresh legacy home level 1 recovers to new start
  ---
  duration_ms: 1.15607
  type: 'test'
  ...
# Subtest: legacy damaged boss HP migrates proportionally
ok 9 - legacy damaged boss HP migrates proportionally
  ---
  duration_ms: 2.092497
  type: 'test'
  ...
# Subtest: home facilities, training and board leave live resources intact
ok 10 - home facilities, training and board leave live resources intact
  ---
  duration_ms: 40.777539
  type: 'test'
  ...
# Subtest: all 72 skill preview actions still construct after start change
ok 11 - all 72 skill preview actions still construct after start change
  ---
  duration_ms: 99.05304
  type: 'test'
  ...
# Subtest: CCL locked even at high level before finale; visited legacy maps remain usable
ok 12 - CCL locked even at high level before finale; visited legacy maps remain usable
  ---
  duration_ms: 0.740881
  type: 'test'
  ...
# Subtest: previously summoned boss can resume despite new quota
ok 13 - previously summoned boss can resume despite new quota
  ---
  duration_ms: 0.454287
  type: 'test'
  ...
# Subtest: CCL boss respawns after eight minutes, without repeating first clear
ok 14 - CCL boss respawns after eight minutes, without repeating first clear
  ---
  duration_ms: 1.655165
  type: 'test'
  ...
# Subtest: hub stamps are one-time rewards, no duplicate XP after reload
ok 15 - hub stamps are one-time rewards, no duplicate XP after reload
  ---
  duration_ms: 2.310227
  type: 'test'
  ...
# Subtest: Reborn resets boss and map flags but preserves character progression
ok 16 - Reborn resets boss and map flags but preserves character progression
  ---
  duration_ms: 1.668666
  type: 'test'
  ...
# Subtest: one family AP/SP pool, both attack types, seven trained slots
ok 17 - one family AP/SP pool, both attack types, seven trained slots
  ---
  duration_ms: 17.546165
  type: 'test'
  ...
# Subtest: migrate currently selected legacy build once; preserve gear and consumables
ok 18 - migrate currently selected legacy build once; preserve gear and consumables
  ---
  duration_ms: 5.309766
  type: 'test'
  ...
# Subtest: new supplies, unchanged key semantics, swapped HUD positions
ok 19 - new supplies, unchanged key semantics, swapped HUD positions
  ---
  duration_ms: 1.748766
  type: 'test'
  ...
# Subtest: same-level shared build survives Reborn and panel text reflects shared AP/SP
ok 20 - same-level shared build survives Reborn and panel text reflects shared AP/SP
  ---
  duration_ms: 4.543256
  type: 'test'
  ...
# Subtest: v28 fresh adventures have exactly 50 Kaya Toast and 50 Teh O
ok 21 - v28 fresh adventures have exactly 50 Kaya Toast and 50 Teh O
  ---
  duration_ms: 9.225572
  type: 'test'
  ...
# Subtest: v28 reload preserves depleted supplies; new game gets a separate fresh bag
ok 22 - v28 reload preserves depleted supplies; new game gets a separate fresh bag
  ---
  duration_ms: 4.232886
  type: 'test'
  ...
1..22
# tests 22
# suites 0
# pass 22
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 386.399509
```

All 41 runtime JavaScript files passed node --check. Python local_server.py syntax passed. Live browser gameplay and the unavailable original upstream test suite were not tested in this revision.
