import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {buffValue} from '../dist/js/progression/progression.js'
import {baseManaRate,REGEN_INTERVAL,stepRegeneration} from '../dist/js/progression/regeneration.js'
import {statsPanel} from '../dist/js/ui/panels.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`)
function setup(id=0){
 const g=new Adventure(null,()=>{},()=>.5);g.ensureLevel(60);g.select(id)
 g.enemies=[];g.wave=[];g.map={...g.map,coins:[],chests:[],stamps:[]}
 g.s.hp=100;g.s.mp=0;g.stats.hpRegen=10;g.stats.mpRegen=5
 return g
}
function advance(g,seconds,hz=60){const n=Math.ceil(seconds*hz);for(let i=0;i<n;i++)g.step(seconds/n,{})}
test('passive and equipment recovery are synchronized; no changes before each three-second boundary',()=>{
 const g=setup(),rate=baseManaRate(g.maxMP)+1
 advance(g,2.99);assert.equal(g.s.hp,100);assert.equal(g.s.mp,0)
 advance(g,.01);assert.equal(g.s.hp,106);close(g.s.mp,rate*3)
 advance(g,2.99);assert.equal(g.s.hp,106);close(g.s.mp,rate*3)
 advance(g,.01);assert.equal(g.s.hp,112);close(g.s.mp,rate*6)
})
test('fractional HP carries between ticks and long-run recovery is frame-rate independent',()=>{
 for(const hz of [30,60,120]){const g=setup();g.stats.hpRegen=.5;advance(g,12,hz);assert.equal(g.s.hp,101);close(g.regeneration.hp,.2);close(g.s.mp,(baseManaRate(g.maxMP)+1)*12)}
})
test('HP and MP regeneration buffs are prorated by their actual active duration',()=>{
 const h=setup(4);h.s.boosts[0]=1.25;const hpRate=Math.ceil(h.maxHP*buffValue(h.s,'regen')/100)
 advance(h,2);assert.equal(h.s.hp,100);assert.equal(h.s.boosts[0],0)
 advance(h,1);assert.equal(h.s.hp,100+Math.floor(6+hpRate*1.25))
 const m=setup(3);m.s.boosts[1]=1.25;const mpRate=m.maxMP*buffValue(m.s,'mana')/100
 advance(m,2);assert.equal(m.s.mp,0);advance(m,1);close(m.s.mp,(baseManaRate(m.maxMP)+1)*3+mpRate*1.25)
})
test('no overhealing or banked regeneration at full HP and MP; direct recovery remains immediate',()=>{
 const g=setup();g.s.hp=g.maxHP;g.s.mp=g.maxMP;advance(g,8);g.s.hp-=100;g.s.mp-=100
 const h=g.s.hp,m=g.s.mp;advance(g,1);assert.equal(g.s.hp,h+2);close(g.s.mp,Math.min(g.maxMP,m+baseManaRate(g.maxMP)+1))
 g.heal(5);assert.equal(g.s.hp,h+7);const before=g.s.mp;assert.equal(g.use('d0'),true);assert.ok(g.s.mp>before)
 g.s.hp=g.maxHP-1;g.s.mp=g.maxMP-1;advance(g,3);assert.equal(g.s.hp,g.maxHP);assert.equal(g.s.mp,g.maxMP)
})
test('clock pauses outside active play and persists through map load; revival starts a fresh clock',()=>{
 const g=setup();advance(g,2);g.status='down';advance(g,5);assert.equal(g.s.hp,100);close(g.regeneration.elapsed,2)
 g.status='play';g.load();g.enemies=[];g.wave=[];advance(g,1);assert.equal(g.s.hp,106)
 g.revive();assert.equal(g.regeneration.elapsed,0);assert.equal(g.regeneration.hp,0)
})
test('large update crossing several tick boundaries pays each tick without double recovery',()=>{
 const g=setup();const rate=baseManaRate(g.maxMP)+1;stepRegeneration(g,7.5);assert.equal(g.s.hp,112);close(g.s.mp,rate*6);close(g.regeneration.elapsed,1.5);stepRegeneration(g,1.5);assert.equal(g.s.hp,118);close(g.s.mp,rate*9)
})
test('stat panel reports tick amounts and retains the equipment reference rate',()=>{
 const g=setup();assert.equal(REGEN_INTERVAL,3);const text=statsPanel(g);assert.match(text,/HP regen <b>6\.00 \/ 3s/);assert.match(text,/MP regen <b>3\.00 \/ 3s/);assert.match(text,/HP and MP regenerate together every 3 seconds/)
})
