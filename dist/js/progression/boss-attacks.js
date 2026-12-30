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
export const PATTERN_GAP_AFTER_BALL=3.5
export const PATTERN_GAP_AFTER_PLATFORM=3
export const PATTERN_REST_SECONDS=7
// Per-boss kits by stage id. verticalZones/verticalWidth follow the
// roadmap (NEL: 1 zone x 140 px for the whole line).
export const BOSS_KITS=new Map([
  [1,{attacks:['ball','platform']}],                              // Hougang Central, Lv12
  [10,{attacks:['ball','platform']}],                             // Boon Keng, Lv19
  [7,{attacks:['ball','vertical'],verticalZones:1,verticalWidth:140}], // Clarke Quay, Lv32
  [12,{attacks:['ball','platform','vertical'],verticalZones:1,verticalWidth:140}], // Outram Park, Lv42
])
// Execution offsets within one cycle, measured from the Ball
// execution, plus the full cycle length (last execution + rest).
export function patternSchedule(kit){
  const execs=[{type:'ball',at:0}]
  let at=0,prev='ball'
  for(const type of kit.attacks.slice(1)){
    at+=prev==='platform'?PATTERN_GAP_AFTER_PLATFORM:PATTERN_GAP_AFTER_BALL
    execs.push({type,at});prev=type
  }
  return {execs,cycle:at+PATTERN_REST_SECONDS}
}
// Damage: Platform = x1.0 of Ball, Vertical = x1.5 of Ball (rounded),
// per the approved roadmap. Central 44/44, Boon Keng 58/58, Clarke
// Quay 84/126, Outram Park 124/124/186.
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
// Vertical columns for one strike: the first zone is centred on the
// player's position at warning start; additional zones (later packs)
// spread alternately at the minimum legal spacing, clamped inside
// the arena so a safe gap always remains.
export function verticalZoneColumns(zone,kit,playerX){
  const w=kit.verticalWidth??VERTICAL_ZONE_WIDTH,n=kit.verticalZones??1
  const clampCx=cx=>Math.max(w/2,Math.min(zone.length-w/2,cx))
  const columns=[{cx:clampCx(playerX),w}]
  for(let i=1;i<n;i++){
    const step=(w+VERTICAL_MIN_GAP)*Math.ceil(i/2)*(i%2?1:-1)
    columns.push({cx:clampCx(playerX+step),w})
  }
  return columns
}
// Strike hit test, using the same player box the projectile sweep
// uses (x +-38, y -75..+5 around the feet point). The footprint IS
// the hitbox: a strike hits exactly the shown footprint.
export function strikeHitsPlayer(p,st){
  if(st.type==='platform')
    return p.x+38>st.x0&&p.x-38<st.x1&&(p.y-75)<st.top+PLATFORM_BAND_BELOW&&(p.y+5)>st.top-PLATFORM_BAND_ABOVE
  return st.zones.some(z=>p.x+38>z.cx-z.w/2&&p.x-38<z.cx+z.w/2)
}
