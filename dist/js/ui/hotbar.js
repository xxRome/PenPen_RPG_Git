import {skillTitle} from '../progression/tiers.js'
import {artPath} from '../core/asset-paths.js'
import {compact} from '../core/numbers.js'
import {items,recoveryLabel} from '../progression/supplies.js'
import {mobility} from '../progression/classes.js'
import {display,shortcutSlot,aliases} from './controls.js'
import {spell,unlock} from '../progression/progression.js'
import {icon,skillArt} from './icons.js'

// Row-major order by action, independent of the player's keyboard layout.
export const slots=['potion2','potion3','attack','skill0','mobility','skill1','skill2',
  'skill3','skill4','skill5','capstone',...aliases]
// v55.19: low-HP heal-reminder glow (xxRome, HUD layouts chat — spec
// hud-mobile-audit/LOWHP_GLOW.md). While the v55.10 alert state is on,
// the .supply buttons currently labelled Shift and E glow yellow.
// Targets follow the CURRENT key label, never a fixed slot index:
// sync() re-marks from the resolved <kbd> text after every render /
// rebind, so swapping keys moves the glow to whichever supply buttons
// end up labelled Shift / E. The alert state itself is toggled on
// #hud from the same app.js hook as the HP-tube pulse and vignette;
// the mark is a dataset flag (not a class) so update()'s className
// rewrites for restacked supplies can never strip it.
export const LOWHP_GLOW_LABELS=['Shift','E']
export const isLowHpGlowTarget=(isSupply,label)=>!!isSupply&&LOWHP_GLOW_LABELS.includes(label)
// Standard combo readout for every class: current step / max steps for
// the skill at its current level. Current is the step that fires on the
// next press (1 at rest, wrapping after the final step); max always comes
// from the skill's own comboSteps, so it tracks tiers automatically.
const comboMax=(s,slot)=>spell(s,slot).comboSteps?.length||0
const nextStep=(last,max)=>last?last%max+1:1
export function basicComboText(g){
  const s=g.s
  if(s.id===1)return g.kit.counter
  if(s.id===9)return g.kit?g.kit.comboNext(6)+'/'+g.kit.comboSteps(6):''
  const max=comboMax(s,6)
  if(max<2)return ''
  if(s.id===8)return g.kit?g.kit.comboNext(6)+'/'+max:''
  const cur=s.id===0?g.kit.combo+1
    :s.id===2?g.twinFang.next
    :s.id===3?nextStep(g.acoustic.basicStage,max)
    :s.id===4?nextStep(g.dream.comboStage(6),max)
    :s.id===5?g.kit.stage('Z')
    :s.id===6?g.kit.comboStage(6)
    :s.id===7?g.pengy.combo+1:1
  return cur+'/'+max
}
export function slotComboText(g,slot){
  const s=g.s
  if(s.level<unlock(slot))return ''
  if(s.id===9){const m=g.kit?g.kit.comboSteps(slot):0;return m>=2?g.kit.comboNext(slot)+'/'+m:''}
  const max=comboMax(s,slot)
  if(max<2)return ''
  if(s.id===1&&slot===0)return g.kit.xCounter
  if(s.id===8&&slot===0)return g.kit?g.kit.comboNext(0)+'/'+max:''
  if(s.id===8&&slot===1)return g.kit?g.kit.comboNext(1)+'/'+max:''
  if(s.id===2&&slot===1){const c=g.chaosExecution;return nextStep(c.step,max)+'/'+max}
  if(s.id===4)return nextStep(g.dream.comboStage(slot),max)+'/'+max
  if(s.id===5&&slot===1)return g.kit.stage('V')+'/'+max
  if(s.id===6)return g.kit.comboStage(slot)+'/'+max
  return ''
}
export function buildBar(){
  return slots.map(action=>{
    const i=Number(action.at(-1))
    if(action==='mobility')return '<button data-action="mobility" aria-label="Class mobility"><span class="art"></span><em></em><em class="cd"></em><kbd></kbd></button>'
    if(action==='capstone')return '<button data-skill="8"></button>'
    if(aliases.includes(action))return '<button data-quick="'+(aliases.indexOf(action)+2)+'"></button>'
    if(action==='attack')return '<button class="basic" data-action="attack" aria-label="Basic attack"><span class="art"></span><em class="comboCount"></em><kbd></kbd></button>'
    if(action.startsWith('skill'))return '<button data-skill="'+i+'"></button>'
    return '<button class="supply" data-item="'+i+'"><img alt=""><b></b><kbd></kbd></button>'
  }).join('')
}
// Shared by the hotbar and the read-only combat lesson.
export function skillFace(id,slot,key,ready,quick=null){
  return '<span class="art">'+skillArt(id,slot)+'</span>'+
        (ready?'':'<span class="levelLock">'+icon('lock')+'Lv.'+unlock(slot)+'</span>')+
        (quick!=null?'<b class="badge">'+(+quick+1)+'</b>':'')+
        '<kbd>'+key+'</kbd><em></em><em class="cd"></em>'
}
export class Hotbar{
  constructor(hud,game){
    this.attackArt=hud.querySelector('#actions #attack .art')
    this.basic=hud.querySelector('#hotbar .basic .art')
    this.combo=[...hud.querySelectorAll('#hotbar .basic .comboCount,#actions #attack .comboCount')]
    this.mobility=[...hud.querySelectorAll('[data-action=mobility]')]
    this.skills=[...hud.querySelectorAll('[data-skill],button[data-quick]')]
    this.items=[...hud.querySelectorAll('[data-item]')]
    // A secondary touch need not generate a click. Consume once on press.
    for(const b of this.items){
      const use=()=>game().tonic(+b.dataset.item)
      b.onpointerdown=e=>{
        if(e.button!==0)return
        e.preventDefault()
        use()
      }
      b.onclick=e=>{
        if(!e.detail&&!e.pointerType)use()
      }
    }
  }
  sync(g,map,pair){
    this.id=g.s.id;this.level=g.s.level
    this.attackArt.innerHTML=this.basic.innerHTML=skillArt(g.s.id,6)
    this.basic.parentElement.title=skillTitle(spell(g.s,6).name,g.s.level,true)
    for(const b of this.mobility){
      b.querySelector('.art').innerHTML=skillArt(g.s.id,7)
      b.title=skillTitle(mobility(g.s).name,g.s.level,g.s.level>=10)+' ('+display(map.mobility)+')'+(g.s.id===1?' · '+mobility(g.s).note:'')
      b.classList.toggle('sealed',g.s.level<10)
    }
    for(const b of this.items)b.querySelector('kbd').textContent=display(map['potion'+b.dataset.item])
    for(const b of this.skills){
      const quick=b.dataset.quick
      const extra=Number(quick)>=2
      const slot=quick==null?+b.dataset.skill:shortcutSlot(g.s,pair,+quick)
      const key=display(extra?map[aliases[+quick-2]]:slot===8?map.capstone:map['skill'+slot])
      if(extra){
        b.className=''
        b.disabled=slot==='empty'
        delete b.dataset.supply
        delete b.dataset.skill
        if(b.disabled){
          b.className='vacant'
          b.title='Empty · Assign in Controls'
          b.setAttribute('aria-label',key+' · '+b.title)
          b.innerHTML='<kbd>'+key+'</kbd>'
          continue
        }
        const item=items[slot]
        if(item){
          b.dataset.supply=slot
          b.className='supply '+(item.resource==='hp'?'food':'drink')
          b.title=item.name+' ('+key+') · '+recoveryLabel(item)
          b.setAttribute('aria-label',b.title)
          b.innerHTML='<img alt="" src="'+artPath.consumable(item.pic)+'"><b></b><kbd>'+key+'</kbd>'
          continue
        }
      }
      b.dataset.skill=slot
      const h=spell(g.s,slot)
      const label=(extra?'Extra shortcut · ':quick!=null?'Touch skill '+(+quick+1)+' · ':'')+skillTitle(h.name,g.s.level,!!h.rank)
      const hint=h.rank?h.mp+' MP · '+(h.cooldown?h.cooldown+'s':h.move.channel?'hold':'no cooldown'):'Unlocks at level '+unlock(slot)
      b.title=label+' ('+key+') · '+hint+' · '+h.note
      b.setAttribute('aria-label',label+' · '+hint)
      b.classList.toggle('sealed',!h.rank)
      b.classList.toggle('signature',slot===0)
      b.innerHTML=skillFace(g.s.id,slot,key,h.rank,extra?null:quick)
    }
    this.markLowHpGlow()
  }
  // v55.19: (re)mark the low-HP glow targets from the labels sync()
  // just resolved — the two [data-item] supplies in #movement, the
  // two in #hotbar, and any extra-shortcut supply buttons.
  markLowHpGlow(){
    for(const b of [...this.items,...this.skills]){
      const kbd=b.querySelector('kbd')
      if(isLowHpGlowTarget(b.classList.contains('supply'),kbd?kbd.textContent:''))b.dataset.lowhp='1'
      else delete b.dataset.lowhp
    }
  }
  update(g,map,pair){
    const {s}=g
    if(this.id!==s.id||this.level!==s.level)this.sync(g,map,pair)
    const comboText=basicComboText(g)
    for(const counter of this.combo)if(counter.textContent!==comboText)counter.textContent=comboText
    // v37.2: combo/step text stays top-left; the cooldown number is a
    // separate centred element (see em.cd in style.css).
    // v56.16: id 9 (Ah Nine) joins the mobility step counter — her
    // Tier VII Wormhole chain, read from the kit's slot-7 combo
    // accessors (0 steps below Tier VII, so the counter stays blank).
    const motion=s.level<10?'Lv. 10':s.id===2?(g.voidstep.step>0&&g.voidstep.step<g.voidstep.maxSteps?g.voidstep.step+1:1)+'/'+g.voidstep.maxSteps:s.id===5?g.kit.stage('C')+'/3':s.id===9?(g.kit&&g.kit.comboSteps(7)>=2?g.kit.comboNext(7)+'/'+g.kit.comboSteps(7):''):''
    const motionCD=s.level>=10&&s.motionCD>0?String(Math.ceil(s.motionCD)):''
    for(const b of this.mobility){
      const counter=b.querySelector('em:not(.cd)'),cdEl=b.querySelector('em.cd')
      if(counter.textContent!==motion)counter.textContent=motion
      if(cdEl.textContent!==motionCD)cdEl.textContent=motionCD
    }
    for(const b of this.skills){
      if(b.disabled)continue
      if(b.dataset.supply){
        this.updateCount(b,s.stock[b.dataset.supply])
        continue
      }
      const slot=+b.dataset.skill
      const cd=Math.ceil(slot===0?g.cooldowns[s.id]:g.skillCD[slot])
      const active=slot===3||slot===4?Math.ceil(s.boosts[slot-3]):0
      const text=active?'↑ '+compact(active):s.id===1&&slot===1&&g.kit.state.vHold?'×'+g.kit.state.vHold.volleys:slot<2?slotComboText(g,slot):''
      b.classList.toggle('buffed',!!active)
      const counter=b.querySelector('em:not(.cd)'),cdEl=b.querySelector('em.cd')
      if(counter.textContent!==text)counter.textContent=text
      const cdText=cd?compact(cd):''
      if(cdEl.textContent!==cdText)cdEl.textContent=cdText
    }
    for(const b of this.items){
      const id=s.slots[b.dataset.item]
      if(b.dataset.stack!==id){
        const item=items[id]
        b.dataset.stack=id
        b.className='supply '+(item.resource==='hp'?'food':'drink')
        b.setAttribute('aria-label',item.name)
        b.title=item.name+' · '+recoveryLabel(item)
        b.children[0].src=artPath.consumable(item.pic)
        b.children[1].textContent=''
      }
      this.updateCount(b,s.stock[id])
    }
  }
  updateCount(b,total){
    const count=b.children[1]
    const text=compact(total)
    if(count.textContent!==text){
      count.textContent=text
      b.classList.toggle('empty',!total)
    }
  }
}
