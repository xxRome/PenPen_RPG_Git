import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {mobility} from '../dist/js/progression/classes.js'
import {SKILLS, slideDistance, slideDuration, slideProgress} from '../dist/js/combat/pengy-config.js'
const dt=1/120
const advance=(g,seconds,input={})=>{for(let i=0;i<Math.ceil(seconds/dt);i++)g.step(dt,input)}
function arena(level=150,dir=1){
 const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(7);g.s.mp=g.maxMP;
 Object.assign(g.player,{x:1400,y:0,dir,grounded:true,immune:10000,vy:0,attack:0});g.map={...g.map,platforms:[],solids:[],coins:[],chests:[],stamps:[]};g.patrol=()=>{};g.loot=()=>{};g.effects=[];
 const src=g.enemies[0];const add=(x=100,boss=false,y=0)=>({...src,id:100+Math.abs(x)*7+(boss?1:0),x:1400+x,y,base:y,w:boss?92:53,boss,hp:1e14,max:1e14,stun:0,bound:0,reserved:false,speed:0});g.enemies=[add()];return {g,add};
}

test('pack §14 C rows exact: [520,.56] x2, [620,.59], [720,.62] x2, [830,.65], [940,.68], CD 0.8',()=>{ // v52.03: C cooldown is the standard 0.8s (was 1)
 assert.deepEqual(SKILLS[7].t,[[520,.56,.8],[520,.56,.8],[620,.59,.8],[720,.62,.8],[720,.62,.8],[830,.65,.8],[940,.68,.8]]);
})

test('slide distance/duration follow the tier table at every boundary',()=>{
 for(const [lv,d,du] of [[10,520,.56],[19,520,.56],[20,620,.59],[49,620,.59],[50,720,.62],[79,720,.62],[80,720,.62],[99,720,.62],[100,830,.65],[149,830,.65],[150,940,.68]]){
  assert.equal(slideDistance(lv),d,`Lv${lv} distance`);
  assert.equal(slideDuration(lv),du,`Lv${lv} duration`);
  const {g}=arena(lv),m=mobility(g.s);
  assert.equal(m.distance,d);assert.equal(m.baseInterval,du);assert.equal(m.cooldown,.8);
 }
})

test('Lv150 spot-check (pack §13/30): C travels 940px in .68s, CD 0.8s, no damage',()=>{ // v52.03: standard mobility cooldown (was 1s)
 const {g}=arena(150);
 let strikes=0;const native=g.strike.bind(g);g.strike=(...a)=>{strikes++;return native(...a)};
 const x0=g.player.x;
 assert.ok(g.mobility({right:true}));
 assert.equal(g.s.motionCD,.8);
 advance(g,.7);
 assert.ok(Math.abs(g.player.x-(x0+940))<1e-6,`travelled ${g.player.x-x0}`);
 assert.equal(strikes,0);
 assert.ok(!g.player.motion,'slide finished');
})

test('slide follows the trapezoid profile: position matches slideProgress at the elapsed fraction',()=>{
 const {g}=arena(150),x0=g.player.x,m=mobility(g.s),t0=g.time;
 assert.ok(g.mobility({right:true}));
 advance(g,m.baseInterval/2);
 const u=(g.time-t0)/m.baseInterval,expect=x0+940*slideProgress(u);
 assert.ok(Math.abs(g.player.x-expect)<1,`at u=${u}: ${g.player.x} vs ${expect}`);
})
