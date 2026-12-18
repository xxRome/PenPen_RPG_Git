import {basicEvolution} from '../combat/kujipen-combo-config.js'
import {artPath} from '../core/asset-paths.js'
import {compact} from '../core/numbers.js'
import {items,recoveryLabel} from '../progression/supplies.js'
import {mobility} from '../progression/classes.js'
import {display,shortcutSlot,aliases} from './controls.js'
import {spell,unlock} from '../progression/progression.js'
import {icon,skillArt} from './icons.js'

// Row-major order by action, independent of the player's keyboard layout.
export const slots=['potion2','potion3','attack','skill0','mobility','skill1','skill2',
  'skill3','skill4','skill5',...aliases]
export function buildBar(){
  return slots.map(action=>{
    const i=Number(action.at(-1))
    if(action==='mobility')return '<button data-action="mobility" aria-label="Class mobility"><span class="art"></span><em></em><kbd></kbd></button>'
    if(aliases.includes(action))return '<button data-quick="'+(aliases.indexOf(action)+2)+'"></button>'
    if(action==='attack')return '<button class="basic" data-action="attack" aria-label="Basic attack"><span class="art"></span><em class="comboCount"></em><kbd></kbd></button>'
    if(action.startsWith('skill'))return '<button data-skill="'+i+'"></button>'
    return '<button class="supply" data-item="'+i+'"><img alt=""><b></b><kbd></kbd></button>'
  }).join('')
}
export class Hotbar{
  constructor(hud,game){
    this.basic=hud.querySelector('#hotbar .basic .art')
    this.combo=[...hud.querySelectorAll('#hotbar .basic .comboCount,#actions #attack .comboCount')]
    this.mobility=[...hud.querySelectorAll('[data-action=mobility]')]
    this.skills=[...hud.querySelectorAll('[data-skill],button[data-quick]')]
    this.items=[...hud.querySelectorAll('[data-item]')]
    for(const b of this.items)b.onclick=()=>game().tonic(+b.dataset.item)
  }
  sync(g,map,pair){
    this.id=g.s.id;this.level=g.s.level
    this.basic.innerHTML=skillArt(g.s.id,6)
    this.basic.parentElement.title=spell(g.s,6).name
    for(const b of this.mobility){
      b.querySelector('.art').innerHTML=skillArt(g.s.id,7)
      b.title=mobility(g.s).name+' ('+display(map.mobility)+')'+(g.s.id===1?' · '+mobility(g.s).note:'')
      b.classList.toggle('sealed',g.s.level<10)
    }
    for(const b of this.items)b.querySelector('kbd').textContent=display(map['potion'+b.dataset.item])
    for(const b of this.skills){
      const quick=b.dataset.quick
      const extra=Number(quick)>=2
      const slot=quick==null?+b.dataset.skill:shortcutSlot(g.s,pair,+quick)
      const key=display(extra?map[aliases[+quick-2]]:map['skill'+slot])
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
      const label=(extra?'Extra shortcut · ':quick!=null?'Touch skill '+(+quick+1)+' · ':'')+h.name
      const hint=h.rank?h.mp+' MP · '+(h.cooldown?h.cooldown+'s':h.move.channel?'hold':'no cooldown'):'Unlocks at level '+unlock(slot)
      b.title=label+' ('+key+') · '+hint+' · '+h.note
      b.setAttribute('aria-label',label+' · '+hint)
      b.classList.toggle('sealed',!h.rank)
      b.classList.toggle('signature',slot===0)
      b.innerHTML='<span class="art">'+skillArt(g.s.id,slot)+'</span>'+
        (h.rank?'':'<span class="levelLock">'+icon('lock')+'Lv.'+unlock(slot)+'</span>')+
        (quick!=null&&!extra?'<b class="badge">'+(+quick+1)+'</b>':'')+
        '<kbd>'+key+'</kbd><em></em>'
    }
  }
  update(g,map,pair){
    const {s}=g
    if(this.id!==s.id||this.level!==s.level)this.sync(g,map,pair)
    const comboText=s.id===1?g.kit.counter:s.id===0?(g.kit.combo+1)+'/'+(s.level>=20?4:s.level>=10?3:2):s.id===5?'F '+g.kit.flow+'/10':s.id===6?'M '+g.kit.momentum+'/5':s.id===2?`${g.twinFang.current}/${basicEvolution(s.level).steps}`:s.id===3?`${g.acoustic.basicStage}/${g.acoustic.basicCount}`:s.id===4?`${g.dream.comboStage(6)}/${g.dream.comboCount(6)}`:s.id===7?`${g.pengy.combo+1}/${g.pengy.comboCount}`:''
    for(const counter of this.combo)if(counter.textContent!==comboText)counter.textContent=comboText
    const motion=s.level<10?'Lv. 10':s.motionCD>0?String(Math.ceil(s.motionCD)):s.id===2?`${g.voidstep.step}/2`:''
    for(const b of this.mobility){
      const counter=b.querySelector('em')
      if(counter.textContent!==motion)counter.textContent=motion
    }
    for(const b of this.skills){
      if(b.disabled)continue
      if(b.dataset.supply){
        this.updateCount(b,s.stock[b.dataset.supply])
        continue
      }
      const slot=+b.dataset.skill
      const cd=slot<2?0:Math.ceil(g.skillCD[slot])
      const active=slot===3||slot===4?Math.ceil(s.boosts[slot-3]):0
      const text=active?'↑ '+compact(active):cd?compact(cd):s.id===2&&slot===1&&s.level>=20?`${g.chaosExecution.step}/4`:s.id===4&&slot<2?`${g.dream.comboStage(slot)}/${g.dream.comboCount(slot)}`:''
      b.classList.toggle('buffed',!!active)
      if(b.lastChild.textContent!==text)b.lastChild.textContent=text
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
