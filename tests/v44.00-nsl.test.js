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
  assert.equal(nslAreas.length,27) // v44.01: 13 records after Batch 2 // v44.02: 18 after Batch 3 // v44.03: 27 — the line is complete
  assert.deepEqual(nslAreas.map(r=>r.id),[103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129]) // v44.01: Batch 2 appended // v44.02: Batch 3 appended // v44.03: Batch 4 appended
  assert.equal(stages[102].name,'Changi Airport T3') // the ID-shift reason
  assert.equal(nslEndLevel,324)
  assert.equal(fullCampaignEndLevel,324) // v44.03: the line is complete — the campaign end moved as promised
  assert.equal(activeMapIds.length,456) // v58.00 authorized 2027-01-02: +66 China expansion (1 airport + 5 hubs + 60 rooms) // v57.04: +66 Taiwan expansion (1 airport + 5 hubs + 60 rooms) // v52.00: +52 international expansion (4 hubs + 48 rooms) // v50.00: +1 Tutorial Promenade (133) // v46.00: 128 + 11 hubs + 132 rooms
  assert.deepEqual(nslMain,[103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129]) // v44.01: Batch 2 appended // v44.02: Batch 3 appended // v44.03: Batch 4 appended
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

test('v44.00: populations — Type A 117, Type B 130, spawns exact, no coins, chests kept',()=>{
  for(const r of nslAreas){
    const want=r.mapSize==='B'?130:117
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
  assert.equal(stages[103].bossHealth,339590375) // v55.12: x50 derivation (was 407508450 at x60)
  assert.equal(stages[108].mobHealth,7507683)
  assert.equal(stages[108].bossHealth,375384125) // v55.12: x50 derivation (was 450460950 at x60)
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
  // v44.03 supersedes the stub pins that stood here: the City Hall
  // and Raffles Place stubs are now live transfers (pinned in the
  // v44.03 test below); no NSL stub remains anywhere.
  for(const id of [91,92]){
    const z2=stages[id]
    assert.equal(z2.exits.some(x=>x.stub&&/NSL/.test(x.name)),false,stages[id].name+' NSL stub activated')
    const t=z2.exits.find(x=>x.transfer&&x.step===3)
    assert.ok(t);assert.equal(t.dest,id===91?126:127)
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
    // v55.12: the record's bossHP is the raw Levels-sheet number (an
    // x60-era figure); the live derivation is bossHP(level) at x50,
    // so the identity runs through the formula, not the record field.
    assert.equal(z.bossHealth,Math.round(bossHP(r.level)*2.5))
    assert.equal(neighbor(r.id,-1),r.id===109?108:r.id-1)
    assert.equal(neighbor(r.id,1),r.id+1) // v44.02: Khatib's right exit now leads to Yio Chu Kang (116)
  }
  // Woodlands checkpoint pair per xxRome's brief change.
  assert.deepEqual(stages[110].species,['Malaysian Worker','Rogue Passport'])
  assert.equal(stages[110].boss,'Causeway Colossus')
  // Lv282 checkpoint (Marsiling): base x 2.5 rounded.
  assert.equal(stages[109].mobHealth,7656593) // round(3062637 x 2.5) = round(7656592.5)
  assert.equal(stages[109].bossHealth,382829625) // v55.12: x50 derivation (was 459395550 at x60)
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
    assert.equal(neighbor(r.id,1),r.id+1) // v44.03: Toa Payoh's right exit now leads to Novena (121)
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

test('v44.03: Batch 4 records, the terminus, and every remaining interchange',()=>{
  const b4=nslAreas.slice(18)
  assert.deepEqual(b4.map(r=>r.id),[121,122,123,124,125,126,127,128,129])
  assert.deepEqual(b4.map(r=>r.level),[306,308,310,312,314,316,318,320,322])
  assert.deepEqual(b4.map(r=>r.code),['NS20','NS21','NS22','NS23','NS24','NS25','NS26','NS27','NS28'])
  for(const r of b4){
    const z=stages[r.id]
    assert.equal(z.target,700)
    assert.equal(z.mobHealth,Math.round(r.hp*2.5))
    assert.equal(neighbor(r.id,-1),r.id-1)
    assert.equal(neighbor(r.id,1),r.id===129?-1:r.id+1)
  }
  // Somerset per xxRome's brief change: the froyo set.
  assert.deepEqual(stages[124].species,['Hipster Youth Shopper','Rogue Yo-Chi Froyo Cup'])
  assert.equal(stages[124].boss,'Self-Serve Froyo Titan')
  // Marina South Pier is a clean terminus: no right exit, no stub,
  // and the campaign end sits at its milestone.
  assert.equal(stages[129].exits.some(e=>e.step===1),false)
  assert.equal(stages[129].exits.some(e=>e.stub),false)
  assert.equal(fullCampaignEndLevel,324)
  assert.equal(stages[129].milestone,324)
  // Newton pair: NSL centre Tier 1, DTL centre ground.
  assert.deepEqual((({x,y,dest})=>({x,y,dest}))(stages[122].exits.find(e=>e.transfer)),{x:2000,y:-185,dest:66})
  assert.deepEqual((({x,y,dest})=>({x,y,dest}))(stages[66].exits.find(e=>e.transfer)),{x:2000,y:0,dest:122})
  // Dhoby Ghaut: TWO NSL-side totems on the centre Tier 1 segment
  // (NEL step 2 at 2000, CCL step 3 at 2450); far sides at x=2850
  // (their centre ground is the town shop row — v43.08).
  const dN=stages[125].exits.find(e=>e.step===2),dC=stages[125].exits.find(e=>e.step===3)
  assert.deepEqual([dN.x,dN.y,dN.dest],[2000,-185,6])
  assert.deepEqual([dC.x,dC.y,dC.dest],[2450,-185,42])
  assert.equal(stages[6].exits.find(e=>e.transfer).x,2850)
  assert.equal(stages[42].exits.find(e=>e.transfer).x,2850)
  assert.equal(neighbor(125,2),6);assert.equal(neighbor(125,3),42)
  assert.equal(neighbor(6,2),125);assert.equal(neighbor(42,2),125)
  // City Hall / Raffles Place: NSL sides centre Tier 1; EWL sides
  // are the activated stubs (centre ground, step 3, dest set).
  assert.deepEqual((({x,y,dest})=>({x,y,dest}))(stages[126].exits.find(e=>e.transfer)),{x:2000,y:-185,dest:91})
  assert.deepEqual((({x,y,dest})=>({x,y,dest}))(stages[127].exits.find(e=>e.transfer)),{x:2000,y:-185,dest:92})
  assert.equal(neighbor(91,3),126);assert.equal(neighbor(92,3),127)
  assert.equal(neighbor(126,2),91);assert.equal(neighbor(127,2),92)
  // Marina Bay pair: NSL centre Tier 1; CCL side at x=2850.
  assert.deepEqual((({x,y,dest})=>({x,y,dest}))(stages[128].exits.find(e=>e.transfer)),{x:2000,y:-185,dest:31})
  assert.equal(stages[31].exits.find(e=>e.transfer).x,2850)
  assert.equal(neighbor(128,2),31);assert.equal(neighbor(31,2),128)
  // No NSL stub remains anywhere in the game.
  assert.equal(stages.filter(Boolean).some(z=>z.exits.some(e=>e.stub&&/North South|NSL/.test(e.name))),false)
})
