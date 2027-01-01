import {PLANE as P,BOSS} from '../progression/dungeon-numbers.js'
import {BALL_VELOCITY,BALL_LIFE_SECONDS,ballAim,trajectoryEnd} from '../progression/boss-attacks.js'

// v56.21: where+when zone indicators for the dungeon kit, in the
// same language as the campaign standard (renderer.js zoneWarnings):
// the footprint locked at warning start IS the hitbox — translucent
// red fill + gold outline — and the indicator reads as a timer: a
// brighter inner fill grows up the footprint in proportion to the
// warning time elapsed (empty at start, full at the strike), the
// outer fill deepens as the strike nears, and the outline flashes in
// the final ~0.2 s. A live strike (STRIKE_LIVE_SECONDS) paints its
// footprint at full strength.
// v56.40 (xxRome): the Ball paints a TRACKING trajectory line during
// its warning (below) — it is no longer telegraphed by the charge
// glow alone — and the Vertical column, warning AND strike, runs
// the FULL height: from the lowest lane (y=0, the front ground line)
// up through the upper platform (ledge at -P.depth-P.rise) to the
// arena top (-backgroundHeight). The kit's Vertical hitbox already
// hit on any lane, upper platform included; the paint now covers
// every height the strike can hit.
export function warning(c,g){
  const m=g.enemies.find(e=>e.boss)
  if(!m)return
  if(m.ballLine)paintBallLine(c,g,m)
  const w=m.warning,st=!w?m.kitStrike:null
  const fp=w??st
  if(!fp||fp.type==='ball')return
  const prog=w?Math.max(0,Math.min(1,w.t/w.dur)):1
  let x,y,width,height,label
  if(fp.type==='vertical'){
    const top=g.zone.backgroundHeight??P.depth
    x=fp.x-BOSS.radius;y=-top;width=2*BOSS.radius;height=top;label='Move sideways'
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
// v56.40: the Ball trajectory line, same family/readability as the
// campaign painter (renderer.js paintBallLine): a live aim read via
// the shared ballAim against the player's current position — in
// plane25d the aim point is the player's (x, lane height y-35), so
// the line tracks across lanes exactly as the shot will fly. Extent
// is the ball's full travel distance or the arena edge.
function paintBallLine(c,g,m){
  const {prog,flash}=m.ballLine
  const aim=ballAim(m,g.player)
  const end=trajectoryEnd(aim.x,aim.y,aim.angle,BALL_VELOCITY*BALL_LIFE_SECONDS,
    {x0:0,x1:g.zone.length,y0:-(g.zone.backgroundHeight??P.depth),y1:0})
  const dx=Math.cos(aim.angle),dy=Math.sin(aim.angle)
  c.save();c.lineCap='round'
  c.strokeStyle=m.enraged?`rgba(255,30,60,${.40+.30*prog})`:`rgba(255,80,90,${.30+.30*prog})`;c.lineWidth=10
  c.beginPath();c.moveTo(aim.x,aim.y);c.lineTo(end.x,end.y);c.stroke()
  const core=flash?end.len:end.len*prog
  c.strokeStyle=flash?'#fff2c8':'rgba(255,150,130,.9)';c.lineWidth=4
  c.beginPath();c.moveTo(aim.x,aim.y);c.lineTo(aim.x+dx*core,aim.y+dy*core);c.stroke()
  c.fillStyle=flash?'#fff2c8':'#ffd587'
  c.beginPath();c.arc(end.x,end.y,5,0,Math.PI*2);c.fill()
  c.restore()
}
