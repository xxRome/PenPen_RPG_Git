import {migrateAirports} from '../save/airport-migration.js'
import {PLANE,RULES,ENCOUNTER,GRIND_QUOTA,GRIND_RESPAWN,grindBoxes,grindNextBox,entryFor,AIRPORT_SOUVENIR_ATTACK,airportSouvenir} from '../progression/dungeon-numbers.js'
import {byId,entryLock,settle} from '../progression/dungeons.js'
import {planeLayout} from '../world/international.js'
import {ground,inDepth,sameLane,movePlane,dropPlane} from '../world/plane.js'
import {bossCast} from '../combat/dungeon-boss.js'
import {stepCapstone} from '../combat/capstone.js'
import {penahController} from '../combat/penah-skills.js'
import {ahpenController} from "../combat/ahpen-skills.js"
import {penguController} from '../combat/pengu-skills.js'
import {pinkypenController} from '../combat/pinkypen-skills.js'
import {pendyController} from '../combat/pendy-skills.js'
import {pengyController} from '../combat/pengy-skills.js'
import {penmanController} from '../combat/penman-adapter.js'
import {scoopenController} from '../combat/scoopen-adapter.js'
import {newRegenClock,stepRegeneration} from '../progression/regeneration.js'
import {phantomPursuit} from '../combat/void-reaver.js'
import {voidstep} from '../combat/voidstep.js'
import {kujipenAreaSkills} from '../combat/kujipen-area-skills.js'
import {chaosExecution} from '../combat/chaos-execution.js'
import {twinFang} from '../combat/kujipen-combo.js'
import {mobTerritory,walkMob,initRoaming} from '../combat/mob-movement.js'
import {DAMAGE_LIFETIME} from '../combat/damage-text.js'
import {contact,visualTier,stepEffects} from '../combat/skill-effects.js'
import {compact} from './numbers.js'
import {xpCost,mobXP,mobHP,bossHP,bossDelay,roundHP,roundDamage} from '../progression/balance.js'
import {ELITE_HP_MULTIPLE} from '../progression/mob-hp.js'
import {BALL_STANDARD_ZONE_IDS,BALL_CYCLE_SECONDS,BALL_WINDUP_SECONDS,BALL_VELOCITY,BALL_LIFE_SECONDS,ballAim,ballDamage,BOSS_KITS,BOSS_WARNING_SECONDS,warningFor,TWIN_SHOT_GAP_SECONDS,patternSchedule,platformDamage,verticalDamage,STRIKE_LIVE_SECONDS,platformStrikeFootprint,verticalZoneColumns,strikeHitsPlayer,ENRAGE_GAP_SCALE,ENRAGE_HP_FRACTION} from '../progression/boss-attacks.js'
import {BOSS_XP_MULTIPLE,ELITE_XP_MULTIPLE} from '../progression/xp.js'
import {DAMAGE_FLOOR,AP_PER_LEVEL,SP_PER_LEVEL} from '../progression/damage-numbers.js'
import {moveSkill,dash} from '../combat/motion.js'
import {launchShot,updateShots} from '../combat/projectiles.js'
import {title} from '../progression/classes.js'
import {TIER_BOUNDS} from '../progression/tiers.js'
import {getClass} from '../classes/registry.js'
import {operate} from '../progression/gear.js'
import {reward,killTuna} from '../progression/loot.js'
import {migrate,items,consume,supplySellPrice,sellAllQuote} from '../progression/supplies.js'
import {neighbor,home,last,orientation,lock,canRide,canFastTravel,stop,firstClear,homeDiscovered,displayName} from '../world/network.js'
import {airportAttackPct,dutyFreeBaseDamagePct,tickAirportBuffs,T3_DRINKS,T3_LOUNGE,DFS_DISCOUNT} from '../world/t3.js' // v58.01: + dutyFreeBaseDamagePct (Moutai)
import {T3_ID} from '../world/t3.js'
import {AIRPORT_IDS,AIRPORT_SPAWN_X,T3_RETURN_X,ROUTES_BY_ID,routeByCode,routeOwned} from '../world/airports.js'
import {legacyCircleIds,retiredCircleIds} from '../world/circle.js'
import {blankStop,snapshot,newJourney,restoreJourney,nextObjective} from '../world/journey.js'
import {respawnWait} from '../world/mob-spawns.js'
import {restoreTutorial,syncTutorialZone,tutorialTick,tutorialKill,tutorialPortal,tutorialLeave,tutorialObjective} from '../progression/tutorial.js'
import {buffValue,restore,values,rebase,saveVersion,distribute,learn,spell} from '../progression/progression.js'
import {basic,special,advance,tryMT2} from '../combat/combat.js'
import {heroes,stages,layout,dice,clamp,roster} from './data.js'

function initial(){
  return {...newJourney(),layoutVersion:2,seed:Math.floor(Math.random()*4294967296),id:0,level:1,xp:0,
    tuna:0,power:0,vitality:0,hp:100,total:0,round:1,
    airportBuffs:{matcha:0,latte:0,well:0,beer:0,soju:0,sake:0,moutai:0}, // v43.11: T3 drink/lounge buff timers // v56.29: + Duty Free alcohol buff timers // v58.01: + moutai
    routes:{pen:false,hnd:false,icn:false,tpe:false,pvg:false}} // v45.00: Koo Jii route tickets owned (permanent unlocks) // v57.04: + tpe // v58.00: + pvg
}
// v56.07: shared interact range for portals + nodes alike (xxRome
// ruling, portal-interact-range/SPEC.md) — the one at() test below
// serves get portal() and get node(), so both widen together and the
// interact feel stays consistent. INTERACT_DX/INTERACT_DY widen the
// old ±95 / <2 test to ±120 horizontal and ±30 vertical.
// INTERACT_LANE_DZ is the plane25d depth equivalent (+30 px of depth
// around the middle lane: .14 + 30/176 ≈ .310) and is used ONLY by
// at() — PLANE.lane itself stays .14, so the combat/mob/boss lane
// checks (inDepth/sameLane in world/plane.js, dungeon-boss lane
// snapshots) do not widen.
export const INTERACT_DX=120,INTERACT_DY=30
export const INTERACT_LANE_DZ=PLANE.lane+30/PLANE.depth
export class Adventure {
  constructor(save,emit=()=>{},random=Math.random){
    this.random=random
    this.emit=emit
    save=migrate(save)
    migrateAirports(save)
    const valid=[2,3,4,saveVersion].includes(save?.version) && Number.isInteger(save.stage) && (stages[save.stage]||retiredCircleIds.includes(save.stage)||!save.campaignVersion&&legacyCircleIds.includes(save.stage)) &&
      (save.version!==2||save.stage<8) && Number.isInteger(save.id) && heroes[save.id] &&
      [save.cleared,save.found,save.opened].every(Array.isArray) &&
      ['hp','level','xp','x','seed','total','round'].every(k=>Number.isFinite(save[k]))&&
      Number.isSafeInteger(save.level)&&Number.isSafeInteger(save.round)
    this.rejectedSave=save!=null&&!valid
    this.s=valid?save:initial()
    // Instances never resume. An interrupted run restores the safe hub.
    if(stages[this.s.stage]?.dungeon){
      const hub=stages[this.s.stage].hub
      // v52.00: restore beside the Dungeon Bot (its node x follows
      // the hub service order, like leaveRun above).
      Object.assign(this.s,blankStop(),{stage:hub,x:stages[hub].nodes.find(n=>n.service==='dungeons')?.x??2040,y:0})
      this.s.hp=Math.max(1,this.s.hp)
    }
    restoreJourney(this.s)
    for(const id of Object.keys(this.s.stops))if(stages[id]?.dungeon)delete this.s.stops[id]
    restore(this.s)
    restoreTutorial(this.s) // v50.00: tutorial state sanitisation (brand-new games begin the tutorial via the app entry points, not here)
    this.stats=values(this.s)
    if(!valid)this.s.hp=this.maxHP
    this.cooldowns=this.s.cooldowns
    this.skillCD=this.s.skillCD
    this.time=0;this.trainingDummy=null;this.trainingResult=null // v38.02: live training-dummy session (Hougang Village training grounds)
    // v50.40: hit-stop removed game-wide (xxRome) — the hitStop field and
    // governor clocks are gone; realTime stays (advanced by app.js tick)
    // for the systems that read the real clock (Penman combo expiry).
    this.realTime=0
    this.regeneration=newRegenClock()
    this.damageCastSequence=0
    this.load()
  }
  get hero(){return heroes[this.s.id]}
  get maxHP(){return this.stats.hp}
  get maxMP(){return this.stats.mp}
  allocate(i,n){
    if(!distribute(this.s,i,n))return
    this.stats=values(this.s);this.emit('save')
  }
  train(i,n){if(learn(this.s,i,n))this.emit('save')}
  thresholdAt(level){return xpCost(level)}
  get threshold(){return this.thresholdAt(this.s.level)}
  // v41.00 (xxRome clean-numbers formula): Base Damage comes from
  // values() — (4 x Attack) x Weapon / 100 + 50 (flat since v41.03; 50 since v50.09),
  // where Attack is now a plain
  // count, NOT the Base Damage itself. Buffs keep folding into Base
  // Damage BEFORE Skill % exactly as v38.33 (Balancing judgement call,
  // spec §4): flat buffs add onto Base, % buffs multiply Base. (No flat
  // Attack buff exists yet — buffValue(s,'attack') is the fold-in point
  // and is 0 today; no buff grants flat Attack stat.)
  // v43.11: the T3 Iced Latte / Well Rested attack % folds into the
  // same % layer as power/echo buffs (airportAttackPct in t3.js).
  get baseDamage(){return (this.stats.baseDamage+buffValue(this.s,'attack'))*(1+(buffValue(this.s,'power')+buffValue(this.s,'echo')+airportAttackPct(this.s)+dutyFreeBaseDamagePct(this.s))/100)} // v58.01: + Moutai's +5% in the same % layer (xxRome: base damage +5%)
  get multiplier(){return this.baseDamage/100}
  get attackStats(){
    const extra=buffValue(this.s,'crit')
    return extra?{...this.stats,crit:Math.min(100,this.stats.crit+extra)}:this.stats
  }
  get goal(){return this.s.killCount>=this.zone.target}
  get gate(){return this.zone.length-176}
  at(n){
    const p=this.player
    // v50.00: deck nodes (Pen Ah on the viewing deck) are used from
    // ON the platform, the inverse of the ground-node rule.
    // v50.03: the Skip Tutorial exit carries deck too — it stands on
    // its high platform, so it is used from ON that platform.
    // v50.36: the tutorial is plane25d, where movePlane tracks
    // p.upper; in a plain SG zone the physics never sets upper, so a
    // deck node there (the home map's deck residents) tests the same
    // thing directly — grounded at the node's own stand height.
    if(n.deck)return p.grounded&&(this.zone.plane25d?p.upper:Math.abs(p.y-n.y)<=INTERACT_DY)&&!p.action&&!p.motion&&Math.abs(p.x-n.x)<=INTERACT_DX
    if(this.zone.plane25d)return p.grounded&&!p.upper&&!p.action&&!p.motion&&Math.abs(p.x-n.x)<=INTERACT_DX&&Math.abs(p.z-.5)<INTERACT_LANE_DZ
    // v56.18 (xxRome): at AIRPORT stages only (T3 + PEN/HND/ICN),
    // the vertical term is waived for NODES — the shops and
    // boarding gates stand on the tier while Koo Jii stands on the
    // ground, and every airport NPC/node must prompt and work from
    // the ground, the tier, or anywhere between. Horizontal ±120
    // still applies. Exits are NOT waived (they always carry a
    // step; nodes never do), and the v56.07 ranges on every other
    // stage are untouched. The storefront popup mirrors this in
    // storefront-hint.js (nearestStorefront).
    const airportNode=n.step==null&&(this.zone.airport===true||this.zone.id===T3_ID)
    return p.grounded&&!p.action&&!p.motion&&Math.abs(p.x-n.x)<=INTERACT_DX&&(airportNode||Math.abs(p.y-n.y)<=INTERACT_DY)
  }
  get node(){
    // v56.10: nearest in-range node wins (xxRome ruling) — after the
    // v56.07 range widening, overlapping nodes (e.g. the home deck's
    // residents) shadowed each other purely by list order; nearest
    // matches the storefront popup's long-standing rule. An exact
    // distance tie keeps the earlier list entry (strict < below).
    let best,bestDx=Infinity
    for(const n of this.zone.nodes){
      if(n.dest!=null||!this.at(n))continue
      const dx=Math.abs(this.player.x-n.x)
      if(dx<bestDx){best=n;bestDx=dx}
    }
    return best
  }
  get portal(){return this.zone.exits.find(n=>this.at(n))}
  get entryGate(){
    const gate=this.portal
    if(!gate||this.status!=='play')return null
    const express=this.plan!=null&&canRide(this.s,this.plan)
    return (express||!lock(this.s,gate.step))?gate:null
  }
  get prompt(){
    const gate=this.portal
    if(gate)return this.plan!=null?'Ride to '+displayName(stages[this.plan]):lock(this.s,gate.step)||displayName(stages[neighbor(this.s.stage,gate.step)])
    return this.node?.name
  }
  get unlocked(){return !this.zone.boss||firstClear(this.s)}
  get services(){return !this.zone.campaign||!this.zone.town||this.s.level>=this.zone.level}
  get vendor(){
    return this.status==='play'&&this.services?this.node?.shop:null
  }
  get objective(){
    if(this.run&&this.runDifficulty==='grind'){
      // v56.20 (xxRome): the Grind objective carries BOTH counts —
      // the room quota and the run total. runTotal is run.kills, the
      // same total the bonus-box ladder reads at settle (one source,
      // so the line and the payout can never disagree).
      const total=this.run.kills||0,fmt=n=>n.toLocaleString('en-US')
      if(this.zone.room===4)return 'Grind · Boss room · '+fmt(total)+' kills · '+grindBoxes(total)+' boxes'
      if((this.run.roomKills||0)>=GRIND_QUOTA){
        const next=grindNextBox(total)
        // v58.07: this "next box" threshold is also the next Pien
        // step — one ladder drives both (dungeon-numbers.js); the
        // shipped line wording is unchanged.
        return 'Grind · '+fmt(total)+' kills · '+(next?'Next box '+fmt(next):grindBoxes(total)+' boxes')+' · Room '+this.zone.room+'/4'
      }
      return 'Grind · '+(this.run.roomKills||0)+'/'+GRIND_QUOTA+' room · '+fmt(total)+' total · Room '+this.zone.room+'/4'
    }
    if(this.run)return this.s.bossCleared?'Exit right · middle lane':this.runDifficulty+' · '+this.zone.room+'/4 · '+this.enemies.filter(m=>m.hp>0).length+' left · '+Math.floor(this.run.time)+'s'
    if(this.zone.tutorial)return tutorialObjective(this)
    if(this.zone.plane25d)return '↑ ↓ move in depth · meet the Dungeon Bot'
    const n=this.node
    if(n?.shop&&this.services)return n.name
    return nextObjective(this)
  }
  get progress(){
    if(this.run)return ''
    if(this.zone.lesson&&!this.s.lessonDone||this.node?.shop)return ''
    if(this.zone.boss&&!this.unlocked)return this.goal?'':this.s.killCount+' / '+this.zone.target
    return this.s.bossRespawn>0?'Boss returns '+Math.ceil(this.s.bossRespawn)+'s':''
  }
  lesson(kind){
    if(this.zone.lesson?.[0]!==kind||this.s.lessonDone)return
    this.s.lessonDone=true
    if(this.goal&&!this.unlocked)this.addBoss()
    this.cue('Lesson complete · '+(this.goal?this.zone.boss:'Defeat the locals'))
    this.emit('save')
  }
  // Cover shortfalls from partial legacy clears. Never repeat a boss payout.
  ensureLevel(level){
    while(this.s.level<level)this.xp(this.threshold-this.s.xp)
  }
  recordClear(){
    const s=this.s
    if(firstClear(s))s.bossCleared=true
    s.orientation=orientation.filter(id=>firstClear(stop(s,id))).length
    s.returned=homeDiscovered(s)
  }
  completeNEL(){
    const s=this.s
    if(s.finished||s.stage!==last||s.level<50)return
    s.finished=true
    this.cue('North East Line complete! CCL: HarbourFront combat district unlocked.')
    // No 'won'/'arrival' popup here (xxRome, 2026-12-23): finishing
    // the NEL at HarbourFront only unlocks the CCL — nothing more.
    this.emit('save')
  }
  // Fixed optional contracts. Rewards are paid once, by an explicit claim at home.
  startContract(id,kind){
    if(!this.zone.home||this.s.contract||!stages[id]?.boss||!stop(this.s,id)||!['hunt','boss'].includes(kind))return false
    this.s.contract={map:id,kind,count:0};this.emit('save');return true
  }
  claimContract(){
    const c=this.s.contract
    if(!this.zone.home||!c||c.count<(c.kind==='boss'?1:30))return false
    const level=stages[c.map].level
    this.s.contract=null
    this.xp((stages[c.map].mobXP??mobXP(level))*(c.kind==='boss'?4:5))
    this.s.tuna+=(5+Math.floor(level*1.5))*(c.kind==='boss'?5:10)
    this.emit('save');return true
  }
  cancelContract(){
    if(!this.zone.home||!this.s.contract)return false
    this.s.contract=null;this.emit('save');return true
  }
  restHome(){
    if(!this.zone.home&&!this.zone.safeHub&&!this.zone.restArea)return false
    this.s.hp=this.maxHP;this.s.mp=this.maxMP
    this.emit('heal');this.emit('save');this.cue(this.zone.home?'Rested at home · HP and MP restored':(this.zone.restName??'Tampines Rest Area')+' · HP and MP restored')
    return true
  }
  // v43.11: Kopi PenPen drinks (pack §4 — exactly two). Buying sets
  // (refreshes) the matching airport buff timer; effects read the
  // timers via t3.js helpers (regen in regeneration.js, attack % in
  // the baseDamage getter above).
  t3Drink(key){
    const d=T3_DRINKS.find(v=>v.key===key)
    if(!d||this.node?.service!=='t3-kopi'||this.s.tuna<d.price)return false
    this.s.tuna-=d.price
    this.s.airportBuffs[d.key]=d.seconds
    this.cue(d.name+' · '+d.note)
    this.emit('coin');this.emit('save');return true
  }
  // v45.00 (pack §1): Koo Jii route tickets — a one-time purchase
  // that permanently unlocks the route on the save (s.routes).
  // v56.18 (xxRome): tickets sell at ANY 't3-tickets' node — Koo
  // Jii and Gate A1 at T3, plus the boarding gate node at every
  // international airport (the old T3-only stage check is gone).
  buyRoute(code){
    const r=routeByCode(code)
    if(!r||this.node?.service!=='t3-tickets'||routeOwned(this.s,code)||this.s.tuna<r.price)return false
    this.s.tuna-=r.price
    this.s.routes[r.key]=true
    this.cue(r.code+' route unlocked · Fly from any airport boarding gate any time')
    this.emit('coin');this.emit('save');return true
  }
  // v56.27 (xxRome, airport shop cleanup): each international
  // airport's Souvenir PenPen sells ONE airport souvenir for its
  // country — a one-time purchase (source chat proposal) whose
  // Attack lands in the Souvenir total (see AIRPORT_SOUVENIRS in
  // dungeon-numbers.js and airportSouvenirAttack in dungeons.js).
  // Ownership is permanent save state (s.airportSouvenirs), the
  // same pattern as the route tickets above.
  buyAirportSouvenir(){
    const def=airportSouvenir(this.zone.id)
    if(!def||this.node?.service!=='airport-souvenir'||this.s.airportSouvenirs?.[def.key]||this.s.tuna<def.price)return false
    this.s.tuna-=def.price
    this.s.airportSouvenirs[def.key]=true
    this.recalculate()
    this.cue(def.name+' collected · +'+AIRPORT_SOUVENIR_ATTACK+' Souvenir Attack')
    this.emit('coin');this.emit('save');return true
  }
  // v56.18 (xxRome): hub-and-spoke is ABOLISHED — from ANY airport
  // (T3 or an international airport) you can fly to ANY airport.
  // International flights need the route ticket; Singapore is
  // always free. Arrivals land beside the destination gate facing
  // left, on the tier (v45.03/v45.05: T3_RETURN_X for Singapore,
  // AIRPORT_SPAWN_X for the destination airports).
  flyTo(id){
    if(this.status!=='play')return false
    const from=this.s.stage
    if(from!==T3_ID&&!AIRPORT_IDS.includes(from))return false
    if(id===from)return false
    if(id===T3_ID){
      if(!this.#arrive(id,null,T3_RETURN_X,-(stages[T3_ID].tierY??0)))return false
      this.player.dir=-1
      return true
    }
    const r=ROUTES_BY_ID[id]
    if(!r||!routeOwned(this.s,r.code))return false
    if(!this.#arrive(id,null,AIRPORT_SPAWN_X,-(stages[id].tierY??0)))return false
    this.player.dir=-1
    return true
  }
  // v43.11: Lounge PenPen paid rest (pack §4): full HP/MP plus the
  // Well Rested buff. Deliberately NOT restHome() — T3 is a safe hub
  // but its rest is this paid service, not a free rest node.
  t3Rest(){
    if(this.node?.service!=='t3-lounge'||this.s.tuna<T3_LOUNGE.fee)return false
    this.s.tuna-=T3_LOUNGE.fee
    this.s.hp=this.maxHP;this.s.mp=this.maxMP
    this.s.airportBuffs.well=T3_LOUNGE.seconds
    this.cue('Well Rested · HP and MP restored · +'+T3_LOUNGE.attack+'% attack, +'+T3_LOUNGE.regen+' HP/s for '+(T3_LOUNGE.seconds/60)+' min')
    this.emit('heal');this.emit('coin');this.emit('save');return true
  }
  makeKit(){
    // Modular class packs (dist/js/classes/registry.js): a pack that
    // carries its own controller factory is constructed generically.
    // Legacy classes have controller:null in the registry and keep the
    // exact wiring below.
    const pack=getClass(this.s.id)
    this.kit=pack?.controller?pack.controller(this):this.s.id===1?penahController(this):this.s.id===0?ahpenController(this):this.s.id===5?pendyController(this):this.s.id===6?penguController(this):this.s.id===8?pinkypenController(this):null
  }
  // Capture the committed step before the controller advances its next-input counter.
  showCast(slot,step=1,total=1){
    this.castLabel={slot,step,total,until:this.time+1.2}
    this.lastCast={slot,step,at:this.time}
  }
  // v52.03 (combo standard): a combo stage cancels into a new skill the
  // moment its hit schedule has fully landed — delay + (lines-1) x tick
  // of the stage just cast, read from that stage's spell. Non-combo
  // casts stay uninterruptible except by C, as before; stages whose
  // schedule is instant (span 0, e.g. basic projectiles) keep running
  // on their cast clock, which is the standard 0.45s press pace.
  cancelLandedCombo(){
    const c=this.lastCast,p=this.player
    if(!c||!p||p.attack<=1e-6||p.action)return
    let sp;try{sp=spell(this.s,c.slot,Math.max(0,c.step-1))}catch{return}
    if(!sp?.comboSteps)return
    // The schedule of the stage just cast: step rows carry their own
    // delay/tick (for Kujipen's Z the step delay IS the impact moment,
    // duration x impact fraction — the headline spell reads delay 0).
    const st=sp.comboSteps[c.step-1]??sp
    const span=(st.delay||0)+Math.max(0,(st.lines||1)-1)*(st.tick||0)
    if(span>0&&this.time>=c.at+span){p.attack=0;p.cast=0;this.s.attackCD=0;if(this.s.id===2&&c.slot===1)this.chaosExecution?.cancelLock?.();if(this.s.id===2&&c.slot===6)this.twinFang?.cancelRecovery?.()}
  }
  load(){
    this.castLabel=null
    this.lastCast=null
    this.capstoneZone=null // v56.39: a capstone zone never survives a room load
    // v49.17 Grind: the 50-kill quota and the in-run respawn queue are
    // per room — both reset whenever a room loads.
    if(this.run&&this.runDifficulty==='grind'){this.run.roomKills=0;this.run.respawns=[]}
    const s=this.s,z=s.stage,r=dice(s.seed+Math.round((stages[z].difficulty??z)*793))
    this.zone=stages[z]
    this.map=this.zone.plane25d?planeLayout(this.zone,this.runDifficulty,this.random):layout(z)
    const mode=this.zone.dungeon?RULES[this.runDifficulty??'normal']:null
    if(mode)this.zone={...this.zone,mobHealth:Math.round(this.zone.mobHealth*mode.hp),bossHealth:Math.round(this.zone.bossHealth*mode.hp)}
    this.plan=null
    syncTutorialZone(this) // v50.00: instructor position (no-op off the Promenade)
    this.homeTimer=0
    const y=this.map.platforms.some(a=>a.y===s.y&&s.x>=a.x-5&&s.x<=a.x+a.w+5)?s.y:0
    this.player={x:clamp(s.x,36,this.zone.length-52),y,vx:0,vy:0,dir:1,grounded:true,
      jumps:2,shield:0,flash:0,immune:1.25,slap:0,attack:s.attackCD,cast:0,pistol:0,knock:0}
    if(this.zone.safeHub&&this.zone.plane25d)s.passport.hubs[this.zone.id]=true
    if(this.zone.plane25d)Object.assign(this.player,{z:.5,y:ground(.5),upper:false})
    this.shots=[];this.effects=[];this.visuals=[];this.flashes=[];this.enemies=[];this.shake=0;this.events=[];this.combos=heroes.map(()=>0);this.playerTrail=[]
    this.twinFang=twinFang(this);this.acoustic=scoopenController(this);this.dream=penmanController(this);this._pengy=null;this.makeKit()
    this.phantom=phantomPursuit(this);this.voidstep=voidstep(this);this.chaosExecution=chaosExecution(this);this.areaSkills=kujipenAreaSkills(this)
    this.started=false
    this.player.dir=this.zone.outbound
    this.recordClear()
    this.wave=[]
    // The timer follows game time, including time spent at other stations.
    this.bossTimers=new Set([s])
    this.respawnTimers=new Set([s.respawns])
    for(const stop of Object.values(s.stops)){
      if(stop.bossRespawn>0)this.bossTimers.add(stop)
      if(Object.keys(stop.respawns).length)this.respawnTimers.add(stop.respawns)
    }
    const skins=mode?this.map.spawns.map(s=>s.skin):roster(s.seed,z,this.map.spawns.length?Math.max(...this.map.spawns.map((spot,i)=>spot.slot??i))+1:0)
    let previousSlot=-1
    this.difficulty=roundHP(s.round)
    this.threat=roundDamage(s.round)*(1+.035*(this.zone.level-1))
    if(mode)this.threat*=mode.damage
    this.map.spawns.forEach((spot,index)=>{
      const id=spot.slot??index
      // Preserve each surviving slot’s original seven random draws.
      for(let skipped=previousSlot+1;skipped<id;skipped++)for(let draw=0;draw<7;draw++)r()
      previousSlot=id
      const role=this.zone.mobs.indexOf(skins[id]),style=this.zone.styles?.[role]??[0,3,2,1][role]
      const tier=this.zone.difficulty
      const expectedHP=(this.zone.mobHealth??mobHP(this.zone.level))*this.difficulty
      const hp=Math.round(expectedHP*(spot.elite?ELITE_HP_MULTIPLE:1))
      const enemy={...spot,id,hp,max:hp,baseHP:hp,expectedHP,base:spot.y,dir:r()<.5?-1:1,speed:48+r()*42+tier*10,
        skin:skins[id],seed:Math.floor(r()*1e9),spark:r(),
        style,phase:r()*7,w:67+Math.floor(r()*14),cool:1.2+r(),stun:0,hit:0,
        aggro:false,territory:mobTerritory(this.map,this.zone,spot)}
      if(mode)enemy.name=this.zone.labels[enemy.skin]
      if(role===2)enemy.speed*=1.36
      if(role===3){enemy.w=91;enemy.speed*=.8}
      if(mode){
        enemy.artHeight=enemy.object?ENCOUNTER.objectHeight:ENCOUNTER.chibiHeight
        enemy.w=72
        enemy.homeZ=enemy.z
      }
      if(this.zone.home&&enemy.skin==='crow')enemy.style=2
      const wait=s.respawns?.[id]??0
      this.wave.push({...enemy})
      if(!wait)this.enemies.push(initRoaming(enemy))
    })
    this.kit?.restoreBuffs?.()
    if(this.goal||this.s.bossCleared||this.s.bossHP>0) this.addBoss()
    if(mode&&this.zone.boss){
      const boss=this.enemies.find(m=>m.boss)
      Object.assign(boss,{artHeight:ENCOUNTER.bossHeight,z:.5,y:ground(.5),base:ground(.5),left:240,right:3720})
    }
    this.status=s.hp<=0?'down':'play'
    this.emit('load',s.stage)
  }
  addBoss(){
    if(!this.zone.boss||this.s.bossRespawn>0||!this.s.bossCleared&&!(this.s.bossHP>0)&&(!this.goal||this.zone.lesson&&!this.s.lessonDone)||this.enemies.some(m=>m.boss&&m.hp>0))return
    this.enemies=this.enemies.filter(m=>!m.boss||m.hp>0)
    const x=this.gate-305,max=Math.round((this.zone.bossHealth??bossHP(this.zone.level))*this.difficulty)
    this.s.bossHP=Math.min(this.s.bossHP>0?this.s.bossHP:max,max)
    this.enemies.push({x,y:0,base:0,left:x-240,right:x+139,id:-1,hp:this.s.bossHP,max,
      dir:-1,speed:86,seed:this.s.seed+819,skin:this.zone.guardian,phase:0,style:4,
      w:this.s.stage?137:182,cool:1.5,stun:0,hit:0,boss:true,aggro:false})
  }
  cue(text){this.emit('cue',text)}
  /* v50.40: hit-stop removed game-wide (xxRome) — the v37.24 governor
     (requestHitStop) and every call site are deleted; no skill can slow
     game time any more. */
  burst(x,y,color,n=12){
    for(let i=0;i<n;i++){
      const a=Math.random()*Math.PI*2,v=35+Math.random()*195
      this.effects.push({kind:'spark',x,y,color,vx:Math.cos(a)*v,vy:Math.sin(a)*v-58,life:.28,max:.28,size:3+Math.random()*9})
    }
  }
  float(x,y,text,color='#fff7bc',size=24){
    this.effects.push({kind:'text',x,y,vy:-86,color,text,size,life:.91,max:.91})
  }
  ring(x,y,r,color,kind='ring',icon=null){
    this.effects.push({kind,x,y,r,color,icon,life:.30,max:.30})
  }
  resetCombat(){
    this.castLabel=null
    this.kit?.reset()
    switch(this.s.id){
      case 7:this.pengy.reset();break
      case 4:this.dream.reset();break
      case 3:this.acoustic.reset();break
      case 2:
        this.phantom.reset();this.voidstep.reset()
        this.chaosExecution.reset();this.areaSkills.reset()
        this.events=this.events.filter(e=>e.kind!=='kujipenST'&&e.kind!=='kujipenArea')
    }
  }
  select(id){
    if(!heroes[id]||this.s.id===id) return
    if(this.player.action){this.player.swap=id;return}
    this.capstoneZone=null // v56.39: the zone belongs to the casting PenPen
    this.resetCombat()
    this.twinFang.reset()
    if(this.s.id===4)this.regeneration.penmanHP=0
    this.player.pistol=0;this.player.pendingSkill=null
    this.visuals=this.visuals.filter(f=>!f.stat)
    this.player.motion=null;this.playerTrail=[]
    this.s.boosts.fill(0)
    const bank=this.s.inactiveSkillCD
    bank[this.s.id]=this.skillCD
    this.s.skillCD=this.skillCD=bank[id]??heroes.map(()=>0)
    bank[id]=null
    this.s.id=id;this.makeKit();if(id===2){this.voidstep.reset();this.chaosExecution.reset()}this.recalculate()
    const p=this.player
    this.burst(p.x,p.y-32,this.hero.color,23)
    this.cue(this.hero.name+'  ·  '+title(this.s))
    this.emit('swap');this.emit('save')
  }
  get pengy(){return this._pengy??=pengyController(this)}
  jump(){
    this.cancelHome()
    const p=this.player
    this.started=true
    if(this.kit?.movementLocked||this.kit?.slamming||this.kit?.surfing||this.kit?.gliding||!p.jumps||p.action||p.motion?.warrior)return
    // v42.33 (xxRome, platform-layout pilot): stronger jump — first
    // vy -900 (apex ~234px), air/double vy -825 (apex ~197px), gravity
    // 1730 unchanged; combined double-jump apex ~431px.
    // v43.11: an equipped Bag's Jump % raises jump velocity.
    // v58.05 authorized 2027-01-02 (xxRome): Bag Jump is removed —
    // stats.jump is 0 from gear now (no bag base, no new lines), so
    // this multiplier is 1 in practice; the read stays for safety.
    if(this.zone.plane25d)p.vy=p.jumps===2?-PLANE.jump:-PLANE.double
    else p.vy=(p.jumps===2?-900:-825)*(1+(this.stats.jump||0)/100)
    this.lesson('jump')
    p.jumps--;p.grounded=false
    if(this.s.id!==7||!p.jumps)this.ring(p.x,p.y,42,'#fffada','jump')
    this.emit('jump')
  }
  drop(combo=false){
    this.cancelHome()
    const p=this.player
    if(this.zone.plane25d){
      if(combo&&!this.kit?.movementLocked&&!this.kit?.slamming&&!p.action&&!p.motion)dropPlane(p)
      return
    }
    if(!this.kit?.movementLocked&&!this.kit?.slamming&&!p.action&&p.y<0&&p.grounded){p.y+=4;p.vy=60;p.grounded=false;p.jumps=1}
  }
  heal(amount){
    const s=this.s,old=s.hp
    s.hp=Math.min(this.maxHP,s.hp+amount)
    if(s.id===4)this.dream?.recordOverheal(Math.max(0,amount-(this.maxHP-old)))
    if(old<s.hp) this.float(this.player.x,this.player.y-103,'+'+compact(s.hp-old),'#96ffaa')
  }
  tonic(slot=0){return consume(this,this.s.slots[slot])}
  use(id){return consume(this,id)}
  assign(slot,id){
    const {slots}=this.s
    if(!Number.isInteger(slot)||!slots[slot]||!Object.hasOwn(items,id)||!this.s.stock[id]||items[id].resource!==items[slots[slot]].resource)return false
    const prior=slots.indexOf(id)
    if(prior!==-1)slots[prior]=slots[slot]
    slots[slot]=id;this.emit('save');return true
  }
  // v43.11: the DFS PenPen sells the whole consumable catalogue at
  // duty-free prices (DFS_DISCOUNT off, pack §3), and is the ONLY
  // vendor for dfsOnly items (the Duty-Free Grand Elixir); dfsOnly
  // items never sell anywhere else.
  price(item){
    const base=items[item]?.price
    if(base==null)return base
    // The DFS discount covers only the standard catalogue the DFS
    // actually sells — shop-tagged (intl) items are not DFS stock
    // and keep their catalogue price here.
    if(this.vendor==='dfs')return items[item]?.shop?base:Math.max(1,Math.round(base*(1-DFS_DISCOUNT)))
    // v56.27 (xxRome): the international items' catalogue price is
    // the Local Kitchen price (300/600/900); the airport Food/Drinks
    // NPC (the item's `shop` vendor) sells the SAME item at the
    // locked 1.5x markup (450/900/1,350) — a vendor markup like the
    // DFS discount in reverse. The kitchen vendor itself pays base.
    if(items[item]?.kitchen&&this.vendor===items[item].shop)return Math.round(base*1.5)
    return base
  }
  buy(item,qty=1){
    const dfsOk=this.vendor==='dfs'&&!items[item]?.townOnly&&!items[item]?.shop
    // v45.00: airport local-menu items carry their shop's vendor key
    // (`shop`) and sell ONLY at that shop.
    // v56.27: the intl items additionally sell at their country's
    // hub Local Kitchen, whose vendor key is 'kitchen-<cc>'.
    const shopOk=!!items[item]?.shop&&this.vendor===items[item].shop||
      !!items[item]?.kitchen&&this.vendor==='kitchen-'+items[item].kitchen
    if(!Object.hasOwn(items,item)||!(dfsOk||shopOk||this.vendor===items[item].resource)||(items[item].dfsOnly&&this.vendor!=='dfs')||this.s.level<items[item].level)return false
    if(!Number.isSafeInteger(qty)||qty<1)return false
    const total=this.price(item)*qty
    if(!Number.isFinite(total)||this.s.tuna<total)return false
    this.s.tuna-=total;this.s.stock[item]+=qty
    this.emit('coin');this.emit('save');return true
  }
  // v56.24 (xxRome): supplies sell back from the supplies panel — a
  // panel action, NOT shop-gated (buying above stays shop-gated).
  // The price is supplySellPrice: 35% of the CATALOGUE price, even
  // for stock bought at the DFS discount. Selling the last unit of a
  // slot-assigned supply leaves the assignment in place with 0
  // available, exactly like using the last one — no new state.
  sell(item,qty=1){
    if(!Object.hasOwn(items,item)||!Number.isSafeInteger(qty)||qty<1||qty>this.s.stock[item])return false
    this.s.stock[item]-=qty;this.s.tuna+=supplySellPrice(items[item])*qty
    this.emit('coin');this.emit('save');return true
  }
  // Sell All (v56.24): every UNASSIGNED stack at once, at the
  // sellAllQuote quoted in the panel. Returns the quote that was
  // paid, or null when nothing is sellable — never a 0-for-0 sale.
  sellAllSupplies(){
    const q=sellAllQuote(this.s)
    if(!q.units)return null
    for(const id of q.ids)this.s.stock[id]=0
    this.s.tuna+=q.total
    this.emit('coin');this.emit('save');return q
  }
  recalculate(){
    const next=values(this.s)
    rebase(this.s,this.stats,next)
    this.stats=next
  }
  gearAction(action,id,args){
    const out=operate(this.s,action,id,args,this.random,this.vendor)
    if(out){this.recalculate();this.emit('save')}
    return out
  }
  mobility(input={}){this.cancelHome();return this.s.id===2?this.voidstep.cast(input):this.s.id===4?this.dream.cast(7,input):this.s.id===8?this.kit.cast(7,input):this.s.id===0?this.kit.cast(7,input):moveSkill(this,input)}
  xp(amount,boost=true){
    if(!Number.isFinite(amount)||amount<=0)return
    // v43.11: an equipped Bag's EXP % Potential line raises all XP.
    if(boost)amount*=1+(this.stats.xpGain||0)/100
    const s=this.s;s.xp+=Math.min(amount,1e100)
    while(s.xp>=this.threshold){
      s.xp-=this.threshold;s.level++;this.stats=values(s);s.hp=this.maxHP;s.mp=this.maxMP
      this.ring(this.player.x,this.player.y-40,137,'#fff481')
      this.cue('Level '+compact(s.level)+'  ·  +'+AP_PER_LEVEL+' AP  +'+SP_PER_LEVEL+' SP'+(TIER_BOUNDS.includes(s.level)?' · '+title(s):s.level%10===0?'  ·  Skills updated':''))
      this.emit('levelup') // v55.20: distinct from the 'level' fanfare (boss clear / chest / travel) — the app plays the guitar flourish for this one only
    }
  }
  // A cast owns a separate stack and hit history for each enemy object.
  // Weak keys distinguish respawns and allow completed casts to be collected.
  beginDamageCast(){
    const order=++this.damageCastSequence
    return {order,targets:new WeakMap(),landed:new WeakSet(),visualRandom:dice(this.s.seed^Math.imul(order,0x9e3779b1))}
  }
  damageLine(m,dmg,critical,reflected,cast){
    // Do not suppress successful cast lines when unrelated particles fill the
    // old 900-effect budget. The per-cast 12-line cap and lifetime bound them.
    if(!cast&&this.effects.length>=900)return
    cast??=this.beginDamageCast()
    let stack=cast.targets.get(m)
    if(!stack){
      stack={anchor:{x:m.x,y:m.y-m.w*.6-32,at:this.time,order:cast.order},lines:[]}
      cast.targets.set(m,stack)
    }else{
      // v58.03 (xxRome, via Bug Fixes 1): open-ended casts (Ah Pen's V
      // channel, the Lv400 capstone zone) live far past one label's
      // lifetime — if this stack's anchor is stale (older than a label's
      // life, or the mob has moved >60px from it), swap in a FRESH anchor
      // at the mob's current position/time, keeping the cast's order.
      // The old anchor object is never mutated: lines already spawned
      // hold a reference to it and keep fading from their old spot.
      const a=stack.anchor,headY=m.y-m.w*.6-32
      if(this.time-a.at>DAMAGE_LIFETIME||Math.abs(m.x-a.x)>60||Math.abs(headY-a.y)>60)
        stack.anchor={x:m.x,y:headY,at:this.time,order:cast.order}
    }
    const {anchor,lines}=stack
    for(let j=lines.length-1;j>=0;j--)if(lines[j].life<=0)lines.splice(j,1)
    if(lines.length>=12)lines.shift().life=0
    const life=DAMAGE_LIFETIME
    const f={kind:'damage',x:m.x,y:m.y-m.w*.6-32,text:(reflected?'Reflect ':'')+compact(dmg),
      critical,reflected,life,max:life,spawnedAt:this.time,anchor,index:0}
    lines.push(f)
    for(let j=0;j<lines.length;j++)lines[j].index=lines.length-1-j
    this.effects.push(f)
  }
  strike(m,amount,stun=0,scale=this.multiplier,reflected=false,stats=this.attackStats,cast=null){
    // v37.11: a washer-hidden mob takes exactly its wash ticks and nothing
    // else — every other cast's strikes (and labels) bounce off the drum.
    if(this.zone.plane25d&&(this.run?.result||this.status!=='play'))return
    if(m.hidden&&!cast?.washer)return
    // v37.8: Void Mark (Everything ByeBye's final line) — every Kujipen strike
    // against a marked mob deals +20% while the mark lasts. (Kit-specific
    // layer outside xxRome's core formula — retained, flagged in v38.33.)
    if(this.s.id===2&&m.voidMarkUntil>this.time)amount*=1.2
    const dead=m.hp<=0
    // Only a cast that actually contacted this target while alive may finish
    // its visual sequence. An untouched target killed before impact is a miss.
    if(dead&&!cast?.landed.has(m))return
    // Cosmetic overkill rolls never consume the injected gameplay/loot RNG.
    const critical=!reflected&&(dead?cast.visualRandom():this.random())*100<stats.crit
    // v38.33 (xxRome formula): per line = Base Damage x Skill % (amount is
    // the line's Skill % share; scale = baseDamage/100). Crit Damage %
    // applies on top of that line only. The bound x1.5 and per-class
    // bossFactor layers are NOT in xxRome's formula — retained unchanged
    // pending his call (flagged in the v38.33 report); removing either
    // would shift bound/boss damage by a third or more overnight.
    // Minimum-1 damage floor (Balancing, xxRome 2026-12-23: "floor rule
    // still needed just in case"): every player-dealt damage line deals
    // at least 1, applied here — the single finalisation point every
    // player line passes through (basics, skills, combo steps, summons/
    // followers, per-tick DoT lines) — AFTER all multipliers above
    // (Skill %, crit, class multiplier via scale, boss factor, bound).
    // It is a floor, not a rounding change: a line computing to 0.4
    // deals 1; a line computing to 17.3 is unchanged. A line computing
    // to exactly 0 (a zero-amount touch) stays 0 — it is not a damage
    // line, and zero-damage touches must not aggro (v33 contract). With
    // the 40% base offset in skill scaling, Lv1 damage no longer rounds
    // to 0 in normal play — the floor exists for edge cases the offset
    // does not cover (tiny-% future skills, fractional follower/tick
    // damage, debuffed states), so no player damage hit can deal 0.
    const rawLine=amount*scale*(critical?stats.critDamage/100:1)*(!reflected&&m.bound>0?1.5:1)*(!reflected&&m.boss?(stats.bossFactor??1):1)
    const dmg=rawLine>0?Math.max(DAMAGE_FLOOR,Math.round(rawLine)):0
    if(dead){this.damageLine(m,dmg,critical,reflected,cast);return}
    cast?.landed.add(m)
    this.onTrainingHit?.(Math.min(dmg,m.hp),critical,m)
    if(dmg>0)m.aggro=true
    m.hp=Math.max(0,m.hp-dmg)
    if(m.boss&&!m.dummy) this.s.bossHP=m.hp // v38.02: a boss training dummy never touches the save's boss tracker
    m.hit=.14
    m.stun=Math.max(m.stun,stun*(m.boss?.38:1))
    const x=m.x,y=m.y-m.w*.6
    this.damageLine(m,dmg,critical,reflected,cast)
    const flash=this.flashes.at(-1)
    if(flash?.start===this.time&&flash.x===x)flash.critical=critical
    if(this.time>=(this.hitSoundAt||0)){
      this.hitSoundAt=this.time+.035
      this.emit('hit')
    }
    if(m.hp)return
    if(this.s.id!==7)this.burst(x,y,'#fff591',22)
    // v50.00: tutorial mobs are simulation — kills count toward the
    // station only. No EXP, Tuna, drops, respawn timers or clears.
    if(m.tut){tutorialKill(this,m);return}
    // XP system (xxRome, 2026-12-23): mob XP is a direct function of the
    // mob's level (zone.mobXP = mobXP(zone level)); boss x10 absorbs the
    // deleted first-clear bonus, elite x2.5. The old downtown preparationXP
    // bridge is gone — it existed only because the pacing-derived downtown
    // mob XP was ~1; zone-level XP now pays properly at every level.
    const baseXP=this.zone.mobXP??mobXP(this.zone.level)
    const newFirstClear=!!m.boss&&!this.s.bossCleared
    const exp=Math.round((m.boss?BOSS_XP_MULTIPLE:m.elite?ELITE_XP_MULTIPLE:1)*baseXP*roundHP(this.s.round))
    if(this.run&&this.runDifficulty==='grind'){
      // v49.17 Grind: EXP + Tuna pay ON KILL (no escrow, no Pien pity,
      // no gear drops — killTuna only). Earnings survive abandon/death.
      this.run.kills++
      const tuna=killTuna(this,m)
      this.s.tuna+=tuna;this.run.xpEarned+=exp;this.run.tunaEarned+=tuna
      this.xp(exp)
      this.effects.push({kind:'reward',x,y:y+7,vy:-86,life:.91,max:.91,parts:[
        {text:'+'+compact(exp)+' EXP',color:'#63d986'},
        {text:'+'+compact(tuna)+' Tuna',color:'#58ddeb'}
      ]})
      this.emit('kill') // v55.20: Grind kills pay EXP+Tuna on the kill, so they take the ladder note too (the legacy kill sound never fired here)
      if(m.boss){
        this.s.bossCleared=true
        this.enemies=[];this.shots=[]
        settle(this)
      }else if(this.zone.room===4){
        // Boss-room adds respawn until the boss dies.
        this.run.respawns.push({mob:m,at:this.run.time+GRIND_RESPAWN})
      }else{
        // v56.20 (xxRome): endless Grind — the 50-kill quota only
        // opens the portal. Kills keep counting past it, every kill
        // keeps queueing its 2s respawn, and EXP/Tuna (paid above)
        // keep paying indefinitely. The cue fires exactly once, at
        // the crossing.
        this.run.roomKills++
        this.run.respawns.push({mob:m,at:this.run.time+GRIND_RESPAWN})
        if(this.run.roomKills===GRIND_QUOTA){
          this.s.bossCleared=true
          this.cue('Quota met · portal open')
        }
      }
      this.emit('save')
      return
    }
    if(this.run){
      // Escrow kill XP until victory. Never touch regular loot, pity or timers.
      this.run.kills++;this.run.xp+=exp
      if(m.boss||!this.enemies.some(e=>e.hp>0)){
        this.s.bossCleared=true
        if(m.boss){
          this.enemies=[];this.shots=[]
          settle(this)
        }else this.cue('Section clear · portal open')
      }
      this.emit('kill') // v56.19: the run branch used to return without this emit, so Normal/Hard/Chaos dungeon kills were silent — the harp ladder (audio/event-sfx.js) is the kill sound on every path (campaign + Grind already emitted it). The sounds were never region-gated; this branch simply skipped the emit.
      return
    }
    this.s.total++;this.xp(exp)
    const contract=this.s.contract
    if(contract?.map===this.s.stage&&((contract.kind==='boss')===!!m.boss))contract.count=Math.min(m.boss?1:30,contract.count+1)
    const {tuna,pien,drop}=reward(this,m)
    this.effects.push({kind:'reward',x,y:y+7,vy:-86,life:.91,max:.91,parts:[
      {text:'+'+compact(exp)+' EXP',color:'#63d986'},
      {text:'+'+compact(tuna)+' Tuna',color:'#58ddeb'}
    ]})
    if(drop||pien)this.float(x,y-68,(pien?'+1 Pien · ':'')+drop,'#92ffee',21)
    if(!m.boss){
      this.s.respawns[m.id]=respawnWait(m.elite)
      if(!this.s.cleared.includes(m.id))this.s.cleared.push(m.id)
      const was=this.goal
      if(this.zone.target)this.s.killCount=Math.min(this.zone.target,this.s.killCount+1)
      this.emit('save')
      if(!was&&this.goal){
        this.addBoss()
        this.cue(this.zone.lesson&&!this.s.lessonDone?this.zone.lesson[1]:this.zone.boss+' · '+(this.zone.outbound<0?'Left':'Right'))
      }
    } else {
      this.shots=this.shots.filter(b=>!b.hostile)
      this.s.bossCleared=true
      this.s.bossRespawn=bossDelay(this.zone)
      this.s.bossHP=null
      this.recordClear()
      this.cue(this.zone.boss+' cleared · '+nextObjective(this));this.emit('level')
    }
    this.emit('kill');this.emit('save') // v55.20: was emit('clear') — the harp ladder (audio/event-sfx.js) is now the kill / EXP+Tuna gain sound
  }
  hurt(x,dmg,source,kitPct){
    const p=this.player,s=this.s
    if(this.run&&(this.run.result||source&&!sameLane(p,source)))return
    if(p.immune>0||p.shield>0||p.action||s.hp<=0)return
    if(this.zone.campaign&&this.portal)return
    if(this.zone.town&&(!this.zone.mobs.length||this.node?.shop||this.node?.service||this.portal))return
    const dodge=this.stats.dodge+(this.kit?.evade||0)
    if(dodge>0&&this.random()<dodge){
      this.float(p.x,p.y-90,'Evade','#95ffe9');p.immune=.7;return
    }
    const guard=(1-Math.min(85,buffValue(s,'guard'))/100)*(buffValue(s,'reflect')?.65:1)
    if(kitPct!=null){
      // v56.21 (xxRome): a standard-kit hit (intl dungeon bosses) —
      // the damage IS the table % of the player's MAX HP, rounded,
      // and nothing else: no threat multiplier, no mode.damage, no
      // level term, no roundDamage, no Defense reduction and no .15
      // mitigation floor, and no enrage multiplier (a Chaos Vertical
      // is 40% in minute one and minute ten). The `dmg` argument is
      // unused on this path. Guard BUFFS still apply — the buff
      // factor above is a buff, not the Defense stat reduction —
      // and the dodge roll above still runs first (evasion is not
      // damage reduction). HP clamping happens below as usual.
      dmg=Math.max(1,Math.round(this.maxHP*kitPct/100*guard))
    }else{
      if(this.run&&source?.enrageBonus)dmg*=1+source.enrageBonus
      dmg=Math.max(1,Math.round(dmg*this.threat*Math.max(.15,(1-this.stats.reduction)*guard)))
    }
    if(s.id===4){const absorbed=this.dream.absorb(dmg);dmg=Math.max(0,dmg-absorbed);if(absorbed>0)this.float(p.x,p.y-110,'Rested −'+compact(absorbed,Number.isInteger(absorbed)?undefined:2),'#e8dcff');if(!dmg){p.immune=1.25;return}}
    dmg=Math.min(s.hp,dmg)
    if(this.run)this.run.damage+=dmg
    s.hp-=dmg
    // v50.03: mpDrain mobs (one Station 3 tutorial trainer) also
    // burn MP on a landed hit, so MP-spending lessons cannot be
    // reached with a full bar.
    if(source?.mpDrain&&s.mp>0){const drained=Math.min(s.mp,source.mpDrain);s.mp-=drained;this.float(p.x,p.y-110,'−'+drained+' MP','#9fd8ff',21)}
    this.shake=this.s.id===7?0:6;p.flash=p.immune=1.25
    p.hurtDir=x>p.x?1:-1;p.knock=-p.hurtDir*220*(s.id===6&&s.boosts[1]>0?.25:1)
    this.kit?.hit?.()
    this.float(p.x,p.y-86,'−'+compact(dmg,Number.isInteger(dmg)?undefined:2),'#ff999f',27)
    this.emit('hurt')
    if(!s.hp&&this.run){
      this.status='failed'
      this.emit('facility','failed')
      return
    }
    if(!s.hp){this.homeTimer=0;this.resetCombat();this.status='down';this.emit('down')}
    this.emit('save')
  }
  shoot(options={}){launchShot(this,options)}
  attack(){this.cancelHome();this.cancelLandedCombo();this.started=true;basic(this);this.lesson('attack')}
  special(slot=0){
    this.cancelHome()
    this.cancelLandedCombo()
    this.started=true;special(this,slot)
  }
  move(dt,input){
    const motion=this.kit?.before(dt,input)
    if(advance(this,dt))return
    if(motion===true){this.kit.after(input);return}
    const p=this.player,dir=Number(!!input.right)-Number(!!input.left)
    // Ah Pen pack §1 round 24 (movement exemption): the player's own
    // locomotion — run x-integration and gravity/jump — integrates on
    // REAL dt (this.realDt, set by app.js); everything else in the step
    // (mobs, projectiles, skill/cooldown clocks, knockback, motion
    // dashes) stays on the step dt. (v50.40: hit-stop is gone, so the
    // two clocks now advance together; the split is kept because the
    // combo-grace and run-timer systems also read the real clock.)
    const rdt=this.realDt??dt
    if(!motion){
      if(dir&&!p.motion?.pengy){this.started=true;p.dir=dir}
      // v43.11: an equipped Bag's Movement Speed % scales run speed.
      p.vx=dir*(this.zone.plane25d?PLANE.run:this.hero.speed)*(this.kit?.running?1.15:1)*(1+(this.stats.moveSpeed||0)/100)
      p.x=clamp(p.x+(p.motion?dash(this,dt):p.vx*rdt+p.knock*dt),36,this.zone.length-52)
    }
    p.knock*=Math.exp(-10*dt)
    if(this.zone.plane25d&&motion!=='hover')movePlane(this,rdt,input)
    else if(motion!=='hover'){
      const prev=p.y
      p.vy+=1730*rdt;p.y+=p.vy*rdt
      let floor=0
      for(const a of this.map.platforms){
        if(prev<=a.y&&p.x>a.x-5&&p.x<a.x+a.w+5)floor=Math.min(floor,a.y)
      }
      if(p.y>=floor){
        p.y=floor;p.vy=0;p.grounded=true;p.jumps=2
        this.s.x=Math.round(p.x);this.s.y=floor;p.airMove=false
      } else if(p.grounded){p.grounded=false;p.jumps=1}
    }
    this.kit?.after(input)
    const channel=!!input.barrage&&this.s.id===0
    if(p.channel&&!channel)for(const f of this.visuals)if(f.projectile==='stream')f.released=true
    p.channel=channel
    if(p.pendingSkill!=null&&p.attack<=0&&!p.action&&!p.motion){
      const slot=p.pendingSkill;p.pendingSkill=null;special(this,slot,true)
      if(p.attack>0)return
    }
    if(this.s.id===2&&input.mobilityHeld)this.voidstep.holdAdvance(input) // v37.6: holding C advances the Voidstep chain (paced .15s/step inside the controller; fresh presses stay unpaced)
    if(this.s.id===1){
      if(p.attack<=1e-6){
        if(input.barrage)special(this,1,true)
        else if(input.acousticMT1)special(this,0,true)
        else if(input.heldSlot!=null)special(this,input.heldSlot,true)
        else if(input.attack)this.attack()
      }
      return
    }
    // v40.01: the held auto-cast branches no longer pre-gate on
    // p.attack<=1e-6. A fresh keydown (pressSkill -> special) reaches the
    // cast immediately, so gating the held path on the generic recovery
    // clock made hold-to-auto-cast strictly slower than tapping for every
    // kit whose own cycle is shorter than the p.attack it sets (Pinkypen
    // X: 20 grab cycles per 30 s held vs 43 tapped). Every destination
    // self-gates at exactly the tap path's terms: kit controllers check
    // their own cd/lock/phase/busy state (Pendy and Pengu even check
    // p.attack inside cast), and special() itself enforces cd/action/
    // p.attack for the non-kit classes before routing. The chaos branch
    // keeps its gate: it calls chaosExecution.cast() directly, bypassing
    // special()'s internal checks, so its pre-gate IS the tap parity.
    if(input.barrage&&this.s.id===0){
      if(!this.skillCD[1]&&this.s.level>=20&&this.s.mp>=9){
        this.cancelHome()
        special(this,1,true)
      }
    }else if([0,3,4,5,6,7].includes(this.s.id)&&(input.acousticST||input.acousticMT1)){this.cancelHome();special(this,input.acousticST?1:0,true)}else if(input.chaos&&this.s.id===2){this.cancelLandedCombo();if(p.attack<=1e-6)this.chaosExecution.cast(input)}else if(input.heldSlot!=null){this.cancelHome();special(this,input.heldSlot,true)}else if(input.attack)this.attack() // v37.3: held combo slot auto-casts through its chain at the recovery clock
  }
  // v38.02: live training dummy (replaces the old offline benchmark sim).
  // Configure at the Hougang Village training grounds -> 5s countdown ->
  // a static dummy spawns on the selected floor. Damage is captured for the chosen
  // duration -> the total is reported. No XP, loot or save state changes.
  startTrainingDummy({duration=30,boss=false,placement='ground'}={}){
    if(!this.zone.home)return false
    this.endTrainingDummy(false)
    this.trainingResult=null
    this.trainingDummy={phase:'countdown',placement,t:5,duration:Math.max(5,Math.min(60,Math.round(duration)||30)),boss:!!boss,damage:0,lines:0,crits:0,highest:0,mob:null,x:0,y:0}
    return true
  }
  endTrainingDummy(record=true){
    const s=this.trainingDummy
    if(!s)return
    if(s.mob)this.enemies=this.enemies.filter(m=>m!==s.mob)
    if(this.onTrainingHit&&s.mob)this.onTrainingHit=null
    if(record&&s.phase==='active')this.trainingResult={damage:s.damage,lines:s.lines,crits:s.crits,highest:s.highest,seconds:s.duration,boss:s.boss,dps:s.damage/s.duration}
    this.trainingDummy=null
  }
  tickTrainingDummy(dt){
    const s=this.trainingDummy
    if(!s)return
    if(!this.zone.home){this.endTrainingDummy(false);return}
    if(s.phase==='countdown'){
      s.t-=dt
      if(s.t>0)return
      const node=(this.zone.nodes||[]).find(n=>n.service==='training'),x=node?node.x:this.player.x
      const platform=(this.map.platforms||[]).filter(a=>a.y<0&&x>=a.x&&x<=a.x+a.w).sort((a,b)=>b.y-a.y)[0]
      const y=s.placement==='platform'&&platform?platform.y:0
      // v50.48: the dummy has its own dedicated skin (an archery target
      // on a stick stand) for BOTH types — it no longer borrows the
      // first campaign stage's mob/guardian skin. The home zone has no
      // mobs of its own, so the asset rides in the zone's artAssets
      // (network.js) to be in the art cache while the Village is active.
      // Numeric id: kits do arithmetic on m.id (seeds, sort keys) — a
      // string id NaN-poisoned Pendy's bound-ribbon draw and froze the
      // frame loop (v38.05 fix). -901 clears wave ids (>= 0) and boss (-1).
      const mob={id:-901,x,y,base:y,anchor:x,left:x,right:x,dir:-1,speed:0,roamVelocity:0,roamState:'idle',roamTime:1e9,roamTarget:x,roamSpeed:0,roamSeed:1,roamTurn:0,
        hp:1e200,max:1e200,baseHP:1e200,expectedHP:1e200,boss:s.boss,elite:false,dummy:true,aggro:false,stun:0,hit:0,cool:100,bound:0,confused:0,
        hidden:false,washHeld:false,reserved:false,skin:'training-dummy',seed:92835,spark:.5,style:s.boss?4:0,phase:0,w:s.boss?137:72,territory:{left:x,right:x}}
      this.enemies.push(mob)
      s.mob=mob;s.x=x;s.y=y;s.phase='active';s.t=s.duration
      this.onTrainingHit=(amount,crit,m)=>{if(m===s.mob&&amount>0){s.damage+=amount;s.lines++;s.crits+=crit?1:0;s.highest=Math.max(s.highest,amount)}}
      return
    }
    // Keep the dummy fixed even after displacement skills.
    if(!s.mob||!this.enemies.includes(s.mob)){this.endTrainingDummy(false);return}
    s.mob.x=s.x;s.mob.y=s.mob.base=s.y;s.mob.stun=0;s.mob.aggro=false // inert: never chases, never shoots back
    s.t-=dt
    if(s.t<=0)this.endTrainingDummy(true)
  }
  patrol(dt){
    const p=this.player,z=Math.min(4,Math.round(this.zone.difficulty??0))
    for(const m of this.enemies){
      if(m.hp<=0)continue
      m.hit-=dt;m.stun-=dt
      m.bound=Math.max(0,(m.bound||0)-dt)
      if(m.stun<=0)m.effect=null
      m.confused=Math.max(0,(m.confused||0)-dt)
      if(m.dummy)continue
      // v55.12: a landed zone strike stays live for STRIKE_LIVE_SECONDS
      // (progression/boss-attacks.js). It is already committed, so it
      // resolves even if the boss is stunned or the player has left
      // activation range — one hit per strike, on the footprint locked
      // at warning start.
      if(m.boss&&m.strike){
        const st=m.strike
        if(this.time>st.until)m.strike=null
        else if(!st.hit&&strikeHitsPlayer(p,st)){st.hit=true;this.hurt(st.type==='vertical'?st.zones[0].cx:(st.x0+st.x1)/2,st.dmg,m)}
      }
      if(m.stun>0||m.bindUntil>this.time||m.reserved||m.hidden||m.washHeld){m.roamVelocity=0;continue} // v37.11: washer captives are script-driven (hidden in the drum / held through pull + eject flight)
      // Ordinary mobs only pursue after taking player damage. Bosses keep
      // their original proximity activation as well as hit-triggered aggro.
      const nearby=Math.abs(p.x-m.x)<(m.boss?640:320)&&Math.abs(m.base-p.y)<130
      if(this.run&&!m.upper&&!m.boss){
        const drift=m.rare?ENCOUNTER.rareDrift:ENCOUNTER.drift
        const rate=m.rare?ENCOUNTER.rareRate:ENCOUNTER.driftRate
        m.z=(m.rare?ENCOUNTER.middle:m.homeZ)+Math.sin(this.time*rate+m.phase)*drift
        m.base=ground(m.z)
      }
      const inLane=!this.zone.plane25d||sameLane(p,m)
      const chasing=inLane&&!m.confused&&(m.aggro||m.boss&&this.started&&nearby)
      walkMob(m,p.x,m.slowUntil>this.time?dt*.5:dt,chasing) // v37.12: Baygon slow (the preview's slow only damped knockback decay, which repo mobs don't have — movement slow is the repo equivalent)
      const dx=p.x-m.x
      const active=chasing&&Math.abs(dx)<(m.boss?640:320)&&Math.abs(m.base-p.y)<130
      // v55.17: pattern-clock activation for standard-kit bosses
      // (BOSS_KITS). The 130 px row band in `nearby`/`active` is the
      // legacy mob activation rule (in the engine since v30.10, long
      // before the boss standard): a mob only acts while the player
      // is on its row. It is what stops bosses patterning against
      // players who never engaged — the v55.17 gate experiment
      // (workspace/penpen-quest/v55.17-gate-revisit) removed the band
      // in a scratch copy and a Stadium boss ran full cycles (balls,
      // warnings, strikes, real hits) against a player who stood
      // untouched on the -185 row for 30 s and never dealt damage.
      // The pattern clock inherited the band verbatim in
      // v55.11/v55.12, which froze it whenever an ENGAGED player
      // fought from an elevated row — so a player-row Platform
      // warning could never snapshot that row (the v55.13
      // observation). patternActive keeps the band for proximity,
      // but a boss the player has actually damaged (m.aggro — the
      // game's own engagement flag, set by strike() on any damage
      // line > 0 and cleared only on respawn) keeps its pattern
      // clock while the player stays inside the boss's 640 px
      // horizontal activation range, on any row. A player who never
      // engaged gets exactly the pre-v55.17 behaviour: no proximity
      // trigger crosses rows, and the clock cannot start or run.
      // Scope: ONLY stepPatternBoss and the paint state of its
      // warnings read patternActive; the v55.11 Ball clock, the
      // legacy fan and every other mob keep `active` as before.
      const patternActive=m.boss&&BOSS_KITS.has(this.s.stage)&&chasing&&Math.abs(dx)<640&&(Math.abs(m.base-p.y)<130||m.aggro)
      const t=this.time+m.phase
      const bounce=Math.max(0,Math.sin(t*(m.boss?3:4.6)))
      m.y=m.base-(m.style===2?29+12*Math.sin(t*3):bounce*(m.boss?74:m.style===1?53:19))
      if(m.ballWindup&&!(active&&m.boss&&BALL_STANDARD_ZONE_IDS.has(this.s.stage)))m.ballWindup=0
      if(m.boss&&m.warn)m.warn.hidden=!(active||patternActive) // v55.12: a frozen warning (boss inactive) is not painted; its footprint stays locked // v55.17: a pattern boss's warning follows patternActive, so an engaged player's warning stays painted on any row
      if(m.boss&&!(active||patternActive))m.ballLine=null // v56.40: a frozen boss paints no trajectory line; the active paths below re-set it each frame
      if(this.run&&m.boss)bossCast(this,m,dt)
      else if((active||patternActive)&&(m.boss||m.style===3)){
        if(m.boss&&BOSS_KITS.has(this.s.stage)){
          this.stepPatternBoss(m,dt)
        }else if(m.boss&&BALL_STANDARD_ZONE_IDS.has(this.s.stage)){
          // v55.11 Ball standard (progression/boss-attacks.js): ONE
          // ball on a 5 s cycle. m.ballT counts down only while the
          // boss is active (the same gating the legacy cooldown used);
          // the last BALL_WINDUP_SECONDS are the visible charge —
          // m.ballWindup holds the seconds of warning left and the
          // renderer paints the glow from it. The aim is taken at
          // the fire moment, exactly like the fan it replaces.
          const wasWinding=m.ballWindup>0
          m.ballT=(m.ballT??BALL_CYCLE_SECONDS)-dt
          m.ballWindup=m.ballT<=BALL_WINDUP_SECONDS?Math.max(0,m.ballT):0
          // v56.40: the trajectory line's paint state rides this same
          // clock (prog 0 -> 1 across the wind-up, flash in the last
          // 0.2 s — the zone indicators' timing language).
          m.ballLine=m.ballWindup>0?{prog:1-m.ballWindup/BALL_WINDUP_SECONDS,flash:m.ballWindup<=.2}:null
          // v55.12: the locked Ball sounds ride this same clock —
          // HG3-L2 handgun loading at wind-up start, W3 Compact
          // Howitzer at the fire moment (audio/boss-sounds.js).
          if(!wasWinding&&m.ballWindup>0)this.emit('boss','ballwarn')
          if(m.ballT<=0){
            m.ballT+=BALL_CYCLE_SECONDS
            const aim=ballAim(m,p) // v56.40: the shared aim — the trajectory line reads this same formula
            this.shoot({x:aim.x,y:aim.y,vx:Math.cos(aim.angle)*BALL_VELOCITY,vy:Math.sin(aim.angle)*BALL_VELOCITY,life:BALL_LIFE_SECONDS,
              size:37,icon:'orb',color:'#ff5275',hostile:true,source:m,amount:ballDamage(this.zone.level)})
            this.emit('boss','ballfire')
          }
        }else{
          m.cool-=dt
          if(m.cool<=0){
            m.cool=m.boss?1.85-z*.2:3
            const angle=Math.atan2(p.y-35-(m.y-m.w*.5),dx)
            const spread=m.boss?z:0
            for(let i=-spread;i<=spread;i++){
              const a=angle+.32*i,vel=245+z*35
              this.shoot({x:m.x,y:m.y-m.w*.5,vx:Math.cos(a)*vel,vy:Math.sin(a)*vel,life:2.95,
                size:37,icon:'orb',color:'#ff5275',hostile:true,source:m,amount:14+5*z})
            }
          }
        }
      }
      if((!this.zone.plane25d||inDepth(p,m))&&!m.confused&&(this.started||m.aggro)&&Math.abs(dx)<m.w*.42+26&&Math.abs((p.y-32)-(m.y-m.w*.43))<32+m.w*.36)
        this.hurt(m.x,(m.boss?20:10)+4*z,m)
    }
  }
  // v55.12: burst-then-rest pattern for BOSS_KITS bosses (the standard
  // lives in progression/boss-attacks.js). m.patT is seconds since the
  // last Ball execution on a clock that ticks only while the boss is
  // active (the same gating as the v55.11 Ball clock); it starts at
  // cycle-4 so the first Ball lands 4.0 s after first activation, its
  // warning at 3.0 s. Each attack's warning starts warningFor(kit)
  // before its execution, inside the preceding gap; zone footprints
  // are snapshotted at warning start and never re-aimed.
  stepPatternBoss(m,dt){
    const kit=BOSS_KITS.get(this.s.stage)
    // v55.15: soft enrage (EWL Lv216+ kits) — while the boss is
    // below half HP the burst gaps run at ENRAGE_GAP_SCALE. The
    // scale is latched per cycle (m.enr refreshes at the wrap), so
    // the pattern order, the rest and every warning duration stay
    // exactly as locked; a mid-cycle HP crossing takes effect from
    // the next burst.
    // v55.16: alternating kits (NSL Lv280+) swap Pattern A / Pattern
    // B each cycle; m.alt flips at the same wrap that latches the
    // enrage scale, so a cycle never mixes patterns. The clock starts
    // at cycle-4 (the first Ball lands 4.0 s after activation), so
    // the opening partial cycle carries no zone attacks at all — it
    // counts as the B half of the alternation (m.alt defaults to it),
    // which makes the first full burst a player sees Pattern A.
    const {execs,cycle}=patternSchedule(kit,m.enr?ENRAGE_GAP_SCALE:1,kit.alternate&&(m.alt??true)?'B':'A')
    const warn=warningFor(kit) // v55.13: per-line warning (NEL 1.0 s, CCL 0.9 s; floor 0.8 s)
    const prev=m.patT??(cycle-4)
    let t=prev+dt
    for(const e of execs)if(e.at>0&&prev<e.at&&t>=e.at)this.execPatternAttack(m,kit,e.type)
    if(t>=cycle){this.execPatternAttack(m,kit,'ball');t-=cycle;m.enr=!!kit.enrage&&m.hp<ENRAGE_HP_FRACTION*m.max;if(kit.alternate)m.alt=!(m.alt??true)}
    m.patT=t
    // v55.13: Twin Shot's second ball rides the same active-only
    // clock, TWIN_SHOT_GAP_SECONDS after the slot's first ball, aimed
    // at its own fire moment (progression/boss-attacks.js).
    if(m.twinT!=null){
      m.twinT-=dt
      if(m.twinT<=0){m.twinT=null;this.firePatternBall(m)}
      // v56.40: Twin Shot's second ball gets its OWN tracking line
      // across its 0.6 s gap, aimed at its own fire moment.
      else m.ballLine={prog:1-m.twinT/TWIN_SHOT_GAP_SECONDS,flash:m.twinT<=.2}
    }
    // Warning windows: [at-warning, at); the Ball's wraps the cycle.
    // v55.14: wEnd tracks the warned execution's own moment — a
    // 4-attack burst's second Ball warns toward its mid-cycle slot,
    // not toward the cycle wrap.
    let warned=null,w0=0,wEnd=0
    for(const e of execs){
      const a=e.at===0?cycle-warn:e.at-warn,b=e.at===0?cycle:e.at
      if(t>=a&&t<b){warned=e;w0=a;wEnd=b;break}
    }
    if(warned){
      if(m.warn?.type!==warned.type){
        // Warning start: lock the footprint, cue the warning sound.
        // v55.13: player-row kits (CCL Lv86+) snapshot the segment
        // the PLAYER stands on; the rest snapshot the boss's row.
        if(warned.type==='ball'){m.warn={type:'ball',t:0,dur:warn};this.emit('boss','ballwarn')}
        else if(warned.type==='platform'){m.warn={type:'platform',t:0,dur:warn,...platformStrikeFootprint(this.map,this.zone,kit,m,this.player)};this.emit('boss','platwarn')}
        else{m.warn={type:'vertical',t:0,dur:warn,zones:verticalZoneColumns(this.zone,kit,this.player.x)};this.emit('boss','vertwarn')
          // v55.16: overlap kits (the NSL final five) run a Ball
          // warning CONCURRENTLY with the Vertical warning — the
          // ball keeps its own full warning (loading sound + charge
          // glow) and fires at the strike moment, in
          // execPatternAttack. The flag rides the locked warning, so
          // a warning that never started (a frame stepped over the
          // whole window) fires no ball.
          if(kit.overlap){m.warn.ball=true;this.emit('boss','ballwarn')}}
      }
      m.warn.t=t-w0
      m.warn.hidden=false
      // ballWindup is the warning seconds left, rescaled onto the
      // BALL_WINDUP_SECONDS range the renderer's charge glow reads.
      // v55.16: an overlap Vertical warning charges the glow too.
      m.ballWindup=warned.type==='ball'||m.warn.ball?(wEnd-t)/warn*BALL_WINDUP_SECONDS:0
      // v56.40: the Ball warning (and an overlap kit's concurrent
      // Ball) paints its trajectory line for the whole window; any
      // other warning clears it (a Twin gap line set above stands —
      // no warning window overlaps the 0.6 s gap).
      if(warned.type==='ball'||m.warn.ball)m.ballLine={prog:(t-w0)/warn,flash:warn-(t-w0)<=.2}
      else if(m.twinT==null)m.ballLine=null
    }else{m.ballWindup=0;if(m.twinT==null)m.ballLine=null}
  }
  // v55.13: one standard Ball from a pattern boss — the same shot as
  // v55.11 (347 px/s, aim at the fire moment, damage 20 + 2 x zone
  // level, W3 shot sound). Twin Shot calls it twice per Ball slot.
  firePatternBall(m){
    const aim=ballAim(m,this.player) // v56.40: the shared aim — the trajectory line reads this same formula
    this.shoot({x:aim.x,y:aim.y,vx:Math.cos(aim.angle)*BALL_VELOCITY,vy:Math.sin(aim.angle)*BALL_VELOCITY,life:BALL_LIFE_SECONDS,
      size:37,icon:'orb',color:'#ff5275',hostile:true,source:m,amount:ballDamage(this.zone.level)})
    this.emit('boss','ballfire')
  }
  execPatternAttack(m,kit,type){
    const p=this.player
    if(type==='ball'){
      // Same standard Ball as v55.11 (see firePatternBall). Twin Shot
      // kits arm the second ball of the slot here; it fires
      // TWIN_SHOT_GAP_SECONDS later on the pattern clock.
      this.firePatternBall(m)
      if(kit.twin)m.twinT=TWIN_SHOT_GAP_SECONDS
      m.ballWindup=0
    }else{
      // The strike takes the footprint locked at warning start (the
      // fallback re-derives it only if a single frame somehow stepped
      // over the whole warning window).
      const fp=m.warn?.type===type?m.warn:type==='platform'
        ?{type,...platformStrikeFootprint(this.map,this.zone,kit,m,p)}
        :{type,zones:verticalZoneColumns(this.zone,kit,p.x)}
      m.strike={...fp,type,dmg:type==='platform'?platformDamage(this.zone.level):verticalDamage(this.zone.level),
        until:this.time+STRIKE_LIVE_SECONDS,hit:false}
      this.emit('boss',type==='platform'?'platfire':'vertfire')
      // v55.16: the overlap Ball fires at the Vertical strike moment
      // — one single ball at full Ball damage (Twin Shot belongs to
      // the pattern's Ball slots, not to the overlap). fp is the
      // locked warning, so fp.ball is set exactly when the Ball's own
      // warning ran concurrently.
      if(type==='vertical'&&kit.overlap&&fp.ball)this.firePatternBall(m)
    }
    if(m.warn?.type===type)m.warn=null
  }
  projectiles(dt){updateShots(this,dt)}
  loot(){
    const p=this.player,s=this.s
    this.map.coins.forEach((c,i)=>{
      if(s.found.includes(i)||Math.hypot(c.x-p.x,c.y-p.y+38)>68)return
      s.found.push(i);s.tuna++
      this.burst(c.x,c.y,'#ffd23c',8);this.emit('coin');this.emit('save')
    })
    this.map.chests.forEach((c,i)=>{
      if(s.opened.includes(i)||Math.abs(p.x-c.x)>69||Math.abs(p.y-c.y)>64)return
      this.lesson('loot')
      s.opened.push(i);s.tuna+=20;s.stock.d15++
      this.burst(c.x,c.y-33,'#ffd23c',25);this.cue('Treasure!  +20 Tuna  ·  +1 teh (MP)')
      this.emit('level');this.emit('save')
    })
  }
  enterDungeon(id,key){
    const d=byId(id)
    if(!d||this.status!=='play'||this.run||this.node?.service!=='dungeons'||this.zone.hub!==d?.hub||
      entryLock(this.s.level,this.s.dungeonClears,d,key))return false
    const cost=entryFor(d.level,key) // v58.07: level-derived entry (E / 2E / 3E; Grind 0)
    if(this.s.pien<cost)return false
    this.s.pien-=cost
    this.runDifficulty=key
    this.run={id,time:0,damage:0,maxHP:this.maxHP,kills:0,xp:0,roomKills:0,xpEarned:0,tunaEarned:0,respawns:[]}
    return this.#arrive(id,null)
  }
  travelHub(id){
    if(this.status!=='play'||this.run)return false
    if(this.node?.service==='travel'&&id===this.zone.country)return this.#arrive(id,null,460)
    const z=stages[id]
    if(!this.zone.plane25d||this.node?.service!=='travel'||!z?.safeHub||z.country!==this.zone.country||z.id===this.s.stage)return false
    return this.#arrive(id,null,z.nodes.find(n=>n.service==='travel').x)
  }
  leaveRun(){
    if(!this.run)return false
    const id=this.zone.hub
    this.run=null;this.runDifficulty=undefined
    this.s.hp=this.maxHP;this.s.mp=this.maxMP
    // v52.00: land back at the Dungeon Bot — resolve its x from
    // the hub's nodes (the pre-v52 hardcoded 680 was the bot's
    // old slot; the hub service order moved it to 2040).
    return this.#arrive(id,null,stages[id].nodes.find(n=>n.service==='dungeons')?.x??2040)
  }
  goHome(){
    if(this.run)return this.cue(this.zone.room===1?'Use the left portal to leave':'Clear the room to continue')
    if(this.status!=='play')return
    if(!homeDiscovered(this.s)){this.cue('Reach Hougang Village first');return}
    if(this.zone.home){this.restHome();return}
    if(this.homeTimer)return this.cancelHome()
    this.homeTimer=5
    this.cue('Hougang Village in 5s · Move, attack or use a skill to cancel')
  }
  cancelHome(){
    if(!this.homeTimer)return
    this.homeTimer=0
    this.cue('Trip home cancelled')
  }
  // Selecting a rail destination still requires Interact at a gate.
  planRide(id){
    if(!canRide(this.s,id))return false
    this.plan=this.plan===id?null:id
    return true
  }
  // Route map redesign (xxRome, 2026-12-26): direct fast travel from
  // the route map menu — visited stations only (canFastTravel), no
  // portal trip in between. T3 arrivals land beside Gate A1 exactly
  // like a flight return (flyTo's T3 branch); every other station
  // rides #arrive's normal spawn rules (reverse-exit pins included).
  fastTravel(id){
    if(this.status!=='play'||this.run||!canFastTravel(this.s,id))return false
    if(id===T3_ID){
      if(!this.#arrive(id,null,T3_RETURN_X,-(stages[T3_ID].tierY??0)))return false
      this.player.dir=-1
      return true
    }
    return this.#arrive(id,null)
  }
  interact(){
    if(this.status!=='play')return false
    const gate=this.portal,node=this.node
    if(node){
      // v50.36: home-map PenPen residents — a talk node opens its
      // dialogue panel (name + flavour line); no shop/quest function.
      if(node.talk){this.emit('talk',node);return false}
      if(node.service==='rest'){
        if(this.zone.plane25d)this.s.airportBuffs.well=T3_LOUNGE.seconds
        this.restHome()
        if(this.zone.plane25d)this.cue('Well Rested · +15% Attack and +5 HP per second for 10 min')
      }else if(node.service)this.emit('facility',node.service)
      else if(this.vendor)this.emit('market')
      else this.cue(node.shop?'Shop opens at Lv. '+this.zone.level:node.terminal?'End of line':'Coming later · '+node.name)
      return false
    }
    if(this.zone.tutorial&&gate&&tutorialPortal(this,gate))return false
    if(!gate){this.cue('Stand at a portal or market to interact');return false}
    if(!this.zone.plane25d&&this.plan!=null&&canRide(this.s,this.plan))return this.#arrive(this.plan,null)
    const reason=lock(this.s,gate.step)
    if(reason){this.cue(reason);return false}
    if(this.run&&gate.dest===this.zone.hub)return this.leaveRun()
    if(this.zone.plane25d&&!this.run){
      // v56.18: hub-chain rides land beside the matching
      // counter-portal in the destination — the paired-portal rule
      // #arrive applies to step rides (you arrive at the portal
      // that leads back) — instead of the generic x460 plane25d
      // spawn. Falls back to 460 when the destination holds no
      // counter-portal for this hub (H5 -> its airport: the
      // airport's only portal leads to H1).
      if(this.zone.country!=null&&this.zone.safeHub){
        const counter=stages[gate.dest]?.exits.find(e=>e.dest===this.s.stage)
        if(counter)return this.#arrive(gate.dest,null,counter.x,counter.y)
      }
      return this.#arrive(gate.dest,null,460)
    }
    if(gate.fly)return this.flyTo(gate.dest)
    return this.#arrive(neighbor(this.s.stage,gate.step),gate.step)
  }
  #arrive(id,step,spawnX,spawnY){
    const s=this.s,prev=s.stage,prior=stop(s,id)
    if(stages[prev]?.tutorial)tutorialLeave(this) // v50.00: leaving the Promenade finalises the tutorial
    const returned=id===home&&!prior
    if(!this.zone.dungeon)s.stops[prev]=snapshot(s)
    // Leave space between the bus and the optional bosses at the east end.
    const dest=stages[id]
    const rightSpawn=dest.length-(dest.home||dest.local?335:405)
    const leftSpawn=dest.home?355:405
    const reverse=step==null?null:dest.exits.find(e=>neighbor(id,e.step)===prev)
    // v43.00: an exit may pin its arrival x (spawnX) — the Expo
    // transfer pair uses it so hub arrivals land at the totem.
    // v45.00: flights pass an explicit spawn (beside the destination
    // gate / the T3 arrival point), which wins over both.
    // v45.05: flights also pass an explicit spawn HEIGHT (spawnY) —
    // the airport gates stand on the tier now, so flight arrivals
    // land on the tier beside them.
    const x=spawnX??reverse?.spawnX??(reverse?.y?reverse.x:reverse?.step===1?rightSpawn:leftSpawn)
    Object.assign(s,prior??blankStop(),{stage:id,x,y:spawnY??reverse?.y??0,line:dest.dtl?'DT':dest.nsl?'NS':dest.ewl?'EW':dest.circle?'CC':'NE'})
    delete s.stops[id]
    if((!prior&&!dest.dungeon)||id===home){s.hp=this.maxHP;s.mp=this.maxMP}
    if(id===home)s.returned=true
    this.load()
    this.completeNEL()
    if(step!==null)this.player.dir=x>dest.length/2?-1:1
    this.cue(returned?'Welcome home! Explore the village.':displayName(this.zone)+' · '+this.objective)
    this.emit('level');this.emit('save')
    return true
  }
  revive(){
    const s=this.s
    s.y=0
    s.x=clamp(s.x-this.zone.outbound*390,355,this.zone.length-355)
    s.hp=this.maxHP;s.mp=this.maxMP
    this.regeneration=newRegenClock()
    this.load();this.emit('save')
  }
  get visited(){return stages.filter((_,id)=>stop(this.s,id)).length}
  // v43.00: Reborn is SCRAPPED (xxRome's locked EWL decision) — the
  // canReborn/replay entry points are gone, so no new round can ever
  // start. Existing saves keep their round number and its HP/damage
  // scaling as legacy: s.round, roundHP/roundDamage and the loot
  // round bonus are untouched, so no player loses any progress or
  // power they already earned.
  step(dt,input={}){
    if(this.status!=='play')return
    if(this.run&&!this.run.result)this.run.time+=this.realDt??dt
    // v49.17 Grind in-run respawns: a dead mob returns at its own spawn
    // point (wave snapshot), full HP, once its wait elapses — only
    // while its room's quota is unmet (boss room: while the boss lives,
    // which is implied, since the boss's death ends the run).
    if(this.run?.respawns?.length){
      for(let i=this.run.respawns.length-1;i>=0;i--){
        const q=this.run.respawns[i]
        if(this.run.time<q.at)continue
        this.run.respawns.splice(i,1)
        const w=this.wave.find(v=>v.id===q.mob.id)
        if(!w||q.mob.boss)continue
        Object.assign(q.mob,{hp:q.mob.max,x:w.x,y:w.y,z:w.z,upper:w.upper,stun:0,hit:0,aggro:false})
        // v49.20: projectiles.js purges corpses from g.enemies every
        // tick, so the restored mob must be re-inserted or it stays
        // invisible and untargetable (the v49.17 bug xxRome hit).
        if(!this.enemies.includes(q.mob))this.enemies.push(initRoaming(q.mob))
      }
    }
    this.time+=dt;this.tickTrainingDummy(dt);this.shake=Math.max(0,this.shake-dt*35)
    for(const k of ['immune','flash','attack','slap','shield','cast','pistol'])
      this.player[k]=Math.max(0,this.player[k]-dt)
    let timersChanged=this.skillCD.some(Boolean)||this.cooldowns.some(Boolean)
    for(let i=0;i<this.cooldowns.length;i++)this.cooldowns[i]=Math.max(0,this.cooldowns[i]-dt)
    for(let i=1;i<this.skillCD.length;i++)this.skillCD[i]=Math.max(0,this.skillCD[i]-dt)
    for(const row of this.s.inactiveSkillCD){
      if(!row)continue
      for(let i=1;i<6;i++)if(row[i]>0){
        row[i]=Math.max(0,row[i]-dt)
        timersChanged=true
      }
    }
    if(timersChanged)this.emit('save')
    if(this.s.motionCD>0){this.s.motionCD=Math.max(0,this.s.motionCD-dt);this.emit('save')}
    stepRegeneration(this,dt)
    for(let i=0;i<2;i++)this.s.boosts[i]=Math.max(0,this.s.boosts[i]-dt)
    tickAirportBuffs(this.s,dt) // v43.11: T3 drink/lounge buff timers
    if(input.left||input.right||input.up||input.down||input.attack||input.jump||input.mobility)this.cancelHome()
    this.move(dt,input)
    // v58.02 (xxRome, live-play report): MT2 must keep auto-casting for
    // as long as a skill is being USED, not only on a fresh cast start.
    // Hold-to-repeat/channel skills (Ah Pen's V barrage, Pen Ah's V)
    // start one cast on the first keydown and their kit.cast() then
    // returns falsy while the channel runs, so the combat.js pulse
    // writes alone went stale after 0.75s and MT2 never fired again
    // until release + re-press. Refresh the pulse every frame while an
    // attack input is actively held — exactly the sources that write
    // the pulse on a fresh press (Z basic, X/V via heldSlot 0/1, the
    // barrage hold, the acoustic MT1/ST holds, Kujipen's chaos hold =
    // his slot-1 hold), never D, buffs, mobility or B. Session-only on
    // the game object, never on the save.
    if(input.attack||input.barrage||input.acousticMT1||input.acousticST||input.chaos||input.heldSlot===0||input.heldSlot===1)this.mt2Pulse=this.time
    tryMT2(this) // v57.00: MT2 (B) auto-casts while attacking — checked after move() so this frame's Z/X/V casts count
    // v37.9: short position history — Kuji Double's clone mirrors the player
    // from the sample 90ms back. Only the last ~0.3s is kept; select()/load()
    // clear it so a clone never mirrors another hero or map.
    const tr=this.playerTrail??(this.playerTrail=[]),pp=this.player;tr.push({x:pp.x,y:pp.y,dir:pp.dir,t:this.time});while(tr.length&&tr[0].t<this.time-.3)tr.shift()
    if(this.s.attackCD!==this.player.attack)this.emit('save')
    this.s.attackCD=this.player.attack
    for(const timers of this.respawnTimers){
      const keys=Object.keys(timers)
      if(keys.length)this.emit('save')
      for(const key of keys){
        timers[key]-=dt
        if(timers[key]>1e-7)continue
        delete timers[key]
        if(timers!==this.s.respawns)continue
        const spawn=this.wave.find(m=>m.id===Number(key))
        if(spawn&&!this.enemies.some(m=>m.hp>0&&m.id===spawn.id)){
          this.enemies=this.enemies.filter(m=>m.id!==spawn.id||m.hp>0)
          this.enemies.push(initRoaming({...spawn},Math.floor(this.time*1000)))
        }
      }
      if(!keys.length&&timers!==this.s.respawns)this.respawnTimers.delete(timers)
    }
    // Timers advance only with active simulation; saved at every change.
    for(const record of this.bossTimers){
      if(!(record.bossRespawn>0))continue
      record.bossRespawn=Math.max(0,record.bossRespawn-dt)
      if(record.bossRespawn<1e-7){
        record.bossRespawn=0;record.bossHP=null
        if(record===this.s)this.addBoss()
        else this.bossTimers.delete(record)
      }
      this.emit('save')
    }
    if(this.zone.tutorial)tutorialTick(this) // v50.00: station checks + gate clamp
    this.patrol(dt)
    if(this.status!=='play')return
    this.projectiles(dt)
    if(this.status!=='play')return
    if(!this.player.action)this.loot()
    for(const f of this.effects){
      // Damage born during this simulation tick starts at full lifetime.
      // Other visual effects retain their existing timer semantics.
      if(f.kind==='damage')f.life=Math.max(0,DAMAGE_LIFETIME-(this.time-f.spawnedAt))
      else f.life-=dt
      if(f.kind==='spark'){f.vy+=365*dt;f.x+=f.vx*dt}
      if(f.vy)f.y+=f.vy*dt
    }
    this.effects=this.effects.filter(f=>f.life>0)
    stepEffects(this)
    if(this.capstoneZone)stepCapstone(this,dt) // v56.39: Lv400 capstone zone
    if(this.s.id===3)this.acoustic.update()
    if(this.s.id===4)this.dream.update()
    this.kit?.update?.(dt)
    if(this.s.id===8&&this.player.grounded)this.s.x=Math.round(this.player.x)
    if(this.s.id===7)this.pengy.update(dt)
    this.twinFang.update(dt)
    if(this.s.id===2){this.phantom.update();this.voidstep.update();this.chaosExecution.update();this.areaSkills.update()}
    // Count active play only. A map load, death or reload discards the trip.
    if(this.homeTimer>0){
      this.homeTimer-=dt
      if(this.homeTimer<=1e-8)this.#arrive(home,null)
    }
  }
}
