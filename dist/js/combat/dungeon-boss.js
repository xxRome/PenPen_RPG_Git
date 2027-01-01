// v56.21 (xxRome): the 45 intl dungeon bosses join the standard kit.
// Until now bossCast was a two-attack snapshot caster (lane sweep /
// column, flat 38 damage through the threat pipeline, Normal denied
// the column, Chaos/Grind damage enrage). The kit below is the
// campaign standard (progression/boss-attacks.js) adapted to the
// plane25d rooms, running on the standard's own schedule, ball and
// strike constants:
//
// - Pattern: burst-then-rest Ball -> 3.5 s -> Horizontal -> 3.0 s ->
//   Vertical -> 7.0 s rest (13.5 s cycle, patternSchedule), warning
//   BOSS_KIT_WARNING (1.0 s) inside each gap, footprints snapshotted
//   at warning start and never re-aimed. ALL THREE attacks in EVERY
//   difficulty — the old Normal/Hard gating is gone.
// - Ball: a real aimed projectile, identical in form to the campaign
//   Ball (347 px/s, aim taken at the fire moment, orb 37). In
//   plane25d the aim point is the player's (x, y-35), so the shot
//   flies at the lane height it was aimed at — changing lane or
//   taking the upper platform after the shot leaves dodges it.
// - Horizontal: the old lane sweep — snapshot the player's lane (z)
//   at warning start; the strike hits a player still in that lane
//   (|dz| < PLANE.lane) and NOT on the upper platform.
// - Vertical: the old column — snapshot the player's x at warning
//   start; the strike hits within BOSS.radius (180 px, the plane25d
//   column width) on any lane, upper platform included (it falls
//   from the sky, exactly as the pre-kit column did).
// - Damage: % of player MAX HP per landed hit (BOSS_KIT_DAMAGE in
//   dungeon-numbers.js), applied through game.js hurt()'s kit path —
//   no threat/mode multiplier, no level term, no Defense reduction,
//   no mitigation floor, no enrage multiplier. Guard buffs still
//   apply (hurt()'s buff factor); dodge/evade still rolls first.
// - Sounds: the six locked boss sounds, via the same 'boss' events
//   the campaign pattern emits (audio/boss-sounds.js). m.warn mirrors
//   the campaign warning shape so app.js finds the warning duration.
// - Enrage (Chaos/Grind, from 180 s engaged, as before) is CADENCE
//   ONLY now: the burst gaps scale by ENRAGE_GAP_SCALE, latched at
//   the cycle wrap like the campaign soft enrage, warnings never
//   shrink — and it never touches damage (m.enrageBonus stays 0, so
//   hurt()'s old enrage multiplier can never fire again).
// Boss HP, mob scaling, rewards and settle are untouched, and boss
// CONTACT damage stays on the normal threat pipeline in patrol().
import {BOSS as B,PLANE,BOSS_KIT_WARNING as WARN,bossKitPct} from '../progression/dungeon-numbers.js'
import {ground} from '../world/plane.js'
import {patternSchedule,ENRAGE_GAP_SCALE,BALL_VELOCITY,BALL_WINDUP_SECONDS,BALL_LIFE_SECONDS,ballAim,STRIKE_LIVE_SECONDS} from '../progression/boss-attacks.js'

const KIT={attacks:['ball','platform','vertical']}

// The locked footprint IS the hitbox (plane25d semantics above).
const kitStrikeHits=(p,st)=>st.type==='platform'
  ?Math.abs(p.z-st.z)<PLANE.lane&&!p.upper
  :Math.abs(p.x-st.x)<B.radius

export function bossCast(g,m,dt){
  const p=g.player,key=g.runDifficulty
  const chaos=key==='chaos'||key==='grind' // v49.17: Grind boss uses Chaos behaviour
  if(!m.engaged&&Math.abs(p.x-m.x)>B.activate&&!m.aggro)return
  m.engaged=true
  m.elapsed=(m.elapsed??0)+dt
  m.enraged=chaos&&m.elapsed>=B.enrage
  m.enrageBonus=0 // v56.21: enrage is cadence-only — never a damage multiplier
  // A landed strike stays live for STRIKE_LIVE_SECONDS and resolves
  // on its locked footprint, one hit per strike.
  if(m.kitStrike){
    const st=m.kitStrike
    if(g.time>st.until)m.kitStrike=null
    else if(!st.hit&&kitStrikeHits(p,st)){
      st.hit=true
      g.hurt(st.type==='vertical'?st.x:m.x,0,m,bossKitPct(key,st.type))
    }
  }
  const exec=type=>{
    if(type==='ball'){
      // The campaign Ball, aimed at the fire moment (v56.40: via the
      // shared ballAim — the trajectory line reads the same formula).
      const aim=ballAim(m,p)
      g.shoot({x:aim.x,y:aim.y,vx:Math.cos(aim.angle)*BALL_VELOCITY,vy:Math.sin(aim.angle)*BALL_VELOCITY,life:BALL_LIFE_SECONDS,
        size:37,icon:'orb',color:'#ff5275',hostile:true,source:m,amount:0,kitPct:bossKitPct(key,'ball')})
      g.emit('boss','ballfire')
      m.ballWindup=0
    }else{
      // The strike takes the footprint locked at warning start (the
      // fallback re-derives it only if a frame stepped over the
      // whole warning window — the campaign pattern's own rule).
      const fp=m.warning?.type===type?m.warning:type==='platform'
        ?{type,z:p.z,y:ground(p.z)}
        :{type,x:p.x}
      m.kitStrike={...fp,type,until:g.time+STRIKE_LIVE_SECONDS,hit:false}
      g.emit('boss',type==='platform'?'platfire':'vertfire')
    }
    if(m.warning?.type===type)m.warning=null
    if(m.warn?.type===type)m.warn=null
  }
  // Burst-then-rest pattern clock (the campaign schedule verbatim).
  // m.patT starts at cycle-4, so the first Ball lands 4.0 s after
  // first activation, its warning at 3.0 s. The enrage gap scale is
  // latched at the wrap, so a warning can never be compressed by a
  // mid-cycle enrage trigger.
  const {execs,cycle}=patternSchedule(KIT,m.gapScale??1)
  const prev=m.patT??(cycle-4)
  let t=prev+dt
  for(const e of execs)if(e.at>0&&prev<e.at&&t>=e.at)exec(e.type)
  if(t>=cycle){exec('ball');t-=cycle;m.gapScale=m.enraged?ENRAGE_GAP_SCALE:1}
  m.patT=t
  // Warning windows: [at-warning, at); the Ball's wraps the cycle.
  let warned=null,w0=0,wEnd=0
  for(const e of execs){
    const a=e.at===0?cycle-WARN:e.at-WARN,b=e.at===0?cycle:e.at
    if(t>=a&&t<b){warned=e;w0=a;wEnd=b;break}
  }
  if(warned){
    if(m.warning?.type!==warned.type){
      // Warning start: lock the footprint, cue the warning sound.
      if(warned.type==='ball'){m.warning={type:'ball',t:0,dur:WARN};g.emit('boss','ballwarn')}
      else if(warned.type==='platform'){m.warning={type:'platform',t:0,dur:WARN,z:p.z,y:ground(p.z)};g.emit('boss','platwarn')}
      else{m.warning={type:'vertical',t:0,dur:WARN,x:p.x};g.emit('boss','vertwarn')}
      m.warn={type:warned.type,t:0,dur:WARN}
    }
    const el=t-w0
    if(m.warning)m.warning.t=el
    if(m.warn)m.warn.t=el
    // ballWindup is the warning seconds left, rescaled onto the
    // BALL_WINDUP_SECONDS range the renderer's charge glow reads.
    m.ballWindup=warned.type==='ball'?(wEnd-t)/WARN*BALL_WINDUP_SECONDS:0
    // v56.40: the Ball warning paints its trajectory line for the
    // whole window (expedition.js reads this paint state).
    m.ballLine=warned.type==='ball'?{prog:el/WARN,flash:WARN-el<=.2}:null
  }else{m.ballWindup=0;m.ballLine=null}
}
