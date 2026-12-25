// v45.01 route map rework (xxRome-approved design, NSL Expansion chat,
// 2026-12-25): one liquid-glass panel, two categories.
// Bug 1 root cause: app.js's sheet click handler allowlisted only
// ['NE','CC','DT'] for line: actions — 'EW' was never added when EWL
// shipped (v43.00), so the East West Line tab click fell through every
// branch and did nothing at all. Bug 2: NSL had no route-map entry.
// The rework renders five uniform expandable line rows (NEL/CCL/DTL/
// EWL/NSL) with horizontal station strips sourced from network.js
// world data, plus a separate Airports category (T3 hub + ICN/HND/PEN
// cards) whose status is driven by the v45.00 s.routes ticket system
// — with NO direct travel from the route map.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stages,dice} from '../dist/js/core/data.js'
import {route,circle,dtlWest,dtlEast,ewlMain,ewlHub,ewlChangi,nslMain,displayName} from '../dist/js/world/network.js'
import {blankStop} from '../dist/js/world/journey.js'
import {Adventure} from '../dist/js/core/game.js'
import {routePanel} from '../dist/js/ui/guide.js'
import {T3_ID} from '../dist/js/world/t3.js'

const fresh=()=>new Adventure(null,()=>{},dice(71))
const dotFor=(html,id)=>html.match(new RegExp('<button class="sdot[^"]*" data-do="stop:'+id+'"'))?.[0]??''

test('v45.01: all five MRT lines render as uniform rows; NSL is present',()=>{
  const html=routePanel(fresh(),'NE')
  for(const name of ['North East Line','Circle Line','Downtown Line','East West Line','North South Line'])
    assert.ok(html.includes(name),name)
  for(const code of ['NE','CC','DT','EW','NS'])
    assert.ok(html.includes('data-do="line:'+code+'"'),code)
  // Level ranges + boss progress come from world data, per line.
  assert.match(html,/Lv\. 1–50 · Bosses 0\/8/)
  assert.match(html,/Lv\. 270–322 · Bosses 0\/27/)
  assert.match(html,/Lv\. 200–244 · Bosses 0\/24/)
})

test('v45.01: every line expands to a station strip in world-data order',()=>{
  const g=fresh()
  const strips={NE:route,CC:circle,DT:[...dtlWest,...dtlEast],EW:[ewlHub,ewlChangi,...ewlMain],NS:nslMain}
  for(const [code,ids] of Object.entries(strips)){
    const html=routePanel(g,code)
    let last=-1
    for(const id of ids){
      const at=html.indexOf('data-do="stop:'+id+'"')
      assert.ok(at>last,code+' station '+id+' ('+displayName(stages[id])+') in order')
      last=at
    }
  }
  // The previously dead line: EWL strip carries both termini.
  const ew=routePanel(g,'EW')
  assert.ok(ew.includes('data-do="stop:79"')) // Pasir Ris EWL
  assert.ok(ew.includes('data-do="stop:101"')) // Jurong East EWL
  // NSL strip runs Jurong East NSL -> Marina South Pier NSL.
  const ns=routePanel(g,'NS')
  assert.ok(ns.indexOf('data-do="stop:103"')<ns.indexOf('data-do="stop:129"'))
})

test('v45.01: app.js line handler accepts all five lines (the dead-EWL root-cause fix)',()=>{
  const app=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
  assert.match(app,/kind==='line'&&\['NE','CC','DT','EW','NS'\]\.includes\(i\)/)
  assert.match(app,/kind==='stop'/)
  assert.match(app,/kind==='airport'/)
})

test('v45.01: interchanges are ringed, current station highlighted, unreached dimmed with level',()=>{
  const g=fresh()
  const ns=routePanel(g,'NS')
  assert.match(dotFor(ns,103),/xchg/) // Jurong East NSL: transfer exit to EWL
  assert.match(dotFor(ns,125),/xchg/) // Dhoby Ghaut NSL: transfers to NEL + CCL
  const ne=routePanel(g,'NE')
  assert.match(dotFor(ne,6),/xchg/) // Dhoby Ghaut: codes span NE/NS/CC
  assert.match(dotFor(ne,13),/xchg/) // HarbourFront: NE/CC codes
  // Fresh save stands at Punggol Coast (route[0]): its dot is "here".
  assert.match(dotFor(ne,route[0]),/st-here/)
  // An unreached NSL terminus is dimmed (locked) and still shows its level.
  assert.match(dotFor(ns,129),/st-locked/)
  assert.ok(ns.includes('Marina South Pier'))
  assert.ok(ns.includes('Lv. 322'))
})

test('v45.01: station detail — reached station offers the travel prompt, unreached shows lock info',()=>{
  const g=fresh()
  // Home discovered + a visited station selected: Set stop (plan) shows.
  g.s.stops={...g.s.stops,[0]:{...blankStop()},[8]:{...blankStop(),bossCleared:true}}
  const ne=routePanel(g,'NE',8)
  assert.ok(ne.includes('data-do="plan:8"'))
  assert.ok(ne.includes('Cleared'))
  // Unreached high-level station: level requirement, no plan button.
  const ns=routePanel(g,'NS',129)
  assert.ok(ns.includes('Requires Lv. 322'))
  assert.ok(!ns.includes('data-do="plan:129"'))
  // Boss progress counts first-clears.
  const g2=fresh()
  g2.s.stops={...g2.s.stops,[103]:{...blankStop(),bossCleared:true}}
  assert.match(routePanel(g2,'NS'),/Bosses 1\/27/)
})

test('v45.01: airports category — T3 hub + three destinations, status from s.routes, no direct travel',()=>{
  const g=fresh()
  const html=routePanel(g,'NE')
  assert.ok(html.includes('Changi Airport T3'))
  for(const code of ['PEN','HND','ICN'])assert.ok(html.includes('data-do="airport:'+code+'"'),code)
  // Fresh save (T3 unreached): every destination Locked.
  assert.equal((html.match(/>Locked</g)??[]).length,3)
  // T3 visited: destinations become Ticket required.
  g.s.stops={...g.s.stops,[T3_ID]:{...blankStop()}}
  const html2=routePanel(g,'NE')
  assert.equal((html2.match(/>Ticket required</g)??[]).length,3)
  // Ticket-required detail names the price and the vendor.
  const htmlT=routePanel(g,'NE',null,'PEN')
  assert.ok(htmlT.includes('via Changi Airport T3'))
  assert.ok(htmlT.includes('50,000 Tuna'))
  assert.ok(htmlT.includes('Koo Jii'))
  // Ticket owned: that destination is Unlocked, the others unchanged.
  g.s.routes.pen=true
  const html3=routePanel(g,'NE',null,'PEN')
  assert.equal((html3.match(/>Unlocked</g)??[]).length,1)
  assert.equal((html3.match(/>Ticket required</g)??[]).length,2)
  // Destination detail routes via T3 and offers NO travel action.
  assert.ok(html3.includes('via Changi Airport T3'))
  assert.ok(html3.includes('Route unlocked'))
  assert.ok(!html3.includes('data-do="fly:'))
  assert.ok(!html3.includes('data-do="plan:1000"'))
  // Hub detail explains the Koo Jii / Gate A1 flow.
  assert.ok(routePanel(g,'NE',null,'T3').includes('Koo Jii'))
})

test('v45.01: collapsed panel (no line expanded) still renders every row + airports',()=>{
  const html=routePanel(fresh(),null)
  for(const code of ['NE','CC','DT','EW','NS'])assert.ok(html.includes('data-do="line:'+code+'"'),code)
  assert.ok(!html.includes('class="sdot'))
  assert.ok(html.includes('data-do="airport:PEN"'))
})
