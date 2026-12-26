import {BOSS as B,PLANE} from '../progression/dungeon-numbers.js'
import {ground} from '../world/plane.js'

// Snapshot the threatened lane at wind-up. Crossing the lane boundary
// before impact avoids a sweep, while a column requires horizontal motion.
export function bossCast(g,m,dt){
  const p=g.player,chaos=g.runDifficulty==='chaos'||g.runDifficulty==='grind' // v49.17: Grind boss uses Chaos behaviour
  if(!m.engaged&&Math.abs(p.x-m.x)>B.activate&&!m.aggro)return
  m.engaged=true
  m.elapsed=(m.elapsed??0)+dt
  m.enraged=chaos&&m.elapsed>=B.enrage
  m.enrageBonus=m.enraged?Math.min(B.maxBonus,(1+Math.floor((m.elapsed-B.enrage)/B.interval))*B.step):0
  const speed=chaos?B.fast:1
  if(m.warning){
    const w=m.warning
    w.left-=dt
    if(w.left>0)return
    m.warning=null;m.cool=B.delay*speed
    if(w.column?Math.abs(p.x-w.x)<B.radius:Math.abs(p.z-w.z)<PLANE.lane&&!p.upper)
      g.hurt(m.x,B.damage,m)
    return
  }
  m.cool-=dt
  if(m.cool>0)return
  const both=chaos||g.runDifficulty==='hard'&&m.hp<=m.max*B.phase
  m.column=both&&!m.column
  m.warning={x:p.x,z:p.z,y:ground(p.z),column:m.column,left:B.cast*speed}
}
