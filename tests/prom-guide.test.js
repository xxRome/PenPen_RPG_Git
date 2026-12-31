import test from 'node:test'
import assert from 'node:assert/strict'
import {STATIONS,tutorialZone} from '../dist/js/world/tutorial.js'
import {Adventure} from '../dist/js/core/game.js'
import {beginTutorial} from '../dist/js/progression/tutorial.js'
import {guideCard} from '../dist/js/ui/tutorial-examples.js'
import {defaults} from '../dist/js/ui/controls.js'
import {heroes} from '../dist/js/core/data.js'
import {lessons} from '../dist/js/world/prom-guide.js'
import {freshTutorial,restoreTutorial,tutorialTick,tutorialTarget,tutorialLeave} from '../dist/js/progression/tutorial.js'
import {tutPanel,tutAction,tutInteractOpen,healingTip} from '../dist/js/ui/tutorial-ui.js'

function fixture(){
  const events=[]
  return {zone:tutorialZone(),s:{id:0,tutorial:freshTutorial(),stock:{}},
    player:{x:250,grounded:true},enemies:[],events,cue(){},emit(kind,value){if(kind==='facility')events.push(value)}}
}
test('Promenade station anchors, gate and deck interaction',()=>{
  const g=fixture()
  assert.deepEqual(STATIONS.map(st=>st.x),[250,1020,1760])
  assert.equal(STATIONS[2].gate,g.zone.length/2)
  assert.equal(tutorialTarget(g).hud,'#identity')
  g.s.id=1
  tutorialTick(g)
  assert.match(tutorialTarget(g).hud,/right/)
  g.player.x=1020
  assert.equal(tutorialTarget(g).hud,'#jump')
  g.node=g.zone.nodes.find(n=>n.service==='tut-penah')
  assert.equal(g.node.x,g.player.x)
  assert.equal(tutorialTarget(g).hud,'#interact')
  g.s.tutorial.step=2
  g.player.x=1760
  assert.equal(tutorialTarget(g).hud,'#attack')
})
test('Five passive guides open once, survive restore and preserve rewards',()=>{
  const g=new Adventure()
  beginTutorial(g)
  g.events=[]
  g.emit=(kind,value)=>{if(kind==='facility')g.events.push(value)}
  g.s.tutorial.step=3
  tutorialTick(g)
  assert.deepEqual([g.s.stock.f0,g.s.stock.d0],[50,50])
  assert.equal(lessons.length,5)
  for(const [i,l] of lessons.entries()){
    assert.ok(l.x>2000 && l.x<g.zone.exits[1].x)
    g.player.x=l.x-1
    tutorialTick(g)
    assert.equal(g.events.length,i)
    g.player.x++
    tutorialTick(g)
    assert.equal(g.events[i],'tut-tip')
    const {body}=tutPanel(g,'tut-tip')
    assert.equal(body,guideCard(g,l))
    assert.ok(l.note && body.includes(l.note))
    assert.ok(l.tip && body.includes(l.tip))
    assert.doesNotMatch(guideCard(g,l),/data-do|data-gear|data-action|data-skill/)
    g.s=JSON.parse(JSON.stringify(g.s))
    restoreTutorial(g.s)
    tutorialTick(g)
    assert.equal(g.events.length,i+1)
    tutAction(g,'guide',i+3)
    assert.ok(tutPanel(g,'guidebook').body.includes(guideCard(g,l)))
  }
  assert.deepEqual([g.s.stock.f0,g.s.stock.d0],[50,50])
})
test('Earlier completed saves, early departures and skips bypass automatic tips',()=>{
  for(const mode of ['legacy','skip','leave']){
    const g=fixture()
    if(mode==='legacy'){g.s.tutorial={step:3,done:true};restoreTutorial(g.s)}
    else {g.s.tutorial.done=mode==='leave';tutorialLeave(g)}
    g.player.x=3900
    tutorialTick(g)
    assert.deepEqual(g.events,[])
    assert.deepEqual(g.s.stock,{})
  }
})

test('All heroes get real menu components with inert actions and remapped keys',()=>{
  const g=new Adventure()
  beginTutorial(g)
  for(let id=0;id<heroes.length;id++){
    g.select(id)
    const before=JSON.stringify(g.s)
    const cards=lessons.map(l=>guideCard(g,l,{...defaults,attack:'KeyQ'}))
    assert.match(cards[0],/class="ability"/)
    assert.match(cards[0],/<kbd>Q<\/kbd>/)
    assert.match(cards[1],/class="statline"/)
    assert.match(cards[1],/class="skillline"/)
    assert.match(cards[2],/stationRow2 st-visited/)
    assert.match(cards[2],/>Travel</)
    assert.match(cards[3],/class="focusGear"/)
    assert.match(cards[3],/Try \+1 star/)
    assert.match(cards[4],/class="saleConfirm"/)
    for(const card of cards){
      assert.match(card,/promExample" inert/)
      assert.match(card,/data-prom-target/)
      assert.doesNotMatch(card,/data-(do|gear|action|skill)=|NaN|undefined/)
    }
    assert.equal(JSON.stringify(g.s),before)
  }
})

test('Walk from spawn to Punggol Coast using the deck, combat and five automatic guides',()=>{
  const titles=[]
  const g=new Adventure(null,(kind,menu)=>{
    if(kind!=='facility')return
    tutInteractOpen(g,menu)
    if(menu==='tut-tip')titles.push(tutPanel(g,menu).title)
  },()=>.5)
  beginTutorial(g)
  g.select(2)
  const walkTo=x=>{
    for(let i=0;i<750&&g.player.x<x;i++)g.step(1/60,{right:true})
    assert.ok(g.player.x>=x)
  }
  walkTo(STATIONS[1].x-2)
  g.jump()
  for(let i=0;i<100;i++)g.step(1/60,{})
  assert.equal(g.node?.service,'tut-penah')
  g.interact()
  walkTo(1450)
  for(let i=0;i<500&&!g.s.tutorial.done;i++)g.step(1/60,{attack:true})
  assert.equal(g.s.tutorial.kills,3)
  walkTo(3930)
  assert.deepEqual(titles,lessons.map((l,i)=>(i+1)+' / 5 · '+l.title))
  assert.equal(tutorialTarget(g).hud,'#interact')
  g.interact()
  assert.equal(g.zone.name,'Punggol Coast')
  assert.deepEqual([g.s.level,g.s.stock.f0,g.s.stock.d0],[1,50,50])
})

test('Healing tip follows stocked HP shortcuts, including alternate bindings',()=>{
  const g=new Adventure()
  beginTutorial(g)
  const s=g.s
  assert.match(healingTip(s),/Finish training/)
  s.tutorial.done=true
  s.stock.d0=5
  assert.match(healingTip(s),/Stock up/)
  s.stock.f0=50
  // v56.02: Kaya Toast sits on potion0 now (starter slot order), not potion2.
  const mapped=healingTip(s,{...defaults,potion0:'KeyR'})
  assert.match(mapped,/Kaya Toast/)
  assert.match(mapped,/<kbd>R<\/kbd>/)
  s.stock.f0=0;s.stock.f1=1
  assert.match(healingTip(s),/Big Pau/)
  s.stock.f1=0
  s.stock.f2=3
  assert.match(healingTip(s),/Inventory → Potions/)
  assert.doesNotMatch(healingTip(s),/<kbd>|Teh O/)
  assert.equal(s.stock.f2,3)
})
