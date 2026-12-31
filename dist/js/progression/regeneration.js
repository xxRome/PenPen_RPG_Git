import {buffValue} from './progression.js'
import {techniques} from './techniques.js'
import {compact} from '../core/numbers.js'
import {airportRegenPerSecond,tigerBeerRegenPerSecond} from '../world/t3.js'

export const REGEN_INTERVAL=3
export const baseManaRate=maxMP=>2+.018*maxMP
export const passiveRegenRates=stats=>({hp:stats.hpRegen/5,mp:baseManaRate(stats.mp)+stats.mpRegen/5})
export const newRegenClock=()=>({elapsed:0,hp:0,mp:0,buffMP:0,penmanHP:0})
const EPS=1e-9

// Use active simulation time, not wall time. Accrue only while the resource
// is missing; no banking recovery at full health/mana. Pay both on one clock.
// The caller decrements buff timers after this function, so a buff that ends
// between ticks contributes only the time during which it was active.
export function stepRegeneration(g,dt){
  if(!Number.isFinite(dt)||dt<=0)return
  const s=g.s,r=g.regeneration,rates=passiveRegenRates(g.stats)
  // v43.11: T3 Iced Matcha / Well Rested grant flat HP per second.
  // v56.29: Tiger Beer's +40% of max HP per 3s joins as a per-second
  // rate on the same 3s flush clock (separate from Matcha's flat).
  rates.hp+=airportRegenPerSecond(s)+tigerBeerRegenPerSecond(s,g.maxHP)
  const buffs={regen:0,mana:0}
  for(let i=0;i<2;i++){
    const stat=techniques[s.id][i+3].stat
    if(stat==='regen'||stat==='mana')buffs[stat]=Math.max(0,s.boosts[i])
  }
  const hpBuff=Math.ceil(g.maxHP*buffValue(s,'regen')/100)
  const mpBuff=g.maxMP*buffValue(s,'mana')/100
  const dream=s.id===4
  let remaining=dt,offset=0,changed=false
  while(remaining>0){
    const span=Math.min(remaining,REGEN_INTERVAL-r.elapsed)
    if(s.hp<g.maxHP){
      r.hp+=rates.hp*span+(dream?0:hpBuff*Math.max(0,Math.min(span,buffs.regen-offset)))
    }else r.hp=0
    if(dream)r.penmanHP=(r.penmanHP||0)+hpBuff*Math.max(0,Math.min(span,buffs.regen-offset))
    if(s.mp<g.maxMP){
      const bonus=mpBuff*Math.max(0,Math.min(span,buffs.mana-offset))+(dream?g.maxMP*buffValue(s,'regen')/200*Math.max(0,Math.min(span,buffs.regen-offset)):0)
      r.mp+=rates.mp*span+bonus;r.buffMP+=bonus
    }else{r.mp=0;r.buffMP=0}
    r.elapsed+=span;remaining-=span;offset+=span
    if(r.elapsed<REGEN_INTERVAL-EPS)continue
    r.elapsed=0
    if(s.hp<g.maxHP){
      const whole=Math.floor(r.hp+EPS)
      if(whole>0){g.heal(whole);changed=true}
      r.hp=s.hp<g.maxHP?Math.max(0,r.hp-whole):0
    }else r.hp=0
    if(dream&&r.penmanHP>0){const amount=Math.floor(r.penmanHP+EPS);if(amount>0){g.heal(amount);changed=true}r.penmanHP-=amount}
    if(s.mp<g.maxMP&&r.mp>0){
      const before=s.mp;s.mp=Math.min(g.maxMP,before+r.mp)
      const gain=Math.round(s.mp-before)
      // Passive MP was silent in the previous version; retain the buff cue.
      if(r.buffMP>0&&gain)g.float(g.player.x,g.player.y-94,'+'+compact(gain)+' MP','#88eaff')
      changed=changed||s.mp>before
    }
    r.mp=0;r.buffMP=0
  }
  if(changed)g.emit('save')
}
