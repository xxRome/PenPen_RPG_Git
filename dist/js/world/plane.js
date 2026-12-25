import {PLANE as P,ENCOUNTER} from '../progression/dungeon-numbers.js'

// World zero is the front edge of the art, 50px above the bottom.
export const ground=z=>(z-1)*P.depth
export const ledge=-P.depth-P.rise
export const inDepth=(p,m)=>Math.abs(p.z-m.z)<P.lane
export const sameLane=(p,m)=>m.boss||inDepth(p,m)
export function surfaceShadow(p){
  const t=p.blend??0,base=ground(p.launchZ??p.z)
  return base+(ledge-base)*t*t*(3-2*t)
}
function descend(p){
  p.z=p.launchZ??p.z
  delete p.launchZ
  p.clearedSlabs?.clear()
}
export function dropPlane(p){
  if(!p.grounded||!p.upper)return
  descend(p)
  Object.assign(p,{vy:P.drop,grounded:false,upper:false,jumps:0})
}
export function movePlane(g,dt,input){
  const p=g.player,slabs=p.clearedSlabs??=new Set()
  if(p.grounded&&!p.upper&&!p.action&&!p.motion){
    const dz=Number(!!input.down)-Number(!!input.up)
    p.z=Math.min(1,Math.max(0,p.z+dz*dt*P.speed/P.depth))
    p.y=ground(p.z)
  }
  const slab=g.map.platforms.find(a=>p.x>=a.x&&p.x<=a.x+a.w)
  if(p.upper&&p.grounded&&!slab){
    descend(p)
    p.upper=false;p.grounded=false;p.jumps=1
  }
  const prev=p.y
  p.vy+=P.gravity*dt
  p.y+=p.vy*dt
  // Clearing one roof does not entitle a player to land on another roof.
  if(slab&&p.vy<0&&p.y<ledge+P.face)slabs.add(slab)
  const upper=!!slab&&p.vy>=0&&prev<=ledge&&p.y>=ledge&&(p.upper||slabs.has(slab))
  if(!upper&&p.y>ledge&&p.launchZ!=null)descend(p)
  if(upper||p.y>=ground(p.z)){
    if(upper){p.launchZ??=p.z;p.z=ENCOUNTER.middle}
    else slabs.clear()
    p.y=upper?ledge:ground(p.z)
    Object.assign(p,{upper,grounded:true,jumps:2,vy:0,airMove:false})
    g.s.x=Math.round(p.x);g.s.y=p.y
  }else{
    if(p.grounded)p.jumps=1
    p.grounded=false;p.upper=false
  }
  // Physics already uses a continuous world y. Only the shadow changes surfaces.
  const target=p.upper||slabs.has(slab)
  p.blend=Math.min(1,Math.max(0,(p.blend??0)+(target?dt:-dt)/P.blend))
}
