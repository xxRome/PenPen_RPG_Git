// v56.20 — Grind pack (xxRome): endless respawns past the 50-kill
// quota, spawn count x1.3 (Grind only), the bonus-box ladder on total
// run kills, and the two-count objective line.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {dungeons,planeLayout} from '../dist/js/world/international.js'
import {ground} from '../dist/js/world/plane.js'
import {packageFor} from '../dist/js/progression/dungeons.js'
import {RULES,GRIND_QUOTA,GRIND_SPAWN_BOOST,GRIND_BOX_LADDER,grindBoxes,grindNextBox} from '../dist/js/progression/dungeon-numbers.js'
import {resultsPanel} from '../dist/js/ui/dungeons.js'

function hub(events){
  const g=new Adventure(null,(kind,...args)=>events?.push([kind,...args]),dice(3))
  Object.assign(g.s,{stage:1001,x:2040,level:500,seed:43})
  g.recalculate();g.load();g.s.hp=g.maxHP;g.s.mp=g.maxMP
  g.s.pien=100
  g.s.dungeonClears={1010:{normal:true,hard:true,chaos:true,bestRank:'A'}}
  return g
}
function position(g,x,z=.5){Object.assign(g.player,{x,y:ground(z),z,grounded:true,upper:false})}
function step(g,n,input={}){for(let i=0;i<n;i++)g.step(1/120,input)}
function kill(g,m){g.player.z=m.z;g.strike(m,1e12)}
function toBossRoom(g){
  for(let room=1;room<=3;room++){
    g.run.roomKills=GRIND_QUOTA-1
    kill(g,g.enemies.find(e=>!e.boss))
    assert.ok(g.s.bossCleared)
    position(g,3825);assert.ok(g.interact())
  }
  assert.equal(g.zone.room,4)
}

test('v56.20: the box ladder as coded — escalating gaps from the 1,700 / 2,000 anchors',()=>{
  assert.deepEqual(GRIND_BOX_LADDER,[200,300,425,575,750,950,1175,1425,1700,2000])
  const gaps=GRIND_BOX_LADDER.map((t,i)=>t-(GRIND_BOX_LADDER[i-1]??100))
  assert.deepEqual(gaps,[100,100,125,150,175,200,225,250,275,300]) // first rung at +100 over the 100 base, then each gap +25
  const cases=[[0,0],[199,0],[200,1],[299,1],[300,2],[424,2],[425,3],[1699,8],[1700,9],[1999,9],[2000,10],[2600,10]]
  for(const [kills,boxes] of cases)assert.equal(grindBoxes(kills),boxes,kills+' kills')
  assert.equal(grindNextBox(0),200);assert.equal(grindNextBox(199),200);assert.equal(grindNextBox(200),300)
  assert.equal(grindNextBox(950),1175);assert.equal(grindNextBox(2000),null);assert.equal(grindNextBox(2600),null)
})

test('v56.20: settle pays the ladder — 199/200/299/300/1699/1700/2000/2600 kills -> 0/1/1/2/8/9/10/10 chests',()=>{
  const cases=[[199,0,200],[200,1,300],[299,1,300],[300,2,425],[1699,8,1700],[1700,9,2000],[2000,10,null],[2600,10,null]]
  for(const [kills,boxes,next] of cases){
    const g=hub(),s=g.s
    assert.ok(g.enterDungeon(1010,'grind'))
    toBossRoom(g)
    const gearBefore=s.gear.length,pienBefore=s.pien
    g.run.kills=kills-1 // the boss kill itself is the last one
    kill(g,g.enemies.find(e=>e.boss))
    const r=g.run.result
    assert.ok(r&&r.grind===true)
    assert.equal(r.kills,kills)
    assert.equal(r.boxes,boxes,kills+' kills -> boxes')
    assert.equal(r.nextBox,next)
    assert.equal(r.gear.length,boxes,'each box is one rolled chest of gear')
    assert.equal(s.gear.length,gearBefore+boxes)
    // pien/tuna parts of the package are unchanged by the ladder
    assert.equal(r.pien,6);assert.equal(r.tuna,324*60)
    assert.equal(s.pien,pienBefore+6)
  }
})

test('v56.20: results screen shows boxes earned + next threshold (and the cap)',()=>{
  const g=hub()
  assert.ok(g.enterDungeon(1010,'grind'))
  toBossRoom(g)
  g.run.kills=949
  kill(g,g.enemies.find(e=>e.boss))
  let html=resultsPanel(g)
  assert.ok(html.includes('Boxes 6 · next at 1,175 kills'),html)
  const g2=hub()
  assert.ok(g2.enterDungeon(1010,'grind'))
  toBossRoom(g2)
  g2.run.kills=2599
  kill(g2,g2.enemies.find(e=>e.boss))
  html=resultsPanel(g2)
  assert.ok(html.includes('Boxes 10 · max boxes'),html)
})

test('v56.20: Normal/Hard/Chaos packages are untouched by the ladder (chest override is opt-in)',()=>{
  const s={level:500,gear:[],tuna:0,pien:0}
  const d=dungeons[0]
  assert.equal(packageFor(s,d,'normal','B',()=>.5).gear.length,RULES.normal.chests)
  assert.equal(packageFor(s,d,'hard','B',()=>.5).gear.length,RULES.hard.chests)
  assert.equal(packageFor(s,d,'chaos','B',()=>.5).gear.length,RULES.chaos.chests)
  assert.equal(packageFor(s,d,'normal','B',()=>.5).pien,6)
  assert.equal(packageFor(s,d,'chaos','B',()=>.5).pien,30)
  assert.equal(packageFor(s,d,'normal','B',()=>.5,false,0).gear.length,0)
  assert.equal(packageFor(s,d,'normal','B',()=>.5,false,7).gear.length,7)
})

test('v56.20: spawn census — Grind packs are round(old x 1.3); Normal/Hard/Chaos counts are the old formula exactly',()=>{
  assert.equal(GRIND_SPAWN_BOOST,1.3)
  const grown=(base,diff)=>{
    const rule=RULES[diff]
    const old=Math.min(base+(diff==='grind'?6:2),Math.ceil(base*rule.density))
    return diff==='grind'?Math.round(old*GRIND_SPAWN_BOOST):old
  }
  for(const d of dungeons){
    const skins=d.species.map((_,i)=>'int-'+d.id+'-'+i)
    for(let room=1;room<=4;room++){
      const zone={...d,id:d.id+room-1,room,packs:d.rooms[room-1].packs,skins,dungeon:d.id}
      for(const diff of ['normal','hard','chaos','grind']){
        const packs=room===4?(diff==='grind'?d.rooms[2].packs.slice(0,2):[]):d.rooms[room-1].packs
        let expected=packs.reduce((sum,p)=>sum+grown(p[2],diff),0)
        if(packs.length){
          if(RULES[diff].elite.includes(room))expected+=1 // the elite add
          if(room!==4)expected+=1 // the rare spawn
        }
        assert.equal(planeLayout(zone,diff,()=>.5).spawns.length,expected,`${d.id} room ${room} ${diff}`)
      }
    }
  }
})

test('v56.20: endless respawns — kills past 50 keep counting, respawning and paying; the quota cue fires once',()=>{
  const events=[],g=hub(events),s=g.s
  assert.ok(g.enterDungeon(1010,'grind'))
  g.run.roomKills=GRIND_QUOTA-1
  const m=g.enemies.find(e=>!e.elite&&!e.boss)
  kill(g,m)
  assert.equal(g.run.roomKills,GRIND_QUOTA)
  assert.ok(s.bossCleared,'portal opens at the quota')
  assert.equal(events.filter(([k,t])=>k==='cue'&&t==='Quota met · portal open').length,1)
  // five more kills in the same room: all count, all queue respawns
  for(let i=0;i<5;i++){
    const mob=g.enemies.find(e=>!e.boss&&e.hp>0)
    const xp0=s.xp,tuna0=s.tuna
    kill(g,mob)
    assert.ok(s.xp>xp0&&s.tuna>tuna0,'kill '+(i+1)+' past the quota still pays')
    step(g,300) // 2.5s > the 2s respawn wait
    assert.equal(mob.hp,mob.max,'kill '+(i+1)+' past the quota respawned')
    assert.ok(g.enemies.includes(mob))
  }
  assert.equal(g.run.roomKills,GRIND_QUOTA+5)
  assert.equal(events.filter(([k,t])=>k==='cue'&&t==='Quota met · portal open').length,1,'cue fired exactly once')
})

test('v56.20: objective line — both counts, all three states, cap wording, thousands separators',()=>{
  const g=hub()
  assert.ok(g.enterDungeon(1010,'grind'))
  g.run.kills=10;g.run.roomKills=10
  assert.equal(g.objective,'Grind · 10/50 room · 10 total · Room 1/4')
  g.run.kills=1234;g.run.roomKills=GRIND_QUOTA
  assert.equal(g.objective,'Grind · 1,234 kills · Next box 1,425 · Room 1/4')
  g.run.kills=2600;g.run.roomKills=GRIND_QUOTA+10
  assert.equal(g.objective,'Grind · 2,600 kills · 10 boxes · Room 1/4')
  toBossRoom(g)
  g.run.kills=2600
  assert.equal(g.objective,'Grind · Boss room · 2,600 kills · 10 boxes')
  g.run.kills=5
  assert.equal(g.objective,'Grind · Boss room · 5 kills · 0 boxes')
})

test('v56.20: non-Grind objective lines are untouched',()=>{
  const g=hub()
  assert.ok(g.enterDungeon(1010,'normal'))
  assert.match(g.objective,/^normal · 1\/4 · /)
})
