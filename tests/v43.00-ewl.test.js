// v43.00 EWL expansion: the whole East West Line as one version —
// 25 new maps (IDs 77-101), the Expo DTL transfer, Grab (one-way as
// shipped in v43.00; two-way since v43.06 — see the v43.06 pins),
// transfer totems, T3 lock, interchange stubs, EWL x2 HP
// (EWL_HP_MULTIPLIER), the 700 boss-quota cap extended to EW, and
// Reborn scrapped with legacy rounds preserved.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout,dice} from '../dist/js/core/data.js'
import {campaign,activeMapIds,fullCampaignEndLevel,lock,neighbor,stop,firstClear,branchOf,branchChain,ewlMain,ewlHub,ewlChangi,displayName,lineSuffix} from '../dist/js/world/network.js'
import {ewlAreas,ewlEndLevel} from '../dist/js/world/east-west-line.js'
import {Adventure} from '../dist/js/core/game.js'
import {blankStop} from '../dist/js/world/journey.js'
import {mobMaxFor} from '../dist/js/world/mob-spawns.js'
import {mobHP,bossHP,mobXP,xpCost,EWL_HP_MULTIPLIER} from '../dist/js/progression/balance.js'

const fresh=()=>new Adventure(null,()=>{},dice(71))
function saveAt(id,level,extra={}){
  const s=fresh().s
  return Object.assign(s,blankStop(),{stage:id,level,xp:0,x:1000,y:0,finished:true,returned:true,...extra})
}

test('v43.00: 25 EWL records, IDs 77-101, chain order, end level 246',()=>{
  assert.equal(ewlAreas.length,25)
  assert.deepEqual(ewlAreas.map(r=>r.id),Array.from({length:25},(_,i)=>77+i))
  assert.equal(ewlEndLevel,246)
  assert.equal(fullCampaignEndLevel,324) // v44.03: superseded — the completed NSL ends the campaign at Lv324 (ewlEndLevel stays 246)
  assert.equal(activeMapIds.length,456) // v58.00 authorized 2027-01-02: +66 China expansion (1 airport + 5 hubs + 60 rooms) // v57.04: +66 Taiwan expansion (1 airport + 5 hubs + 60 rooms) // v52.00: +52 international expansion (4 hubs + 48 rooms) // v50.00: +1 Tutorial Promenade (133) // v46.00: 128 + 11 hubs + 132 rooms
  assert.equal(ewlHub,77);assert.equal(ewlChangi,78)
  assert.deepEqual(ewlMain,Array.from({length:23},(_,i)=>79+i))
  assert.equal(stages[77].code,'CG1');assert.equal(stages[78].code,'CG2')
  assert.equal(stages[101].code,'EW24') // EW23 is skipped, per the plan
  assert.equal(stages[79].level,200);assert.equal(stages[101].level,244)
  for(const id of ewlMain)assert.equal(stages[id].level,200+(id-79)*2,stages[id].name)
  for(const id of [77,...ewlMain,78]){
    assert.equal(stages[id].line,'EW',stages[id].name)
    assert.ok(campaign.includes(id),stages[id].name)
  }
  assert.equal(branchOf(77),'hub');assert.equal(branchOf(78),'changi');assert.equal(branchOf(90),'main')
  assert.deepEqual(branchChain(90),ewlMain)
})

test('v43.00: display names carry the EWL suffix exactly once',()=>{
  assert.equal(lineSuffix(stages[79]),'EWL')
  assert.equal(displayName(stages[79]),'Pasir Ris EWL')
  assert.equal(displayName(stages[77]),'Expo EWL')
  assert.equal(displayName(stages[61]),'Expo DTL')
})

test('v43.00: populations — hub 0, Type A 117, Type B 130, spawns exact, no coins',()=>{
  for(const r of ewlAreas){
    const want=r.id===77?0:(r.mapSize==='B'?130:117)
    assert.equal(mobMaxFor(r.id),want,r.name)
    const L=layout(r.id)
    assert.equal(L.spawns.length,want,r.name)
    assert.equal(L.coins.length,0,r.name)
    assert.ok(L.chests.length>=1,r.name)
    assert.equal(stages[r.id].platformSpacing,r.id===77?195:185,r.name)
    assert.equal(stages[r.id].platformLevels,r.id===77?1:(r.mapSize==='B'?4:3),r.name)
  }
})

test('v43.00: EWL HP is the base formula x2 (one named constant), XP uncapped',()=>{
  assert.equal(EWL_HP_MULTIPLIER,2)
  for(const id of [78,...ewlMain]){
    const z=stages[id]
    assert.equal(z.mobHealth,mobHP(z.level)*EWL_HP_MULTIPLIER,z.name)
    assert.equal(z.bossHealth,bossHP(z.level)*EWL_HP_MULTIPLIER,z.name)
    assert.equal(z.target,700,z.name) // every EWL boss quota caps at 700
  }
  // Records carry the raw (uncapped) Levels-sheet numbers.
  const rec=id=>ewlAreas.find(r=>r.id===id)
  assert.equal(rec(79).quota,1818);assert.equal(rec(101).quota,2201)
  assert.equal(rec(78).hp,1200000);assert.equal(rec(78).bossHP,72000000)
  // Levels-sheet checkpoints (ewl-levels.csv)
  assert.equal(stages[78].mobHealth,2400000)
  assert.equal(stages[78].bossHealth,120000000) // v55.12: x50 derivation (was 144000000 at x60)
  assert.equal(stages[101].mobHealth,4116018)
  assert.equal(stages[101].bossHealth,205800900) // v55.12: x50 derivation (was 246961080 at x60)
  assert.equal(mobXP(244),119082)
  assert.equal(xpCost(244),32625828)
})

test('v43.00: chain wiring — hub, branch, one linear main chain',()=>{
  assert.equal(neighbor(77,-1),78)
  assert.equal(neighbor(78,-1),77)
  assert.equal(neighbor(78,1),-1)
  assert.equal(neighbor(79,-1),-1) // Pasir Ris: no left walk exit — the way back is the Grab return stand (v43.06, step 3)
  assert.equal(stages[79].exits.some(e=>e.step===-1),false)
  ewlMain.forEach((id,i)=>{
    assert.equal(neighbor(id,-1),i?ewlMain[i-1]:-1,stages[id].name)
    assert.equal(neighbor(id,1),ewlMain[i+1]??-1,stages[id].name)
  })
  // Jurong East: T1 right segment reaches the NSL tier exit
  const je=stages[101]
  assert.ok(je.platformRows[0].includes(96))
  const nsl=je.exits.find(e=>e.stub&&e.y<0)
  // v43.08 (xxRome): NSL stub nudged 3620 -> 3560 so its shutter
  // panel clears the Tuas board below (portal-overlap fix).
  // v44.00 supersedes the stub pin: the exit is now the LIVE NSL
  // transfer (dest 103), slid to x=3440 because the totem's 420-wide
  // portal art is wider than the stub's shutter panel (see the
  // network.js wiring comment); the Tuas stub (step 2) is unchanged.
  assert.equal(nsl,undefined)
  const live=je.exits.find(e=>e.transfer&&e.y<0)
  assert.equal(live.x,3440);assert.equal(live.y,-185);assert.equal(live.dest,103)
})

test('v43.00: Expo DTL gains the EWL transfer at the right end; left portal unchanged',()=>{
  const z=stages[61]
  const left=z.exits.find(e=>e.step===-1)
  assert.equal(left.x,244);assert.equal(neighbor(61,-1),60)
  const t=z.exits.find(e=>e.transfer)
  assert.equal(t.x,3824);assert.equal(t.y,0);assert.equal(t.dest,77)
  const hubT=stages[77].exits.find(e=>e.transfer)
  // v43.03 (xxRome): the hub-side totem moved to Tier 1's left segment
  // (was centre ground x:2000,y:0 in v43.00) — see v43.03 test file.
  // v43.08 (xxRome): nudged 380 -> 360 for the portal-overlap fix.
  assert.equal(hubT.x,360);assert.equal(hubT.y,-195);assert.equal(hubT.dest,61);assert.equal(hubT.spawnX,360)
})

test('v43.00: lock rules — Expo pair open, Grab open, transfers need the far side reached',()=>{
  // Standing on Expo DTL with a finished NEL: the pair is open.
  assert.equal(lock(saveAt(61,200),2),'')
  assert.equal(lock(saveAt(77,200),2),'')
  // Grab from the hub: open.
  assert.equal(lock(saveAt(77,200),3),'')
  // Tampines transfer from the DTL side without ever reaching Tampines EWL: gated.
  assert.match(lock(saveAt(59,200),2),/on its own line first/)
  // ...and open once the EWL side has been visited.
  const s=saveAt(59,200);s.stops[80]=Object.assign(blankStop(),{stage:80,returned:true})
  assert.equal(lock(s,2),'')
  // Tanah Merah -> Expo return: the hub was necessarily visited.
  const tm=saveAt(82,206);tm.stops[77]=Object.assign(blankStop(),{stage:77,returned:true})
  assert.equal(lock(tm,2),'')
})

test('v43.00: lock rules — main chain gates like the other campaign chains',()=>{
  // Pasir Ris cannot be walked into from anywhere but the Grab ride.
  assert.match(lock(saveAt(77,200),1),/End of available campaign/)
  // Simei from Tampines EWL without Tampines' own boss clear: names that boss.
  assert.equal(lock(saveAt(80,202),1),'Defeat '+stages[80].boss)
  // Level gate: at Bedok with the earlier chain complete but under-level.
  const s=saveAt(83,208)
  for(const id of [79,80,81,82])s.stops[id]=Object.assign(blankStop(),{stage:id,bossCleared:true,finished:true,returned:true})
  s.bossCleared=true
  assert.equal(lock(s,1),'Requires Lv. 210')
  // Changi branch: level gate only.
  assert.equal(lock(saveAt(77,199),-1),'Requires Lv. 200')
  assert.equal(lock(saveAt(77,200),-1),'')
  // Changi back to the hub is open.
  assert.equal(lock(saveAt(78,200),-1),'')
})

test('v43.00: T3 and stub gates always answer with their lock lines',()=>{
  assert.equal(lock(saveAt(78,200),2),'Defeat '+stages[78].boss)
  const cleared=saveAt(78,200,{bossCleared:true})
  // v43.11 supersedes the two T3 pins below: the facade now opens on
  // the Changi first-clear and stage 102 exists (see v43.11-t3.test.js
  // for the full lock/ride pins). The stub pins are unchanged.
  assert.equal(lock(cleared,2),'')
  assert.equal(neighbor(78,2),102) // v43.11: Changi Airport T3
  // v44.03 supersedes the two stub pins below: the City Hall and
  // Raffles Place NSL stubs are now LIVE transfers — unvisited, they
  // answer with the transfer rule, not the stub line.
  assert.equal(lock(saveAt(91,224),3),'Reach City Hall NSL on its own line first')
  assert.equal(lock(saveAt(92,226),3),'Reach Raffles Place NSL on its own line first')
  assert.match(lock(saveAt(101,244),2),/future expansion/)
  // v44.00 supersedes the step-3 stub pin: the Jurong East NSL exit
  // is live — it answers with the NSL entry's level rule instead.
  assert.equal(lock(saveAt(101,244),3),'Requires Lv. 270')
  assert.equal(lock(saveAt(101,270),3),'')
})

test('v43.00: Reborn is gone; legacy rounds keep their scaling and progress',()=>{
  const g=fresh()
  assert.equal('canReborn' in g,false)
  assert.equal(typeof g.replay,'undefined')
  // A round-3 save loads untouched: round preserved, nothing reset.
  const s=saveAt(0,50,{round:3})
  const g3=new Adventure(structuredClone(s),()=>{},dice(71))
  assert.equal(g3.s.round,3)
  assert.equal(g3.s.level,50)
})

test('v43.00: Expo EWL hub — safe, rest node is its own, shops centred',()=>{
  const z=stages[77]
  assert.equal(z.boss,null)
  assert.equal(z.mobs.length,0)
  const rest=z.nodes.find(n=>n.service==='rest')
  assert.equal(rest.name,'Expo Rest Area')
  assert.equal(z.nodes.filter(n=>n.shop).length,4)
  const grab=z.exits.find(e=>e.grab)
  assert.equal(grab.x,3824);assert.equal(grab.dest,79)
  assert.equal(grab.spawnX,3595) // v43.06: return-ride arrivals land at this stand
})
