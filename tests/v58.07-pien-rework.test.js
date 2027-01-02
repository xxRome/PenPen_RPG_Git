// v58.07 — Dungeon Pien rework (xxRome, dungeon-pien-rework/SPEC.md,
// LOCKED): level-derived entry/payout (E = floor(level/50); entry
// E/2E/3E, Grind 0; payout = entry x 5) and ONE unified Grind kill
// ladder for boxes AND Pien (Pien = E x (5 + 2 x steps), settle-only).
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {dungeons} from '../dist/js/world/international.js'
import {packageFor} from '../dist/js/progression/dungeons.js'
import {RULES,dungeonEntry,entryFor,payoutFor,grindPien,grindSteps,grindBoxes,GRIND_BOX_LADDER} from '../dist/js/progression/dungeon-numbers.js'
import {dungeonPanel} from '../dist/js/ui/dungeons.js'

test('v58.07: RULES rows no longer carry flat entry/pien fields',()=>{
  for(const key of ['normal','hard','chaos','grind']){
    assert.ok(!('entry' in RULES[key]),key+' entry field gone')
    assert.ok(!('pien' in RULES[key]),key+' pien field gone')
  }
})

test('v58.07: spec anchors — Lv324 (E=6) and Lv717 (E=14), all four modes',()=>{
  assert.equal(dungeonEntry(324),6);assert.equal(dungeonEntry(717),14)
  // Normal / Hard / Chaos: entry E/2E/3E, payout = entry x 5
  assert.deepEqual(['normal','hard','chaos'].map(k=>[entryFor(324,k),payoutFor(324,k)]),[[6,30],[12,60],[18,90]])
  assert.deepEqual(['normal','hard','chaos'].map(k=>[entryFor(717,k),payoutFor(717,k)]),[[14,70],[28,140],[42,210]])
  // Grind: entry 0 at any level; settle Pien = E x (5 + 2 x steps)
  assert.equal(entryFor(324,'grind'),0);assert.equal(entryFor(717,'grind'),0)
  for(const [level,E] of [[324,6],[717,14]]){
    assert.equal(grindPien(level,0),5*E,level+' grind 0 kills = base 5E')
    assert.equal(grindPien(level,199),5*E,level+' grind 199 kills still base')
    assert.equal(grindPien(level,200),7*E,level+' grind 200 kills = 1 step')
    assert.equal(grindPien(level,2000),25*E,level+' grind 2,000 kills = 25E (calibration anchor)')
    assert.equal(grindPien(level,4800),39*E,level+' grind 4,800 kills = max 39E')
    assert.equal(grindPien(level,99999),39*E,level+' grind past the cap stays 39E')
  }
  assert.equal(grindSteps(4800),17);assert.equal(GRIND_BOX_LADDER.length,17)
  assert.equal(grindBoxes(4800),17) // boxes ARE the step count — one ladder
})

test('v58.07: the formula holds for every dungeon in the game',()=>{
  const s={level:900,gear:[],tuna:0,pien:0}
  for(const d of dungeons){
    const E=Math.floor(d.level/50)
    assert.equal(entryFor(d.level,'normal'),E,d.name)
    assert.equal(payoutFor(d.level,'normal'),5*E,d.name)
    assert.equal(payoutFor(d.level,'hard'),10*E,d.name)
    assert.equal(payoutFor(d.level,'chaos'),15*E,d.name)
    assert.equal(packageFor(s,d,'normal','B',()=>.5).pien,5*E,d.name+' package')
    assert.equal(packageFor(s,d,'hard','B',()=>.5).pien,10*E,d.name+' package')
    assert.equal(packageFor(s,d,'chaos','B',()=>.5).pien,15*E,d.name+' package')
  }
})

function hubAt(stage,clears){
  const g=new Adventure(null,()=>{},dice(3))
  Object.assign(g.s,{stage,x:2040,level:720,seed:43})
  g.recalculate();g.load();g.s.hp=g.maxHP;g.s.mp=g.maxMP
  g.s.pien=100
  g.s.dungeonClears=clears
  return g
}

test('v58.07: enterDungeon deducts the level-derived entry; a short purse is refused unspent',()=>{
  const clears={1010:{normal:true,hard:true,chaos:true,bestRank:'A'}}
  const g=hubAt(1001,clears)
  assert.ok(g.enterDungeon(1010,'normal'));assert.equal(g.s.pien,94) // 100 - 6
  g.leaveRun()
  assert.ok(g.enterDungeon(1010,'hard'));assert.equal(g.s.pien,82) // - 12
  g.leaveRun()
  assert.ok(g.enterDungeon(1010,'chaos'));assert.equal(g.s.pien,64) // - 18
  g.leaveRun()
  assert.ok(g.enterDungeon(1010,'grind'));assert.equal(g.s.pien,64) // Grind entry stays 0
  g.leaveRun()
  g.s.pien=5
  assert.equal(g.enterDungeon(1010,'normal'),false) // Normal is no longer free
  assert.equal(g.s.pien,5)
})

test('v58.07: Dungeon Bot menu shows per-dungeon entry/payout (Malaysia vs China)',()=>{
  const my=hubAt(1001,{1010:{normal:true,hard:true,chaos:true,bestRank:'A'}})
  my.dungeonSel={dungeon:1010,mode:'normal'}
  const myHtml=dungeonPanel(my)
  assert.ok(myHtml.includes('Entry 6 · Pays 30 Pien'),myHtml)
  assert.ok(myHtml.includes('Entry 12 · Pays 60 Pien'),myHtml)
  assert.ok(myHtml.includes('Entry 18 · Pays 90 Pien'),myHtml)
  assert.ok(myHtml.includes('Entry 0 · Pays 30 Pien on clear'),myHtml) // Grind base 5E at Lv324
  const last=dungeons.reduce((a,b)=>b.level>a.level?b:a)
  assert.equal(last.level,717)
  const clears={};clears[last.id]={normal:true,hard:true,chaos:true,bestRank:'A'}
  const cn=hubAt(last.hub,clears)
  cn.dungeonSel={dungeon:last.id,mode:'normal'}
  const cnHtml=dungeonPanel(cn)
  assert.ok(cnHtml.includes('Entry 14 · Pays 70 Pien'),cnHtml)
  assert.ok(cnHtml.includes('Entry 28 · Pays 140 Pien'),cnHtml)
  assert.ok(cnHtml.includes('Entry 42 · Pays 210 Pien'),cnHtml)
  assert.ok(cnHtml.includes('Entry 0 · Pays 70 Pien on clear'),cnHtml) // Grind base 5E at Lv717
})
