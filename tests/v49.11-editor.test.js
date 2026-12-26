// v49.11 MAP EDITOR (xxRome via the Show international map airport
// backgrounds chat): Edit mode on top of dev mode — drag/add/remove
// placed things, mob count / spawn point / respawn tuning, all
// recorded as ops with three outputs (localStorage override applied
// at boot in this browser only, a zip of anchored-patched source
// files stamped with the base version, and a copy-paste export
// block). With no ops stored, every hook is a no-op.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {editorTargets,resolveRef,applyOpsToZone,loadEditorOps,saveEditorOps,patchSourceFile,replaceOnce,buildZip,crc32,formatExportBlock,applyBootOverrides,loadPanelPos,savePanelPos,vertOf,EDITOR_KEY} from '../dist/js/core/editor.js'
import {mergeSpawnOps,mobMaxFor,respawnWait,MAP_MOB_MAX} from '../dist/js/world/mob-spawns.js'
import {stages} from '../dist/js/world/network.js'
import {T3_ID} from '../dist/js/world/t3.js'
import {PEN_ID} from '../dist/js/world/airports.js'
import {layout} from '../dist/js/core/data.js'

const clone=o=>JSON.parse(JSON.stringify(o))

test('v49.11: editor targets resolve and ops move/remove against the real zone data',()=>{
  const z=clone(stages[T3_ID]);z.t3Props=stages[T3_ID].t3Props // props are shared refs in the clone fallback
  const zone=JSON.parse(JSON.stringify(stages[T3_ID]))
  const targets=editorTargets(zone,102)
  const dfs=targets.find(t=>t.kind==='npc'&&t.id==='dfs')
  assert.equal(dfs.x,3735)
  applyOpsToZone(zone,102,[{t:'move',map:102,kind:'npc',id:'dfs',occ:0,x:3800,y:-62,fromX:3735,fromY:-62}])
  assert.equal(zone.nodes.find(n=>n.shop==='dfs').x,3800)
  applyOpsToZone(zone,102,[{t:'remove',map:102,kind:'partition',id:'divider-glassdoor',occ:0,fromX:3200,fromY:0}])
  assert.equal(zone.t3Props.partitions.length,1)
  assert.equal(zone.t3Props.partitions[0].x,6465) // v49.16 positions
  applyOpsToZone(zone,102,[{t:'prop',map:102,art:'pen-dfs',x:100,y:0,h:120}])
  assert.deepEqual(zone.__edProps,[{art:'pen-dfs',x:100,y:0,h:120}])
  // two t3-tickets nodes stay distinct via occ
  const tickets=editorTargets(zone,102).filter(t=>t.id==='t3-tickets')
  assert.equal(tickets.length,2)
  assert.notEqual(tickets[0].obj,tickets[1].obj)
})

test('v49.11: ops storage round-trips; boot override applies in-browser only',()=>{
  const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)}
  saveEditorOps(storage,{base:'v49.11',ops:[{t:'move',map:102,kind:'npc',id:'dfs',occ:0,x:1,y:-62,fromX:3735,fromY:-62}]})
  assert.equal(loadEditorOps(storage).ops.length,1)
  globalThis.window={localStorage:storage}
  try{
    const fake={102:clone(stages[T3_ID])}
    fake[102]=JSON.parse(JSON.stringify(stages[T3_ID]))
    applyBootOverrides(fake)
    assert.equal(fake[102].nodes.find(n=>n.shop==='dfs').x,1)
    // the real stages are untouched by the fake run
    assert.equal(stages[T3_ID].nodes.find(n=>n.shop==='dfs').x,3735)
  }finally{delete globalThis.window}
})

test('v49.11: spawn ops merge — add appends, delete removes the matching point',()=>{
  const base=[{x:100,y:0,left:40,right:160,elite:false},{x:300,y:0,left:240,right:360,elite:false}]
  const added=mergeSpawnOps(base,[{t:'spawnadd',map:1,x:500,y:0}])
  assert.equal(added.length,3);assert.equal(added[2].__ed,true)
  const removed=mergeSpawnOps(base,[{t:'spawndel',map:1,x:100,y:0}])
  assert.deepEqual(removed.map(s=>s.x),[300])
  assert.equal(mergeSpawnOps(base,[]),base)
  // live layout is unchanged with no registry set
  assert.equal(layout(1).spawns.length,43)
})

test('v49.11: mob hooks are no-ops by default and honour the registry',()=>{
  assert.equal(mobMaxFor(1),MAP_MOB_MAX[1])
  assert.equal(respawnWait(false),4);assert.equal(respawnWait(true),30)
  globalThis.__editorMobMax={1:50};globalThis.__editorTimerMult=2
  try{assert.equal(mobMaxFor(1),50);assert.equal(respawnWait(false),8)}
  finally{delete globalThis.__editorMobMax;delete globalThis.__editorTimerMult}
})

test('v49.11: source patching — anchored moves in airports.js / t3.js / mob-spawns.js',()=>{
  const airports=readFileSync(new URL('../dist/js/world/airports.js',import.meta.url),'utf8')
  let r=patchSourceFile('dist/js/world/airports.js',airports,[{t:'move',map:PEN_ID,kind:'npc',id:'pen-nasikandar',occ:0,x:3700,y:-62,fromX:3640,fromY:-62}])
  assert.equal(r.applied.length,1);assert.ok(r.text.includes("{shop:'pen-nasikandar',x:3700"))
  r=patchSourceFile('dist/js/world/airports.js',airports,[{t:'move',map:PEN_ID,kind:'partition',id:'divider-glassdoor',occ:1,x:6500,y:0,fromX:6545,fromY:0}])
  assert.equal(r.applied.length,1);assert.ok(r.text.includes("{x:6500,art:'divider-glassdoor'}"))
  const t3=readFileSync(new URL('../dist/js/world/t3.js',import.meta.url),'utf8')
  r=patchSourceFile('dist/js/world/t3.js',t3,[{t:'move',map:102,kind:'npc',id:'dfs',occ:0,x:3800,y:-62,fromX:3735,fromY:-62},{t:'move',map:102,kind:'portal',id:'Changi Airport EWL',occ:0,x:400,y:0,fromX:315,fromY:0}])
  assert.equal(r.applied.length,2);assert.ok(r.text.includes("{shop:'dfs',x:3800"));assert.ok(r.text.includes('x:400,y:0,step:-1'))
  const ms=readFileSync(new URL('../dist/js/world/mob-spawns.js',import.meta.url),'utf8')
  r=patchSourceFile('dist/js/world/mob-spawns.js',ms,[{t:'mobmax',map:1,from:43,to:50},{t:'timermult',from:1,to:1.5}])
  assert.equal(r.applied.length,2);assert.ok(/^\s*1:50,/m.test(r.text));assert.ok(r.text.includes('SPAWN_TIMER_MULTIPLIER=1.5'))
  // an unanchorable op is skipped, never silently dropped
  r=patchSourceFile('dist/js/world/airports.js',airports,[{t:'move',map:PEN_ID,kind:'npc',id:'pen-nasikandar',occ:0,x:1,y:0,fromX:9999,fromY:0}])
  assert.equal(r.applied.length,0);assert.equal(r.skipped.length,1)
  // remove: the whole entry goes
  r=patchSourceFile('dist/js/world/airports.js',airports,[{t:'remove',map:PEN_ID,kind:'sign',id:'sign-pen-city',occ:0,fromX:650,fromY:0}])
  assert.equal(r.applied.length,1);assert.ok(!r.text.includes('sign-pen-city'))
})

test('v49.11: zip writer produces a valid STORE archive',()=>{
  const zip=buildZip([{name:'a/b.txt',data:'hello'},{name:'c.json',data:'{"x":1}'}])
  const dv=new DataView(zip.buffer,zip.byteOffset,zip.byteLength)
  assert.equal(dv.getUint32(0,true),0x04034b50) // local header
  assert.equal(dv.getUint32(zip.length-22,true),0x06054b50) // end of central dir
  assert.equal(dv.getUint16(zip.length-22+10,true),2) // entry count
  assert.equal(crc32(new TextEncoder().encode('hello')),0x3610a686)
  assert.ok(new TextDecoder().decode(zip).includes('a/b.txt'))
})

test('v49.11: export block + replaceOnce occurrence handling',()=>{
  const block=formatExportBlock([{t:'move',map:102,kind:'npc',id:'dfs',occ:0,x:3800,y:-62,fromX:3735,fromY:-62}],'v49.11')
  assert.ok(block.includes('base v49.11'));assert.ok(block.includes('"dfs"'))
  assert.equal(replaceOnce('x:1 x:1','x:1','x:9',1),'x:1 x:9')
  assert.equal(replaceOnce('x:1','nope','x:9'),null)
})

test('v49.15: partitions drag vertically via dy, starting from their existing dy',()=>{
  const zone=JSON.parse(JSON.stringify(stages[T3_ID]))
  const targets=editorTargets(zone,102)
  const door=targets.find(t=>t.kind==='partition'&&t.ref.occ===0)
  assert.equal(door.y,50) // v49.16: T3 left door sits at dy 50 — drags start there, never reset to 0
  assert.equal(vertOf(door),50)
  applyOpsToZone(zone,102,[{t:'move',map:102,kind:'partition',id:'divider-glassdoor',occ:0,x:3270,y:75,fromX:3270,fromY:50}])
  assert.equal(zone.t3Props.partitions[0].dy,75)
  assert.equal(zone.t3Props.partitions[0].x,3270)
  // zip: T3 dy value replaced inside the entry
  const t3=readFileSync(new URL('../dist/js/world/t3.js',import.meta.url),'utf8')
  let r=patchSourceFile('dist/js/world/t3.js',t3,[{t:'move',map:102,kind:'partition',id:'divider-glassdoor',occ:0,x:3270,y:75,fromX:3270,fromY:50}])
  assert.ok(r.text.includes("{x:3270,art:'divider-glassdoor',dy:75}"),r.skipped.join(';'))
  // zip: a PEN door with no dy gains one, inserted into its own entry only
  const airports=readFileSync(new URL('../dist/js/world/airports.js',import.meta.url),'utf8')
  r=patchSourceFile('dist/js/world/airports.js',airports,[{t:'move',map:PEN_ID,kind:'partition',id:'divider-glassdoor',occ:0,x:3305,y:15,fromX:3305,fromY:0}])
  assert.ok(r.text.includes("{x:3305,art:'divider-glassdoor',dy:15}"),r.skipped.join(';'))
  assert.ok(r.text.includes("{x:6545,art:'divider-glassdoor'}")) // seam 2 untouched
})

test('v49.14: panel positions persist per panel and both panels are draggable',()=>{
  const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)}
  assert.equal(loadPanelPos(storage,'dev'),null)
  savePanelPos(storage,'dev',{x:120,y:80});savePanelPos(storage,'ed',{x:300,y:40})
  assert.deepEqual(loadPanelPos(storage,'dev'),{x:120,y:80})
  assert.deepEqual(loadPanelPos(storage,'ed'),{x:300,y:40})
  const ed=readFileSync(new URL('../dist/js/core/editor.js',import.meta.url),'utf8')
  assert.ok(ed.includes('export function makeDraggable'))
  assert.ok(ed.includes("makeDraggable(edPanel,title,'ed')"))
  const dev=readFileSync(new URL('../dist/js/core/devmode.js',import.meta.url),'utf8')
  assert.ok(dev.includes("makeDraggable(panel,title,'dev')"))
})

test('v49.11: wiring — boot applies overrides, panel switch, renderer props',()=>{
  const app=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
  assert.ok(app.includes('applyBootOverrides(stages)'))
  assert.ok(app.includes('configureEditor({layout,mobMaxFor,MAP_MOB_MAX,respawnWait})'))
  const dev=readFileSync(new URL('../dist/js/core/devmode.js',import.meta.url),'utf8')
  assert.ok(dev.includes("setEditorMode('edit')"))
  assert.ok(dev.includes("editorMouse('down'"))
  const renderer=readFileSync(new URL('../dist/js/render/renderer.js',import.meta.url),'utf8')
  assert.ok(renderer.includes('__edProps'))
})
