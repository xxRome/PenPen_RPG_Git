import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {createGear,template,eligible,operate,quickSellQuote,quickSellProtected,sellPrice,itemStats,statBreakdown,findGear,scrollQuote} from '../dist/js/progression/gear.js'
import {values} from '../dist/js/progression/progression.js'
import {gearPanel,inventoryPanel,gearState,gearInput,gearStore} from '../dist/js/ui/gear-panel.js'
import {defaults} from '../dist/js/ui/controls.js'
import {existsSync} from 'node:fs'
const fresh=()=>{const g=new Adventure(null);g.ensureLevel(60);g.s.tuna=100000;g.s.pien=100;return g}
const add=(g,slot=0,level=20,quality=2,owner=3)=>createGear(g.s,template(slot,owner,level,quality))
const all={type:'all',rarity:'all',min:1,max:10000}
const clone=x=>JSON.parse(JSON.stringify(x))
test('universal weapon can be shared by all nine, preserving class behavior and level gate',()=>{
  const g=fresh(),o=add(g);assert.equal(o.owner,null)
  o.spent=1;o.scrollBps.attack=400;o.potential=0;o.lines=['attack','attack','attack']
  let attack
  for(let i=0;i<9;i++){
    g.select(i);assert.ok(eligible(g.s,o));if(i===0)assert.ok(g.gearAction('equip',o.id))
    assert.equal(g.s.profiles[i].kit[0],o.id)
    attack??=values(g.s).attack;assert.equal(values(g.s).attack,attack)
  }
  assert.equal(values(g.s).multiplier,values(g.s).baseDamage/100) // v41.00: multiplier is Base Damage / 100 (Base = (4 x Attack) x Weapon / 100 + flat; flat 10 in v41.03, 50 since v50.09); Attack no longer equals Base Damage (spec §3/§4)
  assert.equal(eligible({...g.s,level:19},o),false)
  const reload=new Adventure(clone(g.s));assert.equal(reload.s.profiles.filter(p=>p.kit[0]===o.id).length,reload.s.profiles.length) // v54: shared across ALL profiles — count derived from the roster, not hardcoded
  assert.equal(values(reload.s).attack,attack)
})
test('typed v28.4 weapon scrolls and accepted/pending potential migrate to percentage scrolls and retain line choices idempotently',()=>{
  const g=fresh(),raw=clone(g.s);delete raw.unifiedAttackVersion;delete raw.gearBalanceVersion
  const weapons=raw.gear.filter(o=>o.slot===0)
  for(const o of weapons){
    const k=[3,4,5,8].includes(o.owner)?'magicAttack':'physical'
    o.spent=5;o.stars=2;o.bonus={[k]:12};o.potential=1;o.lines=[k,k,k];o.pending=[k,k,k];o.pity=2;delete o.scrollTouched
  }
  const kits=clone(raw.profiles),ids=raw.gear.map(o=>o.id),stock=clone(raw.stock),tuna=raw.tuna
  const m=new Adventure(raw);assert.equal(m.s.unifiedAttackVersion,1)
  assert.deepEqual(m.s.profiles,kits);assert.deepEqual(m.s.gear.map(o=>o.id),ids);assert.deepEqual(m.s.stock,stock);assert.equal(m.s.tuna,tuna)
  for(const o of m.s.gear.filter(o=>o.slot===0)){
    assert.deepEqual(o.scrollBps,{attack:1133});assert.deepEqual(o.lines,['attack','attack','attack']);assert.deepEqual(o.pending,o.lines)
    assert.equal(o.stars,2);assert.equal(o.spent,5);assert.equal(o.pity,2);assert.equal(o.scrollTouched,true)
  }
  const again=new Adventure(clone(m.s));assert.deepEqual(again.s.gear,m.s.gear)
})
test('unified scroll, star and potential breakdown retains flat and percentage units',()=>{
  const g=fresh(),o=add(g);o.spent=2;o.scrollBps.attack=800;o.stars=2;o.potential=1;o.lines=['attack','attack','attack']
  const a=statBreakdown(o).find(r=>r.key==='attack');assert.equal(a.total,a.base+a.scrolled+a.starred);assert.equal(a.potential,15)
  assert.deepEqual(itemStats(o).lines,{attack:15});assert.ok(scrollQuote(o,'attack',0,2));assert.equal(scrollQuote(o,'physical',0,2),null)
  const html=inventoryPanel(g,defaults,{...gearState(),selected:o.id});assert.match(html,/Total \(Base : Scrolled : Starred : Potential\)/);assert.match(html,/15%/)
})
test('quick sell excludes all equipped, successful/failed/recovered scrolls, stars and potential',()=>{
  const g=fresh();const s=g.s
  const normal=add(g),other=add(g,1,10,0),scrolled=add(g),failed=add(g),recovered=add(g),starred=add(g),pot=add(g),pending=add(g),equipped=add(g),bonus=add(g)
  assert.ok(operate(s,'scroll',scrolled.id,['attack',0,2],()=>0));assert.ok(operate(s,'scroll',failed.id,['attack',0,0],()=>.99))
  assert.ok(operate(s,'scroll',recovered.id,['attack',0,0],()=>.99));assert.ok(operate(s,'recover',recovered.id));assert.equal(recovered.failed,0);assert.equal(recovered.spent,0)
  starred.stars=1;pot.potential=0;pot.lines=['attack','attack','attack'];pending.pending=['attack','attack','attack'];s.profiles[8].kit[0]=equipped.id;bonus.scrollBps.attack=1
  for(const o of [scrolled,failed,recovered,starred,pot,pending,equipped,bonus])assert.ok(quickSellProtected(s,o),String(o.id))
  const f={type:0,rarity:2,min:20,max:20},q=quickSellQuote(s,f)
  assert.deepEqual(q.ids,[normal.id]);assert.equal(q.protected,8);assert.equal(q.total,sellPrice(normal))
  const before=s.tuna;assert.ok(g.gearAction('quickSell',null,[f,q]));assert.equal(s.tuna,before+q.total);assert.equal(findGear(s,normal.id),undefined)
  for(const o of [other,scrolled,failed,recovered,starred,pot,pending,equipped,bonus])assert.ok(findGear(s,o.id))
  const reload=new Adventure(clone(s));assert.ok(quickSellProtected(reload.s,findGear(reload.s,recovered.id)))
})
test('quick sell is all-or-nothing, rejects stale previews, forged IDs, invalid ranges and repeats',()=>{
  const g=fresh(),s=g.s,a=add(g),b=add(g),q=quickSellQuote(s,all),wallet=s.tuna
  assert.deepEqual(q.ids,[a.id,b.id]);assert.equal(quickSellQuote(s,{...all,min:30,max:10}),null)
  assert.equal(g.gearAction('quickSell',null,[all,{...q,ids:[a.id,a.id]}]),null)
  s.profiles[7].kit[0]=b.id
  assert.equal(g.gearAction('quickSell',null,[all,q]),null);assert.equal(s.tuna,wallet);assert.ok(findGear(s,a.id));assert.ok(findGear(s,b.id))
  const current=quickSellQuote(s,all);assert.ok(g.gearAction('quickSell',null,[all,current]));assert.equal(g.gearAction('quickSell',null,[all,current]),null)
})
test('equipment window only lists equipped gear, exact shared detail pane and grid with >24 items',()=>{
  const g=fresh(),v=gearState(),equipped=g.s.profiles[g.s.id].kit[0]
  for(let i=0;i<25;i++)add(g)
  v.selected=equipped
  const gear=gearPanel(g,v),bag=inventoryPanel(g,defaults,v)
  assert.doesNotMatch(gear,/Family gear/);assert.equal((gear.match(/data-do="gear:pick:/g)||[]).length,4)
  assert.equal((bag.match(/data-do="gear:pick:/g)||[]).length,g.s.gear.length)
  assert.equal(gear.match(/<div class="ledger itemLedger">.*?<\/div>/)[0],bag.match(/<div class="ledger itemLedger">.*?<\/div>/)[0])
  assert.match(bag,/data-do="gear:bagTab:potions"/);assert.match(bag,/itemGridScroll/)
  const item=add(g);v.selected=item.id;gearPanel(g,v);assert.notEqual(v.selected,item.id)
  for(const html of [gear,bag])for(const [,path] of html.matchAll(/src="(assets\/[^\"]+)"/g))assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)),path)
})
test('potions render real stack counts and mapped shortcuts, no quick sell; equipment UI confirmation flow',()=>{
  const g=fresh(),v=gearState(),item=add(g)
  gearInput(g,v,'bagTab','potions');const h=inventoryPanel(g,defaults,v)
  assert.match(h,/Kaya Toast × 50/);assert.match(h,/Restores 150 HP/);assert.match(h,/data-do="put:f0:0"/);assert.doesNotMatch(h,/Quick sell/)
  gearInput(g,v,'bagTab','equipment');gearInput(g,v,'quickOpen');gearInput(g,v,'quickPreview')
  assert.deepEqual(v.quickPreview.ids,[item.id]);assert.match(inventoryPanel(g,defaults,v),/Confirm permanent sale/)
  gearInput(g,v,'quickConfirm');assert.equal(findGear(g.s,item.id),undefined);assert.match(v.message,/Sold 1 item/)
  assert.doesNotMatch(inventoryPanel(g,defaults,v),/Confirm permanent sale/)
})
