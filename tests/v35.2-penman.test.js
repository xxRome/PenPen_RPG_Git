import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {createGear,template} from '../dist/js/progression/gear.js'
import {spell,unlock} from '../dist/js/progression/progression.js'
import {mobility} from '../dist/js/progression/classes.js'
import {DREAM,nameOf,tierOf,comboFactors} from '../dist/js/combat/penman-config.js'
import {stepRegeneration,newRegenClock} from '../dist/js/progression/regeneration.js'
import {skillsPanel} from '../dist/js/ui/panels.js'
import {defaults} from '../dist/js/ui/controls.js'
const dt=1/120,levels=[1,10,20,30,40,50,60,80,100,150,200]
const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<=tol*Math.max(1,Math.abs(b)),`${a} != ${b}`)
function setup(level=150,dir=1,hp=1e12){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(4)
 Object.assign(g.player,{x:1400,y:0,dir,immune:1e6,attack:0,grounded:true,vy:0})
 g.map={...g.map,platforms:[],solids:[],coins:[],stamps:[],chests:[]};g.patrol=()=>{for(const m of g.enemies){m.stun=Math.max(0,m.stun-dt);if(!m.stun)m.effect=null}};g.loot=()=>{}
 const m=g.enemies[0];g.enemies=Array.from({length:12},(_,i)=>({...m,id:100+i,x:1400+dir*(80+i*25)*(i%4===3?-1:1),y:0,base:0,w:74,hp,max:hp,speed:0,stun:0,bound:0,reserved:false,boss:false,left:36,right:g.zone.length-52,territory:null}))
 g.s.mp=g.maxMP;g.effects=[];g.skillCD[2]=9999;return g // v57.00: MT2 auto-casts while attacking — held on cooldown so Z/X/V/D tests measure their own skill; B-subject tests reset it locally
}
function advance(g,seconds,input={}){for(let i=0;i<Math.ceil(seconds/dt);i++)g.step(dt,input)}
const recover=g=>advance(g,g.player.attack+dt)
const cast=(g,slot)=>slot===6?g.attack():slot===7?g.mobility():g.special(slot)
test('Penman skill names, evolution levels, locked casts, native rank and SP remain distinct',()=>{
 for(const level of levels){const g=setup(level);const html=skillsPanel(g,defaults);for(const [key,[name,tiers]] of Object.entries(DREAM)){const slot=+key;assert.ok(html.includes(name));assert.equal(tierOf(level,slot),tiers.filter(x=>x<=level).length-1);assert.equal(slot===7?mobility(g.s).name:nameOf(level,slot),nameOf(level,slot));if(slot===7)assert.equal(mobility(g.s).ready,level>=10);else assert.equal(!!spell(g.s,slot).rank,level>=unlock(slot));if(level<tiers[0]){cast(g,slot);assert.equal(g.dream.effects.length,0)}}}
})
test('Z uses native sweeping projectiles, captured cast, native caps, averaged recovery and damage, final heal',()=>{
 // v38.18 (pack §3): delivery is per-step — projectile steps fire
 // cone-frozen dream shots at the full step amount; falls land the
 // full step amount on ground mobs (cap 6); the final step heals.
 for(const l of levels)for(const dir of [-1,1]){const g=setup(l,dir),h=spell(g.s,6),factors=comboFactors(l,6);g.s.hp=g.maxHP*.3;const before=g.s.hp;const hits=[];const strike=g.strike.bind(g);g.strike=(m,amount,...rest)=>{hits.push({m,amount,cast:rest.at(-1)});return strike(m,amount,...rest)}
 for(let i=0;i<factors.length;i++){g.attack();const f=g.dream.effects.at(-1);assert.equal(f.stage,i+1);near(g.player.attack,h.recovery*factors[i]);const st=i+1,order=g.damageCastSequence;
  if(st===1||st===2||st===4){const b=g.shots.at(-1);assert.equal(b.dream,'z');near(b.speed,st===2?650:810);assert.equal(b.noAim,true);assert.equal(b.turn,0);assert.equal(b.targetLimit,h.targets)}
  if(st===5)assert.ok(g.shots.at(-1).dream==='bolster');
  if(st===3||st===6||st===7)assert.equal(f.falls?.length,1);
  recover(g);advance(g,.9);const lines=hits.filter(x=>x.cast?.order===order);assert.ok(lines.length,`step ${st} landed hits`);
  for(const m of new Set(lines.map(x=>x.m))){const total=lines.filter(x=>x.m===m).reduce((a,b)=>a+b.amount,0);assert.ok(total>=h.power*factors[i]*.99,`step ${st} mob total ${total} >= step amount`)}}
 assert.ok(g.s.hp>before);advance(g,1.2);assert.equal(g.dream.comboStage(6),0)
 }
})
test('X and V execute complete separate chains with normalized budget, boss priority and stage-specific timing',()=>{
 for(const l of levels.filter(x=>x>=10))for(const slot of [0,1]){if(l<unlock(slot))continue;const g=setup(l);const h=spell(g.s,slot),factors=comboFactors(l,slot);g.enemies[2].boss=true;g.enemies[2].x=g.player.x+100;const hits=[];const strike=g.strike.bind(g);g.strike=(m,amount,...rest)=>{hits.push({m,amount,cast:rest.at(-1)});return strike(m,amount,...rest)};g.s.hp=g.maxHP*.3;
  if(slot===0){ // v38.18 (pack §4): the parade — roster grows 2/4/5/6/7/9, damage split across marchers; waves overlap the next cast
   const orders=[];for(let i=0;i<factors.length;i++){g.special(0);const f=g.dream.effects.at(-1);assert.equal(f.stage,i+1);assert.equal(f.marchers.length,[2,4,5,6,7,9][i]);orders.push(g.damageCastSequence);assert.equal(g.dream.comboStage(0),i+1);recover(g)}advance(g,4.5);
   for(let i=0;i<factors.length;i++){const own=hits.filter(x=>x.cast?.order===orders[i]);assert.ok(own.length>0,`step ${i+1} marchers hit`);for(const x of own)near(x.amount,h.power*factors[i]/[2,4,5,6,7,9][i])}continue}
  // v38.19 (pack §5): V fires step-count arcs of amt/step, all on the one eligible target.
  for(let i=0;i<factors.length;i++){g.special(slot);const f=g.dream.effects.at(-1);assert.equal(f.stage,i+1);assert.equal(f.tier,tierOf(l,slot));assert.deepEqual(f.group,[g.enemies[2]]);const order=g.damageCastSequence;recover(g);const own=hits.filter(x=>x.cast?.order===order&&x.m===g.enemies[2]);assert.equal(own.length,i+1,`step ${i+1} fires ${i+1} arcs`);near(own.reduce((a,b)=>a+b.amount,0),h.power*factors[i]);assert.equal(g.dream.comboStage(slot),i+1)}assert.ok(g.s.hp>g.maxHP*.3);assert.equal(g.dream.comboStage(0),0)}
})
test('Bed Drop and Goodnight ByeBye preserve bilateral targets, cooldowns, native weighted damage, boss sleep and empty-cast heal',()=>{
 for(const l of levels.filter(x=>x>=20))for(const slot of [2,5]){if(l<unlock(slot))continue;const g=setup(l);g.enemies[1].boss=true;const h=spell(g.s,slot);let f
  if(slot===2){g.skillCD[2]=0;assert.ok(g.dream.autoB(),'B auto-cast fired');f=g.dream.effects.at(-1)}else{g.special(slot);f=g.dream.effects.at(-1)}
  if(slot===2){ // v38.19 (pack §6) + v57.00: Bed Drop — falls = the standard line count, CD 8, only the final fall sleeps (2.1 s / 1.05 s boss)
   assert.equal(f.waves,[0,0,5,6,7,8,9][[10,20,50,80,100,150].filter(b=>l>=b).length]);assert.ok(f.falls.some(fl=>fl.x<g.player.x));assert.ok(f.falls.some(fl=>fl.x>g.player.x));near(g.skillCD[2],8);assert.ok(g.dream.backdrop,'backdrop captured at cast'); // v57.00: B cooldown is the MT2 standard 8s (was 4s)
   advance(g,f.finalAt+dt);const slept=g.enemies.filter(m=>m.effect==='sleep');assert.ok(slept.length>0,'the paid target set sleeps with the final fall');for(const m of slept)near(m.stun,2.1*(m.boss?.5:1),.2);continue}
  assert.ok(f.group.some(m=>m.x<g.player.x));assert.ok(f.group.some(m=>m.x>g.player.x));near(g.skillCD[slot],h.cooldown);near(f.lock,h.recovery); // v52.03: the D cast lock is the standard 1.50s cast clock (spell recovery) — the hard-set 1.62s is retiredassert.equal(f.realm,l<80?0:l<100?1:l<150?2:3); // v38.21 (pack §9): epic timeline — rain starts at 0.8 s, finale impact at 0.74*T, Sleep 2.4 s in the finale box only
  near(f.times[0],.8,.02);near(f.finalAt,.74*[4.2,4.8,5.4,6][f.realm],.02);advance(g,f.finalAt+dt);const finSlept=f.group.filter(m=>Math.abs(m.x-f.x)<=119&&m.y===0);assert.ok(finSlept.length>0);for(const m of finSlept){assert.equal(m.effect,'sleep');near(m.stun,2.4*(m.boss?.5:1),.2)}}
 const g=setup();g.enemies=[];g.s.hp=g.maxHP*.3;const start=g.s.hp;g.special(5);advance(g,4.6);assert.equal(g.s.hp,start+Math.ceil(g.maxHP*.24)) // v38.21: the +24% heal lands on the finale frame (0.74*T = 4.44 s at Lv150)
})
test('Rested cap, expiry, active-class gating and guard-before-shield mitigation',()=>{
 const g=setup();g.s.hp=g.maxHP;g.heal(g.maxHP);near(g.dream.rested,g.maxHP*.12);g.player.immune=0;g.threat=1;g.s.boosts[1]=10;const before=g.s.hp;const reduced=Math.max(1,Math.round(10*Math.max(.15,(1-g.stats.reduction)*(1-spell(g.s,4).value/100))));g.hurt(g.player.x-30,10);assert.equal(g.s.hp,before);near(g.dream.rested,g.maxHP*.12-reduced);assert.ok(g.player.immune>0);advance(g,8.1);assert.equal(g.dream.rested,0);g.heal(g.maxHP);g.select(0);assert.equal(g.dream.rested,0);g.heal(g.maxHP);assert.equal(g.dream.rested,0)
})
test('Sleepy keeps shared three-second ticks, MP and overheal; Sanctuary native ranks',()=>{
 for(const l of [20,40,50,150]){const g=setup(l);const h=spell(g.s,3);g.s.mp=0;g.s.hp=g.maxHP;g.s.boosts[0]=h.duration;g.regeneration=newRegenClock();stepRegeneration(g,2.9);assert.equal(g.dream.rested,0);assert.equal(g.s.mp,0);stepRegeneration(g,.1);assert.ok(g.s.mp>=g.maxMP*h.value/200*3-1e-6);assert.ok(g.dream.rested>0);assert.ok(g.dream.rested<=g.maxHP*.12);if(l>=30){g.s.mp=g.maxMP;g.special(4);near(g.s.boosts[1],spell(g.s,4).duration);near(g.skillCD[4],spell(g.s,4).cooldown)}}
})
test('Drowsiness stacks once per cast, sleeps at three, resists and expires',()=>{
 // v38.18: Z casts carry the stacks here (X lulls only on its final step, pack §4).
 const g=setup();g.enemies=g.enemies.slice(0,1);const m=g.enemies[0];for(let i=0;i<3;i++){if(i===2)m.x=g.player.x+306;g.attack();recover(g);advance(g,.3);if(i<2)assert.equal(g.dream.getDrowsy(m),i+1)}assert.equal(m.effect,'sleep'); // step 3 is the sofa fall, fixed at +306 (pack §3) — the mob steps into itassert.equal(g.dream.getDrowsy(m),0);advance(g,1);g.attack();recover(g);assert.equal(g.dream.getDrowsy(m),0);advance(g,3);g.attack();recover(g);advance(g,.3);assert.equal(g.dream.getDrowsy(m),1);advance(g,5.1);assert.equal(g.dream.getDrowsy(m),0)
})
test('Dream Warp uses current map width, actual platforms, solids, MP, cooldown and airborne momentum',()=>{
 // v38.18 (pack §10): the warp lands at droop end (+0.25 s) — advance past the droop before asserting arrival; cooldown starts at arrival.
 for(const l of [10,60,100,150]){const g=setup(l);const d=mobility(g.s).distance;g.player.x=g.zone.length-100;const mp=g.s.mp;assert.ok(g.mobility({right:true}));assert.equal(g.player.x,g.zone.length-100,'still drooping at the origin');advance(g,.3);assert.equal(g.player.x,g.zone.length-52);near(g.s.mp,mp-8);near(g.s.motionCD,.75,.06);assert.ok(!g.mobility());g.s.motionCD=0;g.player.x=1400; g.map.platforms=[{x:1200,w:400,y:-150}];assert.ok(g.mobility({up:true}));advance(g,.3);assert.equal(g.player.y,-150);assert.equal(g.player.jumps,2);g.s.motionCD=0;assert.ok(g.mobility({down:true}));advance(g,.3);assert.equal(g.player.y,0);g.s.motionCD=0;g.player.y=-120;g.player.vy=-60;g.player.grounded=false;assert.ok(g.mobility({left:true}));advance(g,.3);assert.equal(g.player.x,1400-d);assert.ok(g.player.vy>-60,'gravity kept applying through the droop');g.s.motionCD=0;g.map.solids=[{x:g.player.x+10,y:-200,w:30,h:200}];assert.ok(!g.mobility({right:true}));} // v52.03: warp cooldown is the standard 0.8s, set when the warp lands at +0.25s — 0.75 remains at this +0.3s read (was 1s / 0.95)
})
test('Pending damage, status and projectiles cleared on swap/map load, without touching unrelated events or save schema',()=>{
 const g=setup();g.special(5);g.events.push({kind:'unrelated',at:g.time+10,fn:()=>{}});g.heal(g.maxHP);g.select(0);assert.equal(g.dream.effects.length,0);assert.equal(g.dream.rested,0);assert.equal(g.events.length,1);assert.equal(g.events[0].kind,'unrelated');g.select(4);g.player.attack=0;g.attack();assert.ok(g.shots.some(b=>b.dream));g.load();assert.equal(g.dream.effects.length,0);assert.equal(g.shots.length,0);assert.equal(g.events.length,0);assert.ok(!('dream' in g.s)&&!('rested' in g.s));
})
test('Penman damage lines finish on lethal targets without additional rewards or status, no damage transfers to a different target',()=>{
 for(const slot of [0,1,2,5]){const g=setup(150,1,1);if(slot===2){g.skillCD[2]=0;assert.ok(g.dream.autoB(),'B auto-cast fired')}else g.special(slot);const f=g.dream.effects.at(-1),seen=new Set();
  if(slot===0){advance(g,4.5);assert.equal(g.s.total,f.hitSet.size,'X kills exactly the mobs its marchers touched');assert.ok(g.enemies.filter(m=>m.hp===0).every(m=>m.effect!=='sleep'));continue}
  for(let i=0;i<Math.ceil((f.finalAt+.15)/dt);i++){g.step(dt,{});for(const d of g.effects)if(d.kind==='damage')seen.add(d)}
  if(slot===1){assert.equal(g.s.total,1,'V step 1: one arc, one kill');assert.equal(seen.size,1);assert.ok(f.group.every(m=>m.hp===0&&m.effect!=='sleep'));continue}
  if(slot===2){assert.equal(g.s.total,f.hitSet.size,'B kills exactly the mobs its falls touched');assert.ok(seen.size>=1);assert.ok(g.enemies.filter(m=>m.hp===0).every(m=>m.effect!=='sleep'));continue}
  if(slot===5){assert.equal(g.s.total,f.hitSet.size,'D kills exactly the mobs its falls touched');assert.ok(seen.size>=1);assert.ok(g.enemies.filter(m=>m.hp===0).every(m=>m.effect!=='sleep'));continue}
  assert.equal(g.s.total,f.group.length);assert.equal(seen.size,f.group.length*f.lines);assert.ok(f.group.every(m=>m.hp===0&&m.effect!=='sleep'));}
})
test('Held X/V, low MP, CDR and death use native control/lock paths',()=>{
 const g=setup();g.s.mp=0;g.skillCD[2]=0;assert.ok(!g.dream.autoB(),'v57.00: the auto-cast holds ready at 0 MP — nothing fires');assert.equal(g.dream.effects.length,0);g.skillCD[2]=9999;g.s.mp=g.maxMP;g.step(dt,{acousticMT1:true}); // B held again for the held-skill checks belowassert.equal(g.dream.effects.at(-1).slot,0);advance(g,1.5,{acousticMT1:true});assert.ok(g.damageCastSequence>1);g.player.attack=0;g.skillCD[1]=0;g.s.mp=g.maxMP;g.step(dt,{acousticST:true});assert.equal(g.dream.effects.at(-1).slot,1);g.player.attack=0;g.cooldowns.fill(0);g.skillCD.fill(0);g.s.mp=g.maxMP;const base=spell(g.s,5).cooldown,gear=createGear(g.s,template(4,null,150));gear.potential=3;gear.lines=['cdr','cdr','cdr'];g.s.profiles[4].kit[4]=gear.id;g.recalculate();assert.ok(spell(g.s,5).cooldown<base);near(spell(g.s,2).cooldown,6.08); // CDR applies to fixed cooldowns (fixedCooldown in progression.js): v57.00's fixed 8s cut by this gear's 24% CDR: 8 x 0.76 = 6.08 (was 3.04 on the old 4s)g.special(5);near(g.skillCD[5],spell(g.s,5).cooldown);assert.ok(g.events.some(e=>e.kind==='penman'));g.player.immune=0;g.s.hp=1;g.threat=1e6;g.hurt(g.player.x-20,999);assert.equal(g.status,'down');assert.equal(g.dream.effects.length,0);assert.ok(!g.events.some(e=>e.kind==='penman'))
})
