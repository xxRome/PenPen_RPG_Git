// v45.00 International airports: the travel system + the first 3
// Type D — Interior (Long) maps (pack: xxRome via the Changi Airport
// T3 Map chat, 2026-12-25, REVISED to Type D) — Koo Jii's route
// tickets (one-time purchases, permanent s.routes unlocks, prices
// are the T3 chat's balance calls), hub-and-spoke flying via T3,
// Penang (130) / Haneda (131) / Incheon (132) as 9600x800 safe hubs
// with per-map MEASURED floor constants, 5 themed PenPen shops per
// airport, wayfinding totems, free return gates and LOCKED city
// portals (Seoul / Tokyo / George Town — cities are a later phase).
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
   shops:[['pen-nasikandar',3640],['dfs',4225],['pen-cendol',4825],['pen-heritage',5425],['pen-souvenir',5980]]},
  {id:HND_ID,code:'HND',name:'Haneda Airport',bg:'haneda-airport',tier:62,floorTop:.845,city:'Tokyo',gateX:9050,
   // v49.08: depth-redo panorama — T3 floor model adopted (tier 62 / floorTop .845), whole grid re-measured
   shops:[['hnd-sushi',3700],['hnd-ramen',4270],['hnd-tea',4830],['hnd-sweets',5365],['hnd-souvenir',5915]]},
  {id:ICN_ID,code:'ICN',name:'Incheon International Airport',bg:'incheon-airport',tier:62,floorTop:.845,city:'Seoul',gateX:8900,
   // v49.08: depth-redo panorama — T3 floor model adopted (tier 62 / floorTop .845), whole grid re-measured
   shops:[['dfs',3645],['icn-kfood',4175],['icn-craft',4780],['icn-bingsu',5405],['icn-souvenir',5955]]}
]

test('v45.00: three Type D airports at country block roots, safe hubs off the campaign',()=>{
  assert.equal(activeMapIds.length,324) // v52.00: +52 international expansion (4 hubs + 48 rooms) // v50.00: +1 Tutorial Promenade (133) // v46.00: 128 + 11 hubs + 132 rooms
  assert.equal(activeMapIds.at(-1),3069) // v52.00: last active map is now Anapji room 4 (3069)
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
  assert.deepEqual(ROUTES.map(r=>[r.code,r.price]),[['PEN',50000],['HND',120000],['ICN',120000]])
  const g=new Adventure(saveAt(T3_ID,250,{tuna:200000}),()=>{},dice(11))
  at(g,2150,0) // Koo Jii // v45.02: station moved to the SIA check-in row
  assert.equal(g.node?.service,'t3-tickets')
  assert.ok(g.buyRoute('PEN'))
  assert.equal(g.s.tuna,150000)
  assert.equal(g.s.routes.pen,true)
  assert.equal(routeOwned(g.s,'PEN'),true)
  assert.equal(g.buyRoute('PEN'),false) // already owned — no double charge
  assert.equal(g.s.tuna,150000)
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
  const gate=new Adventure(saveAt(T3_ID,250,{tuna:200000}),()=>{},dice(19))
  at(gate,9200,-62) // v45.06: Gate A1 boarding node re-centred on the three-area panorama's painted gate (9200) and ON the tier
  assert.equal(gate.node?.name,'✈ Gate A1 · Boarding')
  assert.ok(gate.buyRoute('HND'))
  // Persistence: a JSON round-trip through restore() keeps the
  // route, and restore() sanitises tampered values to booleans.
  const raw=JSON.parse(JSON.stringify(g.s))
  restore(raw)
  assert.deepEqual(raw.routes,{pen:true,hnd:false,icn:false})
  const tampered=JSON.parse(JSON.stringify(g.s))
  tampered.routes={pen:'yes',hnd:1}
  restore(tampered)
  assert.deepEqual(tampered.routes,{pen:true,hnd:true,icn:false})
  const legacy=JSON.parse(JSON.stringify(g.s))
  delete legacy.routes
  restore(legacy)
  assert.deepEqual(legacy.routes,{pen:false,hnd:false,icn:false})
})

test('v45.00: flying — owned routes only, gate-side arrival, hub-and-spoke via T3',()=>{
  const g=new Adventure(saveAt(T3_ID,250,{tuna:500000}),()=>{},dice(23))
  at(g,2150,0) // v45.02
  assert.equal(g.flyTo(PEN_ID),false) // no ticket yet
  assert.ok(g.buyRoute('PEN'))
  assert.ok(g.flyTo(PEN_ID))
  assert.equal(g.s.stage,PEN_ID)
  assert.equal(g.player.x,9000) // beside the gate
  assert.equal(g.player.y,-62) // v45.05: ON the tier beside the gate (Part C) — PEN tier 62 since the v48.00 redo
  assert.equal(g.player.dir,-1) // facing left
  // Hub-and-spoke: no direct airport -> airport flights.
  assert.equal(g.flyTo(ICN_ID),false)
  assert.equal(g.s.stage,PEN_ID)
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

test('v45.00: return gate portal — free ride home through lock()/flyTo (v45.03)',()=>{
  for(const a of AIRPORTS){
    assert.equal(neighbor(a.id,3),T3_ID)
    assert.equal(lock(saveAt(a.id,250),3),'')
    const g=new Adventure(saveAt(a.id,250,{x:a.gateX}),()=>{},dice(29))
    at(g,a.gateX,-a.tier) // v45.05: the return gate stands on the tier now (Part C)
    assert.equal(g.portal?.name,'Return to Singapore — Changi T3')
    assert.ok(g.interact())
    assert.equal(g.s.stage,T3_ID)
    // v45.03: the portal ride delegates to flyTo — same Gate A1
    // landing as the menu return (was the x 405 generic left spawn).
    // v45.05: that landing is on the T3 tier beside the gate.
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

test('v45.00: five themed shops per airport at the pack positions, hints name them',()=>{
  for(const a of AIRPORTS){
    const z=stages[a.id]
    assert.deepEqual(z.nodes.map(n=>[n.shop,n.x,n.y]),a.shops.map(([shop,x])=>[shop,x,-a.tier]),a.code)
    for(const n of z.nodes)assert.ok(storefrontPhrase(n),a.code+' '+n.shop)
    // Shops are met only on the tier, not on the ground.
    const g=new Adventure(saveAt(a.id,250),()=>{},dice(37))
    at(g,a.shops[0][1],0)
    assert.equal(g.node,undefined)
    at(g,a.shops[0][1],-a.tier)
    assert.equal(g.vendor,a.shops[0][0])
  }
})

test('v45.00: local menus — items sell only at their own shop; DFS is the standard catalogue at 25%',()=>{
  const local=catalogue.filter(i=>i.shop)
  assert.equal(local.length,39) // 13 themed shops x 3 items (the 2 duty-free PenPens use 'dfs')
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
  const dfs=new Adventure(saveAt(ICN_ID,250,{tuna:100000}),()=>{},dice(47))
  at(dfs,3645,-62) // v49.08: ICN Duty Free at the depth-redo grid position
  assert.equal(dfs.vendor,'dfs')
  assert.equal(dfs.buy(bibimbap.id,1),false) // local menus stay local
  assert.equal(dfs.price('f0'),Math.max(1,Math.round(items.f0.price*.75))) // 25% duty-free
  assert.ok(dfs.buy('x0',1)) // the Grand Elixir still sells at airport DFS
})
