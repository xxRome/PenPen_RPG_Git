import {compact} from '../core/numbers.js'
import {restoreBalance} from './balance.js'
import {restoreBag} from './supplies.js'
import {techniques,basics,buffLabels,stageAt,types,unlock} from './techniques.js'
import {heroes,clamp} from '../core/data.js'

export const attributes=['Max HP','Max MP','Defense','Attack','Evasion']
import {kitStats,restoreGear} from './gear.js'
import {magic,tier} from './classes.js'
export {magic}
export const typeOf=id=>magic[id]?'Magic':'Physical'
export const sum=values=>values.reduce((a,b)=>a+b,0)
// One AP/SP allocation, independent of the active PenPen's equipment.
export const profile=s=>s.sharedBuild
export const ap=s=>5*(s.level-1)-sum(profile(s).stats)
export const sp=s=>3*(s.level-1)-sum(Object.values(profile(s).learned))
export {unlock}
export const rank=(s,slot)=>stageAt(s.level,slot)
export const saveVersion=5
export function restore(s){
  const count=(v,max)=>Number.isSafeInteger(v)?clamp(v,0,max):0
  const legacy=s.version<4
  const newKit=s.version<saveVersion
  s.level=Math.max(1,Math.floor(s.level))
  s.round=Math.max(1,Math.floor(s.round))
  s.hp=Math.max(0,s.hp);s.power=count(s.power,1e7);s.vitality=count(s.vitality,1e7)
  restoreBalance(s)
  // Migrate the active PenPen's previous allocation, not the sum of nine
  // independent budgets. The server retains the full pre-migration save.
  const shared=s.sharedBuildVersion===1&&s.sharedBuild
  const old=shared|| (legacy?s:s.profiles?.[s.id])
  const raw=old?.stats
  let budget=5*(s.level-1)
  const attackPoints=shared?raw?.[3]:count(raw?.[3],budget)+count(raw?.[4],budget)
  const requested=[raw?.[0],raw?.[1],raw?.[2],attackPoints,raw?.[shared?4:5]]
  const stats=requested.map(value=>{
    const n=count(value,budget);budget-=n;return n
  })
  budget=3*(s.level-1)
  const learned={}
  // Pre-v5 skill slots were replaced; preserve the existing refund rule.
  if(!newKit)for(const [key,value] of Object.entries(old?.learned||{})){
    const slot=Number(key)
    if(String(slot)!==key||!stageAt(s.level,slot))continue
    const n=count(value,budget)
    if(n){learned[slot]=n;budget-=n}
  }
  s.sharedBuild={stats,learned}
  s.sharedBuildVersion=1
  s.profiles=heroes.map((_,id)=>({kit:s.profiles?.[id]?.kit}))
  delete s.stats;delete s.learned
  // Gear restoration converts legacy typed attack bonuses and potential lines.
  s.psychicVersion=1
  restoreGear(s,legacy)
  s.unifiedAttackVersion=1
  s.enhancementVersion=1
  restoreBag(s)
  const timer=v=>Number.isFinite(v)?clamp(v,0,60):0
  for(const key of ['cooldowns','skillCD'])s[key]=heroes.map((_,i)=>newKit?0:timer(s[key]?.[i]))
  s.boosts=[3,4].map((slot,i)=>newKit||!rank(s,slot)?0:timer(s.boosts?.[i]))
  s.motionCD=Math.min(1,timer(s.motionCD));s.attackCD=timer(s.attackCD)
  const v=values(s)
  s.mp=clamp(Number.isFinite(s.mp)?s.mp:v.mp,0,v.mp)
  s.hp=Math.min(s.hp,v.hp)
  s.version=saveVersion
}
export const growth=n=>1+.11*n+.0016*n*n
export function values(s){
  const n=s.level-1,[hp,mp,def,atk,eva]=profile(s).stats
  const {flat,lines}=kitStats(s),t=tier(s.level)
  const stat=(k,base)=>Math.round((base+(flat[k]||0))*(1+(lines[k]||0)/100))
  const attack=points=>100*(growth(n)+.15*s.power+.045*points*(1+.012*n))
  const defense=stat('defense',2*n+5*def),evasion=stat('evasion',n+4*eva)
  const totalAttack=stat('attack',attack(atk))
  return {
    hp:stat('hp',100+12*n+.14*n*n+20*s.vitality+hp*(14+.28*n)),
    mp:stat('mp',80+4*n+mp*(8+.06*n)),defense,evasion,attack:totalAttack,physical:totalAttack,magicAttack:totalAttack,
    crit:Math.min(100,5+(lines.crit||0)+(t>=2?5:0)),
    critDamage:Math.min(250,150+(lines.critDamage||0)+(t>=3?8:0)),
    speed:Math.min(300,(lines.speed||0)+(t>=1?4:0)+(t>=3?6:0)),
    cdr:Math.min(40,lines.cdr||0),
    hpRegen:lines.hpRegen||0,mpRegen:lines.mpRegen||0,
    reduction:1-(1-.8*defense/(100+3*n+defense))*(s.id===7?.8:1),
    dodge:.6*evasion/(95+3*n+evasion),
    multiplier:totalAttack/100
  }
}
// A reversible change of maxima must round-trip without refilling either bar.
export function rebase(s,old,next){
  const f=Math.round(s.hpFraction*old.hp)===s.hp?s.hpFraction:s.hp/old.hp
  const m=Math.abs(s.mpFraction*old.mp-s.mp)<.00001?s.mpFraction:s.mp/old.mp
  s.hpFraction=f;s.mpFraction=m
  s.hp=Math.max(s.hp>0?1:0,Math.round(f*next.hp));s.mp=m*next.mp
}
export function distribute(s,i,delta){
  if(!Number.isInteger(delta)||!Number.isInteger(i)||!attributes[i])return false
  const stats=profile(s).stats,change=clamp(delta,-stats[i],ap(s))
  if(!change)return false
  const old=values(s)
  stats[i]+=change
  rebase(s,old,values(s))
  return true
}
export function learn(s,slot,delta){
  if(!Number.isInteger(slot)||slot<0||!Number.isInteger(delta))return false
  if(!rank(s,slot))return false
  const {learned}=profile(s),now=learned[slot]||0
  const change=clamp(delta,-now,sp(s))
  if(!change)return false
  if(now+change)learned[slot]=now+change
  else delete learned[slot]
  return true
}
// SP is optional specialisation. A skill's stage, reach, lines and target
// count always come from level alone. There is no SP gate or unused cap.
const ranges=[
  [480,570,435],[455,705,510],[270,355,330],[485,550,425],[405,510,435],
  [460,530,410],[310,360,370],[335,410,380],[495,575,440]
]
export function spell(s,slot){
  const id=s.id,h=heroes[id],r=rank(s,slot),basic=slot===6
  const move=basic?null:techniques[id][slot]
  const points=profile(s).learned[slot]||0
  const step=Math.max(0,r-1),late=Math.max(0,Math.floor(s.level/10)-6)
  const up=Math.max(0,step-late)
  const bonus=.025*Math.sqrt(points)
  const info={slot,rank:r,points,bonus,type:types[slot],name:basic?basics[id]:move.name,
    move,icon:h.icon,note:basic?h.basic:move.note,mp:[7,9,14,15,18,32,0][slot]}
  if(basic)return {...info,lines:1,range:h.reach+up*12+late*4,
    power:h.power*(1+up*.18+late*.04)*(1+bonus),cooldown:h.rate}
  const cooldown=Math.round([0,0,6.5,24,28,32][slot]*(move.pace||1)*(1-values(s).cdr/100)*100)/100
  if(move.stat){
    const value=move.base+move.step*step
    const duration=Math.round((12+step*2)*(1+bonus)*10)/10
    const description=move.stat==='reflect'?' Also take 35% less damage while active.':''
    return {...info,value,duration,cooldown,note:'+'+value+'% '+buffLabels[move.stat]+' for '+compact(duration)+'s.'+description,range:148,lines:1,targets:0,power:0}
  }
  const single=slot===1,area=slot===5
  const lines=(single?4:area?8:slot===0?2:3)+step
  const targets=single?1:(area?20:slot===0?3:5)+step
  const range=(area?970:ranges[id][slot])+up*48+late*12
  const perLine=(single?43:area?64:slot===0?32:36)*(1+.12*up+.025*late)*(1+bonus)
  const tick=move.channel?.36/lines:Math.min(single?.085:area?.14:.114,1.75/lines)
  // A cast still takes time even when the skill has no cooldown.
  const recovery=move.channel?.36:cooldown?0:(single?.56:.48)*(move.pace||1)
  return {...info,cooldown,recovery,lines,range,targets,tick,power:perLine*lines*(move.channel?.62:1)}
}
export function buffValue(s,stat){
  for(let i=0;i<2;i++){
    if(s.boosts[i]<=0)continue
    const move=techniques[s.id][i+3]
    if(move.stat===stat)return move.base+move.step*(rank(s,i+3)-1)
  }
  return 0
}
export const attackSpeed=(s,stats)=>Math.min(300,stats.speed+buffValue(s,'speed'))
