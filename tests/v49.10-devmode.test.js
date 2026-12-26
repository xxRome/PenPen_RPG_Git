// v49.10 DEV MODE overlay (xxRome via the Show international map
// airport backgrounds chat): backslash / pause-menu toggle, world-
// pixel mouse readout, drag ruler, 100px grid + floor/ceiling
// reference lines, per-map persistent user guides, click inspector
// with copyable readout. Overlay-only: off by default, the on/off
// flag is never persisted, and nothing here touches gameplay data.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {devMode,refLines,devTargets,pickTarget,formatReadout,loadGuides,saveGuides,toWorld} from '../dist/js/core/devmode.js'
import {stages} from '../dist/js/world/network.js'
import {T3_ID} from '../dist/js/world/t3.js'
import {PEN_ID,HND_ID,ICN_ID} from '../dist/js/world/airports.js'

test('v49.10: dev mode starts OFF and the flag is not persisted',()=>{
  assert.equal(devMode.on,false)
  const src=readFileSync(new URL('../dist/js/core/devmode.js',import.meta.url),'utf8')
  assert.ok(!/setItem\([^)]*devMode\.on/.test(src))
  assert.ok(!src.includes("localStorage.setItem('penpen.dev.on'"))
})

test('v49.10: reference lines — Type C floor/ceiling rows, Type D floor/front edge',()=>{
  assert.deepEqual(refLines(stages[T3_ID]),[{y:0,label:'floor row 676 · y=0'},{y:-462,label:'ceiling row 214 · y=-462'}])
  assert.deepEqual(refLines(stages[PEN_ID]),refLines(stages[T3_ID]))
  const hub=Object.values(stages).find(z=>z.plane25d)
  assert.deepEqual(refLines(hub),[{y:0,label:'floor row 1274 · y=0'},{y:176,label:'front edge row 1450 · y=176'}])
  assert.deepEqual(refLines(stages[0]),[{y:0,label:'floor · y=0'}])
})

test('v49.10: inspector targets cover nodes, portals, signs, partitions, gate',()=>{
  const t3=devTargets(stages[T3_ID])
  assert.ok(t3.some(t=>t.kind==='partition'&&t.id==='divider-glassdoor'&&t.x===3270))
  assert.ok(t3.some(t=>t.kind==='npc'&&t.id==='dfs'&&t.x===3735))
  assert.ok(t3.some(t=>t.kind==='portal'&&t.x===315))
  assert.ok(t3.some(t=>t.kind==='gate'&&t.x===9110))
  const pen=devTargets(stages[PEN_ID])
  assert.ok(pen.some(t=>t.kind==='partition'&&t.x===3305))
  assert.ok(pen.some(t=>t.kind==='sign'&&t.id==='sign-pen-city'&&t.x===650))
  // readout format matches xxRome's example shape
  assert.equal(formatReadout(pen.find(t=>t.kind==='partition'&&t.x===3305)),'partition divider-glassdoor x=3305') // v49.16 positions
  // v49.15: a partition with a dy reports it truthfully
  assert.equal(formatReadout(t3.find(t=>t.kind==='partition'&&t.x===3270)),'partition divider-glassdoor x=3270 dy=50') // v49.16 positions
  assert.equal(formatReadout(t3.find(t=>t.kind==='npc'&&t.id==='dfs')),'npc dfs x=3735 y=-62')
  // picking: nearest within tolerance, nothing far away
  assert.equal(pickTarget(t3,3275,-10)?.kind,'partition') // v49.16: door now at 3270
  assert.equal(pickTarget(t3,5000,300),null)
})

test('v49.10: guides persist per map in storage and round-trip',()=>{
  const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
  assert.deepEqual(loadGuides(storage,102),[])
  saveGuides(storage,102,[{a:'x',p:3230},{a:'y',p:-462}])
  saveGuides(storage,1000,[{a:'x',p:100}])
  assert.deepEqual(loadGuides(storage,102),[{a:'x',p:3230},{a:'y',p:-462}])
  assert.deepEqual(loadGuides(storage,1000),[{a:'x',p:100}])
  assert.deepEqual(loadGuides(storage,2000),[])
  saveGuides(storage,102,[]) // clearing one map leaves the others
  assert.deepEqual(loadGuides(storage,102),[])
  assert.deepEqual(loadGuides(storage,1000),[{a:'x',p:100}])
  // corrupt entries are filtered out
  mem.set('penpen.dev.guides.v1',JSON.stringify({7:[{a:'z',p:1},{a:'x',p:5}]}))
  assert.deepEqual(loadGuides(storage,7),[{a:'x',p:5}])
})

test('v49.10: screen->world conversion uses the renderer camera + floor',()=>{
  assert.deepEqual(toWorld({devCamX:3000,devFloor:700},50,650),{x:3050,y:-50})
  assert.deepEqual(toWorld(null,10,10),{x:10,y:10})
})

test('v49.13: overlay visibility — halo labels and dual-tone dark-core lines',()=>{
  const src=readFileSync(new URL('../dist/js/core/devmode.js',import.meta.url),'utf8')
  assert.ok(src.includes('strokeText')) // contrasting halo under every label
  assert.ok(src.includes('function devLabel'))
  assert.ok(src.includes('function dualLine'))
  assert.ok(src.includes("devLabel(c,String(gx)"))
  assert.ok(src.includes("devLabel(c,line.label"))
  assert.ok(!src.includes("c.fillStyle='rgba(160,225,255,.85)';c.fillText(String(gx)")) // old low-contrast label gone
})

test('v49.10: wiring — backslash toggle, pause-menu button, renderer hook',()=>{
  const app=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
  assert.ok(app.includes("e.key==='\\\\'"))
  assert.ok(app.includes("action('devmode','Dev Mode: '+((globalThis.__devMode?.on)?'On':'Off'))"))
  assert.ok(app.includes("act==='devmode'"))
  assert.ok(app.includes('attachDevMode('))
  const renderer=readFileSync(new URL('../dist/js/render/renderer.js',import.meta.url),'utf8')
  assert.ok(renderer.includes('drawDevOverlay(this,g,floor)'))
})
