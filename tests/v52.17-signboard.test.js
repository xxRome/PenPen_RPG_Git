// v52.17 (xxRome, Dungeon SignBoard chat — approved mock
// dungeon-signboard-mockup.html):
//  ITEM 1 — a dungeon room's portal sign (the EXISTING stdSign board
//  above the portal, geometry unchanged) pulls the NEXT map by dest
//  id via dungeonBoard() in portals.js. The old name-string lookup
//  missed every dungeon exit ('Section 2' matches no zone name) and
//  fell back to 'Lv. ? · Airport'. Non-dungeon plane25d boards are
//  untouched — pinned at render level below.
//  ITEM 2 — the rewards panel's Return to hub counts down 3s before
//  leaving (createReturnCountdown in ui/dungeons.js, driven by
//  app.js's 'leaveRunDelayed' action). The failed-run panel and the
//  portal exits keep the instant 'leaveRun'.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stages} from '../dist/js/core/data.js'
import {dungeonBoard,portals} from '../dist/js/render/portals.js'
import {resultsPanel,createReturnCountdown} from '../dist/js/ui/dungeons.js'

const exit=(zone,step)=>zone.exits.find(e=>e.step===step)
const wait=ms=>new Promise(r=>setTimeout(r,ms))

test('v52.17: board resolves by dest across every transition of a sample dungeon (KOMTAR 1010)',()=>{
  const r1=stages[1010],r2=stages[1011],r3=stages[1012],boss=stages[1013],hub=stages[1001]
  assert.equal(hub.name,'George Town · Penang')
  // R1 -> R2 (Chaos)
  let b=dungeonBoard(r1,exit(r1,3),'chaos','')
  assert.equal(b.top,'Lv. 324 · Room 2 / 4 · Cubicle-maze office floors')
  assert.equal(b.name,'KOMTAR Tower')
  assert.deepEqual(b.chips,[['CHAOS','#a03d63']])
  // R2 -> R3
  b=dungeonBoard(r2,exit(r2,3),'chaos','')
  assert.equal(b.top,'Lv. 324 · Room 3 / 4 · Sky lobby + function rooms')
  assert.equal(b.name,'KOMTAR Tower')
  // R3 -> boss room: boss name on top, dungeon name + Boss below
  b=dungeonBoard(r3,exit(r3,3),'chaos','')
  assert.equal(b.top,'Rogue Observation Deck Core')
  assert.equal(b.name,'KOMTAR Tower · Boss')
  // Boss room -> hub (right exit = return)
  b=dungeonBoard(boss,exit(boss,3),'chaos','')
  assert.equal(b.top,'Lv. 320 · George Town · Penang')
  assert.equal(b.name,'Return to hub')
  // Room 1 left exit -> hub (abandon)
  b=dungeonBoard(r1,exit(r1,2),'chaos','')
  assert.equal(b.top,'Lv. 320 · George Town · Penang')
  assert.equal(b.name,'Abandon run')
})

test('v52.17: locked top line is the lock() reason; the bottom line still describes the next map',()=>{
  const r1=stages[1010]
  const b=dungeonBoard(r1,exit(r1,3),'normal','Clear this section first')
  assert.equal(b.top,'Clear this section first')
  assert.equal(b.name,'KOMTAR Tower')
  assert.deepEqual(b.chips,[['NORMAL','#2f8cb8']])
  const r3=stages[1012]
  const bb=dungeonBoard(r3,exit(r3,3),'normal','Clear this section first')
  assert.equal(bb.top,'Clear this section first')
  assert.equal(bb.name,'KOMTAR Tower · Boss')
})

test('v52.17: Grind swaps the rooms 1-3 bottom line to the objective; boss entry keeps the boss rule',()=>{
  const r1=stages[1010],r3=stages[1012]
  const b=dungeonBoard(r1,exit(r1,3),'grind','')
  assert.equal(b.top,'Lv. 324 · Room 2 / 4 · Cubicle-maze office floors')
  assert.equal(b.name,'50 kills to open portal')
  assert.deepEqual(b.chips,[['GRIND','#2ea37c']])
  const bb=dungeonBoard(r3,exit(r3,3),'grind','')
  assert.equal(bb.top,'Rogue Observation Deck Core')
  assert.equal(bb.name,'KOMTAR Tower · Boss')
})

test('v52.17: mode chips carry the dungeon menu tile colours; long dungeon names shorten on the em dash',()=>{
  const r1=stages[1010]
  assert.deepEqual(dungeonBoard(r1,exit(r1,3),'normal','').chips,[['NORMAL','#2f8cb8']])
  assert.deepEqual(dungeonBoard(r1,exit(r1,3),'hard','').chips,[['HARD','#e09a2b']])
  assert.deepEqual(dungeonBoard(r1,exit(r1,3),'chaos','').chips,[['CHAOS','#a03d63']])
  assert.deepEqual(dungeonBoard(r1,exit(r1,3),'grind','').chips,[['GRIND','#2ea37c']])
  // Lembah Bujang — Candi Bukit Batu Pahat (1022) shortens to the part before ' — '
  const lb=stages[1022]
  assert.equal(dungeonBoard(lb,exit(lb,3),'normal','').name,'Lembah Bujang')
  assert.equal(dungeonBoard(stages[1024],exit(stages[1024],3),'normal','').name,'Lembah Bujang · Boss')
})

// --- render-level: the plane25d loop wires dungeonBoard in for
// dungeon rooms only; a hub's exit board is byte-for-byte the old one.
function mockCtx(){
  const calls={rects:[],texts:[],images:[]}
  return {calls,globalAlpha:1,fillStyle:'',strokeStyle:'',lineWidth:1,font:'',textAlign:'',
    save(){},restore(){},translate(){},scale(){},rotate(){},beginPath(){},closePath(){},
    roundRect(x,y,w,h){this._r=[x,y,w,h]},
    fill(){calls.rects.push({r:this._r,fill:this.fillStyle})},
    fillRect(){},stroke(){},
    fillText(t,x,y,w){calls.texts.push({t,x,y,w,fill:this.fillStyle})},
    strokeText(t,x,y,w){calls.texts.push({t,x,y,w,fill:this.fillStyle})},
    drawImage(img,x,y,w,h){calls.images.push({tag:img.tag,x,y,w,h})},
    createRadialGradient:()=>({addColorStop(){}}),
    createLinearGradient:()=>({addColorStop(){}}),
    measureText:t=>({width:t.length*11}),
    clip(){},ellipse(){},moveTo(){},lineTo(){},arc(){}}
}
function mockArt(){
  const imgs={}
  return new Proxy({},{get:(t,k)=>typeof k==='string'?(imgs[k]??={width:100,height:100,tag:k}):undefined})
}
function render(id,saveExtra={},gExtra={}){
  const c=mockCtx()
  const s={stage:id,level:400,bossCleared:false,stops:{},...saveExtra}
  const g={s,zone:stages[id],time:0,plan:null,gate:3824,...gExtra}
  portals({c,art:mockArt(),x:-500,w:5000,floorY:900,y:0},g)
  return c.calls.texts.map(t=>t.t)
}
test('v52.17: in-game render — dungeon room board shows the next room; locked room shows the lock reason',()=>{
  const open=render(1010,{bossCleared:true},{runDifficulty:'chaos'})
  assert.ok(open.includes('Lv. 324 · Room 2 / 4 · Cubicle-maze office floors'),open.join(' | '))
  assert.ok(open.includes('KOMTAR Tower'))
  assert.ok(open.includes('CHAOS'))
  assert.ok(!open.some(t=>/· Airport/.test(t)),'the old fallback is gone inside dungeons')
  const locked=render(1010,{bossCleared:false},{runDifficulty:'chaos'})
  assert.ok(locked.includes('Clear this section first'))
})
test('v52.17: in-game render — a hub exit board is unchanged (no mode chip, no dungeon wording)',()=>{
  const texts=render(1001)
  assert.ok(texts.some(t=>/· Airport/.test(t)),texts.join(' | '))
  assert.ok(!texts.includes('NORMAL')&&!texts.includes('CHAOS'))
  assert.ok(!texts.includes('Abandon run')&&!texts.includes('Return to hub'))
})

test('v52.17: results panels (normal + grind) use the delayed action, never the instant one',()=>{
  const gN={run:{time:61,damage:10,result:{rank:'S',tuna:100,pien:6,gear:[],xpKills:0,featuredBonus:false,bag:null,first:0}},runDifficulty:'normal',s:{}}
  const htmlN=resultsPanel(gN)
  assert.ok(htmlN.includes('data-do="leaveRunDelayed"'))
  assert.ok(!htmlN.includes('data-do="leaveRun"'))
  const gG={run:{time:61,result:{grind:true,kills:200,xpEarned:5,tunaEarned:7,gear:[],tuna:100,pien:6}},runDifficulty:'grind',s:{}}
  const htmlG=resultsPanel(gG)
  assert.ok(htmlG.includes('data-do="leaveRunDelayed"'))
  assert.ok(!htmlG.includes('data-do="leaveRun"'))
})

test('v52.17: app.js keeps the failed-run return instant and cancels a pending delayed return on close',()=>{
  const app=readFileSync(new URL('../dist/js/core/app.js',import.meta.url),'utf8')
  // the shared 'leaveRun' action still fires immediately (failed panel + portals)
  assert.ok(app.includes("if(act==='leaveRun'){if(g.leaveRun())closeMenu();return}"))
  assert.ok(app.includes("action('leaveRun','Return to hub',true)"))
  // the delayed action is separate, and closeMenu cancels it
  assert.ok(app.includes("if(act==='leaveRunDelayed'){startReturnCountdown(e.target.closest('button'));return}"))
  const closeBody=app.slice(app.indexOf('function closeMenu()'),app.indexOf('function closeMenu()')+200)
  assert.ok(closeBody.includes('cancelReturnCountdown()'))
})

test('v52.17: countdown fires at the delay and not before; double start fires once; cancel never fires',async()=>{
  let fires=0
  const cd=createReturnCountdown(()=>fires++,{delay:240})
  assert.equal(cd.start(),true)
  assert.equal(cd.start(),false) // second tap during the countdown does nothing
  assert.equal(cd.active,true)
  await wait(120)
  assert.equal(fires,0) // not before the delay
  await wait(220)
  assert.equal(fires,1) // exactly one teleport
  assert.equal(cd.active,false)

  let fires2=0
  const cd2=createReturnCountdown(()=>fires2++,{delay:120})
  cd2.start();cd2.cancel() // panel closed mid-countdown
  await wait(200)
  assert.equal(fires2,0)

  // the shipped default is 3s: still pending well past a frame, then cancelled
  let fires3=0
  const cd3=createReturnCountdown(()=>fires3++)
  cd3.start()
  await wait(150)
  assert.equal(fires3,0)
  assert.equal(cd3.active,true)
  cd3.cancel()

  // onTick counts down in whole seconds (3 first, then 2, ...)
  const ticks=[]
  const cd4=createReturnCountdown(()=>{},{delay:2500,onTick:n=>ticks.push(n)})
  cd4.start()
  assert.equal(ticks[0],3)
  await wait(700)
  assert.ok(ticks.includes(2))
  cd4.cancel()
})
