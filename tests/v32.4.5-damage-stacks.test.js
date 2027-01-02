import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {damagePosition,orderCombatEffects} from '../dist/js/render/renderer.js'
import {rehearsal} from '../dist/js/combat/rehearsal.js'
import {spell} from '../dist/js/progression/progression.js'
const fresh=()=>new Adventure(null,()=>{},()=>.5)
const hits=g=>g.effects.filter(f=>f.kind==='damage'&&f.life>0)
const advance=(g,seconds)=>{for(let t=0;t<Math.round(seconds*120);t++)g.step(1/120,{})}
const hit=(g,m,cast,n=1,crit=0)=>{
 for(let i=0;i<n;i++)g.strike(m,100,0,1,false,{...g.attackStats,crit,critDamage:150},cast)
}
const setup=()=>{
 const g=fresh(),m=g.enemies[0];Object.assign(m,{hp:1e8,max:1e8,speed:0,cool:100});g.player.immune=100
 return {g,m}
}
test('two overlapping 12-line casts keep separate anchors, lifetimes, positions and actual damage',()=>{
 const {g,m}=setup(),a=g.beginDamageCast();hit(g,m,a,12)
 advance(g,.25)
 const old=hits(g),snapshot=old.map(f=>({position:damagePosition(f,g.time,1),life:f.life,index:f.index}))
 const b=g.beginDamageCast();hit(g,m,b,12)
 const all=hits(g);assert.equal(all.length,24);assert.equal(m.hp,1e8-2400)
 assert.equal(new Set(all.map(f=>f.anchor)).size,2)
 assert.deepEqual(old.map(f=>({position:damagePosition(f,g.time,1),life:f.life,index:f.index})),snapshot)
 for(const scale of [.4,1,2]){
  const ordered=orderCombatEffects(all,g.time,scale)
  assert.ok(ordered.slice(0,12).every(f=>f.anchor.order===a.order))
  assert.ok(ordered.slice(12).every(f=>f.anchor.order===b.order))
  assert.deepEqual(ordered.slice(12).map(f=>f.index),Array.from({length:12},(_,i)=>11-i))
 }
 advance(g,.60);assert.equal(hits(g).length,12);assert.ok(hits(g).every(f=>f.anchor.order===b.order))
 advance(g,.3);assert.equal(hits(g).length,0)
})
test('late hits from older cast stay behind newer cast and do not reset its own anchor',()=>{
 const {g,m}=setup(),a=g.beginDamageCast(),b=g.beginDamageCast()
 hit(g,m,b,4,100);advance(g,.15);hit(g,m,a,1)
 const old=a.targets.get(m).anchor,first={...old},newer=b.targets.get(m).lines.slice()
 advance(g,.15);hit(g,m,a,3)
 assert.deepEqual(old,first);assert.equal(a.targets.get(m).lines.length,4)
 assert.deepEqual(b.targets.get(m).lines,newer)
 const sorted=orderCombatEffects(hits(g),g.time,1)
 assert.deepEqual(sorted.map(f=>f.anchor.order),[a.order,a.order,a.order,a.order,b.order,b.order,b.order,b.order])
})
test('expiry of an earlier line does not reposition a surviving delayed line',()=>{
 const {g,m}=setup(),a=g.beginDamageCast();hit(g,m,a,1);advance(g,.2);hit(g,m,a,1,100)
 const critical=a.targets.get(m).lines[1];assert.equal(critical.index,0)
 advance(g,.65);assert.equal(hits(g).length,1);assert.equal(hits(g)[0],critical);assert.equal(critical.index,0)
})
test('one cast has distinct stacks on different enemies and respawned enemy objects',()=>{
 const {g,m}=setup(),other=g.enemies[1],replacement={...m},a=g.beginDamageCast()
 other.hp=1e8;hit(g,m,a,4);hit(g,other,a,4);hit(g,replacement,a,4)
 assert.equal(new Set(hits(g).map(f=>f.anchor)).size,3)
 assert.ok([m,other,replacement].every(e=>a.targets.get(e).lines.length===4))
})
test('every class real basic attack and scheduled offensive skill keeps one stack per target per cast',()=>{
 for(let id=0;id<9;id++)for(const slot of [6,0,1,2,5]){
  const g=rehearsal(id,slot,150),skill=spell(g.s,slot),fx=g.visuals[0]
  if(slot!==2)g.skillCD[2]=9999 // v57.00: keep the auto-cast out of the other slots' windows (it would add a second cast order mid-window)
  const seen=new Map(),end=id===7&&slot===5?3.6: // v52.04: Pengy D's lines land on her restored authored schedule (busy 3.0: first line 2.15s, last ~3.2s)
  id===6&&slot===5?3.6:id===4&&slot===5?4.7:id===4&&slot===2?2.2: // v38.21: D's finale lands at 0.74*T = 4.44s at Lv150 (pack §9)
  id===8&&slot===1?1.2: // v52.03: Pinkypen V's grab lands its lines together at ~.58s, past the generic spell-schedule window (delay + capped tick span + .15 = .55s)
  id===8&&slot===2?4.8: // v38.31: Pengu D's wash pulses land over (1.95+1.2)*k ≈ 2.86s at Lv150 — the window must cover the wave span // v38.19: Bed Drop's waves land over 1.84s (pack §6)
  id===8&&slot===5?3.6: // v38.24: Cityfall's first launch is at 0.80s (delta §5) — first impact 1.28s, finale impact ~2.78s, chunk lines on settle
  id===2&&slot===2?2.6:id===2&&slot===5?4.2:id===7&&slot===2?3.6:id===7&&slot===0?3:id===1?6:id===0?3.5:slot===6?1.6:skill.delay+(skill.lines-1)*skill.tick+.15 // v37.7: Hehe Big Bang's VII collapse line pays at the collapse flash, .59s after the dive lands — the generic window would close before it. v37.8: Everything ByeBye's timeline runs to 3.8s with its final line at 2.87s
  for(let t=0;t<Math.ceil(end*120);t++){
   g.step(1/120,{})
   for(const f of hits(g)){
    if(!seen.has(f.anchor))seen.set(f.anchor,new Set())
    seen.get(f.anchor).add(f)
   }
  }
  assert.ok(seen.size>0,`class ${id} slot ${slot}: no hits`)
  assert.equal(new Set([...seen.keys()].map(a=>a.order)).size,1,`class ${id} slot ${slot}: split cast`)
  for(const lines of seen.values())if(id===1&&[2,5].includes(slot))assert.ok(lines.size>0&&lines.size<=skill.lines);else if(id===2&&slot===2)assert.ok(lines.size>0&&lines.size<=skill.lines,'class 2 slot 2: Hehe Big Bang rain share is per-target, but the dive/collapse finisher lines are single-target by design');else if(id===0&&slot===6)assert.equal(lines.size,2,'class 0 slot 6: BananaPew hits land as 2 stacked lines per hit (pack round 32, v38.16) — the native lines are summed into the hit, then split');else if(id===0&&slot===2)assert.equal(lines.size,9,'class 0 slot 2: Laundry Cyclone — v50.37: the first wash tick pays all displayed lines in one hit event; v57.00: 9 standard Tier VII lines (was 3)');else if(id===0&&slot===0)assert.ok(lines.size>0&&lines.size%3===0,'class 0 slot 0: BananaRain is a zone skill (round 30) — per-target lines = the strikes that crossed its column x 3 stacked lines');else if(id===0&&slot===1)assert.ok(lines.size>0,'class 0 slot 1: Solar Piercer is an open-ended hold-stream (v37.11) — its line count follows the 1.05s rehearsal hold, not the volley line count');else if(id===0&&slot===5)assert.ok(lines.size>0&&lines.size<=skill.lines,'class 0 slot 5: Bedroom Barrage rain lobs land on random targets and the finale adds one line — per-target line counts vary by design (v37.13)');else if(id===8&&slot===2)assert.ok(lines.size>=2,`class ${id} slot ${slot}: board hits land in strike pairs or heavier drops`);else if(id===8&&slot===5)assert.ok(lines.size>=3&&lines.size<=20,'class 8 slot 5: Cityfall — per-target lines = 3 per street prop whose column crossed it, plus up to 5 finale chunk lines (delta §5 widened window, v38.24)');else if(id===4&&slot===6)assert.equal(lines.size,1,'class 4 slot 6: Pillows step 1 is one projectile paying the full step amount as a single line (Penman pack §3, v38.18)');else if(id===4&&slot===0)assert.ok(lines.size>=1&&lines.size<=2,'class 4 slot 0: Many Penpen step 1 — each of the 2 marchers pays its split share once per target (pack §4)');else if(id===4&&slot===1)assert.equal(lines.size,1,'class 4 slot 1: Sweet Dreams step 1 fires exactly 1 arc on its single target (pack §5, v38.19)');else if(id===4&&slot===2)assert.ok(lines.size>=1&&lines.size<=9,'class 4 slot 2: Bed Drop — v57.00: the first fall pays the whole target set all 9 standard lines at once (was per-wave column crossings, pack §6)');else if(id===4&&slot===5)assert.ok(lines.size>=1&&lines.size<=skill.lines+1,'class 4 slot 5: Goodnight ByeBye — per-target lines = the rain falls that crossed it, plus the finale line inside its box (pack §9, v38.21)');else if(id===6&&slot===0)assert.ok(lines.size>=1&&lines.size<=skill.comboSteps[0].lines,'class 6 slot 0: Splash Splash is a travelling wave — per-target lines = the line pulses whose bands crossed it (pack, v38.28)');else if(id===6&&slot===5)assert.ok(lines.size>=1&&lines.size<=skill.lines,'class 6 slot 5: Seafood ByeBye — per-target lines = the wash pulses whose reach covered it when they fired (pack §1C, v38.31)');else if(id===6&&slot===2)assert.ok(lines.size>=1&&lines.size<=skill.lines,'class 6 slot 2: Big Splash — per-target lines = line 0 (landing) plus the lines whose eruption columns it actually overlaps (pack §2.4 supersedes the old all-lines-on-point-blank rule, v38.29)');else assert.equal(lines.size,skill.combo?skill.comboSteps[0].lines:skill.lines,`class ${id} slot ${slot}: line count`)
 }
})
// v58.03 authorized 2027-01-02: stale-anchor refresh for open-ended casts
// (Bug Fixes 1) — a long-lived cast whose target moves must re-anchor its
// stack instead of painting labels at the cast's birth position forever.
test('a long-lived cast re-anchors its stack when the anchor goes stale',()=>{
 const {g,m}=setup(),a=g.beginDamageCast();hit(g,m,a,1)
 const oldAnchor=a.targets.get(m).anchor,oldSnapshot={...oldAnchor}
 const oldLine=a.targets.get(m).lines[0];assert.equal(oldLine.anchor,oldAnchor)
 advance(g,6);m.x+=260;hit(g,m,a,1)
 const stack=a.targets.get(m),fresh=stack.anchor
 assert.notEqual(fresh,oldAnchor);assert.deepEqual(oldAnchor,oldSnapshot) // the old anchor object is never mutated
 assert.equal(fresh.order,oldAnchor.order);assert.equal(fresh.x,m.x);assert.equal(fresh.at,g.time)
 assert.equal(oldLine.anchor,oldAnchor) // already-spawned lines keep their old anchor and fade normally
 const newest=stack.lines.at(-1);assert.equal(newest.anchor,fresh)
 const pos=damagePosition(newest,g.time,1)
 assert.equal(pos.x,m.x);assert.equal(pos.y,m.y-m.w*.6-32) // newest label lands at the target's CURRENT head, not ~260px / ~675px off
})
test('a long-lived cast re-anchors on movement alone, inside one label lifetime',()=>{
 const {g,m}=setup(),a=g.beginDamageCast();hit(g,m,a,1)
 const oldAnchor=a.targets.get(m).anchor
 advance(g,.3);m.x+=100;hit(g,m,a,1) // age .3 < DAMAGE_LIFETIME, but the mob moved >60px
 const fresh=a.targets.get(m).anchor
 assert.notEqual(fresh,oldAnchor);assert.equal(fresh.x,m.x);assert.equal(fresh.order,oldAnchor.order)
})
test('rapid repeated real melee basic casts overlap without concatenation',()=>{
 const g=rehearsal(2,6,150),skill=spell(g.s,6)
 g.skillCD[2]=9999 // v57.00: B held — its starfall would add hits to the basic-cast windows below
 advance(g,.15);const first=hits(g);assert.equal(first.length,1)
 advance(g,.18);g.attack();advance(g,.18);const all=hits(g)
 assert.equal(all.length,3)
 assert.equal(new Set(all.map(f=>f.anchor)).size,2)
 assert.ok(first.every(f=>f.life>0))
})
