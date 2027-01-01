import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell,nativeSpell} from '../dist/js/progression/progression.js'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

function arena(level=150,dir=1){
 const g=new Adventure(null,()=>{},()=>.99)
 g.ensureLevel(level);g.s.mp=1000
 Object.assign(g.player,{x:1450,y:0,dir,grounded:true,immune:90})
 g.map={...g.map,platforms:[],solids:[]}
 g.enemies=Array.from({length:8},(_,i)=>({...g.enemies[0],x:1450+dir*(105+i*49),id:i,y:0,w:80,hp:1e12,max:1e12}))
 g.patrol=()=>{};g.loot=()=>{}
 g.skillCD[2]=9999 // v57.00: MT2 auto-casts while attacking — held on cooldown so the Z/V tests measure their own skill; the Laundry test resets it and drives g.kit.autoB()
 return g
}
function advance(g,time,input={}){for(let i=0;i<Math.ceil(time*120);i++)g.step(1/120,input)}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
test('BananaPew tiers, shared caps, damage and reset in both directions',()=>{
 for(const level of [1,10,20,30,60,100,150])for(const dir of [-1,1]){
  const g=arena(level,dir),h=nativeSpell(g.s,6)
  for(let i=0;i<(level<10?2:level<20?3:4);i++){
   g.attack();const f=g.kit.effects.at(-1)
   assert.equal(f.stage,i);assert.equal(f.arrowCount,[1,2,5,1][i]);assert.equal(f.limit,[1,2,3,5][i])
   close(f.power,h.power*(i===(level<10?2:level<20?3:4)-1?1.25:1));close(g.player.attack,spell(g.s,6,i).recovery) // v37.10 pack §2: stage powers are 85/100/100/150 (stage 3 was x1.15 in the old kit) // v52.07: stage powers follow the framework — flat 100% presses with a x1.25 finisher on the ACTIVE last press (the .85 opener and 1.5 closer are retired)
   advance(g,.68);assert.equal(f.hitSet.size,f.limit)
  }
  g.attack();advance(g,2);g.attack();assert.equal(g.kit.effects.at(-1).stage,0)
 }
})
test('Solar Piercer commits MP once and preserves only launched shots on release',()=>{
 // v37.39 §1 port: no target-lock — the opening shot's aim is frozen at
 // release and first-contact decides the hit (boss-priority superseded).
 const g=arena();g.enemies[2].boss=true
 g.special(1);assert.equal(g.s.mp,991);assert.equal(g.kit.shots[0].target,null)
 g.kit.release();advance(g,1)
 assert.equal(g.effects.filter(f=>f.kind==='damage').length,0)
 // First contact from the tier-VII portal mouth: enemies[1]'s body
 // overlaps the spawn point, so it absorbs the shot — enemies[0] (the
 // aim target, behind it) and the boss are both untouched.
 assert.ok(g.enemies[1].hp<1e12);assert.equal(g.enemies[0].hp,1e12);assert.equal(g.enemies[2].hp,1e12)
 g.s.mp=8;g.special(1);assert.equal(g.s.mp,8);assert.equal(g.kit.shots.length,0)
})
test('Kuji Help movement, Quiver snapshots and class cleanup',()=>{
 // v37.12: A is the xxRome summon — Windrunner's +15% move speed is
 // gone (pack §7: attack speed + recovery only), so he walks at 355.
 const g=arena();g.special(3);advance(g,.5,{right:true});close(g.player.x,1450+355*.5)
 g.special(4);advance(g,.5);g.attack();const f=g.kit.effects.at(-1)
 close(f.size,3.4*1.25);close(f.power,nativeSpell(g.s,6).power*1.15);assert.equal(f.limit,2) // v52.07: the Z stage-1 factor is a flat 1 now (was .85); the gold x1.15 is unchanged
 g.select(6);advance(g,1);assert.deepEqual(g.s.boosts,[0,0])
 const hpAfterSelect=g.enemies.map(m=>m.hp);advance(g,1);assert.deepEqual(g.enemies.map(m=>m.hp),hpAfterSelect) // xxRome is gone after the swap: no further summon damage
})
test('Gale Recoil lands on a crossed ledge, fires opposite travel and respects map bounds',()=>{
 const g=arena();g.map.platforms=[{x:600,w:520,y:-65}];assert.ok(g.mobility());assert.equal(g.s.mp,992)
 advance(g,1.1);assert.equal(g.player.y,-65);assert.ok(g.player.grounded)
 assert.equal(g.enemies.filter(m=>m.hp<1e12).length,3)
 g.player.x=60;g.mobility({left:true});advance(g,1.4);assert.equal(g.player.x,36)
})
test('Laundry Cyclone capture, hidden wash ticks, eject landing stun and Bananana ByeBye cleanup',()=>{
 // v37.11: slot 2 is the pack's washer now — the v36.2 portal-rain
 // assertions are superseded; the D cleanup half is unchanged.
 const g=arena();const hpFull=g.enemies[0].hp;g.skillCD[2]=0;assert.ok(g.kit.autoB(),'auto-cast fired');const f=g.kit.effects[0];assert.ok(f.wash)
 assert.ok(f.wash.captives.length>0);assert.ok(f.wash.captives.every(cp=>cp.m.washHeld))
 advance(g,.95);assert.ok(f.wash.captives.every(cp=>cp.m.hidden)) // all inside the drum after the pull
 const hpAtDrum=g.enemies[0].hp
 assert.ok(hpAtDrum<hpFull) // v50.37: the wash damage lands while hidden — all of it at the first tick (0.87s)
 advance(g,.4);assert.equal(g.enemies[0].hp,hpAtDrum) // v50.37: ticks 2-3 are visual only (was: each tick landed 2 more lines)
 advance(g,.8);assert.ok(g.enemies[0].stun>0) // eject flight from the porthole lands ~2.0s; landing stun (0.25s)
 assert.ok(f.wash.captives.every(cp=>!cp.m.hidden&&!cp.m.washHeld))
 g.special(5);advance(g,6.5)
 assert.equal(g.kit.effects.length,0);assert.equal(g.kit.shots.length,0)
})
test('Ah Pen original artwork matches the approved manifest',()=>{
 const rows=JSON.parse(readFileSync(new URL('../docs/ahpen-reference/manifest.json',import.meta.url)))
 assert.equal(rows.length,3) // v36.10: the corrupted kit body copy (skills/ahpen/ahpen.webp) was removed; Ah Pen's model is the canonical characters/bodies/p0.webp. v37.31 cleanup: the undecodable family-penah copy and corrupted tropical background (runtime-unused records) were removed at xxRome's direction; restorable from the v37.29 backups.
 for(const {path,sha256} of rows){
  const bytes=readFileSync(new URL('../dist/assets/skills/ahpen/'+path.split('/').at(-1),import.meta.url))
  assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256)
 }
})
