// v55.11 — Ball standard for the four early NEL bosses (xxRome,
// Bosses & mechanics chat, 2026-12-31; spec:
// boss-mechanics/BOSS_ATTACKS_STANDARD.md). This module is the ONE
// home of the standard: every ball-standard boss reads these values
// and nothing is stored per-boss, so tuning the standard means
// editing this file only.
//
// Scope: ONLY the bosses of zones 9 (Punggol Coast, Lv1), 3 (Punggol,
// Lv3), 2 (Sengkang, Lv5) and 8 (Buangkok, Lv7). Every other boss
// keeps the legacy fan shot in game.js patrol, ranged style-3 mobs
// are untouched, and dungeon bosses (bossCast) never read this file.
// v56.21: the dungeon kit (combat/dungeon-boss.js) now reads this
// module's shared standard constants (patternSchedule, BALL_VELOCITY,
// STRIKE_LIVE_SECONDS, ENRAGE_GAP_SCALE) — the registry below stays
// campaign-only; dungeon bosses are not added to it.
export const BALL_STANDARD_ZONE_IDS=new Set([9,3,2,8])
// One ball every 5 s. The cycle INCLUDES the wind-up: the boss walks
// (contact threat only) for the first 4 s, charges for the last
// BALL_WINDUP_SECONDS, then fires exactly one ball.
export const BALL_CYCLE_SECONDS=5
// Visible charge/glow warning before each ball (the standard's 1.0 s
// warning floor for the early line). Aim is taken at the fire moment.
export const BALL_WINDUP_SECONDS=1
// Flat orb speed for the standard — identical form for every boss.
// It is the old fan's fastest early-stretch speed (245 + 2*35 = 315
// px/s at zone tier z=2) raised 10%: 315 x 1.1 = 346.5, rounded.
export const BALL_VELOCITY=347
// Ball damage scales with the ZONE LEVEL (never a flat number):
// Coast 22, Punggol 26, Sengkang 30, Buangkok 34.
export const ballDamage=zoneLevel=>20+2*zoneLevel

// ------------------------------------------------------------------
// v55.12 — Pack 1 of the boss-attacks rollout (xxRome, Bosses &
// mechanics chat, 2026-12-31; spec: boss-mechanics/
// BOSS_ATTACKS_STANDARD.md + FULL_ROLLOUT_PACK.md + BOSS_PLAN_ALL_LINES
// .md). NEL completion: Hougang Central + Boon Keng gain Platform,
// Clarke Quay gains Vertical, Outram Park gains both, all on the
// burst-then-rest pattern; the four v55.11 bosses keep Ball only.
// Bosses not listed here keep legacy behaviour until their pack.
//
// Patterns (gaps are between EXECUTIONS; each attack's warning sits
// inside the preceding gap): 2-attack = Ball -> 3.5 s -> second ->
// 7.0 s rest (10.5 s cycle); 3-attack = Ball -> 3.5 s -> Platform ->
// 3.0 s -> Vertical -> 7.0 s rest (13.5 s cycle). The second attack
// keeps its 3.5 s slot in both. Attacks tick only while the boss is
// active/aggro, exactly like the v55.11 Ball clock.
export const BOSS_WARNING_SECONDS=1 // NEL warning; the global floor is 0.8 s — never below it
// v55.13 — Pack 2 of the rollout: CCL (25 bosses, Lv50–102). The
// warning shortens to 0.9 s for the whole line (kit.warning); kits
// without one keep the NEL 1.0 s. warningFor applies the 0.8 s global
// floor so no kit can ever dip below it.
export const CCL_WARNING_SECONDS=.9
// v55.14 — Pack 3 of the rollout: DTL (31 bosses, Lv120–192). The
// warning reaches the 0.8 s global floor for the whole line and the
// rest grows to 8 s. Kits grow from 3-attack bursts (Lv120–140,
// standard gaps) to 4-attack bursts (Lv142+: Ball -> Platform ->
// Vertical -> Ball on tightened gaps, second Ball included).
export const DTL_WARNING_SECONDS=.8
export const PATTERN_REST_DTL_SECONDS=8
// v55.15 — Pack 4 of the rollout: EWL (24 bosses, Lv200–244). The
// warning stays at the 0.8 s floor and the rest at 8 s; every boss
// runs the 4-attack burst with Twin Shot and the player-row
// Platform. Two levers debut on this line: soft enrage (Lv216,
// Aljunied EWL) and the Double-row Platform (Lv224, City Hall EWL).
export const EWL_WARNING_SECONDS=.8
export const PATTERN_REST_EWL_SECONDS=8
// v55.16 — Pack 5 of the rollout (FINAL): NSL (27 bosses,
// Lv270–322). The warning stays at the 0.8 s floor; the rest grows
// to 9 s. Every boss runs the maxed kit: 4-attack burst, Twin Shot,
// player-row + Double-row Platform, soft enrage, Vertical 4 zones
// at 160 px wide. Two levers debut on this line: alternating
// patterns (Lv280, Kranji NSL) and the Ball-during-Vertical overlap
// (final five only, Lv314+).
export const NSL_WARNING_SECONDS=.8
export const PATTERN_REST_NSL_SECONDS=9
// v55.17 — gate revisit (xxRome's follow-up ruling after the
// rollout): the pattern clock's activation is defined in game.js
// patrol() as patternActive. Finding: the 130 px vertical row band
// it used to inherit is the legacy mob activation rule (engine
// since v30.10) — it keeps bosses from patterning against players
// who never engaged, and removing it lets a boss run full cycles
// against an untouched player idling on another row (v55.17 gate
// experiment). The clock now also runs for a boss holding damage
// aggro (m.aggro) while the player is inside the 640 px horizontal
// activation range on ANY row, so an engaged player standing on an
// elevated row gets that row snapshotted by a player-row Platform
// warning. Nothing in this module changed: schedules, warnings
// (1.0 / 0.9 / 0.8 floor) and damage are byte-identical, and a
// never-engaged player sees exactly the pre-v55.17 behaviour.
// Soft enrage (roadmap, EWL Lv216+): below half HP the burst gaps
// run at this scale. The pattern order, the rest and every warning
// duration are unchanged — the scale is latched at each cycle wrap
// (game.js stepPatternBoss), so a warning can never be compressed
// below its locked duration by a mid-cycle HP crossing.
export const ENRAGE_GAP_SCALE=.8
export const ENRAGE_HP_FRACTION=.5
export const BURST4_GAP_AFTER_BALL=3
export const BURST4_GAP_AFTER_PLATFORM=2.5
export const BURST4_GAP_AFTER_VERTICAL=3
export const warningFor=kit=>Math.max(.8,kit?.warning??BOSS_WARNING_SECONDS)
// Twin Shot (roadmap debut: Serangoon CCL, Lv76): the Ball slot fires
// TWO single balls this far apart, each aimed at its own fire moment,
// each at full Ball damage. Standard for every boss from Lv76 on.
export const TWIN_SHOT_GAP_SECONDS=.6
export const PATTERN_GAP_AFTER_BALL=3.5
export const PATTERN_GAP_AFTER_PLATFORM=3
export const PATTERN_GAP_AFTER_VERTICAL=3
export const PATTERN_REST_SECONDS=7
// Per-boss kits by stage id. verticalZones/verticalWidth follow the
// roadmap (NEL: 1 zone x 140 px for the whole line).
export const BOSS_KITS=new Map([
  [1,{attacks:['ball','platform']}],                              // Hougang Central, Lv12
  [10,{attacks:['ball','platform']}],                             // Boon Keng, Lv19
  [7,{attacks:['ball','vertical'],verticalZones:1,verticalWidth:140}], // Clarke Quay, Lv32
  [12,{attacks:['ball','platform','vertical'],verticalZones:1,verticalWidth:140}], // Outram Park, Lv42
  // v55.13 — CCL (warning 0.9 s line-wide). Ramp per the approved
  // roadmap: Ball+Platform (boss's row) Lv50–66, Ball+Vertical
  // Lv68–84 with Twin Shot from Lv76, all three from Lv86 with the
  // Platform sweeping the PLAYER's row (platformRow:'player') and
  // Vertical growing to 2 zones from Lv90. Damage is the formula at
  // each zone's own level — nothing per-boss is stored.
  [33,{attacks:['ball','platform'],warning:CCL_WARNING_SECONDS}], // HarbourFront CCL, Lv50
  [34,{attacks:['ball','platform'],warning:CCL_WARNING_SECONDS}], // Keppel, Lv52
  [35,{attacks:['ball','platform'],warning:CCL_WARNING_SECONDS}], // Telok Blangah, Lv54
  [29,{attacks:['ball','platform'],warning:CCL_WARNING_SECONDS}], // Labrador Park, Lv56
  [36,{attacks:['ball','platform'],warning:CCL_WARNING_SECONDS}], // Pasir Panjang, Lv58
  [28,{attacks:['ball','platform'],warning:CCL_WARNING_SECONDS}], // Haw Par Villa, Lv60
  [27,{attacks:['ball','platform'],warning:CCL_WARNING_SECONDS}], // Kent Ridge, Lv62
  [26,{attacks:['ball','platform'],warning:CCL_WARNING_SECONDS}], // one-north, Lv64
  [25,{attacks:['ball','platform'],warning:CCL_WARNING_SECONDS}], // Buona Vista, Lv66
  [24,{attacks:['ball','vertical'],verticalZones:1,verticalWidth:140,warning:CCL_WARNING_SECONDS}], // Holland Village, Lv68
  [23,{attacks:['ball','vertical'],verticalZones:1,verticalWidth:140,warning:CCL_WARNING_SECONDS}], // Botanic Gardens, Lv70
  [21,{attacks:['ball','vertical'],verticalZones:1,verticalWidth:140,warning:CCL_WARNING_SECONDS}], // Bishan, Lv72
  [37,{attacks:['ball','vertical'],verticalZones:1,verticalWidth:140,warning:CCL_WARNING_SECONDS}], // Lorong Chuan, Lv74
  [38,{attacks:['ball','vertical'],verticalZones:1,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true}], // Serangoon CCL, Lv76 — Twin Shot debuts
  [39,{attacks:['ball','vertical'],verticalZones:1,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true}], // Tai Seng, Lv78
  [20,{attacks:['ball','vertical'],verticalZones:1,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true}], // MacPherson, Lv80
  [19,{attacks:['ball','vertical'],verticalZones:1,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true}], // Paya Lebar, Lv82
  [40,{attacks:['ball','vertical'],verticalZones:1,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true}], // Mountbatten, Lv84
  [17,{attacks:['ball','platform','vertical'],verticalZones:1,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true,platformRow:'player'}], // Stadium, Lv86 — all 3 debut; player-row Platform
  [41,{attacks:['ball','platform','vertical'],verticalZones:1,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true,platformRow:'player'}], // Nicoll Highway, Lv88
  [16,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true,platformRow:'player'}], // Promenade, Lv90 — Vertical 2 zones debut
  [15,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true,platformRow:'player'}], // Esplanade, Lv92
  [14,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true,platformRow:'player'}], // Bras Basah, Lv94
  [42,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true,platformRow:'player'}], // Dhoby Ghaut CCL, Lv96
  [31,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:CCL_WARNING_SECONDS,twin:true,platformRow:'player'}], // Marina Bay, Lv102 — CCL finale
  // v55.14 — DTL (warning 0.8 s line-wide, the global floor; rest 8 s).
  // All 31 bosses carry all three attacks with Twin Shot and the
  // player-row Platform as standard. Lv120–140: 3-attack bursts on
  // the standard gaps (cycle 3.5 + 3.0 + 8 = 14.5 s), Vertical 2
  // zones. Lv142+: 4-attack bursts — Ball -> 3.0 s -> Platform ->
  // 2.5 s -> Vertical -> 3.0 s -> Ball, rest 8 s (cycle 16.5 s).
  // Vertical grows to 3 zones from Lv150 (Bukit Panjang). Damage is
  // the formula at each zone's own level — nothing per-boss stored.
  [62,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS}], // Promenade DTL, Lv120
  [63,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS}], // Bugis, Lv122
  [64,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS}], // Rochor, Lv124
  [65,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS}], // Little India DTL, Lv126
  [66,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS}], // Newton, Lv128
  [67,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS}], // Stevens, Lv130
  [68,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS}], // Botanic Gardens DTL, Lv132
  [69,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS}], // Tan Kah Kee, Lv134
  [70,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS}], // Sixth Avenue, Lv136
  [71,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS}], // King Albert Park, Lv138
  [72,{attacks:['ball','platform','vertical'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS}], // Beauty World, Lv140
  [73,{attacks:['ball','platform','vertical','ball'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Hume, Lv142 — 4-attack burst debuts
  [74,{attacks:['ball','platform','vertical','ball'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Hillview, Lv144
  [75,{attacks:['ball','platform','vertical','ball'],verticalZones:2,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Cashew, Lv146
  [76,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Bukit Panjang, Lv150 — Vertical 3 zones debut
  [45,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Downtown, Lv160
  [46,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Telok Ayer, Lv162
  [47,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Chinatown DTL, Lv164
  [48,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Fort Canning, Lv166
  [49,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Bencoolen, Lv168
  [50,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Jalan Besar, Lv170
  [51,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Bendemeer, Lv172
  [52,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Geylang Bahru, Lv174
  [53,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Mattar, Lv176
  [54,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // MacPherson DTL, Lv178
  [55,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Ubi, Lv180
  [56,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Kaki Bukit, Lv182
  [57,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Bedok North, Lv184
  [58,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Bedok Reservoir, Lv186
  [60,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Upper Changi, Lv190
  [61,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:DTL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_DTL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Expo, Lv192 — DTL finale
  // v55.15 — EWL (warning 0.8 s line-wide, the global floor; rest
  // 8 s). All 24 bosses run the 4-attack burst (Ball -> 3.0 s ->
  // Platform -> 2.5 s -> Vertical -> 3.0 s -> Ball, cycle 16.5 s)
  // with Twin Shot and the player-row Platform as standard. Vertical
  // is 3 zones until Lv216 and grows to 4 zones from Lv218 (Kallang
  // EWL). Soft enrage (enrage) joins from Lv216 (Aljunied EWL);
  // the Double-row Platform (doubleRow) from Lv224 (City Hall EWL).
  // Damage is the formula at each zone's own level — nothing
  // per-boss stored.
  [78,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Changi Airport EWL, Lv200
  [79,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Pasir Ris EWL, Lv200
  [80,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Tampines EWL, Lv202
  [81,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Simei, Lv204
  [82,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Tanah Merah, Lv206
  [83,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Bedok, Lv208
  [84,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Kembangan, Lv210
  [85,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Eunos, Lv212
  [86,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL}], // Paya Lebar EWL, Lv214
  [87,{attacks:['ball','platform','vertical','ball'],verticalZones:3,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true}], // Aljunied, Lv216 — soft enrage debuts
  [88,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true}], // Kallang, Lv218 — Vertical 4 zones debut
  [89,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true}], // Lavender, Lv220
  [90,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true}], // Bugis EWL, Lv222
  [91,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // City Hall EWL, Lv224 — Double-row Platform debuts
  [92,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Raffles Place EWL, Lv226
  [93,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Tanjong Pagar, Lv228
  [94,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Tiong Bahru, Lv230
  [95,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Redhill, Lv232
  [96,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Queenstown, Lv234
  [97,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Commonwealth, Lv236
  [98,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Buona Vista EWL, Lv238
  [99,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Dover, Lv240
  [100,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Clementi, Lv242
  [101,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:140,warning:EWL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_EWL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Jurong East EWL, Lv244 — EWL finale
  // v55.16 — NSL (warning 0.8 s line-wide, the global floor; rest
  // 9 s). All 27 bosses run the maxed kit: the 4-attack burst with
  // Twin Shot, the player-row Double-row Platform, soft enrage and
  // Vertical 4 zones at 160 px. Alternating patterns (alternate)
  // join from Lv280 (Kranji NSL) and are standard from Lv288; the
  // Ball-during-Vertical overlap (overlap) belongs to the final
  // five only. Damage is the formula at each zone's own level —
  // nothing per-boss stored. With these 27 the rollout is complete:
  // every campaign boss is on the standard.
  [103,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Jurong East NSL, Lv270
  [104,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Bukit Batok NSL, Lv272
  [105,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Bukit Gombak NSL, Lv274
  [106,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Choa Chu Kang NSL, Lv276
  [107,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true}], // Yew Tee NSL, Lv278
  [108,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Kranji NSL, Lv280 — alternating patterns debut
  [109,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Marsiling NSL, Lv282
  [110,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Woodlands NSL, Lv284
  [111,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Admiralty NSL, Lv286
  [112,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Sembawang NSL, Lv288 — alternating standard from here
  [113,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Canberra NSL, Lv290
  [114,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Yishun NSL, Lv292
  [115,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Khatib NSL, Lv294
  [116,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Yio Chu Kang NSL, Lv296
  [117,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Ang Mo Kio NSL, Lv298
  [118,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Bishan NSL, Lv300
  [119,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Braddell NSL, Lv302
  [120,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Toa Payoh NSL, Lv304
  [121,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Novena NSL, Lv306
  [122,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Newton NSL, Lv308
  [123,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Orchard NSL, Lv310
  [124,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true}], // Somerset NSL, Lv312
  [125,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true,overlap:true}], // Dhoby Ghaut NSL, Lv314 — Ball-during-Vertical overlap debuts
  [126,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true,overlap:true}], // City Hall NSL, Lv316
  [127,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true,overlap:true}], // Raffles Place NSL, Lv318
  [128,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true,overlap:true}], // Marina Bay NSL, Lv320
  [129,{attacks:['ball','platform','vertical','ball'],verticalZones:4,verticalWidth:160,warning:NSL_WARNING_SECONDS,twin:true,platformRow:'player',rest:PATTERN_REST_NSL_SECONDS,gapAfterBall:BURST4_GAP_AFTER_BALL,gapAfterPlatform:BURST4_GAP_AFTER_PLATFORM,gapAfterVertical:BURST4_GAP_AFTER_VERTICAL,enrage:true,doubleRow:true,alternate:true,overlap:true}], // Marina South Pier NSL, Lv322 — NSL finale; final boss of the lines
])
// Execution offsets within one cycle, measured from the Ball
// execution, plus the full cycle length (last execution + rest).
// v55.14: a kit may override the gap after each attack type
// (gapAfterBall/Platform/Vertical) and the rest (rest) — the DTL
// 4-attack bursts carry a second 'ball' entry in `attacks` and ride
// this same schedule; kits without overrides keep the exact
// v55.12/v55.13 schedules.
// v55.15: gapScale (soft enrage) multiplies the burst gaps only —
// never the rest, never a warning. The default 1 returns the exact
// pre-v55.15 schedules for every existing kit.
// v55.16: variant 'B' is the alternating Pattern B (roadmap, NSL
// Lv280+): the two zone attacks swap slots — Ball -> Vertical ->
// Platform -> Ball. The gaps stay keyed to the preceding attack, so
// Pattern B's offsets are 0 / 3.0 / 6.0 / 8.5 against Pattern A's
// 0 / 3.0 / 5.5 / 8.5 and both patterns share the same cycle length.
// Kits without `alternate` ignore the variant entirely.
export function patternSchedule(kit,gapScale=1,variant='A'){
  const list=variant==='B'&&kit.alternate
    ?kit.attacks.map(t=>t==='platform'?'vertical':t==='vertical'?'platform':t)
    :kit.attacks
  const execs=[{type:'ball',at:0}]
  let at=0,prev='ball'
  const gapAfter=t=>t==='platform'?(kit.gapAfterPlatform??PATTERN_GAP_AFTER_PLATFORM)
    :t==='vertical'?(kit.gapAfterVertical??PATTERN_GAP_AFTER_VERTICAL)
    :(kit.gapAfterBall??PATTERN_GAP_AFTER_BALL)
  for(const type of list.slice(1)){
    at+=gapAfter(prev)*gapScale
    execs.push({type,at});prev=type
  }
  return {execs,cycle:at+(kit.rest??PATTERN_REST_SECONDS)}
}
// Damage: Platform = x1.0 of Ball, Vertical = x1.5 of Ball (rounded),
// per the approved roadmap. Central 44/44, Boon Keng 58/58, Clarke
// Quay 84/126, Outram Park 104/104/156. (v55.14: this comment long
// read 124/186 for Outram — the Lv52 arithmetic slip the standard
// doc records; the formula is what shipped in v55.12.)
export const PLATFORM_DAMAGE_MULTIPLE=1
export const VERTICAL_DAMAGE_MULTIPLE=1.5
export const platformDamage=zoneLevel=>Math.round(ballDamage(zoneLevel)*PLATFORM_DAMAGE_MULTIPLE)
export const verticalDamage=zoneLevel=>Math.round(ballDamage(zoneLevel)*VERTICAL_DAMAGE_MULTIPLE)
// A strike stays live this long after it lands; a player inside the
// footprint during the window takes ONE hit per strike.
export const STRIKE_LIVE_SECONDS=.3
// Platform band: from 76 px above the platform top to 16 px below it
// (covers a standing player; changing level is the dodge).
export const PLATFORM_BAND_ABOVE=76
export const PLATFORM_BAND_BELOW=16
export const VERTICAL_ZONE_WIDTH=140
// Minimum edge-to-edge gap between Vertical zones (player standing
// width ~52 px + 20 px clearance on EACH side), xxRome 2026-12-31.
export const VERTICAL_MIN_GAP=92

// The Platform footprint: the full platform segment the boss is
// standing on, snapshotted at warning start. Overworld bosses stand
// on the ground (base 0), whose segment is the whole map floor; the
// elevated branch covers any boss standing on a real platform.
export function platformFootprint(map,zone,m){
  if(m.base<0){
    const seg=(map.platforms||[]).find(a=>a.y===m.base&&m.x>=a.x&&m.x<=a.x+a.w)
    if(seg)return {x0:seg.x,x1:seg.x+seg.w,top:seg.y}
  }
  return {x0:0,x1:zone.length,top:0}
}
// v55.13: the player-row Platform variant (roadmap, CCL Lv86+): the
// footprint is the platform segment the PLAYER is standing on at
// warning start, snapshotted and never re-aimed. Standing uses the
// game's own row convention (player physics lands feet exactly on a
// segment's y, x within the segment ±5). A player who is on the
// ground — or airborne over it, standing on no segment — takes the
// ground row: the floor is their row.
export function playerPlatformFootprint(map,zone,p){
  if(p.y<0){
    const seg=(map.platforms||[]).find(a=>a.y===p.y&&p.x>=a.x-5&&p.x<=a.x+a.w+5)
    if(seg)return {x0:seg.x,x1:seg.x+seg.w,top:seg.y}
  }
  return {x0:0,x1:zone.length,top:0}
}
// v55.15: the Double-row Platform variant (roadmap, EWL Lv224+):
// the primary row PLUS the adjacent segment above or below it.
// When both neighbouring rows exist, the row whose segment lies
// nearer the player at warning start is struck (distance from the
// player's feet to the segment's top edge; ties go to the row
// above). The strike never covers every row of the arena: an arena
// with no third row yields no extra row, so at least one safe row
// always remains. Returns the extra row's footprint, or null.
export function doubleRowExtra(map,zone,primary,p){
  const plats=map.platforms||[]
  const tops=[...new Set([0,...plats.map(a=>a.y)])].sort((a,b)=>a-b)
  if(tops.length<=2)return null // striking both rows would leave no safe row
  const i=tops.indexOf(primary.top)
  if(i<0)return null
  const rowsAt=top=>top===0?[{x:0,w:zone.length}]:plats.filter(a=>a.y===top)
  const dist=(seg,top)=>{
    const dx=p.x<seg.x?seg.x-p.x:p.x>seg.x+seg.w?p.x-(seg.x+seg.w):0
    return Math.hypot(dx,Math.abs(top-p.y))
  }
  const best=top=>rowsAt(top).map(seg=>({seg,d:dist(seg,top)}))
    .sort((a,b)=>a.d-b.d||b.seg.w-a.seg.w||a.seg.x-b.seg.x)[0]
  const cands=[]
  if(i>0)cands.push({top:tops[i-1],above:true,...best(tops[i-1])})
  if(i<tops.length-1)cands.push({top:tops[i+1],above:false,...best(tops[i+1])})
  if(!cands.length)return null
  cands.sort((a,b)=>a.d-b.d||(b.above?1:0)-(a.above?1:0))
  const pick=cands[0]
  return {x0:pick.seg.x,x1:pick.seg.x+pick.seg.w,top:pick.top}
}
// The Platform footprint for a warning/strike: the kit's row rule
// (the boss's row, or the player's row for player-row kits), plus
// the adjacent extra row for Double-row kits. Kits without
// doubleRow get exactly the pre-v55.15 footprint object.
export function platformStrikeFootprint(map,zone,kit,m,p){
  const primary=kit.platformRow==='player'?playerPlatformFootprint(map,zone,p):platformFootprint(map,zone,m)
  if(!kit.doubleRow)return primary
  const extra=doubleRowExtra(map,zone,primary,p)
  return extra?{...primary,extra}:primary
}
// Vertical columns for one strike: the first zone is centred on the
// player's position at warning start; additional zones spread
// alternately at the minimum legal spacing. v55.13: clamping at a
// wall can no longer crush two zones together — each extra zone
// tries its preferred side, then the other side, then wider offsets,
// and only a zone too narrow for the legal spacing at all falls back
// to the widest gap available, so the 92 px edge gap holds wherever
// the arena physically allows it and a safe gap always remains.
export function verticalZoneColumns(zone,kit,playerX){
  const w=kit.verticalWidth??VERTICAL_ZONE_WIDTH,n=kit.verticalZones??1
  const clampCx=cx=>Math.max(w/2,Math.min(zone.length-w/2,cx))
  const columns=[{cx:clampCx(playerX),w}]
  const gapOk=cx=>columns.every(c=>Math.abs(c.cx-cx)-w>=VERTICAL_MIN_GAP)
  for(let i=1;i<n;i++){
    const step=(w+VERTICAL_MIN_GAP)*Math.ceil(i/2)*(i%2?1:-1)
    let placed=null
    for(const off of [step,-step,2*step,-2*step,3*step,-3*step]){
      const cx=clampCx(playerX+off)
      if(gapOk(cx)){placed=cx;break}
    }
    if(placed===null){
      let bestGap=-1
      for(let cx=w/2;cx<=zone.length-w/2;cx+=8){
        const g=Math.min(...columns.map(c=>Math.abs(c.cx-cx)-w))
        if(g>bestGap){bestGap=g;placed=cx}
      }
      placed??=columns[0].cx
    }
    columns.push({cx:placed,w})
  }
  return columns
}
// ------------------------------------------------------------------
// v56.40 — Ball trajectory line + full-height Vertical (xxRome,
// 2027-01-01; amendment in BOSS_ATTACKS_STANDARD.md). The Ball's aim
// lives here ONCE: every fire path (campaign pattern, the v55.11
// Ball-only clock, the dungeon kit) and both warning painters read
// ballAim, so the line the player sees is the shot the boss fires.
// Aim is taken at the fire moment, as always — the line is a live
// read of this same formula against the player's current position,
// tracking until the ball leaves.
export const BALL_LIFE_SECONDS=2.95 // the life on every standard Ball shot
export const ballAim=(m,p)=>({x:m.x,y:m.y-m.w*.5,angle:Math.atan2(p.y-35-(m.y-m.w*.5),p.x-m.x)})
// End of the trajectory line: from (x,y) along angle for the ball's
// full travel distance, shortened to the arena box edge when the box
// cuts it first. box is {x0,x1,y0,y1} in world feet space.
export function trajectoryEnd(x,y,angle,maxLen,box){
  const dx=Math.cos(angle),dy=Math.sin(angle)
  let t=maxLen
  if(dx>1e-9)t=Math.min(t,(box.x1-x)/dx);else if(dx<-1e-9)t=Math.min(t,(box.x0-x)/dx)
  if(dy>1e-9)t=Math.min(t,(box.y1-y)/dy);else if(dy<-1e-9)t=Math.min(t,(box.y0-y)/dy)
  t=Math.max(0,t)
  return {x:x+dx*t,y:y+dy*t,len:t}
}
// The Vertical column's explicit span (v56.40): from the LOWEST
// surface of the arena (the ground row — every platform sits above
// it, so it is the max of the surface tops in feet space) to the
// TOP: past the highest platform, up to the arena top the renderer
// already paints terrain to. Warning footprint, timing fill and the
// live beam core all read this one span, so the visual is the
// hitbox at every height.
export function verticalColumnSpan(map,arenaTop){
  const surfaces=[0,...(map?.platforms||[]).map(a=>a.y)]
  const lowest=Math.max(...surfaces),highest=Math.min(...surfaces)
  return {y0:-Math.max(arenaTop,48-highest),y1:lowest}
}
// Strike hit test, using the same player box the projectile sweep
// uses (x +-38, y -75..+5 around the feet point). The footprint IS
// the hitbox: a strike hits exactly the shown footprint.
export function strikeHitsPlayer(p,st){
  if(st.type==='platform'){
    const inBand=r=>p.x+38>r.x0&&p.x-38<r.x1&&(p.y-75)<r.top+PLATFORM_BAND_BELOW&&(p.y+5)>r.top-PLATFORM_BAND_ABOVE
    return inBand(st)||(st.extra?inBand(st.extra):false)
  }
  return st.zones.some(z=>p.x+38>z.cx-z.w/2&&p.x-38<z.cx+z.w/2)
}
