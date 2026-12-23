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
// Boss HP = mob HP x 60, a FIXED multiple at every level; elite HP is
// x2.4 on the same rounded base. Mob HP is tied to the MOB's level
// only, never to the player's stats.
export const TTK_CURVE={base:3,perLevel:1/30}
export const ttkTarget=level=>TTK_CURVE.base+(Math.max(1,level)-1)*TTK_CURVE.perLevel
export const MOB_HP_CHECKPOINTS=[[1,59],[10,380],[20,2300],[30,5100],[40,9600],[50,16000],[60,26000],[70,38000],[80,87000],[90,120000],[100,220000],[110,280000],[120,370000],[130,470000],[140,590000],[150,910000],[160,1100000],[170,1300000],[180,1600000],[190,1900000],[200,2300000]]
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
export const BOSS_HP_MULTIPLE=60
export const bossHP=level=>mobHP(level)*BOSS_HP_MULTIPLE
export const ELITE_HP_MULTIPLE=2.4
// Boss respawn cooldown: flat 120s for every zone (xxRome, 2026-12-23),
// and only one boss per map at a time (enforced in game.js addBoss()).
export const BOSS_RESPAWN_SECONDS=120
// Round (Reborn) scaling, applied on top of the base values: mob HP and
// XP gains grow x1.8 per round, threat damage x1.3 per round.
export const ROUND_HP_GROWTH=1.8
export const ROUND_DAMAGE_GROWTH=1.3
