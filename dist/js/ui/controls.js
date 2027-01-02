import {artPath} from '../core/asset-paths.js'
import {compact} from '../core/numbers.js'
import {skillArt} from './icons.js'
import {items,recoveryLabel} from '../progression/supplies.js'
import {spell,unlock} from '../progression/progression.js'
import {heroes} from '../core/data.js'

export const defaults={
  left:'ArrowLeft',right:'ArrowRight',jump:'Space',up:'ArrowUp',down:'ArrowDown',attack:'KeyZ',
  // v56.39: F is the Lv400 capstone's own action ('capstone'); the first
  // extra-shortcut alias (skill6) moves F -> H so existing players get
  // F = capstone without losing the alias (see readKeys migration).
  mobility:'KeyC',...Object.fromEntries([...'XVBASDHGR'].map((k,i)=>['skill'+i,'Key'+k])),capstone:'KeyF',
  // v57.01: T is the Auto button's own action ('auto'); the extra
  // shortcut alias (shortcut) moves T -> Y so existing players get
  // T = Auto without losing the alias (see readKeys migration).
  auto:'KeyT',shortcut:'KeyY',
  potion0:'Shift',potion1:'Control',potion2:'KeyQ',potion3:'KeyE',interact:'KeyW',gear:'KeyU',
  bag:'KeyI',stats:'KeyJ',skills:'KeyK',classes:'KeyO',guide:'KeyL',map:'KeyM',
  // v58.04: Passport gains its own keybind action ('passport',
  // default KeyP); Family ('classes') moves P -> O so P is free for
  // it (see readKeys migration). KeyO was previously unbound.
  passport:'KeyP',
  // v54: quick-swap defaults are DERIVED from the roster — slots 1-9 are
  // Digit1..Digit9, the tenth slot is Digit0 ('Digit'+(i+1) would produce
  // the invalid code 'Digit10'), and slots past ten default to Minus /
  // Equal, then stay unbound-but-rebindable via the Controls panel.
  ...Object.fromEntries(Array.from({length:heroes.length},(_,i)=>['swap'+i,i<9?'Digit'+(i+1):i===9?'Digit0':i===10?'Minus':i===11?'Equal':null]).filter(([,code])=>code))
}
const labels={left:'Move left',right:'Move right',jump:'Jump',up:'Jump (alternate)',down:'Drop modifier',
  interact:'Interact',mobility:'Class mobility',capstone:'Capstone (Lv. 400)',auto:'Auto cycle',shortcut:'Extra skill shortcut',gear:'Equipment',attack:'Basic attack',bag:'Inventory',stats:'Ability Points (AP)',skills:'Skills',classes:'Change PenPen',guide:'Controls',map:'Route map',passport:'Passport'}
export const display=code=>({ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Control:'Ctrl',Backspace:'Bksp',CapsLock:'Caps',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backquote:'`',Minus:'-',Equal:'='}[code]||code.replace(/^(Key|Digit)/,'').replace('Numpad','N').replace('Subtract','−').replace('Multiply','×').replace('Divide','÷').replace('Decimal','.').replace('Add','+'))
export const normalise=code=>code.replace(/^(Control|Shift)(Left|Right)$/,'$1')
export function changeKey(map,action,code){
  if(!Object.hasOwn(defaults,action)||!/^((Key[A-Z]|Digit\d|Arrow(Up|Down|Left|Right)|Space|Shift|Control|Backspace|Enter|CapsLock|Bracket(Left|Right)|Backslash|Semicolon|Quote|Comma|Period|Slash|Backquote|Minus|Equal|Numpad(\d|Add|Subtract|Divide|Multiply|Decimal|Enter)))$/.test(code))return false
  const existing=Object.keys(map).find(k=>map[k]===code)
  if(existing)map[existing]=map[action]
  map[action]=code
  return true
}
export function readKeys(json){
  const map={...defaults}
  try{
    const saved=JSON.parse(json)
    if(!saved)return map
    const legacy=!Object.hasOwn(saved,'interact')
    const prior={...defaults,mobility:'KeyR',potion3:legacy?'KeyW':'KeyE',
      ...Object.fromEntries([...'XCVBASDFG'].map((key,i)=>['skill'+i,'Key'+key]))}
    // Older saves contain the whole key map. Replay only deliberate changes
    // over the new defaults, using swaps to keep every action reachable.
    const migrating=!Object.hasOwn(saved,'shortcut')
    // v56.39: saves from before the capstone stored skill6 = KeyF as the
    // (old) default. That value was not a deliberate bind, so skip it —
    // skill6 falls back to its new KeyH default and F stays capstone.
    // A deliberate skill6 bind to any other key still replays normally.
    const preCapstone=!Object.hasOwn(saved,'capstone')
    // v57.01: saves from before the Auto keybind stored shortcut = KeyT
    // as the (old) default. That value was not a deliberate bind, so
    // skip it — shortcut falls back to its new KeyY default and T stays
    // Auto. A deliberate shortcut bind to any other key still replays.
    const preAuto=!Object.hasOwn(saved,'auto')
    // v58.04: saves from before the Passport keybind stored classes =
    // KeyP as the (old) default. That value was not a deliberate bind,
    // so skip it — classes falls back to its new KeyO default and P
    // stays Passport. A deliberate classes bind to any other key (or
    // any action deliberately on KeyP/KeyO) still replays normally
    // through the changeKey swap logic.
    const prePassport=!Object.hasOwn(saved,'passport')
    for(const k of Object.keys(map)){
      const key=saved[k]
      if(migrating&&key===prior[k])continue
      if(preCapstone&&k==='skill6'&&key==='KeyF')continue
      if(preAuto&&k==='shortcut'&&key==='KeyT')continue
      if(prePassport&&k==='classes'&&key==='KeyP')continue
      if(typeof key==='string')changeKey(map,k,legacy&&key==='KeyW'?'KeyE':key)
    }
    if(legacy)changeKey(map,'interact','KeyW')
  }catch{}
  return map
}
// Touch buttons use active skill numbers. Extra keys can also hold an item
// ID, an empty slot, or the old automatic area attack (-1).
export const aliases=['skill6','skill7','skill8','shortcut']
export const defaultQuick=[0,1,'empty','empty','empty','empty']
export function shortcutSlot(s,pair,index=5){
  const pinned=pair[index]??defaultQuick[index]
  return pinned!==-1?pinned:s.level>=60?5:s.level>=20?2:0
}
export function writeQuick(rows){
  return JSON.stringify({version:2,rows})
}
export function readQuick(json,heroes){
  let saved
  try{saved=JSON.parse(json)}catch{}
  const legacy=Array.isArray(saved)
  return heroes.map((_,id)=>{
    const row=legacy?saved[id]:saved?.version===2?saved.rows?.[id]:null
    if(!Array.isArray(row))return [...defaultQuick]
    return defaultQuick.map((fallback,i)=>{
      const slot=legacy&&row.length===3?row[i===5?2:i<2?i:-1]:row[i]
      // Old saves wrote the defaults too. Preserve non-default pins and
      // record the new format so intentional duplicates survive reload.
      if(legacy&&i>=2&&slot===[0,1,2,-1][i-2])return fallback
      if(Number.isInteger(slot)&&slot>=0&&slot<6)return slot
      if(i>=2&&(slot===-1||typeof slot==='string'&&Object.hasOwn(items,slot)))return slot
      return fallback
    })
  })
}
function quickName(s,slot){
  if(slot==='empty')return 'Empty'
  return items[slot]?.name??spell(s,slot).name
}
function quickPanel(s,map,pair){
  return '<div class="bindPair">'+pair.map((slot,i)=>{
    const extra=i>=2,target=shortcutSlot(s,pair,i)
    const option=(id,name)=>'<option value="'+id+'"'+(slot===id?' selected':'')+'>'+name+'</option>'
    const spells=Array.from({length:6},(_,n)=>{
      const h=spell(s,n)
      return option(n,display(map['skill'+n])+' · '+h.name+(h.rank?'':' (Lv. '+unlock(n)+')'))
    }).join('')
    const supplies=extra?['hp','mp'].map(stat=>'<optgroup label="'+(stat==='hp'?'Food · HP':'Drinks · MP')+'">'+
      Object.values(items).filter(item=>item.resource===stat).map(item=>
        option(item.id,item.name+' · '+recoveryLabel(item)+' × '+compact(s.stock[item.id]))).join('')+'</optgroup>').join(''):''
    const label=extra?display(map[aliases[i-2]])+' · Shortcut':'Touch skill '+(i+1)
    const art=target==='empty'?'<span class="blankIcon"></span>':items[target]?
      '<img class="supplyIcon" src="'+artPath.consumable(items[target].pic)+'" alt="">':skillArt(s.id,target)
    return '<label>'+art+label+'<select data-quick="'+i+'">'+
      (extra?option('empty','Empty')+option(-1,'Latest area attack'):'')+
      '<optgroup label="Skills">'+spells+'</optgroup>'+supplies+'</select></label>'
  }).join('')+'</div>'
}
export function bindingsPanel(s,map,waiting,heroes,pair=defaultQuick){
  const rows=Object.entries(map).map(([id,code])=>{
    const i=+id.at(-1)
    const label=aliases.includes(id)?'Shortcut · '+quickName(s,shortcutSlot(s,pair,aliases.indexOf(id)+2)):labels[id]||(id.startsWith('skill')?'<span>'+skillArt(s.id,i)+spell(s,i).name+'</span>':id.startsWith('potion')?items[s.slots[i]].name:heroes[i].name)
    const section=({left:'Movement & combat',skill0:'Active skills',potion0:'Food and drinks',bag:'Menus',swap0:'Quick switch'})[id]
    return (section?'<h3>'+section+'</h3>':'')+'<button data-do="bind-'+id+'" class="'+(waiting===id?'waiting':'')+'">'+label+'<kbd>'+(waiting===id?'Press a key…':display(code))+'</kbd></button>'
  }).join('')
  return '<h3>'+heroes[s.id].name+' · Quick actions</h3>'+quickPanel(s,map,pair)+
    '<p class="fine">Choose two touch skills for each PenPen. Assign a skill, food or drink to any spare key, or choose Empty to clear it. Shortcuts share cooldowns and inventory.</p>'+
    '<div class="notice">Stand on a portal and press '+display(map.interact)+' or tap Interact. Use '+display(map.mobility)+' for class mobility from Lv. 10. Double jump with either jump key. Hold '+display(map.down)+' and press '+display(map.jump)+' to drop through a platform. Hold '+display(map.attack)+' to keep attacking.</div>'+
    '<p class="fine">Select an action and press a new key. Used keys swap places. Esc cancels or pauses. Changes save in this browser.</p>'+
    '<div class="bindings">'+rows+'</div><div class="menu"><button data-do="defaults">Restore defaults</button><button data-do="resume">Resume</button></div>'
}
