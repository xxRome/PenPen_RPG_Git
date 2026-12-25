import {PLANE as P,ENCOUNTER} from '../progression/dungeon-numbers.js'

// World y=0 at the front edge. Airborne actors keep their take-off lane.
export const ground=z=>(z-1)*P.depth
export const ledge=-P.depth-P.rise
export const inDepth=(p,m)=>Math.abs(p.z-m.z)<P.lane
export const sameLane=(p,m)=>m.boss||inDepth(p,m)
// An upper platform has just one lane. Restore the launch depth on descent.
function descend(p){
  p.z=p.launchZ??p.z
  delete p.launchZ
}
export function dropPlane(p){
  if(!p.grounded||!p.upper)return
  descend(p)
  Object.assign(p,{vy:P.drop,grounded:false,upper:false,jumps:0,clearedEdge:false})
}
export function movePlane(g,dt,input){
  const p=g.player
  if(p.grounded&&!p.upper&&!p.action&&!p.motion){
    const dz=Number(!!input.down)-Number(!!input.up)
    p.z=Math.min(1,Math.max(0,p.z+dz*dt*P.speed/P.depth))
    p.y=ground(p.z)
  }
  const above=g.map.platforms.some(a=>p.x>=a.x&&p.x<=a.x+a.w)
  if(p.upper&&p.grounded&&!above){
    descend(p)
    p.upper=false;p.grounded=false;p.jumps=1;p.clearedEdge=false
  }
  const prev=p.y
  p.vy+=P.gravity*dt
  p.y+=p.vy*dt
  if(p.vy<0&&p.y<ledge+P.face)p.clearedEdge=true
  const upper=above&&p.vy>=0&&prev<=ledge&&p.y>=ledge&&(p.upper||p.clearedEdge)
  if(!upper&&p.y>ledge&&p.launchZ!=null)descend(p)
  if(upper||p.y>=ground(p.z)){
    if(upper){p.launchZ??=p.z;p.z=ENCOUNTER.middle}
    p.y=upper?ledge:ground(p.z)
    Object.assign(p,{upper,grounded:true,jumps:2,vy:0,airMove:false,clearedEdge:false})
    g.s.x=Math.round(p.x);g.s.y=p.y
  }else{
    if(p.grounded)p.jumps=1
    p.grounded=false;p.upper=false
  }
}
