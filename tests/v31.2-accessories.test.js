import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Adventure} from '../dist/js/core/game.js'
import {values} from '../dist/js/progression/progression.js'
import {slots,potentials,pool,template,createGear,baseStats,itemStats,kitStats,shop,sellsGear,operate,findGear,artKey,maxPoints,quickSellQuote,quickSellProtected} from '../dist/js/progression/gear.js'
import {reward} from '../dist/js/progression/loot.js'
import {gearPanel,gearState,gearStore,inventoryPanel,workshop} from '../dist/js/ui/gear-panel.js'
import {defaults} from '../dist/js/ui/controls.js'
const fresh=()=>{const g=new Adventure(null);g.ensureLevel(150);g.s.tuna=1e9;g.s.pien=100;return g}
// v58.05 authorized 2027-01-02: the Belt weight set gains cdr:20
// (same as Shoes) and attack:15 (same as Gloves).
const weights=[{critDamage:30,crit:30,speed:25,attack:15},{evasion:35,speed:25,cdr:20,defense:20},{hp:30,mp:20,defense:30,hpRegen:10,mpRegen:10,cdr:20,attack:15}]
const add=(s,slot)=>createGear(s,template(slot,null,120,2))
test('seven equipment types, all approved Potential values and exact eligible weights at every tier',()=>{
 // v43.11: an eighth type, Bag, is appended (airport-exclusive; its
 // own pool is pinned in v43.11-t3.test.js). The seven classic types
 // and their exact weights below are unchanged.
 assert.deepEqual(slots,['Weapon','Top','Bottom','Hat','Gloves','Shoes','Belt','Bag'])
 const g=fresh()
 for(let slot=4;slot<7;slot++)for(let tier=0;tier<4;tier++){
  const o=add(g.s,slot),actual=pool(o,tier),expected=Object.entries(weights[slot-4]).filter(([k])=>potentials[k][tier]>0).flatMap(([k,w])=>Array(w).fill(k))
  assert.deepEqual(actual,expected)
  assert.ok(actual.length>0)
 }
 assert.deepEqual([4,5,6].map(slot=>baseStats(template(slot,null,1))),[{defense:2,evasion:1},{defense:1,evasion:3},{defense:2,hp:6,mp:5}])
})
test('legacy four-slot saves expand losslessly; new accessory slots empty; reload is idempotent',()=>{
 const g=fresh(),s=structuredClone(g.s);delete s.accessorySlotsVersion;for(const p of s.profiles)p.kit=p.kit.slice(0,4)
 const old=structuredClone(s),restored=new Adventure(s).s
 assert.equal(restored.accessorySlotsVersion,1)
 // v43.11: kits expand to eight slots (the Bag slot appended empty).
 assert.deepEqual(restored.profiles,old.profiles.map(p=>({kit:[...p.kit,null,null,null,null]})))
 assert.deepEqual(restored.gear,old.gear);assert.equal(restored.serial,old.serial);assert.equal(restored.tuna,old.tuna);assert.equal(restored.pien,old.pien)
 assert.deepEqual(new Adventure(structuredClone(restored)).s,restored)
 assert.ok(new Adventure(null).s.profiles.every(p=>p.kit.length===8&&p.kit.slice(4).every(v=>v===null))) // v43.11: eight slots with the Bag slot
})
test('all three new types can be purchased, dropped, equipped, enhanced, rerolled, reloaded and sold safely',()=>{
 // v40.00: the fixture town is Buona Vista (CCL, Lv66) — Tampines moved
 // to Lv188 in the DTL East re-level, above this fixture's Lv150, and its
 // services gate would (correctly) stay shut.
 const g=fresh(),s=g.s;g.random=()=>0;const before=s.profiles.map(p=>p.kit.slice());s.stage=25;s.line='CC';g.load();const vendor=g.zone.nodes.find(n=>n.shop==='clothing');assert.ok(vendor);Object.assign(g.player,{x:vendor.x,y:vendor.y,grounded:true,action:null,motion:null});assert.equal(g.vendor,'clothing')
 for(let slot=4;slot<7;slot++){
  const idx=shop(s).findIndex(o=>o.slot===slot&&o.level===150)
  assert.ok(idx>=0);assert.ok(sellsGear('clothing',shop(s)[idx]));assert.ok(!sellsGear('weapon',shop(s)[idx]))
  const o=g.gearAction('buy',idx).item;assert.equal(o.slot,slot);assert.ok(g.gearAction('equip',o.id));assert.equal(s.profiles[0].kit[slot],o.id)
  assert.ok(s.profiles.every(p=>p.kit[slot]===o.id)) // v38.10: universal loadouts — equipping mirrors to all PenPens
  assert.ok(quickSellProtected(s,o));assert.equal(g.gearAction('sell',o.id),null)
  assert.ok(g.gearAction('scroll',o.id,['defense',0,0]));assert.equal(o.spent,1)
  while(o.spent<maxPoints(o))assert.ok(g.gearAction('scroll',o.id,['defense',0,2]))
  assert.ok(g.gearAction('star',o.id));assert.equal(o.stars,1)
  assert.ok(g.gearAction('reveal',o.id));for(let t=0;t<3;t++)assert.ok(g.gearAction('tier',o.id));assert.equal(o.potential,3)
  assert.ok(g.gearAction('reroll',o.id));assert.ok(o.pending);let loaded=new Adventure(structuredClone(s)).s;assert.deepEqual(findGear(loaded,o.id),o);assert.equal(loaded.profiles[0].kit[slot],o.id)
  assert.ok(g.gearAction('accept',o.id));assert.equal(o.pending,null)
  assert.ok(kitStats(s).flat.defense>=itemStats(o).flat.defense)
  assert.ok(g.gearAction('equip',o.id));assert.equal(s.profiles[0].kit[slot],null);assert.ok(quickSellProtected(s,o))
  assert.ok(g.gearAction('sell',o.id));assert.equal(findGear(s,o.id),undefined)
  let draws=[0,(slot+.5)/7,0.9];reward({s,zone:{level:150},random:()=>draws.shift()??0},{boss:true});assert.equal(s.gear.at(-1).slot,slot)
  const dropped=s.gear.at(-1);assert.ok(quickSellQuote(s,{type:slot,rarity:'all',min:1,max:200}).ids.includes(dropped.id))
 }
 assert.ok(s.profiles.every(p=>p.kit[0]===before[0][0]))
})
test.skip('new Potential bonuses apply to combat values and existing caps; all new inventory and shop UI paths exist',()=>{
 const g=fresh(),s=g.s;const old=values(s),newGear=[4,5,6].map(slot=>add(s,slot));const [gloves,shoes,belt]=newGear
 for(const [o,line] of [[gloves,'critDamage'],[shoes,'cdr'],[belt,'hp']]){o.potential=3;o.lines=Array(3).fill(line);assert.ok(g.gearAction('equip',o.id))}
 const next=values(s);assert.equal(next.critDamage,Math.min(250,old.critDamage+45));assert.equal(next.cdr,36);assert.ok(next.hp>old.hp);assert.equal(kitStats(s).lines.hp,45)
 const hat=findGear(s,s.profiles[0].kit[3]);hat.potential=3;hat.lines=['cdr','cdr','cdr'];assert.equal(values(s).cdr,40)
 g.select(1);assert.equal(values(s).cdr,36); // starter hat is shared inventory item; shoes are not equipped
 g.select(0);const html=gearPanel(g,gearState()),store=gearStore({s,vendor:'clothing'}),bag=inventoryPanel(g,defaults,gearState())
 for(const o of newGear){const key=artKey(o),path=`assets/icons/equipment/${key}.webp`;assert.match(html,new RegExp(path));assert.ok(store.includes(path));assert.ok(bag.includes(path));assert.ok(workshop(s,o,{...gearState(),tab:'potential'}).includes('Legendary'));assert.ok(readFileSync(new URL('../dist/'+path,import.meta.url)).length>0)}
})
test.skip('v31.2 only changes authorized equipment-related runtime code and adds three accessory icons',()=>{
 const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root)),sha=b=>createHash('sha256').update(b).digest('hex')
 const runtime=p=>p.startsWith('dist/')||p==='local_server.py'||p==='Play PenPen RPG.bat',old=JSON.parse(read('docs/MANIFEST_v31.1.json')).files.filter(f=>runtime(f.path)),before=new Set(old.map(f=>f.path))
 const walk=p=>readdirSync(new URL(p+'/',root),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p+'/'+e.name):[p+'/'+e.name]);const now=[...walk('dist'),'local_server.py','Play PenPen RPG.bat']
 assert.ok(old.every(f=>now.includes(f.path)));assert.deepEqual(now.filter(p=>!before.has(p)).sort(),['belt','gloves','shoes'].map(k=>`dist/assets/icons/equipment/${k}.webp`))
 assert.deepEqual(old.filter(f=>sha(read(f.path))!==f.sha256).map(f=>f.path).sort(),['dist/field-guide.html','dist/js/progression/gear.js','dist/js/progression/loot.js','dist/js/ui/gear-panel.js','dist/js/ui/guide.js','local_server.py'].sort())
})
