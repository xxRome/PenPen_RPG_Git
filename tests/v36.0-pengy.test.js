import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,createReadStream} from 'node:fs'
import {createHash} from 'node:crypto'
import {Adventure} from '../dist/js/core/game.js'
import {spell,values,unlock,attackSpeed,recoveryInterval} from '../dist/js/progression/progression.js'
import {mobility} from '../dist/js/progression/classes.js'
import {createGear,template} from '../dist/js/progression/gear.js'
import {slideProgress} from '../dist/js/combat/pengy-config.js'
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
const fill=g=>{for(let i=0;i<4;i++){cast(g,6);finish(g)}assert.equal(g.pengy.recipe,5)};
test('all 200 reference levels retain native budgets and line weights with exact v9 power and cadence factors',()=>{
 const {g}=arena();const factors=[1.9,2.4,1.6,1,1,1.75,1.65],timing=[1.9,3.6,2.8,1.6,1.6,3.5,1.65];
 for(let level=1;level<=200;level++){
  const s={...g.s,level,boosts:[0,0]};for(const [slotString,base] of Object.entries(ref[level].skills)){
   const slot=+slotString;if(slot===7)continue;const h=spell(s,slot);
   close(h.power,base.power*factors[slot]);close(h.recovery,base.recovery*timing[slot]);close(h.cooldown,base.cooldown*(slot===6?1.65:1));assert.equal(h.lines,base.lines);assert.equal(h.targets,base.targets);assert.equal(h.range,base.range);assert.equal(h.mp,base.mp);if(base.weights)assert.deepEqual(h.weights,base.weights);
   if(slot===6){const n=level<10?2:level<20?3:4;assert.equal(h.combo.steps,n);for(let i=0;i<n;i++){close(h.comboSteps[i].power,base.power*[1.65,1.75,1.95,2.1][i]);close(h.comboSteps[i].recovery,base.recovery*[1.65,1.75,1.95,2.1][i])}}
  }
 }
})
test('unlock, both directions, actual hit schedules, target caps and no old skill effects',()=>{
 for(const level of [1,9,10,19,20,29,30,59,60,80,100,150,200])for(const dir of [-1,1])for(const slot of [6,0,1,2,3,4,5,7]){
  const {g,add}=arena(level,dir);g.enemies=Array.from({length:30},(_,i)=>add(70+i*2,i===29));const calls=trace(g);const h=slot===7?mobility(g.s):spell(g.s,slot),mp=g.s.mp;
  const ok=g.pengy.cast(slot);assert.equal(ok,level>=unlock(slot));if(!ok)continue;
  assert.equal(g.s.mp,mp-(slot===7?8:h.mp));const f=g.pengy.effects[0];assert.ok(f);assert.equal(g.visuals.length,0);assert.equal(g.player.shield,0);
  if([6,0,1,2,5].includes(slot)){advance(g,h.delay-.02);assert.equal(calls.length,0);finish(g);assert.equal(new Set(calls.map(x=>x.m)).size,h.targets>30?30:h.targets);assert.equal(calls.length,Math.min(h.targets,30)*h.lines);for(const m of new Set(calls.map(x=>x.m))){const a=calls.filter(x=>x.m===m);for(let j=0;j<a.length;j++){close(a[j].amount,h.power*h.weights[j]/h.weightSum*(m.boss&&slot===1?1.3:1));assert.ok(Math.abs(a[j].t-(h.delay+j*h.tick))<=dt+1e-7)}}}
  else{finish(g);assert.equal(calls.length,0)}
 }
})
test('Z combo stage count, final stage extra stack, Sugarcoat and combo expiry',()=>{
 for(const level of [1,10,20,150]){const {g}=arena(level);const count=g.pengy.comboCount;
  for(let j=0;j<count;j++){const f=cast(g,6);assert.equal(f.step,j);finish(g);assert.equal(g.pengy.recipe,Math.min(5,j+1+(j===count-1?1:0)));assert.equal(g.pengy.marked(g.enemies[0]),j===count-1);assert.equal(g.pengy.combo,(j+1)%count)}
  cast(g,6);finish(g);advance(g,1);assert.equal(g.pengy.combo,0);assert.equal(cast(g,6).step,0);
 }
})
test('builders add once per cast, Sugarcraft adds one, Royal Icing extends recipe and new marks only',()=>{
 const {g,add}=arena();g.enemies=[add(90),add(120),add(160)];cast(g,3);finish(g);const atk=g.multiplier;cast(g,0);finish(g);assert.equal(g.pengy.recipe,2);assert.equal(g.multiplier,atk);assert.ok(g.enemies.every(g.pengy.marked));
 cast(g,4);finish(g);advance(g,5.5);assert.equal(g.pengy.recipe,2);assert.ok(g.enemies.every(m=>!g.pengy.marked(m)));cast(g,2);finish(g);assert.equal(g.pengy.recipe,4);assert.ok(g.enemies.every(g.pengy.marked));advance(g,8);assert.ok(g.enemies.every(g.pengy.marked));advance(g,7.5);assert.equal(g.pengy.recipe,0);
})
test('boss first, five recipes spent at cast, marked-at-cast multiplier, exact native weights and no target transfer',()=>{
 const {g,add}=arena();const a=add(90),b=add(125,true);g.enemies=[a,b];fill(g);cast(g,0);finish(g);assert.ok(g.pengy.marked(b));const seen=trace(g),h=spell(g.s,1);const f=cast(g,1);assert.equal(f.spend,5);assert.equal(g.pengy.recipe,0);assert.deepEqual(f.targets,[b]);advance(g,h.delay-.03);assert.equal(seen.length,0);finish(g);assert.equal(seen.length,h.lines);assert.ok(seen.every(x=>x.m===b));assert.equal(g.pengy.marked(b),false);assert.equal(g.pengy.marked(a),true);close(seen.reduce((s,x)=>s+x.amount,0),h.power*1.3*1.15*1.1);
})
test('empty or removed targets never generate stacks or redirect spenders; dead targets finish native overkill lines',()=>{
 const {g,add}=arena();fill(g);g.enemies=[];cast(g,1);finish(g);assert.equal(g.pengy.recipe,5);const a=add(100);g.enemies=[a];const seen=trace(g);cast(g,1);g.enemies=[add(110)];finish(g);assert.equal(g.pengy.recipe,0);assert.equal(seen.length,0);
 g.enemies=[a];a.hp=1;cast(g,0);finish(g);assert.equal(seen.length,spell(g.s,0).lines);assert.equal(g.pengy.recipe,1);assert.equal(g.s.total,1);
})
test('Ultimate spends recipes and uses independent marked snapshot, even after mark expiry',()=>{
 const {g,add}=arena();const marked=add(100),unmarked=add(-100);g.enemies=[marked];fill(g);cast(g,0);finish(g);advance(g,3.5);g.enemies.push(unmarked);const seen=trace(g),h=spell(g.s,5);cast(g,5);finish(g);close(seen.filter(x=>x.m===marked).reduce((s,x)=>s+x.amount,0),h.power*1.15*1.10);close(seen.filter(x=>x.m===unmarked).reduce((s,x)=>s+x.amount,0),h.power*1.15);assert.equal(g.pengy.recipe,0);assert.ok(!g.pengy.marked(marked));
})
test('Frosting Slide uses full tier distance, trapezoid cadence, exact MP and cooldown, left/right and airborne',()=>{
 const distances=[520,620,720,830,940,1060],levels=[10,20,30,60,100,150];for(let j=0;j<levels.length;j++)for(const dir of [-1,1]){
  const {g}=arena(levels[j],dir);g.player.x=g.zone.length/2;const x=g.player.x;g.player.y=-250;g.player.grounded=false;g.player.vy=-150;const mp=g.s.mp,seen=trace(g),m=mobility(g.s);assert.equal(m.distance,distances[j]);assert.ok(g.mobility({[dir===1?'right':'left']:true}));assert.equal(g.s.mp,mp-8);assert.equal(g.s.motionCD,1);const f=g.pengy.effects[0];advance(g,m.baseInterval/2);close((g.player.x-x)*dir,distances[j]*slideProgress(g.time/m.baseInterval),1e-3);assert.equal(g.player.motion?.pengy,true);finish(g);close(g.player.x,x+dir*distances[j]);assert.ok(f.finished&&f.wake.length<=48);assert.equal(g.player.shield,0);assert.equal(seen.length,0);assert.ok(g.player.y<=0);
 }
})
test('slide clamps map bounds, sweeps solid obstacles, and falls from ledges with native gravity',()=>{
 const {g}=arena();g.player.x=100;assert.ok(g.mobility({left:true}));finish(g);close(g.player.x,36);advance(g,1);
 g.player.x=1400;g.map.solids=[{x:1550,y:-90,w:20,h:90}];assert.ok(g.mobility({right:true}));finish(g);assert.ok(g.player.x<=1550&&g.player.x>1549);advance(g,1);
 g.player.x=1400;g.player.y=-240;g.player.vy=0;g.player.grounded=true;g.map.solids=[];g.map.platforms=[{x:1300,y:-240,w:200}];assert.ok(g.mobility({right:true}));advance(g,.36);assert.equal(g.player.grounded,false);assert.ok(g.player.y>-240);finish(g);assert.ok(g.player.y<=0);
})
test('held X/V repeat, lock prevents one-shot queue, native SP/gear speed scaling and low MP',()=>{
 const {g}=arena();g.special(0);const old=g.pengy.effects[0];g.special(2);assert.equal(g.player.pendingSkill,null);advance(g,3,{acousticMT1:true});assert.ok(g.pengy.effects.some(f=>f!==old&&f.i===1));
 finish(g);advance(g,4,{acousticST:true});assert.ok(g.pengy.effects.some(f=>f.i===2));finish(g);g.s.mp=0;assert.equal(g.pengy.cast(1),false);assert.equal(g.mobility(),false);
 const h=spell(g.s,1);g.train(1,100);assert.ok(spell(g.s,1).power>h.power);const gear=createGear(g.s,template(4,null,150));gear.potential=3;gear.lines=['speed','speed','speed'];g.s.profiles[7].kit[4]=gear.id;assert.ok(spell(g.s,1).recovery<h.recovery);
})
test('class/map/death/save reset removes recipes, marks, buffs and pending hits; existing state preserved',()=>{
 const {g}=arena();fill(g);cast(g,3);finish(g);const hp=g.s.hp,xp=g.s.xp,gear=JSON.stringify(g.s.gear);cast(g,1);g.select(4);assert.equal(g.pengy.recipe,0);assert.equal(g.pengy.effects.length,0);assert.ok(g.events.every(e=>e.kind!=='pengy'));assert.ok(g.s.boosts.every(x=>x===0));assert.equal(g.s.hp,hp);assert.equal(g.s.xp,xp);assert.equal(JSON.stringify(g.s.gear),gear);
 g.select(7);g.player.attack=0;fill(g);const saved=structuredClone(g.s);const loaded=new Adventure(saved,()=>{},()=>.99);assert.equal(loaded.pengy.recipe,0);assert.equal(loaded.pengy.effects.length,0);assert.equal(loaded.s.level,g.s.level);assert.deepEqual(loaded.s.sharedBuild,g.s.sharedBuild);
 g.load();assert.equal(g.pengy.recipe,0);assert.equal(g.events.length,0);
 const dying=arena().g;fill(dying);cast(dying,1);dying.player.immune=0;dying.s.hp=1;dying.hurt(dying.player.x+100,1e9);assert.equal(dying.status,'down');assert.equal(dying.pengy.recipe,0);assert.equal(dying.pengy.effects.length,0);assert.ok(dying.events.every(e=>e.kind!=='pengy'));
})
test('exact original Pengy body and ultimate image SHA-256 hashes',()=>{
 const hash=p=>createHash('sha256').update(readFileSync(new URL(p,import.meta.url))).digest('hex');assert.equal(hash('../dist/assets/characters/bodies/p7.webp'),'d41f4e9970787b3ab638dec4c89bfbf3fc66eb07f4f95845dd00f79f12f62cf1');assert.equal(hash('../dist/assets/skills/pengy/materials/penthouse-ultimate.webp'),'8020ff0d3790f7405e68f170dc64932d50ed3e3e02d7f84f80204520b578858c');
})
