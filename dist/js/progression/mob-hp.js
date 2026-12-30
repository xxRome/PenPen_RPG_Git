// MOB HP NUMBERS — the ONE place mob/boss HP numbers live (xxRome's
// rule: one file per system; v41.00). The TTK curve, the HP checkpoints
// and their coefficient interpolation, the boss/elite multiples, the
// boss respawn cooldown and round scaling: change them here and
// nowhere else. World/mob code reads from this file (balance.js
// re-exports mobHP/bossHP/ttkTarget for existing importers).
//
// Clean-numbers rescale (v41.00 spec §8): mob HP is re-derived from the
// new system's reference build (1 AP/level into Attack, Rare unenhanced
// weapon) on the design TTK curve, rounded to 2 significant figures at
// the checkpoints below. The runtime formula shape is retained —
// mobHP = coeff(L) x L^2 x TTK(L) / 3 — with HP interpolated
// log-linearly (geometric) between checkpoints and coeff(L) derived
// from that interpolated HP (coeff = HP x 3 / (L^2 x TTK(L))), so
// checkpoint levels return their table HP exactly and HP is monotonic
// at every level. (v41.01 audit fix: linear coefficient interpolation
// was non-monotonic at Lv2-10 — the Lv1 coefficient is ~17x the Lv10
// one, so HP fell at Lv8/9/10 and a Lv7 mob had 3x a Lv10 mob's HP.)
// Past Lv200 the Lv200 coefficient is held.
// v41.04 audit fix (Item 2): checkpoints re-derived from the reference
// build's MEASURED Z-only delivered DPS (properly equipped Rare weapon
// — the v41.00 derivation's harness never equipped its weapon), so
// Z-only TTK sits on the design curve (ratio ~1.0 at Lv1/9/20/50/100/
// 150/192, max deviation 7% at any level 1-200). Extra anchors at
// Lv2-9 and just before each Z tier/bracket jump (19/29/39/49/79/99/
// 119/139/149/179) keep the log-linear interpolation on the measured
// curve — the old decile-only grid overshot up to 2.5x mid-decile and
// the Lv2-9 weapon bracket (Lv1 weapon until the Lv10 bracket) made
// early HP up to 2.01x the curve.
// Boss HP = mob HP x 50, a FIXED multiple at every level (v55.12:
// lowered from x60 by xxRome, 2026-12-31 — every boss in the game,
// dungeon bosses included, derives from this one constant); elite HP
// is x2.4 on the same rounded base. Mob HP is tied to the MOB's level
// only, never to the player's stats.
export const TTK_CURVE={base:3,perLevel:1/30}
export const ttkTarget=level=>TTK_CURVE.base+(Math.max(1,level)-1)*TTK_CURVE.perLevel
export const MOB_HP_CHECKPOINTS=[[1,150],[2,160],[3,180],[4,190],[5,210],[6,210],[7,240],[8,260],[9,260],[10,410],[19,710],[20,2100],[29,3300],[30,4400],[39,6300],[40,8100],[49,11000],[50,13000],[59,18000],[60,22000],[70,29000],[79,36000],[80,71000],[90,88000],[99,110000],[100,170000],[110,200000],[119,230000],[120,270000],[130,310000],[139,340000],[140,400000],[149,440000],[150,580000],[160,690000],[170,760000],[179,830000],[180,930000],[190,1000000],[200,1200000]]
const checkpointCoeff=([l,hp])=>hp*3/(l*l*ttkTarget(l))
function interpolatedHP(level){
  const pts=MOB_HP_CHECKPOINTS
  if(level<=pts[0][0])return pts[0][1]
  for(let i=1;i<pts.length;i++){
    if(level<=pts[i][0]){
      const a=pts[i-1],b=pts[i]
      if(level===b[0])return b[1]
      const t=(level-a[0])/(b[0]-a[0])
      return Math.exp(Math.log(a[1])+(Math.log(b[1])-Math.log(a[1]))*t)
    }
  }
  return null
}
export function mobHpCoeff(level){
  const l=Math.max(1,level),hp=interpolatedHP(l)
  if(hp!=null)return hp*3/(l*l*ttkTarget(l))
  return checkpointCoeff(MOB_HP_CHECKPOINTS.at(-1))
}
export const mobHP=level=>{const l=Math.max(1,level);return Math.max(10,Math.round(mobHpCoeff(l)*l*l*ttkTarget(l)/3))}
export const BOSS_HP_MULTIPLE=50
export const bossHP=level=>mobHP(level)*BOSS_HP_MULTIPLE
// v55.06 early-game tuning (xxRome, 2026-12-30): bosses on the opening
// NEL stretch — Punggol Coast through Serangoon — carry 60% less HP
// (x0.4). Applied once, by stage id, in network.js's economy
// derivation (EARLY_BOSS_ZONE_IDS there); the global x50 multiple,
// regular mob HP, elite HP and every other zone's boss are untouched.
export const EARLY_BOSS_HP_MULTIPLIER=0.4
export const ELITE_HP_MULTIPLE=2.4
// v43.00: EWL mobs carry double HP (xxRome's locked EWL rule). Applied
// once, by line tag, in network.js's economy derivation — elite x2.4
// and boss x50 stack on top of the doubled values in their own
// derivations, exactly as the EWL levels sheet tabulates them.
export const EWL_HP_MULTIPLIER=2
// v44.00: NSL mobs carry x2.5 HP (xxRome's locked NSL rule, revised
// down from x4). Same pattern as EWL: applied once, by line tag, in
// network.js's economy derivation — elite x2.4 and boss x50 stack on
// top of the x2.5 values in their own derivations.
export const NSL_HP_MULTIPLIER=2.5
// Boss respawn cooldown: flat 120s for every zone (xxRome, 2026-12-23),
// and only one boss per map at a time (enforced in game.js addBoss()).
export const BOSS_RESPAWN_SECONDS=120
// Round scaling, applied on top of the base values: mob HP and
// XP gains grow x1.8 per round, threat damage x1.3 per round.
// v43.00: rounds are legacy only — Reborn is scrapped, so no new
// round can start, but existing saves keep the scaling their round
// already earned.
export const ROUND_HP_GROWTH=1.8
export const ROUND_DAMAGE_GROWTH=1.3
