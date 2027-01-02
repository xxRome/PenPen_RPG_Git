// v49.17 — Dungeon Mechanics bundle (xxRome, released 2026-12-26):
// Tweak 1 kill-EXP visibility, Tweak 2 Grind mode, Tweak 3 menu.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {dungeons,planeLayout} from '../dist/js/world/international.js'
import {ground} from '../dist/js/world/plane.js'
import {difficulties,modes,entryLock,signatureAttack,restoreDungeon} from '../dist/js/progression/dungeons.js'
import {RULES,GRIND_QUOTA,entryFor,payoutFor,grindPien} from '../dist/js/progression/dungeon-numbers.js'
import {dungeonPanel,resultsPanel} from '../dist/js/ui/dungeons.js'

function hub(){
  const g=new Adventure(null,()=>{},dice(3))
  Object.assign(g.s,{stage:1001,x:2040,level:500,seed:43}) // v52.00: x 680 -> 2040, the Dungeon Bot's new slot in the hub service order
  g.recalculate();g.load();g.s.hp=g.maxHP;g.s.mp=g.maxMP
  g.s.pien=100
  g.s.dungeonClears={1010:{normal:true,hard:true,chaos:true,bestRank:'A'}}
  return g
}
function position(g,x,z=.5){Object.assign(g.player,{x,y:ground(z),z,grounded:true,upper:false})}
function step(g,n,input={}){for(let i=0;i<n;i++)g.step(1/120,input)}
function kill(g,m){g.player.z=m.z;g.strike(m,1e12)}

test('v49.17: Grind is a RULES mode outside the progression difficulties',()=>{
  assert.deepEqual(difficulties,['normal','hard','chaos'])
  assert.deepEqual(modes,['normal','hard','chaos','grind'])
  // v58.07 authorized 2027-01-02: entry/pien are no longer RULES
  // fields — they are level-derived in dungeon-numbers.js. Grind
  // entry stays 0 and its settle Pien is grindPien (E x (5+2x steps)).
  assert.deepEqual(
    {hp:RULES.grind.hp,damage:RULES.grind.damage,density:RULES.grind.density,object:RULES.grind.object,tuna:RULES.grind.tuna,chests:RULES.grind.chests,weights:RULES.grind.weights},
    {hp:3,damage:3,density:1.6,object:.6,tuna:1,chests:1,weights:RULES.normal.weights})
  assert.equal(entryFor(324,'grind'),0)
  assert.equal(grindPien(324,0),30) // E=6 base 5E on any clear
  assert.equal(payoutFor(324,'normal'),30)
  assert.equal(GRIND_QUOTA,50)
  // signature charms never count Grind
  // v56.25: SIGNATURE_ATTACK is per-difficulty now (5/15/20), so a full
  // dungeon record contributes 40, not 45.
  assert.equal(signatureAttack({dungeonClears:{1010:{normal:true,hard:true,chaos:true,grind:true}}}),40)
})

test('v49.17: Grind unlocks per dungeon only after a Chaos clear',()=>{
  const d=dungeons[0]
  assert.equal(entryLock(500,{},d,'grind'),'Clear chaos first')
  assert.equal(entryLock(500,{1010:{normal:true,hard:true}},d,'grind'),'Clear chaos first')
  assert.equal(entryLock(500,{1010:{normal:true,hard:true,chaos:true}},d,'grind'),'')
  const g=hub()
  g.s.dungeonClears={}
  assert.equal(g.enterDungeon(1010,'grind'),false)
  g.s.dungeonClears={1010:{normal:true,hard:true,chaos:true,bestRank:'A'}}
  assert.ok(g.enterDungeon(1010,'grind'))
  assert.equal(g.runDifficulty,'grind')
})

test('v49.17: planeLayout — Grind pack growth and boss-room adds',()=>{
  const zone1010={...dungeons[0],id:1010,room:1,packs:dungeons[0].rooms[0].packs,skins:dungeons[0].species.map((_,i)=>'int-1010-'+i)}
  const base=dungeons[0].rooms[0].packs[0][2]
  const grind=planeLayout(zone1010,'grind',()=>.5)
  const normal=planeLayout(zone1010,'normal',()=>.5)
  assert.ok(grind.spawns.length>normal.spawns.length)
  const bossZone={...zone1010,id:1013,room:4,packs:[],dungeon:1010}
  assert.equal(planeLayout(bossZone,'normal',()=>.5).spawns.length,0)
  assert.ok(planeLayout(bossZone,'grind',()=>.5).spawns.length>=10) // two room-3 packs of adds
})

test('v49.17: Grind pays EXP + Tuna on kill, respawns in-run, quota opens the portal',()=>{
  const g=hub(),s=g.s
  assert.ok(g.enterDungeon(1010,'grind'))
  const xp0=s.xp,tuna0=s.tuna
  const m=g.enemies.find(e=>!e.elite&&!e.boss)
  assert.ok(m)
  kill(g,m)
  assert.ok(s.xp>xp0,'EXP paid immediately')
  assert.ok(s.tuna>tuna0,'Tuna paid immediately')
  assert.equal(g.run.xp,0) // nothing escrowed in Grind
  assert.ok(g.run.xpEarned>0&&g.run.tunaEarned>0)
  assert.equal(g.run.roomKills,1)
  assert.equal(m.hp,0)
  step(g,300) // 2.5s > the flat 2s Grind respawn wait (v49.20, xxRome)
  assert.equal(m.hp,m.max,'mob respawned at full HP while quota unmet')
  // v49.20: the corpse purge in projectiles.js removes dead mobs from
  // g.enemies — the respawn must put the mob BACK in the array, not
  // just restore HP on a detached object (the original v49.17 bug).
  assert.ok(g.enemies.includes(m),'respawned mob is back in g.enemies')
  // quota: at 50 the portal opens — and since v56.20 (xxRome) the
  // respawns NO LONGER stop: the quota is a gate, not a cap.
  g.run.roomKills=49
  const m2=g.enemies.find(e=>!e.elite&&!e.boss&&e!==m)
  kill(g,m2)
  assert.equal(g.run.roomKills,50)
  assert.ok(s.bossCleared)
  assert.equal(g.run.respawns.length,1) // v56.20: the quota kill itself queues a respawn
  step(g,600)
  assert.equal(m2.hp,m2.max,'v56.20: mobs keep respawning after the quota is met')
  assert.ok(g.enemies.includes(m2))
  // kills keep counting and paying past 50
  const xp1=s.xp,tuna1=s.tuna
  kill(g,m2)
  assert.equal(g.run.roomKills,51)
  assert.ok(s.xp>xp1&&s.tuna>tuna1,'EXP + Tuna keep paying past the quota')
})

test('v49.17: Grind boss room — adds respawn until the boss dies; clear pays the Normal package pien/tuna (chests by the v56.20 ladder)',()=>{
  const g=hub(),s=g.s
  assert.ok(g.enterDungeon(1010,'grind'))
  for(let room=1;room<=3;room++){
    g.run.roomKills=49
    kill(g,g.enemies.find(e=>!e.boss))
    assert.ok(s.bossCleared)
    position(g,3825);assert.ok(g.interact())
  }
  assert.equal(g.zone.room,4)
  const boss=g.enemies.find(e=>e.boss),adds=g.enemies.filter(e=>!e.boss)
  assert.ok(boss&&adds.length>=10)
  const add=adds[0]
  kill(g,add);assert.equal(add.hp,0)
  step(g,300) // flat 2s wait (v49.20)
  assert.equal(add.hp,add.max,'boss-room adds respawn while the boss lives')
  assert.ok(g.enemies.includes(add),'respawned boss-room add is back in g.enemies (v49.20)')
  const rankBefore=s.dungeonClears[1010].bestRank,pienBefore=s.pien,gearBefore=s.gear.length
  kill(g,boss)
  const r=g.run.result
  assert.ok(r&&r.grind===true)
  assert.equal(r.rank,null);assert.equal(r.bonus,0);assert.equal(r.featuredBonus,false)
  // v56.20: chests come from the bonus-box ladder on total run kills.
  // This clear totals 5 kills (3 room kills + 1 add + the boss), far
  // under the 200 first rung, so it earns 0 boxes — the ladder as
  // written has no clear-guarantee (the pre-v56.20 flat 1 chest is
  // gone). The Tuna part of the package is unchanged.
  // v58.07 authorized 2027-01-02: the settle Pien is now grindPien —
  // this dungeon is Lv324 (E=6), 0 steps, so 6 x 5 = 30 (was flat 6).
  assert.equal(r.kills,5)
  assert.equal(r.boxes,0);assert.equal(r.nextBox,200)
  assert.equal(r.gear.length,0)
  assert.equal(r.pien,30);assert.equal(r.tuna,324*60)
  assert.equal(s.pien,pienBefore+30)
  assert.equal(s.gear.length,gearBefore)
  assert.equal(s.grindClears[1010],1)
  assert.equal(s.dungeonClears[1010].bestRank,rankBefore) // progression record untouched
  assert.ok(r.kills>0&&r.xpEarned>0)
  const html=resultsPanel(g)
  assert.ok(html.includes('Grind clear')&&html.includes('paid on kill'))
})

test('v49.17: grindClears survive restore sanitisation; junk is dropped',()=>{
  const s={dungeonClears:{},grindClears:{1010:2,9999:5,1014:-1,1018:1.5}}
  restoreDungeon(s)
  assert.deepEqual(s.grindClears,{1010:2})
})

test('v49.17 Tweak 1: a Normal clear result carries the escrowed kill-EXP total',()=>{
  const g=hub(),s=g.s
  s.dungeonClears={}
  assert.ok(g.enterDungeon(1010,'normal'))
  let escrowed=0
  for(let room=1;room<=4;room++){
    for(const m of [...g.enemies]){kill(g,m)}
    escrowed=g.run.xp
    if(room<4){position(g,3825);assert.ok(g.interact())}
  }
  const r=g.run.result
  assert.ok(r&&escrowed>0)
  assert.equal(r.xpKills,escrowed)
  assert.ok(resultsPanel(g).includes('Kill EXP +'))
})

test('v49.17 Tweak 3: menu — selectable rows, four tiles, no featured, no pips',()=>{
  const g=hub(),s=g.s
  s.dungeonClears={}
  let html=dungeonPanel(g)
  assert.ok(html.includes('class="drow'))
  assert.ok(html.includes('tile normal')&&html.includes('tile hard')&&html.includes('tile chaos')&&html.includes('tile grind'))
  assert.ok(html.includes('Clear Chaos first')) // Grind tile locked with its reason
  assert.ok(html.includes('Enter KOMTAR Tower · Normal →'))
  assert.ok(!html.includes('Featured')&&!html.includes('featured'))
  assert.ok(!html.includes('◇')) // no clears pips anywhere in the menu
  assert.ok(html.includes('Pien')) // balance as a pill chip in the header
  s.dungeonClears={1010:{normal:true,hard:true,chaos:true,bestRank:'S'}}
  html=dungeonPanel(g)
  assert.ok(html.includes('50 kills / room · Mobs respawn'))
  assert.ok(html.includes('EXP + Tuna on kill'))
  assert.ok(html.includes('Best · S'))
})
