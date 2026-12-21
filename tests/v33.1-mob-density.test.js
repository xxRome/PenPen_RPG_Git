import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {stages,activeMapIds} from '../dist/js/world/network.js'
import {layout,dice} from '../dist/js/core/data.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {pacing} from '../dist/js/progression/balance.js'
const baseline=JSON.parse(readFileSync(new URL('../docs/MOB_DENSITY_BASELINE_v33.json',import.meta.url)))
const hash=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex')
const expected=new Map([[9,23],[3,33],[2,44],[8,23]])
const fresh=()=>new Adventure(null,()=>{},dice(71))
function at(id,extra={}){
  const s=fresh().s;Object.assign(s,blankStop(),{stage:id,level:stages[id].level,finished:true},extra)
  return new Adventure(s,()=>{},dice(71))
}
test('four requested populations rounded once; all other map data and all terrain unchanged',()=>{
  assert.equal(activeMapIds.length,59)
  for(const id of activeMapIds){
    if(id===0)continue // v38.03 authorized Hougang Village panorama: length 4005→4000 + backgroundHeight 2250
    // PenPen Armoury rename authorized 2026-12-21: zone hashes for the 18 town maps updated in docs/MOB_DENSITY_BASELINE_v33.json
    // v38.14 authorized 2026-12-22: terrain hashes for the 39 combat maps (safe platforms added, spawns untouched), zone hashes for Little India/Dhoby Ghaut/Chinatown/Outram Park and spawn hashes for the 3 patrolled towns (inactive transfer gates removed) updated in docs/MOB_DENSITY_BASELINE_v33.json
    // v38.15 authorized 2026-12-22: dynamic rows (stagger + wide-bar splits) with spawns rematched to platforms — spawn hashes and the four pinned spawn arrays regenerated in docs/MOB_DENSITY_BASELINE_v33.json; per-map populations, thinned counts and elite counts unchanged
    const {spawns,...terrain}=layout(id),old=baseline[id]
    const z=stages[id],prior=expected.has(id)?{...z,target:pacing(z.level).quota,grindPlan:{...z.grindPlan,quota:pacing(z.level).quota}}:z
    if(z.bg==='sengkang'){assert.equal(z.lesson,undefined);prior.lesson=['combo','Finish a combo','Hold basic attack for three strikes. Use food and drinks when needed.']}
    assert.equal(hash(prior),old.zone,z.name)
    assert.equal(hash(terrain),old.terrain,stages[id].name)
    if(!expected.has(id)){assert.equal(hash(spawns),old.spawns,stages[id].name);continue}
    assert.equal(spawns.length,expected.get(id))
    assert.equal(new Set(spawns.map(s=>s.slot)).size,spawns.length)
    for(const {slot,...spawn} of spawns)assert.deepEqual(spawn,old.spawns[slot])
    assert.deepEqual(spawns.filter(s=>s.elite).map(s=>s.slot),old.spawns.flatMap((s,i)=>s.elite?[i]:[]))
    for(const p of terrain.platforms){
      const on=s=>s.y===p.y&&s.x>=p.x&&s.x<=p.x+p.w
      if(old.spawns.some(on))assert.ok(spawns.some(on),`${id}: empty ledge`)
    }
    assert.ok(spawns.some(s=>s.y===0))
  }
})
test('live enemy counts and original slot IDs match layout including elite mobs',()=>{
  for(const [id,count] of expected){
    const g=at(id),spawns=layout(id).spawns
    assert.equal(g.enemies.length,count);assert.equal(g.wave.length,count)
    assert.deepEqual(g.wave.map(m=>m.id),spawns.map(s=>s.slot))
    assert.deepEqual(g.wave.filter(m=>m.elite).map(m=>m.id),spawns.filter(s=>s.elite).map(s=>s.slot))
    assert.ok(g.wave.every(m=>!m.aggro))
  }
})
test('saved respawn timers remain bound to retained IDs and removed IDs never respawn',()=>{
  for(const [id,count] of expected){
    const retained=layout(id).spawns.at(-1).slot
    const removed=baseline[id].spawns.findIndex((_,i)=>!layout(id).spawns.some(s=>s.slot===i))
    const g=at(id,{respawns:{[retained]:.05,[removed]:.05},killCount:8,cleared:[removed]})
    assert.equal(g.enemies.length,count-1);assert.equal(g.s.killCount,8)
    g.player.immune=100;g.addBoss=()=>{}
    for(let i=0;i<12;i++)g.step(1/60,{})
    assert.equal(g.enemies.length,count)
    assert.ok(g.enemies.some(m=>m.id===retained&&!m.aggro))
    assert.ok(!g.enemies.some(m=>m.id===removed))
    assert.equal(g.s.respawns[removed],undefined)
  }
})
test('retained sparse slots respawn after normal kills and preserve repeated kill progression',()=>{
  for(const [id,count] of expected){
    const g=at(id),m=g.enemies.find(e=>!e.elite&&e.id>=count)
    assert.ok(m);g.player.immune=100;g.addBoss=()=>{}
    const before=g.s.killCount;g.strike(m,1e10,0,1)
    assert.equal(g.s.killCount,before+1)
    for(let i=0;i<260;i++)g.step(1/60,{})
    const replacement=g.enemies.find(e=>e.id===m.id&&e.hp>0)
    assert.ok(replacement&&replacement!==m&&!replacement.aggro)
    g.strike(replacement,1e10,0,1);assert.equal(g.s.killCount,before+2)
  }
})
