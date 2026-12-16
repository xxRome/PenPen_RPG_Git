import {clamp} from '../core/data.js'

// Regular mobs roam and pursue on their entire supporting ledge, without
// crossing gaps or entering protected shop/landmark corridors.
export function mobTerritory(map,zone,spot){
  if(spot.y===0&&!zone.town)return {left:135,right:zone.length-180}
  const ledge=map.platforms.find(a=>a.y===spot.y&&spot.x>=a.x&&spot.x<=a.x+a.w)
  if(!ledge)return {left:spot.left,right:spot.right}
  let left=ledge.x+14,right=ledge.x+ledge.w-14
  if(zone.town){
    left=ledge.x+30;right=ledge.x+ledge.w-30
    for(const pt of [...(zone.nodes??[]),...map.stamps,...map.chests]){
      if(pt.y!==spot.y||pt.x<ledge.x||pt.x>ledge.x+ledge.w)continue
      if(pt.x<spot.x)left=Math.max(left,pt.x+165)
      else right=Math.min(right,pt.x-165)
    }
  }
  // Spawn generation guarantees a valid lane. Fall back defensively for
  // unusual custom/training maps rather than inventing a new platform.
  return left<=spot.x&&spot.x<=right?{left,right}:{left:spot.left,right:spot.right}
}
export function movementBounds(m){
  return !m.boss&&m.territory?m.territory:m
}
export function displaceMob(m,x){
  const {left,right}=movementBounds(m)
  m.x=clamp(x,left,right)
}
// All regular/elite mobs share this horizontal behaviour. The independent
// seeded stream never consumes the player's damage/loot random draws.
export const ROAMING=Object.freeze({spawnMin:.15,spawnMax:.45,idleMin:.5,idleMax:2.5,
  walkMin:1.5,walkMax:5,speedMin:.85,speedMax:1.15,ramp:.15,turnRate:.1})
function random(m){
  m.roamSeed=(Math.imul(m.roamSeed,1664525)+1013904223)>>>0
  return m.roamSeed/4294967296
}
const between=(m,min,max)=>min+(max-min)*random(m)
export function initRoaming(m,salt=0){
  if(m.boss)return m
  m.roamSeed=((m.seed??0)^Math.imul((m.id??0)+1,0x9e3779b1)^salt)>>>0
  m.roamSpeed=between(m,ROAMING.speedMin,ROAMING.speedMax)
  m.roamState='spawn';m.roamTime=between(m,ROAMING.spawnMin,ROAMING.spawnMax)
  m.roamVelocity=0;m.roamTarget=m.x;m.roamTurn=0
  m.dir=random(m)<.5?-1:1
  return m
}
function idle(m){
  m.roamState='idle';m.roamTime=between(m,ROAMING.idleMin,ROAMING.idleMax)
}
function beginWalk(m,left,right){
  m.roamState='walk';m.roamTime=between(m,ROAMING.walkMin,ROAMING.walkMax)
  m.roamTarget=between(m,left,right)
  m.roamTurn=-Math.log(Math.max(Number.EPSILON,1-random(m)))/ROAMING.turnRate
}
function approach(value,target,delta){
  return value+clamp(target-value,-delta,delta)
}
function roam(m,left,right,dt){
  if(m.roamState==null)initRoaming(m)
  const speed=m.speed*m.roamSpeed,acceleration=speed/ROAMING.ramp
  // Small integration steps also keep a large simulation tick bounded.
  while(dt>1e-9){
    const step=Math.min(dt,.05);dt-=step
    if(m.roamState==='spawn'){
      m.roamTime-=step
      if(m.roamTime<=1e-9)beginWalk(m,left,right)
      continue
    }
    if(m.roamState==='idle'){
      m.roamVelocity=approach(m.roamVelocity,0,acceleration*step)
      m.x=clamp(m.x+m.roamVelocity*step,left,right)
      if(m.x===left||m.x===right)m.roamVelocity=0
      // Count the actual pause only after the mob finishes braking.
      if(Math.abs(m.roamVelocity)>1e-9)continue
      m.roamTime-=step
      if(m.roamTime<=1e-9)beginWalk(m,left,right)
      continue
    }
    m.roamTime-=step;m.roamTurn-=step
    if(m.roamTime<=0){idle(m);continue}
    let dx=m.roamTarget-m.x
    if(m.roamTurn<=0){
      // Reverse towards a random point on the other side; if at an edge,
      // the usual destination-arrival logic starts a short idle period.
      m.roamTarget=dx>=0?between(m,left,m.x):between(m,m.x,right)
      m.roamTurn=-Math.log(Math.max(Number.EPSILON,1-random(m)))/ROAMING.turnRate
      dx=m.roamTarget-m.x
    }
    if(Math.abs(dx)<.5){m.roamVelocity=0;idle(m);continue}
    const direction=Math.sign(dx)
    const target=direction*Math.min(speed,Math.sqrt(2*acceleration*Math.abs(dx)))
    m.roamVelocity=approach(m.roamVelocity,target,acceleration*step)
    if(Math.abs(m.roamVelocity)>1e-9)m.dir=Math.sign(m.roamVelocity)
    const travel=m.roamVelocity*step
    if(Math.sign(travel)===direction&&Math.abs(travel)>=Math.abs(dx)){
      m.x=m.roamTarget;m.roamVelocity=0;idle(m)
    }else{
      m.x=clamp(m.x+travel,left,right)
      if(m.x===left||m.x===right){m.roamVelocity=0;idle(m)}
    }
  }
}
export function walkMob(m,playerX,dt,chasing){
  const {left,right}=movementBounds(m)
  if(m.x<left||m.x>right){
    // Recover smoothly after displacement; never teleport to the old lane.
    const dest=clamp(m.x,left,right)
    m.dir=Math.sign(dest-m.x)
    m.x+=m.dir*Math.min(Math.abs(dest-m.x),m.speed*dt)
    m.roamVelocity=0
  }else if(chasing){
    // Damage overrides all roaming pauses immediately, retaining v33 pursuit.
    m.roamVelocity=0
    const dx=clamp(playerX,left,right)-m.x
    if(Math.abs(dx)>0.01){
      m.dir=Math.sign(dx)
      m.x+=m.dir*Math.min(Math.abs(dx),m.speed*1.56*dt)
    }
    // No separation: mobs may converge at the same position.
  }else if(m.boss||m.confused){
    // Preserve the previous boss patrol and confusion behaviour.
    m.roamVelocity=0
    if(m.confused)m.dir=playerX>m.x?-1:1
    m.x+=m.dir*m.speed*dt
    if(m.x<=left||m.x>=right){m.x=clamp(m.x,left,right);m.dir*=-1}
  }else roam(m,left,right,dt)
}
