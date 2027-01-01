import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell} from '../dist/js/progression/progression.js'
import {tierOf} from '../dist/js/progression/tiers.js'
import {mobility} from '../dist/js/progression/classes.js'
import {skillsPanel} from '../dist/js/ui/panels.js'
import {defaults} from '../dist/js/ui/controls.js'

const levels=[10,40,60,100,150],scale=120/114
function arena(lv=150,dir=1){
 const g=new Adventure(null,()=>{},()=>.98)
 g.ensureLevel(lv);g.select(1);g.s.mp=g.maxMP;g.skillCD[2]=9999 // v57.00: MT2 auto-casts while attacking — held on cooldown so the Z/X/V/D tests measure their own skill alone
 Object.assign(g.player,{x:1400,y:0,grounded:true,dir,immune:1e6})
 g.map={...g.map,platforms:[],solids:[]}
 g.enemies=Array.from({length:10},(_,i)=>({...g.enemies[0],x:1400+dir*(360+55*i),y:0,w:78,hp:1e12,max:1e12,id:i,boss:false}))
 g.patrol=g.loot=()=>{}
 g.trace=[];g.rounds=new Set()
 const strike=g.strike.bind(g)
 g.strike=(m,...args)=>{g.trace.push([m.id,g.kit.state.time,args[0]]);return strike(m,...args)}
 return g
}
function run(g,time,input={}){
 for(let i=0;i<Math.round(time*120);i++){
 g.step(1/120,input)
 for(const p of g.kit.state?.projs||[])g.rounds.add(p)
 }
}
const close=(a,b,eps=.005)=>assert.ok(Math.abs(a-b)<eps,a+' != '+b)
test('Arsenal unlocks, panel names, model boundaries and stage unlocks',()=>{
 for(const lv of [1,9,10,19,20,29,30,39,40,59,60,99,100,149,150]){
 const g=arena(lv),T=tierOf(lv),i=[0,0,1,2,2,3,4][T-1]
 const html=skillsPanel(g,defaults)
 for(const [slot,min] of [10,20,20,20,30,60,1,10].entries()){
 const h=slot===7?mobility(g.s):spell(g.s,slot)
 const name=['Pew Heli','Pew Banana','Hehe BoomBoom','Ah Pen Help','Hehe Boxes','Boom Everything','Pew PewPew','Rocket Hop'][slot]
 assert.equal(h.name,name+(lv>=min?' '+['I','II','III','IV','V','VI','VII'][T-1]:''))
 assert.ok(html.includes(h.name))
 if(lv<min){assert.equal(g.kit.cast(slot),false);assert.ok(!html.includes(name+' I'))}
 }
 assert.equal(spell(g.s,6).combo.steps,lv<10?2:lv<20?3:4)
 g.attack();assert.equal(g.kit.state.weapons[0].tier,i)
 assert.ok(g.kit.state.msg.includes(['Taurus','Glock','SIG','Desert','Laugo'][i]))
 }
})
test('Pew PewPew held stages, exact penetration, first target and intended rocket radii',()=>{
 for(const [t,lv] of levels.entries())for(const dir of [-1,1]){
 const g=arena(lv,dir)
 g.enemies.push({...g.enemies[0],x:1400-dir*61,id:25})
 g.attack();run(g,lv===10?1.15:1.74,{attack:true});run(g,1.45)
 const shots=[...g.rounds]
 const counts=[[1,3,3],[1,4,3],[2,5,4],[2,6,5],[3,8,6]][t]
 const pen=[[2,3,3],[3,3,3],[3,4,5],[4,4,6],[5,5,8]][t]
 assert.equal(shots.length,counts.reduce((a,b)=>a+b)+Number(t>0))
 const hits=counts.reduce((n,b,i)=>n+b*pen[i],0)+(t===4?pen[1]:0) // v52.07: at tier VII press 2's arsenal lines go 8 -> 9 (the sheet's one line change) — the controller fires 9 bullets, so press 2 pays 9 x pen[1] strike events; the rounds Set still counts 18 because the projectile pool recycles an object identity
 const blast=g.kit.state.lastBlast
 assert.equal(g.trace.length,hits+(blast?.hits||0))
 assert.ok(g.trace.every(r=>r[0]!==25))
 if(t){assert.equal(blast.radius,[0,90,115,140,170][t]);assert.equal(blast.targetId,0)}
 if(t===4){const j=shots.at(-1);assert.equal(j.kind,'javelin');assert.ok(j.apex.y<j.y1-300);close(j.dur,1.45,.03)}
 }
 for(const gap of [1.19,1.21]){
 const g=arena();g.attack();run(g,.45+gap);g.attack()
 assert.equal(g.kit.state.comboStage,gap<1.2?1:0) // v52.03: Z step 1 is the standard .45s press (was .34); the 1.2s combo window runs from its completion
 }
})
test('Buffered Crossfire fires at 500ms, shotgun and helicopter loadouts survive movement',()=>{
 // v50.31 (xxRome, via skill-names chat): the X stage-1 lockout is
 // 0.50s (x1.25 on the v50.28 400ms), so the buffered stage 2 fires at
 // 500ms; loadouts and counts are unchanged.
 for(const [i,lv] of levels.entries()){
 const g=arena(lv);g.special(0);g.special(0);run(g,.49,{left:true})
 assert.equal(g.player.x,1400);assert.equal(g.kit.state.casts.length,1)
 run(g,.03);close(g.kit.state.casts[1].t0,.5)
 g.jump();run(g,.2,{left:true});g.jump();assert.equal(g.player.jumps,0)
 run(g,3.6,{left:true});const shots=[...g.rounds]
 assert.equal(shots.filter(p=>p.sub==='pellet').length,[6,7,8,9,12][i])
 assert.equal(shots.filter(p=>p.sub==='heligun').length,[8,10,12,14,18][i])
 assert.equal(shots.filter(p=>p.kind==='rocket').length,[0,2,4,5,10][i])
 assert.ok(g.player.x<1400&&g.trace.length>10)
 if(i===4)assert.equal(new Set(shots.filter(p=>p.sub==='pellet').map(p=>p.t0)).size,3)
 }
})
test('Pew Banana tap, hold, boss priority, release and impact clustering',()=>{
 for(const [i,lv] of levels.slice(1).entries())for(const hold of [false,true]){
 const g=arena(lv),n=[2,4,6,7][i],cycle=[.8,.8,.8,.8][i] // v52.03: the V cycle is the flat standard ST cast .80s (was the non-monotonic 1.20/1.15/.95/1.10 ladder)
 g.enemies[4].boss=true;g.special(1)
 if(hold){run(g,cycle+.02,{barrage:true,right:true});assert.equal(g.player.x,1400);assert.equal(g.kit.state.vHold.volleys,2);close(g.kit.state.telegraphs.filter(t=>t.kind==='laser').at(-1).t0,cycle)}
 run(g,2)
 assert.equal(g.trace.length,n*(hold?2:1),lv+' '+hold)
 assert.ok(g.trace.every(r=>r[0]===4))
 for(let j=0;j<g.trace.length;j+=n)assert.ok(g.trace[j+n-1][1]-g.trace[j][1]<=.091)
 assert.equal(g.kit.state.family.length,0);assert.equal(g.kit.state.weapons.length,0)
 }
})
test('Hehe BoomBoom and Fleet deploy prescribed loadouts, release movement and enforce Fleet cooldown',()=>{
 for(const slot of [2,5])for(const [i,lv] of levels.slice(slot===2?1:2).entries()){
 const g=arena(lv)
 if(slot===2){g.skillCD[2]=0;assert.ok(g.kit.autoB(),'B auto-cast fired')}else g.special(slot) // v57.00: B no longer casts on press — driven through its auto-cast entry
 run(g,slot===2?.48:.78,{left:true})
 // v57.00: B imposes NO movement lock — she walks freely while it
 // fires (was: held at x=1400 through the radio telegraph).
 if(slot===2)assert.ok(g.player.x<1400,'she moved during the auto-cast');else assert.equal(g.player.x,1400)
 if(slot===5)assert.equal(g.kit.state.fleet.ships.length,[1,1,3][i])
 run(g,5.5,{left:true})
 assert.ok(g.player.x<100);assert.ok(g.trace.length)
 assert.equal(g.rounds.size,(slot===2?[3,10,16,10]:[14,10,41])[i])
 assert.equal(g.kit.state.fleet,null)
 if(slot===5){assert.equal(g.kit.cast(5),false);run(g,40-g.time);assert.ok(g.kit.cast(5))} // v52.03: Fleet cooldown is the standard 40s (was 30)
 }
})
test('Supply and Assist cadence, refresh, resources and expiry',()=>{
 for(const [i,lv] of levels.slice(1).entries()){
 const g=arena(lv),s=g.kit.state;g.s.hp=5;g.s.mp=60
 g.special(4);run(g,.5);g.special(3);run(g,1.2)
 assert.equal(s.supply.drops,1);assert.equal(s.assist.volleys,1)
 close(s.supply.interval,[8,7,6,5][i]);close(s.assist.interval,[1.62,1.38,1.14,0.89][i]) // Rebalanced 35pct: Assist volley intervals tightened x1/1.233 for the A 1.26 factor
 close(s.supply.dur,[25,30,35,45][i]);close(s.assist.dur,[20,25,30,40][i])
 run(g,5);assert.ok(s.supply.heals&&s.supply.grenades&&g.s.hp>5&&g.s.mp>27)
 g.s.mp=100;g.special(4);run(g,.5);g.special(3)
 assert.equal(s.supply.refreshes,1);assert.equal(s.assist.refreshes,1)
 g.enemies=[];run(g,53);assert.equal(s.supply,null);assert.equal(s.assist,null);assert.equal(s.crates.length,0)
 }
})
test('Rocket Hop distance, apex, cooldown, steering and air jump refresh',()=>{
 for(const [i,lv] of levels.entries()){
 const g=arena(lv);assert.ok(g.mobility({left:true}));close(g.s.motionCD,.8) // v52.03: Rocket Hop cooldown is the standard 0.8s at every tier (was the 2.0-1.2 tier ladder)
 run(g,.14+[.55,.62,.68,.74,.82][i]/2)
 close(-g.player.y/scale,[150,185,220,255,322][i],3)
 assert.ok(!g.mobility());run(g,1.6)
 close((1400-g.player.x)/scale,[260,340,430,520,728][i],2)
 assert.equal(g.player.jumps,2)
 g.jump();run(g,.15);g.jump();run(g,.1);assert.equal(g.player.jumps,0)
 const x=g.player.x;assert.ok(g.mobility({right:true}));run(g,.5,{left:true})
 assert.equal(g.player.jumps,i>=3?1:0);assert.ok(g.player.x>x)
 if(i>=2)assert.ok(g.kit.state.player.hop.steerX<0)
 }
})
test('Level 150 full sequence cleans up without residual entities',()=>{
 const g=arena(),s=g.kit.state
 for(const [slot,time] of [[3,.5],[4,.5],[6,.5],[0,.5],[0,2.4],[1,1.4],[2,4],[5,5],[7,2]]){
 if(slot===2){g.skillCD[2]=0;assert.ok(g.kit.autoB(),'slot 2 auto-cast')}else assert.ok(g.kit.cast(slot),'slot '+slot) // v57.00: slot 2 fires through autoB
 run(g,time)
 }
 run(g,44)
 for(const key of ['events','casts','weapons','shots','projs','parts','shells','rings','flashes','telegraphs','aircraft','family','crates'])assert.equal(s[key].length,0,key)
 for(const key of ['assist','supply','fleet','vHold'])assert.equal(s[key],null,key)
 assert.equal(g.shake,0);assert.equal(s.player.hop,null)
})
test('Rocket Hop catches a real ledge and permits a drop and air jump',()=>{
 const g=arena(60)
 g.map.platforms=[{x:1650,w:400,y:-72}]
 g.mobility();run(g,1.1)
 close(g.player.y,-72);assert.equal(g.player.jumps,2)
 g.drop();run(g,.04);assert.ok(g.player.y>-72);assert.equal(g.player.jumps,1)
 g.jump();assert.equal(g.player.jumps,0);assert.ok(g.player.vy<0)
})
test('Support pack survives a turn, and switching class cancels every pending hit',()=>{
 const g=arena();g.enemies.push({...g.enemies[0],id:99,x:1000})
 g.special(3);run(g,1.5,{left:true})
 assert.ok(g.trace.length>=3&&g.trace.every(([id])=>id!==99))
 g.special(5);run(g,1);const count=g.trace.length
 g.select(0);run(g,6);assert.equal(g.trace.length,count)
})
