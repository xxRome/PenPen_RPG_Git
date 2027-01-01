import {PLANE as P,ENCOUNTER} from '../progression/dungeon-numbers.js'

// World zero is the front edge of the art, 50px above the bottom.
export const ground=z=>(z-1)*P.depth
export const ledge=-P.depth-P.rise
export const inDepth=(p,m)=>Math.abs(p.z-m.z)<P.lane
export const sameLane=(p,m)=>m.boss||inDepth(p,m)
// v56.34 (xxRome, game-wide range rule): in plane25d maps, PLAYER->MOB
// hit eligibility is plane-blind — a mob inside a skill's own range
// (horizontal reach + the skill's own vertical reach) is hit regardless
// of depth plane or ledge. hitY() expresses a mob's y in the player's
// plane frame: the mob's offset from the surface IT stands on (its
// bounce/hover, kept) laid over the surface the PLAYER stands on. The
// depth offset (ground(z), up to PLANE.depth) and the ledge offset are
// plane separation, not vertical reach, so they cancel. A real vertical
// difference (a jump, a fall) survives, because it lives in the offset
// from the standing surface. Outside plane25d maps hitY is the identity
// (m.y), so campaign behaviour is byte-identical. Scope: player->mob
// skill eligibility ONLY — mob->player hurt, boss telegraph lane
// dodging, movement and landing keep the real y (untouched).
export const mobSurfaceY=m=>typeof m.base==='number'?m.base:(m.upper?ledge:ground(m.z??.5))
export const playerSurfaceY=p=>p.upper?(p.slabY??ledge):ground(p.z??.5)
export function hitY(g,m){
  if(!g.zone?.plane25d)return m.y
  return m.y-mobSurfaceY(m)+playerSurfaceY(g.player)
}
export function surfaceShadow(p){
  const t=p.blend??0,base=ground(p.launchZ??p.z)
  // v49.18: the shadow blends toward the surface the player actually
  // stands on (any hub tier), not always the single dungeon ledge.
  const top=p.slabY??ledge
  return base+(top-base)*t*t*(3-2*t)
}
function descend(p){
  p.z=p.launchZ??p.z
  delete p.launchZ
  delete p.slabY
  p.clearedSlabs?.clear()
}
export function dropPlane(p){
  if(!p.grounded||!p.upper)return
  // v49.18: forget only the slab being dropped from — the fall can
  // still catch a lower cleared tier (SG drop-through behaviour);
  // in dungeon rooms the only slab is this one, so the drop lands
  // on the ground plane exactly as before.
  const y=p.y
  p.z=p.launchZ??p.z
  delete p.launchZ
  delete p.slabY
  if(p.clearedSlabs)for(const a of [...p.clearedSlabs])if(a.y===y)p.clearedSlabs.delete(a)
  Object.assign(p,{vy:P.drop,grounded:false,upper:false,jumps:0})
}
export function movePlane(g,dt,input){
  const p=g.player,slabs=p.clearedSlabs??=new Set()
  if(p.grounded&&!p.upper&&!p.action&&!p.motion){
    const dz=Number(!!input.down)-Number(!!input.up)
    p.z=Math.min(1,Math.max(0,p.z+dz*dt*P.speed/P.depth))
    p.y=ground(p.z)
  }
  // v49.18: platforms carry their own height (platform.y). Dungeon
  // rooms only ever use the single ledge height, so every rule below
  // reduces to the old one there; international hubs add two higher
  // tiers. Support = the slab at the player's exact standing height.
  const slabsAt=g.map.platforms.filter(a=>p.x>=a.x&&p.x<=a.x+a.w)
  const support=p.upper&&p.grounded?slabsAt.find(a=>a.y===p.y):null
  if(p.upper&&p.grounded&&!support){
    descend(p)
    p.upper=false;p.grounded=false;p.jumps=1
  }
  const prev=p.y
  p.vy+=P.gravity*dt
  p.y+=p.vy*dt
  // Clearing one roof does not entitle a player to land on another roof.
  for(const a of slabsAt)if(p.vy<0&&p.y<a.y+P.face)slabs.add(a)
  // Falling: land on the highest cleared slab crossed this step.
  let land=null
  if(p.vy>=0)for(const a of slabsAt){
    if(prev<=a.y&&p.y>=a.y&&(support===a||slabs.has(a))&&(!land||a.y<land.y))land=a
  }
  const upper=!!land
  if(!upper&&p.y>(p.slabY??ledge)&&p.launchZ!=null)descend(p)
  if(upper||p.y>=ground(p.z)){
    if(upper){p.launchZ??=p.z;p.z=ENCOUNTER.middle;p.slabY=land.y}
    else slabs.clear()
    p.y=upper?land.y:ground(p.z)
    Object.assign(p,{upper,grounded:true,jumps:2,vy:0,airMove:false})
    g.s.x=Math.round(p.x);g.s.y=p.y
  }else{
    if(p.grounded)p.jumps=1
    p.grounded=false;p.upper=false
  }
  // Physics already uses a continuous world y. Only the shadow changes surfaces.
  const target=p.upper||slabsAt.some(a=>slabs.has(a))
  p.blend=Math.min(1,Math.max(0,(p.blend??0)+(target?dt:-dt)/P.blend))
}
