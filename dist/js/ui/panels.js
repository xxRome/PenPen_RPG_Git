import {ATTACK_STAT,BASE_DAMAGE,AP_PER_LEVEL,SP_PER_LEVEL} from '../progression/damage-numbers.js'
import {skillTitle} from '../progression/tiers.js'
import {artPath} from '../core/asset-paths.js'
import {compact} from '../core/numbers.js'
import {allocatedAP} from '../progression/progression.js'
import {classes,title,tiers,milestones,mobility,tier} from '../progression/classes.js'
import {labels,secondary} from '../progression/gear.js'
import {REGEN_INTERVAL,baseManaRate} from '../progression/regeneration.js'
import {catalogue,items,recoveryLabel} from '../progression/supplies.js'
import {ap,sp,spell,nativeSpell,unlock,attributes,skillSpendable,attackBreakdown} from '../progression/progression.js'
import {skillArt} from './icons.js'
import {display} from './controls.js'
import {inventoryPanel,gearState} from './gear-panel.js'
import {SKILLS as AHPEN_NUMBERS} from '../skill-numbers/ahpen.js'
// v52.02: the Ah Pen V stream factors live in the numbers file (V module
// STREAM), shared with the controller — no second copy of the formula's
// constants here.
const AHPEN_V_STREAM=AHPEN_NUMBERS['1'].STREAM

const pct=f=>(f*100).toFixed(1)+'%'
function adjust(action,index,n,label,disabled){
  return '<button class="step'+(n<0?' refund':'')+'" data-do="'+action+':'+index+':'+n+'" title="'+label+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'>'+(n>0?'+':'−')+(Math.abs(n))+'</button>'
}
// Attack build-up in the v41.00 clean-numbers terms, so the displayed
// Attack and Base Damage can be verified by hand: Attack is a plain
// count (10 base + 1 per level + 1 per AP + 1 per charm + flat gear
// Attack, weapon base excluded), and Base Damage = (4 x Attack) x
// Weapon / '+BASE_DAMAGE.divisor+' + 50 (flat, v41.03; 50 since v50.09) with the weapon subtotal shown
// incl. its Attack % Potential bonus.
function attackLine(s){
  const b=attackBreakdown(s)
  return '<p>Attack '+compact(b.total)+' = '+ATTACK_STAT.base+' base + Level +'+ATTACK_STAT.perLevel+' × '+compact(s.level-1)+' ('+compact(b.level)+') + Attack AP +'+ATTACK_STAT.perAP+' × '+compact(allocatedAP(s)[3])+' ('+compact(b.ap)+') + Attack charms +'+ATTACK_STAT.perCharm+' × '+compact(s.power)+' ('+compact(b.charms)+')'+(b.signature?' + signature charms '+compact(b.signature):'')+' + flat gear Attack '+compact(b.flat)+'.</p>'+
    '<p>Base Damage '+compact(b.baseDamage,1)+' = ('+BASE_DAMAGE.attackFactor+' × Attack '+compact(b.total)+') × Weapon '+compact(b.weapon,1)+' / 100 + '+compact(b.baseDamageFlat)+', where Weapon = '+compact(b.weaponFlat)+' × (1 + '+compact(b.weaponPct)+'% Attack Potential) = '+compact(b.weapon,1)+'.</p>'
}
export function statsPanel(g){
  const {s,stats:v}=g,points=ap(s)
  const values=[v.hp,v.mp,v.defense,v.attack,v.evasion]
  const notes=['Health','Energy · +'+compact(REGEN_INTERVAL*baseManaRate(v.mp),1)+'/3s',pct(v.reduction)+' less damage',
    'Increases Base Damage',pct(v.dodge+(g.kit?.evade||0))+' dodge chance']
  const body=attributes.map((a,i)=>{
    const n=allocatedAP(s)[i]
    const btn=d=>adjust('stat',i,d,(d>0?'Raise ':'Lower ')+a+' by up to '+Math.abs(d)+' AP',d>0?!points:!n)
    return '<div class="statline"><div><b>'+a+'</b><small>'+notes[i]+'</small></div><strong>'+compact(values[i])+'</strong>'+
      '<div class="steps">'+btn(-5)+btn(-1)+'<span>'+compact(n)+' AP</span>'+btn(1)+btn(5)+spendAll('stat',i,a,points)+'</div></div>'
  }).join('')
  return '<div class="summary"><span>'+g.hero.name+' · Lv. '+compact(s.level)+'<small>'+'Base Damage '+compact(g.baseDamage)+'</small></span><b>'+compact(points)+' AP left</b></div>'+
    '<p class="fine">All nine PenPens share one allocation. Earn '+AP_PER_LEVEL+' AP per level. Use −5 or −1 to refund up to that many AP. Max spends all remaining AP.</p>'+
    body+'<details><summary>How Ability Points work</summary><p>The blue value is your total stat. The AP count shows your investment. HP and MP keep their percentages when you adjust them. Attack AP increases Base Damage for every PenPen.</p></details>'+
    (s.id===7?'<p class="notice">Confectionery Sovereign · Retains 20% mitigation after defense. Sugarcoat enhances finishers.</p>':'')+
    (s.id===4?'<p class="notice">Dream Mage · 50% of excess healing becomes Rested (max 12% HP, 8s). Three Drowsiness stacks cause sleep; bosses sleep for half as long.</p>':'')+
    '<h3 class="minorTitle">Combat stats</h3><div class="secondary">'+secondary.map(k=>
      k==='speed'?'<span class="attackSpeedStat">Attack Speed: <b>'+(s.id===5?g.kit.basicRecovery:spell(s,6).recovery).toFixed(2)+' Seconds</b></span>':
      '<span>'+labels[k]+' <b>'+(k==='crit'?g.attackStats.crit:k.endsWith('Regen')?compact(v[k]*REGEN_INTERVAL/5,2):compact(v[k]))+(k.endsWith('Regen')?' / 3s':'%')+'</b></span>').join('')+'</div>'+
    (s.id===7?'<p class="fine">Cake Pew combo recovery: '+spell(s,6).comboSteps.map(a=>a.recovery.toFixed(2)+'s').join(' / ')+'.</p>':'')+
    (s.id===2?'<p class="fine">Swing Swing uses the displayed attack-speed reference with step-specific motion and fixed gaps: '+spell(s,6).comboSteps.map(a=>a.recovery.toFixed(2)+'s').join(' / ')+'.</p>':'')+
    '<p class="fine">Critical rate and damage show totals. HP and MP regenerate together every 3 seconds. These extra regeneration amounts exclude base MP recovery and active buffs. Equipment Potential rates are quoted per 5 seconds and prorated to each tick. Attack Speed is the time between basic attacks (including equipment, training and active speed buffs). Lower seconds = faster attacks. Class base: '+g.hero.rate.toFixed(2)+' seconds.</p>'+
    '<details><summary>How stats scale</summary><p>Level growth and Ability Points apply first, then equipment, scrolls and stars. Matching Potential percentages add together before multiplication. Class training and secondary bonuses apply up to their caps.</p><p>Attack is a plain count (10 + 1 per level + 1 per Attack AP + 1 per attack charm + flat gear Attack; the weapon base is not part of it). Base Damage = (4 × Attack) × Weapon / 100 + 50, and skill damage per line = Base Damage × Skill %; a critical line multiplies that line by your Critical Damage. Attack % Potential multiplies total weapon Attack only (weapon base + scrolls + stars). Scroll and star gains on every stat round up, minimum +1.</p>'+
    attackLine(s)+
    '<p>Boss damage multiplier: '+compact(v.bossFactor,2)+'×. Critical rate caps at 100%, total critical damage at 300%, attack speed bonuses at +300% (minimum cast interval 0.18 seconds) and cooldown reduction at 50%. Defense and evasion have diminishing returns.</p>'+
    '<p>Legacy charms retained · '+compact(s.power)+' attack charms (+'+compact(s.power)+' Attack) and +'+compact(20*s.vitality)+' HP from vitality charms.</p></details>'+
    '<div class="menu"><button data-do="resetAP">Refund all AP</button><button data-do="skills">Skills</button><button data-do="resume">Resume</button></div>'
}
function spendAll(kind,i,label,points){
  return '<button class="step maximum" data-do="'+kind+':'+i+':'+points+'" title="Invest up to '+points+' '+(kind==='stat'?'AP':'SP')+'" aria-label="Max '+label+'" '+(points?'':'disabled')+'>Max</button>'
}
// The displayed multipliers are the actual pre-crit per-line coefficients,
// including invested SP. Unequal hit weights are shown as a range.
const percent=n=>compact(n,1)+'%'
function lineDamage(h){
  if(!h.power)return '—'
  const amounts=h.weights.map(w=>h.power*w/h.weightSum)
  const min=Math.min(...amounts),max=Math.max(...amounts)
  return Math.abs(max-min)<1e-8?percent(min):percent(min)+'–'+percent(max)
}
function skillMetrics(damage,lines,targets,delay,projectile=false,total=null){
  const entries=[[projectile?'Base damage reference':'Damage per line',damage]]
  // v41.00 display standard: per-line % · lines · total per hit.
  if(total!=null&&lines>1)entries.push(['Total per hit',total])
  entries.push([projectile?'Projectiles':'Number of lines',lines],[projectile?'Penetration / area':'Mob Count',targets===null?'All in reach':targets],['Base Delay (ms)',Math.round(delay*1000)])
  return '<dl class="skillMetrics">'+entries.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'
}
function cooldownInfo(seconds){return seconds?'<small class="skillCooldown">Cooldown: <b>'+compact(seconds,2)+'s</b></small>':''}
function skillDetails(h,s){
  if(h.combo)return '<div class="comboMetrics">'+h.comboSteps.map(a=>{const lines=a.projectileCount??a.lines,range=a.minPercent!==undefined&&Math.abs(a.maxPercent-a.minPercent)>1e-8,total=range?percent(a.minPercent*lines)+'–'+percent(a.maxPercent*lines):a.percent!=null?percent(a.percent*lines):null;return '<div class="comboStep"><b>Combo '+a.step+'</b>'+skillMetrics(range?percent(a.minPercent)+'–'+percent(a.maxPercent):percent(a.percent),lines,a.penetration??a.targets,a.baseDelay,a.projectileCount!==undefined,total)+(a.blastRadius?'<small>Blast radius: '+Math.round(a.blastRadius)+' px</small>':'')+(Number.isFinite(a.range)?'<small>Range: '+Math.round(a.range)+' px</small>':'')+(Number.isFinite(a.recovery)?'<small> · Recovery: '+compact(a.recovery,2)+'s</small>':'')+'</div>'}).join('')+'</div>'
  const buff=!!h.move?.stat
  // v50.46 (xxRome, via Skills Edit chat): Ah Pen's V is a hold-stream of
  // single projectiles — 1 projectile = 1 hit — so its window shows the
  // per-shot % and the live shots/sec instead of a lines count and a
  // per-hit total. The interval mirrors the controller's startChannel
  // formula (STREAM factors from the numbers file, recovery ratio, A's
  // x1.25 speed). Scoped to Ah Pen V only; every other skill keeps the
  // standard block.
  if(s?.id===0&&h.slot===1){
    const ns=nativeSpell(s,1),interval=AHPEN_V_STREAM.base*AHPEN_V_STREAM.spanFactor/AHPEN_V_STREAM.rateDivisor*AHPEN_V_STREAM.tweakFactor*(ns.recovery/ns.baseInterval)/(s.boosts[0]>0?AHPEN_V_STREAM.helpDivisor:1)
    const entries=[['Damage per shot',percent(h.percent)],['Shots per second',compact(1/interval,2)],['Number of lines',1],['Mob Count',h.targets],['Base Delay (ms)',Math.round(h.baseInterval*1000)]]
    return '<dl class="skillMetrics">'+entries.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+cooldownInfo(h.cooldown)
  }
  return skillMetrics(lineDamage(h),buff?0:h.lines,h.targets,h.baseInterval,false,h.power!=null?percent(h.power):null)+(h.slot===6?'':cooldownInfo(h.cooldown))
}
export function skillsPanel(g,map){
  const {s}=g,points=sp(s),m=mobility(s)
  m.name=skillTitle(m.name,s.level,m.ready)
  const row=i=>{
    if(i===7)return '<div class="motionNote"><button class="tile previewSkill" aria-label="Preview '+m.name+'" data-do="preview:7:'+Math.max(10,s.level)+'">'+skillArt(s.id,7)+'</button><div class="skillContent"><div class="skilltitle"><kbd>'+display(map.mobility)+'</kbd> <b class="kind">Movement</b> '+m.name+'</div><small class="skillDescription">'+m.note+'</small>'+(!m.ready?'<small>Unlocks at Lv. 10</small>':'')+'<details><summary>Movement details</summary>'+(m.comboSteps?'<div class="comboMetrics">'+m.comboSteps.map((factor,i)=>'<div class="comboStep"><b>Combo '+(i+1)+'</b>'+skillMetrics(percent(spell({...s,level:Math.max(10,s.level)},6).power*factor),1,m.targets,0)+'</div>').join('')+'</div>':skillMetrics(m.damage?percent(m.damage):'—',m.damage?1:0,m.targets,m.baseInterval))+cooldownInfo(m.cooldown)+'<small>'+m.cost+' MP</small></details></div></div>'
    const active=i!==6,locked=s.level<unlock(i)
    const hs=locked?{...s,level:unlock(i),boosts:[0,0]}:s
    const h=spell(hs,i)
    h.name=skillTitle(h.name,s.level,!locked)
    const tile='<button class="tile previewSkill" aria-label="Preview '+h.name+'" data-do="preview:'+i+':'+Math.max(s.level,unlock(i))+'">'+skillArt(s.id,i)+'</button>'
    const heading='<div class="skilltitle"><kbd>'+display(map[active?'skill'+i:'attack'])+'</kbd> <b class="kind">'+h.type+'</b> '+h.name+'</div>'
    const description=s.id===2&&h.combo&&i===6?'Chain banana stabs, downward and rising slashes, and an overhead cleave as combos unlock. Resets 1.2s after recovery.':h.note
    const body=heading+(locked?'<small>Unlocks at Lv. '+unlock(i)+' · Unlock-level stats</small>':'')+
      '<details><summary>Skill details'+(active?' · '+h.mp+' MP':'')+'</summary><small class="skillDescription">'+description+'</small>'+skillDetails(h,hs)+'</details>'
    if(locked)return '<div class="locked">'+tile+'<div class="skillContent">'+body+'</div></div>'
    const available=skillSpendable(s,i)
    const btn=d=>adjust('skill',i,d,(d>0?'Raise ':'Lower ')+h.name+' by up to '+Math.abs(d)+' SP',d>0?!available:!h.points)
    return '<div class="skillline">'+tile+'<div class="skillContent">'+body+'<small>Skill Lv. '+(h.skillLv??(h.points+1))+' / '+(h.cap+1)+(h.points===h.cap?' · MAX':'')+'</small></div>'+
      '<div class="steps">'+btn(-5)+btn(-1)+btn(1)+btn(5)+spendAll('skill',i,h.name,available)+'</div></div>'
  }
  return '<div class="summary"><span>'+g.hero.name+' · '+title(s)+'<small>'+compact(Math.floor(s.mp))+' / '+compact(g.maxMP)+' MP</small></span><b>'+compact(points)+' SP left</b></div>'+
    '<p class="fine">All nine PenPens share SP by skill slot. Earn '+SP_PER_LEVEL+' Skill Points per level. Tap an icon to preview.</p>'+
    '<div class="skillbook">'+[6,0,2,1,3,4,5,7].map(row).join('')+'</div>'+
    '<details><summary>Skill levels, class bonuses and damage</summary><p class="fine"> Skills evolve automatically; Skill Lv is 1 on unlock and rises +1 per SP spent in it — damage scales with Skill Lv (Base % + (Skill Lv − 1) x Rate %), and SP also lengthens buffs. Each trainable skill accepts up to your character level in SP, on top of its free starting level. Max spends the available SP up to that limit. Use +1 or +5 to invest and −1 or −5 to refund. Each button adjusts up to the amount shown.</p>'+
    (s.id===4?'<p class="notice">Dream Mage · Separate Z, X and V combos reset 1.2s after recovery. Rested absorbs mitigated damage; Drowsiness stacks expire after 5s, with 3s resistance after sleep.</p>':'')+
    (s.id===5?'<p class="notice">Flow '+g.kit.flow+'/10. At 6 stacks gain 5 points of attack speed. At 9 gain 10 points and 10% damage. The third Flowers Wow and Flowers ByeBye spend up to three Seals for 6% each.</p>':s.id===6?'<p class="notice">Momentum '+g.kit.momentum+'/5. At five stacks empower Judgment’s third stage by 20% or Undertow and Sovereignty by 15%.</p>':s.id===7?'<p class="notice">Final Z, X and B apply Sugarcoat for 6s. V and D consume it for 10% extra damage. Hehe Cut Leg raises these to 9s and 18%. Sugar Good grants 15% more damage.</p>':'')+
    '</details>'+pathPanel(s,s.id)+
    '<details><summary>Reading skill details</summary><p class="previewHint">Tap a skill icon to preview its upgrades. Damage per line = Base Damage × Skill %, including SP but before critical hits, buffs and target modifiers. Total per hit is the per-line % × the number of lines. A range indicates unequal hits. Base Delay is the time between casts before attack-speed bonuses (movement duration for mobility). Cooldown includes equipment reduction where applicable. ByeBye Void uses fixed stage delays; Voidstep uses a fixed 0.3s cooldown (the Kujipen identity exception to the 0.8s mobility standard).</p></details>'+
    '<div class="menu"><button data-do="resetSP">Refund all shared SP</button><button data-do="classes">Family</button><button data-do="resume">Resume</button></div>'
}
export function pathPanel(s,id){
  const c=classes[id],t=tier(s.level)
  return '<details class="pathPanel"><summary>'+c.role+' · Class path</summary>'+
    '<p>Skill tiers advance at Lv. 10, 20, 50, 80, 100 and 150. Basic attack starts at Lv. 1. X and C unlock at Lv. 10, V, B and A at Lv. 20, S at Lv. 30 and D at Lv. 60.</p>'+
    tiers.map((l,i)=>'<div class="'+(t===i?'reached':'')+'">'+(i<=t?'✓ ':'')+'Lv. '+l+' · '+c.names[i]+'<small>'+(id===1&&i===1?'First MT, mobility and +4% attack speed':milestones[i])+'</small></div>').join('')+'</details>'
}
export function inventory(g,map,market=false){
  if(!market)return inventoryPanel(g,map,gearState())
  const vendor=market&&g.vendor
  // v43.11: the DFS PenPen ('dfs') shops the WHOLE catalogue — food
  // and drinks together — at duty-free prices (Adventure.price).
  // v45.00: the international airports' themed PenPens shop their
  // OWN local menus — catalogue items tagged with the shop's vendor
  // key (`shop` in supplies.js); tagged items list only at their
  // own shop, and the DFS list stays the standard catalogue.
  const shopping=vendor==='hp'||vendor==='mp'||vendor==='dfs'||catalogue.some(a=>a.shop===vendor)
  const s=g.s
  const key=i=>display(map['potion'+i])
  const buy=(id,name,locked=false)=>'<button class="buy" data-do="buy:'+id+'" '+(locked||s.tuna<g.price(id)?'disabled':'')+' aria-label="Buy '+name+'">'+'<img class="tunaIcon" src="'+artPath.equipment('tuna')+'" alt="Tuna">'+g.price(id)+'</button>'
  const header='<div class="summary"><b>'+compact(s.hp)+' / '+compact(g.maxHP)+' HP</b><b>'+compact(Math.floor(s.mp))+' / '+compact(g.maxMP)+' MP</b></div>'+
    (shopping?'':'<div class="shopTabs"><button data-do="gear">Equipment · '+display(map.gear)+'</button></div>')
  const list=shopping?catalogue.filter(a=>vendor==='dfs'?!a.shop:(a.shop?a.shop===vendor:a.resource===vendor)):[...new Set([...s.slots,...Object.keys(s.stock).filter(id=>s.stock[id])])].map(id=>items[id])
  const rows=list.map(({id,name,pic,level,resource})=>{
    const isFood=resource==='hp',count=s.stock[id],full=s[resource]>=(isFood?g.maxHP:g.maxMP)
    const locked=shopping&&s.level<level
    const buttons=(isFood?[0,2]:[1,3]).map(i=>'<button data-do="put:'+id+':'+i+'" aria-label="Assign '+name+' to '+key(i)+'" aria-pressed="'+(id===s.slots[i])+'">'+key(i)+'</button>').join('')
    return '<div class="row supplyRow"><img src="'+artPath.consumable(pic)+'" alt=""><div><h3>'+name+' × '+compact(count)+'</h3>'+
      '<small>+'+recoveryLabel(items[id])+(locked?' · Buy at Lv. '+level:'')+'</small>'+
      (count||s.slots.includes(id)?'<span class="bindItems">'+buttons+'</span>':'')+
      '</div>'+(count?'<button data-do="use:'+id+'" class="cast" '+(full?'disabled':'')+' aria-label="Use '+name+'">Use</button>':'')+(shopping?buy(id,name,locked):'')+'</div>'
  }).join('')
  const tip=shopping?(vendor==='dfs'?'Duty-free prices — 25% off the standard catalogue at airport DFS shops.':vendor==='hp'?'Food restores HP.':vendor==='mp'?'Drinks restore MP.':'Local airport specialities — each PenPen sells only its own menu.')+' Tap a price, choose a quantity, then confirm to buy.':'Use supplies or tap a key under an item to assign it. Restock at interchange stalls.'
  return header+'<p class="fine">'+tip+'</p>'+rows+
    '<div class="menu"><button data-do="resume" class="primary">Resume</button></div>'
}
