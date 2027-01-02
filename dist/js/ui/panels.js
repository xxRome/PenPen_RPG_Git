import {ATTACK_STAT,BASE_DAMAGE,AP_PER_LEVEL,SP_PER_LEVEL} from '../progression/damage-numbers.js'
import {skillTitle,tierOf} from '../progression/tiers.js'
import {artPath} from '../core/asset-paths.js'
import {compact} from '../core/numbers.js'
import {allocatedAP} from '../progression/progression.js'
import {classes,title,tiers,milestones,mobility,tier} from '../progression/classes.js'
import {labels,secondary} from '../progression/gear.js'
import {REGEN_INTERVAL,baseManaRate} from '../progression/regeneration.js'
import {catalogue,items,recoveryLabel,supplySellPrice,sellAllQuote} from '../progression/supplies.js'
import {ap,sp,spell,nativeSpell,unlock,attributes,skillSpendable,attackBreakdown} from '../progression/progression.js'
import {souvenirCounts,stampBonuses,airportSouvenirCount,airportSouvenirAttack} from '../progression/dungeons.js'
import {AIRPORT_SOUVENIRS} from '../progression/dungeon-numbers.js'
import {hubs,countries,dungeons} from '../world/international.js'
import {SIGNATURE_ATTACK,AIRPORT_SOUVENIR_ATTACK} from '../progression/dungeon-numbers.js'
import './accordion.js'
import {skillArt} from './icons.js'
import {display} from './controls.js'
import {inventoryPanel,gearState} from './gear-panel.js'
import {SKILLS as AHPEN_NUMBERS} from '../skill-numbers/ahpen.js'
// v52.02: the Ah Pen V stream factors live in the numbers file (V module
// STREAM), shared with the controller — no second copy of the formula's
// constants here.
const AHPEN_V_STREAM=AHPEN_NUMBERS['1'].STREAM
import {SKILLS as PINKYPEN_NUMBERS} from '../skill-numbers/pinkypen.js'
import {SKILLS as AHNINE_NUMBERS} from '../classes/ah-nine/skill-numbers.js'
// v55.01: Ah Nine's Z is a combo the spell surface doesn't model (no
// comboSteps for id 9) — its panel branch below reads the steps, the
// finisher factor and the per-step target caps live from her numbers
// module, the same source the controller reads.
const AHNINE_Z=AHNINE_NUMBERS['6']
// v52.11: Pinkypen X's crush-tick count/fraction live in the numbers file
// (X module), shared with pinkypen-config — read live, no second copy.
const PINKY_X=PINKYPEN_NUMBERS['0']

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
  return '<p>Attack '+compact(b.total)+' = '+ATTACK_STAT.base+' base + Level +'+ATTACK_STAT.perLevel+' × '+compact(s.level-1)+' ('+compact(b.level)+') + Attack AP +'+ATTACK_STAT.perAP+' × '+compact(allocatedAP(s)[3])+' ('+compact(b.ap)+') + Attack charms +'+ATTACK_STAT.perCharm+' × '+compact(s.power)+' ('+compact(b.charms)+')'+(b.signature?' + Souvenirs '+compact(b.signature):'')+(b.stamps?' + Passport stamps '+compact(b.stamps):'')+' + flat gear Attack '+compact(b.flat)+'.</p>'+
    '<p>Base Damage '+compact(b.baseDamage,1)+' = ('+BASE_DAMAGE.attackFactor+' × Attack '+compact(b.total)+') × Weapon '+compact(b.weapon,1)+' / 100 + '+compact(b.baseDamageFlat)+', where Weapon = '+compact(b.weaponFlat)+' × (1 + '+compact(b.weaponPct)+'% Attack Potential) = '+compact(b.weapon,1)+'.</p>'
}
export function statRows(g,indices=attributes.keys()){
  const {s,stats:v}=g,points=ap(s)
  const values=[v.hp,v.mp,v.defense,v.attack,v.evasion]
  const notes=['Health','Energy · +'+compact(REGEN_INTERVAL*baseManaRate(v.mp),1)+'/3s',pct(v.reduction)+' less damage',
    'Increases Base Damage',pct(v.dodge+(g.kit?.evade||0))+' dodge chance']
  return Array.from(indices,i=>{
    const a=attributes[i]
    const n=allocatedAP(s)[i]
    const btn=d=>adjust('stat',i,d,(d>0?'Raise ':'Lower ')+a+' by up to '+Math.abs(d)+' AP',d>0?!points:!n)
    return '<div class="statline"><div><b>'+a+'</b><small>'+notes[i]+'</small></div><strong>'+compact(values[i])+'</strong>'+
      '<div class="steps">'+btn(-5)+btn(-1)+'<span>'+compact(n)+' AP</span>'+btn(1)+btn(5)+spendAll('stat',i,a,points)+'</div></div>'
  }).join('')
}
// v56.25 (xxRome, Passport rework spec section E): the Ability
// window's two collection dropdowns, stacked vertically directly
// after the combat stats. Together with "How Ability Points work"
// and "How stats scale" they form ONE accordion group
// (data-acc="ability", enforced by the shared handler in
// ui/accordion.js): expanding any one collapses the others.
const fmtStat=v=>Number.isInteger(v)?String(v):v.toFixed(2).replace(/0$/,'')
function souvenirStatsDetails(s){
  const c=souvenirCounts(s)
  // v56.27: the airport souvenirs are listed as their own line —
  // their Attack joins the same Souvenir total (and the Attack
  // breakdown above), but the dungeon count stays dungeon-only.
  return '<details data-acc="ability"><summary>Souvenir Stats</summary>'+
    '<p>Normal ×'+c.normal+' · Hard ×'+c.hard+' · Chaos ×'+c.chaos+' (of '+dungeons.length+' each)</p>'+ // v57.04: 60 dungeons with Taiwan
    '<p>Attack +'+c.attack+' (Normal +'+SIGNATURE_ATTACK.normal+' ea · Hard +'+SIGNATURE_ATTACK.hard+' ea · Chaos +'+SIGNATURE_ATTACK.chaos+' ea)</p>'+
    '<p>Airport Souvenirs '+airportSouvenirCount(s)+'/'+AIRPORT_SOUVENIRS.length+' · +'+airportSouvenirAttack(s)+' Attack (+'+AIRPORT_SOUVENIR_ATTACK+' ea · Penang / Incheon / Haneda / Taipei / Shanghai airports)</p></details>' // v57.04: 4 airport souvenirs with TPE // v58.00: 5 with PVG
}
function passportStatsDetails(s){
  const b=stampBonuses(s)
  const lines=[['attack','Attack',''],['crit','Crit','%'],['critDamage','Crit Dmg','%'],['speed','Attack Speed','%'],['cdr','CDR','%'],['hpRegen','HP Regen','%'],['mpRegen','MP Regen','%']]
    .filter(([k])=>b[k]>0).map(([k,label,u])=>'<p>'+label+' +'+(u?fmtStat(b[k]):b[k])+u+'</p>').join('')
  return '<details data-acc="ability"><summary>Passport Stats</summary>'+
    // v57.04: hub/country totals are data-driven (20 hubs / 4 countries with Taiwan; 25 / 5 with China since v58.00).
    '<p>Hub stamps '+b.hubs+'/'+hubs.length+' · Country stamps '+b.countries+'/'+countries.length+'</p>'+
    (lines||'<p>No stamp bonuses yet — master a hub (clear its 3 dungeons on Normal) to earn stamp stats.</p>')+'</details>'
}
export function statsPanel(g){
  const {s,stats:v}=g,points=ap(s)
  const body=statRows(g)
  return '<div class="summary"><span>'+g.hero.name+' · Lv. '+compact(s.level)+'<small>'+'Base Damage '+compact(g.baseDamage)+'</small></span><b>'+compact(points)+' AP left</b></div>'+
    '<p class="fine">All nine PenPens share one allocation. Earn '+AP_PER_LEVEL+' AP per level. Use −5 or −1 to refund up to that many AP. Max spends all remaining AP.</p>'+
    body+'<details data-acc="ability"><summary>How Ability Points work</summary><p>The blue value is your total stat. The AP count shows your investment. HP and MP keep their percentages when you adjust them. Attack AP increases Base Damage for every PenPen.</p></details>'+
    (s.id===7?'<p class="notice">Confectionery Sovereign · Retains 20% mitigation after defense. Sugarcoat enhances finishers.</p>':'')+
    (s.id===4?'<p class="notice">Dream Mage · 50% of excess healing becomes Rested (max 12% HP, 8s). Three Drowsiness stacks cause sleep; bosses sleep for half as long.</p>':'')+
    '<h3 class="minorTitle">Combat stats</h3><div class="secondary">'+secondary.map(k=>
      k==='speed'?'<span class="attackSpeedStat">Attack Speed: <b>'+(s.id===5?g.kit.basicRecovery:spell(s,6).recovery).toFixed(2)+' Seconds</b></span>':
      '<span>'+labels[k]+' <b>'+(k==='crit'?g.attackStats.crit:k.endsWith('Regen')?compact(v[k]*REGEN_INTERVAL/5,2):compact(v[k]))+(k.endsWith('Regen')?' / 3s':'%')+'</b></span>').join('')+'</div>'+
    (s.id===7?'<p class="fine">Cake Pew combo recovery: '+spell(s,6).comboSteps.map(a=>a.recovery.toFixed(2)+'s').join(' / ')+'.</p>':'')+
    (s.id===2?'<p class="fine">Swing Swing uses the displayed attack-speed reference with step-specific motion and fixed gaps: '+spell(s,6).comboSteps.map(a=>a.recovery.toFixed(2)+'s').join(' / ')+'.</p>':'')+
    '<p class="fine">Critical rate and damage show totals. HP and MP regenerate together every 3 seconds. These extra regeneration amounts exclude base MP recovery and active buffs. Equipment Potential rates are quoted per 5 seconds and prorated to each tick. Attack Speed is the time between basic attacks (including equipment, training and active speed buffs). Lower seconds = faster attacks. Class base: '+g.hero.rate.toFixed(2)+' seconds.</p>'+
    souvenirStatsDetails(s)+
    passportStatsDetails(s)+
    '<details data-acc="ability"><summary>How stats scale</summary><p>Level growth and Ability Points apply first, then equipment, scrolls and stars. Matching Potential percentages add together before multiplication. Class training and secondary bonuses apply up to their caps.</p><p>Attack is a plain count (10 + 1 per level + 1 per Attack AP + 1 per attack charm + flat gear Attack; the weapon base is not part of it). Base Damage = (4 × Attack) × Weapon / 100 + 50, and skill damage per line = Base Damage × Skill %; a critical line multiplies that line by your Critical Damage. Attack % Potential multiplies total weapon Attack only (weapon base + scrolls + stars). Scroll and star gains on every stat round up, minimum +1.</p>'+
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
function metricsDL(entries){
  return '<dl class="skillMetrics">'+entries.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'
}
function cooldownInfo(seconds){return seconds?'<small class="skillCooldown">Cooldown: <b>'+compact(seconds,2)+'s</b></small>':''}
// v52.11 (xxRome, via Skills Edit chat): the window reads every field live
// from the resolved spell surface — damage per line x lines = TOTAL per
// cast, the TRUE wind-up as Base Delay (the cast clock gets its own Cast
// time row; the old block showed the cast clock AS "Base Delay"), the true
// hitbox/targeting range, and a growth line pairing the current Skill Lv
// figure with the next level's (the SP rate is a fractional 0.5% of base
// since v52.07). Scoped delivery corrections are marked where the surface
// step data is not what the controller actually pays.
function growthLine(h,s,figNow,figOf){
  if(!(h.points<h.cap))return ''
  const nx=spell({...s,sharedBuild:{...s.sharedBuild,learned:{...s.sharedBuild.learned,[h.slot]:h.points+1}}},h.slot)
  return '<small class="skillGrowth">Growth: Lv. '+h.skillLv+' '+figNow+' → Lv. '+(h.skillLv+1)+' '+figOf(nx)+'</small>'
}
function stepPercent(h,s,a){
  // Pinkypen X stage 1 is the grab: pinkypen-skills.js pays h.percent x.55
  // on grab contact, while the surface step carries x.55 of the total
  // budget instead — corrected here for display only.
  return s?.id===8&&h.slot===0&&a.step===1?h.percent*.55:a.percent
}
function chainTotalText(h,s){
  let lo=0,hi=0,ranged=false
  for(const a of h.comboSteps){
    const lines=a.projectileCount??a.lines
    if(a.minPercent!==undefined&&Math.abs(a.maxPercent-a.minPercent)>1e-8){ranged=true;lo+=a.minPercent*lines;hi+=a.maxPercent*lines}
    else{const p=stepPercent(h,s,a);lo+=p*lines;hi+=p*lines}
  }
  // Pinkypen X: the held target also takes X_TICK_CAP crush ticks at the
  // landing step's per-line % x X_TICK_FRAC (numbers file, X module).
  if(s?.id===8&&h.slot===0){const t=h.comboSteps[1].percent*PINKY_X.X_TICK_FRAC*PINKY_X.X_TICK_CAP;lo+=t;hi+=t}
  return ranged?percent(lo)+'–'+percent(hi):percent(lo)
}
function comboStepHtml(h,s,a,instant){
  const proj=a.projectileCount!==undefined,lines=proj?a.projectileCount:a.lines
  const ranged=a.minPercent!==undefined&&Math.abs(a.maxPercent-a.minPercent)>1e-8
  const perc=stepPercent(h,s,a)
  // Pinkypen's X/V steps carry step-base placeholders (targets 99, the raw
  // spell range); the headline spell carries the real target cap and
  // geometry (grab range / cycle radius), so the steps read those instead.
  const scoped=s?.id===8&&(h.slot===0||h.slot===1)
  const targets=scoped?h.targets:(a.penetration??a.targets),range=scoped?h.range:a.range
  const entries=[[proj?'Base damage reference':'Damage per line',ranged?percent(a.minPercent)+'–'+percent(a.maxPercent):percent(perc)],
    ['Total per stage',ranged?percent(a.minPercent*lines)+'–'+percent(a.maxPercent*lines):percent(perc*lines)],
    [proj?'Projectiles':'Number of lines',lines],
    [proj?'Penetration / area':'Mob Count',targets===null?'All in reach':targets]]
  if(Number.isFinite(range))entries.push(['Range',Math.round(range)+' px'])
  if(!instant&&a.baseDelay)entries.push(['Cast time',compact(a.baseDelay,2)+'s'])
  entries.push(['Base Delay (ms)',Math.round((a.delay??0)*1000)])
  return '<div class="comboStep"><b>Combo '+a.step+'</b>'+metricsDL(entries)+(a.blastRadius?'<small>Blast radius: '+Math.round(a.blastRadius)+' px</small>':'')+'</div>'
}
function skillDetails(h,s){
  if(h.combo){
    // Steps with no step clock of their own (Pinkypen's phases) share the
    // cast's clock, shown once above the steps instead of 0.00s per step.
    const instant=h.comboSteps.every(a=>!a.baseDelay)
    let out='<div class="comboMetrics">'
    if(instant)out+='<small class="castLine">Cast time: '+compact(h.baseInterval,2)+'s · Base Delay: '+Math.round(h.delay*1000)+'ms</small>'
    out+=h.comboSteps.map(a=>comboStepHtml(h,s,a,instant)).join('')+'</div>'
    if(s?.id===8&&h.slot===0){
      const tickPct=h.comboSteps[1].percent*PINKY_X.X_TICK_FRAC
      out+='<small class="crushTicks">Psychic Crush: '+PINKY_X.X_TICK_CAP+' ticks × '+percent(tickPct)+' = '+percent(tickPct*PINKY_X.X_TICK_CAP)+'</small>'
    }
    out+='<small class="chainTotal">Full-chain total: '+chainTotalText(h,s)+'</small>'
    out+=growthLine(h,s,chainTotalText(h,s),nx=>chainTotalText(nx,s))
    return out+(h.slot===6?'':cooldownInfo(h.cooldown))
  }
  const buff=!!h.move?.stat
  // v50.46 (xxRome, via Skills Edit chat): Ah Pen's V is a hold-stream of
  // single projectiles — 1 projectile = 1 hit — so its window shows the
  // per-shot % and the live shots/sec instead of a lines count and a
  // per-hit total. The interval mirrors the controller's startChannel
  // formula (STREAM factors from the numbers file, recovery ratio, A's
  // x1.25 speed). Scoped to Ah Pen V only; every other skill keeps the
  // standard block. v52.11: the Range row is the controller's TRUE cone
  // ladder (620..780 by tier, startChannel) — the surface range belongs
  // to the generic spell profile, not the stream — and Base Delay is the
  // real wind-up (the old block showed the cast clock there).
  // v58.08: the channel ladder is gone — ONE range (the numbers file's
  // x0.75 trapezoid length ladder, 570..690) drives eligibility, aim and
  // shot travel, and it IS the native spell's range, so the row reads
  // ns.range directly.
  if(s?.id===0&&h.slot===1){
    const ns=nativeSpell(s,1),interval=AHPEN_V_STREAM.base*AHPEN_V_STREAM.spanFactor/AHPEN_V_STREAM.rateDivisor*AHPEN_V_STREAM.tweakFactor*(ns.recovery/ns.baseInterval)/(s.boosts[0]>0?AHPEN_V_STREAM.helpDivisor:1)
    const cone=Math.round(ns.range)
    return metricsDL([['Damage per shot',percent(h.percent)],['Shots per second',compact(1/interval,2)],['Number of lines',1],['Mob Count',h.targets],['Range',cone+' px'],['Cast time',compact(h.baseInterval,2)+'s'],['Base Delay (ms)',Math.round(h.delay*1000)]])+growthLine(h,s,percent(h.percent),nx=>percent(nx.percent))+cooldownInfo(h.cooldown)
  }
  if(buff){
    // v58.09 (xxRome, via Edit game mechanics chat): Ah Pen's A is the
    // one buff whose summons deal real damage off its own module — the
    // window shows the module's per-line % (the summons' throw figure)
    // and line count instead of the placeholder, with the growth line
    // pairing the damage figure like a damaging skill's.
    if(s?.id===0&&h.slot===3){
      return metricsDL([['Damage per line',percent(h.percent)],['Total per throw',percent(h.power)],['Number of lines',h.lines],['Mob Count',h.targets],['Duration',compact(h.duration,1)+'s'],['Cast time',compact(h.baseInterval,2)+'s'],['Base Delay (ms)',Math.round(h.delay*1000)]])+growthLine(h,s,percent(h.percent),nx=>percent(nx.percent))+cooldownInfo(h.cooldown)
    }
    // A buff's own cast deals no direct damage: the old block printed the
    // native spell % as "Damage per line" beside 0 lines. v52.11 shows
    // the buff's real figure — its duration (the effect/value live in the
    // description) — and no Range row: the surface range is a targeting
    // placeholder for a self-cast, not a hitbox.
    return metricsDL([['Damage per line','—'],['Number of lines',0],['Mob Count',h.targets],['Duration',compact(h.duration,1)+'s'],['Cast time',compact(h.baseInterval,2)+'s'],['Base Delay (ms)',Math.round(h.delay*1000)]])+growthLine(h,s,compact(h.duration,1)+'s',nx=>compact(nx.duration,1)+'s')+cooldownInfo(h.cooldown)
  }
  if(s?.id===8&&h.slot===5){
    // Pinkypen D delivery (pinkypen-skills.js ultiImpact/shatterFinale):
    // each street prop pays 3 lines at x2.0 of the per-line % on first
    // contact, once per mob; the finale HDB block pays one x4.0 hit. The
    // surface power/lines are the raw solver budget, not a delivered
    // line. The x2.0/x4.0 are controller literals mirrored here for
    // display — flagged in the v52.11 report.
    return metricsDL([['Damage per line',percent(h.percent*2)],['Total per cast',percent(h.percent*6)],['Number of lines',3],['Mob Count',h.targets],['Range',Math.round(h.range)+' px'],['Cast time',compact(h.baseInterval,2)+'s'],['Base Delay (ms)',Math.round(h.delay*1000)]])+'<small class="skillFinale">Finale (HDB block): '+percent(h.percent*4)+' in one hit</small>'+growthLine(h,s,percent(h.percent*6),nx=>percent(nx.percent*6))+cooldownInfo(h.cooldown)
  }
  if(s?.id===9&&h.slot===6){
    // v55.01: per-step lines + finisher-aware per-line % + ZTARGETS cap,
    // mirroring ah-nine/skills.js castZ exactly: the x1.25 finisher
    // factor belongs to the LAST UNLOCKED step (step 3 below Lv. 50,
    // step 4 from Lv. 50).
    const ti=tierOf(s.level),maxS=s.level>=(AHNINE_Z.step4Level||50)?4:3
    let total=0,mult=0
    const blocks=AHNINE_Z.steps.slice(0,maxS).map((st,i)=>{
      const fin=i===maxS-1,per=h.percent*(fin?(AHNINE_Z.finisherFactor||1.25):1)
      total+=per*st.lines;mult+=st.lines*(fin?(AHNINE_Z.finisherFactor||1.25):1)
      return '<div class="comboStep"><b>Combo '+(i+1)+'</b>'+metricsDL([['Damage per line',percent(per)],['Number of lines',st.lines],['Mob Count',AHNINE_Z.ztargets[st.step][ti]],['Range',Math.round(h.range)+' px']])+'</div>'
    }).join('')
    return '<div class="comboMetrics">'+blocks+'</div><small class="chainTotal">Full-chain total: '+percent(total)+'</small><small>The ×1.25 finisher rides the last unlocked step (step '+maxS+').</small>'+growthLine(h,s,percent(total),nx=>percent(nx.percent*mult))
  }
  let total=percent(h.power)
  // Pinkypen B: the chess gate pays B_LINES strikes of the per-line %
  // (v52.05) — h.power keeps the raw 12-line budget, so the delivered
  // total is per-line x lines, not the budget.
  if(s?.id===8&&h.slot===2)total=percent(h.percent*h.lines)
  const entries=[['Damage per line',lineDamage(h)],['Total per cast',total],['Number of lines',h.lines],['Mob Count',h.targets===null?'All in reach':h.targets]]
  if(Number.isFinite(h.range)&&h.range>0)entries.push(['Range',Math.round(h.range)+' px'])
  entries.push(['Cast time',compact(h.baseInterval,2)+'s'],['Base Delay (ms)',Math.round(h.delay*1000)])
  let out=metricsDL(entries)
  // Penman D: mobs at the cast centre also take the finale bed — its
  // lines land at x.5 of the rain total (penman-skills.js controller
  // literal, mirrored for display). Kept out of Total per cast: it is
  // position-dependent extra, not part of the rain every mob takes.
  if(s?.id===4&&h.slot===5)out+='<small class="skillFinale">Finale bed (at the cast centre): +'+percent(h.power*.5)+' on top of the rain</small>'
  // v52.12 (xxRome, via Skills Edit chat): Pendy X delivers its cast in
  // TWO ticks — the first ceil(lines/2) lines, then the rest — each
  // tick paying at first contact within its half of the pulse
  // (pendy-skills.js). The per-tick totals are summed from the same
  // per-line amounts as the rows above, so the pair always adds back
  // to Total per cast.
  if(s?.id===5&&h.slot===0){
    const amounts=h.weights.map(w=>h.power*w/h.weightSum),split=Math.ceil(h.lines/2)
    const t1=amounts.slice(0,split).reduce((a,b)=>a+b,0),t2=amounts.slice(split).reduce((a,b)=>a+b,0)
    out+='<small class="skillTicks">Delivered in 2 ticks: '+split+' lines '+percent(t1)+' + '+(h.lines-split)+' lines '+percent(t2)+'</small>'
  }
  out+=growthLine(h,s,total,nx=>s?.id===8&&h.slot===2?percent(nx.percent*nx.lines):percent(nx.power))
  return out+(h.slot===6?'':cooldownInfo(h.cooldown))
}
function mobilityDetails(s,m){
  let out=''
  if(m.comboSteps){
    const base=spell({...s,level:Math.max(10,s.level)},6).power
    let total=0
    out='<div class="comboMetrics">'+m.comboSteps.map((factor,i)=>{const v=base*factor;total+=v;return '<div class="comboStep"><b>Combo '+(i+1)+'</b>'+metricsDL([['Damage per line',percent(v)],['Number of lines',1],['Mob Count',m.targets===null?'All in reach':m.targets],['Base Delay (ms)',0]])+'</div>'}).join('')+'</div>'
    out+='<small class="chainTotal">Full-chain total: '+percent(total)+'</small>'
  }else{
    out=metricsDL([['Damage per line',m.damage?percent(m.damage):'—'],['Number of lines',m.damage?1:0],['Mob Count',m.targets===null?'All in reach':m.targets],['Base Delay (ms)',Math.round(m.baseInterval*1000)]])
  }
  // v52.11: the travel distance was never shown — it is the mobility's
  // defining number (Voidstep's chain total above is its damage figure).
  return out+'<small>Distance: '+Math.round(m.distance)+' px</small>'
}
export function skillRows(g,map,slots){
  const {s}=g,m=mobility(s)
  m.name=skillTitle(m.name,s.level,m.ready)
  const row=i=>{
    if(i===7)return '<div class="motionNote"><button class="tile previewSkill" aria-label="Preview '+m.name+'" data-do="preview:7:'+Math.max(10,s.level)+'">'+skillArt(s.id,7)+'</button><div class="skillContent"><div class="skilltitle"><kbd>'+display(map.mobility)+'</kbd> <b class="kind">Movement</b> '+m.name+'</div><small class="skillDescription">'+m.note+'</small>'+(!m.ready?'<small>Unlocks at Lv. 10</small>':'')+'<details><summary>Movement details</summary>'+mobilityDetails(s,m)+cooldownInfo(m.cooldown)+'<small>'+m.cost+' MP</small></details></div></div>'
    const active=i!==6,locked=s.level<unlock(i)
    const hs=locked?{...s,level:unlock(i),boosts:[0,0]}:s
    const h=spell(hs,i)
    h.name=skillTitle(h.name,s.level,!locked)
    // v56.39: the capstone (slot 8) has no rehearsal preview — its tile is
    // inert art, like the mobility note's non-preview framing.
    const tile=i===8?'<span class="tile">'+skillArt(s.id,8)+'</span>':'<button class="tile previewSkill" aria-label="Preview '+h.name+'" data-do="preview:'+i+':'+Math.max(s.level,unlock(i))+'">'+skillArt(s.id,i)+'</button>'
    const heading='<div class="skilltitle"><kbd>'+display(map[i===8?'capstone':active?'skill'+i:'attack'])+'</kbd> <b class="kind">'+h.type+'</b> '+h.name+'</div>'
    const description=s.id===2&&h.combo&&i===6?'Chain banana stabs, downward and rising slashes, and an overhead cleave as combos unlock. Resets 1.2s after recovery.':h.note
    const body=heading+(locked?'<small>Unlocks at Lv. '+unlock(i)+' · Unlock-level stats</small>':'')+
      '<details><summary>Skill details'+(active?' · '+h.mp+' MP':'')+'</summary><small class="skillDescription">'+description+'</small>'+skillDetails(h,hs)+'</details>'
    if(locked)return '<div class="locked">'+tile+'<div class="skillContent">'+body+'</div></div>'
    const available=skillSpendable(s,i)
    const btn=d=>adjust('skill',i,d,(d>0?'Raise ':'Lower ')+h.name+' by up to '+Math.abs(d)+' SP',d>0?!available:!h.points)
    return '<div class="skillline">'+tile+'<div class="skillContent">'+body+'<small>Skill Lv. '+(h.skillLv??(h.points+1))+' / '+(h.cap+1)+(h.points===h.cap?' · MAX':'')+'</small></div>'+
      '<div class="steps">'+btn(-5)+btn(-1)+btn(1)+btn(5)+spendAll('skill',i,h.name,available)+'</div></div>'
  }
  return slots.map(row).join('')
}
export function skillsPanel(g,map){
  const {s}=g,points=sp(s)
  return '<div class="summary"><span>'+g.hero.name+' · '+g.hero.role+'<small>'+compact(Math.floor(s.mp))+' / '+compact(g.maxMP)+' MP</small></span><b>'+compact(points)+' SP left</b></div>'+
    '<p class="fine">All nine PenPens share SP by skill slot. Earn '+SP_PER_LEVEL+' Skill Points per level. Tap an icon to preview.</p>'+
    '<div class="skillbook">'+skillRows(g,map,[6,0,2,1,3,4,5,8,7])+'</div>'+
    '<details><summary>Skill levels, class bonuses and damage</summary><p class="fine"> Skills evolve automatically; Skill Lv is 1 on unlock and rises +1 per SP spent in it — damage scales with Skill Lv (Base % + (Skill Lv − 1) x Rate %), and SP also lengthens buffs. Each trainable skill accepts up to your character level in SP, on top of its free starting level. Max spends the available SP up to that limit. Use +1 or +5 to invest and −1 or −5 to refund. Each button adjusts up to the amount shown.</p>'+
    (s.id===4?'<p class="notice">Dream Mage · Separate Z, X and V combos reset 1.2s after recovery. Rested absorbs mitigated damage; Drowsiness stacks expire after 5s, with 3s resistance after sleep.</p>':'')+
    (s.id===5?'<p class="notice">Flow '+g.kit.flow+'/10. At 6 stacks gain 5 points of attack speed. At 9 gain 10 points and 10% damage. The third Flowers Wow and Flowers ByeBye spend up to three Seals for 6% each.</p>':s.id===6?'<p class="notice">Momentum '+g.kit.momentum+'/5. At five stacks empower Judgment’s third stage by 20% or Undertow and Sovereignty by 15%.</p>':s.id===7?'<p class="notice">Final Z, X and B apply Sugarcoat for 6s. V and D consume it for 10% extra damage. Hehe Cut Leg raises these to 9s and 18%. Sugar Good grants 15% more damage.</p>':'')+
    '</details>'+pathPanel(s,s.id)+
    '<details><summary>Reading skill details</summary><p class="previewHint">Tap a skill icon to preview its upgrades. Damage per line = Base Damage × Skill %, including SP but before critical hits, buffs and target modifiers. Total per cast is the per-line % × the number of lines — the full amount one cast delivers; chain skills also show the total of each stage and the full-chain total. A range indicates unequal hits. Cast time is the full cast clock before attack-speed bonuses; Base Delay is the wind-up before the skill lands (movement duration for mobility). Range is the true reach of the skill. Growth pairs the current Skill Lv figure with the next one. Cooldown includes equipment reduction where applicable. ByeBye Void uses fixed stage delays; Voidstep uses a fixed 0.3s cooldown (the Kujipen identity exception to the 0.8s mobility standard).</p></details>'+
    '<div class="menu"><button data-do="resetSP">Refund all shared SP</button><button data-do="classes">Family</button><button data-do="resume">Resume</button></div>'
}
export function pathPanel(s,id){
  const c=classes[id],t=tier(s.level)
  return '<details class="pathPanel"><summary>'+c.role+' · Class path</summary>'+
    '<p>Skill tiers advance at Lv. 10, 20, 50, 80, 100 and 150. Basic attack starts at Lv. 1. X and C unlock at Lv. 10, V, B and A at Lv. 20, S at Lv. 30 and D at Lv. 60.</p>'+
    tiers.map((l,i)=>'<div class="'+(t===i?'reached':'')+'">'+(i<=t?'✓ ':'')+'Lv. '+l+' · '+title({level:l},id)+'<small>'+(id===1&&i===1?'First MT, mobility and +4% attack speed':milestones[i])+'</small></div>').join('')+'</details>'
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
  // v56.27: the intl items also list at their country's hub Local
  // Kitchen (vendor 'kitchen-<cc>', the item's `kitchen` field) at
  // the catalogue price; at their airport `shop` vendor the same
  // items list at the 1.5x markup (game.js price()).
  const atShop=a=>a.shop===vendor||(!!a.kitchen&&vendor==='kitchen-'+a.kitchen)
  const shopping=vendor==='hp'||vendor==='mp'||vendor==='dfs'||catalogue.some(atShop)
  const s=g.s
  const key=i=>display(map['potion'+i])
  const buy=(id,name,locked=false)=>'<button class="buy" data-do="buy:'+id+'" '+(locked||s.tuna<g.price(id)?'disabled':'')+' aria-label="Buy '+name+'">'+'<img class="tunaIcon" src="'+artPath.equipment('tuna')+'" alt="Tuna">'+g.price(id)+'</button>'
  const header='<div class="summary"><b>'+compact(s.hp)+' / '+compact(g.maxHP)+' HP</b><b>'+compact(Math.floor(s.mp))+' / '+compact(g.maxMP)+' MP</b></div>'+
    (shopping?'':'<div class="shopTabs"><button data-do="gear">Equipment · '+display(map.gear)+'</button></div>')
  const list=shopping?catalogue.filter(a=>vendor==='dfs'?!a.shop:(a.shop||a.kitchen?atShop(a):a.resource===vendor)):[...new Set([...s.slots,...Object.keys(s.stock).filter(id=>s.stock[id])])].map(id=>items[id])
  const rows=list.map(({id,name,pic,level,resource})=>{
    const isFood=resource==='hp',count=s.stock[id]
    // v56.29: buff drinks are never "full" — drinking starts or
    // refreshes the buff, so the Use button stays live at full MP.
    const full=!items[id].buff&&s[resource]>=(isFood?g.maxHP:g.maxMP)
    const locked=shopping&&s.level<level
    const buttons=(isFood?[0,2]:[1,3]).map(i=>'<button data-do="put:'+id+':'+i+'" aria-label="Assign '+name+' to '+key(i)+'" aria-pressed="'+(id===s.slots[i])+'">'+key(i)+'</button>').join('')
    return '<div class="row supplyRow"><img src="'+artPath.consumable(pic)+'" alt=""><div><h3>'+name+' × '+compact(count)+'</h3>'+
      '<small>'+(items[id].buff?recoveryLabel(items[id]):'+'+recoveryLabel(items[id]))+(locked?' · Buy at Lv. '+level:'')+'</small>'+
      (count||s.slots.includes(id)?'<span class="bindItems">'+buttons+'</span>':'')+
      '</div>'+(count?'<button data-do="use:'+id+'" class="cast" '+(full?'disabled':'')+' aria-label="Use '+name+'">Use</button>':'')+(count?'<button data-do="sell:'+id+'" class="cast" aria-label="Sell '+name+'">Sell · '+compact(supplySellPrice(items[id]))+' Tuna</button>':'')+(shopping?buy(id,name,locked):'')+'</div>'
  }).join('')
  const tip=shopping?(vendor==='dfs'?'Duty-free prices — 25% off the standard catalogue at airport DFS shops.':vendor==='dutyfree'?'Duty Free — Tiger Beer, Soju, Sake and Moutai. Buff drinks: they go into your bag; drink one from a supply slot for its 5-minute buff.':vendor==='hp'?'Food restores HP.':vendor==='mp'?'Drinks restore MP.':vendor.startsWith('kitchen-')?'Local kitchen — this country\'s 6 staples at kitchen prices. The airport sells the same items at 1.5×.':'Local airport specialities — each PenPen sells only its own menu.')+' Tap a price, choose a quantity, then confirm to buy. Sell buttons sell back at 35% of the catalogue price.':'Use supplies or tap a key under an item to assign it. Sell buttons sell back at 35% of the catalogue price. Restock at interchange stalls.'
  const sq=sellAllQuote(s)
  return header+'<p class="fine">'+tip+'</p>'+rows+
    '<div class="menu"><button data-do="sellAll" '+(sq.units?'':'disabled')+'>Sell all unassigned · '+compact(sq.total)+' Tuna</button><button data-do="resume" class="primary">Resume</button></div>'
}
