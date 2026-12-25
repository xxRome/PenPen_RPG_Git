import {createHash} from 'node:crypto'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {activeMapIds,stages} from '../dist/js/world/network.js'
function trace(){
  const hash=createHash('sha256')
  for(const id of activeMapIds.filter(i=>i<=129||stages[i].airport)){
    const g=new Adventure(null,()=>{},dice(10))
    Object.assign(g.s,{stage:id,x:410,y:0,seed:249,level:324})
    g.recalculate();g.load()
    for(let i=0;i<120;i++){
      if(i===5||i===49)g.jump()
      if(i===112)g.drop()
      g.step(1/120,{right:i<85,left:i>=85})
      const {x,y,vx,vy,jumps,grounded}=g.player
      hash.update(JSON.stringify([x,y,vx,vy,jumps,grounded,g.s.hp,g.enemies.length]))
    }
    hash.update(JSON.stringify(g.enemies.map(m=>[m.x,m.y,m.hp,m.skin])))
  }
  return hash.digest('hex')
}
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {dungeons,hubs,planeLayout} from '../dist/js/world/international.js'
import {sameLane,ground,ledge} from '../dist/js/world/plane.js'
import {mapAssets} from '../dist/js/render/art-cache.js'
import {mobHP} from '../dist/js/progression/mob-hp.js'
import {xpCost} from '../dist/js/progression/xp.js'
import {shop,bagShop} from '../dist/js/progression/gear.js'
import {difficulties,entryLock,clearRank,firstXP,packageFor,restoreDungeon,exchangeBag} from '../dist/js/progression/dungeons.js'
import {parsePortableSave} from '../dist/js/save/portable-save.js'
import {bossCast} from '../dist/js/combat/dungeon-boss.js'

test('v45.06 movement and combat trace for all 128 original maps, baseline 1ef9830',()=>{
  assert.equal(trace(),'4bd377385582e9fe26c1d90d20d10894c0b2b4a6e5925d439ebfbe1d837f1963')
})
function hub(stage=1001){
  const g=new Adventure(null,()=>{},dice(3))
  Object.assign(g.s,{stage,x:680,level:500,seed:43})
  g.recalculate();g.load();g.s.hp=g.maxHP;g.s.mp=g.maxMP
  return g
}
function position(g,x,z=.5){
  Object.assign(g.player,{x,y:ground(z),z,grounded:true,upper:false})
}
function step(g,n,input={}){
  for(let i=0;i<n;i++)g.step(1/120,input)
}
test('airport save migration applies before validation, preserves stops/tickets, idempotent',()=>{
  for(const [old,id] of [[130,1000],[131,2000],[132,3000]]){
    assert.equal(stages[old],undefined)
    const s=hub().s
    delete s.dungeonClears;delete s.passport
    Object.assign(s,{stage:old,x:9000,y:-stages[id].tierY,routes:{pen:true,hnd:false,icn:true},stops:{130:{},131:{},132:{}}})
    const {candidate:g}=parsePortableSave(JSON.stringify(s),{keys:{},quick:{},sound:false})
    assert.equal(g.s.stage,id)
    assert.equal(g.player.y,-stages[id].tierY)
    assert.deepEqual(g.s.routes,{pen:true,hnd:false,icn:true})
    assert.deepEqual(Object.keys(g.s.stops),[1000,2000,3000].filter(i=>i!==id).map(String))
    assert.deepEqual(g.s.dungeonClears,{})
    const copy=new Adventure(structuredClone(g.s))
    assert.equal(copy.s.stage,id);assert.deepEqual(copy.s.stops,g.s.stops)
    Object.assign(copy.player,{x:250,y:0})
    assert.ok(copy.interact());assert.equal(copy.s.stage,id+1)
    position(copy,175);assert.ok(copy.interact());assert.equal(copy.s.stage,id)
  }
})
test('back and mid clear; front needs double; walk, drop and edge fall',()=>{
  for(const [z,double,upper] of [[0,false,true],[.5,false,true],[1,false,false],[1,true,true]]){
    const g=hub()
    position(g,900,z);step(g,3);assert.equal(g.player.y,ground(z))
    g.jump();step(g,61);if(double)g.jump()
    step(g,160)
    assert.equal(g.player.upper,upper)
    if(!upper)continue
    assert.equal(g.player.y,ledge)
    g.drop();step(g,8,{down:true});assert.equal(g.player.y,ledge)
    g.drop(true);assert.equal(g.player.jumps,0);assert.equal(g.player.vy,60)
    g.jump();step(g,120);assert.equal(g.player.y,ground(z))
  }
  const g=hub()
  position(g,900);g.jump();step(g,145);step(g,108,{right:true})
  assert.equal(g.player.grounded,false);step(g,80);assert.equal(g.player.y,ground(.5))
  step(g,90,{up:true});assert.equal(g.player.z,0)
  step(g,160,{down:true});assert.equal(g.player.z,1)
})
test('KOMTAR HP, mode, elite, lane damage, no loot on loss, reload ends instance',()=>{
  assert.equal(mobHP(324)*3,13501584)
  assert.equal(stages[1013].bossHealth,810095040)
  const g=hub()
  assert.ok(g.enterDungeon(1010,'normal'))
  const m=g.enemies[0],s=g.s
  assert.equal(m.hp,13501584)
  const purse=()=>[s.tuna,s.pien,s.gear.length,s.xp,s.total]
  const before=purse()
  g.strike(m,1e12);assert.equal(m.hp,13501584)
  assert.equal(sameLane({z:0},{z:.14}),false)
  g.player.z=m.z;g.strike(m,1e12);step(g,610)
  assert.equal(g.enemies.length,8);assert.deepEqual(s.respawns,{})
  position(g,3825);assert.equal(g.interact(),false)
  assert.equal(new Adventure(structuredClone(s)).s.stage,1001)
  g.player.immune=0;g.stats.dodge=0;g.hurt(2,1e10)
  assert.equal(g.status,'failed');g.leaveRun()
  assert.equal(s.stage,1001);assert.deepEqual(purse(),before)
})
test('entry, ranks, shop ceiling, XP chunk, rarity upgrade and sanitization',()=>{
  assert.ok(entryLock(323,{},dungeons[0],'normal'))
  assert.ok(entryLock(500,{},dungeons[1],'normal'))
  assert.ok(entryLock(500,{},dungeons[0],'hard'))
  assert.ok(entryLock(500,{1010:{normal:true}},dungeons[0],'chaos'))
  assert.equal(entryLock(500,{1010:{normal:true}},dungeons[1],'normal'),'')
  assert.deepEqual([[100,0],[250,.2],[30,1]].map(a=>clearRank(...a)),['S','A','B'])
  assert.equal(firstXP(324),xpCost(324)*.1)
  const s=hub().s
  assert.equal(Math.max(...shop(s).map(o=>o.level)),300)
  assert.equal(Math.max(...bagShop().map(o=>o.level)),360)
  for(const [i,key] of difficulties.entries()){
    const r=packageFor(s,dungeons[0],key,'S',()=>0)
    assert.equal(r.gear.length+2,i+3);assert.ok(r.tuna&&r.pien)
    assert.deepEqual(r.gear.map(o=>o.quality),[1,...Array(i).fill(0)])
    assert.ok(r.gear.every(o=>o.level===324))
  }
  s.passport={countries:{1000:true}};s.dungeonClears={1010:{normal:'true'},22:{normal:true}}
  restoreDungeon(s);assert.deepEqual(s.dungeonClears,{});assert.deepEqual(s.passport,{countries:{},hubs:{}})
})
test('all 33 runs × 3 difficulties, clear packages, no repeat first bonus, passport and bag exchange',()=>{
  assert.equal(hubs.length,11);assert.equal(dungeons.length,33)
  const g=hub()
  for(const d of dungeons){
    g.s.stage=d.hub;g.s.x=680;g.load()
    for(const [i,key] of [...difficulties,'normal'].entries()){
      assert.ok(g.enterDungeon(d.id,key))
      for(let room=1;room<=4;room++){
        assert.equal(g.zone.id,d.id+room-1)
        for(const [,path] of mapAssets(g.s.stage))assert.ok(existsSync(new URL('../dist/'+path,import.meta.url)),path)
        assert.equal(g.wave.length,planeLayout(g.zone,key).spawns.length)
        const elite=g.wave.find(m=>m.elite)
        assert.equal(!!elite,key==='chaos'||room===2||key==='hard'&&room===3)
        const hp=mobHP(d.level)*3*[1,1.5,2.5,1][i]
        if(elite)assert.equal(elite.hp,Math.round(Math.round(hp)*2.4))
        if(room===4)assert.equal(g.enemies.find(m=>m.boss).max,Math.round(hp*60))
        for(const m of [...g.enemies]){
          g.player.z=m.z;g.strike(m,1e12)
        }
        assert.ok(g.s.bossCleared)
        if(room===4){
          const r=g.run.result
          assert.equal(r.gear.length,[1,2,3,1][i])
          assert.ok(r.gear.every(o=>o.level===d.level))
          assert.equal(r.bonus,i===3?0:firstXP(d.level))
        }
        position(g,3825);assert.ok(g.interact())
      }
      assert.equal(g.s.stage,d.hub);assert.equal(g.run,null)
    }
  }
  const save=new Adventure(structuredClone(g.s))
  assert.equal(Object.keys(save.s.passport.hubs).length,11)
  assert.equal(Object.keys(save.s.passport.countries).length,3)
  position(save,2800);assert.ok(exchangeBag(save));assert.equal(save.s.gear.at(-1).level,499)
})
test('boss phase switch and Chaos soft enrage, lane dodge on telegraph',()=>{
  for(const key of difficulties){
    let hits=0
    const g={player:{x:100,z:.5},runDifficulty:key,hurt:()=>hits++}
    const m={x:200,hp:100,max:100,cool:0}
    bossCast(g,m,.1);assert.equal(m.column,key==='chaos')
    if(key==='chaos')g.player.x=500
    else g.player.z=0
    bossCast(g,m,2);assert.equal(hits,0)
    m.hp=50;bossCast(g,m,92)
    assert.equal(m.column,key==='hard');assert.equal(m.enraged,key==='chaos')
  }
})
test('all nine classes can attack in lane and movement does not change body size',()=>{
  for(let id=0;id<9;id++){
    const g=hub()
    g.select(id);const width=g.hero.width
    g.enterDungeon(1010,'normal')
    const m=g.enemies[0]
    position(g,m.x-70,m.z);g.attack();step(g,180)
    assert.ok(m.hp<m.max,g.hero.name)
    assert.ok(g.enemies.filter(e=>!sameLane(g.player,e)).every(e=>e.hp===e.max))
    step(g,160,{down:true})
    assert.equal(g.hero.width,width)
    assert.equal(g.player.z,1)
  }
})
