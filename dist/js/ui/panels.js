import {artPath} from '../core/asset-paths.js'
import {compact} from '../core/numbers.js'
import {profile} from '../progression/progression.js'
import {classes,title,tiers,milestones,mobility,tier} from '../progression/classes.js'
import {labels,secondary} from '../progression/gear.js'
import {REGEN_INTERVAL,baseManaRate} from '../progression/regeneration.js'
import {catalogue,items} from '../progression/supplies.js'
import {ap,sp,spell,unlock,attributes,skillSpendable} from '../progression/progression.js'
import {skillArt} from './icons.js'
import {display} from './controls.js'
import {inventoryPanel,gearState} from './gear-panel.js'

const pct=f=>(f*100).toFixed(1)+'%'
function adjust(action,index,n,label,disabled){
  return '<button class="step" data-do="'+action+':'+index+':'+n+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'>'+(n>0?'+':'−')+(Math.abs(n)>1?Math.abs(n):'')+'</button>'
}
export function statsPanel(g){
  const {s,stats:v}=g,points=ap(s)
  const values=[v.hp,v.mp,v.defense,v.attack,v.evasion]
  const notes=['Health','Energy · +'+compact(REGEN_INTERVAL*baseManaRate(v.mp),1)+'/3s',pct(v.reduction)+' less damage',
    'Unified Attack',pct(v.dodge)+' dodge chance']
  const body=attributes.map((a,i)=>{
    const n=profile(s).stats[i]
    const btn=d=>adjust('stat',i,d,(d>0?'Raise ':'Lower ')+a+' by '+Math.abs(d),d>0?!points:!n)
    return '<div class="statline"><div><b>'+a+'</b><small>'+notes[i]+'</small></div><strong>'+compact(values[i])+'</strong>'+
      '<div class="steps">'+btn(-5)+btn(-1)+'<span>'+compact(n)+'</span>'+spendAll('stat',i,a,points)+btn(1)+btn(5)+'</div></div>'
  }).join('')
  return '<div class="summary"><span>'+g.hero.name+' · Lv. '+compact(s.level)+'<small>'+'Damage × '+compact(g.multiplier,2)+'</small></span><b>'+compact(points)+' AP left</b></div>'+
    '<p class="fine">Earn 5 attribute points per level. All nine PenPens share one allocation. Attack AP increases unified Attack; equipment remains individual. Use − to refund points. HP and MP keep their current percentage.</p>'+
    (s.id===7?'<p class="notice">Samurai · Take 20% less damage after defense and reflect 50% of HP lost to the attacker. Mirror Stance strengthens both effects.</p>':'')+
    body+'<h3 class="minorTitle">Combat stats</h3><div class="secondary">'+secondary.map(k=>
      k==='speed'?'<span class="attackSpeedStat">Attack Speed: <b>'+spell(s,6).recovery.toFixed(2)+' Seconds</b></span>':
      '<span>'+labels[k]+' <b>'+(k==='crit'?g.attackStats.crit:k.endsWith('Regen')?compact(v[k]*REGEN_INTERVAL/5,2):compact(v[k]))+(k.endsWith('Regen')?' / 3s':'%')+'</b></span>').join('')+'</div>'+
    (s.id===2?'<p class="fine">Twin Fang Combo uses the displayed attack-speed reference with step-specific motion and fixed gaps: '+spell(s,6).comboSteps.map(a=>a.recovery.toFixed(2)+'s').join(' / ')+'.</p>':'')+
    '<p class="fine">Critical rate and damage show totals. HP and MP regenerate together every 3 seconds. These extra regeneration amounts exclude base MP recovery and active buffs. Equipment Potential rates are quoted per 5 seconds and prorated to each tick. Attack Speed is the time between basic attacks (including equipment, training and active speed buffs). Lower seconds = faster attacks. Class base: '+g.hero.rate.toFixed(2)+' seconds.</p>'+
    '<details><summary>How stats scale</summary><p>Level growth and attribute points apply first, then equipment, scrolls and stars. Matching Potential percentages add together before multiplication. Class training and secondary bonuses apply up to their caps.</p>'+
    '<p>Boss damage multiplier: '+compact(v.bossFactor,2)+'×. Critical rate caps at 100%, total critical damage at 300%, attack speed bonuses at +300% (minimum cast interval 0.18 seconds) and cooldown reduction at 50%. Defense and evasion have diminishing returns.</p>'+
    '<p>Legacy charms retained · '+compact(s.power)+' attack charms and +'+compact(20*s.vitality)+' HP.</p></details>'+
    '<div class="menu"><button data-do="resetAP">Refund all AP</button><button data-do="skills">Skills</button><button data-do="resume">Resume</button></div>'
}
function spendAll(kind,i,label,points){
  return '<button class="step maximum" data-do="'+kind+':'+i+':'+points+'" aria-label="Max '+label+'" '+(points?'':'disabled')+'>Max</button>'
}
export function skillsPanel(g,map){
  const {s}=g,points=sp(s),m=mobility(s)
  const row=i=>{
    if(i===7)return '<div class="motionNote"><button class="tile previewSkill" aria-label="Preview '+m.name+'" data-do="preview:7:'+Math.max(10,s.level)+'">'+skillArt(s.id,7)+'</button><div><kbd>'+display(map.mobility)+'</kbd> <b class="kind">Movement</b> '+m.name+' · '+(m.ready?m.cost+' MP · '+m.cooldown+'s':'Lv. 10')+'<small>'+m.note+'</small></div></div>'
    const h=spell(s,i),active=i!==6
    const tile='<button class="tile previewSkill" aria-label="Preview '+h.name+'" data-do="preview:'+i+':'+Math.max(s.level,unlock(i))+'">'+skillArt(s.id,i)+'</button>'
    const heading='<div class="skilltitle"><kbd>'+display(map[active?'skill'+i:'attack'])+'</kbd> <b class="kind">'+h.type+'</b> '+h.name+'</div>'
    if(!h.rank)return '<div class="locked">'+tile+'<div>'+heading+'<small>'+h.note+'</small></div><b>Lv. '+unlock(i)+'</b></div>'
    const stats=h.combo?`${h.combo.steps} combo steps · up to ${h.combo.targets} targets · `+h.comboSteps.map(a=>`${a.lines}×${compact(a.percent,1)}% (${a.recovery.toFixed(2)}s)`).join(' / '):h.move?.stat?'':compact(h.power,1)+'% total/target · '+compact(h.percent,1)+'%/line · '+compact(Math.round(h.power/h.lines*g.multiplier))+' avg × '+compact(h.lines)+' · '+compact(h.targets)+' target'+(h.targets===1?'':'s')+' · '+(h.recovery.toFixed(2)+'s cast'+(h.cooldown&&i!==6?' / '+h.cooldown+'s CD':''))+' · '+compact(h.range)+' range'
    const detail='<small class="numbers">Stage '+compact(h.rank)+(stats?' · '+stats:' · '+h.recovery.toFixed(2)+'s cast')+(active?' · '+h.mp+' MP · '+(h.cooldown?h.cooldown+'s':'No cooldown'):'')+'</small>'
    const available=skillSpendable(s,i)
    const btn=d=>adjust('skill',i,d,(d>0?'Raise ':'Lower ')+h.name,d>0?!available:!h.points)
    const cast=active?'<button class="cast" data-do="cast:'+i+'" '+((i?g.skillCD[i]:g.cooldowns[s.id])>0||s.mp<h.mp||g.player.action||g.player.motion?'disabled':'')+'>Cast</button>':''
    const bonus=h.bonus
    const label=bonus?' · +'+compact(bonus*100,1)+'% '+(h.move?.stat?'duration':'damage'):''
    return '<div class="skillline">'+tile+'<div>'+heading+detail+'<small>'+h.note+'</small><small>Skill Lv. '+h.points+' / '+h.cap+(h.points===h.cap?' · MAX':'')+label+'</small></div>'+
      '<div class="steps">'+btn(-1)+spendAll('skill',i,h.name,available)+btn(1)+cast+'</div></div>'
  }
  return '<div class="summary"><span>'+g.hero.name+' · '+title(s)+'<small>'+'Attack · '+compact(Math.floor(s.mp))+' / '+compact(g.maxMP)+' MP</small></span><b>'+compact(points)+' SP left</b></div>'+
    '<p class="fine">All nine PenPens share SP by skill slot. Skills evolve automatically. Spend optional SP to increase damage or buff duration. Each unlocked skill can reach your character level (currently Lv. '+s.level+'). The cap rises by one each level. Max spends only up to that cap or your remaining SP. Refund with −.</p>'+
    pathPanel(s,s.id)+
    '<p class="previewHint">Tap a skill icon to preview its level upgrades. ST hits one target, prioritising bosses, and deals more damage per target than MT at equal SP. MT hits several targets; Ultimates have their own damage budget.</p>'+
    '<div class="skillbook">'+[6,0,7,1,2,3,4,5].map(row).join('')+'</div>'+
    '<p class="fine">Average line estimates include nominal ramp and finisher weights, but exclude critical hits, target-specific effects and boss bonuses. Buffs end on character switch. The family earns 3 shared SP per level.</p>'+
    '<div class="menu"><button data-do="resetSP">Refund all shared SP</button><button data-do="classes">Family</button><button data-do="resume">Resume</button></div>'
}
export function pathPanel(s,id){
  const c=classes[id],t=tier(s.level)
  return '<details class="pathPanel"><summary>'+c.role+' · Class path</summary>'+
    '<p>Lv. 10 · Basic II, first MT and movement<br>Lv. 20 · ST, second MT and first buff<br>Lv. 30 · Basic and both MT improve. Second buff unlocks.<br>Lv. 40 and 50 · All attacks and buffs improve.<br>Lv. 60 · All attacks improve and the ultimate unlocks.<br>Lv. 100 and 150 · Final attack stages. SP and Attack continue scaling.</p>'+
    tiers.map((l,i)=>'<div class="'+(t===i?'reached':'')+'">'+(i<=t?'✓ ':'')+'Lv. '+l+' · '+c.names[i]+'<small>'+milestones[i]+'</small></div>').join('')+'</details>'
}
export function inventory(g,map,market=false){
  if(!market)return inventoryPanel(g,map,gearState())
  const vendor=market&&g.vendor
  const shopping=vendor==='hp'||vendor==='mp'
  const s=g.s
  const key=i=>display(map['potion'+i])
  const buy=(id,name,locked=false)=>'<button class="buy" data-do="buy:'+id+'" '+(locked||s.tuna<g.price(id)?'disabled':'')+' aria-label="Buy '+name+'">'+'<img class="tunaIcon" src="'+artPath.equipment('tuna')+'" alt="Tuna">'+g.price(id)+'</button>'
  const header='<div class="summary"><b>'+compact(s.hp)+' / '+compact(g.maxHP)+' HP</b><b>'+compact(Math.floor(s.mp))+' / '+compact(g.maxMP)+' MP</b></div>'+
    (shopping?'':'<div class="shopTabs"><button data-do="gear">Equipment · '+display(map.gear)+'</button></div>')
  const list=shopping?catalogue.filter(a=>a.resource===vendor):[...new Set([...s.slots,...Object.keys(s.stock).filter(id=>s.stock[id])])].map(id=>items[id])
  const rows=list.map(({id,name,pic,level,resource,pct})=>{
    const isFood=resource==='hp',count=s.stock[id],full=s[resource]>=(isFood?g.maxHP:g.maxMP)
    const locked=shopping&&s.level<level
    const buttons=(isFood?[0,2]:[1,3]).map(i=>'<button data-do="put:'+id+':'+i+'" aria-label="Assign '+name+' to '+key(i)+'" aria-pressed="'+(id===s.slots[i])+'">'+key(i)+'</button>').join('')
    return '<div class="row supplyRow"><img src="'+artPath.consumable(pic)+'" alt=""><div><h3>'+name+' × '+compact(count)+'</h3>'+
      '<small>+'+pct+'% '+resource.toUpperCase()+(locked?' · Buy at Lv. '+level:'')+'</small>'+
      (count||s.slots.includes(id)?'<span class="bindItems">'+buttons+'</span>':'')+
      '</div>'+(count?'<button data-do="use:'+id+'" class="cast" '+(full?'disabled':'')+' aria-label="Use '+name+'">Use</button>':'')+(shopping?buy(id,name,locked):'')+'</div>'
  }).join('')
  const tip=shopping?(vendor==='hp'?'Food restores HP.':'Drinks restore MP.')+' Tap a price to buy one serving.':'Use supplies or tap a key under an item to assign it. Restock at interchange stalls.'
  return header+'<p class="fine">'+tip+'</p>'+rows+
    '<div class="menu"><button data-do="resume" class="primary">Resume</button></div>'
}
