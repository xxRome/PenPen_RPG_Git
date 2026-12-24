// v44.00 NSL expansion, Batch 1 (north-west cluster): systems + the
// first 6 North South Line maps (IDs 103-108, Jurong East NSL ->
// Kranji NSL, Lv270-280). The plan proposed IDs 102-128, but v43.11
// shipped Changi Airport T3 as id 102, so the whole NSL block shifts
// up by one: 103-129. NSL x2.5 HP (NSL_HP_MULTIPLIER), the 700
// boss-quota cap carried to NS, the NSL transfer rule (transfers on
// CENTRE Tier 1, not centre ground), and the Jurong East EWL stub
// activation (the v43.00 locked stub becomes the live NSL entry).
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout,dice} from '../dist/js/core/data.js'
import {campaign,activeMapIds,fullCampaignEndLevel,lock,neighbor,stop,firstClear,branchOf,branchChain,nslMain,ewlMain,displayName,lineSuffix} from '../dist/js/world/network.js'
import {nslAreas,nslEndLevel} from '../dist/js/world/north-south-line.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
import {mobHP,bossHP,mobXP,NSL_HP_MULTIPLIER} from '../dist/js/progression/balance.js'

const fresh=()=>new Adventure(null,()=>{},dice(71))
function saveAt(id,level,extra={}){
  const s=fresh().s
  return Object.assign(s,blankStop(),{stage:id,level,xp:0,x:1000,y:0,finished:true,returned:true,...extra})
}

test('v44.00: NSL records, IDs 103+ (102 is T3), chain order, levels from 270',()=>{
  assert.equal(nslAreas.length,18) // v44.01: 13 records after Batch 2 // v44.02: 18 after Batch 3
  assert.deepEqual(nslAreas.map(r=>r.id),[103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120]) // v44.01: Batch 2 appended // v44.02: Batch 3 appended
  assert.equal(stages[102].name,'Changi Airport T3') // the ID-shift reason
  assert.equal(nslEndLevel,324)
  assert.equal(fullCampaignEndLevel,246) // moves to 324 only when the line completes (final batch)
  assert.equal(activeMapIds.length,116) // v44.01: Batch 2 appended // v44.02: Batch 3 appended
  assert.deepEqual(nslMain,[103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120]) // v44.01: Batch 2 appended // v44.02: Batch 3 appended
  assert.equal(stages[103].code,'NS1');assert.equal(stages[108].code,'NS7') // NS6 Sungei Kadut does not exist
  for(const [i,id] of nslMain.entries()){
    const z=stages[id]
    assert.equal(z.level,270+i*2,z.name)
    assert.equal(z.line,'NS',z.name)
    assert.ok(campaign.includes(id),z.name)
    assert.equal(branchOf(id),'nsl',z.name)
  }
  assert.deepEqual(branchChain(105),nslMain)
  for(const id of [18,22,30,43,44])assert.equal(stages[id],undefined) // retired IDs never reused
})

test('v44.00: display names carry the NSL suffix exactly once',()=>{
  assert.equal(lineSuffix(stages[103]),'NSL')
  assert.equal(displayName(stages[103]),'Jurong East NSL')
  assert.equal(displayName(stages[101]),'Jurong East EWL')
  assert.equal(displayName(stages[108]),'Kranji NSL')
})

test('v44.00: populations — Type A 90, Type B 100, spawns exact, no coins, chests kept',()=>{
  for(const r of nslAreas){
    const want=r.mapSize==='B'?100:90
    assert.equal(mobMaxFor(r.id),want,r.name)
    const L=layout(r.id)
    assert.equal(L.spawns.length,want,r.name)
    assert.equal(L.coins.length,0,r.name)
    assert.ok(L.chests.length>=1,r.name)
    assert.equal(stages[r.id].platformSpacing,185,r.name)
    assert.equal(stages[r.id].platformLevels,r.mapSize==='B'?4:3,r.name)
    assert.ok(L.platforms.some(p=>p.safe),r.name+' has a safe ledge')
  }
})

test('v44.00: NSL HP is the base formula x2.5 (one named constant), quota caps at 700',()=>{
  assert.equal(NSL_HP_MULTIPLIER,2.5)
  for(const id of nslMain){
    const z=stages[id]
    assert.equal(z.mobHealth,Math.round(mobHP(z.level)*NSL_HP_MULTIPLIER),z.name)
    assert.equal(z.bossHealth,Math.round(bossHP(z.level)*NSL_HP_MULTIPLIER),z.name)
    assert.equal(z.target,700,z.name) // every NSL boss quota caps at 700 (carried from EWL)
  }
  // Records carry the raw (uncapped) Levels-sheet numbers.
  const rec=id=>nslAreas.find(r=>r.id===id)
  assert.equal(rec(103).quota,2488);assert.equal(rec(108).quota,2584)
  assert.equal(rec(103).hp,2716723);assert.equal(rec(103).bossHP,163003380)
  // Levels-sheet checkpoints (nsl-levels.csv): base x2.5.
  assert.equal(stages[103].mobHealth,6791808) // 2716723 x 2.5, rounded by the formula path
  assert.equal(stages[103].bossHealth,407508450)
  assert.equal(stages[108].mobHealth,7507683)
  assert.equal(stages[108].bossHealth,450460950)
})

test('v44.00: chain wiring — one linear chain, entry only via the Jurong East transfer',()=>{
  for(const [pos,id] of nslMain.entries()){
    const z=stages[id]
    assert.equal(z.left,pos?nslMain[pos-1]:null,z.name)
    assert.equal(z.right,nslMain[pos+1]??null,z.name)
    if(z.left!=null)assert.ok(z.exits.some(e=>e.step===-1&&e.x===244&&e.y===0),z.name+' left portal at ground')
    if(z.right!=null)assert.ok(z.exits.some(e=>e.step===1&&e.x===z.length-176&&e.y===0),z.name+' right portal at ground')
  }
  // Jurong East NSL: no left chain exit; the EWL totem stands centre Tier 1.
  const je=stages[103]
  assert.equal(je.exits.filter(e=>e.step===-1).length,0)
  const totem=je.exits.find(e=>e.transfer)
  assert.deepEqual({x:totem.x,y:totem.y,step:totem.step,dest:totem.dest},{x:2000,y:-185,step:2,dest:101})
  // The totem sits fully on a Tier 1 platform segment.
  const L=layout(103),t1=L.platforms.filter(p=>p.y===-185)
  assert.ok(t1.some(p=>p.x<=1790&&p.x+p.w>=2210),'totem segment covers [1790,2210]')
})

test('v44.00: Jurong East EWL stub activated (same step; slides left per the overlap rule)',()=>{
  const z=stages[101]
  const e=z.exits.find(x=>x.name==='Jurong East NSL')
  assert.ok(e);assert.equal(e.stub,undefined)
  // x 3560 -> 3440: the stub's 180-wide panel cleared the Tuas board
  // at 3560, but the live totem's 420-wide portal art would not (see
  // the wiring comment in network.js).
  assert.deepEqual({x:e.x,y:e.y,step:e.step,transfer:e.transfer,dest:e.dest},{x:3440,y:-185,step:3,transfer:true,dest:103})
  // The other two NSL stubs stay locked stubs until their NSL maps ship.
  for(const id of [91,92]){
    const s=stages[id].exits.find(x=>x.stub)
    assert.ok(s,stages[id].name+' NSL stub still locked')
    assert.equal(lock(saveAt(id,300),s.step),'North South Line · future expansion')
  }
  // The Tuas stub is untouched.
  assert.ok(z.exits.some(x=>x.stub&&x.name==='Tuas extension'))
})

test('v44.00: lock gating — NSL entry, chain progression, level rule',()=>{
  // From Jurong East EWL the transfer opens at Lv270, not before.
  assert.equal(lock(saveAt(101,270),3),'')
  assert.equal(lock(saveAt(101,269),3),'Requires Lv. 270')
  // Jurong East NSL's own right portal gates on its boss + level.
  assert.equal(lock(saveAt(103,270),1),'Defeat Bulk-Buy Matriarch')
  const cleared=saveAt(103,272);cleared.bossCleared=true
  assert.equal(lock(cleared,1),'')
  // A save standing elsewhere cannot chain-warp in.
  assert.equal(lock(saveAt(101,280),1),'End of available campaign')
  // Return: a save that has visited Jurong East EWL rides back freely.
  const back=saveAt(103,270);back.stops[101]=blankStop()
  assert.equal(lock(back,2),'')
})

test('v44.00: travel — the transfer lands on Tier 1 at the NSL totem',()=>{
  const g=fresh()
  Object.assign(g.s,blankStop(),{stage:101,level:280,xp:0,x:3440,y:-185,finished:true,returned:true})
  g.load()
  const gate=g.zone.exits.find(e=>e.step===3)
  assert.ok(gate,'NSL transfer exit on Jurong East EWL')
  Object.assign(g.player,{x:gate.x,y:gate.y,grounded:true,action:null,motion:null})
  assert.equal(g.portal?.name,'Jurong East NSL')
  assert.equal(g.interact(),true)
  assert.equal(g.s.stage,103)
  assert.equal(g.s.x,2000) // at the NSL-side totem
  assert.equal(g.s.y,-185) // Tier 1, at the totem — not the ground
  assert.equal(g.s.line,'NS')
})

test('v44.01: Batch 2 records — Marsiling to Khatib (109-115)',()=>{
  const b2=nslAreas.slice(6,13)
  assert.deepEqual(b2.map(r=>r.id),[109,110,111,112,113,114,115])
  assert.deepEqual(b2.map(r=>r.level),[282,284,286,288,290,292,294])
  assert.deepEqual(b2.map(r=>r.code),['NS8','NS9','NS10','NS11','NS12','NS13','NS14'])
  for(const r of b2){
    const z=stages[r.id]
    assert.equal(z.target,700) // the cap bites on every Batch 2 map
    assert.equal(z.mobHealth,Math.round(r.hp*2.5))
    assert.equal(z.bossHealth,Math.round(r.bossHP*2.5))
    assert.equal(neighbor(r.id,-1),r.id===109?108:r.id-1)
    assert.equal(neighbor(r.id,1),r.id+1) // v44.02: Khatib's right exit now leads to Yio Chu Kang (116)
  }
  // Woodlands checkpoint pair per xxRome's brief change.
  assert.deepEqual(stages[110].species,['Malaysian Worker','Rogue Passport'])
  assert.equal(stages[110].boss,'Causeway Colossus')
  // Lv282 checkpoint (Marsiling): base x 2.5 rounded.
  assert.equal(stages[109].mobHealth,7656593) // round(3062637 x 2.5) = round(7656592.5)
  assert.equal(stages[109].bossHealth,459395550)
})

test('v44.02: Batch 3 records + the Bishan interchange pair',()=>{
  const b3=nslAreas.slice(13,18)
  assert.deepEqual(b3.map(r=>r.id),[116,117,118,119,120])
  assert.deepEqual(b3.map(r=>r.level),[296,298,300,302,304])
  assert.deepEqual(b3.map(r=>r.code),['NS15','NS16','NS17','NS18','NS19'])
  for(const r of b3){
    const z=stages[r.id]
    assert.equal(z.target,700)
    assert.equal(z.mobHealth,Math.round(r.hp*2.5))
    assert.equal(neighbor(r.id,-1),r.id-1)
    assert.equal(neighbor(r.id,1),r.id===120?-1:r.id+1)
  }
  // Braddell per xxRome's brief change: SPH News Centre set.
  assert.deepEqual(stages[119].species,['Dumb Journalist','Rogue Marionette News Stack'])
  assert.equal(stages[119].boss,'Editor Puppetmaster Golem')
  // Bishan pair: NSL side centre Tier 1, CCL side centre ground.
  const nslSide=stages[118].exits.find(e=>e.transfer)
  assert.deepEqual([nslSide.x,nslSide.y,nslSide.dest],[2000,-185,21])
  const cclSide=stages[21].exits.find(e=>e.transfer&&e.dest===118)
  // x=2850, not centre ground: Bishan's centre is its shop row and a
  // centre totem would overlap two stalls (v43.08) — see network.js.
  assert.deepEqual([cclSide.x,cclSide.y],[2850,0])
  assert.equal(neighbor(118,2),21);assert.equal(neighbor(21,2),118)
  // Transfer gate: the destination must have been reached on its own
  // line first — a save that has never visited Bishan CCL is refused,
  // one that has visited it rides.
  assert.notEqual(lock(saveAt(118,300),2),'')
  const visited=saveAt(118,300,{stops:{21:{...blankStop()}}})
  assert.equal(lock(visited,2),'')
})
