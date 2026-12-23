import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {spell} from '../dist/js/progression/progression.js'
import {basicComboText,slotComboText} from '../dist/js/ui/hotbar.js'

// v36.7: standardised combo displays. Every combo skill shows
// current step / max steps, current = step that fires on the next press
// (1 at rest), max = the skill's own comboSteps length at that level.
const make=(id,level)=>{
  const g=new Adventure(null,()=>{},dice(71))
  if(id)g.select(id)
  g.s.level=level
  g.step(1/60,{}) // one frame so controllers sync their level snapshot
  return g
}
const steps=(g,slot)=>spell(g.s,slot).comboSteps?.length||0

test('basic combo readout at rest is 1/max for every combo class, max tracking level',()=>{
  const cases=[
    [0,1,'1/2'],[0,10,'1/3'],[0,20,'1/4'],          // Ah Pen
    [2,1,'1/4'],[2,10,'1/4'],[2,20,'1/4'],          // Kujipen // v41.04 (audit Item 3): tier I/II step counts raised to 4 (early-game Lv1 boss fix), so his readout max is 4 from Lv1
    [3,1,'1/2'],[3,9,'1/2'],[3,10,'1/3'],          // Scoopen
    [4,1,'1/2'],[4,9,'1/2'],[4,10,'1/3'],          // Penman
    [5,1,'1/3'],[5,150,'1/3'],                      // Pendy
    [6,1,'1/2'],[6,10,'1/3'],[6,20,'1/4'],          // Pengu
    [7,1,'1/2'],[7,10,'1/3'],[7,20,'1/4'],          // Pengy
  ]
  for(const [id,level,want] of cases){
    const g=make(id,level)
    assert.equal(basicComboText(g),want,`id ${id} Lv${level}`)
    assert.equal(steps(g,6),Number(want.split('/')[1]),`spell steps id ${id} Lv${level}`)
  }
  // Pinkypen (v36.8 kit): Z chain readout at rest.
  assert.equal(basicComboText(make(8,60)),'1/5')
  assert.equal(basicComboText(make(8,1)),'1/2')
  // Pen Ah keeps its designed counter string, ending in /max for its level.
  for(const [level,max] of [[1,2],[19,3],[20,4],[39,4],[40,4],[150,4]])
    assert.ok(basicComboText(make(1,level)).endsWith('/'+max),`Pen Ah Lv${level}`)
})

test('skill-slot combo readouts at rest cover every combo skill',()=>{
  const cases=[
    [1,1,0,''],[1,150,0,'1/2'],                  // Pen Ah Pink Crossfire
    [2,19,1,''],[2,20,1,'1/4'],[2,150,1,'1/4'],     // Kujipen Chaos Execution
    [4,1,0,''],[4,1,1,''],                    // Penman X and V
    [5,1,1,''],[5,150,1,'1/3'],                  // Pendy Crimson Embrace
    [6,1,0,''],[6,30,0,'1/3'],[6,60,0,'1/4'],   // Pengu Floe Rush (v38.28 pack ladder: III:3 stages, IV:4)
    [6,1,1,''],[6,150,1,'1/3'],                  // Pengu Yokozuna's Judgment
  ]
  for(const [id,level,slot,want] of cases)
    assert.equal(slotComboText(make(id,level),slot),want,`id ${id} Lv${level} slot ${slot}`)
  // Non-combo slots and classes stay blank.
  assert.equal(slotComboText(make(0,60),0),'')
  assert.equal(slotComboText(make(7,60),0),'')
  assert.equal(slotComboText(make(8,60),0),'1/2') // Psychic Grab: Grab -> Throw
  assert.equal(slotComboText(make(3,60),1),'')
})

test('readouts advance with the chain and wrap after the final step',()=>{
  // Penman basic: cast steps via the dream controller.
  const g=make(4,1)
  assert.equal(basicComboText(g),'1/2')
  assert.ok(g.dream.cast(6,{})!==false)
  assert.equal(basicComboText(g),'2/2')
  // Kujipen basic: twinFang.next is the standard next-step source.
  const k=make(2,20)
  assert.equal(basicComboText(k),'1/4')
  assert.equal(k.twinFang.next,1)
  // Pen Ah X chain counter mirrors its Z counter format.
  const p=make(1,60)
  assert.equal(slotComboText(p,0),'1/2')
})
