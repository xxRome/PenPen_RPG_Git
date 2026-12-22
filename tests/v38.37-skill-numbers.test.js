// v38.37 skill-numbers rework (xxRome, 2026-12-22/23):
// one numbers file per class in dist/js/skill-numbers/, Rate % scaling by
// in-game Skill Lv (1 on unlock + SP spent), class multipliers at 1.00.
import test from 'node:test'
import assert from 'node:assert/strict'
globalThis.Image=class{constructor(){this.naturalWidth=100;this.naturalHeight=100;this.complete=true}}
const {SKILL_NUMBERS,SKILL_EXTRA,skillModule,stageRow,CLASS_DAMAGE_MULTIPLIER,classMultiplier}=await import('../dist/js/skill-numbers/index.js')
const prog=await import('../dist/js/progression/progression.js')
const {Adventure}=await import('../dist/js/core/game.js')

test('numbers folder: one file per class, standard module fields',()=>{
  assert.equal(SKILL_NUMBERS.length,9)
  for(let id=0;id<9;id++)for(const slot of [6,0,1,2,3,4,5,7]){
    const m=skillModule(id,slot); assert.ok(m,`id${id} slot${slot} module`)
    assert.equal(m.slot,slot); assert.ok(m.key&&m.name&&m.type); assert.ok(Number.isInteger(m.unlock))
    assert.ok(Array.isArray(m.stages)&&m.stages.length>=4)
    if(![3,4,7].includes(slot)) assert.ok(m.rate>0,`id${id} slot${slot} rate`)
    for(const row of m.stages){ assert.ok('lines' in row||'value' in row||'distance' in row) }
  }
})
test('class multipliers all default 1.00',()=>{
  for(let id=0;id<9;id++){ assert.equal(CLASS_DAMAGE_MULTIPLIER[id],1); assert.equal(classMultiplier(id),1) }
})
test('Skill Lv = 1 + SP spent on unlock; locked has none; panel cap mapping',()=>{
  const g=new Adventure(null,()=>{},()=>.5); g.ensureLevel(150); g.select(0)
  let sp=prog.spell(g.s,0); assert.equal(sp.skillLv,1); assert.equal(sp.points,0); assert.equal(sp.cap,150)
  g.s.sharedBuild.learned={0:150}; sp=prog.spell(g.s,0)
  assert.equal(sp.skillLv,151); assert.equal(sp.points,sp.cap) // MAX state: points===cap, display 151 / 151
  const g1=new Adventure(null,()=>{},()=>.5); g1.ensureLevel(1); g1.select(0)
  assert.equal(prog.spell(g1.s,0).skillLv,0) // locked at Lv1
})
test('Rate calibration: Lv150 max Skill Lv reproduces the Rebalanced 35pct Lv150 % within 2%',async()=>{
  // Reference percents were the pre-rework Lv150 outputs until the
  // Rebalanced 35pct pass (2026-12-23) superseded the Lv150 calibration:
  // Rates are now anchored to the Lv100 reference build's DPM factor
  // table, and these Lv150 figures are the new Rates' outputs there,
  // pinned here against future drift.
  const ref={ '0,0':196.589517,'0,6':27.343427,'6,5':16350.187638,'8,1':475.637391,'2,1':72.252970,'7,6':268.993235 }
  for(const [key,oldPct] of Object.entries(ref)){
    const [id,slot]=key.split(',').map(Number)
    const g=new Adventure(null,()=>{},()=>.5); g.ensureLevel(150); g.select(id)
    g.s.sharedBuild.learned={[slot]:150}
    const pct=prog.spell(g.s,slot).percent
    assert.ok(Math.abs(pct-oldPct)/oldPct<0.02,`id${id} slot${slot}: ${pct} vs ${oldPct}`)
  }
})
test('stage rows drive lines/targets/range (numbers file = spell output)',()=>{
  for(const [id,slot,lv] of [[0,0,50],[6,5,150],[2,2,80],[8,0,20]]){
    const g=new Adventure(null,()=>{},()=>.5); g.ensureLevel(lv); g.select(id)
    const sp=prog.spell(g.s,slot),row=stageRow(id,slot,prog.rank(g.s,slot))
    assert.equal(sp.lines,row.lines); assert.equal(sp.range,row.range)
  }
})
test('EXTRA tables exist for rewired configs',()=>{
  assert.ok(SKILL_EXTRA[6].A_TABLE[7].pct===60) // Rebalanced 35pct: Glacier Heart tier-VII pct 45 -> 60
  assert.ok(SKILL_EXTRA[8].C_CD.length===7)
  assert.ok(SKILL_EXTRA[2].PURSUIT_TIERS.length===6)
})
