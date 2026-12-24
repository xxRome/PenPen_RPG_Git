import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {createGear,template,findGear,quickSellProtected} from '../dist/js/progression/gear.js'
import {gearState,gearInput,gearPanel,inventoryPanel,filteredGear} from '../dist/js/ui/gear-panel.js'
import {defaults} from '../dist/js/ui/controls.js'

function setup(){
  const g=new Adventure(null);g.ensureLevel(60);g.s.tuna=100000;g.s.pien=100
  return {g,s:g.s,v:gearState(),add:(slot,level,quality)=>createGear(g.s,template(slot,null,level,quality))}
}
test('inventory filters combine type, rarity, level eligibility, ownership and search without mutating gear order',()=>{
  const {s,v,add}=setup(),a=add(0,20,2),b=add(0,60,2),c=add(0,80,2),d=add(1,20,2),e=add(0,20,3)
  const order=s.gear.map(o=>o.id)
  Object.assign(v,{filter:'0',rarityFilter:'2',sort:'level'})
  assert.deepEqual(filteredGear(s,v).map(o=>o.id),[c.id,b.id,a.id])
  v.query='waterway';assert.deepEqual(filteredGear(s,v).map(o=>o.id),[a.id])
  v.query='';v.filter='usable';assert.ok(filteredGear(s,v).every(o=>o.level<=s.level))
  assert.ok(filteredGear(s,v).some(o=>o.id===d.id));assert.ok(!filteredGear(s,v).some(o=>o.id===e.id))
  assert.deepEqual(s.gear.map(o=>o.id),order)
})
test('equipped and protection filters account for all nine loadouts, not just the selected hero',()=>{
  const {g,s,v,add}=setup(),worn=add(1,20,2),enhanced=add(1,20,2),plain=add(1,20,2)
  s.profiles[8].kit[1]=worn.id;enhanced.scrollTouched=true
  Object.assign(v,{filter:'1',ownership:'worn'});assert.ok(filteredGear(s,v).some(o=>o.id===worn.id));assert.ok(!filteredGear(s,v).some(o=>o.id===plain.id))
  v.ownership='sellable';assert.deepEqual(filteredGear(s,v).map(o=>o.id),[plain.id])
  v.ownership='protected';assert.ok(filteredGear(s,v).every(o=>quickSellProtected(s,o)))
  assert.ok(filteredGear(s,v).some(o=>o.id===enhanced.id))
  v.ownership='unworn';assert.ok(filteredGear(s,v).every(o=>o.id!==worn.id))
})
test('list/detail, enhancement tabs, replacement filters and potion selection remain UI-only',()=>{
  const {g,s,v,add}=setup(),o=add(0,20,2),before=JSON.stringify(s)
  gearInput(g,v,'pick',String(o.id));assert.equal(v.view,'detail');assert.equal(v.selected,o.id)
  gearInput(g,v,'tab','potential');assert.equal(v.tab,'potential');assert.match(inventoryPanel(g,defaults,v),/data-view="detail"/)
  gearInput(g,v,'list');assert.equal(v.view,'list');assert.equal(v.selected,o.id)
  Object.assign(v,{query:'impossible',rarityFilter:'5',ownership:'sellable'})
  gearInput(g,v,'slot','0');assert.equal(v.filter,'0');assert.equal(v.query,'');assert.equal(v.rarityFilter,'all');assert.equal(v.ownership,'all')
  gearInput(g,v,'bagTab','potions');gearInput(g,v,'supply','f0');assert.equal(v.view,'detail');assert.match(inventoryPanel(g,defaults,v),/Restores 150 HP/)
  assert.equal(JSON.stringify(s),before)
})
test('inventory search escapes user text, shows a useful empty state and resets filters',()=>{
  const {g,v}=setup();Object.assign(v,{moreFilters:true,query:'"><script>alert(1)</script>'})
  const html=inventoryPanel(g,defaults,v)
  assert.doesNotMatch(html,/<script>/);assert.match(html,/&lt;script&gt;/);assert.match(html,/No matching equipment/)
  gearInput(g,v,'clearFilters');assert.equal(v.query,'');assert.ok(filteredGear(g.s,v).length>0)
})
test('equipment navigation keeps shared weapon, all eight slots and replacement controls; sale still requires confirmation',()=>{ // v43.11: the Bag slot joins the loadout
  const {g,s,v,add}=setup(),o=add(0,20,2)
  gearInput(g,v,'pick',String(o.id));gearInput(g,v,'equip');assert.ok(s.profiles.every(p=>p.kit[0]===o.id))
  const html=gearPanel(g,v);assert.match(html,/4 \/ 8 slots equipped/);assert.match(html,/Weapon \(all PenPens\)/);assert.match(html,/Find replacement/);assert.match(html,/data-do="gear:slot:4"/)
  gearInput(g,v,'equip');assert.ok(s.profiles.every(p=>!p.kit[0]))
  gearInput(g,v,'sell');assert.ok(findGear(s,o.id));gearInput(g,v,'confirm');gearInput(g,v,'sell');assert.equal(findGear(s,o.id),undefined);assert.equal(v.view,'list')
})
