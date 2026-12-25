import {PLANE as P,BOSS} from '../progression/dungeon-numbers.js'

export function warning(c,g){
  const m=g.enemies.find(e=>e.boss),w=m?.warning
  if(!w)return
  const x=w.column?w.x-BOSS.radius:0,y=w.column?-P.depth:w.y-P.lane*P.depth
  const width=w.column?2*BOSS.radius:g.zone.length,height=w.column?P.depth:2*P.lane*P.depth
  c.save()
  c.fillStyle=m.enraged?'#ff12379f':'#ff623985';c.fillRect(x,y,width,height)
  c.lineWidth=3;c.strokeStyle='#ffd587';c.strokeRect(x,y,width,height)
  c.textAlign='center';c.fillStyle='white';c.font='bold 20px Nunito'
  c.fillText((m.enraged?'ENRAGED · ':'')+(w.column?'Move sideways':'Change lane'),g.player.x,g.player.y-143)
  c.restore()
}
