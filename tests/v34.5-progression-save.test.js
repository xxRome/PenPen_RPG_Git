import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages,heroes,layout} from '../dist/js/core/data.js'
import {xpCost,mobXP,previousXpCost,pacing} from '../dist/js/progression/balance.js'
import {XP_KILLS_CHECKPOINTS} from '../dist/js/progression/xp.js'
import {items,recoveryLabel} from '../dist/js/progression/supplies.js'
import {defaults,readQuick} from '../dist/js/ui/controls.js'
import {parsePortableSave,portableSave} from '../dist/js/save/portable-save.js'
const prefs={...defaults},quick=readQuick(null,heroes)
const copy=v=>JSON.parse(JSON.stringify(v))
test('XP cost: v41.09 kills-per-level table at Lv1-40, coeff formula from Lv41; migration to balanceVersion 7 preserves XP fraction once',()=>{
 // XP system (xxRome, 2026-12-23) replaces the halved 1.05^L curve pinned
 // here before. priorXpCost below reconstructs that old live curve (the
 // 1.05 curve, halved at Lv<=10) exactly as balance.js keeps it internally.
 const priorXpCost=l=>l<=10?Math.round(previousXpCost(l)/2):previousXpCost(l)
 // v41.09 (deliberate): Lv1-40 xpCost is K(L) x mobXP(L) from the
 // XP_KILLS_CHECKPOINTS table in xp.js — whole-number kills-per-level by
 // construction (20-30 at Lv1-10, 33-60 at Lv11-20, 61-80 at Lv21-40);
 // the coeff formula (160 to Lv50, +2/level past it) resumes unchanged
 // at Lv41. Before v41.09 the formula ran at every level.
 // v55.06 (deliberate, xxRome 2026-12-30): levels 1-20 cost 40% less
 // XP — xpCost wraps the table value in round(x x 0.6) at Lv1-20
 // (EARLY_XP_COST_MULTIPLIER in xp.js); Lv21-40 keep the raw table
 // values and Lv41+ the formula, exactly as before.
 for(let l=1;l<=20;l++)assert.equal(xpCost(l),Math.max(1,Math.round(XP_KILLS_CHECKPOINTS[l-1][1]*mobXP(l)*0.6)))
 for(let l=21;l<=40;l++)assert.equal(xpCost(l),XP_KILLS_CHECKPOINTS[l-1][1]*mobXP(l))
 for(let l=41;l<=200;l++)assert.equal(xpCost(l),(l<=50?160:160+2*(l-50))*l*l+100)
 // xxRome's design checkpoints for the table (Lv1-20 carry the v55.06 cut):
 for(const [l,c] of [[1,144],[5,864],[10,3780],[15,12420],[20,29160],[25,81900],[30,126700],[35,184500],[40,256800]])assert.equal(xpCost(l),c)
 for(const level of [1,5,10,11,150]){
  // A current live save: balanceVersion 4, earlyXPVersion 1, xp already in
  // prior-curve units at 75% progress. Migration rescales the fraction
  // into the new curve, keeps the level, and runs exactly once.
  const g=new Adventure(null);g.ensureLevel(level);const s=copy(g.s)
  s.balanceVersion=4;s.earlyXPVersion=1;s.xp=Math.floor(priorXpCost(level)*.75)
  const h=new Adventure(s),expected=Math.floor(Math.floor(priorXpCost(level)*.75)/priorXpCost(level)*xpCost(level))
  assert.equal(h.s.xp,expected);assert.equal(h.s.level,level);assert.equal(h.s.balanceVersion,7);assert.equal(h.s.earlyXPVersion,1)
  assert.equal(new Adventure(copy(h.s)).s.xp,expected)
 }
 // A v4 save that never got the Lv<=10 early-XP fix holds xp in unhalved
 // previousXpCost units; it converts through the prior curve first.
 const g=new Adventure(null);g.ensureLevel(5);const s=copy(g.s)
 s.balanceVersion=4;delete s.earlyXPVersion;s.xp=Math.floor(previousXpCost(5)*.75)
 const h=new Adventure(s),step=Math.floor(Math.floor(previousXpCost(5)*.75)/previousXpCost(5)*priorXpCost(5))
 assert.equal(h.s.xp,Math.floor(step/priorXpCost(5)*xpCost(5)));assert.equal(h.s.level,5);assert.equal(h.s.balanceVersion,7)
 // v41.09: a v6 save (on the v41.00-v41.08 formula curve) at a low level
 // rescales proportionally off the retained v6 curve — level and progress
 // fraction preserved, and the migration runs exactly once. The v6 curve
 // at Lv5 is 160 x 25 + 100 = 4100.
 const g6=new Adventure(null);g6.ensureLevel(5);const s6=copy(g6.s)
 s6.balanceVersion=6;s6.xp=Math.floor(4100*.75)
 const h6=new Adventure(s6)
 assert.equal(h6.s.level,5);assert.equal(h6.s.balanceVersion,7)
 assert.equal(h6.s.xp,Math.floor(Math.floor(4100*.75)/4100*xpCost(5)))
 assert.equal(new Adventure(copy(h6.s)).s.xp,h6.s.xp)
})
test('early kill quotas unchanged; mob XP is now the direct level formula',()=>{
 // XP values were the old mapRewards derivation (9/8/7/10) before the
 // 2026-12-23 XP system; zone mobXP is now mobXP(zone level) = 2L^2 + 10.
 // grindPlan (the mapRewards record) is deleted; quota assertions stand.
 // Fork x1.3 pass (xxRome, 2026-12-28): counts below are the x1.3 tuned values (Sengkang 46).
 // Mob-spawns pass (xxRome, 2026-12-23): Sengkang's tuned count was 35 in
 // dist/js/world/mob-spawns.js (was 44 under the old density thinning).
 for(const [id,quota,count,xp] of [[9,11,30,12],[3,14,43,28],[2,17,46,60],[8,21,30,108]]){
  const z=stages[id];assert.equal(z.target,quota);assert.equal(z.target,Math.ceil(pacing(z.level).quota/2));assert.equal(layout(id).spawns.length,count);assert.equal(z.mobXP,xp)
  const g=new Adventure(null);Object.assign(g.s,{stage:id,killCount:quota+5});const h=new Adventure(copy(g.s));assert.equal(h.s.killCount,quota);assert.ok(h.goal)
 }
 // v42.34: DT zones cap the pacing quota at 700 (xxRome, 2026-12-24);
 // every other boss zone still takes the raw pacing quota.
 // v43.00: EW zones join DT under the same 700 cap.
 // v44.00: NS zones join DT/EW under the same 700 cap.
 for(const z of stages.filter(Boolean))if(z.boss&&!z.dungeon&&![9,3,2,8].includes(stages.indexOf(z)))assert.equal(z.target,(z.line==='DT'||z.line==='EW'||z.line==='NS')?Math.min(pacing(z.level).quota,700):pacing(z.level).quota)
})
test('Kaya Toast heals exactly 150 HP or missing HP, other food unchanged',()=>{
 const g=new Adventure(null);g.ensureLevel(50);g.s.hp=g.maxHP-500;const n=g.s.stock.f0
 assert.ok(g.use('f0'));assert.equal(g.s.hp,g.maxHP-350);assert.equal(g.s.stock.f0,n-1)
 g.s.hp=g.maxHP-25;assert.ok(g.use('f0'));assert.equal(g.s.hp,g.maxHP);assert.equal(g.use('f0'),false);assert.equal(g.s.stock.f0,n-2)
 assert.equal(recoveryLabel(items.f0),'150 HP');assert.equal(recoveryLabel(items.f1),'10% HP') // v56.27: Big Pau joins the SG 10%->55% ladder
})
test('portable save round-trips game and preferences and accepts raw version 5',()=>{
 const g=new Adventure(null);g.ensureLevel(24);g.select(2);g.s.tuna=12345;g.s.stock.f0=17;g.s.xp=55
 const keys={...prefs,attack:'KeyN'},q=copy(quick);q[2][2]='f0';const snapshot=portableSave(g.s,keys,q,false)
 const imported=parsePortableSave(JSON.stringify(snapshot),snapshot.preferences)
 assert.equal(imported.candidate.s.level,24);assert.equal(imported.candidate.s.id,2);assert.equal(imported.candidate.s.tuna,12345);assert.equal(imported.candidate.s.stock.f0,17);assert.equal(imported.candidate.s.xp,55)
 assert.deepEqual(imported.candidate.s.gear,g.s.gear);assert.deepEqual(imported.candidate.s.sharedBuild,g.s.sharedBuild);assert.equal(imported.keys.attack,'KeyN');assert.equal(imported.quick[2][2],'f0');assert.equal(imported.sound,false)
 const raw=parsePortableSave(JSON.stringify(g.s),snapshot.preferences);assert.equal(raw.keys.attack,'KeyN');assert.equal(raw.candidate.s.tuna,12345)
})
test('malformed and unsupported files cannot create a replacement game',()=>{ // v54: the unsupported-id case uses the first id past the roster (heroes.length), derived — never a hardcoded count
 const g=new Adventure(null),snap=portableSave(g.s,prefs,quick,true),prior=copy(g.s)
 for(const raw of ['{','null','[]','{}','{"__proto__":{}}',JSON.stringify({...snap,format:2}),JSON.stringify({...snap,game:{...snap.game,id:heroes.length}}),JSON.stringify({...snap,game:{...snap.game,level:0}}),JSON.stringify({...snap,preferences:{}})])assert.throws(()=>parsePortableSave(raw,snap.preferences))
 assert.deepEqual(g.s,prior)
})
