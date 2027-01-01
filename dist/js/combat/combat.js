import {displaceMob} from './mob-movement.js'
import {beginSkill,beginBasic,contact} from './skill-effects.js'
import {castCapstone} from './capstone.js'
import {spell,unlock} from '../progression/progression.js'
import {clamp} from '../core/data.js'
import {hitY} from '../world/plane.js'

const distance=(g,m,p)=>Math.hypot(m.x-p.x,hitY(g,m)-p.y)
const nearby=(g,r)=>g.enemies.filter(m=>m.hp>0&&!m.reserved&&distance(g,m,g.player)<r+m.w/2)
  .sort((a,b)=>distance(g,a,g.player)-distance(g,b,g.player))
function ahead(g,reach){
  const p=g.player
  return nearby(g,reach).filter(m=>(m.x-p.x)*p.dir>=-32&&Math.abs(hitY(g,m)-p.y)<100)
}
function later(g,time,fn){g.events.push({at:g.time+time,fn})}
function affect(g,m,type,duration){
  const seconds=duration*(m.boss?.5:1)
  if(type==='bind')m.bound=seconds
  if(type==='confuse')m.confused=seconds
  else {m.stun=Math.max(m.stun,seconds);m.effect=type}
}
export function basic(g){
  const p=g.player,i=g.s.id
  // v57.00: any basic-attack input is an "attacking" pulse for the MT2
  // auto-cast trigger (session-only, never on the save object).
  g.mt2Pulse=g.time
  if(i===2)return g.twinFang.cast()
  if(i===3)return g.acoustic.cast(6)
  if(i===4)return g.dream.cast(6)
  if(g.kit)return g.kit.cast(6)
  if(i===7)return g.pengy.cast(6)
  if(p.attack>0||p.action)return
  const combo=g.combos[i]++%3
  if(combo===2)g.lesson('combo')
  const base=spell(g.s,6),h={...g.hero,power:base.power,reach:base.range}
  const speed=.8/base.recovery
  const fx=beginBasic(g,base),cast=g.beginDamageCast()
  fx.combo=combo;fx.reverse=g.combos[i]%2===0;fx.lines=base.lines
  const stats=g.attackStats,scale=g.multiplier,castTargets=new Set()
  p.attack=base.recovery;p.cast=.14/speed
  g.s.attackCD=p.attack;g.emit('save')
  const shot=(icon,extra={})=>g.shoot({icon,size:42,fx,attackStats:stats,scale,amount:h.power/base.lines,
    lines:base.lines,range:h.reach,...extra,damageCast:cast,castTargets,targetLimit:base.targets,limit:base.targets})
  const melee=()=>{
    for(const m of ahead(g,h.reach)){
      if(castTargets.size>=base.targets)break
      if(castTargets.has(m))continue
      castTargets.add(m)
      for(let n=0;n<base.lines;n++){
        if(m.hp>0)contact(g,fx,m,n)
        g.strike(m,h.power/base.lines,0,scale,false,stats,cast)
      }
    }
  }
  switch(i){
    case 0:
      shot('fruit',{arrow:true,pierce:true})
      if(combo===2)for(const vy of [-207,207])shot('fruit',{arrow:true,vy,noAim:true})
      break
    case 1:
      p.pistol=.19/speed
      shot('avo',{blast:154,stun:combo===2?.7:0,condition:'root',size:combo===2?56:42});break
    case 5:shot('bow',{pierce:true,push:combo===2?-65*p.dir:0});break
    case 6:
      p.slap=.5/speed;p.slapSpeed=speed
      later(g,base.delay,()=>{
        if(g.s.id!==6||p.action)return
        fx.x=p.x;fx.y=p.y-40;fx.dir=p.dir
        melee();g.emit('slap')
        if(combo===2)shot('wave',{size:67,x:p.x-p.dir*64,vx:-p.dir*550,life:.51,pierce:true})
      })
      break
    case 7:melee();break
    case 8:
      if(combo===2)shot('sphere',{pierce:true,onHit:m=>affect(g,m,'confuse',.8)})
      else shot('rock',{size:43,pierce:true})
      break
  }
  g.emit('attack')
}

function lock(g,type,duration,x,y){
  const p=g.player
  p.kujiSwing=null
  p.action={type,duration,age:0,sx:p.x,sy:p.y,x,y}
  p.immune=Math.max(p.immune,duration+.16);p.knock=0
}
export function advance(g,dt){
  const p=g.player,a=p.action
  if(a){
    a.age+=dt
    const u=clamp(a.age/a.duration,0,1)
    if(a.type==='phantomPursuit')g.phantom.advance(a)
    if(a.type==='voidStarfall')g.areaSkills.starfall.advance(a)
    if(a.type==='blink'){
      const w=Math.min(1,u*5,(1-u)*5)
      p.x=a.sx+(a.x-a.sx)*w;p.y=a.sy+(a.y-a.sy)*w
      if(w<1)g.burst(p.x,p.y-23,'#ffd875',1)
    }
    if(a.type==='slam'){
      p.x=a.sx+(a.x-a.sx)*u;p.y=a.sy+(a.y-a.sy)*u-740*u*(1-u)
      if(u===1){p.vy=0;p.grounded=true;p.jumps=2}
    }
    if(u===1)p.action=null
  }
  const pending=g.events;g.events=[]
  for(const e of pending)if(e.at<=g.time+1e-7)e.fn();else g.events.push(e)
  if(!p.action&&p.swap!=null){const id=p.swap;p.swap=null;g.select(id)}
  // v37.7: an action flagged freeMove (Hehe Big Bang's rain phase) drives its
  // own timeline in advance() but does NOT suppress normal movement — the
  // player stays in control while it runs.
  return !!a&&!a.freeMove
}

function cancelShots(g,radius,id=g.s.id){
  g.shots=g.shots.filter(b=>{
    if(!b.hostile||Math.hypot(b.x-g.player.x,b.y-g.player.y+38)>radius)return true
    g.effects.push({kind:'dispel',x:b.x,y:b.y,id,max:.28,life:.28})
    return false
  })
}
function reposition(m,x,length){
  // Ground patrols can be gathered across different patrol lanes. Keep
  // platform enemies on their ledge and bosses near their bus stop.
  const dest=m.x+(x-m.x)*(m.boss?.4:1)
  if(m.territory&&!m.boss)displaceMob(m,dest)
  else m.x=m.base===0&&!m.boss&&m.right>m.left?clamp(dest,135,length-180):clamp(dest,m.left,m.right)
}
// Lock a target set on cast. Single-target attacks prefer a boss in front
// and never spill remaining lines to another target if it dies.
function targetsFor(g,skill){
  const p=g.player,slot=skill.slot
  let group=nearby(g,skill.range).filter(m=>distance(g,m,p)<=skill.range)
  if(slot===0||slot===1)group=group.filter(m=>(m.x-p.x)*p.dir>=-28)
  if(slot===1)group.sort((a,b)=>Number(!!b.boss)-Number(!!a.boss))
  return group.slice(0,skill.targets)
}
export function special(g,slot=0,repeat=false){
  if(!Number.isInteger(slot)||slot<0||(slot>=6&&slot!==8)||g.status!=='play')return
  // v56.39: slot 8 (F, the Lv400 capstone) is a universal zone cast that
  // bypasses every class kit/adapter — handled before kit dispatch.
  if(slot===8)return castCapstone(g,repeat)
  // v57.00: slot 2 (B / MT2) is no longer press-to-cast — it auto-casts
  // while the player attacks (see tryMT2). A B press does nothing: no
  // cast, no error, no cue.
  if(slot===2)return
  const p=g.player,id=g.s.id,cd=slot?g.skillCD:g.cooldowns,key=slot||id
  if(g.kit){const r=g.kit.cast(slot);if(r&&(slot===0||slot===1))g.mt2Pulse=g.time;return r}
  if(cd[key]>0||p.action||p.motion)return
  const skill=spell(g.s,slot)
  if(!skill.rank){if(!repeat)g.cue('Unlocks at level '+unlock(slot));return}
  if(g.s.mp<skill.mp){if(!repeat)g.cue('Need '+skill.mp+' MP');return}
  if(p.attack>1e-6){if(!repeat&&id!==7)p.pendingSkill=slot;return}
  p.pendingSkill=null
  // v57.00: a committed X/V cast is an "attacking" pulse for MT2.
  if(slot===0||slot===1)g.mt2Pulse=g.time
  if(id===4)return g.dream.cast(slot)
  if(id===7)return g.pengy.cast(slot)
  if(id===3&&[0,1,5].includes(slot))return g.acoustic.cast(slot)
  if(id===2&&slot===0){g.twinFang.interrupt();return g.phantom.cast(skill)}
  if(id===2&&slot===1)return g.chaosExecution.cast()
  if(id===2&&slot===5)return g.areaSkills.cast(slot)
  if(id===2)g.twinFang.interrupt()
  const {move:q,lines,range,tick}=skill
  g.s.mp-=skill.mp;cd[key]=skill.cooldown||skill.recovery
  p.attack=skill.recovery;g.s.attackCD=p.attack
  p.cast=skill.recovery*.25;g.emit('skill',slot);g.emit('save')
  g.showCast?.(slot)
  const fx=beginSkill(g,skill)
  if(q.stat){
    g.s.boosts[slot-3]=skill.duration
    return
  }
  const cast=g.beginDamageCast()
  const scale=g.multiplier,stats=g.attackStats,dir=p.dir
  const group=targetsFor(g,skill),first=group[0]
  fx.targets=group
  const x=p.x,y=p.y
  // Wind-up and hit cadence derive from the captured class attack clock.
  const delay=skill.delay
  if(q.rain){
    for(const m of group)m.reserved=true
    later(g,delay,()=>{for(const m of group)m.reserved=false;g.emit('rain')})
  }
  if(q.blink){
    const far=group.at(-1),end=far?.x??x+dir*225
    lock(g,'blink',skill.recovery,clamp(end,36,g.zone.length-52),far?.y??y)
    g.emit('blink')
  }
  if(q.slam){
    lock(g,'slam',delay,clamp(first?.x??x+dir*154,36,g.zone.length-52),y)
  }
  if(q.heal)g.heal(Math.ceil(g.maxHP*q.heal/100))
  if(q.shield)p.shield=Math.max(p.shield,q.shield)
  if(id===6&&slot===1){p.slap=skill.recovery*.625;p.slapSpeed=.8/skill.recovery}
  if(q.slam||q.blink)fx.destination=[(p.action.x-x)*dir,p.action.y-y]
  fx.delay=delay
  const lastHit=delay+(lines-1)*tick
  // Keep active effects through their real hit sequence; only the cosmetic
  // tail is shortened. Ultimate effects retain their original longer finish.
  fx.duration=lastHit+(slot===5?.68:.14)
  if(id===1&&slot===5)fx.duration=Math.max(2.1,fx.duration)
  for(let n=0;n<lines;n++)later(g,delay+n*tick,()=>{
    const last=n===lines-1
    if(q.clear)cancelShots(g,range,id)
    if(!n&&(q.slam||q.quake)){g.shake=q.slam?9:4;g.emit('slam')}
    if(id===3&&slot!==0)g.emit(['lowNote','midNote','highNote','beat'][n%4])
    for(const m of group){
      const dead=m.hp<=0
      if(dead?!cast.landed.has(m):m.reserved)continue
      const amount=skill.power*skill.weights[n]/skill.weightSum*(m.boss?q.boss||1:1)
      if(!dead)contact(g,fx,m,n)
      g.strike(m,amount,0,scale,false,stats,cast)
      if(dead)continue // no healing, status, or displacement from visual-only lines
      if(!last)continue
      if(q.leech){fx.leeched=true;g.heal(Math.ceil(g.maxHP*q.leech/100))}
      if(!m.hp)continue
      if(q.bind)affect(g,m,'bind',q.bind)
      if(q.confuse)affect(g,m,'confuse',q.confuse)
      if(q.stun)affect(g,m,q.status||'daze',q.stun)
      if(q.push||q.pull){
        const shift=q.push||-Math.min(q.pull,Math.abs(m.x-x))
        reposition(m,m.x+Math.sign(m.x-x||dir)*shift,g.zone.length)
      }
    }
  })
}

// ---------- v57.00: MT2 (B) auto-cast ----------
// B is no longer press-to-cast. While the player is attacking (a Z/X/V
// cast in the last 0.75s — see the mt2Pulse writes in basic()/special()),
// MT2 fires the moment it is off cooldown, provided at least one mob is
// inside its four-direction box and MP covers the 14 cost. It holds ready
// otherwise. Nothing about the fire locks or displaces the player: each
// class's autoB() runs its existing effect with no cast lock.
// The hit box is centred on the player, the standard range extending
// each way horizontally AND vertically (through hitY, the v56.34 plane
// convention), nearest-first up to the target cap.
export function mt2Targets(g,skill){
  const p=g.player
  return g.enemies.filter(m=>m.hp>0&&!m.reserved&&
    Math.abs(m.x-p.x)<=skill.range+m.w/2&&
    Math.abs(hitY(g,m)-p.y)<=skill.range+m.w/2)
    .sort((a,b)=>distance(g,a,p)-distance(g,b,p)).slice(0,skill.targets)
}
export function tryMT2(g){
  if(g.status!=='play'||(g.skillCD[2]||0)>0)return false
  if(g.time-(g.mt2Pulse??-Infinity)>.75)return false
  const skill=spell(g.s,2)
  if(!skill.rank||g.s.mp<skill.mp)return false
  if(!mt2Targets(g,skill).length)return false
  const id=g.s.id
  if(g.kit)return g.kit.autoB?.()===true
  if(id===2)return g.areaSkills.autoB()===true
  if(id===3)return g.acoustic.autoB()===true
  if(id===4)return g.dream.autoB()===true
  if(id===7)return g.pengy.autoB()===true
  return false
}
