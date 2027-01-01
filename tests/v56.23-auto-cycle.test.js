import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {unlock,types} from '../dist/js/progression/techniques.js'

// v56.23: the v41.19 Auto MT1 toggle becomes "Auto" and cycles
// OFF -> Basic -> MT1 -> ST -> OFF in hotbar DISPLAY order, skipping
// locked stops. THE TRAP this pack pins: display order is not the
// internal slot order — Basic is slot 6, MT1 is slot 0, ST is slot 1
// (types[] by internal slot), and MT2 (slot 2) is NOT a target.
test('Slot map: Basic=6, MT1=0, ST=1 by internal slot; unlocks 1/10/20',()=>{
  assert.deepEqual(types,['MT1','ST','MT2','Buff','Buff','AOE','Basic',undefined,'AOE']) // v56.39: slot 8 = capstone F (AOE); slot 7 mobility stays typeless
  assert.equal(unlock(6),1,'Basic unlocks at Lv1')
  assert.equal(unlock(0),10,'MT1 unlocks at Lv10')
  assert.equal(unlock(1),20,'ST unlocks at Lv20')
  assert.equal(unlock(8),400,'Capstone F unlocks at Lv400 (v56.39)')
})

const app=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')

test('Auto cycle: app.js registers exactly one virtual hold for the selected slot',()=>{
  assert.ok(app.includes('const AUTO_CYCLE=[6,0,1]'),'cycle follows display order Z -> X -> V (slots 6, 0, 1)')
  assert.ok(app.includes('pressSkill(slot,autoKeys,AUTO_KEY)'),'MT1/ST register through pressSkill with the autoKeys source (the v41.19 path)')
  // Basic cannot ride pressSkill: combat special() serves slots 0-5 only.
  // The virtual Basic hold registers the same 'attack' value a real Z
  // keydown puts in the key map, so held.attack drives it identically.
  assert.ok(app.includes("autoKeys.set(AUTO_KEY,'attack')"),'Basic registers the physical Z value in autoKeys')
  assert.ok(app.includes('autoLiveSlot===slot'),'a target change re-registers instead of keeping the old hold')
  assert.ok(app.includes("slot==null?'○ OFF':'● '+AUTO_NAMES[slot].toUpperCase()"),'state line names the current target')
  assert.ok(!app.includes('autoMT1=!autoMT1'),'the old boolean MT1-only toggle is gone')
})

test('Auto cycle: the click handler skips locked stops',()=>{
  // v57.01 (pin moved by design): the cycle body moved out of the
  // onclick into cycleAuto() so the T keybind runs the identical
  // step; the click now delegates to it.
  const click=app.slice(app.indexOf("$('autoMT1').onclick"),app.indexOf("$('objective').onclick"))
  assert.ok(click.includes('cycleAuto()'),'the click delegates to the shared cycleAuto()')
  const body=app.slice(app.indexOf('function cycleAuto'),app.indexOf('function heldAction'))
  assert.ok(body.includes('const order=[null,...AUTO_CYCLE]'),'cycle order is OFF, then AUTO_CYCLE')
  assert.ok(body.includes('while(order[i]!=null&&g.s.level<unlock(order[i]))'),'locked stops are skipped, never landed on')
})

test('Auto button HTML: label is just "Auto"; the state line carries the target',()=>{
  const btn=html.slice(html.indexOf('id="autoMT1"'),html.indexOf('</button>',html.indexOf('id="autoMT1"')))
  assert.ok(btn.includes('>Auto<'),'main label reads Auto')
  assert.ok(!btn.includes('>MT1<'),'no static MT1 row — MT1 is one stop of three now')
  assert.ok(btn.includes('id="autoMT1State"'),'the existing state line element is reused')
  assert.ok(btn.includes('○ OFF'),'starts OFF (session-only, never saved)')
})

// The exact held-input shapes app.js refresh() builds for each target
// from its registration (pressSkill flavours per class + the Z value).
// The virtual hold feeds the same flags a physical hold does, so these
// shapes ARE the auto behaviour at the game layer.
const shapes={
  basic:()=>({attack:true}),
  mt1:id=>[2,8].includes(id)?{heldSlot:0}:{acousticMT1:true,heldSlot:0},
  st:id=>id===2?{chaos:true,heldSlot:1}:[0,1,8].includes(id)?{barrage:true,heldSlot:1}:{acousticST:true,heldSlot:1},
}
function castsUnder(g,input,steps=300){
  const startMp=g.s.mp
  let minMp=startMp,seen=false
  for(let i=0;i<steps;i++){
    g.step(1/60,input)
    minMp=Math.min(minMp,g.s.mp)
    if(g.player.attack>0||g.kit?.state?.casts?.length)seen=true
  }
  return minMp<startMp||seen
}

test('Virtual Basic hold (held.attack) drives real casts for every class',()=>{
  for(let id=0;id<10;id++){
    const g=new Adventure(null)
    g.ensureLevel(150)
    g.select(id)
    assert.ok(castsUnder(g,shapes.basic()),'hero '+id+' cast Basic under the virtual Z hold')
  }
})

test('Virtual ST hold drives real casts for every class, incl. barrage/chaos/acoustic flavours',()=>{
  for(let id=0;id<10;id++){
    const g=new Adventure(null)
    g.ensureLevel(150)
    g.select(id)
    assert.ok(castsUnder(g,shapes.st(id)),'hero '+id+' cast ST under the virtual V hold')
  }
})

test('ST stays locked at Lv15 under the virtual hold; Basic already works at Lv1',()=>{
  for(let id=0;id<10;id++){
    const g=new Adventure(null)
    g.ensureLevel(15)
    g.select(id)
    const startMp=g.s.mp
    for(let i=0;i<120;i++)g.step(1/60,shapes.st(id))
    assert.equal(g.s.mp,startMp,'hero '+id+' spent no MP while ST is locked')
    assert.equal(g.player.attack,0,'hero '+id+' never entered a cast while ST is locked')
    const g1=new Adventure(null)
    g1.select(id)
    assert.equal(g1.s.level,1)
    assert.ok(castsUnder(g1,shapes.basic(),120),'hero '+id+' cast Basic at Lv1 (the cycle\'s first stop is never locked)')
  }
})
