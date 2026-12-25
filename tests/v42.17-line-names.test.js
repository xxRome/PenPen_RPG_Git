// v42.17 (xxRome): every map's displayed name carries its line —
// "<Map Name> <LINE>" — via the display-layer helper displayName() in
// network.js. Canonical zone.name/area/street are untouched (record
// lookups, string comparisons and save data unaffected), so these pins
// cover the helper only: chain-correct suffix for every playable map,
// no double suffixes, and the duplicate-name station pairs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,route,circle,dtlWest,dtlEast,ewlMain,ewlHub,ewlChangi,nslMain,displayName,lineSuffix} from '../dist/js/world/network.js'

test('v42.17 every playable map displays exactly one line suffix from its own chain',()=>{
  for(const id of route)assert.equal(lineSuffix(stages[id]),'NEL','route id '+id)
  for(const id of circle)assert.equal(lineSuffix(stages[id]),'CCL','circle id '+id)
  for(const id of [...dtlWest,...dtlEast])assert.equal(lineSuffix(stages[id]),'DTL','dtl id '+id)
  // v43.00: the East West Line joins with its own EWL suffix.
  for(const id of [ewlHub,ewlChangi,...ewlMain])assert.equal(lineSuffix(stages[id]),'EWL','ewl id '+id)
  // v44.00: the North South Line joins with its own NSL suffix.
  for(const id of nslMain)assert.equal(lineSuffix(stages[id]),'NSL','nsl id '+id)
  stages.forEach((z,id)=>{
    if(!z)return
    // v43.11: interior maps (Changi Airport T3) carry NO line suffix —
    // "Changi Airport T3" is the full display name (lineSuffix()).
    if(z.interior||z.plane25d){assert.equal(displayName(z),z.name);return}
    const shown=displayName(z)
    assert.match(shown,/( NEL| CCL| DTL| EWL| NSL)$/,'id '+id+' ('+z.name+') lacks a line suffix') // v44.00: NSL added
    assert.doesNotMatch(shown,/(NEL|CCL|DTL|EWL|NSL) (NEL|CCL|DTL|EWL|NSL)$/,'id '+id+' has a double suffix') // v44.00: NSL added
    // Display layer only: the canonical name never gains the suffix.
    assert.equal(z.area,z.name)
    assert.equal(z.street,z.name)
  })
})

test('v42.17 duplicate-name stations disambiguate; already-suffixed names are unchanged',()=>{
  const byId=id=>displayName(stages[id])
  // Serangoon: NEL gains the suffix, CCL already carries it.
  assert.equal(byId(4),'Serangoon NEL')
  assert.equal(byId(38),'Serangoon CCL')
  // Dhoby Ghaut: NEL vs CCL.
  assert.equal(byId(6),'Dhoby Ghaut NEL')
  assert.equal(byId(42),'Dhoby Ghaut CCL')
  // MacPherson: CCL gains it, DTL already carries it.
  assert.equal(byId(20),'MacPherson CCL')
  assert.equal(byId(54),'MacPherson DTL')
  // Botanic Gardens: CCL gains it, DTL already carries it.
  assert.equal(byId(23),'Botanic Gardens CCL')
  assert.equal(byId(68),'Botanic Gardens DTL')
  // Promenade: CCL gains it, DTL already carries it.
  assert.equal(byId(16),'Promenade CCL')
  assert.equal(byId(62),'Promenade DTL')
  // HarbourFront: NEL gains it, CCL already carries it.
  assert.equal(byId(13),'HarbourFront NEL')
  assert.equal(byId(33),'HarbourFront CCL')
  // Chinatown: NEL gains it, DTL already carries it.
  assert.equal(byId(11),'Chinatown NEL')
  assert.equal(byId(47),'Chinatown DTL')
  // Little India: NEL gains it, DTL already carries it.
  assert.equal(byId(5),'Little India NEL')
  assert.equal(byId(65),'Little India DTL')
  // Spot-check the brief's examples.
  assert.equal(byId(9),'Punggol Coast NEL')
  assert.equal(byId(3),'Punggol NEL')
  assert.equal(byId(32),'Bayfront CCL')
  assert.equal(byId(63),'Bugis DTL')
  assert.equal(byId(59),'Tampines DTL')
  assert.equal(byId(0),'Hougang Village NEL')
  assert.equal(byId(1),'Hougang Central NEL')
})
