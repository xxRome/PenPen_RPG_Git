// v50.12 (xxRome, Tutorial design chat): TUTORIAL v2 — the
// 10-station tutorial is scrapped. Exactly THREE steps remain:
//   1. Switch PenPens (class switching).
//   2. Talk to Pen Ah on the deck — "Kuruji", Practice Weapon
//      (equipped by default, v50.07) + Practice Cap handover.
//   3. Kill the 3 training mobs.
// Then Kaya Toast x50 + Teh O x50 are granted DIRECTLY (real items,
// one-time per save) and the exit portal to Punggol Coast unlocks.
// There is NO Lv2 grant any more (the AP/SP station that carried it
// is gone): the player starts Punggol Coast at Lv1 with the 50/50
// stock. Practice gear stays simulation-only and is stripped on
// exit. The map stays revisit-able via the Route Map with no
// re-grants and no objectives. Zone + copy: world/tutorial.js.
// Dialogs: ui/tutorial-ui.js.
import {STATIONS,INSTRUCTOR_X,TUT_ID,DECK_Y} from '../world/tutorial.js'
import {lessons} from '../world/prom-guide.js'
import {ground} from '../world/plane.js'
import {createGear,starterWeapon} from './gear.js'
import {items} from './supplies.js'
import {initRoaming} from '../combat/mob-movement.js'

const mobSlots = [-140,0,140].map(dx=>STATIONS[2].x+dx)
const bool=v=>v===true
const num=(v,max)=>Number.isSafeInteger(v)&&v>0?Math.min(v,max):0

export function freshTutorial(){
  return {nextTip:0,step:0,done:false,skipped:false,guide:false,startId:0,
    penah:false,kills:0,stocked:false,skipOk:false,
    gearIds:[],weaponId:0,bootId:0}
}
// Old (pre-v50.12) tutorial state carried fields the stripped flow
// never uses; their presence marks a save as old-flow for the
// migration in restoreTutorial below.
const OLD_KEYS=['allowance','boughtToast','boughtTeh','usedToast','usedTeh',
  'gearSeen','soldBoot','levelGranted','scroll','star','pot',
  'routeRead','routeTravelled','returned','intlA','intlB','gradKills','bossDead']
export function restoreTutorial(s){
  const t=s.tutorial
  if(!t||typeof t!=='object')return
  const f=freshTutorial()
  // v50.12 migration for in-progress OLD-flow saves (they are always
  // on the Promenade — leaving it finalised the old tutorial):
  // old steps 0-2 mean the same three steps in v2, so progress
  // carries over directly; old step >= 3 means combat was already
  // cleared, i.e. all three v2 steps are done — land on step 3 and
  // let tutorialTick fire the one-time completion (grant included).
  // A save that had already fully bought its 50/50 stock under the
  // old flow counts as stocked, so it is never granted twice.
  const oldFlow=OLD_KEYS.some(k=>k in t)
  if(oldFlow&&!t.done){
    if(Number.isSafeInteger(t.step)&&t.step>=3)t.step=3
    if(t.boughtToast>=50&&t.boughtTeh>=50)t.stocked=true
  }
  for(const k of Object.keys(f)){
    if(k==='nextTip')t.nextTip=t.done && !Number.isInteger(t.nextTip) ? lessons.length : num(t.nextTip,lessons.length)
    else if(k==='step')t.step=Number.isSafeInteger(t.step)?Math.max(0,Math.min(3,t.step)):0
    else if(k==='gearIds')t.gearIds=Array.isArray(t.gearIds)?t.gearIds.filter(Number.isSafeInteger):[]
    else if(k==='weaponId'||k==='bootId'||k==='startId')t[k]=Number.isSafeInteger(t[k])?t[k]:0
    else if(k==='kills')t[k]=num(t[k],3)
    else t[k]=bool(t[k])
  }
}
// Begin a BRAND-NEW game on the Promenade. This is called only by
// the app's new-game entry points (first boot with no save, and the
// reset flow) — NOT by the Adventure constructor, so engine fixtures
// and imported/validated saves keep their own starting map. The
// starter stock is zeroed: the 50/50 is granted on completion now.
// (Starter gear is game-given to every save and comes along
// untouched.)
export function beginTutorial(g){
  const s=g.s
  s.tutorial=freshTutorial()
  s.tutorial.startId=s.id
  s.stage=TUT_ID;s.x=250;s.y=0;s.line='NE'
  s.stock={}
  for(const id of Object.keys(items))s.stock[id]=0
  // v56.02 (xxRome, Loadout chat): the standard starter order — Kaya
  // Toast on Shift and Teh O on Ctrl from the very start, so the
  // completion grant lands on the primary keys (the v50.12 swap put
  // them on Q / E). Big Pau / Kopi O keep the secondary Q / E slots.
  s.slots=['f0','d0','f1','d1']
  g.load()
}
// app.js reaches this through globalThis (its import-stripped test
// harness cannot see module bindings — same pattern as __devMode).
globalThis.__tutorial={begin:beginTutorial}
// Keep the zone's dynamic bits in sync with the save's step: the
// instructor walks station to station.
export function syncTutorialZone(g){
  if(!g.zone?.tutorial)return
  // A save with no tutorial state arriving here is a pre-v50
  // veteran: the tutorial counts as complete for them (no grants,
  // no stations) — initialise the state lazily, only on arrival.
  if(!g.s.tutorial)g.s.tutorial={...freshTutorial(),step:3,done:true,guide:true,nextTip:lessons.length}
  const t=g.s.tutorial
  const ins=g.zone.nodes.find(n=>n.service==='tut-instructor')
  if(ins)ins.x=INSTRUCTOR_X(Math.min(t.step,2))
}
function spawnTutMob(g,x){
  const y=ground(.5)
  const mob={x,z:.5,y,upper:false,id:-(100+g.enemies.length),tut:true,
    hp:45,max:45,baseHP:45,expectedHP:45,base:y,
    dir:-1,speed:44,skin:(g.enemies.length%2?'coast-nel-2':'coast-nel-1'),
    seed:7,spark:.3,style:0,phase:1,w:72,cool:1.4,stun:0,hit:0,aggro:true,
    territory:{left:x-170,right:x+170},name:'Training Mob',
    boss:false,elite:false,artHeight:108,homeZ:.5}
  g.enemies.push(initRoaming(mob))
}
// The one-time completion: grant the real 50/50 stock and open the
// exit portal. Guarded by `stocked` + `done`, so it can never fire
// twice for a save (revisits and migrated saves included).
function completeTutorial(g){
  const s=g.s,t=s.tutorial
  if(t.done)return
  if(!t.stocked){
    t.stocked=true
    s.stock.f0=(s.stock.f0||0)+50
    s.stock.d0=(s.stock.d0||0)+50
    g.cue('Kaya Toast ×50 · Teh O ×50 · Exit open')
  }
  t.done=true
  g.emit('save')
}
function advance(g){
  const t=g.s.tutorial
  t.step++
  if(t.step===2)for(const x of mobSlots)spawnTutMob(g,x)
  if(t.step===3)completeTutorial(g)
  syncTutorialZone(g)
  g.emit('save')
}
export function tutorialTick(g){
  const s=g.s,t=s.tutorial
  if(!t||!g.zone?.tutorial)return
  if(t.done){
    const lesson=lessons[t.nextTip]
    if(!t.skipped && lesson && g.player.x>=lesson.x){
      t.nextTip++
      g.emit('save')
      g.emit('facility','tut-tip')
    }
    return
  }
  const p=g.player
  // Migrated old-flow saves land on step 3 with combat already
  // cleared — fire their one-time completion on the first tick.
  if(t.step>=3){completeTutorial(g);return}
  if(t.step===0&&s.id!==t.startId)advance(g)
  // v50.03: Station 2 completes on talking to Pen Ah alone — the
  // drop-through is information only, never a requirement.
  else if(t.step===1&&t.penah)advance(g)
  else if(t.step===2){
    if(t.kills>=3)advance(g)
    else{
      // Top up the training mobs: a save reloaded mid-combat (or
      // a migrated old-flow save) keeps its kill count but has no
      // live mobs — respawn the missing ones at their slots.
      const live=g.enemies.filter(m=>m.tut&&m.hp>0).length
      for(let i=t.kills+live;i<3;i++)spawnTutMob(g,mobSlots[i])
    }
  }
  const gate=STATIONS[t.step]?.gate??-1
  if(gate>0&&p.x>gate-30){p.x=gate-30;s.x=gate-30}
}
export function tutorialKill(g,m){
  const t=g.s.tutorial;if(!t)return
  if(t.step===2)t.kills=Math.min(3,t.kills+1)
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
    g.cue('Locked · finish the tutorial first — or take the Skip Tutorial portal above spawn')
    return true
  }
  return false
}
// Any departure from the Promenade finalises the tutorial: strip
// the simulation gear, keep the real toast/teh stock. (v50.12: the
// Guide Book is no longer unlocked from here — its unlock grant is
// gone with the old station flow; guideUnlocked() in
// ui/tutorial-ui.js still covers veterans/completers as before.)
export function tutorialLeave(g){
  const s=g.s,t=s.tutorial;if(!t)return
  t.nextTip=lessons.length
  if(t.gearIds.length){
    const ids=new Set(t.gearIds)
    for(const pr of s.profiles)pr.kit=pr.kit.map(id=>ids.has(id)?null:id)
    s.gear=s.gear.filter(o=>!ids.has(o.id))
    t.gearIds=[]
    // v56.02 (xxRome, Loadout chat): stripping the Practice Weapon
    // left slot 0 EMPTY — the real starter weapon sat unequipped in
    // the bag at Punggol Coast. Re-equip it (universal kit, all
    // profiles) so the player arrives armed by default.
    const starter=starterWeapon(s)
    if(starter)for(const pr of s.profiles)pr.kit[0]=starter.id
  }
  if(!t.done){t.done=true;t.skipped=true}
  g.emit('save')
}
export function grantPracticeGear(g){
  const s=g.s,t=s.tutorial
  if(!t||t.gearIds.length)return
  // v56.05 (xxRome): the Practice Weapon is MYTHIC (quality 5), same
  // as the starter weapon it stands in for — base Attack 19, not 12.
  const weapon=createGear(s,{slot:0,level:1,quality:5})
  const cap=createGear(s,{slot:3,level:1,quality:0})
  const boot=createGear(s,{slot:5,level:1,quality:0})
  t.gearIds=[weapon.id,cap.id,boot.id];t.weaponId=weapon.id;t.bootId=boot.id
  // v50.07 (xxRome): the weapon arrives ALREADY EQUIPPED, like the
  // cap — there is no equip-the-weapon step anywhere in the tutorial.
  for(const pr of s.profiles){pr.kit[0]=weapon.id;pr.kit[3]=cap.id}
  g.emit('save')
}
// Derive copy and highlight from the same live action.
function prompt(g){
  const t=g.s.tutorial,p=g.player
  if(t.step===0)return ['#identity','Tap your portrait. Switch PenPens.']
  if(t.step===1){
    if(g.node?.service==='tut-penah')return ['#interact','Tap Interact to talk to Pen Ah.']
    const dx=STATIONS[1].x-p.x
    if(Math.abs(dx)>145 || (p.upper && Math.abs(dx)>95))
      return dx>0 ? ['[data-action="right"]','Move right to Pen Ah.'] : ['[data-action="left"]','Move left to Pen Ah.']
    if(p.upper)return [null,'Stop beside Pen Ah.']
    if(!p.grounded)return [null,'Land beside Pen Ah.']
    if(p.y-DECK_Y>225)return ['#jump','Double-jump onto Pen Ah’s deck.']
    return ['#jump','Jump onto Pen Ah’s deck.']
  }
  if(t.step===2){
    if(p.x<STATIONS[2].x-420 && !g.enemies.some(m=>m.tut && m.hp>0 && Math.abs(m.x-p.x)<250))
      return ['[data-action="right"]','Move right to the training mobs.']
    return ['#attack','Hold Attack · '+t.kills+'/3']
  }
  return [null,'Walk right to the exit.']
}
export function tutorialObjective(g){
  const t=g.s.tutorial
  if(!t)return ''
  if(t.done)return g.portal?.tut==='exit'?'Tap Interact to leave.':'Walk right to Punggol Coast.'
  return prompt(g)[1]
}
export function tutorialTarget(g){
  const t=g.s.tutorial
  if(!t)return null
  if(t.done)return g.portal?.tut==='exit'?{hud:'#interact'}:null
  const hud=prompt(g)[0]
  return hud?{hud}:null
}
