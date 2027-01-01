import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,createReadStream} from 'node:fs'
import {createHash} from 'node:crypto'
import {Adventure} from '../dist/js/core/game.js'
import {spell,nativeSpell,values,unlock,attackSpeed,recoveryInterval} from '../dist/js/progression/progression.js'
import {mobility} from '../dist/js/progression/classes.js'
import {createGear,template} from '../dist/js/progression/gear.js'
import {slideProgress, tierOf, Z_STEPS, Z_CADENCE} from '../dist/js/combat/pengy-config.js'
const ref=JSON.parse(readFileSync(new URL('../docs/pengy-reference/native-baseline-v35.1.json',import.meta.url)))
const dt=1/120,close=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<=e*Math.max(1,Math.abs(b)),`${a} != ${b}`)
const advance=(g,seconds,input={})=>{for(let i=0;i<Math.ceil(seconds/dt);i++)g.step(dt,input)}
const finish=g=>advance(g,g.player.attack+.025)
function arena(level=150,dir=1){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(7);g.s.mp=g.maxMP;
 Object.assign(g.player,{x:1400,y:0,dir,grounded:true,immune:10000,vy:0,attack:0});g.map={...g.map,platforms:[],solids:[],coins:[],chests:[],stamps:[]};g.patrol=()=>{};g.loot=()=>{};g.effects=[];
 const src=g.enemies[0];const add=(x=100,boss=false,y=0)=>({...src,id:100+Math.abs(x),x:1400+dir*x,y,base:y,w:boss?92:53,boss,hp:1e14,max:1e14,stun:0,bound:0,reserved:false,speed:0});g.enemies=[add()];return {g,add};
}
const trace=g=>{let out=[];const native=g.strike.bind(g);g.strike=(m,amount,...args)=>{out.push({m,amount,t:g.time});native(m,amount,...args)};return out}
const cast=(g,slot)=>{g.s.mp=g.maxMP;const ok=g.pengy.cast(slot);assert.equal(ok,true,`Lv${g.s.level} slot${slot}`);return g.pengy.effects.at(-1)}
const fill=g=>{for(let i=0;i<4;i++){cast(g,6);finish(g)}};
test('all 200 reference levels retain native budgets with approved power factors',()=>{
 const {g}=arena();const factors=[1.9,2.4,1,1,1,1,1.65],timing=[1,1,1,1,1,1,1]; // v57.00: slot 2's power factor is 1 (was 1.6 — it compensated her pre-standard B base; the universal MT2 base retires it) // v52.03: recovery cadences are 1 — recovery IS the standard cast clock (baseRecovery x 1); the old cadence factors (1.9/3.6/2.8/1.6/1.6/3.5/1.65) are retired. Power factors unchanged. // v56.41: slot 5's power factor is 1 (was 1.75 — it normalised her pre-standard low D base; retired with the universal ulti standard)
 for(let level=1;level<=200;level++){
  const s={...g.s,level,boosts:[0,0]};for(const [slotString,refBase] of Object.entries(ref[level].skills)){
   const slot=+slotString;if(slot===7)continue;const h=spell(s,slot);const base={power:nativeSpell(s,slot).power};
   /* Pack §15: Z stage-0 power = basic x step dmg% / row lines; recovery = base x Z_CADENCE[0] (x0.4 gate, §17). */
   const rowLines=[1,1,1,2,2,2,3][tierOf(level)-1];
   close(h.power,base.power*(slot===6?(Z_STEPS[0].dmg/100)*rowLines/Z_STEPS[0].lines:factors[slot]));close(h.recovery,h.baseRecovery*(slot===6?Z_CADENCE[0]:timing[slot]));
   if(slot===6){const n=tierOf(level)+1;assert.equal(h.combo.steps,n);for(let i=0;i<n;i++){close(h.comboSteps[i].power,base.power*(Z_STEPS[i].dmg/100)*(i===n-1?1.25:1));close(h.comboSteps[i].recovery,h.baseRecovery*Z_CADENCE[i]*(i===n-1?1.25:1))}} // v52.03: the final Z step takes the standard x1.25 time // v52.07: Z_STEPS dmg is a flat 100 and the final step also takes the framework's x1.25 POWER finisher (pengy-config), so its power is budget x 1.25
  }
 }
})
test('unlock, both directions, actual hit schedules, target caps and no old skill effects',()=>{
 for(const level of [1,9,10,19,20,29,30,39,40,59,60,99,100,149,150,200])for(const dir of [-1,1])for(const slot of [6,0,1,2,3,4,5,7]){
  const {g,add}=arena(level,dir);g.enemies=Array.from({length:30},(_,i)=>add(70+i*2,i===29));const calls=trace(g);const h=slot===7?mobility(g.s):spell(g.s,slot),mp=g.s.mp;
  const ok=g.pengy.cast(slot);assert.equal(ok,level>=unlock(slot));if(!ok)continue;
  assert.equal(g.s.mp,mp-(slot===7?8:h.mp));const f=g.pengy.effects[0];assert.ok(f);assert.equal(g.visuals.length,0);assert.equal(g.player.shield,0);
  if([6,0,1,2,5].includes(slot)){const bDelay=.34+(Math.max(3,tierOf(level))-1)*.34+.42;advance(g,(slot===0?.5:slot===2?bDelay:slot===1?46/120:slot===5?2.15:h.delay)-.02);assert.equal(calls.length,0);advance(g,2);const expT=slot===6?Z_STEPS[0].cap:h.targets,expL=slot===6?Z_STEPS[0].lines:h.lines;assert.equal(new Set(calls.map(x=>x.m)).size,expT>30?30:expT);assert.equal(calls.length,Math.min(expT,30)*expL);for(const m of new Set(calls.map(x=>x.m))){const a=calls.filter(x=>x.m===m);const k=f.targets.indexOf(m),delay=slot===0?.5:slot===2?bDelay:slot===1?46/120:slot===5?2.15:h.delay;for(let j=0;j<a.length;j++){close(a[j].amount,h.power*h.weights[j]/h.weightSum*(m.boss&&slot===1?1.3:1));assert.ok(Math.abs(a[j].t-delay)<=dt+1e-7,'v50.37: lines land together at the first line time (was delay + j x tick)')}}} // v52.03: V and D first lines land on the kit's own timelines (46/120s and .65s — projectile/rain travel), not the standard spell delays (.25/.50); X (.5s) and B (bDelay) are unchanged // v52.04: D's first line lands at busy - .85 = 2.15s again (the band restored her authored 3.0s busy; the .65s reading belonged to the retired 1.5s clock)
  else{finish(g);assert.equal(calls.length,0)}
 }
})
test('Chantilly Glide uses full tier distance, trapezoid cadence, exact MP and cooldown, left/right and airborne',()=>{
 const distances=[520,620,620,720,830,940],levels=[10,20,30,60,100,150]; /* pack §14 C remap (tiers II,III,III,IV,VI,VII) */for(let j=0;j<levels.length;j++)for(const dir of [-1,1]){
  const {g}=arena(levels[j],dir);g.player.x=g.zone.length/2;const x=g.player.x;g.player.y=-250;g.player.grounded=false;g.player.vy=-150;const mp=g.s.mp,seen=trace(g),m=mobility(g.s);assert.equal(m.distance,distances[j]);assert.ok(g.mobility({[dir===1?'right':'left']:true}));assert.equal(g.s.mp,mp-8);assert.equal(g.s.motionCD,.8);const f=g.pengy.effects[0]; // v52.03: C cooldown is the standard 0.8s (was 1)advance(g,m.baseInterval/2);close((g.player.x-x)*dir,distances[j]*slideProgress(g.time/m.baseInterval),1e-3);assert.equal(g.player.motion?.pengy,true);advance(g,1);close(g.player.x,x+dir*distances[j]);assert.ok(!g.player.motion);assert.equal(g.player.shield,0);assert.equal(seen.length,0);assert.ok(g.player.y<=0);
 }
})
test('slide clamps map bounds, sweeps solid obstacles, and falls from ledges with native gravity',()=>{
 const {g}=arena();g.player.x=100;assert.ok(g.mobility({left:true}));advance(g,1);close(g.player.x,36);advance(g,1);
 g.player.x=1400;g.map.solids=[{x:1550,y:-90,w:20,h:90}];assert.ok(g.mobility({right:true}));advance(g,1);assert.ok(g.player.x<=1550&&g.player.x>1549);advance(g,1);
 g.player.x=1400;g.player.y=-240;g.player.vy=0;g.player.grounded=true;g.map.solids=[];g.map.platforms=[{x:1300,y:-240,w:200}];assert.ok(g.mobility({right:true}));advance(g,.36);assert.equal(g.player.grounded,false);assert.ok(g.player.y>-240);finish(g);assert.ok(g.player.y<=0);
})
test('held X/V repeat, lock prevents one-shot queue, native SP and fixed tempo and low MP',()=>{
 const {g}=arena();g.special(0);const old=g.pengy.effects[0];g.special(2);assert.equal(g.player.pendingSkill,null);advance(g,3,{acousticMT1:true});assert.ok(g.pengy.effects.some(f=>f!==old&&f.i===1));
 finish(g);advance(g,4,{acousticST:true});assert.ok(g.pengy.effects.some(f=>f.i===2));finish(g);g.s.mp=0;assert.equal(g.pengy.cast(1),false);assert.equal(g.mobility(),false);
 const h=spell(g.s,1);g.train(1,100);assert.ok(spell(g.s,1).power>h.power);const gear=createGear(g.s,template(4,null,150));gear.potential=3;gear.lines=['speed','speed','speed'];g.s.profiles[7].kit[4]=gear.id;assert.ok(spell(g.s,1).recovery===h.recovery);
})
test('class/map/death/save reset removes marks, buffs and pending hits; existing state preserved',()=>{
 const {g}=arena();fill(g);cast(g,3);finish(g);const hp=g.s.hp,xp=g.s.xp,gear=JSON.stringify(g.s.gear);cast(g,1);g.select(4);assert.equal(g.pengy.counts.events,0);assert.equal(g.pengy.effects.length,0);assert.ok(g.events.every(e=>e.kind!=='pengy'));assert.ok(g.s.boosts.every(x=>x===0));assert.equal(g.s.hp,hp);assert.equal(g.s.xp,xp);assert.equal(JSON.stringify(g.s.gear),gear);
 g.select(7);g.player.attack=0;fill(g);const saved=structuredClone(g.s);const loaded=new Adventure(saved,()=>{},()=>.99);assert.equal(loaded.pengy.counts.events,0);assert.equal(loaded.pengy.effects.length,0);assert.equal(loaded.s.level,g.s.level);assert.deepEqual(loaded.s.sharedBuild,g.s.sharedBuild);
 g.load();assert.equal(g.pengy.counts.events,0);assert.equal(g.events.length,0);
 const dying=arena().g;fill(dying);cast(dying,1);dying.player.immune=0;dying.s.hp=1;dying.hurt(dying.player.x+100,1e9);assert.equal(dying.status,'down');assert.equal(dying.pengy.counts.events,0);assert.equal(dying.pengy.effects.length,0);assert.ok(dying.events.every(e=>e.kind!=='pengy'));
})
test('exact original Pengy body and ultimate image SHA-256 hashes',()=>{
 const hash=p=>createHash('sha256').update(readFileSync(new URL(p,import.meta.url))).digest('hex');assert.equal(hash('../dist/assets/characters/bodies/p7.webp'),'d41f4e9970787b3ab638dec4c89bfbf3fc66eb07f4f95845dd00f79f12f62cf1');assert.equal(hash('../dist/assets/skills/pengy/materials/penthouse-ultimate.webp'),'8020ff0d3790f7405e68f170dc64932d50ed3e3e02d7f84f80204520b578858c');
})
test('Roman suffix, table rows, locks, cooldowns and target range',()=>{
 const rows=[[1,1,212,2,3,335,4,1,410,5,5,450,6,8,970],[1,1,212,2,3,335,4,1,410,5,5,450,6,8,970],[1,1,224,2,4,383,4,1,410,5,5,450,6,8,970],[2,2,272,4,6,575,6,1,602,6,7,520,6,8,970],[2,2,272,4,6,575,6,1,602,7,9,590,8,12,970],[2,2,284,6,8,623,9,1,650,8,11,660,10,16,1018],[3,3,296,8,10,671,12,1,698,9,13,730,12,20,1066]] // v56.41: the last triple of each row is D [lines, targets, range] — the universal ulti standard ladder. v57.00: the fourth triple is B — now the MT2 standard ladder (5/5/450, 5/5/450, 5/5/450, 6/7/520, 7/9/590, 8/11/660, 9/13/730)
 const REC={0:Array(7).fill(.6/1.9),1:Array(7).fill(.8/3.6),2:Array(7).fill(1/2.8),3:Array(7).fill(.25),4:Array(7).fill(.25),5:Array(7).fill(3/3.5),6:Array(7).fill(.45/.66),7:[.56,.56,.59,.62,.62,.65,.68]} // v52.03: kit effect durations are now exactly the flat standard cast clocks (Z .45 / X .60 / V .80 / B 1.00 / A,S .40 / D 1.50) at every tier, so REC (= dur / the slot's life factor) is the standard clock divided by that factor; slot 7's slide-duration ladder is unchanged (only C's cooldown was standardized) // v52.04: D's clock is the ulti-band 3.0 (her authored busy)
 for(const l of [1,9,10,19,20,29,30,39,40,50,59,60,80,99,100,149,150]){
  const t=tierOf(l)-1
  for(const slot of [6,0,1,2,5,3,4,7]){
   const {g,add}=arena(l),h=slot===7?mobility(g.s):spell(g.s,slot)
   if(l<unlock(slot)){assert.doesNotMatch(h.name,/ [IV]+$/);continue}
   assert.ok(h.name.endsWith(' '+['I','II','III','IV','V','VI','VII'][t]))
   if(h.lines){const n=[6,0,1,2,5].indexOf(slot)*3;assert.deepEqual([h.lines,h.targets,h.range],rows[t].slice(n,n+3));g.enemies=[add(h.range+27)]}
   const f=cast(g,slot);assert.equal(f.targets.length,0)
   close(f.dur,REC[slot][t]*[1.9,3.6,2.8,1.6,1.6,3.5,.66,1][slot])
   if(slot<6){close(g.skillCD[slot],[0,0,8,30,30,40][slot]);assert.equal(h.mp,[7,9,14,15,18,32][slot])} // v57.00: B's cooldown is the MT2 standard 8s (was 4s); A/S stay 30s
   if(slot===3||slot===4)close(g.s.boosts[slot-3],l<50?12:l<80?14:16)
  }
 }
})
test('combo wrap, final Sugarcoat, hold and 1200ms grace after recovery',()=>{
 for(const l of [1,9,10,19,20,150]){
 const {g}=arena(l),n=tierOf(l)+1
 for(let j=0;j<n;j++){assert.equal(cast(g,6).step,j);finish(g);assert.equal(g.pengy.marked(g.enemies[0]),j===n-1)}
 assert.equal(g.pengy.combo,0);const f=cast(g,6);advance(g,f.dur+1.185);assert.equal(g.pengy.combo,1);advance(g,.02);assert.equal(g.pengy.combo,0)
 advance(g,.5,{attack:true});assert.equal(g.pengy.effects.at(-1).step,1)
 }
})
test('mark duration and first-contact consumption, buff factors and expiry',()=>{
 for(const royal of [false,true])for(const spender of [1,5])for(const builder of [0,2]){
 const {g}=arena(),m=g.enemies[0]
 if(royal){cast(g,4);finish(g)}
 cast(g,3);finish(g);cast(g,builder)
 advance(g,builder===0?.5:2.8);close(g.pengy.remaining(m),royal?9:6,.002);if(builder===2)advance(g,.75);finish(g)
 const log=trace(g),h=spell(g.s,spender)
 cast(g,spender);advance(g,(spender===1?46/120:2.15)-.02);assert.ok(g.pengy.marked(m));advance(g,.04);assert.ok(!g.pengy.marked(m)) // v52.03: the mark is consumed at the spender's first line, which lands on the kit timeline (V 46/120s, D .65s), not at the standard spell delay // v52.04: D's first line is at busy - .85 = 2.15s under the ulti band
 close(log[0].amount,h.percent*1.525*(royal?1.18:1.1)) // Rebalanced 35pct: Sugar Good snapshot is +52.5% (was +15%)
 advance(g,17);cast(g,6);advance(g,.3);close(log.at(-1).amount,spell(g.s,6).percent)
 }
})
test('boss priority, no-target landings, pooled caps and adaptive cleanup',()=>{
 const {g,add}=arena();g.enemies.push(add(450,true));assert.equal(cast(g,1).targets[0],g.enemies[1]);advance(g,5)
 g.enemies=[];for(const s of [1,5]){cast(g,s);advance(g,2.3);assert.ok(g.pengy.counts.decals);advance(g,4)}
 g.enemies=Array.from({length:25},(_,i)=>add(50+i*10));cast(g,2)
 let peak=0
 for(let i=0;i<620;i++){g.step(dt,{acousticMT1:true});const c=g.pengy.counts;peak=Math.max(peak,c.decals);assert.ok(c.particles<=520&&c.decals<=24)}
 assert.equal(peak,24);advance(g,10)
 for(let i=0;i<40;i++)g.pengy.frame(40)
 assert.deepEqual(g.pengy.counts,{quality:.35,particles:0,decals:0,events:0,fx:0})
 for(let i=0;i<100;i++)g.pengy.frame(8)
 close(g.pengy.counts.quality,1)
})
test('jump and double jump compose with glide, level change clears transient state',()=>{
 const {g}=arena();g.jump();advance(g,.1);g.jump();assert.equal(g.pengy.counts.particles,0);cast(g,7);advance(g,.15);assert.ok(g.pengy.counts.particles);g.s.level++;advance(g,.01);assert.equal(g.pengy.counts.particles,0);assert.equal(g.player.motion,null)
 const h=arena().g;h.jump();cast(h,7);advance(h,.12);h.jump();assert.equal(h.player.jumps,0)
})
