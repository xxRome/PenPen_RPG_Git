// Missing interchange pairs (xxRome, 2026-12-28 — held unpushed for a
// later bundle): Serangoon NE<->CC, MacPherson CC<->DT, Chinatown
// NE<->DT, Little India NE<->DT, Botanic Gardens CC<->DT.
// Rule (xxRome): every transfer totem stands on the FIRST elevated
// platform near the horizontal centre of the map, full 420-wide art
// contained in its Tier 1 segment.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout} from '../dist/js/core/data.js'

const PAIRS=[[4,38],[20,54],[11,47],[5,65],[23,68]]

test('held interchanges: all five pairs wired both ways as transfers',()=>{
  for(const [a,b] of PAIRS){
    for(const [from,to] of [[a,b],[b,a]]){
      const e=stages[from].exits.find(e=>e.dest===to)
      assert.ok(e,`${stages[from].name} -> ${stages[to].name} exit missing`)
      assert.equal(e.transfer,true)
      assert.equal(e.step,2)
      assert.equal(e.name,stages[to].name)
    }
  }
})

test('held interchanges: every totem on Tier 1 near centre, art contained in its segment',()=>{
  for(const [a,b] of PAIRS){
    for(const id of [a,b]){
      const e=stages[id].exits.find(e=>e.dest===(id===a?b:a))
      const plats=layout(id).platforms
      const tier1=Math.max(...plats.map(p=>p.y).filter(y=>y<0))
      assert.equal(e.y,tier1,`${stages[id].name} totem must sit on Tier 1`)
      assert.ok(Math.abs(e.x-2000)<=500,`${stages[id].name} totem near horizontal centre (x=${e.x})`)
      const seg=plats.find(p=>p.y===e.y&&e.x-210>=p.x&&e.x+210<=p.x+p.w)
      assert.ok(seg,`${stages[id].name} totem art [${e.x-210},${e.x+210}] fully inside a Tier 1 segment`)
    }
  }
})

test('held taxi: Marina South Pier NSL gains a one-way taxi to Changi Airport EWL',()=>{
  const z=stages[129]
  const taxi=z.exits.find(e=>e.taxi)
  assert.ok(taxi,'taxi exit missing at Marina South Pier')
  assert.deepEqual([taxi.x,taxi.y,taxi.step,taxi.dest,taxi.code,taxi.name],[3730,0,4,78,'CG2','Changi Airport EWL'])
  // One-way: Changi Airport EWL gains no exit back to 129.
  assert.ok(!stages[78].exits.some(e=>e.dest===129||e.name==='Marina South Pier NSL'),'taxi must stay one-way')
  // The terminus keeps its only chain exit (west to Marina Bay NSL).
  assert.equal(z.exits.find(e=>e.step===-1).name,'Marina Bay NSL')
})

test('held signs: Marina South Pier carries the two taxi/T3 wayfinding signs at 1/3 and 2/3',()=>{
  const signs=stages[129].infoSigns
  assert.ok(Array.isArray(signs)&&signs.length===2,'two info signs')
  assert.deepEqual(signs.map(s=>s.x),[1333,2667]) // 1/3 and 2/3 of the 4000-wide map
  assert.match(signs[0].top,/Taxi on the right/)
  assert.equal(signs[0].name,'Changi Airport EWL')
  assert.deepEqual(signs[0].chips,[['CG2','EW']])
  assert.match(signs[1].top,/Changi Airport T3/)
  assert.equal(signs[1].name,'Explore International Maps')
  // Signs are wayfinding only: no other zone gained info signs.
  assert.ok(Object.entries(stages).every(([id,z])=>!z||Number(id)===129||!z.infoSigns),'info signs only at Marina South Pier')
})

test('held interchanges: no totem overlaps another portal on the same level',()=>{
  for(const [a,b] of PAIRS){
    for(const id of [a,b]){
      const z=stages[id]
      const e=z.exits.find(e=>e.dest===(id===a?b:a))
      for(const other of z.exits){
        if(other===e||other.y!==e.y) continue
        assert.ok(Math.abs(other.x-e.x)>=420,`${z.name}: totem at ${e.x} too close to portal at ${other.x}`)
      }
    }
  }
})
