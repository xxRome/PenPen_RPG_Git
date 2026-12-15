# v27.3 test report


> test
> node --test tests/*.test.js

TAP version 13
# NEL simulated progression (map, entry, startXP, exit, endXP, total defeats): [["Punggol Coast",1,0,3,10,19],["Punggol",3,10,5,12,20],["Sengkang",5,12,7,14,21],["Buangkok",7,14,10,0,35],["Hougang Village",10,0,12,0,0],["Hougang Central",12,0,16,10,52],["Serangoon",16,10,19,10,0],["Boon Keng",19,10,24,42,69],["Little India",24,42,28,42,0],["Dhoby Ghaut",28,42,32,42,0],["Clarke Quay",32,42,38,28,85],["Chinatown",38,28,42,28,0],["Outram Park",42,28,50,78,112],["HarbourFront",50,78,50,378,0]]
# Subtest: fixed formulas and level 50 cumulative requirement
ok 1 - fixed formulas and level 50 cumulative requirement
  ---
  duration_ms: 0.943237
  type: 'test'
  ...
# Subtest: all original map IDs and safe/hostile layouts
ok 2 - all original map IDs and safe/hostile layouts
  ---
  duration_ms: 4.719591
  type: 'test'
  ...
# Subtest: new game, distinct quota, tutorial and level gates
ok 3 - new game, distinct quota, tutorial and level gates
  ---
  duration_ms: 13.877745
  type: 'test'
  ...
# Subtest: complete NEL using ordinary XP, first clear, and exact stamps
ok 4 - complete NEL using ordinary XP, first clear, and exact stamps
  ---
  duration_ms: 64.926422
  type: 'test'
  ...
# Subtest: boss timer persists, ticks off-map, respawns, and pays Pien repeatedly
ok 5 - boss timer persists, ticks off-map, respawns, and pays Pien repeatedly
  ---
  duration_ms: 2.737825
  type: 'test'
  ...
# Subtest: elite cooldown and ordinary respawn
ok 6 - elite cooldown and ordinary respawn
  ---
  duration_ms: 7.21888
  type: 'test'
  ...
# Subtest: old v27 XP fraction, gear and cleared boss migration; idempotent reload
ok 7 - old v27 XP fraction, gear and cleared boss migration; idempotent reload
  ---
  duration_ms: 4.900041
  type: 'test'
  ...
# Subtest: fresh legacy home level 1 recovers to new start
ok 8 - fresh legacy home level 1 recovers to new start
  ---
  duration_ms: 1.131518
  type: 'test'
  ...
# Subtest: legacy damaged boss HP migrates proportionally
ok 9 - legacy damaged boss HP migrates proportionally
  ---
  duration_ms: 1.83666
  type: 'test'
  ...
# Subtest: home facilities, training and board leave live resources intact
ok 10 - home facilities, training and board leave live resources intact
  ---
  duration_ms: 47.3675
  type: 'test'
  ...
# Subtest: all 72 skill preview actions still construct after start change
ok 11 - all 72 skill preview actions still construct after start change
  ---
  duration_ms: 72.999532
  type: 'test'
  ...
# Subtest: CCL locked even at high level before finale; visited legacy maps remain usable
ok 12 - CCL locked even at high level before finale; visited legacy maps remain usable
  ---
  duration_ms: 0.651542
  type: 'test'
  ...
# Subtest: previously summoned boss can resume despite new quota
ok 13 - previously summoned boss can resume despite new quota
  ---
  duration_ms: 0.441439
  type: 'test'
  ...
# Subtest: CCL boss respawns after eight minutes, without repeating first clear
ok 14 - CCL boss respawns after eight minutes, without repeating first clear
  ---
  duration_ms: 1.192709
  type: 'test'
  ...
# Subtest: hub stamps are one-time rewards, no duplicate XP after reload
ok 15 - hub stamps are one-time rewards, no duplicate XP after reload
  ---
  duration_ms: 0.700194
  type: 'test'
  ...
# Subtest: Reborn resets boss and map flags but preserves character progression
ok 16 - Reborn resets boss and map flags but preserves character progression
  ---
  duration_ms: 0.907073
  type: 'test'
  ...
# Subtest: one family AP/SP pool, both attack types, seven trained slots
ok 17 - one family AP/SP pool, both attack types, seven trained slots
  ---
  duration_ms: 14.06897
  type: 'test'
  ...
# Subtest: migrate currently selected legacy build once; preserve gear and consumables
ok 18 - migrate currently selected legacy build once; preserve gear and consumables
  ---
  duration_ms: 4.815975
  type: 'test'
  ...
# Subtest: new supplies, unchanged key semantics, swapped HUD positions
ok 19 - new supplies, unchanged key semantics, swapped HUD positions
  ---
  duration_ms: 2.276436
  type: 'test'
  ...
# Subtest: same-level shared build survives Reborn and panel text reflects shared AP/SP
ok 20 - same-level shared build survives Reborn and panel text reflects shared AP/SP
  ---
  duration_ms: 4.924777
  type: 'test'
  ...
1..20
# tests 20
# suites 0
# pass 20
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 338.499069

All dist/*.js passed node --check.
Local SaveStore backup creation and byte-for-byte pre-migration preservation passed in a temporary directory.
Chromium static HTML/CSS layout: six viewports, three equal aligned meters above hotbar and no overlap with movement/actions. Full navigation blocked (ERR_BLOCKED_BY_ADMINISTRATOR); live browser gameplay not verified.
