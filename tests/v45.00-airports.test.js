// v45.00 International airports: the travel system + the first 3
// Type D — Interior (Long) maps (pack: xxRome via the Changi Airport
// T3 Map chat, 2026-12-25, REVISED to Type D) — Koo Jii's route
// tickets (one-time purchases, permanent s.routes unlocks, prices
// are the T3 chat's balance calls), hub-and-spoke flying via T3,
// Penang (130) / Haneda (131) / Incheon (132) as 9600x800 safe hubs
// with per-map MEASURED floor constants, 5 themed PenPen shops per
// airport, wayfinding totems, free return gates and LOCKED city
// portals (Seoul / Tokyo / George Town — cities are a later phase).
//
// v56.18 SUPERSESSION NOTE (xxRome, 2026-12-31): hub-and-spoke is
// abolished (every airport flies to every airport), the return-gate
// portal exits are replaced by boarding gate nodes, tickets sell at
// any boarding gate, prices are xxRome's own (PEN 200k / ICN 1M /
// HND 3M), and airport nodes waive the vertical interact term. The
// assertions below track the new reality where they conflict; the
// dedicated pack pins live in tests/v56.18-airports-rework.test.js.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout,dice} from '../dist/js/core/data.js'
import {activeMapIds,campaign,lock,neighbor,displayName,lineSuffix} from '../dist/js/world/network.js'
import {T3_ID} from '../dist/js/world/t3.js'
import {PEN_ID,HND_ID,ICN_ID,ROUTES,routeOwned} from '../dist/js/world/airports.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {restore} from '../dist/js/progression/progression.js'
import {catalogue,items} from '../dist/js/progression/supplies.js'
import {storefrontPhrase} from '../dist/js/ui/storefront-hint.js'
import {zoneHpLine} from '../dist/js/ui/zone-hp.js'
import {cameraTarget} from '../dist/js/render/renderer.js'

const fresh=()=>new Adventure(null,()=>{},dice(43))
function saveAt(id,level,extra={}){
  const s=fresh().s
  return Object.assign(s,blankStop(),{stage:id,level,xp:0,x:1000,y:0,finished:true,returned:true,...extra})
}
const at=(g,x,y=0)=>{g.player.x=x;g.player.y=y;g.player.grounded=true;g.player.action=null;g.player.motion=null;return g}
const AIRPORTS=[
  {id:PEN_ID,code:'PEN',name:'Penang International Airport',bg:'penang-airport',tier:62,floorTop:.845,city:'George Town',gateX:8840,
   // v48.00: PEN full redo — T3 floor model (tier 62 / floorTop .845) and grid positions from the new three-area panorama
   // v49.08: depth-redo panorama — NK 3640, Souvenir 5980, Gate A4 8840 re-measured from the new art
   // v56.27: four-shop lineup — Duty Free and the Souvenir supply
   // shop are gone (Souvenir is a service node now); Heritage is
   // the Craft PenPen (vendor 'craft').
   // v56.29: five-store standing lineup — Duty Free returns at
   // 4225 as vendor 'dutyfree' (the alcohol-only shop).
   shops:[['pen-nasikandar',3640],['dutyfree',4225],['pen-cendol',4825],['craft',5425]]},
  {id:HND_ID,code:'HND',name:'Haneda Airport',bg:'haneda-airport',tier:62,floorTop:.845,city:'Tokyo',gateX:9050,
   // v49.08: depth-redo panorama — T3 floor model adopted (tier 62 / floorTop .845), whole grid re-measured
   // v56.27: Ramen PenPen removed; Sweets is the Craft PenPen.
   // v56.29: Duty Free at the old Ramen bay (4270, vendor
   // 'dutyfree'); Sweets becomes the Japanese Heritage PenPen.
   shops:[['hnd-sushi',3700],['dutyfree',4270],['hnd-tea',4830],['craft',5365]]},
  {id:ICN_ID,code:'ICN',name:'Incheon International Airport',bg:'incheon-airport',tier:62,floorTop:.845,city:'Seoul',gateX:8900,
   // v49.08: depth-redo panorama — T3 floor model adopted (tier 62 / floorTop .845), whole grid re-measured
   // v56.27: Duty Free removed; Traditional Craft is 'craft'.
   // v56.29: Duty Free returns at 3645 (vendor 'dutyfree');
   // Traditional Craft renamed Korean Heritage (still 'craft').
   shops:[['dutyfree',3645],['icn-kfood',4175],['craft',4780],['icn-bingsu',5405]]}
]

test('v45.00: three Type D airports at country block roots, safe hubs off the campaign',()=>{
  assert.equal(activeMapIds.length,456) // v58.00 authorized 2027-01-02: +66 China expansion (1 airport + 5 hubs + 60 rooms) // v57.04: +66 Taiwan expansion (1 airport + 5 hubs + 60 rooms) // v52.00: +52 international expansion (4 hubs + 48 rooms) // v50.00: +1 Tutorial Promenade (133) // v46.00: 128 + 11 hubs + 132 rooms
  assert.equal(activeMapIds.at(-1),5069) // v58.00 authorized 2027-01-02: last active map is now Great Wall room 4 (5069) // v57.04: was Taroko Gorge room 4 (4069)
  for(const a of AIRPORTS){
    const z=stages[a.id]
    assert.ok(z,a.code)
    assert.equal(z.name,a.name)
    assert.equal(z.interior,true);assert.equal(z.airport,true);assert.equal(z.safeHub,true)
    assert.deepEqual(z.mobs,[]);assert.equal(z.boss,null);assert.equal(z.target,0)
    assert.equal(z.length,9600);assert.equal(z.backgroundHeight,800)
    assert.equal(z.bg,a.bg)
    assert.ok(!campaign.includes(a.id))
    assert.equal(lineSuffix(z),'')
    assert.equal(displayName(z),a.name)
    assert.equal(zoneHpLine(z),'Safe area')
  }
})

test('v45.00: measured floor model per map — own tier/offset, one ghost tier 120 -> 9480',()=>{
  for(const a of AIRPORTS){
    const z=stages[a.id]
    assert.equal(z.bgGroundDrop,a.tier,a.code)
    assert.equal(z.tierY,a.tier,a.code)
    assert.equal(z.floorTop,a.floorTop,a.code)
    const m=layout(a.id)
    assert.deepEqual(m.platforms,[{x:120,y:-a.tier,w:9360}],a.code)
    assert.equal(m.platforms[0].x+m.platforms[0].w,9480)
    assert.deepEqual(m.spawns,[]);assert.deepEqual(m.coins,[]);assert.deepEqual(m.chests,[])
  }
  // T3 keeps its own constants — the airports did not reuse them.
  assert.equal(stages[T3_ID].bgGroundDrop,62) // v45.06: three-area panorama floor line (tier 62)
  assert.deepEqual(layout(T3_ID).platforms,[{x:120,y:-62,w:9360}]) // v45.06
})

test('v45.00: engine handles a 9600-wide map — camera clamp and player clamp',()=>{
  // cameraTarget is generic in length: at the far gate the camera
  // stops at length - view width, never beyond.
  assert.equal(cameraTarget({x:9500},1280,9600),9600-1280)
  assert.equal(cameraTarget({x:100},1280,9600),0)
  // load() clamps the player into the world: 9600 - 52.
  const g=new Adventure(saveAt(PEN_ID,250,{x:99999}),()=>{},dice(7))
  assert.equal(g.player.x,9600-52)
  const t3=new Adventure(saveAt(T3_ID,250,{x:99999}),()=>{},dice(7))
  assert.equal(t3.player.x,9600-52) // v45.02: T3 is 9600 wide now too
})

test('v45.00: route tickets — prices are the pack calls, Koo Jii sells, routes persist',()=>{
  // v56.18: prices are xxRome's own calls now (PEN 200k / ICN 1M / HND 3M).
  assert.deepEqual(ROUTES.map(r=>[r.code,r.price]),[['PEN',200000],['HND',3000000],['ICN',1000000],['TPE',6000000],['PVG',10000000]]) // v58.00 authorized 2027-01-02: + PVG 10M (xxRome's locked Step 3 ladder) // v57.04: + TPE 6M (xxRome's locked Step 3 ladder)
  const g=new Adventure(saveAt(T3_ID,250,{tuna:200000}),()=>{},dice(11))
  at(g,2150,0) // Koo Jii // v45.02: station moved to the SIA check-in row
  assert.equal(g.node?.service,'t3-tickets')
  assert.ok(g.buyRoute('PEN'))
  assert.equal(g.s.tuna,0)
  assert.equal(g.s.routes.pen,true)
  assert.equal(routeOwned(g.s,'PEN'),true)
  assert.equal(g.buyRoute('PEN'),false) // already owned — no double charge
  assert.equal(g.s.tuna,0)
  // Insufficient funds refuse cleanly.
  const poor=new Adventure(saveAt(T3_ID,250,{tuna:1000}),()=>{},dice(13))
  at(poor,2150,0) // v45.02
  assert.equal(poor.buyRoute('PEN'),false)
  assert.equal(poor.s.routes.pen,false)
  // Away from the ticket service the same call refuses.
  const away=new Adventure(saveAt(T3_ID,250,{tuna:200000}),()=>{},dice(17))
  at(away,1000,0)
  assert.equal(away.buyRoute('PEN'),false)
  // Gate A1's boarding node sells too (same service).
  const gate=new Adventure(saveAt(T3_ID,250,{tuna:4000000}),()=>{},dice(19))
  at(gate,9200,-62) // v45.06: Gate A1 boarding node re-centred on the three-area panorama's painted gate (9200) and ON the tier
  assert.equal(gate.node?.name,'✈ Gate A1 · Boarding')
  assert.ok(gate.buyRoute('HND'))
  // Persistence: a JSON round-trip through restore() keeps the
  // route, and restore() sanitises tampered values to booleans.
  const raw=JSON.parse(JSON.stringify(g.s))
  restore(raw)
  assert.deepEqual(raw.routes,{pen:true,hnd:false,icn:false,tpe:false,pvg:false}) // v58.00 authorized 2027-01-02: + pvg key // v57.04: + tpe key
  const tampered=JSON.parse(JSON.stringify(g.s))
  tampered.routes={pen:'yes',hnd:1}
  restore(tampered)
  assert.deepEqual(tampered.routes,{pen:true,hnd:true,icn:false,tpe:false,pvg:false}) // v58.00 authorized 2027-01-02: + pvg key // v57.04: + tpe key
  const legacy=JSON.parse(JSON.stringify(g.s))
  delete legacy.routes
  restore(legacy)
  assert.deepEqual(legacy.routes,{pen:false,hnd:false,icn:false,tpe:false,pvg:false}) // v58.00 authorized 2027-01-02: + pvg key // v57.04: + tpe key
})

test('v45.00: flying — owned routes only, gate-side arrival, hub-and-spoke via T3',()=>{
  const g=new Adventure(saveAt(T3_ID,250,{tuna:2000000}),()=>{},dice(23))
  at(g,2150,0) // v45.02
  assert.equal(g.flyTo(PEN_ID),false) // no ticket yet
  assert.ok(g.buyRoute('PEN'))
  assert.ok(g.flyTo(PEN_ID))
  assert.equal(g.s.stage,PEN_ID)
  assert.equal(g.player.x,9000) // beside the gate
  assert.equal(g.player.y,-62) // v45.05: ON the tier beside the gate (Part C) — PEN tier 62 since the v48.00 redo
  assert.equal(g.player.dir,-1) // facing left
  // v56.18: airport -> airport flights exist now, still
  // ticket-gated — and the ticket buys at PEN's own boarding gate.
  assert.equal(g.flyTo(ICN_ID),false) // no ICN ticket yet
  assert.equal(g.s.stage,PEN_ID)
  at(g,8840,-62) // PEN Gate A4 boarding node
  assert.equal(g.node?.service,'t3-tickets')
  assert.ok(g.buyRoute('ICN'))
  assert.ok(g.flyTo(ICN_ID))
  assert.equal(g.s.stage,ICN_ID)
  assert.equal(g.player.x,9000)
  assert.equal(g.player.y,-62)
  assert.equal(g.player.dir,-1)
  // The return flight is free and lands beside Gate A1 in T3
  // (v45.03: moved from the x 405 entrance-doors arrival), facing left.
  assert.ok(g.flyTo(T3_ID))
  assert.equal(g.s.stage,T3_ID)
  assert.equal(g.player.x,8900)
  assert.equal(g.player.y,-62) // v45.06: on the T3 tier beside Gate A1 (tier now 62)
  assert.equal(g.player.dir,-1)
  // A route never bought stays un-flyable.
  assert.equal(g.flyTo(HND_ID),false)
})

test('v56.18: return gate portals replaced by boarding gate nodes — no fly exits remain',()=>{
  for(const a of AIRPORTS){
    const z=stages[a.id]
    assert.equal(z.exits.some(e=>e.fly),false,a.code) // the step-3 fly exit is gone
    assert.equal(neighbor(a.id,3),-1,a.code)
    const node=z.nodes.find(n=>n.service==='t3-tickets')
    assert.ok(node,a.code)
    assert.equal(node.x,a.gateX,a.code) // on the tier at the painted gate,
    assert.equal(node.y,-a.tier,a.code) // exactly where the return gate stood
    assert.equal(node.name,'✈ '+z.airportProps.gateName+' · Boarding',a.code)
    // The node is the flight service; Singapore is a free menu
    // flight home, landing beside Gate A1 as returns always have.
    const g=new Adventure(saveAt(a.id,250,{x:a.gateX}),()=>{},dice(29))
    at(g,a.gateX,-a.tier)
    assert.equal(g.node?.service,'t3-tickets')
    assert.ok(g.flyTo(T3_ID))
    assert.equal(g.s.stage,T3_ID)
    assert.equal(g.player.x,8900)
    assert.equal(g.player.y,-62)
    assert.equal(g.player.dir,-1)
  }
})

test('v45.00: city portals — present at the doors, open to the matching hub',()=>{
  for(const a of AIRPORTS){
    const exit=stages[a.id].exits.find(e=>e.city)
    assert.deepEqual([exit.x,exit.y,exit.name],[250,0,a.city])
    assert.equal(lock(saveAt(a.id,250),2),'')
    const g=new Adventure(saveAt(a.id,250,{x:250}),()=>{},dice(31))
    at(g,250,0)
    assert.equal(g.portal?.city,true)
    assert.equal(g.interact(),true)
    assert.equal(g.s.stage,a.id+1)
  }
})

test('v45.00: shops per airport at the pack positions, hints name them (v56.27: four-shop lineup)',()=>{
  for(const a of AIRPORTS){
    const z=stages[a.id]
    // v56.18: the nodes list gains the boarding gate node — the
    // shop rows are the first five, in pack order.
    assert.deepEqual(z.nodes.filter(n=>n.shop).map(n=>[n.shop,n.x,n.y]),a.shops.map(([shop,x])=>[shop,x,-a.tier]),a.code)
    for(const n of z.nodes)assert.ok(storefrontPhrase(n),a.code+' '+(n.shop||n.service))
    // v56.18: the airport waiver — the vertical interact term is
    // waived for airport nodes, so shops are met from the ground
    // too; the horizontal ±120 still gates, and the tier still
    // works as before.
    const g=new Adventure(saveAt(a.id,250),()=>{},dice(37))
    at(g,a.shops[0][1],0)
    assert.equal(g.vendor,a.shops[0][0])
    at(g,a.shops[0][1]+121,0)
    assert.equal(g.node,undefined)
    at(g,a.shops[0][1],-a.tier)
    assert.equal(g.vendor,a.shops[0][0])
  }
})

test('v45.00: local menus — items sell only at their own shop; DFS is the standard catalogue at 25%',()=>{
  const local=catalogue.filter(i=>i.shop)
  // v56.27: the local catalogue is the 18-item kitchen standard —
  // 3 foods + 3 drinks per country, each tagged with its airport
  // Food/Drinks vendor (and its hub kitchen).
  // v56.29: +3 — the Duty Free alcohol items are shop-tagged too
  // (vendor 'dutyfree', the same at all three airports).
  assert.equal(local.length,34) // v58.01 authorized 2027-01-02: +1 Moutai (a61) in the shared dutyfree catalogue // v58.00 authorized 2027-01-02: +6 China kitchen items (a55-a60) on the same ladder // v57.04: +6 Taiwan kitchen items (a49-a54) on the same ladder
  assert.ok(local.every(i=>i.level===200))
  // K-Food at ICN: buy there, refused at HND's sushi bar and at DFS.
  const bibimbap=items[local.find(i=>i.shop==='icn-kfood').id]
  const g=new Adventure(saveAt(ICN_ID,250,{tuna:100000}),()=>{},dice(41))
  at(g,4175,-62) // v49.08: K-Food at the depth-redo grid position, on the T3-model tier
  assert.equal(g.vendor,'icn-kfood')
  assert.ok(g.buy(bibimbap.id,2))
  assert.equal(g.s.stock[bibimbap.id],2)
  const hnd=new Adventure(saveAt(HND_ID,250,{tuna:100000}),()=>{},dice(43))
  at(hnd,3700,-62)
  assert.equal(hnd.vendor,'hnd-sushi')
  assert.equal(hnd.buy(bibimbap.id,1),false)
  // v56.27: the intl Duty Free PenPens are removed — DFS lives at
  // T3 only now, so the DFS checks run there.
  // v56.29: the intl Duty Free PenPens are back, but as the NEW
  // alcohol-only 'dutyfree' vendor — the 'dfs' catalogue reseller
  // still lives at T3 only, so these checks still run there.
  const dfs=new Adventure(saveAt(T3_ID,250,{tuna:100000}),()=>{},dice(47))
  at(dfs,3640,-62) // T3 DFS PenPen
  assert.equal(dfs.vendor,'dfs')
  assert.equal(dfs.buy(bibimbap.id,1),false) // local menus stay local
  assert.equal(dfs.price('f0'),Math.max(1,Math.round(items.f0.price*.75))) // 25% duty-free
  assert.ok(dfs.buy('x0',1)) // the Grand Elixir still sells at airport DFS
})
