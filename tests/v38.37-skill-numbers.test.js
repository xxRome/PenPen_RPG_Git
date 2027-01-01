// v38.37 skill-numbers rework (xxRome, 2026-12-22/23):
// one numbers file per class in dist/js/skill-numbers/, Rate % scaling by
// in-game Skill Lv (1 on unlock + SP spent), class multipliers at 1.00.
import test from 'node:test'
import assert from 'node:assert/strict'
globalThis.Image=class{constructor(){this.naturalWidth=100;this.naturalHeight=100;this.complete=true}}
const {SKILL_NUMBERS,skillModule,stageRow,CLASS_DAMAGE_MULTIPLIER,classMultiplier}=await import('../dist/js/skill-numbers/index.js')
const prog=await import('../dist/js/progression/progression.js')
const {Adventure}=await import('../dist/js/core/game.js')
const {CLASS_REGISTRY}=await import('../dist/js/classes/registry.js')

test('numbers folder: one file per class, standard module fields',()=>{
  assert.equal(SKILL_NUMBERS.length,CLASS_REGISTRY.length) // v54: one numbers entry per registered class — derived from CLASS_REGISTRY
  for(let id=0;id<9;id++)for(const slot of [6,0,1,2,3,4,5,7]){
    const m=skillModule(id,slot); assert.ok(m,`id${id} slot${slot} module`)
    assert.equal(m.slot,slot); assert.ok(m.key&&m.name&&m.type); assert.ok(Number.isInteger(m.unlock))
    assert.ok(Array.isArray(m.stages)&&m.stages.length>=4)
    if(![3,4,7].includes(slot)){ assert.ok(m.rate>0,`id${id} slot${slot} rate`); assert.ok(m.base>0,`id${id} slot${slot} base (40% base offset)`) }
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
test('v41.00 clean-numbers: module Base/Rate are the spec §5 whole-number table; anchors land at Skill Lv 100',async()=>{
  // Clean-numbers rescale (v41.00, xxRome 2026-12-23, spec §5): every
  // damaging module's Base %/Rate % are WHOLE numbers from the spec
  // table — the pre-v41 anchors x10 for Z/X/V/B (compensated by the new
  // Base Damage formula), and for D the 5s-of-ST burst budget (§6).
  // Skill % = Base + (Skill Lv - 1) x Rate, so the Skill Lv 100 anchor
  // is Base + 99 x Rate exactly. This test replaces the v38.37
  // base-offset calibration pin, whose fractional values it supersedes.
  // v41.04 (audit Item 1): slot-5 (D) rows recalibrated to the literal
  // delivered reading — cast total = 5.0 x delivered ST DPS at the
  // Lv100/max-SP reference; Z/X/V/B rows are the v41.00 table unchanged.
  // v41.07 (xxRome): Pinkypen's D row only — her cast is quantised by
  // street-object connections and the v41.04 sample was too small; pooled
  // sampling (460 casts) put her mean ratio at ~5.50 at the 2,619 anchor,
  // so the anchor is cut to 2,346 (960/14) to centre the multi-run MEAN
  // delivered cast on 5.0 x V DPS (verified: n=300 pooled mean 4.89).
  // v50.28 (xxRome, via skill-names chat): Ah Pen's slot-0 (X BananaRain)
  // row only — Base 574 -> 1148, Rate 9 -> 18 (damage deliberately
  // doubled; Skill Lv 100 anchor 1465% -> 2930%).
  // v50.29 (xxRome, via skill-names chat): CORRECTION — the doubling is
  // replaced by a 1.6x increase over the ORIGINAL row; whole numbers
  // cannot hit 1.6x exactly, so the row ships the closest fit that never
  // overshoots: Base 918, Rate 14 (anchor 2304% vs the 2344% target).
  // v50.31 (xxRome, via skill-names chat): MT1 balance pass — slot-0 (X)
  // rows only, for five classes: Ah Pen x3 (918/14 -> 2754/42, exact),
  // Kujipen x1.6 closest whole fit (111/2 -> 178/3), Penman x1.2
  // (248/5 -> 298/6), Pendy x1.1 with Rate held (250/3 -> 275/3),
  // Pengy x2.2 closest whole fit (209/3 -> 460/7). Pengu's X row
  // (729/12) is deliberately UNCHANGED — its pack change is lines x4
  // in the X module's X_LINES, not Base/Rate.
  // v50.39 (xxRome, via Skills Edit chat): Ah Pen's slot-1 (V
  // BananaPewPewPew) row only — Base 444 -> 1154, Rate 7 -> 18 (per-line
  // damage x2.6: x2 then x1.3; whole-number fit, Lv1 x2.599, Lv100 anchor
  // 2936 vs the exact 2956 target x2.582). Lines per hit halved in the
  // stage rows (4/4/6/8/9/12 -> 2/2/3/4/5/6, the 9 rounds up to 5) and the
  // stream fire rate cut x0.7 in ahpen-skills.js.
  // v50.46 (xxRome, via Skills Edit chat): Ah Pen's slot-1 row again —
  // Base 1154 -> 1443, Rate 18 -> 23 (per-line damage x1.25; whole-number
  // fit, Lv1 x1.250, Lv100 anchor x1.267 vs the exact 3670 target), with
  // the stream fire rate cut a further x0.8 (shot interval x1.25) in
  // ahpen-skills.js — sustained DPS x1.00 by design.
  // v52.07 (xxRome, via Skills Edit chat): THE NUMBERS PACK — every
  // damaging module is refitted to the rebalance framework (Z 100%/press
  // with a x1.25 finisher, MT1 2.5x / ST 5x / MT2 4x basic DPM, ulti =
  // 15x basic DPS per cast; fitted sheet rebalance-targets-v52). The
  // RATE RULE changes with it: Rate = exactly 0.5% of Base per SP,
  // FRACTIONAL, stored to 2 decimal places (the whole-number rate pin
  // below is superseded — a floored rate of 1 made small-base skills
  // grow up to 19x at max SP); Bases stay whole numbers. Per-stage row
  // base/rate overrides (same rule) carry the per-tier fits where a
  // dispatch layer weights the budget. The TABLE below is the new
  // module-level table.
  const TABLE={0:{6:[100,0.5],0:[445,2.23],1:[179,0.9],2:[200,1],5:[400,2]},
    1:{6:[100,0.5],0:[144,0.72],1:[195,0.98],2:[200,1],5:[400,2]},
    2:{6:[425,2.13],0:[444,2.22],1:[584,2.92],2:[200,1],5:[400,2]},
    3:{6:[108,0.54],0:[37,0.19],1:[97,0.49],2:[200,1],5:[400,2]},
    4:{6:[100,0.5],0:[486,2.43],1:[1116,5.58],2:[200,1],5:[400,2]},
    5:{6:[100,0.5],0:[45,0.23],1:[359,1.8],2:[200,1],5:[400,2]},
    6:{6:[100,0.5],0:[133,0.67],1:[467,2.34],2:[200,1],5:[400,2]},
    7:{6:[100,0.5],0:[234,1.17],1:[487,2.44],2:[200,1],5:[400,2]},
    8:{6:[100,0.5],0:[168,0.84],1:[239,1.2],2:[200,1],5:[400,2]}} // v56.41: every class's slot-5 (D) row is the universal ulti standard — Base 400 / Rate 2.00 (Skill Lv 100 anchor 598%/line); the per-class fitted D rows are superseded // v57.00: every class's slot-2 (B) row is likewise the universal MT2 standard — Base 200 / Rate 1.00 (Skill Lv 100 anchor 299%/line); the per-class fitted B rows are superseded (Rate is still exactly 0.5% of Base)
  for(let id=0;id<9;id++)for(const slot of [6,0,1,2,5]){
    const m=skillModule(id,slot),[base,rate]=TABLE[id][slot]
    assert.equal(m.base,base,`id${id} slot${slot} base`); assert.equal(m.rate,rate,`id${id} slot${slot} rate`)
    // v52.07: Bases whole; Rate is exactly 0.5% of Base to 2dp (was: both whole).
    assert.ok(Number.isInteger(m.base),`id${id} slot${slot} base whole`)
    assert.equal(m.rate,Math.round(0.005*m.base*100)/100,`id${id} slot${slot} rate = 0.5% of base (2dp)`)
  }
  // spell() consumes the table: spot pins of its derived percent at
  // Skill Lv 100 / 151 (spell percent is the stage-weighted value
  // spell() derives from the module, as in the retired calibration).
  const ref={ '0,0':[74.4178,87.1111] /* v52.07: recomputed from the fitted table (Ah Pen X row s6 base 56 / rate 0.28 over 8 budget lines, 9 delivered cols) */,'0,6':[74.75,87.5] /* v52.07: Z step-1 percent = (100 + SP x 0.5) / 2 lines */,'6,5':[598,700] /* v56.41: Pengu D on the universal standard — percent is the flat per-line 400 + (Skill Lv - 1) x 2 (598 at Skill Lv 100, 700 at 151); was the row-fitted 415.61/486.5 */,'8,1':[357.3002,418.2444],'2,1':[68.0242,79.7458],'7,6':[149.49,175.5] } // v52.07: all six anchors recomputed from the fitted numbers (spell percent at Skill Lv 100 / 151)
  for(const [key,[pct100,pct151]] of Object.entries(ref)){
    const [id,slot]=key.split(',').map(Number)
    const g=new Adventure(null,()=>{},()=>.5); g.ensureLevel(150); g.select(id)
    g.s.sharedBuild.learned={[slot]:99}
    const at100=prog.spell(g.s,slot).percent
    assert.ok(Math.abs(at100-pct100)/pct100<0.002,`id${id} slot${slot} spell@100: ${at100} vs ${pct100}`)
    g.s.sharedBuild.learned={[slot]:150}
    const at151=prog.spell(g.s,slot).percent
    assert.ok(Math.abs(at151-pct151)/pct151<0.002,`id${id} slot${slot} spell@151: ${at151} vs ${pct151}`)
  }
})
test('stage rows drive lines/targets/range (numbers file = spell output)',()=>{
  for(const [id,slot,lv] of [[0,0,50],[6,5,150],[2,2,80],[8,0,20]]){
    const g=new Adventure(null,()=>{},()=>.5); g.ensureLevel(lv); g.select(id)
    const sp=prog.spell(g.s,slot),row=stageRow(id,slot,prog.rank(g.s,slot))
    assert.equal(sp.lines,row.lines); assert.equal(sp.range,row.range)
  }
})
test('folded config tables live on the SKILLS modules (v50.38)',()=>{
  // v50.38: the old EXTRA tables were folded into the owning skills'
  // SKILLS modules — same values, read from their new homes.
  assert.ok(SKILL_NUMBERS[6]['3'].A_TABLE[7].pct===60) // Rebalanced 35pct: Cold Cold tier-VII pct 45 -> 60
  assert.ok(SKILL_NUMBERS[8]['7'].C_CD.length===7)
  assert.ok(SKILL_NUMBERS[2]['0'].PURSUIT_TIERS.length===6)
})
