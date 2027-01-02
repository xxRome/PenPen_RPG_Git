// v56.18 Airports rework (xxRome, 2026-12-31, via the Fixes and
// patches chat): hub-and-spoke abolished — every boarding gate node
// / Koo Jii at ANY airport flies to ANY airport (ticket-gated, SG
// free); the intl airports' return-flight portal exits are replaced
// by boarding gate nodes; unowned routes are buyable at ANY
// boarding node; ticket prices are xxRome's own (PEN 200,000 / ICN
// 1,000,000 / HND 3,000,000 Tuna); the flight menu lists each
// airport's recommended level range from the ROUTES range field;
// intl hubs chain Airport >< H1 >< H2 >< H3 >< H4 >< H5 >< Airport
// with exactly 2 portals per hub and counter-portal arrivals; the
// airport city portal still leads to the first hub only; and at
// airport stages the vertical interact term is waived for nodes
// (exits and all other stages unchanged).
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,dice} from '../dist/js/core/data.js'
import {T3_ID} from '../dist/js/world/t3.js'
import {PEN_ID,HND_ID,ICN_ID,TPE_ID,PVG_ID,AIRPORT_IDS,ROUTES,FLIGHT_DESTINATIONS,routeOwned} from '../dist/js/world/airports.js' // v58.00 authorized 2027-01-02: + PVG_ID
import {hubs} from '../dist/js/world/international.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {restore} from '../dist/js/progression/progression.js'
import {nearestStorefront} from '../dist/js/ui/storefront-hint.js'
import {routePanel} from '../dist/js/ui/guide.js'

const fresh=()=>new Adventure(null,()=>{},dice(43))
function saveAt(id,extra={}){
  const s=fresh().s
  return Object.assign(s,blankStop(),{stage:id,level:250,xp:0,x:1000,y:0,finished:true,returned:true,...extra})
}
const at=(g,x,y=0)=>{g.player.x=x;g.player.y=y;g.player.grounded=true;g.player.action=null;g.player.motion=null;g.player.upper=false;return g}
const COUNTRIES=[
  {airport:PEN_ID,hubs:[1001,1002,1003,1004,1005]},
  {airport:ICN_ID,hubs:[3001,3004,3005,3002,3003]},
  {airport:HND_ID,hubs:[2001,2004,2002,2005,2003]},
  {airport:TPE_ID,hubs:[4001,4002,4003,4004,4005]}, // v57.04: Taiwan chain joins the same airport-at-both-ends pattern
  {airport:PVG_ID,hubs:[5001,5002,5003,5004,5005]} // v58.00 authorized 2027-01-02: China chain joins the same pattern
]
const ALL_AIRPORTS=[T3_ID,PEN_ID,HND_ID,ICN_ID,TPE_ID,PVG_ID] // v58.00 authorized 2027-01-02: + PVG // v57.04: + TPE

test('v56.18: ticket prices are xxRome\'s, ranges ride on ROUTES, menu list is complete',()=>{
  assert.deepEqual(ROUTES.map(r=>[r.code,r.price,r.range]),[
    ['PEN',200000,[320,400]],['HND',3000000,[480,560]],['ICN',1000000,[400,480]],['TPE',6000000,[560,640]],['PVG',10000000,[640,720]]]) // v58.00 authorized 2027-01-02: + PVG 10M, range from the China hub data // v57.04: + TPE 6M, range from the Taiwan hub data
  // The ranges are the hub spans from the dungeon data files.
  for(const r of ROUTES){
    const hs=hubs.filter(h=>h.country===r.id)
    assert.equal(hs.length,5,r.code)
    assert.equal(Math.min(...hs.map(h=>h.level)),r.range[0],r.code)
  }
  assert.deepEqual(FLIGHT_DESTINATIONS.map(d=>[d.code,d.id]),[
    ['SIN',T3_ID],['PEN',PEN_ID],['ICN',ICN_ID],['HND',HND_ID],['TPE',TPE_ID],['PVG',PVG_ID]]) // v58.00 authorized 2027-01-02: menu gains PVG (range order puts it last) // v57.04: menu gains TPE (range order puts it last)
  assert.deepEqual(FLIGHT_DESTINATIONS[0].range,[1,320])
})

test('v56.18: no fly:true exits remain anywhere; intl airports keep only the city portal',()=>{
  for(const z of stages){
    if(!z)continue
    assert.equal((z.exits||[]).some(e=>e.fly),false,z.name)
  }
  for(const id of AIRPORT_IDS){
    const z=stages[id]
    assert.equal(z.exits.length,1,z.name)
    const city=z.exits[0]
    assert.equal(city.city,true,z.name)
    assert.equal(city.dest,id+1,z.name) // first hub only — unchanged
    assert.deepEqual([city.x,city.y],[250,0],z.name)
  }
})

test('v56.18: every intl airport has a boarding gate node on the tier at its gate',()=>{
  for(const id of AIRPORT_IDS){
    const z=stages[id],node=z.nodes.find(n=>n.service==='t3-tickets')
    assert.ok(node,z.name)
    assert.equal(node.y,-z.tierY,z.name)
    assert.equal(node.art,null,z.name)
    assert.equal(node.name,'✈ '+z.airportProps.gateName+' · Boarding',z.name)
    assert.ok(Math.abs(node.x-9000)<700,z.name) // at the painted gate, far right // v58.06 authorized 2027-01-02: TPE gate node re-centred to 9400 on the v4 panorama's painted GATE 25 doorway, so the far-right window widens <400 -> <700 around 9000 (other airports unchanged; max |x-9000| is now TPE's 400)
  }
})

test('v56.18: hub chains — exactly 2 portals per hub, airport at both ends of each country',()=>{
  for(const c of COUNTRIES){
    const seq=[c.airport,...c.hubs,c.airport]
    for(let i=0;i<c.hubs.length;i++){
      const z=stages[c.hubs[i]]
      assert.equal(z.exits.length,2,z.name)
      const[left,right]=z.exits
      assert.deepEqual([left.x,left.step,left.dest],[175,2,seq[i]],z.name)
      assert.deepEqual([right.x,right.step,right.dest],[3850,3,seq[i+2]],z.name)
      // portals.js resolves the board's level by destination name.
      assert.equal(left.name,stages[left.dest].name,z.name)
      assert.equal(right.name,stages[right.dest].name,z.name)
    }
  }
})

test('v56.18: hub chain is walkable end to end and back, arriving beside the counter-portal',()=>{
  for(const c of COUNTRIES){
    const g=new Adventure(saveAt(c.airport),()=>{},dice(7))
    // Airport -> H1 through the city portal (step ride): lands at
    // the hub's left portal, as arrivals always have.
    at(g,250,0)
    assert.equal(g.portal?.city,true)
    assert.ok(g.interact())
    assert.equal(g.s.stage,c.hubs[0])
    assert.equal(g.player.x,175)
    // Forward along the chain: every ride lands at the
    // destination's left (counter) portal, x175.
    for(let i=0;i<c.hubs.length;i++){
      at(g,3850,-88)
      assert.ok(g.interact(),stages[c.hubs[i]].name+' -> next')
      const dest=i<c.hubs.length-1?c.hubs[i+1]:c.airport
      assert.equal(g.s.stage,dest)
      if(dest!==c.airport)assert.equal(g.player.x,175)
      else assert.equal(g.player.x,460) // H5 -> airport: no counter-portal, generic spawn
    }
    // Back: city portal -> H1, then left portals walk the chain
    // home, landing at each hub's right (counter) portal, x3850.
    at(g,250,0)
    assert.ok(g.interact())
    assert.equal(g.s.stage,c.hubs[0])
    for(let i=c.hubs.length-1;i>=1;i--){
      // ride forward again to hub i, then take its left portal back
      const fwd=new Adventure(saveAt(c.hubs[i]),()=>{},dice(11))
      at(fwd,175,-88)
      assert.ok(fwd.interact(),stages[c.hubs[i]].name+' -> prev')
      assert.equal(fwd.s.stage,c.hubs[i-1])
      assert.equal(fwd.player.x,3850)
    }
    // H1's left portal returns to the airport, landing on the city
    // portal (the counter-portal that leads back to H1).
    const home=new Adventure(saveAt(c.hubs[0]),()=>{},dice(13))
    at(home,175,-88)
    assert.ok(home.interact())
    assert.equal(home.s.stage,c.airport)
    assert.equal(home.player.x,250)
  }
})

test('v56.18: flight matrix — any airport to any airport, ticket-gated, SG free',()=>{
  const owned={routes:{pen:true,hnd:true,icn:true,tpe:true,pvg:true}} // v58.00 authorized 2027-01-02: flight matrix owns PVG too // v57.04: flight matrix owns TPE too
  for(const from of ALL_AIRPORTS)for(const to of ALL_AIRPORTS){
    if(from===to)continue
    const g=new Adventure(saveAt(from,owned),()=>{},dice(17))
    assert.ok(g.flyTo(to),from+' -> '+to)
    assert.equal(g.s.stage,to)
    assert.equal(g.player.x,to===T3_ID?8900:9000)
    assert.equal(g.player.y,-62)
    assert.equal(g.player.dir,-1)
    // Without the route, intl destinations refuse; SG never does.
    const bare=new Adventure(saveAt(from),()=>{},dice(19))
    if(to===T3_ID)assert.ok(bare.flyTo(to),from+' -> SG is free')
    else{
      assert.equal(bare.flyTo(to),false,from+' -> '+to+' needs its ticket')
      assert.equal(bare.s.stage,from)
    }
    // Same-stage and non-airport origins refuse.
    const self=new Adventure(saveAt(from,owned),()=>{},dice(23))
    assert.equal(self.flyTo(from),false)
  }
  const hub=new Adventure(saveAt(1001,owned),()=>{},dice(29))
  assert.equal(hub.flyTo(PEN_ID),false) // flights depart airports only
  const town=new Adventure(saveAt(1,owned),()=>{},dice(31))
  assert.equal(town.flyTo(PEN_ID),false)
})

test('v56.18: unowned routes buyable at ANY boarding node, nowhere else',()=>{
  // At PEN's own gate, standing on the GROUND — the v56.18 waiver
  // reaches the tier node, and the purchase goes through.
  const g=new Adventure(saveAt(PEN_ID,{tuna:250000}),()=>{},dice(37))
  at(g,8840,0)
  assert.equal(g.node?.service,'t3-tickets')
  assert.ok(g.buyRoute('PEN'))
  assert.equal(g.s.tuna,50000)
  assert.equal(routeOwned(g.s,'PEN'),true)
  // At a PEN shop node the same call refuses (wrong service).
  const shop=new Adventure(saveAt(PEN_ID,{tuna:5000000}),()=>{},dice(41))
  at(shop,3640,-62)
  assert.equal(shop.node?.shop,'pen-nasikandar')
  assert.equal(shop.buyRoute('ICN'),false)
  // Koo Jii still sells, and Gate A1 still sells (v45 pins hold).
  const t3=new Adventure(saveAt(T3_ID,{tuna:1000000}),()=>{},dice(43))
  at(t3,2150,0)
  assert.ok(t3.buyRoute('ICN'))
  assert.equal(t3.s.tuna,0)
})

test('v56.18: airport waiver — nodes work from ground, tier and between; exits and other stages unchanged',()=>{
  // T3: Koo Jii (ground node) prompts from the tier; DFS (tier
  // node) prompts from the ground.
  const t3=new Adventure(saveAt(T3_ID),()=>{},dice(47))
  at(t3,2150,-62)
  assert.equal(t3.node?.service,'t3-tickets')
  at(t3,3735,0)
  assert.equal(t3.vendor,'dfs')
  // T3's EWL exit is NOT waived: from the tier it stays out of reach.
  at(t3,315,-62)
  assert.equal(t3.portal,undefined)
  at(t3,315,0)
  assert.ok(t3.portal)
  // PEN: the city portal is NOT waived either.
  const pen=new Adventure(saveAt(PEN_ID),()=>{},dice(53))
  at(pen,250,-62)
  assert.equal(pen.portal,undefined)
  at(pen,250,0)
  assert.equal(pen.portal?.city,true)
  // Horizontal range still gates at airports.
  at(pen,3640+121,0)
  assert.equal(pen.node,undefined)
  // A non-airport town keeps the standard ±30 vertical term.
  const tzi=stages.findIndex(z=>z&&!z.plane25d&&!z.airport&&z.id!==T3_ID&&z.nodes?.some(n=>n.shop&&!n.deck&&n.y===0))
  const tz=stages[tzi]
  assert.ok(tz,'a plain town zone with a ground shop')
  const tn=tz.nodes.find(n=>n.shop&&!n.deck&&n.y===0)
  const town=new Adventure(saveAt(tzi),()=>{},dice(59))
  at(town,tn.x,-62)
  assert.equal(town.node,undefined,tz.name)
  at(town,tn.x,0)
  assert.equal(town.vendor,tn.shop)
})

test('v56.18: storefront popup mirrors the waiver at airports only',()=>{
  const pen=stages[PEN_ID]
  const shopNode=pen.nodes.find(n=>n.shop==='pen-nasikandar')
  // Player on the ground under a tier shop: popup up (interact works).
  assert.equal(nearestStorefront(pen,{x:shopNode.x,y:0,grounded:true}),shopNode)
  const t3=stages[T3_ID]
  const kooJii=t3.nodes.find(n=>n.service==='t3-tickets'&&n.y===0)
  assert.equal(nearestStorefront(t3,{x:kooJii.x,y:-62,grounded:true}),kooJii)
  // Non-airport control: same geometry in a town shows nothing.
  const tz=stages.find(z=>z&&!z.plane25d&&!z.airport&&z.id!==T3_ID&&z.nodes?.some(n=>n.shop&&!n.deck&&n.y===0))
  const tn=tz.nodes.find(n=>n.shop&&!n.deck&&n.y===0)
  assert.equal(nearestStorefront(tz,{x:tn.x,y:-62,grounded:true}),null)
  assert.equal(nearestStorefront(tz,{x:tn.x,y:0,grounded:true}),tn)
})

test('v56.18: pre-existing save with routes owned boots at an airport and flies',()=>{
  const s=saveAt(PEN_ID,{routes:{pen:true,hnd:false,icn:true}})
  const raw=JSON.parse(JSON.stringify(s))
  restore(raw)
  assert.deepEqual(raw.routes,{pen:true,hnd:false,icn:true,tpe:false,pvg:false}) // v58.00 authorized 2027-01-02: restore() adds the new pvg key (false — unowned until bought) // v57.04: restore() adds the new tpe key (false — unowned until bought); the three legacy keys are untouched
  const g=new Adventure(raw,()=>{},dice(61))
  assert.equal(g.rejectedSave,false)
  assert.equal(g.s.stage,PEN_ID)
  assert.ok(g.flyTo(ICN_ID))
  assert.equal(g.flyTo(HND_ID),false) // never owned
  assert.ok(g.flyTo(T3_ID))
})

test('v56.18: Traveller PenPen travel and the route map copy survive the rework',()=>{
  const g=new Adventure(saveAt(1001),()=>{},dice(67))
  at(g,2800,-88)
  assert.equal(g.node?.service,'travel')
  assert.ok(g.travelHub(1002))
  assert.equal(g.s.stage,1002)
  at(g,2800,-88)
  assert.ok(g.travelHub(1000))
  assert.equal(g.s.stage,1000)
  assert.equal(g.player.x,460)
  // Route map Airports tab: corrected copy, ranges shown, and the
  // route map still offers no direct travel to intl airports.
  const map=new Adventure(saveAt(T3_ID),()=>{},dice(71))
  const html=routePanel(map,'AP',null,'HND')
  assert.ok(html.includes('Fly between any two airports'))
  assert.ok(html.includes('Lv. 480–560'))
  assert.ok(!html.includes('via Changi Airport T3'))
  assert.ok(!html.includes('Flights via Changi Airport T3 only'))
  assert.ok(!html.includes('data-do="fast:'+HND_ID+'"'))
})
