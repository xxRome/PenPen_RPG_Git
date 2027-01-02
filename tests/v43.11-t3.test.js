// v43.11 Changi Airport T3: the first Type C — Interior map (pack:
// xxRome via the Changi Airport T3 Map chat, 2026-12-25) — safe hub
// at stage 102 behind the Changi Airport EWL facade portal (locked
// until Changi first-clear), the measured floor model (tier 84, bg
// offset -84, one ghost platform), five NPC services (Koo Jii locked
// tickets, DFS duty-free, Kopi's exactly-two drinks, Travel PenPen
// Bags, Lounge paid rest) and the new Bags equip type (slot 7).
// v45.02: T3 rebuilt as Type D (9600 long, tier/offset 82/-82,
// platform 120 -> 9480, all positions per the redo pack table) —
// the geometry/position pins below carry v45.02 comments; every
// behaviour pin is unchanged from v43.11/v44.01/v45.00.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout,dice} from '../dist/js/core/data.js'
import {activeMapIds,campaign,lock,neighbor,displayName,lineSuffix} from '../dist/js/world/network.js'
import {T3_ID,T3_WORLD,T3_DRINKS,T3_LOUNGE,T3_DESTINATIONS,DFS_DISCOUNT,airportAttackPct,airportRegenPerSecond} from '../dist/js/world/t3.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {slots,BAG_SLOT,BAGS,bagShop,shop,sellsGear,pool,potentialValueOf,itemStats,price,createGear,template,kitStats,BAG_POTENTIAL_VALUES} from '../dist/js/progression/gear.js'
import {countryBags} from '../dist/js/progression/dungeon-numbers.js'
import {workshop,gearState} from '../dist/js/ui/gear-panel.js'
import {values,restore} from '../dist/js/progression/progression.js'
import {items} from '../dist/js/progression/supplies.js'
import {storefrontPhrase,storefrontTop} from '../dist/js/ui/storefront-hint.js'
import {zoneHpLine} from '../dist/js/ui/zone-hp.js'

const fresh=()=>new Adventure(null,()=>{},dice(43))
function saveAt(id,level,extra={}){
  const s=fresh().s
  return Object.assign(s,blankStop(),{stage:id,level,xp:0,x:1000,y:0,finished:true,returned:true,...extra})
}
const at=(g,x,y=0)=>{g.player.x=x;g.player.y=y;g.player.grounded=true;g.player.action=null;g.player.motion=null;return g}

test('v43.11: T3 is a Type C interior safe hub at stage 102, off the campaign',()=>{
  const z=stages[T3_ID]
  assert.ok(z)
  assert.equal(z.name,'Changi Airport T3')
  assert.equal(z.interior,true)
  assert.equal(z.safeHub,true)
  assert.deepEqual(z.mobs,[]);assert.equal(z.boss,null);assert.equal(z.target,0)
  assert.equal(z.length,9600);assert.equal(z.backgroundHeight,800) // v45.02: Type D redo — 4800 -> 9600
  assert.equal(z.bgGroundDrop,62) // v45.06: tier/offset 92 -> 62 (three-area panorama floor line, row 676)
  assert.ok(!campaign.includes(T3_ID))
  assert.equal(activeMapIds.length,456) // v58.00 authorized 2027-01-02: +66 China expansion (1 airport + 5 hubs + 60 rooms) // v57.04: +66 Taiwan expansion (1 airport + 5 hubs + 60 rooms) // v52.00: +52 international expansion (4 hubs + 48 rooms) // v50.00: +1 Tutorial Promenade (133) // v46.00: 128 + 11 hubs + 132 rooms
  assert.equal(activeMapIds.at(-1),5069) // v58.00 authorized 2027-01-02: last active map is now Great Wall room 4 (5069) // v57.04: was Taroko Gorge room 4 (4069)
  // No line suffix on an interior map's display name.
  assert.equal(lineSuffix(z),'')
  assert.equal(displayName(z),'Changi Airport T3')
  assert.equal(zoneHpLine(z),'Safe area')
})

test('v43.11: floor model — one continuous ghost tier, drop-through geometry',()=>{
  const m=layout(T3_ID)
  assert.deepEqual(m.platforms,[{x:120,y:-62,w:9360}]) // v45.06: tier 92 -> 62
  assert.equal(m.platforms[0].x,T3_WORLD.platformX)
  assert.equal(m.platforms[0].x+m.platforms[0].w,9480) // v45.02
  assert.deepEqual(m.spawns,[]);assert.deepEqual(m.coins,[]);assert.deepEqual(m.chests,[])
  // Player stands on the tier at y=-62 and on the ground at y=0 // v45.06: was -92
  // (the middle of the painted floor band).
  const g=new Adventure(saveAt(T3_ID,250),()=>{},dice(7))
  at(g,5240,-62)
  assert.equal(g.node?.shop,'bags') // Travel PenPen is on the tier
  at(g,5240,0)
  // v56.18 (xxRome): the airport waiver — the vertical interact
  // term is waived for nodes at airport stages, so the tier shops
  // are met from the ground too (was: node undefined here).
  assert.equal(g.node?.shop,'bags')
})

test('v43.11: facade portal lock — boss gate before Changi first-clear, open after',()=>{
  const exit=stages[78].exits.find(e=>e.t3)
  assert.deepEqual(exit,{x:3824,y:0,step:2,t3:true,dest:102,spawnX:3595,name:'Changi Airport T3'})
  assert.equal(neighbor(78,2),102)
  assert.equal(lock(saveAt(78,250),2),'Defeat Suitcase Golem')
  assert.equal(lock(saveAt(78,250,{bossCleared:true}),2),'')
  // The ride itself: standing at the facade with the clear rides in,
  // landing by the return portal; the return ride lands by the facade.
  const g=new Adventure(saveAt(78,250,{bossCleared:true,x:3824}),()=>{},dice(9))
  at(g,3824,0)
  assert.equal(g.portal?.name,'Changi Airport T3')
  assert.ok(g.interact())
  assert.equal(g.s.stage,102)
  assert.equal(g.player.x,315) // v49.09: arrival centred on the depth-redo door bank (was 200 in the v45.06 art)
  at(g,315,0) // v49.09: return portal centred on the door bank
  assert.equal(g.portal?.name,'Changi Airport EWL')
  assert.ok(g.interact())
  assert.equal(g.s.stage,78)
  assert.equal(g.player.x,3595) // facade spawnX
  // Without the clear the facade refuses.
  const locked=new Adventure(saveAt(78,250,{x:3824}),()=>{},dice(11))
  at(locked,3824,0)
  assert.equal(locked.interact(),false)
  assert.equal(locked.s.stage,78)
})

test('v43.11: NPC nodes — five services at the pack positions, hints name them',()=>{
  const z=stages[T3_ID]
  assert.deepEqual(z.nodes.map(n=>[n.x,n.y,n.shop||n.service]),[
    [3735,-62,'dfs'],[4520,-62,'t3-kopi'],[5240,-62,'bags'],[5925,-62,'t3-lounge'],[2150,0,'t3-tickets'],
    [9110,-62,'t3-tickets'] // v45.00: Gate A1 boarding node (same ticket service) // v45.06: all nodes re-centred on the three-area panorama's painted storefronts; Gate A1 node on the painted gate (9110), ON the tier
  ])
  assert.equal(z.nodes[4].label,'🎫 Koo Jii · Ticket Agent')
  assert.equal(z.nodes[5].label,'✈ Gate A1 · Boarding')
  assert.equal(storefrontPhrase(z.nodes[0]),'to Shop Duty-Free')
  assert.equal(storefrontPhrase(z.nodes[1]),'to Buy Drinks')
  assert.equal(storefrontPhrase(z.nodes[2]),'to Buy Bags')
  assert.equal(storefrontPhrase(z.nodes[3]),'to Rest in the Lounge')
  assert.equal(storefrontPhrase(z.nodes[4]),'to Book Flights')
  assert.equal(storefrontTop(z.nodes[0]),150)
  assert.equal(storefrontTop(z.nodes[4]),230)
  // Koo Jii is met on the ground; the shops only on the tier.
  const g=new Adventure(saveAt(T3_ID,250),()=>{},dice(13))
  at(g,2150,0);assert.equal(g.node?.service,'t3-tickets') // v45.02: Koo Jii at the SIA check-in row
  at(g,3735,-62);assert.equal(g.vendor,'dfs') // v45.06
  at(g,5240,-62);assert.equal(g.vendor,'bags') // v45.06
})

test('v43.11: Koo Jii ticket data — three destinations, all locked by design',()=>{
  assert.deepEqual(T3_DESTINATIONS.map(d=>d.code),['ICN','HND','PEN'])
})

test('v43.11: DFS duty-free — 25% off at the DFS vendor only, elixir exclusive',()=>{ // v44.01: discount 20% -> 25% (xxRome correction 2026-12-25)
  const g=new Adventure(saveAt(T3_ID,250,{tuna:100000}),()=>{},dice(17))
  at(g,3735,-62) // v45.06
  assert.equal(g.price('f0'),Math.max(1,Math.round(items.f0.price*(1-DFS_DISCOUNT))))
  assert.ok(g.buy('x0',1)) // the Duty-Free Grand Elixir sells here
  assert.equal(g.s.stock.x0,1)
  const before=g.s.tuna
  assert.ok(g.buy('f0',2))
  assert.equal(before-g.s.tuna,2*g.price('f0'))
  // At a town food stall the elixir is refused and prices are full.
  const town=new Adventure(saveAt(0,250,{tuna:100000}),()=>{},dice(19))
  const stall=town.zone.nodes.find(n=>n.shop==='hp')
  assert.ok(stall);at(town,stall.x,stall.y)
  assert.equal(town.vendor,'hp')
  assert.equal(town.price('f0'),items.f0.price)
  assert.equal(town.buy('x0',1),false)
  assert.equal(town.s.stock.x0,0)
})

test('v43.11: Kopi drinks — exactly two, buffs tick and apply',()=>{
  // v44.01 pins the xxRome-corrected values directly (2026-12-25):
  // 10,000 Tuna each, 300s duration (v43.11 shipped 300 / 120s);
  // DFS discount 25% (was 20%); Grand Elixir 1,000 Tuna (was 900).
  assert.equal(DFS_DISCOUNT,.25)
  assert.deepEqual(T3_DRINKS.map(d=>[d.price,d.seconds]),[[10000,300],[10000,300]])
  assert.equal(items.x0.price,1000)
  assert.equal(T3_DRINKS.length,2)
  assert.deepEqual(T3_DRINKS.map(d=>d.name),['Iced Matcha','Iced Latte'])
  const g=new Adventure(saveAt(T3_ID,250,{tuna:100000}),()=>{},dice(23)) // v44.01: drinks now cost 10,000 each (xxRome correction) — the fixture needs headroom for both
  at(g,4520,-62) // v45.06
  const base=g.baseDamage
  assert.ok(g.t3Drink('matcha'))
  assert.equal(g.s.airportBuffs.matcha,T3_DRINKS[0].seconds)
  assert.equal(airportRegenPerSecond(g.s),8)
  assert.ok(g.t3Drink('latte'))
  assert.equal(airportAttackPct(g.s),10)
  assert.ok(g.baseDamage>base)
  assert.equal(g.t3Drink('nope'),false)
  // Away from the Kopi PenPen the same call refuses.
  at(g,1000,-62);assert.equal(g.t3Drink('matcha'),false)
})

test('v43.11: Lounge rest — fee, full restore, Well Rested buff',()=>{
  const g=new Adventure(saveAt(T3_ID,250,{tuna:10000}),()=>{},dice(29))
  at(g,5925,-62) // v45.06
  g.s.hp=1;g.s.mp=0
  assert.ok(g.t3Rest())
  assert.equal(g.s.hp,g.maxHP);assert.equal(g.s.mp,g.maxMP)
  assert.equal(g.s.airportBuffs.well,T3_LOUNGE.seconds)
  assert.equal(airportAttackPct(g.s),15)
  assert.equal(airportRegenPerSecond(g.s),5)
  const poor=new Adventure(saveAt(T3_ID,250,{tuna:100}),()=>{},dice(31))
  at(poor,5925,-62);assert.equal(poor.t3Rest(),false) // v45.06
})

test('v43.11: Bags — slot 8th, pack stats verbatim, shop-only stock',()=>{
  assert.equal(slots.length,8)
  assert.equal(slots[BAG_SLOT],'Bag')
  // v58.05 authorized 2027-01-02: BAGS carry no jump field any more.
  assert.deepEqual(BAGS.map(b=>[b.level,b.attack,b.hp,b.moveSpeed,b.dropRate,b.tunaGain]),[
    [1,1,50,3,2,2],[300,5,300,6,5,5],[330,10,600,10,10,10],[360,15,1000,14,15,15]
  ])
  assert.ok(BAGS.every(b=>!('jump' in b)))
  assert.deepEqual(bagShop().map(t=>t.level),[1,300,330,360])
  assert.ok(bagShop().every(t=>t.slot===BAG_SLOT))
  // Town shops never stock bags.
  const s=saveAt(0,400)
  assert.ok(shop(s).every(t=>t.slot!==BAG_SLOT))
  assert.equal(sellsGear('clothing',bagShop()[0]),false)
  assert.equal(sellsGear('bags',bagShop()[0]),true)
})

test('v43.11: Bags — buy at Travel PenPen, equip, stats flow into values()',()=>{
  const s=saveAt(T3_ID,400,{tuna:10000000})
  const g=new Adventure(s,()=>{},dice(37))
  at(g,5240,-62) // v45.06
  const out=g.gearAction('buy',3) // PenPen Luggage
  assert.ok(out)
  const bag=g.s.gear.find(o=>o.slot===BAG_SLOT)
  assert.ok(bag)
  assert.equal(price(bag),1200000)
  const before=values(g.s)
  assert.ok(g.gearAction('equip',bag.id))
  const v=values(g.s)
  assert.equal(v.moveSpeed,14);assert.equal(v.jump,0) // v58.05 authorized 2027-01-02: bags grant no Jump
  assert.equal(v.dropRate,15);assert.equal(v.tunaGain,15)
  assert.equal(v.hp,before.hp+1000)
  assert.equal(v.attack,before.attack+15)
  // Level gate: a Lv250 hero cannot equip the Lv300+ bags.
  const low=saveAt(T3_ID,250,{tuna:10000000})
  const g2=new Adventure(low,()=>{},dice(41))
  at(g2,5240,-62) // v45.06
  g2.gearAction('buy',1) // Cabin Tote, Lv300
  const tote=g2.s.gear.find(o=>o.slot===BAG_SLOT)
  assert.equal(g2.gearAction('equip',tote.id),null)
  // The Lv1 plastic bag equips at Lv1 (the joke tier is intentional).
  const g3=new Adventure(saveAt(T3_ID,1,{tuna:1000}),()=>{},dice(43))
  at(g3,5240,-62) // v45.06
  g3.gearAction('buy',0)
  const plastic=g3.s.gear.find(o=>o.slot===BAG_SLOT)
  assert.ok(g3.gearAction('equip',plastic.id))
  assert.equal(values(g3.s).moveSpeed,3)
})

test('v43.11: Bag potential pool — no Damage%/Boss%, Attack % rare and single',()=>{
  for(let tier=0;tier<4;tier++){
    const o={slot:BAG_SLOT,level:300,potential:tier,lines:[]}
    const p=pool(o,tier)
    assert.ok(p.length>0)
    for(const k of p){
      assert.ok(!['damage','boss'].includes(k),'forbidden line '+k)
      assert.ok(potentialValueOf(o,k)>0)
    }
    assert.ok(p.includes('attack')) // the rare Attack % line exists
    assert.ok(p.filter(k=>k==='attack').length<p.filter(k=>k==='dropRate').length) // and is rare
    assert.ok(!p.includes('jump')) // v58.05 authorized 2027-01-02: Jump can never roll on a bag again
  }
  // Across many real reveals/rerolls (through operate, the live roll
  // path) a bag never holds duplicate Attack lines and never a
  // Damage/Boss line.
  const g=new Adventure(saveAt(T3_ID,400,{tuna:100000000,pien:100000}),()=>{},dice(53))
  at(g,5240,-62) // v45.06
  for(let i=0;i<40;i++){
    g.gearAction('buy',3)
    const bag=g.s.gear.at(-1)
    assert.ok(g.gearAction('reveal',bag.id))
    assert.ok(bag.lines.filter(k=>k==='attack').length<=1)
    assert.ok(!bag.lines.some(k=>k==='damage'||k==='boss'))
    assert.ok(!bag.lines.includes('jump')) // v58.05 authorized 2027-01-02
    for(let r=0;r<3;r++){
      if(g.gearAction('reroll',bag.id)&&bag.pending){
        assert.ok(bag.pending.filter(k=>k==='attack').length<=1)
        assert.ok(!bag.pending.includes('jump')) // v58.05 authorized 2027-01-02
        g.gearAction('accept',bag.id)
      }
    }
  }
})

test('v43.11: bag save round-trip — restore keeps the bag and its lines',()=>{
  const s=saveAt(T3_ID,400,{tuna:10000000})
  const g=new Adventure(s,()=>{},dice(47))
  at(g,5240,-62) // v45.06
  g.gearAction('buy',2)
  const bag=g.s.gear.find(o=>o.slot===BAG_SLOT)
  g.gearAction('equip',bag.id)
  const raw=JSON.parse(JSON.stringify(g.s))
  restore(raw)
  const kept=raw.gear.find(o=>o.slot===BAG_SLOT)
  assert.ok(kept)
  assert.equal(raw.profiles[raw.id].kit[BAG_SLOT],kept.id)
  assert.equal(itemStats(kept).flat.moveSpeed,10)
})

test('v58.05: legacy Bag Jump lines survive restore at full value; fresh bags have no Jump anywhere',()=>{
  const s=saveAt(T3_ID,400,{tuna:10000000})
  const g=new Adventure(s,()=>{},dice(59))
  at(g,5240,-62) // v45.06
  g.gearAction('buy',3) // PenPen Luggage
  const bag=g.s.gear.find(o=>o.slot===BAG_SLOT)
  g.gearAction('equip',bag.id)
  // A pre-v58.05 roll: two Jump lines at Epic, one ordinary line.
  bag.potential=1;bag.lines=['jump','jump','dropRate']
  const raw=JSON.parse(JSON.stringify(g.s))
  const loaded=new Adventure(raw)
  const kept=loaded.s.gear.find(o=>o.slot===BAG_SLOT)
  // Potential INTACT — valid() accepts the legacy Jump lines instead
  // of resetting the item to unrevealed.
  assert.equal(kept.potential,1)
  assert.deepEqual(kept.lines,['jump','jump','dropRate'])
  // The value still counts at the line level: BAG_POTENTIAL_VALUES
  // .jump stays readable, so the lines sum their Epic value (10 each).
  assert.equal(BAG_POTENTIAL_VALUES.jump[1],10)
  assert.equal(potentialValueOf(kept,'jump'),10)
  assert.equal(itemStats(kept).lines.jump,20)
  assert.equal(kitStats(loaded.s).lines.jump,20)
  // The panel renders them as Legacy lines (not in the current pool).
  assert.match(workshop(loaded.s,kept,{...gearState(),tab:'potential'}),/Legacy line/)
  // No Jump base remains: values().jump is a clean 0, never NaN.
  const v=values(loaded.s)
  assert.equal(v.jump,0);assert.ok(Object.values(v).every(Number.isFinite))
  // Idempotent: a second reload keeps the legacy lines too.
  const again=new Adventure(JSON.parse(JSON.stringify(loaded.s)))
  assert.deepEqual(again.s.gear.find(o=>o.slot===BAG_SLOT).lines,['jump','jump','dropRate'])
})

test('v58.05: a country Bag boots clean — no Jump, no NaN in values()',()=>{
  assert.ok(countryBags.every(b=>!('jump' in b)))
  const s=saveAt(T3_ID,720,{tuna:10000000})
  const g=new Adventure(s,()=>{},dice(61))
  const bag=createGear(g.s,template(BAG_SLOT,null,717,0)) // Blue Calico Satchel
  assert.ok(g.gearAction('equip',bag.id))
  const v=values(g.s)
  assert.ok(Object.values(v).every(Number.isFinite))
  assert.equal(v.jump,0)
  assert.equal(v.moveSpeed,19);assert.equal(v.tunaGain,26)
  assert.ok(!('jump' in itemStats(bag).flat))
})
