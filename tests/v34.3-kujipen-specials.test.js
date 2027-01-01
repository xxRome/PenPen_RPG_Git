import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell,values,recoveryInterval,baseCastInterval,attackSpeed,chaosSpeedFactor,chaosStageCap} from '../dist/js/progression/progression.js'
import {PURSUIT_TIERS,CHAOS_TIERS,LOCKS,SPACING,POWER,VOIDSTEP_TIERS,pursuitDuration} from '../dist/js/combat/kujipen-special-config.js'
import {skillsPanel} from '../dist/js/ui/panels.js'
import {defaults} from '../dist/js/ui/controls.js'
const dt=1/120
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} != ${b}`)
function arena(level=150,dir=1,count=16,hp=1e15,y=0){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(2);g.s.sharedBuild.learned={0:level,1:level,2:level,5:level} // skill-numbers rework: max Skill Lv per slot
 g.skillCD[2]=9999 // v57.00: MT2 auto-casts while attacking — held on cooldown so the Z/V/Chaos traces stay exact (B has its own files)
 const src=g.enemies[0];g.zone={...g.zone,length:4000};g.map={...g.map,platforms:y<0?[{x:100,y,w:3700}]:[],solids:[],coins:[],stamps:[],chests:[]}
 Object.assign(g.player,{x:1500,y,dir,immune:1e6,attack:0,grounded:true,vy:0,jumps:2});g.enemies=Array.from({length:count},(_,i)=>({...src,id:100+i,x:1500+dir*(45+i*8),y,base:y,w:74,hp,max:hp,speed:0,stun:0,bound:0,confused:0,aggro:false,reserved:false,boss:false}));g.patrol=()=>{};g.loot=()=>{};g.effects=[];g.s.mp=10000;return g
}
function tick(g,t,input={}){for(let i=0;i<Math.ceil(t/dt-1e-8);i++)g.step(dt,input)}
function ready(g){for(let i=0;i<300&& (g.player.attack>1e-6||g.player.action);i++)g.step(dt,{})}
function trace(g){const seen=new Map(),strike=g.strike.bind(g);g.strike=(m,amount,...args)=>{if(!seen.has(m))seen.set(m,[]);seen.get(m).push({amount,time:g.time,cast:args.at(-1)});return strike(m,amount,...args)};return seen}
const labels=g=>g.effects.filter(f=>f.kind==='damage')

test('Very Fast reference tiers, split damage, target caps, haste clock, return and overkill in both directions',()=>{
 for(const level of [10,19,20,29,30,59,60,99,100,149,150,200])for(const dir of [-1,1])for(const hp of [1,1e15]){
  const g=arena(level,dir,16,hp),h=spell(g.s,0),t=PURSUIT_TIERS.findLast(t=>level>=t.level),seen=trace(g),mp=g.s.mp
  assert.equal(h.lines,t.lines);assert.equal(h.targets,t.targets);assert.equal(h.range,t.range)
  close(h.recovery,pursuitDuration(t,recoveryInterval(baseCastInterval(2,0),attackSpeed(g.s,values(g.s)))))
  g.special(0);const a=g.phantom.active;assert.ok(a);assert.equal(g.player.action,a);close(a.x,1500+dir*t.range);assert.equal(a.first,t.level>=30?Math.ceil(t.lines*.6):t.lines);assert.equal(a.second,t.lines-a.first);assert.ok(g.s.mp===mp-h.mp)
  tick(g,a.duration+.03);close(g.player.x,1500);assert.equal(g.player.action,null);assert.equal(seen.size,t.targets)
  for(const [m,hits] of seen){assert.equal(hits.length,t.lines);assert.equal(new Set(hits.map(x=>x.cast)).size,1);for(const hit of hits)close(hit.amount,h.power/t.lines);assert.equal(a.damageCast.targets.get(m).lines.length,t.lines);if(a.second)assert.ok(hits.every(x=>x.time===hits[0].time),'v50.37: the first/second split lands together on the outward pass (was: return pass paid the second share later)')}
  assert.equal(g.s.total,hp===1?t.targets:0);if(PURSUIT_TIERS.indexOf(t)>=3)assert.equal(a.bursts.length,[5,8,10][PURSUIT_TIERS.indexOf(t)-3]);assert.equal(g.visuals.length,0)
 }
})
test('Very Fast haste clamp, aerial return, wall safety, recovery cancel and unlock/MP guards',()=>{
 const g=arena(150);g.s.boosts[1]=30;const h=spell(g.s,0);close(h.recovery,.60*.78);g.special(0);const a=g.phantom.active
 assert.equal(g.mobility(),false);tick(g,a.duration*.9);assert.equal(g.mobility(),true);assert.equal(g.player.action,null);assert.ok(g.phantom.active===null);assert.ok(g.player.x>1500)
 const air=arena(60,1,3,1e15,-312);Object.assign(air.player,{grounded:false,vy:-220,jumps:1});air.special(0);tick(air,air.phantom.active.duration);close(air.player.x,1500);close(air.player.y,-312);assert.equal(air.player.vy,-220);assert.equal(air.player.jumps,1)
 const wall=arena();wall.map.solids=[{x:1550,y:-100,w:50,h:100}];wall.enemies[0].x=1620;wall.special(0);assert.ok(wall.phantom.active.x<1550);assert.ok(!wall.phantom.active.targets.some(t=>t.m===wall.enemies[0]));tick(wall,1);close(wall.player.x,1500)
 for(const level of [1,9,10]){const n=arena(level);if(level===10)n.s.mp=6;n.special(0);assert.equal(n.phantom.active,null)}
})
test('Voidstep tiers, chain steps with independent directions, one hit per target, fixed cooldown and no extra lock',()=>{
 // v37.6: the 2-blink/2s-window Voidstep became the 5-step chain (.6s window).
 for(const level of [10,59,60,99,100,150,200])for(const dir of [-1,1]){
  const g=arena(level,dir),t=VOIDSTEP_TIERS.findLast(t=>level>=t[0]),i=VOIDSTEP_TIERS.indexOf(t),seen=trace(g),power=spell(g.s,6).power*[.236,.267,.314,.353,.393,.435][i],mp=g.s.mp,max=Math.min(5,1+i)
  assert.equal(g.mobility(),true);close(g.player.x,1500+dir*t[1]);assert.equal(g.voidstep.step,1);assert.equal(g.player.attack,0);assert.equal(g.s.mp,mp-8);assert.equal(seen.size,[4,5,6,7,8,9][i]);for(const hits of seen.values()){assert.equal(hits.length,1);close(hits[0].amount,power)}
  if(max===1){close(g.s.motionCD,.3);assert.equal(g.mobility(),false);tick(g,.35);assert.equal(g.voidstep.step,0);assert.equal(g.mobility(),true);continue} // v52.05: chain-end CD is 0.3s — xxRome's deliberate Kujipen identity exception to the v52.03 0.8s mobility standard (was .5 pre-standard)
  assert.equal(g.s.motionCD,0)
  tick(g,.1);assert.equal(g.mobility({left:dir>0,right:dir<0}),true);close(g.player.x,1500+dir*(t[1]-t[2]));assert.equal(g.voidstep.step,2);assert.equal(g.s.mp,mp-16)
  assert.ok([...seen.values()].flat().some(h=>Math.abs(h.amount-power*1.15)<1e-8))
 }
 // Lv20: the 2-step chain ends on the second blink — fixed .3s cooldown (v52.05 Kujipen identity exception; the v52.03 standard was .8), then it releases.
 const g=arena(20);g.mobility();g.mobility({left:true});assert.equal(g.voidstep.step,2);close(g.s.motionCD,.3);assert.equal(g.s.mp,10000-16);assert.equal(g.mobility(),false);assert.equal(new Set(labels(g).map(f=>f.anchor.order)).size,2);tick(g,.35);assert.equal(g.voidstep.step,0);assert.equal(g.mobility(),true)
})
test('Voidstep expiration, low MP, bounds, walls, aerial momentum and basic recovery safety',()=>{
 const g=arena(100);g.mobility();tick(g,1.31);assert.equal(g.voidstep.step,0);assert.ok(g.s.motionCD>0);assert.equal(g.mobility(),false);tick(g,.75);assert.equal(g.mobility(),true) // v52.03: the chain window is the uniform combo window 1.2s; v52.05: the post-lapse CD is the .3s Kujipen exception (v37.6 had .6s / .5s, v52.03 .8s)
 const air=arena(100,1,0,1e15,-312);Object.assign(air.player,{grounded:false,vy:-250,jumps:1});assert.equal(air.mobility(),true);close(air.player.y,-312);assert.equal(air.player.vy,-250);assert.equal(air.player.jumps,1)
 const wall=arena();wall.map.solids=[{x:1560,y:-100,w:30,h:100}];assert.equal(wall.mobility(),true);assert.ok(wall.player.x<1560)
 const bound=arena();bound.player.x=bound.zone.length-52;assert.equal(bound.mobility(),false);bound.player.dir=-1;assert.equal(bound.mobility(),true)
 const b=arena();b.attack();assert.equal(b.mobility(),false);tick(b,.45);assert.equal(b.mobility(),true);assert.equal(b.twinFang.active,null) // v52.03: the basic lock is the standard Z clock (~.41s at Lv150, was ~.17)
 for(const level of [1,9,10]){const n=arena(level);if(level===10)n.s.mp=7;assert.equal(n.mobility(),false)}
})
test('ByeBye Void all tiers, exact per-stage coefficients, beat timing, attack-speed-scaled locks, boss priority and single target',()=>{
 for(const level of [20,29,30,59,60,99,100,149,150,200])for(const dir of [-1,1]){
  const g=arena(level,dir,4),t=CHAOS_TIERS.findLast(t=>level>=t.level),h=spell(g.s,1),seen=trace(g),boss=g.enemies[3];boss.boss=true;boss.w=137;const mp=g.s.mp
  const f=chaosSpeedFactor(g.s),stageCap=chaosStageCap(level) // v41.00: the cap reads the legacy solver budget through the x10 rescale (chaosStageCap in progression.js); the formula this test mirrors is unchanged in shape
  for(let stage=1;stage<=4;stage++){
   const c=h.comboSteps[stage-1];assert.equal(c.lines,t.lines[stage-1]);close(c.baseDelay,LOCKS[stage-1]);close(c.percent,Math.min(h.power*POWER[stage-1]*(1+CHAOS_TIERS.indexOf(t)*.12),stageCap)/c.lines) // v52.03: baseDelay is the unscaled standard stage lock (the window's Base Delay); the speed factor f applies to recovery only
   g.special(1);const a=g.chaosExecution.active;assert.equal(a.stage,stage);assert.equal(a.targetRef,boss);close(g.player.attack,LOCKS[stage-1]*f);assert.equal(g.skillCD[1],0);assert.equal(g.s.mp,mp-stage*14)
   const start=g.time;tick(g,LOCKS[stage-1]);const hits=seen.get(boss).slice(-c.lines);assert.equal(hits.length,c.lines);assert.equal(new Set(hits.map(x=>x.cast)).size,1);for(let j=0;j<hits.length;j++){close(hits[j].amount,c.percent);assert.ok(Math.abs(hits[j].time-start-.25)<=dt+1e-7,'v50.37: stage lines land together at the first beat; v52.03: the beat is the standard ST delay .25 (was .022)')}
   ready(g);close(g.player.x,1500);assert.equal(g.events.length,0)
  }
  assert.equal(seen.size,1);assert.equal(seen.get(boss).length,t.lines.reduce((a,b)=>a+b,0));g.special(1);assert.equal(g.chaosExecution.active.stage,1)
 }
})
test('Chaos hold, expiry, dead-target line completion, stage 2+ retargeting (v42.18), MP exhaustion and switch cleanup',()=>{
 const g=arena(150);const stages=[];for(let i=0;i<600;i++){g.step(dt,{chaos:true});const a=g.chaosExecution.active;if(a&&!stages.includes(a))stages.push(a)}assert.deepEqual(stages.slice(0,5).map(a=>a.stage),[1,2,3,4,1]);assert.ok(g.s.mp<10000) // v52.03: held stages advance on the standard .8s stage locks, so the 5-stage sequence needs ~5s of steps (was 1.5s on the old ~.19s effective locks)
 const h=arena();h.special(1);tick(h,2.1);h.special(1);assert.equal(h.chaosExecution.active.stage,1) // v52.03: chain expiry is lock end + the uniform 1.2s combo window (~1.93s here, was ~1.65)
 // v42.18: stage 1 still completes its lines on the target it killed
 // (landed-gate), but stage 2 now RETARGETS the next in-range mob
 // instead of whiffing the whole stage (was: total stays 1, seen.size 1).
 const k=arena(150,1,3,1),seen=trace(k);const hitsOn=id=>[...seen.entries()].filter(([m])=>m.id===id).reduce((n,[,v])=>n+v.length,0);k.special(1);ready(k);assert.equal(k.s.total,1);assert.equal(hitsOn(100),6);k.special(1);ready(k);assert.equal(k.s.total,2);assert.equal(hitsOn(101),8);assert.equal(seen.size,2) // v52.03: line counts read from the strike trace by mob id, not live damage labels — labels expire after .8s and the standard's longer stage locks (.73s each) outlive them before the count; ids because a killed mob's object is replaced by its respawn
 const mp=arena();mp.s.mp=13;mp.special(1);assert.equal(mp.chaosExecution.active,null);mp.s.mp=14;mp.special(1);assert.equal(mp.s.mp,0);ready(mp);mp.special(1);assert.equal(mp.chaosExecution.active.stage,1)
 const s=arena();s.special(1);s.select(0);tick(s,.5);assert.equal(s.chaosExecution.active,null);assert.equal(labels(s).length,0)
 const lock=arena(19);lock.special(1);assert.equal(lock.chaosExecution.active,null)
})
test('v42.18 ByeBye Void retargets when the locked target leaves range or dies (0/8 -> 8/8); in-range chain still lands 36/36',()=>{
 // Baseline: one target stays in range — stages 1-4 land all 36 lines on it.
 const b=arena(150,1,1,1e15),bSeen=trace(b);for(let s=0;s<4;s++){b.special(1);ready(b)}assert.equal([...bSeen.values()].flat().length,36)
 // Walk-out repro: locked target leaves range after stage 1 while another
 // mob stands in range — stage 2 retargets and lands all 8 lines (was 0/8).
 const w=arena(150,1,2,1e15),wSeen=trace(w),other=w.enemies[1];w.special(1);ready(w);w.enemies[0].x=3500;w.special(1);ready(w);assert.equal(wSeen.get(other).length,8);assert.equal(w.chaosExecution.active.targetRef,other)
 // Death repro: locked target dies to stage 1 — stage 2 retargets (was 0/8).
 const d=arena(150,1,2,1),dSeen=trace(d),second=d.enemies[1];d.special(1);ready(d);assert.equal(d.s.total,1);d.special(1);ready(d);assert.equal(dSeen.get(second).length,8);assert.equal(d.s.total,2)
 // Genuinely no mob in range: the stage still whiffs (visual only).
 const e=arena(150,1,1,1e15),eSeen=trace(e);e.special(1);ready(e);e.enemies[0].x=3500;e.special(1);ready(e);assert.equal([...eSeen.values()].flat().length,6)
})
test('new skill panels use Roman names, all combo rows and real coefficients; legacy damage animation untouched',()=>{
 const g=arena();const html=skillsPanel(g,defaults);assert.match(html,/Very Fast VI/);assert.match(html,/ByeBye Void V/);assert.match(html,/Voidstep VII/);assert.equal(html.split('class="comboStep"').length-1,13); // Z 4 + V 4 + Voidstep chain 5 (v37.6; was 2)assert.match(html,/0\.8s/); // v52.03: the panel's Voidstep cooldown is the standard .8s (was .5s)for(const c of spell(g.s,1).comboSteps)assert.ok(html.includes(c.percent.toFixed(1)+'%</dd>'))
})
