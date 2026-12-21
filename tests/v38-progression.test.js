import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell,unlock} from '../dist/js/progression/progression.js'
import {mobility} from '../dist/js/progression/classes.js'
import {tierOf,skillTitle,COMBO_RESET_SECONDS} from '../dist/js/progression/tiers.js'
import {basicComboText,slotComboText} from '../dist/js/ui/hotbar.js'
import {skillArt} from '../dist/js/ui/icons.js'
import {DIRECT_AIM_PROFILES} from '../dist/js/progression/penah.js'
const levels=[1,9,10,11,19,20,21,29,30,31,49,50,51,59,60,61,79,80,81,99,100,101,149,150,151,199,200]
function arena(id,level){const g=new Adventure(null,()=>{},()=>.99);g.ensureLevel(level);g.select(id);g.s.mp=5000;Object.assign(g.player,{x:1400,y:0,grounded:true,dir:1,immune:20});g.patrol=g.loot=()=>{};g.enemies=[{...g.enemies[0],x:1500,y:0,base:0,w:52,hp:1e12,max:1e12}];return g}
test('1944 slot configurations: global names, unlocks, icon mapping and initial combo badges',()=>{
 let checks=0
 for(let id=0;id<9;id++)for(const lv of levels){const g=arena(id,lv);for(let slot=0;slot<8;slot++){
 const ready=lv>=unlock(slot),h=slot===7?mobility(g.s):spell(g.s,slot),name=skillTitle(h.name,lv,ready)
 assert.equal(slot===7?h.ready:!!h.rank,ready,`${id}/${lv}/${slot}`)
 assert.equal(name.match(/ ([IV]+)$/)?.[1],ready?['I','II','III','IV','V','VI','VII'][tierOf(lv)-1]:undefined)
 assert.ok(skillArt(id,slot).includes(`assets/icons/abilities/${id}-${slot}.webp`))
 if(slot!==7){assert.equal(h.name,name);const max=h.comboSteps?.length||0;assert.equal(slot===6?basicComboText(g):slotComboText(g,slot),ready&&max>1?`1/${max}`:'')}
 checks++
 }}assert.equal(checks,1944)
})
test('ordinary basic combos across nine classes survive 0.9s and expire after 1.2s of recovery',()=>{
 assert.equal(COMBO_RESET_SECONDS,1.2)
 for(let id=0;id<9;id++){const g=arena(id,150);g.attack();let n=0;while(g.player.attack>1e-6&&n++<600)g.step(1/120,{});assert.ok(n<600,`recovery ${id}`);for(let i=0;i<108;i++)g.step(1/120,{});assert.match(basicComboText(g),/^2\//,`retained ${id}`);for(let i=0;i<40;i++)g.step(1/120,{});assert.match(basicComboText(g),/^1\//,`expired ${id}`)}
})
test('Pen Ah skill data uses the same acquisition ranges as the controller',()=>{const g=arena(1,150);for(let i=0;i<4;i++)assert.equal(spell(g.s,6,i).range,DIRECT_AIM_PROFILES[i][0]*120/114);assert.equal(spell(g.s,0,0).range,DIRECT_AIM_PROFILES[4][0]*120/114)})
test('Ah Pen grace consumes real elapsed time during hit-stop after recovery',()=>{
 const g=arena(0,150);g.attack();let n=0;while(g.player.attack>1e-6&&n++<600)g.step(1/120,{});assert.ok(n<600)
 g.realDt=1/120
 for(let i=0;i<108;i++)g.step(g.realDt*.07,{})
 assert.match(basicComboText(g),/^2\//)
 for(let i=0;i<40;i++)g.step(g.realDt*.07,{})
 assert.match(basicComboText(g),/^1\//)
})
