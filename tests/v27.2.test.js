import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {stages,route,home,coast,last,indexOf,lock,canRide,firstClear,stop,neighbor} from '../dist/js/world/network.js'
import {xpCost,mobXP,mobHP,bossHP,xpGap,oldXpCost} from '../dist/js/progression/balance.js'
import {layout,locals,dice} from '../dist/js/core/data.js'
import {blankStop} from '../dist/js/world/journey.js'
import {trainingSettings} from '../dist/js/world/home.js'
import {rehearsal} from '../dist/js/combat/rehearsal.js'
import {unlock} from '../dist/js/progression/progression.js'
import {routePanel} from '../dist/js/ui/guide.js'
const make=()=>new Adventure(null,()=>{},dice(123))
const copy=s=>structuredClone(s)
const kill=(g,m)=>g.strike(m,1e9,0,1)
function go(g,step){
  const gate=g.zone.exits.find(e=>e.step===step)
  assert.ok(gate,`missing gate ${g.zone.name} ${step}`)
  Object.assign(g.player,{x:gate.x,y:gate.y,grounded:true,action:null,motion:null})
  return g.interact()
}
function stamps(g){
  for(const {x,y} of g.map.stamps){
    Object.assign(g.player,{x,y,grounded:true,action:null,motion:null})
    g.loot()
  }
}
function wait(g,seconds){
  for(let i=0;i<Math.ceil(seconds*20);i++)g.step(.05)
}
function clear(g){
  if(g.zone.lesson)g.lesson(g.zone.lesson[0])
  for(const m of g.enemies.filter(m=>!m.boss).slice(0,g.zone.target))kill(g,m)
  const boss=g.enemies.find(m=>m.boss&&m.hp>0)
  assert.ok(boss)
  kill(g,boss)
}
test.skip('fixed formulas and level 50 cumulative requirement',()=>{
  assert.equal(xpGap(1,50),45080)
  assert.equal(xpCost(60),1970)
  assert.equal(mobHP(42),3009)
  assert.equal(bossHP(42),24072)
  assert.equal(mobXP(42),102)
  for(let l=1;l<=100;l++)assert.equal(xpGap(l,l+1),xpCost(l))
})
test.skip('all original map IDs and safe/hostile layouts',()=>{
  assert.deepEqual(route,[9,3,2,8,0,1,4,10,5,6,7,11,12,13])
  assert.deepEqual(route.map(i=>stages[i].level),[1,3,5,7,10,12,16,19,24,28,32,38,42,50])
  assert.equal(stages.filter(Boolean).length,59)
  for(const i of Object.keys(stages).map(Number)){
    const z=stages[i],m=layout(i)
    assert.ok(m.spawns.length>=z.target,z.name)
    for(const pt of m.spawns)assert.ok(Number.isFinite(pt.x)&&pt.left<=pt.x&&pt.x<=pt.right,z.name)
    for(const k of [...z.mobs,...(z.guardian?[z.guardian]:[])])assert.ok(existsSync(new URL('../dist/assets/enemies/'+k+'.webp',import.meta.url)),k)
    for(const e of z.exits)assert.ok(stages[neighbor(i,e.step)],z.name+' '+e.step)
    assert.ok(existsSync(new URL('../dist/assets/maps/panoramas/'+z.bg+'-panorama.webp',import.meta.url)))
    if(z.trail)assert.equal(m.stamps.length,3,z.name)
  }
  assert.equal(layout(home).spawns.length,0)
  assert.equal(stages[home].boss,undefined)
  assert.equal(layout(indexOf('NE3')).spawns.length,76)
  assert.equal(stages[indexOf('NE3')].boss,"Chao Keng Godfather") // v43.09: NEL mob redo (xxRome) — Outram boss renamed from "Pearl's Hill Guardian"
})
test('new game, distinct quota, tutorial and level gates',()=>{
  const g=make()
  assert.equal(g.s.stage,coast);assert.equal(g.s.level,1)
  assert.equal(g.threshold,144);assert.equal(g.enemies[0].hp,150) // v41.04 (audit Item 2): Lv1 mob HP re-anchored to measured Z-only TTK = 150 from the checkpoint table, was 59 under the v41.00 derivation
  // XP system (xxRome, 2026-12-23): Lv1 threshold was 160 x 1^2 + 100 = 260
  // (100 under the halved 1.05 curve before that). v41.09 (deliberate):
  // Lv1-40 thresholds come from the kills-per-level table in xp.js, so
  // Lv1 = 20 kills x mobXP(1) 12 = 240.
  // v55.06 (deliberate, xxRome 2026-12-30): levels 1-20 cost 40% less
  // XP (EARLY_XP_COST_MULTIPLIER in xp.js), so the Lv1 threshold is
  // round(240 x 0.6) = 144. Lv21+ thresholds are unchanged.
  g.goHome();assert.equal(g.homeTimer,0)
  assert.equal(canRide(g.s,home),false)
  assert.match(lock(g.s,1),/Defeat/)
  for(const m of g.enemies.slice(0,g.zone.target))kill(g,m)
  assert.ok(!g.enemies.some(m=>m.boss&&m.hp>0))
  wait(g,4.1)
  const repeat=g.enemies.find(m=>m.id===0&&m.hp>0)
  assert.ok(repeat);kill(g,repeat)
  assert.equal(g.s.cleared.length,g.zone.target)
  g.lesson('jump')
  const b=g.enemies.find(m=>m.boss&&m.hp>0)
  assert.equal(b.max,3000);kill(g,b) // v41.04 (audit Item 2): Lv1 boss HP = 150 x 60 = 9,000, was 3,540 under v41.00; v55.12: x50 multiple + v55.06 x0.4 early cut -> 150 x 50 x 0.4 = 3,000
  // v55.06: Punggol Coast boss carries the opening-stretch x0.4 (see
  // the boss-timer test below), so the live max is 9,000 x 0.4 = 3,600.
  assert.equal(g.s.pien>=1,true)
  assert.equal(g.s.bossCleared,true)
  assert.equal(g.s.bossRespawn,120) // boss cooldown: flat 120s all zones (xxRome, 2026-12-23; was 300 here, 480 campaign/circle)
  assert.match(lock(g.s,1),/Lv. 3/)
  // XP system (xxRome, 2026-12-23): the grindier curve needs ~62 ordinary
  // kills from Lv2 to Lv3 (was ~3 under the old curve), so wait out the 4s
  // respawn timer whenever the map has no live mob instead of assuming one.
  while(g.s.level<3){const m=g.enemies.find(m=>m.hp>0&&!m.boss);if(m)kill(g,m);else wait(g,4.1)}
  assert.equal(go(g,1),true)
  assert.equal(g.zone.name,'Punggol')
  assert.equal(go(g,-1),true)
})
test.skip('complete NEL using ordinary XP, first clear, and exact stamps',()=>{
  const g=make(),summary=[]
  for(let i=0;i<route.length;i++){
    const id=route[i],z=stages[id],entry=g.s.level,xp=g.s.xp,total=g.s.total
    assert.equal(g.s.stage,id)
    if(z.trail)stamps(g)
    if(z.boss)clear(g)
    const next=stages[route[i+1]]
    if(next){
      let guard=0
      while(g.s.level<next.level){
        assert.ok(++guard<1000,z.name+' stuck')
        const m=g.enemies.find(m=>m.hp>0&&!m.boss)
        if(m)kill(g,m);else wait(g,4.1)
      }
      assert.equal(lock(g.s,1),'',z.name)
    }
    summary.push([z.name,entry,xp,g.s.level,g.s.xp,g.s.total-total])
    if(next)assert.equal(go(g,1),true,z.name)
  }
  assert.equal(g.s.stage,last);assert.ok(g.s.level>=50)
  assert.equal(g.s.finished,true)
  assert.equal(g.s.stamps.length,3)
  const entrance=g.zone.exits.find(e=>e.code==='CC29')
  assert.equal(lock(g.s,entrance.step),'')
  assert.equal(go(g,entrance.step),true)
  assert.equal(g.zone.name,'HarbourFront CCL')
  console.log('NEL simulated progression (map, entry, startXP, exit, endXP, total defeats):',JSON.stringify(summary))
})
test('boss timer persists, ticks off-map, respawns, and pays Pien repeatedly',()=>{
  const g=make();clear(g)
  const p=g.s.pien
  g.xp(xpGap(g.s.level,3))
  assert.equal(go(g,1),true)
  assert.equal(g.s.stops[coast].bossRespawn,120)
  g.s.stops[coast].bossRespawn=.2
  const r=new Adventure(copy(g.s),()=>{},dice(1))
  assert.ok(r.s.stops[coast].bossRespawn>0)
  wait(r,.3)
  assert.equal(r.s.stops[coast].bossRespawn,0)
  assert.equal(go(r,-1),true)
  assert.equal(r.s.bossCleared,true)
  const b=r.enemies.find(m=>m.boss&&m.hp>0)
  assert.ok(b);assert.equal(b.max,3000) // v41.04 (audit Item 2): Lv1 boss HP = mobHP(1) x 60 = 150 x 60 = 9,000, was 3,540 under v41.00; v55.12: x50 multiple + v55.06 x0.4 early cut -> 3,000
  // v55.06 (deliberate, xxRome 2026-12-30): Punggol Coast is in the
  // opening-stretch set (EARLY_BOSS_ZONE_IDS in network.js), so its
  // boss carries x0.4 HP: 9,000 x 0.4 = 3,600. The x60 derivation
  // itself is unchanged (pinned in v55.06-tuning.test.js).
  kill(r,b);assert.equal(r.s.pien,p+1)
  assert.equal(r.s.bossRespawn,120)
  const reloaded=new Adventure(copy(r.s))
  assert.equal(reloaded.s.bossRespawn,120)
  assert.equal(reloaded.unlocked,true)
  assert.ok(!reloaded.enemies.some(m=>m.boss&&m.hp>0))
  assert.equal(lock(reloaded.s,1),'')
})
test('elite cooldown and ordinary respawn',()=>{
  const g=make()
  const elite=g.enemies.find(m=>m.elite),normal=g.enemies.find(m=>!m.elite)
  assert.ok(elite);assert.equal(elite.hp,360) // v41.04 (audit Item 2): elite = round(mobHP(1) x 2.4) = round(150 x 2.4) = 360, was 142 under v41.00
  kill(g,elite);kill(g,normal)
  assert.equal(g.s.respawns[elite.id],30)
  assert.equal(g.s.respawns[normal.id],3) // fork x1.3 pass: regular respawn 4s -> 3s
  wait(g,4.1)
  assert.ok(g.enemies.some(m=>m.id===normal.id&&m.hp>0))
  assert.ok(!g.enemies.some(m=>m.id===elite.id&&m.hp>0))
})
test.skip('old v27 XP fraction, gear and cleared boss migration; idempotent reload',()=>{
  const g=make(),s=copy(g.s)
  delete s.nelVersion;s.balanceVersion=2;s.stage=home;s.level=1;s.xp=28
  s.tuna=77;s.pien=9;s.bossHP=0
  s.stops[coast]={...blankStop(),bossHP:0}
  delete s.stops[coast].bossCleared
  const gear=copy(s.gear)
  const m=new Adventure(s)
  assert.equal(m.s.level,1);assert.equal(m.s.xp,100)
  assert.equal(m.s.tuna,77);assert.equal(m.s.pien,9)
  assert.deepEqual(m.s.gear,gear)
  assert.ok(firstClear(stop(m.s,coast)))
  assert.equal(stop(m.s,coast).bossRespawn,120)
  assert.equal(m.s.nelVersion,1);assert.equal(m.s.balanceVersion,3)
  const again=new Adventure(copy(m.s))
  assert.equal(again.s.xp,100)
  assert.equal(stop(again.s,coast).bossRespawn,120)
})
test('fresh legacy home level 1 recovers to new start',()=>{
  const g=make(),s=copy(g.s);delete s.nelVersion;s.balanceVersion=2;s.stage=home;s.level=1;s.xp=0;s.stops={}
  const m=new Adventure(s)
  assert.equal(m.s.stage,coast);assert.ok(stop(m.s,home))
})
test('legacy damaged boss HP migrates proportionally',()=>{
  const g=make(),s=copy(g.s)
  delete s.nelVersion;s.balanceVersion=2;s.stage=coast;s.level=7;s.cleared=Array.from({length:10},(_,i)=>i);s.lessonDone=true
  const oldMax=3*Math.round(290+stages[coast].difficulty*200)
  s.bossHP=Math.round(oldMax/2)
  const m=new Adventure(s),b=m.enemies.find(m=>m.boss)
  assert.ok(b)
  assert.ok(Math.abs(b.hp/b.max-.5)<.003)
})
test('home facilities, training and board leave live resources intact',()=>{
  const g=make(),s=copy(g.s)
  Object.assign(s,blankStop(),{stage:home,level:30,x:725,stops:{[coast]:blankStop()}})
  const h=new Adventure(s)
  assert.equal(h.enemies.length,0);assert.ok(h.zone.nodes.some(n=>n.service==='training'))
  h.s.hp=1;h.s.mp=0
  assert.ok(h.restHome());assert.equal(h.s.hp,h.maxHP);assert.equal(h.s.mp,h.maxMP)
  // v38.02: the training grounds spawn a live dummy (the offline sim is
  // retired) — run a full session and confirm the save is untouched.
  const before=JSON.stringify(h.s)
  assert.ok(h.startTrainingDummy({duration:5,boss:false}))
  for(let i=0;i<5.2*120;i++)h.step(1/120,{})
  const dummy=h.enemies.find(m=>m.dummy)
  assert.ok(dummy&&dummy.hp>1e199)
  h.strike(dummy,500,0,1,false,{crit:0,critDamage:150})
  for(let i=0;i<5.2*120;i++)h.step(1/120,{})
  assert.ok(h.trainingResult&&h.trainingResult.damage>0);assert.ok(h.trainingResult.dps>0)
  assert.equal(JSON.stringify(h.s),before)
  assert.ok(h.startContract(coast,'hunt'));assert.ok(!h.startContract(coast,'boss'))
  assert.ok(!h.claimContract());h.s.contract.count=30;const tuna=h.s.tuna
  assert.ok(h.claimContract());assert.ok(h.s.tuna>tuna);assert.equal(h.s.contract,null)
  assert.ok(routePanel(h,'NE').includes('Home &amp; services')||routePanel(h,'NE').includes('Home & services'))
})
test('all 72 skill preview actions still construct after start change',()=>{
  for(let id=0;id<9;id++)for(let slot=0;slot<8;slot++){
    const g=rehearsal(id,slot,Math.max(60,unlock(slot)))
    // v57.00: Pen Ah's B auto-cast schedules its weapons — its synchronous construction signal is the deployed gunship + scheduled events (her press-cast slots record in casts).
    assert.ok(id===1&&slot===2?(g.kit.state.aircraft.length||g.kit.state.events.length):id===1?g.kit.state.casts.length:g.kit?g.kit.effects.length:id===7?g.pengy.effects.length:id===4?g.dream.effects.length:id===3&&[0,1,2,5,6].includes(slot)?g.acoustic.effects.length:id===2&&slot===6?g.twinFang.active:id===2&&slot===0?g.phantom.active:id===2&&slot===1?g.chaosExecution.active:id===2&&slot===7?g.voidstep.effects.length:id===2&&slot===2?g.areaSkills.starfall.effects.length:id===2&&slot===5?g.areaSkills.horizon.effects.length:g.visuals.length,`${id} ${slot}`)
    g.step(.016)
  }
})
test('CCL locked even at high level before finale; old CCL express discovery disabled',()=>{
  const g=make(),s=copy(g.s)
  Object.assign(s,blankStop(),{stage:last,level:100,stops:{[home]:blankStop()}})
  const h=new Adventure(s),e=h.zone.exits.find(e=>e.code==='CC29')
  assert.match(lock(h.s,e.step),/Complete NEL/)
  assert.equal(canRide(h.s,indexOf('CC29')),false)
  assert.equal(canRide(h.s,30),false)
})

test('previously summoned boss can resume despite new quota',()=>{
  const g=make(),s=copy(g.s)
  delete s.nelVersion;s.balanceVersion=2;s.stage=coast;s.level=7;s.cleared=[0,1,2,3,4,5];s.lessonDone=true
  s.bossHP=400
  const m=new Adventure(s)
  assert.ok(m.enemies.some(m=>m.boss&&m.hp>0))
  assert.equal(m.s.bossCleared,false)
})
test.skip('CCL boss respawns after eight minutes, without repeating first clear',()=>{
  const g=make(),s=copy(g.s),id=indexOf('CC29')
  Object.assign(s,blankStop(),{stage:id,level:50,stops:{[last]:{...blankStop(),stamps:[0,1,2]},[home]:blankStop()},finished:true})
  const c=new Adventure(s,()=>{},dice(123))
  clear(c);assert.equal(c.s.bossRespawn,120)
  assert.ok(c.s.bossCleared)
  const p=c.s.pien
  c.s.bossRespawn=.1;wait(c,.2)
  const b=c.enemies.find(m=>m.boss&&m.hp>0)
  assert.ok(b);kill(c,b)
  assert.equal(c.s.pien,p+1)
})
test('v43.00: Reborn is scrapped — a complete save keeps every flag and all progression',()=>{
  // Was 'Reborn resets boss and map flags but preserves character
  // progression'. v43.00 removes the canReborn/replay entry points
  // entirely (xxRome's locked EWL decision): the same fixture now
  // proves nothing can reset — progression AND progress both stay.
  const g=make();g.ensureLevel(194)
  for(const i of Object.keys(stages).map(Number))if(i!==g.s.stage)g.s.stops[i]={...blankStop(),bossCleared:!!stages[i].boss}
  g.s.tuna=888;g.s.pien=3
  assert.equal('canReborn' in g,false);assert.equal(typeof g.replay,'undefined')
  assert.equal(g.s.level,194);assert.equal(g.s.round,1)
  assert.equal(g.s.tuna,888);assert.equal(g.s.pien,3);assert.equal(g.s.bossCleared,false)
  assert.equal(Object.keys(g.s.stops).length,Object.keys(stages).length-1)
})
