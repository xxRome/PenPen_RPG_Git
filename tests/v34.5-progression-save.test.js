import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {stages,heroes,layout} from '../dist/js/core/data.js'
import {xpCost,previousXpCost,pacing} from '../dist/js/progression/balance.js'
import {items,recoveryLabel} from '../dist/js/progression/supplies.js'
import {defaults,readQuick} from '../dist/js/ui/controls.js'
import {parsePortableSave,portableSave} from '../dist/js/save/portable-save.js'
const prefs={...defaults},quick=readQuick(null,heroes)
const copy=v=>JSON.parse(JSON.stringify(v))
test('Lv1–10 requirements halved, higher levels unchanged; migration preserves XP fraction once',()=>{
 for(let l=1;l<=200;l++)assert.equal(xpCost(l),l<=10?Math.round(previousXpCost(l)/2):previousXpCost(l))
 for(const level of [1,5,10,11,150]){
  const g=new Adventure(null);g.ensureLevel(level);const s=copy(g.s);delete s.earlyXPVersion;s.xp=Math.floor(previousXpCost(level)*.75)
  const h=new Adventure(s),expected=level<=10?Math.floor(Math.floor(previousXpCost(level)*.75)/previousXpCost(level)*xpCost(level)):Math.floor(previousXpCost(level)*.75)
  assert.equal(h.s.xp,expected);assert.equal(h.s.level,level);assert.equal(h.s.earlyXPVersion,1)
  assert.equal(new Adventure(copy(h.s)).s.xp,expected)
 }
})
test('early kill requirements halved without changing original mob population or XP',()=>{
 for(const [id,quota,count,xp] of [[9,11,23,9],[3,14,33,8],[2,17,44,7],[8,21,23,10]]){
  const z=stages[id];assert.equal(z.target,quota);assert.equal(z.grindPlan.quota,quota);assert.equal(z.target,Math.ceil(pacing(z.level).quota/2));assert.equal(layout(id).spawns.length,count);assert.equal(z.mobXP,xp)
  const g=new Adventure(null);Object.assign(g.s,{stage:id,killCount:quota+5});const h=new Adventure(copy(g.s));assert.equal(h.s.killCount,quota);assert.ok(h.goal)
 }
 for(const z of stages.filter(Boolean))if(z.boss&&![9,3,2,8].includes(stages.indexOf(z)))assert.equal(z.target,pacing(z.level).quota)
})
test('Kaya Toast heals exactly 150 HP or missing HP, other food unchanged',()=>{
 const g=new Adventure(null);g.ensureLevel(50);g.s.hp=g.maxHP-500;const n=g.s.stock.f0
 assert.ok(g.use('f0'));assert.equal(g.s.hp,g.maxHP-350);assert.equal(g.s.stock.f0,n-1)
 g.s.hp=g.maxHP-25;assert.ok(g.use('f0'));assert.equal(g.s.hp,g.maxHP);assert.equal(g.use('f0'),false);assert.equal(g.s.stock.f0,n-2)
 assert.equal(recoveryLabel(items.f0),'150 HP');assert.equal(recoveryLabel(items.f1),'28% HP')
})
test('portable save round-trips game and preferences and accepts raw version 5',()=>{
 const g=new Adventure(null);g.ensureLevel(24);g.select(2);g.s.tuna=12345;g.s.stock.f0=17;g.s.xp=55
 const keys={...prefs,attack:'KeyN'},q=copy(quick);q[2][2]='f0';const snapshot=portableSave(g.s,keys,q,false)
 const imported=parsePortableSave(JSON.stringify(snapshot),snapshot.preferences)
 assert.equal(imported.candidate.s.level,24);assert.equal(imported.candidate.s.id,2);assert.equal(imported.candidate.s.tuna,12345);assert.equal(imported.candidate.s.stock.f0,17);assert.equal(imported.candidate.s.xp,55)
 assert.deepEqual(imported.candidate.s.gear,g.s.gear);assert.deepEqual(imported.candidate.s.sharedBuild,g.s.sharedBuild);assert.equal(imported.keys.attack,'KeyN');assert.equal(imported.quick[2][2],'f0');assert.equal(imported.sound,false)
 const raw=parsePortableSave(JSON.stringify(g.s),snapshot.preferences);assert.equal(raw.keys.attack,'KeyN');assert.equal(raw.candidate.s.tuna,12345)
})
test('malformed and unsupported files cannot create a replacement game',()=>{
 const g=new Adventure(null),snap=portableSave(g.s,prefs,quick,true),prior=copy(g.s)
 for(const raw of ['{','null','[]','{}','{"__proto__":{}}',JSON.stringify({...snap,format:2}),JSON.stringify({...snap,game:{...snap.game,id:9}}),JSON.stringify({...snap,game:{...snap.game,level:0}}),JSON.stringify({...snap,preferences:{}})])assert.throws(()=>parsePortableSave(raw,snap.preferences))
 assert.deepEqual(g.s,prior)
})
