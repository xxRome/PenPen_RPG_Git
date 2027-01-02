// v45.01 route map rework (xxRome-approved design, NSL Expansion chat,
// 2026-12-25): one liquid-glass panel, two categories.
// Bug 1 root cause: app.js's sheet click handler allowlisted only
// ['NE','CC','DT'] for line: actions — 'EW' was never added when EWL
// shipped (v43.00), so the East West Line tab click fell through every
// branch and did nothing at all. Bug 2: NSL had no route-map entry.
//
// REDESIGN (xxRome, 2026-12-26, route map chat): the stacked
// two-category panel is superseded by heading tabs (NEL/CCL/DTL/EWL/
// NSL/Airports, one tab at a time), vertical glass station rows, and
// DIRECT fast travel (data-do="fast:<id>", visited stations only)
// replacing the plan: "Set stop" flow for this menu. Pins below were
// updated where the design intentionally changed; world-data order,
// interchange, status and airport-ticket pins carry over. The new
// tab/fast-travel behaviour is pinned in tests/route-map-tabs.test.js.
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
const rowFor=(html,id)=>{
  const at=html.indexOf('data-do="stop:'+id+'"')
  return at<0?'':html.slice(Math.max(0,at-220),at)
}

test('v45.01: all five MRT lines render as heading tabs; NSL is present (redesign: tabs, not stacked rows)',()=>{
  const html=routePanel(fresh(),'NE')
  for(const label of ['NEL','CCL','DTL','EWL','NSL','Airports'])
    assert.ok(html.includes('>'+label+'<'),label)
  for(const code of ['NE','CC','DT','EW','NS','AP'])
    assert.ok(html.includes('data-do="tab:'+code+'"'),code)
  // Level ranges + boss progress come from world data, per line tab.
  const ne=routePanel(fresh(),'NE'),ns=routePanel(fresh(),'NS'),ew=routePanel(fresh(),'EW')
  assert.match(ne,/Lv\. 1–50/)
  assert.match(ne,/Bosses 0\/8/)
  assert.match(ns,/Lv\. 270–322/)
  assert.match(ns,/Bosses 0\/27/)
  assert.match(ew,/Lv\. 200–244/)
  assert.match(ew,/Bosses 0\/24/)
})

test('v45.01: every line tab lists its stations in world-data order',()=>{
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
  // The previously dead line: EWL tab carries both termini.
  const ew=routePanel(g,'EW')
  assert.ok(ew.includes('data-do="stop:79"')) // Pasir Ris EWL
  assert.ok(ew.includes('data-do="stop:101"')) // Jurong East EWL
  // NSL tab runs Jurong East NSL -> Marina South Pier NSL.
  const ns=routePanel(g,'NS')
  assert.ok(ns.indexOf('data-do="stop:103"')<ns.indexOf('data-do="stop:129"'))
})

test('v45.01: app.js handlers accept all tabs + fast travel (the dead-EWL root-cause fix, carried forward)',()=>{
  const app=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
  assert.match(app,/kind==='tab'&&\['NE','CC','DT','EW','NS','AP'\]\.includes\(i\)/)
  assert.match(app,/kind==='stop'/)
  assert.match(app,/kind==='airport'/)
  assert.match(app,/kind==='fast'&&g\.fastTravel\(\+i\)/)
})

test('v45.01: interchanges are ringed, current station highlighted, unreached dimmed with level',()=>{
  const g=fresh()
  const ns=routePanel(g,'NS')
  assert.match(rowFor(ns,103),/xchg/) // Jurong East NSL: transfer exit to EWL
  assert.match(rowFor(ns,125),/xchg/) // Dhoby Ghaut NSL: transfers to NEL + CCL
  const ne=routePanel(g,'NE')
  assert.match(rowFor(ne,6),/xchg/) // Dhoby Ghaut: codes span NE/NS/CC
  assert.match(rowFor(ne,13),/xchg/) // HarbourFront: NE/CC codes
  // Fresh save stands at Punggol Coast (route[0]): its row is "here".
  assert.match(rowFor(ne,route[0]),/st-here/)
  // An unreached NSL terminus is dimmed (locked) and still shows its level.
  assert.match(rowFor(ns,129),/st-locked/)
  assert.ok(ns.includes('Marina South Pier'))
  assert.ok(ns.includes('Lv. 322'))
})

test('v45.01: station detail — visited station offers direct Travel, unreached shows lock info (redesign: plan -> fast)',()=>{
  const g=fresh()
  // A visited, boss-cleared station selected: Travel (fast:) shows.
  g.s.stops={...g.s.stops,[0]:{...blankStop()},[8]:{...blankStop(),bossCleared:true}}
  const ne=routePanel(g,'NE',8)
  assert.ok(ne.includes('data-do="fast:8"'))
  assert.ok(ne.includes('Cleared'))
  // Unreached high-level station: level requirement, no Travel control.
  const ns=routePanel(g,'NS',129)
  assert.ok(ns.includes('Requires Lv. 322'))
  assert.ok(!ns.includes('data-do="fast:129"'))
  // Boss progress counts first-clears.
  const g2=fresh()
  g2.s.stops={...g2.s.stops,[103]:{...blankStop(),bossCleared:true}}
  assert.match(routePanel(g2,'NS'),/Bosses 1\/27/)
})

test('v45.01: airports tab — T3 hub + three destinations, status from s.routes, destinations have no direct travel',()=>{
  const g=fresh()
  const html=routePanel(g,'AP')
  assert.ok(html.includes('Changi Airport T3'))
  for(const code of ['PEN','HND','ICN','TPE','PVG'])assert.ok(html.includes('data-do="airport:'+code+'"'),code) // v58.00 authorized 2027-01-02: + PVG destination // v57.04: + TPE destination
  // Fresh save (T3 unreached): every destination Locked.
  assert.equal((html.match(/>Locked</g)??[]).length,5) // v58.00 authorized 2027-01-02: 5 destinations // v57.04: 4 destinations
  // T3 visited: destinations become Ticket required.
  g.s.stops={...g.s.stops,[T3_ID]:{...blankStop()}}
  const html2=routePanel(g,'AP')
  assert.equal((html2.match(/>Ticket required</g)??[]).length,5) // v58.00 authorized 2027-01-02: 5 destinations // v57.04: 4 destinations
  // Ticket-required detail names the price and the vendor.
  // v56.18: cards carry the level range (no more "via Changi
  // Airport T3" — flights are any-to-any) and PEN costs 200,000.
  const htmlT=routePanel(g,'AP',null,'PEN')
  assert.ok(htmlT.includes('George Town · Lv. 320–400'))
  assert.ok(htmlT.includes('200,000 Tuna'))
  assert.ok(htmlT.includes('Koo Jii'))
  // Ticket owned: that destination is Unlocked, the others unchanged.
  g.s.routes.pen=true
  const html3=routePanel(g,'AP',null,'PEN')
  assert.equal((html3.match(/>Unlocked</g)??[]).length,1)
  assert.equal((html3.match(/>Ticket required</g)??[]).length,4) // v58.00 authorized 2027-01-02: ICN / HND / TPE / PVG remain ticketed // v57.04: ICN / HND / TPE remain ticketed
  // Destination detail (v56.18: any-to-any, no via-T3 routing)
  // and offers NO travel action.
  assert.ok(html3.includes('George Town · Lv. 320–400'))
  assert.ok(html3.includes('Route unlocked'))
  assert.ok(!html3.includes('data-do="fly:'))
  // Redesign change: T3 itself IS a fast-travel target once visited —
  // the destinations still are not.
  assert.ok(html3.includes('data-do="fast:'+T3_ID+'"'))
  for(const id of [1000,2000,3000])assert.ok(!html3.includes('data-do="fast:'+id+'"'),id)
  // Hub detail explains the Koo Jii / Gate A1 flow.
  assert.ok(routePanel(g,'AP',null,'T3').includes('Koo Jii'))
})

test('v45.01: an MRT tab renders no airport cards and the Airports tab renders no station rows',()=>{
  const g=fresh()
  const ne=routePanel(g,'NE')
  assert.ok(!ne.includes('data-do="airport:'))
  assert.ok(ne.includes('data-do="stop:'))
  const ap=routePanel(g,'AP')
  assert.ok(!ap.includes('data-do="stop:'))
  assert.ok(ap.includes('data-do="airport:PEN"'))
})
