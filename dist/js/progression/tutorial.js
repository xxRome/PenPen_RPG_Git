// v50.00 (xxRome, Tutorial design chat): the Singapore Icons
// Promenade tutorial state machine. Simulation with TWO real
// carry-overs (spec): the Kaya Toast / Teh O stock bought in
// Station 4, and ONE real level (Lv1 -> Lv2 at Station 6; the AP/SP
// spent there are the real points and persist). Everything else
// tutorial-only is stripped on exit. All grants are one-time per
// save; the map stays revisit-able via the Route Map with no
// re-grants. Zone + copy: world/tutorial.js. Dialogs: ui/tutorial-ui.js.
import {STATIONS,INSTRUCTOR_X,TUT_ID} from '../world/tutorial.js'
import {ground} from '../world/plane.js'
import {ap,sp,skillSpendable,profile} from './progression.js'
import {createGear,findGear,maxStars,scrollQuote} from './gear.js'
import {items} from './supplies.js'
import {initRoaming} from '../combat/mob-movement.js'

// Exactly 50 Kaya Toast (4 Tuna) + 50 Teh O (3 Tuna) — and the
// stalls cap each purchase track at 50, so the allowance can never
// be misspent into a soft-lock.
export const TUT_ALLOWANCE=350
const bool=v=>v===true
const num=(v,max)=>Number.isSafeInteger(v)&&v>0?Math.min(v,max):0

export function freshTutorial(){
  return {step:0,done:false,skipped:false,guide:false,startId:0,
    penah:false,kills:0,allowance:false,boughtToast:0,boughtTeh:0,
    usedToast:false,usedTeh:false,gearSeen:false,soldBoot:false,
    levelGranted:false,scroll:0,star:0,pot:false,
    routeRead:false,routeTravelled:false,returned:false,
    intlA:false,intlB:false,gradKills:0,bossDead:false,skipOk:false,
    gearIds:[],weaponId:0,bootId:0}
}
export function restoreTutorial(s){
  const t=s.tutorial
  if(!t||typeof t!=='object')return
  const f=freshTutorial()
  for(const k of Object.keys(f)){
    if(k==='step')t.step=Number.isSafeInteger(t.step)?Math.max(0,Math.min(10,t.step)):0
    else if(k==='gearIds')t.gearIds=Array.isArray(t.gearIds)?t.gearIds.filter(Number.isSafeInteger):[]
    else if(k==='weaponId'||k==='bootId'||k==='startId')t[k]=Number.isSafeInteger(t[k])?t[k]:0
    else if(k==='boughtToast'||k==='boughtTeh')t[k]=num(t[k],50)
    else if(k==='kills')t[k]=num(t[k],3)
    else if(k==='gradKills')t[k]=num(t[k],5)
    else if(k==='scroll'||k==='star')t[k]=num(t[k],3)
    else t[k]=bool(t[k])
  }
}
// Begin a BRAND-NEW game on the Promenade. This is called only by
// the app's new-game entry points (first boot with no save, and the
// reset flow) — NOT by the Adventure constructor, so engine fixtures
// and imported/validated saves keep their own starting map. The
// starter stock is zeroed: it is earned in Station 4 now. Quick
// slots start on the (empty) second choices so Station 4's equip
// step is a real action: Shift/Ctrl read slots 0/1, and assign()
// swaps f0/d0 in from slots 2/3. (Starter gear is game-given to
// every save and comes along untouched.)
export function beginTutorial(g){
  const s=g.s
  s.tutorial=freshTutorial()
  s.tutorial.startId=s.id
  s.stage=TUT_ID;s.x=250;s.y=0;s.line='NE'
  s.stock={}
  for(const id of Object.keys(items))s.stock[id]=0
  s.slots=['f1','d1','f0','d0']
  g.load()
}
// app.js reaches this through globalThis (its import-stripped test
// harness cannot see module bindings — same pattern as __devMode).
globalThis.__tutorial={begin:beginTutorial}
// Keep the zone's dynamic bits in sync with the save's step: the
// instructor walks station to station, and the Station 8 return
// portal exists only between the fast-travel out and the ride back.
export function syncTutorialZone(g){
  if(!g.zone?.tutorial)return
  // A save with no tutorial state arriving here is a pre-v50
  // veteran: the tutorial counts as complete for them (no grants,
  // no stations) — initialise the state lazily, only on arrival.
  if(!g.s.tutorial)g.s.tutorial={...freshTutorial(),step:10,done:true,guide:true}
  const t=g.s.tutorial
  const ins=g.zone.nodes.find(n=>n.service==='tut-instructor')
  if(ins)ins.x=INSTRUCTOR_X(Math.min(t.step,9))
  const base=g.zone.exits.filter(e=>!e.tut||e.tut!=='shuttle')
  if(t.step===7&&t.routeTravelled&&!t.returned)
    // The shuttle waits on the GROUND at spawn — never copy an
    // exit's y here (since v50.03 exits[0] is the Skip portal,
    // whose y is its high platform).
    g.zone.exits=[{x:250,y:ground(.5),step:3,dest:TUT_ID,name:'Progression Board',tut:'shuttle'},...base]
  else g.zone.exits=base
}
function spawnTutMob(g,x,boss=false,drain=false){
  const y=ground(.5)
  const mob={x,z:.5,y,upper:false,id:-(100+g.enemies.length),tut:true,
    // v50.03: one Station 3 training mob also drains MP on hit, so
    // the player reaches the Station 4 drink step with MP spent.
    ...(drain?{mpDrain:15}:{}),
    hp:boss?260:45,max:boss?260:45,baseHP:boss?260:45,expectedHP:boss?260:45,base:y,
    dir:-1,speed:boss?30:44,skin:boss?'coast-nel-boss':(g.enemies.length%2?'coast-nel-2':'coast-nel-1'),
    seed:7,spark:.3,style:0,phase:1,w:boss?120:72,cool:1.4,stun:0,hit:0,aggro:true,
    territory:{left:x-170,right:x+170},name:boss?'Training Boss':'Training Mob',
    boss,elite:false,artHeight:boss?150:108,homeZ:.5}
  g.enemies.push(initRoaming(mob))
}
function advance(g){
  const s=g.s,t=s.tutorial
  t.step++
  if(t.step===2){spawnTutMob(g,1080,false,true);spawnTutMob(g,1220);spawnTutMob(g,1360)}
  if(t.step===3){
    s.hp=Math.ceil(g.maxHP*.58);s.mp=Math.floor(g.maxMP*.32)
    if(!t.allowance){t.allowance=true;s.tuna+=TUT_ALLOWANCE;g.cue('Tutorial Allowance · +'+TUT_ALLOWANCE+' Tuna — exactly enough for 50 Kaya Toast + 50 Teh O')}
  }
  if(t.step===5&&!t.levelGranted){
    t.levelGranted=true
    g.ensureLevel(2)
    g.cue('Training EXP · Level 2 — this level is REAL and stays')
  }
  if(t.step===9){spawnTutMob(g,3720);spawnTutMob(g,3780);spawnTutMob(g,3840);spawnTutMob(g,3900);spawnTutMob(g,3940,true)}
  syncTutorialZone(g)
  g.emit('save')
}
export function tutorialTick(g){
  const s=g.s,t=s.tutorial
  if(!t||!g.zone?.tutorial)return
  if(!t.done){
    const p=g.player
    // Eating/drinking is derived from stock: purchases are the only
    // source and consume() the only sink while on the Promenade.
    if(t.step===3){
      if(s.stock.f0<t.boughtToast)t.usedToast=true
      if(s.stock.d0<t.boughtTeh)t.usedTeh=true
      // v50.03 failsafe: the drink step can never soft-lock on a
      // full MP bar (regen can refill MP while the player shops).
      // The moment the drink objective is live with MP full, the
      // instructor script-drains it to ~60%.
      if(t.usedToast&&!t.usedTeh&&s.mp>=g.maxMP){
        s.mp=Math.floor(g.maxMP*.6)
        g.cue('Instructor PenPen · "Let me drain your MP so you can practise — now drink up."')
      }
    }
    if(t.step===0&&s.id!==t.startId)advance(g)
    // v50.03: Station 2 completes on talking to Pen Ah alone — the
    // drop-through is information only, never a requirement.
    else if(t.step===1&&t.penah)advance(g)
    else if(t.step===2&&t.kills>=3)advance(g)
    else if(t.step===3&&t.boughtToast>=50&&t.boughtTeh>=50&&s.slots[0]==='f0'&&s.slots[1]==='d0'&&t.usedToast&&t.usedTeh)advance(g)
    // v50.07: Station 5 has NO equip sub-step — the weapon has been
    // equipped since the Station 2 handover. Gear-page view + boot
    // sale complete the station.
    else if(t.step===4&&t.gearSeen&&t.soldBoot)advance(g)
    // Station 6 completes when everything SPENDABLE is spent: SP is
    // capped per skill at the character level, so at Lv2 the Basic
    // slot takes 2 of the 3 SP and the last point banks for Lv3 —
    // the real rule, taught in the station's copy.
    else if(t.step===5&&ap(s)===0&&[0,1,2,3,4,5,6].every(slot=>skillSpendable(s,slot)===0))advance(g)
    else if(t.step===6&&t.scroll>=3&&t.star>=3&&t.pot)advance(g)
    else if(t.step===7&&t.routeTravelled&&t.returned)advance(g)
    else if(t.step===8&&t.intlA&&t.intlB)advance(g)
    const gate=STATIONS[t.step]?.gate??-1
    if(gate>0&&p.x>gate-30){p.x=gate-30;s.x=gate-30}
  }
}
export function tutorialKill(g,m){
  const t=g.s.tutorial;if(!t)return
  if(t.step===2)t.kills=Math.min(3,t.kills+1)
  if(t.step===9){
    t.gradKills=Math.min(5,t.gradKills+1)
    if(m.boss){t.bossDead=true;g.cue('Training Boss down · the exit portal is open')}
  }
  g.emit('save')
}
// Portal gate for the tutorial map. Returns true when handled;
// false lets the generic plane25d arrive run (the unlocked exit).
export function tutorialPortal(g,gate){
  const t=g.s.tutorial;if(!t)return false
  if(gate.tut==='skip'){
    if(t.done||t.skipOk)return false
    g.emit('facility','tut-skip');return true
  }
  if(gate.tut==='exit'){
    if(t.done)return false
    if(!t.bossDead){g.cue('Locked · clear the graduation fight first');return true}
    return false
  }
  if(gate.tut==='shuttle'){
    const p=g.player
    p.x=3380;p.z=.5;p.y=ground(.5);p.upper=false;g.s.x=3380
    t.returned=true
    g.cue('Portal ride · back at the Progression Board — portals are how you move between maps')
    g.emit('save');syncTutorialZone(g)
    return true
  }
  return false
}
// Any departure from the Promenade finalises the tutorial: strip
// the simulation gear, keep the real toast/teh stock and the real
// level, unlock the Guide Book.
export function tutorialLeave(g){
  const s=g.s,t=s.tutorial;if(!t)return
  if(t.gearIds.length){
    const ids=new Set(t.gearIds)
    for(const pr of s.profiles)pr.kit=pr.kit.map(id=>ids.has(id)?null:id)
    s.gear=s.gear.filter(o=>!ids.has(o.id))
    t.gearIds=[]
  }
  if(!t.done){t.done=true;t.skipped=!t.bossDead}
  t.guide=true
  g.emit('save')
}
export function grantPracticeGear(g){
  const s=g.s,t=s.tutorial
  if(!t||t.gearIds.length)return
  const weapon=createGear(s,{slot:0,level:1,quality:1})
  const cap=createGear(s,{slot:3,level:1,quality:0})
  const boot=createGear(s,{slot:5,level:1,quality:0})
  t.gearIds=[weapon.id,cap.id,boot.id];t.weaponId=weapon.id;t.bootId=boot.id
  // v50.07 (xxRome): the weapon arrives ALREADY EQUIPPED, like the
  // cap — there is no equip-the-weapon step anywhere in the tutorial.
  for(const pr of s.profiles){pr.kit[0]=weapon.id;pr.kit[3]=cap.id}
  g.emit('save')
}
export function tutBuy(g,id,qty){
  const s=g.s,t=s.tutorial,item=items[id]
  if(!t||t.step!==3)return 'The stalls are closed now.'
  const key=id==='f0'?'boughtToast':'boughtTeh'
  if(t[key]+qty>50)return 'Tutorial rule: at most 50 — that is all the allowance covers.'
  const cost=item.price*qty
  if(s.tuna<cost)return 'Not enough Tuna.'
  s.tuna-=cost;s.stock[id]+=qty;t[key]+=qty
  g.emit('save')
  return 'Bought '+qty+' × '+item.name
}
export function tutScroll(g){
  const s=g.s,t=s.tutorial,o=findGear(s,t.weaponId)
  if(!o||t.scroll>=3)return null
  const q=scrollQuote(o,'attack',1,2) // grade 2 = 100% practice scroll
  if(q){o.spent+=q.points;o.scrollBps.attack=(o.scrollBps.attack||0)+q.bps}
  o.scrollTouched=true;t.scroll++
  g.emit('save')
  return o
}
export function tutStar(g){
  const s=g.s,t=s.tutorial,o=findGear(s,t.weaponId)
  if(!o)return null
  if(t.scroll<3)return 'locked' // Star Enhancing unlocks only at 3/3 scroll slots
  if(t.star>=Math.min(3,maxStars(o)))return null
  o.stars++;t.star++
  g.emit('save')
  return o
}
export function tutPotential(g){
  const s=g.s,t=s.tutorial,o=findGear(s,t.weaponId)
  if(!o||t.pot)return null
  o.potential=0;o.lines=['attack'];t.pot=true
  g.emit('save')
  return o
}
export function tutorialObjective(g){
  const s=g.s,t=s.tutorial
  if(!t)return ''
  if(t.done)return 'Tutorial complete · the Promenade stays on your Route Map'
  switch(t.step){
    case 0:return 'Switch to a different PenPen (keys 1–9 or the Family page).'
    case 1:return 'Jump (Space / ↑, again mid-air to double-jump) onto the viewing deck and talk to Pen Ah (W).'
    case 2:return 'Defeat the training mobs with Z. ('+t.kills+'/3)'
    case 3:
      if(t.boughtToast<50)return 'Buy Kaya Toast ×50 at the Hawker Stall (W, then type 50).'
      if(t.boughtTeh<50)return 'Buy Teh O ×50 at the Drinks Stall (W, then type 50).'
      if(!(s.slots[0]==='f0'&&s.slots[1]==='d0'))return 'Equip them: open Inventory (I) and set Kaya Toast as Food, Teh O as Drink.'
      if(!t.usedToast)return 'Eat a Kaya Toast with Shift to heal HP.'
      if(!t.usedTeh)return 'Drink a Teh O with Ctrl to restore MP.'
      return 'Done — walk to the gate.'
    case 4:
      if(!t.gearSeen)return 'Open Gear (U) — your Practice Weapon is already equipped. See where it sits.'
      if(!t.soldBoot)return 'Sell the Old Boot to the Tutorial Shop (W at the shop).'
      return 'Done — walk to the gate.'
    case 5:return 'Spend your real AP ('+(5-ap(s))+'/5) — J opens AP. Then SP into your Basic skill (K) until it caps at Lv2 ('+(Object.values(profile(s).learned).reduce((a,b)=>a+b,0))+'/2) — the last SP banks for Lv3.'
    case 6:
      if(t.scroll<3)return 'Scroll Booth (left): scroll your weapon until ALL scroll slots are used — Star Enhancing unlocks only then. ('+t.scroll+'/3)'
      if(t.star<3)return 'Star Booth (middle): slots full, Star Enhancing is UNLOCKED. Enhance your weapon. ('+t.star+'/3 stars)'
      if(!t.pot)return 'Potential Booth (right): reveal its Potential (W).'
      return 'Done — walk to the gate.'
    case 7:
      if(!t.routeRead)return 'Read the Progression Board (W at the board).'
      if(!t.routeTravelled)return 'Open the Route Map (tap the location name) and Travel back to the Promenade start.'
      if(!t.returned)return "You're back at the start! Take the return portal (W) — that's portal travel, how you move between maps."
      return 'Done — walk to the gate.'
    case 8:return 'Read both panels at the T3 portal (W). ('+((t.intlA?1:0)+(t.intlB?1:0))+'/2)'
    case 9:return t.bossDead?'Walk to the exit portal on the far right and press W — Punggol Coast awaits!':'Clear the graduation fight. ('+t.gradKills+'/5)'
  }
  return ''
}
// Guided highlight (spec): exactly one primary target at a time.
// hud = a HUD selector, sheet = a selector inside the open dialog,
// node = a node service whose W prompt pulses.
export function tutorialTarget(g){
  const s=g.s,t=s.tutorial
  if(!t||t.done)return null
  switch(t.step){
    case 0:return {hud:'#identity'}
    case 1:return {node:'tut-penah'}
    case 3:
      if(t.boughtToast<50)return {node:'tut-hawker'}
      if(t.boughtTeh<50)return {node:'tut-drinks'}
      // v50.03: the equip phase is a guided CHAIN — one target at a
      // time in the exact order Inventory -> Potions tab -> Kaya
      // Toast row -> Shift slot -> Teh O row -> Ctrl slot. The UI
      // layer resolves the current link from the open sheet's DOM
      // state (see applyTutHighlights in ui/tutorial-ui.js).
      if(!(s.slots[0]==='f0'&&s.slots[1]==='d0'))return {chain:'supplies'}
      if(!t.usedToast)return {hud:'.supply[data-item="0"]'}
      if(!t.usedTeh)return {hud:'.supply[data-item="1"]'}
      return null
    case 4:
      if(!t.gearSeen)return {hud:'#gear'}
      if(!t.soldBoot)return {node:'tut-shop'}
      return null
    case 5:return {hud:ap(s)>0?'#stats':'#skills',sheet:'#sheet .step:not(:disabled)'}
    case 6:
      if(t.scroll<3)return {node:'tut-scroll'}
      if(t.star<3)return {node:'tut-star'}
      if(!t.pot)return {node:'tut-pot'}
      return null
    case 7:
      if(!t.routeRead)return {node:'tut-prog'}
      if(!t.routeTravelled)return {hud:'#location',sheet:'[data-do="tut:travelstart"]'}
      if(!t.returned)return {portal:'shuttle'}
      return null
    case 8:return {node:'tut-portal'}
    case 9:return t.bossDead?{portal:'exit'}:null
  }
  return null
}
