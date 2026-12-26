// Route map redesign (xxRome, 2026-12-26): heading tabs exactly
// NEL/CCL/DTL/EWL/NSL/Airports, one tab visible at a time, full
// liquid-glass menu, and DIRECT fast travel (data-do="fast:<id>")
// for every station on all five MRT lines plus Changi Airport T3.
// Eligibility is VISITED ONLY (canFastTravel): a stop record unlocks
// Travel; unvisited stations expose no fast: control and show the
// lock reason. Airport destinations keep tickets + no direct travel.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stages,dice} from '../dist/js/core/data.js'
import {route,circle,dtlWest,dtlEast,ewlMain,ewlHub,ewlChangi,nslMain,canFastTravel} from '../dist/js/world/network.js'
import {blankStop} from '../dist/js/world/journey.js'
import {Adventure} from '../dist/js/core/game.js'
import {routePanel,routeTabForStage,ROUTE_TABS} from '../dist/js/ui/guide.js'
import {T3_ID} from '../dist/js/world/t3.js'
import {ROUTES,T3_RETURN_X} from '../dist/js/world/airports.js'

const fresh=()=>new Adventure(null,()=>{},dice(71))
const LINES={NE:route,CC:circle,DT:[...dtlWest,...dtlEast],EW:[ewlHub,ewlChangi,...ewlMain],NS:nslMain}
const ALL_IDS=[...route,...circle,...dtlWest,...dtlEast,ewlHub,ewlChangi,...ewlMain,...nslMain]
function visitAll(g){
  for(const id of [...ALL_IDS,T3_ID])g.s.stops[id]={...blankStop(),bossCleared:true}
  return g
}

test('route tabs: exactly the six heading tabs, in order, with xxRome labels',()=>{
  const html=routePanel(fresh(),'NE')
  assert.deepEqual(ROUTE_TABS.map(t=>t.label),['NEL','CCL','DTL','EWL','NSL','Airports'])
  assert.equal((html.match(/data-do="tab:/g)??[]).length,6)
  for(const code of ['NE','CC','DT','EW','NS','AP'])assert.ok(html.includes('data-do="tab:'+code+'"'),code)
  for(const label of ['>NEL<','>CCL<','>DTL<','>EWL<','>NSL<','>Airports<'])assert.ok(html.includes(label),label)
})

test('route tabs: only the selected tab stations render',()=>{
  const g=fresh()
  const ne=routePanel(g,'NE')
  assert.ok(ne.includes('data-do="stop:'+route[0]+'"'))
  assert.ok(!ne.includes('data-do="stop:'+nslMain[0]+'"'))
  assert.ok(!ne.includes('data-do="stop:'+circle[0]+'"'))
  const ns=routePanel(g,'NS')
  assert.ok(ns.includes('data-do="stop:'+nslMain[0]+'"'))
  assert.ok(!ns.includes('data-do="stop:'+route[0]+'"'))
  const ap=routePanel(g,'AP')
  assert.ok(!ap.includes('data-do="stop:'))
  assert.ok(ap.includes('Changi Airport T3'))
  // Unknown tab falls back to NEL rather than a blank panel.
  assert.ok(routePanel(g,'XX').includes('data-do="stop:'+route[0]+'"'))
})

test('route tabs: default tab derives from the current stage',()=>{
  assert.equal(routeTabForStage({stage:route[0]}),'NE')
  assert.equal(routeTabForStage({stage:circle[0]}),'CC')
  assert.equal(routeTabForStage({stage:dtlWest[0]}),'DT')
  assert.equal(routeTabForStage({stage:ewlMain[0]}),'EW')
  assert.equal(routeTabForStage({stage:nslMain[0]}),'NS')
  assert.equal(routeTabForStage({stage:T3_ID}),'AP')
  assert.equal(routeTabForStage({stage:ROUTES[0].id}),'AP')
})

test('fast travel: EVERY station of all five lines gets a fast: control once visited',()=>{
  const g=visitAll(fresh())
  g.s.stage=T3_ID // stand outside every line so no station is "here"
  for(const [code,ids] of Object.entries(LINES)){
    const html=routePanel(g,code)
    for(const id of ids)assert.ok(html.includes('data-do="fast:'+id+'"'),code+' station '+id)
  }
})

test('fast travel: fresh save exposes no fast: control anywhere and shows lock reasons',()=>{
  const g=fresh()
  for(const code of ['NE','CC','DT','EW','NS','AP']){
    const html=routePanel(g,code,null,'T3')
    assert.ok(!html.includes('data-do="fast:'),code)
  }
  const ns=routePanel(g,'NS',129)
  assert.ok(ns.includes('Requires Lv. 322'))
  assert.ok(ns.includes('Undiscovered — travel the line to reach this station.'))
})

test('fastTravel(): visited succeeds and changes stage; unvisited / same-stage / dungeon fail',()=>{
  const g=fresh()
  const start=g.s.stage
  assert.equal(g.fastTravel(20),false) // unvisited
  assert.equal(g.s.stage,start)
  g.s.stops[8]={...blankStop(),bossCleared:true}
  assert.equal(g.fastTravel(8),true)
  assert.equal(g.s.stage,8)
  assert.equal(g.fastTravel(8),false) // already here
  // From a dungeon stage: seed a visited target, stand in a dungeon.
  const dungeonId=stages.findIndex(z=>z&&z.dungeon)
  assert.ok(dungeonId>=0,'a dungeon stage exists')
  g.s.stops[0]={...blankStop()}
  g.s.stage=dungeonId;g.load()
  assert.equal(g.fastTravel(0),false)
  assert.equal(g.s.stage,dungeonId)
})

test('canFastTravel: visited-only rule and safety limits',()=>{
  const g=fresh()
  assert.equal(canFastTravel(g.s,8),false) // unvisited
  g.s.stops[8]={...blankStop()}
  assert.equal(canFastTravel(g.s,8),true) // visited: no home/campaign gates
  assert.equal(canFastTravel(g.s,g.s.stage),false) // current station
  const planeId=ROUTES[0].id
  g.s.stops[planeId]={...blankStop()}
  assert.equal(canFastTravel(g.s,planeId),false) // airport destinations are not fast-travel targets (tickets + fly via T3)
})

test('T3 fast travel: visited T3 shows fast:102 in Airports tab and lands beside Gate A1',()=>{
  const g=fresh()
  const apFresh=routePanel(g,'AP',null,'T3')
  assert.ok(!apFresh.includes('data-do="fast:'+T3_ID+'"'))
  assert.ok(apFresh.includes('Not reached yet'))
  g.s.stops[T3_ID]={...blankStop()}
  const ap=routePanel(g,'AP',null,'T3')
  assert.ok(ap.includes('data-do="fast:'+T3_ID+'"'))
  assert.equal(g.fastTravel(T3_ID),true)
  assert.equal(g.s.stage,T3_ID)
  assert.equal(g.s.x,T3_RETURN_X)
  assert.equal(g.s.y,-(stages[T3_ID].tierY??0))
})

test('airports: destinations expose no fast: controls even when visited + ticket owned',()=>{
  const g=visitAll(fresh())
  for(const r of ROUTES)g.s.stops[r.id]={...blankStop()}
  g.s.routes.pen=true
  const ap=routePanel(g,'AP',null,'PEN')
  for(const r of ROUTES)assert.ok(!ap.includes('data-do="fast:'+r.id+'"'),r.code)
  assert.ok(ap.includes('data-do="passport"'))
})

test('app.js handlers: tab, fast, stop and airport kinds are all wired',()=>{
  const app=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
  assert.match(app,/kind==='tab'&&\['NE','CC','DT','EW','NS','AP'\]\.includes\(i\)/)
  assert.match(app,/kind==='fast'&&g\.fastTravel\(\+i\)/)
  assert.match(app,/kind==='stop'/)
  assert.match(app,/kind==='airport'/)
  assert.match(app,/routeTabForStage\(g\.s\)/)
})
