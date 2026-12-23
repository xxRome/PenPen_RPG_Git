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
// mobHP = coeff(L) x L^2 x TTK(L) / 3 — with coeff(L) interpolated
// linearly between the checkpoint coefficients (each checkpoint's
// coefficient is HP x 3 / (L^2 x TTK(L)), so checkpoint levels return
// their table HP exactly). Past Lv200 the Lv200 coefficient is held.
// Boss HP = mob HP x 60, a FIXED multiple at every level; elite HP is
// x2.4 on the same rounded base. Mob HP is tied to the MOB's level
// only, never to the player's stats.
export const TTK_CURVE={base:3,perLevel:1/30}
export const ttkTarget=level=>TTK_CURVE.base+(Math.max(1,level)-1)*TTK_CURVE.perLevel
export const MOB_HP_CHECKPOINTS=[[1,59],[10,380],[20,2300],[30,5100],[40,9600],[50,16000],[60,26000],[70,38000],[80,87000],[90,120000],[100,220000],[110,280000],[120,370000],[130,470000],[140,590000],[150,910000],[160,1100000],[170,1300000],[180,1600000],[190,1900000],[200,2300000]]
const checkpointCoeff=([l,hp])=>hp*3/(l*l*ttkTarget(l))
export function mobHpCoeff(level){
  const pts=MOB_HP_CHECKPOINTS
  if(level<=pts[0][0])return checkpointCoeff(pts[0])
  for(let i=1;i<pts.length;i++){
    if(level<=pts[i][0]){
      const a=pts[i-1],b=pts[i],ca=checkpointCoeff(a),cb=checkpointCoeff(b)
      return ca+(cb-ca)*(level-a[0])/(b[0]-a[0])
    }
  }
  return checkpointCoeff(pts.at(-1))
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
