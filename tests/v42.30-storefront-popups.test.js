// v42.30 (xxRome, 2026-12-24): liquid-glass storefront proximity popups.
// Standing near the MIDDLE of a storefront/service building floats a
// frosted-glass "W to XXXX" popup above it (DOM overlay — backdrop-filter
// glass, the v41.19 Auto MT1 recipe; canvas cannot blur honestly). The
// pure logic lives in ui/storefront-hint.js: a phrase for every shop /
// service type in the game, and a nearest-wins proximity selection over
// the same ±95 centre window Adventure.at() uses, so the popup is up
// exactly when the (unchanged) interact key works at that storefront.
// app.js suppresses the objective line's "W · <name>" prompt for the
// node the popup covers, so the player sees one clean prompt.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages} from '../dist/js/core/data.js'
import {storefrontPhrase,nearestStorefront,storefrontTop,STOREFRONT_RANGE} from '../dist/js/ui/storefront-hint.js'

test('v42.30: every shop type maps to its popup phrase',()=>{
  assert.equal(storefrontPhrase({shop:'hp',name:'Hawker stall'}),'to Eat')
  assert.equal(storefrontPhrase({shop:'mp',name:'Drinks stall'}),'to Drink')
  assert.equal(storefrontPhrase({shop:'weapon',name:'PenPen Armoury'}),'to Buy Gear')
  assert.equal(storefrontPhrase({shop:'clothing',name:'Uniqlo'}),'to Buy Clothes')
})

test('v42.30: every service type maps to its popup phrase',()=>{
  assert.equal(storefrontPhrase({service:'rest',name:'Family Home'}),'to Go Home')
  assert.equal(storefrontPhrase({service:'rest',name:'Tampines Rest Area'}),'to Rest')
  assert.equal(storefrontPhrase({service:'rest',name:'Gardens by the Bay Conservatories',dome:true}),'to Rest')
  assert.equal(storefrontPhrase({service:'gear',name:'Enhancement Workshop'}),'to Enhance Gear')
  assert.equal(storefrontPhrase({service:'training',name:'Training Grounds'}),'to Train')
  assert.equal(storefrontPhrase({service:'board',name:'Adventure Board'}),'to View Quests')
})

test('v42.30: non-storefront nodes get no popup',()=>{
  assert.equal(storefrontPhrase(null),null)
  assert.equal(storefrontPhrase({shop:'hp',dest:3}),null) // travel nodes are not storefronts
  assert.equal(storefrontPhrase({code:'NE15',name:'Hougang Central'}),null) // transfer/station nodes
  assert.equal(storefrontPhrase({shop:'mystery'}),null)
  assert.equal(storefrontPhrase({service:'mystery'}),null)
  assert.equal(storefrontPhrase({}),null)
})

test('v42.30: every storefront node in the shipped game resolves to a phrase',()=>{
  let shops=0,services=0
  for(const z of stages){
    if(!z)continue // retired stage IDs leave holes in the array
    for(const n of z.nodes||[]){
      if(n.shop){shops++;assert.ok(storefrontPhrase(n),z.name+' shop '+n.shop+' must resolve')}
      else if(n.service){services++;assert.ok(storefrontPhrase(n),z.name+' service '+n.service+' must resolve')}
    }
  }
  // The shipped taxonomy: 19 hawker + 19 drinks + 18 armoury + 18
  // clothing stalls, and rest x3 / gear / training / board services.
  // v43.00: Expo EWL's safe hub adds one of each shop (78) and a
  // fourth rest service (7).
  // v43.11: Changi Airport T3 adds two shops (DFS, Travel PenPen's
  // Bags) and three services (Kopi, Lounge, Koo Jii's tickets).
  // v45.00: the three international airports add 15 shops (5 themed
  // PenPens each) and Gate A1's boarding node joins T3's services.
  assert.equal(shops,110) // v52.00: +4 Local Kitchens (one per expansion hub) // v46.00 adds one kitchen per hub
  assert.equal(services,76) // v52.00: +16 hub services (4 per expansion hub: passport / rest / Dungeon Bot / travel) // v50.00: +19 Tutorial Promenade station services (11 stations + 8 signboards) // four services per hub
  // v50.12 authorized 2026-12-27: Tutorial v2 strips the Promenade to 5 service nodes (instructor + Pen Ah + 3 signboards); the removed stations' 14 nodes are gone, 74 -> 60
})

test('v42.30: popup anchors above the drawn front — dome taller than the shop box',()=>{
  assert.equal(storefrontTop({dome:true}),234)
  assert.equal(storefrontTop({shop:'hp'}),196)
  assert.equal(storefrontTop({service:'board'}),196)
})

const zone={nodes:[
  {shop:'hp',name:'Hawker stall',x:1000,y:0},
  {shop:'mp',name:'Drinks stall',x:1300,y:0},
  {service:'board',name:'Adventure Board',x:2000,y:0},
  {code:'CC1',name:'Terminus',x:1000,y:-328},
]}
const at=(x,y=0,grounded=true)=>({x,y,grounded})

test('v42.30: proximity — centre window matches the interact window',()=>{
  assert.equal(STOREFRONT_RANGE,95)
  assert.equal(nearestStorefront(zone,at(1000))?.name,'Hawker stall')
  assert.equal(nearestStorefront(zone,at(1000-95))?.name,'Hawker stall') // edge is in
  assert.equal(nearestStorefront(zone,at(1000+95))?.name,'Hawker stall')
  assert.equal(nearestStorefront(zone,at(1000-96)),null) // just outside is out
  assert.equal(nearestStorefront(zone,at(1000+96)),null)
  assert.equal(nearestStorefront(zone,at(1600)),null) // between storefronts: nothing
})

test('v42.30: proximity — same level and grounded only',()=>{
  assert.equal(nearestStorefront(zone,at(1000,-328)),null) // tier above the stall: the station node there is not a storefront
  assert.equal(nearestStorefront(zone,at(2000,-164)),null) // wrong level for the board
  assert.equal(nearestStorefront(zone,at(1000,0,false)),null) // airborne: no popup
  assert.equal(nearestStorefront(zone,at(2000))?.name,'Adventure Board')
  assert.equal(nearestStorefront(null,at(1000)),null)
  assert.equal(nearestStorefront(zone,null),null)
})

test('v42.30: one popup at a time — nearest storefront wins an overlap',()=>{
  // Two storefronts close enough that both windows cover the player:
  // the nearer centre wins, and the result flips as the player crosses
  // the midpoint.
  const pair={nodes:[
    {shop:'hp',name:'Hawker stall',x:1000,y:0},
    {shop:'mp',name:'Drinks stall',x:1150,y:0},
  ]}
  assert.equal(nearestStorefront(pair,at(1060))?.name,'Hawker stall')
  assert.equal(nearestStorefront(pair,at(1090))?.name,'Drinks stall')
})
