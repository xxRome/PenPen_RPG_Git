// v56.21 — intl dungeon bosses join the standard kit (Ball /
// Horizontal / Vertical) with % max HP damage (xxRome).
//
// What this pins:
// - The damage table itself (dungeon-numbers.js BOSS_KIT_DAMAGE):
//   Normal 10/20/25, Hard 15/25/30, Chaos 20/30/40, Grind = Chaos.
// - hurt()'s kit path: a kit hit is EXACTLY round(pct x maxHP) —
//   threat, mode.damage, Defense reduction, the .15 floor and any
//   enrage multiplier are all bypassed; the result is identical at
//   Lv320 and Lv560 (level-independence). Guard BUFFS still apply
//   (the micro-flag: buff factor, not the Defense stat).
// - A real boss-room fight: the pattern fires Ball -> Horizontal ->
//   Vertical in order with all six boss sound events, the Ball is a
//   real projectile whose hit lands through the kit path, and the
//   strikes land their table %s on a player who stays in the
//   footprint. (Pattern/dodge semantics at the unit level are pinned
//   in tests/v46.00-dungeons.test.js; the enrage cadence pin lives
//   there too.)
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {ground} from '../dist/js/world/plane.js'
import {dungeons} from '../dist/js/world/international.js'
import {BOSS_KIT_DAMAGE,bossKitPct} from '../dist/js/progression/dungeon-numbers.js'
import {buffValue} from '../dist/js/progression/progression.js'

function hub(level=560){
  const events=[]
  const g=new Adventure(null,(k,v)=>events.push([k,v]),dice(3))
  Object.assign(g.s,{stage:1001,x:2040,level,seed:43})
  g.recalculate();g.load();g.s.hp=g.maxHP;g.s.mp=g.maxMP;g.s.pien=100
  return {g,events}
}
function position(g,x,z=.5){Object.assign(g.player,{x,y:ground(z),z,grounded:true,upper:false})}
function strikeDead(g,m){if(typeof m.z==='number')g.player.z=m.z;g.strike(m,1e12)}

test('the % table: Normal 10/20/25, Hard 15/25/30, Chaos 20/30/40, Grind = Chaos',()=>{
  assert.deepEqual(BOSS_KIT_DAMAGE.normal,{ball:10,platform:20,vertical:25})
  assert.deepEqual(BOSS_KIT_DAMAGE.hard,{ball:15,platform:25,vertical:30})
  assert.deepEqual(BOSS_KIT_DAMAGE.chaos,{ball:20,platform:30,vertical:40})
  assert.deepEqual(BOSS_KIT_DAMAGE.grind,BOSS_KIT_DAMAGE.chaos)
  for(const key of Object.keys(BOSS_KIT_DAMAGE))for(const type of ['ball','platform','vertical'])
    assert.equal(bossKitPct(key,type),BOSS_KIT_DAMAGE[key][type])
  assert.equal(bossKitPct(undefined,'vertical'),25,'unknown difficulty falls back to Normal')
})

test('hurt() kit path: exactly pct x maxHP at Lv320 and Lv560 — threat, reduction and enrage cannot move it',()=>{
  for(const level of [dungeons[0].level,560]){
    const {g}=hub(level)
    g.s.dungeonClears={[dungeons[0].id]:{normal:true,hard:true,chaos:false,bestRank:'B'}} // entryLock chain
    assert.ok(g.enterDungeon(dungeons[0].id,'chaos'))
    const boss=g.enemies.find(m=>m.boss)??{x:g.player.x,boss:true}
    g.player.immune=0;g.stats.dodge=0
    const full=g.maxHP
    for(const pct of [20,30,40]){
      g.s.hp=full;g.player.immune=0 // hurt() sets 1.25 s immunity per landed hit
      // Worst case stacked against the kit: a huge threat multiplier
      // and a source carrying the old enrage damage bonus.
      g.threat=999
      const before=g.s.hp
      g.hurt(g.player.x+500,0,{...boss,enrageBonus:1},pct)
      assert.equal(before-g.s.hp,Math.round(full*pct/100),`Lv${level}: ${pct}% hit is exact`)
    }
    // The flat path is NOT exact under the same conditions — the two
    // paths are genuinely different code.
    g.s.hp=full;g.player.immune=0
    g.hurt(g.player.x+500,1000,boss)
    assert.notEqual(full-g.s.hp,1000,'flat damage still runs the threat/reduction pipeline')
  }
})

test('hurt() kit path: guard buffs still apply (buff factor, not the Defense stat)',()=>{
  const {g}=hub()
  g.select(6) // Pengu — his S buff is a guard buff (buffValue 'guard')
  assert.ok(g.enterDungeon(dungeons[0].id,'normal'))
  const boss=g.enemies.find(m=>m.boss)??{x:g.player.x,boss:true}
  g.player.immune=0;g.stats.dodge=0
  g.s.boosts=[0,999] // S buff active
  const gv=buffValue(g.s,'guard')
  assert.ok(gv>0,'fixture guard buff is live: '+gv)
  assert.equal(buffValue(g.s,'reflect'),0,'fixture has no reflect factor')
  const full=g.maxHP,before=g.s.hp
  g.hurt(g.player.x+500,0,boss,40)
  assert.equal(before-g.s.hp,Math.round(full*40/100*(1-Math.min(85,gv)/100)),
    'kit hit reduced by exactly the guard buff factor — and by nothing else')
})

test('real boss-room fight (Normal, MY): pattern order, six sounds, kit %s land',()=>{
  const {g,events}=hub()
  assert.ok(g.enterDungeon(dungeons[0].id,'normal'))
  for(let room=1;room<=3;room++){
    for(const m of [...g.enemies])strikeDead(g,m)
    position(g,3825);assert.ok(g.interact())
  }
  const boss=g.enemies.find(m=>m.boss)
  assert.ok(boss,'boss room reached')
  const kitPcts=[]
  const hurt0=g.hurt.bind(g)
  g.hurt=(x,d,src,pct)=>{if(pct!=null)kitPcts.push(pct);hurt0(x,d,src,pct)}
  // Park the player in the boss's lane, 250 px away, and hold the
  // spot (the boss roams): every attack in the burst should land.
  for(let i=0;i<Math.round(16/(1/60));i++){
    g.s.hp=g.maxHP;g.player.immune=0
    position(g,boss.x+250,.5)
    g.step(1/60,{})
    if(kitPcts.length>=3)break
  }
  assert.deepEqual(kitPcts.slice(0,3),[10,20,25],
    'Ball (projectile) -> Horizontal (lane) -> Vertical (column), each at its table %')
  const sounds=events.filter(([k])=>k==='boss').map(([,v])=>v)
  for(const s of ['ballwarn','ballfire','platwarn','platfire','vertwarn','vertfire'])
    assert.ok(sounds.includes(s),'boss sound event fired: '+s)
  assert.ok(sounds.indexOf('ballwarn')<sounds.indexOf('ballfire'),'warning precedes its shot')
  assert.equal(boss.enrageBonus,0,'the boss never feeds a damage enrage')
  assert.ok(!g.run.result,'the run is still live — settle untouched by the kit')
})
