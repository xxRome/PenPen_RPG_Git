// v56.19 — dungeon-run kill sound fix + event-sound parity sweep.
//
// Bug: the non-Grind dungeon-run branch of the kill handler escrowed
// XP and returned WITHOUT emit('kill'), so Normal/Hard/Chaos dungeon
// kills never reached the harp ladder (app.js onKillEvent). The
// sounds were never region-gated — campaign and Grind kills emitted
// on the same code path; the run branch simply skipped the emit.
// Parity gap: campaign boss kills emit the 'level' fanfare at the
// kill; dungeon boss kills go through settle()
// (progression/dungeons.js), which emitted only 'save' + 'facility'
// results. settle() now emits 'level' (it is called ONLY from
// dungeon boss kills). Note the fanfare also fires on map travel
// (enterDungeon / room portals) — pre-existing — so the boss-kill
// assertions below measure the DELTA across the boss strike itself,
// with no travel in between.
//
// These tests pin the emit behaviour at the Adventure event bus:
// exactly one 'kill' per kill on every path, exactly one extra
// 'level' at a dungeon boss kill, and the campaign path unchanged.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {ground} from '../dist/js/world/plane.js'
import {GRIND_QUOTA} from '../dist/js/progression/dungeon-numbers.js'

function hub(){
  const events=[]
  const g=new Adventure(null,k=>events.push(k),dice(3))
  Object.assign(g.s,{stage:1001,x:2040,level:560,seed:43})
  g.recalculate();g.load();g.s.hp=g.maxHP;g.s.mp=g.maxMP;g.s.pien=100
  return {g,events}
}
function position(g,x,z=.5){Object.assign(g.player,{x,y:ground(z),z,grounded:true,upper:false})}
function strike(g,m){if(typeof m.z==='number')g.player.z=m.z;g.strike(m,1e12)}
const count=(events,k)=>events.filter(e=>e===k).length

test('run branch: every Normal dungeon kill emits exactly one kill event; boss kill adds the fanfare',()=>{
  const {g,events}=hub()
  assert.ok(g.enterDungeon(1010,'normal'))
  let kills=0
  for(let room=1;room<=4;room++){
    if(room===4){
      const boss=g.enemies.find(m=>m.boss)
      assert.ok(boss)
      const fanfareBefore=count(events,'level')
      strike(g,boss);kills++
      assert.equal(count(events,'level'),fanfareBefore+1,'boss kill itself plays the fanfare exactly once (settle)')
      assert.ok(g.run.result,'settle recorded the result')
    }else{
      for(const m of [...g.enemies]){strike(g,m);kills++}
    }
    assert.equal(count(events,'kill'),kills,`room ${room}: one kill event per kill`)
    assert.equal(g.run.kills,kills)
    position(g,3825);assert.ok(g.interact())
  }
  assert.equal(g.run,null)
  assert.equal(g.s.stage,1001)
})

test('run branch: Hard and Chaos kills emit the kill event too',()=>{
  const clears={hard:{normal:true,hard:false,chaos:false,bestRank:'C'},chaos:{normal:true,hard:true,chaos:false,bestRank:'B'}}
  for(const key of ['hard','chaos']){
    const {g,events}=hub()
    g.s.dungeonClears={1010:clears[key]}
    assert.ok(g.enterDungeon(1010,key),key)
    const before=count(events,'kill')
    strike(g,g.enemies[0])
    assert.equal(count(events,'kill'),before+1,key+': first kill sounds exactly once')
    assert.equal(g.run.kills,1)
  }
})

test('grind: kills still emit once each, boss kill gains the fanfare via settle',()=>{
  const {g,events}=hub()
  g.s.dungeonClears={1010:{normal:true,hard:true,chaos:true,bestRank:'S'}}
  assert.ok(g.enterDungeon(1010,'grind'))
  let kills=count(events,'kill')
  for(let room=1;room<=3;room++){
    g.run.roomKills=GRIND_QUOTA-1 // one kill short of the quota
    const m=g.enemies.find(e=>!e.boss)
    strike(g,m);kills++
    assert.equal(count(events,'kill'),kills)
    assert.ok(g.s.bossCleared,'quota met opens the portal')
    position(g,3825);assert.ok(g.interact())
  }
  const boss=g.enemies.find(e=>e.boss)
  assert.ok(boss)
  const fanfareBefore=count(events,'level')
  strike(g,boss);kills++
  assert.equal(count(events,'kill'),kills,'grind boss kill: exactly one kill event')
  assert.equal(count(events,'level'),fanfareBefore+1,'grind boss kill: fanfare exactly once (settle)')
  assert.ok(g.run.result?.grind)
})

test('campaign control: a campaign kill emits exactly one kill event, no fanfare',()=>{
  const events=[]
  const g=new Adventure(null,k=>events.push(k),dice(3))
  Object.assign(g.s,{stage:1,x:410,level:324,seed:43})
  g.recalculate();g.load();g.s.hp=g.maxHP;g.s.mp=g.maxMP
  const m=g.enemies.find(e=>!e.boss)
  assert.ok(m,'campaign stage has a regular mob')
  strike(g,m)
  assert.equal(count(events,'kill'),1)
  assert.equal(count(events,'level'),0)
  assert.equal(g.s.total,1)
})
