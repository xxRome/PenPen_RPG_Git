import test from 'node:test'
import assert from 'node:assert/strict'
import {xpCost,mobXP,EARLY_XP_LEVEL_CAP,EARLY_XP_COST_MULTIPLIER} from '../dist/js/progression/xp.js'
import {bossHP,mobHP,EARLY_BOSS_HP_MULTIPLIER} from '../dist/js/progression/mob-hp.js'
import {stages,EARLY_BOSS_ZONE_IDS} from '../dist/js/world/network.js'
// v55.06 early-game tuning (xxRome, 2026-12-30): levels 1-20 cost 40%
// less XP; bosses from Punggol Coast through Serangoon carry 60% less
// HP. Everything past those bounds must be byte-identical to v55.05.
// OLD_XP_COST is the pre-change xpCost table captured from git HEAD
// (2720190, v55.05) before the edit — the pin these probes check
// against, so the cut can never silently creep past Lv20.
const OLD_XP_COST={1:240,2:378,3:616,4:966,5:1440,6:2132,7:2916,8:3864,9:4988,10:6300,11:8316,12:10728,13:13572,14:16884,15:20700,16:25056,17:29988,18:35532,19:41724,20:48600,21:54412,22:60636,23:67284,24:74368,25:81900}
test('v55.06: xpCost cut by 40% for levels 1-20 only, Lv21+ identical to v55.05',()=>{
  assert.equal(EARLY_XP_LEVEL_CAP,20);assert.equal(EARLY_XP_COST_MULTIPLIER,0.6)
  for(let l=1;l<=20;l++)assert.equal(xpCost(l),Math.max(1,Math.round(OLD_XP_COST[l]*EARLY_XP_COST_MULTIPLIER)),`Lv${l}`)
  for(let l=21;l<=25;l++)assert.equal(xpCost(l),OLD_XP_COST[l],`Lv${l} must be unchanged`)
  // Spot-pin the rounded edges of the cut and the seam at 20 -> 21.
  assert.equal(xpCost(1),144);assert.equal(xpCost(2),227);assert.equal(xpCost(20),29160);assert.equal(xpCost(21),54412)
  // Mob XP payouts are NOT part of the tuning.
  assert.equal(mobXP(1),12);assert.equal(mobXP(20),810)
})
test('v55.06: Punggol Coast -> Serangoon bosses at x0.4 HP, everything else untouched',()=>{
  assert.equal(EARLY_BOSS_HP_MULTIPLIER,0.4)
  // The stretch, in campaign order: stage id -> [name, pre-v55.12 boss
  // HP]. v55.12 regenerated this pin: BOSS_HP_MULTIPLE went x60 -> x50
  // globally (xxRome, 2026-12-31), so the x60-era values below are the
  // OLD HP x 50/60; the x0.4 early factor itself is unchanged and
  // still stacks on the (new) global derivation.
  const stretch=[[9,'Punggol Coast',9000],[3,'Punggol',10800],[2,'Sengkang',12600],[8,'Buangkok',14400],[1,'Hougang Central',27780]]
  for(const [id,name,oldHP] of stretch){
    const z=stages[id]
    assert.equal(z.name,name)
    assert.ok(EARLY_BOSS_ZONE_IDS.has(id),name)
    assert.equal(z.bossHealth,Math.round(oldHP*50/60*EARLY_BOSS_HP_MULTIPLIER),name)
    assert.equal(z.bossHealth,Math.round(bossHP(z.level)*EARLY_BOSS_HP_MULTIPLIER),name)
    // Regular mob HP in the same zone does not move.
    assert.equal(z.mobHealth,mobHP(z.level),name+' mob HP')
  }
  // The two boss-free towns inside the stretch stay boss-free.
  for(const id of [0,4]){assert.ok(EARLY_BOSS_ZONE_IDS.has(id));assert.equal(stages[id].boss,undefined);assert.equal(stages[id].bossHealth,0)}
  // Bosses after Serangoon (NEL continuation) and elsewhere: unchanged.
  for(const id of [10,7,38]){
    const z=stages[id]
    assert.ok(!EARLY_BOSS_ZONE_IDS.has(id),z.name)
    assert.equal(z.bossHealth,bossHP(z.level),z.name)
  }
  assert.equal(stages[10].bossHealth,35500) // Boon Keng, the next boss after Serangoon (v55.12: x50 value; was 42600 at x60)
  // The global derivation: x50 since v55.12 (was x60 when this test
  // was written — bossHP(1) 9000 -> 7500, bossHP(12) 27780 -> 23150).
  assert.equal(bossHP(1),7500);assert.equal(bossHP(12),23150)
})
