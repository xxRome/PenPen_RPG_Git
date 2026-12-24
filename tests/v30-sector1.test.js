import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {stages,activeMapIds,circle,route,last,home,lock,canRide,neighbor,firstClear,sectorComplete,stop} from '../dist/js/world/network.js'
import {circleAreas,futureSectors,retiredCircleIds} from '../dist/js/world/circle.js'
import {layout,dice} from '../dist/js/core/data.js'
import {blankStop} from '../dist/js/world/journey.js'
import {xpGap,mobXP} from '../dist/js/progression/balance.js'
import {routePanel} from '../dist/js/ui/guide.js'
import {mapAssets} from '../dist/js/render/art-cache.js'
const fresh=()=>new Adventure(null,()=>{},dice(71))
const kill=(g,m)=>g.strike(m,1e9,0,1)
function go(g,step){
  const e=g.zone.exits.find(x=>x.step===step);assert.ok(e)
  Object.assign(g.player,{x:e.x,y:e.y,grounded:true,action:null,motion:null})
  return g.interact()
}
function atHarbour(){
  const s=fresh().s
  Object.assign(s,blankStop(),{stage:last,level:50,xp:0,finished:true,stamps:[0,1,2],stops:Object.fromEntries(route.filter(i=>i!==last).map(i=>[i,{...blankStop(),bossCleared:!!stages[i].boss}]))})
  return new Adventure(s,()=>{},dice(71))
}
function clear(g){
  for(const m of g.enemies.filter(m=>!m.boss).slice(0,g.zone.target))kill(g,m)
  const b=g.enemies.find(m=>m.boss&&m.hp>0);assert.ok(b);kill(g,b)
}
test.skip('active route, reserved future IDs, retired maps, two species and supported portals',()=>{
  assert.deepEqual(circle,[33,34,35,29,36,28,27,26,25,24,23,21,37,38,39,20,19,40,17,41,16,15,14,42,43,44,31,32,45]);assert.equal(activeMapIds.length,59)
  const registry=JSON.parse(readFileSync(new URL('../dist/campaign-map-ids.json',import.meta.url)))
  assert.deepEqual(registry.active,activeMapIds)
  const pending=futureSectors.flatMap(s=>s.maps)
  assert.equal(pending.length,0);assert.equal(new Set([...activeMapIds,...pending.map(z=>z.id),...retiredCircleIds]).size,62)
  for(const id of [...retiredCircleIds,...pending.map(z=>z.id)])assert.equal(stages[id],undefined)
  assert.equal(layout(last).spawns.length,0)
  for(const id of circle){
    const z=stages[id],m=layout(id)
    assert.equal(z.mobs.length,2);assert.equal(z.landmarks.length,3);assert.ok(z.boss)
    assert.equal(m.spawns.length,z.population);assert.ok(m.spawns.length>=z.target)
    assert.ok(m.platforms.length<=8);assert.ok(new Set(m.platforms.map(p=>p.y)).size<=4)
    for(const e of z.exits)assert.ok(stages[neighbor(id,e.step)])
    assert.equal(mapAssets(id).length,4)
  }
  for(const e of stages[last].exits.filter(e=>e.y))assert.ok(layout(last).platforms.some(p=>p.y===e.y&&e.x>=p.x&&e.x<=p.x+p.w))
})
test.skip('minimum Sectors 1–5 progression pays exact EXP, prevents premature travel, and ends at Lv108',()=>{
  let g=atHarbour();assert.equal(g.canReborn,false)
  assert.equal(canRide(g.s,circle[0]),false);assert.equal(go(g,2),true)
  for(const [i,id] of circle.entries()){
    const z=stages[id];assert.equal(g.s.stage,id);assert.equal(g.s.level,z.level);assert.equal(g.s.xp,0)
    assert.equal(g.enemies.find(m=>!m.elite).max,z.mobHealth)
    assert.ok(g.enemies.some(m=>m.elite&&m.max===Math.round(z.mobHealth*2.4)))
    if(i+1<circle.length){assert.match(lock(g.s,1),/Defeat/);assert.equal(canRide(g.s,circle[i+1]),false)}
    assert.equal(z.clearXP+(z.target+4)*mobXP(z.level),xpGap(z.level,z.milestone))
    clear(g)
    assert.equal(g.s.level,z.milestone);assert.equal(g.s.xp,0);assert.equal(g.s.bossRespawn,120);assert.ok(firstClear(g.s)) // boss cooldown flat 120s (xxRome, 2026-12-23; was 480)
    g=new Adventure(structuredClone(g.s),()=>{},dice(71))
    assert.equal(g.s.stage,id);assert.equal(g.s.bossCleared,true);assert.equal(g.s.xp,0)
    if(i+1<circle.length){assert.equal(lock(g.s,1),'');assert.ok(go(g,1))}
  }
  assert.equal(g.s.level,108);assert.equal(g.s.total,715);assert.equal(sectorComplete(g.s),false);assert.equal(g.canReborn,false)
  assert.match(g.objective,/Telok Ayer.*Requires Lv. 120/);assert.equal(neighbor(g.s.stage,1),46)
  assert.match(routePanel(g,'CC'),/Sectors 1–5 · Lv50–108/)
})
test.skip('return to NEL entrance and backtrack retain safe maps and clear flags; unvisited express is blocked',()=>{
  const g=atHarbour();assert.ok(go(g,2));assert.equal(g.s.line,'CC');assert.ok(go(g,-1));assert.equal(g.s.stage,last);assert.equal(g.s.line,'NE');assert.equal(g.enemies.length,0)
  assert.ok(go(g,2));clear(g);assert.ok(go(g,1));assert.ok(go(g,-1));assert.ok(g.s.bossCleared)
  assert.equal(canRide(g.s,circle.at(-1)),false)
})
test.skip('first-clear reward is not paid on repeat, and round scaling preserves boss timers and Pien',()=>{
  const g=atHarbour();go(g,2);clear(g);const p=g.s.pien
  g.s.bossRespawn=.1;g.step(.2);const b=g.enemies.find(m=>m.boss&&m.hp>0);assert.ok(b);assert.equal(b.max,200000)
  kill(g,b);assert.equal(g.s.pien,p+1);assert.equal(g.s.level,52);assert.equal(g.s.xp,4*mobXP(50));assert.equal(g.s.bossRespawn,120)
})
test('legacy CCL location, boss flags and contract archive without losing family or economy',()=>{
  for(const id of [18,22,29,30,32]){
    const s=atHarbour().s;delete s.campaignVersion
    s.stops[last]={...blankStop(),stamps:[0,1,2]};s.stops[29]={...blankStop(),bossCleared:true,cleared:[1,2,3]}
    Object.assign(s,blankStop(),{stage:id,level:62,xp:42,x:1000,bossCleared:true,cleared:[2,3],bossRespawn:123,tuna:12345,pien:99,contract:{map:29,kind:'boss',count:1}})
    delete s.stops[id];const gear=structuredClone(s.gear),build=structuredClone(s.sharedBuild),stock=structuredClone(s.stock)
    const g=new Adventure(s,()=>{},dice(71));assert.equal(g.s.stage,last);assert.equal(g.s.level,62);assert.equal(g.s.xp,42);assert.equal(g.s.tuna,12345);assert.equal(g.s.pien,99)
    assert.deepEqual(g.s.gear,gear);assert.deepEqual(g.s.sharedBuild,build);assert.deepEqual(g.s.stock,stock)
    assert.equal(g.s.legacyCcl.records[id].bossRespawn,123);assert.equal(g.s.legacyCcl.contract.map,29);assert.equal(g.s.contract,null)
    assert.equal(stop(g.s,29),undefined);assert.equal(canRide(g.s,29),false);assert.equal(g.s.finished,true)
    assert.ok(go(g,2));assert.equal(g.s.bossCleared,false)
    assert.deepEqual(new Adventure(structuredClone(g.s)).s.legacyCcl,g.s.legacyCcl)
  }
})
test('older CCL save without NEL completion relocates without granting access',()=>{
  const s=fresh().s;delete s.campaignVersion;Object.assign(s,{stage:30,level:30,finished:false})
  const g=new Adventure(s);assert.equal(g.zone.name,'Punggol Coast');assert.equal(g.s.level,30);assert.equal(g.s.finished,false);assert.equal(canRide(g.s,33),false)
})

test.skip('v30.0 cleared terminal save upgrades in place and opens Sector 2 without resetting progress',()=>{
  let g=atHarbour();assert.ok(go(g,2))
  for(let i=0;i<5;i++) {clear(g);if(i<4)assert.ok(go(g,1))}
  assert.equal(g.s.stage,36);assert.equal(g.s.level,60);assert.equal(g.s.xp,0)
  const before=structuredClone(g.s);g=new Adventure(before,()=>{},dice(71))
  assert.deepEqual(g.s, before);assert.equal(g.canReborn,false)
  assert.equal(lock(g.s,1),'');assert.equal(canRide(g.s,28),false)
  assert.ok(go(g,1));assert.equal(g.s.stage,28);assert.equal(g.s.level,60)
  assert.ok(firstClear(stop(g.s,36)));assert.equal(g.s.bossCleared,false)
  assert.equal(g.s.total,115)
  assert.equal(g.s.pien,before.pien);assert.equal(g.s.tuna,before.tuna)
  assert.deepEqual(g.s.gear,before.gear)
})
test.skip('Sector 2 restored ids, exact rosters and protected interchange regular patrols',()=>{
  const names=[['Ten Courts Tour Guide',"Guide's Hell Diorama Cart",'Ten Courts Tiger King'],['NUS Mugger Zombie',"Mugger's Textbook Trolley",'Bell-Curve Professor Acorn'],['Startup Hustle Bro',"Hustle Bro's Standing Desk",'Series Z Unicorn CEO'],['Star Vista Busker Diva',"Diva's Speaker Trolley",'Concert Diva Maestro'],['Brunch Influencer',"Influencer's Brunch Cart",'Latte Art Bear Godfather'],['Orchid Garden Tai Tai',"Tai Tai's Picnic Cart",'Orchid Empress Auntie']] // v43.10: CCL mob redo (xxRome) — Sector 2 rosters renamed
  for(const [i,id] of circle.slice(5,11).entries()){
    const z=stages[id];assert.deepEqual([...z.species,z.boss],names[i]);assert.equal(z.level,60+2*i);assert.equal(z.target,24)
    assert.ok(z.clearXP>0);assert.equal(z.clearXP+(z.target+4)*mobXP(z.level),xpGap(z.level,z.milestone))
    if([25,23].includes(id)){
      assert.equal(z.town,true);assert.equal(z.nodes.filter(n=>n.shop).length,4)
      assert.ok(layout(id).spawns.every(m=>m.y<0));assert.ok(z.exits.every(e=>e.y===0))
    }
  }
})
test('legacy Sector 2 records are archived, not mistaken for active campaign visits',()=>{
  const s=atHarbour().s;delete s.campaignVersion
  s.stops[28]={...blankStop(),bossCleared:true};s.stops[25]={...blankStop()}
  Object.assign(s,blankStop(),{stage:23,level:70,xp:50,bossCleared:true})
  const g=new Adventure(s);assert.equal(g.s.stage,last);assert.equal(g.s.level,70);assert.equal(g.s.xp,50)
  assert.ok(g.s.legacyCcl.records[23]);assert.ok(g.s.legacyCcl.records[28].bossCleared)
  for(const id of [23,25,28])assert.equal(stop(g.s,id),undefined)
  assert.equal(canRide(g.s,28),false)
})

test.skip('v30.1 completed Botanic Gardens save continues into Sector 3 without resetting progression',()=>{
  let g=atHarbour();assert.ok(go(g,2))
  for(let i=0;i<11;i++){clear(g);if(i<10)assert.ok(go(g,1))}
  assert.equal(g.s.stage,23);assert.equal(g.s.level,72);assert.equal(g.s.xp,0);assert.equal(g.s.total,265)
  const before=structuredClone(g.s);g=new Adventure(before,()=>{},dice(71))
  assert.deepEqual(g.s,before);assert.equal(g.canReborn,false);assert.equal(canRide(g.s,21),false)
  assert.equal(lock(g.s,1),'');assert.ok(go(g,1));assert.equal(g.s.stage,21)
  assert.equal(g.s.level,72);assert.equal(g.s.total,265);assert.ok(firstClear(stop(g.s,23)))
  assert.equal(g.s.pien,before.pien);assert.equal(g.s.tuna,before.tuna);assert.deepEqual(g.s.gear,before.gear)
  assert.ok(go(g,-1));assert.equal(g.s.stage,23);assert.ok(g.s.bossCleared)
})
test.skip('Sector 3 exact enemy rosters and independent Serangoon district with protected service areas',()=>{
  const names=[['Tuition Kid',"Tuition Kid's Book Trolley",'Kiasu Tiger Mum'],['Kopi Runner',"Runner's Kopi Cart",'Tech Park Landlord King'],['NEX Dog Mum',"Dog Mum's Pet Stroller",'NEX Dogfather'],['Night-Shift Bread Zombie',"Zombie's Croissant Cart",'Robo-Foreman Overseer'],['Ah Beng Mechanic',"Ah Beng's Tyre Cart",'Towkay Mechanic'],['Off-Day Domestic Helper',"Helper's Picnic Trolley",'Off-Day Construction King']] // v43.10: CCL mob redo (xxRome) — Sector 3 rosters renamed (Paya Lebar pair is the Sunday off-day set per xxRome)
  assert.equal(stages[4].name,'Serangoon');assert.equal(stages[4].boss,undefined);assert.equal(layout(4).spawns.length,0)
  assert.equal(stages[38].bg,'serangoon-cc');assert.equal(stages[4].bg,'serangoon');assert.ok(!stages[38].trail)
  assert.equal(stages[4].level,16);assert.equal(stages[38].level,76)
  assert.ok(stages[4].exits.every(e=>neighbor(4,e.step)!==38))
  for(const [i,id] of circle.slice(11,17).entries()){
    const z=stages[id];assert.deepEqual([...z.species,z.boss],names[i]);assert.equal(z.level,72+2*i);assert.equal(z.target,24)
    assert.ok(z.clearXP>0);assert.equal(z.clearXP+(z.target+4)*mobXP(z.level),xpGap(z.level,z.milestone))
    if([21,38,20,19].includes(id)){
      assert.equal(z.town,true);assert.equal(z.nodes.filter(n=>n.shop).length,4)
      assert.ok(layout(id).spawns.every(m=>m.y<0));assert.ok(z.exits.every(e=>e.y===0))
    }
  }
  const g=atHarbour();g.s.stops[4]={...blankStop(),stamps:[0,1,2]};assert.equal(stop(g.s,38),undefined);assert.equal(canRide(g.s,38),false)
})
test('pre-v30 Sector 3 map visits are archived even when their map IDs are active again',()=>{
  const s=atHarbour().s;delete s.campaignVersion;s.stops[21]={...blankStop(),bossCleared:true};s.stops[19]={...blankStop()}
  Object.assign(s,blankStop(),{stage:20,level:80,xp:23,bossCleared:true})
  const g=new Adventure(s);assert.equal(g.s.stage,last);assert.equal(g.s.level,80);assert.equal(g.s.xp,23)
  assert.ok(g.s.legacyCcl.records[21].bossCleared);assert.ok(g.s.legacyCcl.records[20].bossCleared)
  for(const id of [19,20,21,37,38,39])assert.equal(stop(g.s,id),undefined)
  assert.equal(canRide(g.s,21),false)
})
