import {PLANE as P,BOSS} from '../progression/dungeon-numbers.js'

// v56.21: where+when zone indicators for the dungeon kit, in the
// same language as the campaign standard (renderer.js zoneWarnings):
// the footprint locked at warning start IS the hitbox — translucent
// red fill + gold outline — and the indicator reads as a timer: a
// brighter inner fill grows up the footprint in proportion to the
// warning time elapsed (empty at start, full at the strike), the
// outer fill deepens as the strike nears, and the outline flashes in
// the final ~0.2 s. A live strike (STRIKE_LIVE_SECONDS) paints its
// footprint at full strength. The Ball has no footprint — its
// telegraph is the charge glow on the boss (renderer monster()).
export function warning(c,g){
  const m=g.enemies.find(e=>e.boss)
  if(!m)return
  const w=m.warning,st=!w?m.kitStrike:null
  const fp=w??st
  if(!fp||fp.type==='ball')return
  const prog=w?Math.max(0,Math.min(1,w.t/w.dur)):1
  let x,y,width,height,label
  if(fp.type==='vertical'){
    x=fp.x-BOSS.radius;y=-P.depth;width=2*BOSS.radius;height=P.depth;label='Move sideways'
  }else{
    x=0;y=fp.y-P.lane*P.depth;width=g.zone.length;height=2*P.lane*P.depth;label='Change lane'
  }
  const flash=!w||w.dur-w.t<=.2
  c.save()
  c.fillStyle=m.enraged?`rgba(255,30,60,${.35+.25*prog})`:`rgba(255,80,90,${.22+.25*prog})`
  c.fillRect(x,y,width,height)
  if(prog>0){ // the timing fill: grows from the footprint's base
    c.fillStyle=st?'rgba(255,120,110,.55)':'rgba(255,150,130,.45)'
    c.fillRect(x,y+height*(1-prog),width,height*prog)
  }
  c.lineWidth=flash?5:3;c.strokeStyle=flash?'#fff2c8':'#ffd587';c.strokeRect(x,y,width,height)
  if(w){
    c.textAlign='center';c.fillStyle='white';c.font='bold 20px Nunito'
    c.fillText((m.enraged?'ENRAGED · ':'')+label,g.player.x,g.player.y-143)
  }
  c.restore()
}
