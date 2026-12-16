import {artPath} from '../core/asset-paths.js'
import {compact} from '../core/numbers.js'
import {pityLimit,pienRate} from '../progression/loot.js'
import {heroes} from '../core/data.js'
import {items} from '../progression/supplies.js'
import {display} from './controls.js'
import {title} from '../progression/classes.js'
import {slots,labels,qualities,artKey,itemName,baseStats,itemStats,statBreakdown,quickSellQuote,quickSellProtected,starBonus,price,sellPrice,shop,sellsGear,findGear,references,eligible,
  strengths,grades,scrollKeys,scrollQuote,recoveryCost,available,maxPoints,maxStars,starQuote,starPercent,maxPotential,potentialCost,potentialTiers,potentials,unit,advances,pool} from '../progression/gear.js'

export const gearState=()=>({tab:'item',bagTab:'equipment',selected:null,supply:null,filter:'all',sort:'recent',key:'',strength:0,grade:1,message:'',confirm:false,quickOpen:false,quickPreview:null,quickType:'all',quickRarity:'all',quickMin:'1',quickMax:'all'})
const img=(key,size=40)=>'<img src="'+artPath.equipment(key)+'" width="'+size+'" height="'+size+'" alt="">'
const button=(key,label,disabled=false,active)=>{
  const state=active==null?'':' aria-pressed="'+active+'"'
  return '<button data-do="gear:'+key+'"'+(disabled?' disabled':'')+state+'>'+label+'</button>'
}
const select=(id,list,current)=>'<select aria-label="'+id+'" data-gear="'+id+'">'+Object.entries(list).map(([v,l])=>
  '<option value="'+v+'" '+(v==current?'selected':'')+'>'+l+'</option>').join('')+'</select>'
const summary=(obj,percent=false)=>Object.entries(obj).filter(([,v])=>v).map(([k,v])=>labels[k]+' +'+compact(v)+(percent?unit(k):'')).join(' · ')||'None'
const lineList=(o,list)=>list.map(k=>'<div>'+labels[k]+' <b>+'+potentials[k][o.potential]+unit(k)+'</b>'+(!pool(o).includes(k)?' <small>Legacy line</small>':'')+'</div>').join('')
const steps=(o)=>'★ '+o.stars+' / '+maxStars(o)+' · '+available(o)+' / '+maxPoints(o)+' Scroll Points'
const tierLabel=t=>t<0?'Unrevealed':'<b class="potentialTier pt'+t+'">'+potentialTiers[t]+'</b>'
const category=o=>o.slot?slots[o.slot]:'Shared weapon'
const rarity=o=>'<b class="quality q'+o.quality+'">'+qualities[o.quality]+'</b>'
function compare(s,o){
  const current=findGear(s,s.profiles[s.id].kit[o.slot])
  if(!current||current.id===o.id)return ''
  const a=itemStats(o),b=itemStats(current)
  const diff=[]
  for(const key of ['flat','lines']){
    for(const k of new Set([...Object.keys(a[key]),...Object.keys(b[key])])){
      const d=(a[key][k]||0)-(b[key][k]||0)
      if(d)diff.push('<b class="'+(d>0?'gain':'loss')+'">'+labels[k]+' '+(d>0?'+':'')+compact(d)+(key==='lines'?unit(k):'')+'</b>')
    }
  }
  return '<p class="fine">Compared with '+itemName(current)+' #'+compact(current.id)+'<br>'+(diff.join(' · ')||'Same stats')+'</p>'
}
export function itemDetails(s,o,v){
  const refs=references(s,o),used=refs.includes(s.id)
  const potentialValue=(k,n)=>n?'+'+compact(n)+unit(k):'0'
  const stats=statBreakdown(o).map(({key,total,base,scrolled,starred,potential})=>{
    const flat=compact(total),pot=potentialValue(key,potential)
    const sum=total?(flat+(potential?' '+pot:'')):pot
    return '<strong>'+labels[key]+'</strong><span><b>'+sum+'</b> ('+[base,scrolled,starred].map(n=>compact(n)).join(' : ')+' : '+pot+')</span>'
  }).join('')
  return '<div class="statFormat">Total (Base : Scrolled : Starred : Potential)</div><div class="ledger itemLedger">'+stats+'</div>'+
    '<p class="fine">Potential percentages apply to the character’s combined stats; percentage points and regen are separate bonuses. Regen rates quoted per 5 seconds are prorated to the 3-second recovery tick.</p>'+
    '<p>Potential: '+tierLabel(o.potential)+'</p>'+lineList(o,o.lines)+compare(s,o)+
    '<p class="fine">'+(refs.length?'Equipped by '+refs.map(i=>heroes[i].name).join(', '):'In shared inventory')+' · '+o.failed+' recoverable points'+(quickSellProtected(s,o)?' · Protected from quick sell':'')+'</p>'+
    (v.confirm?'<p>Sell this item permanently for '+compact(sellPrice(o))+' Tuna?</p>'+button('sell','Confirm sale')+button('cancel','Keep item'):
      '<div class="gearButtons">'+button('equip',used?(o.slot===0?'Unequip for all':'Unequip'):eligible(s,o)?(o.slot===0?'Equip for all':'Equip'):'Requires Lv. '+compact(o.level),!eligible(s,o),true)+
      button('confirm','Sell · '+compact(sellPrice(o))+' Tuna',!!refs.length||!!o.pending)+'</div>')
}
function scrolls(s,o,v){
  const keys=scrollKeys(o)
  if(!keys.includes(v.key))v.key=keys[0]
  const q=scrollQuote(o,v.key,v.strength,v.grade)
  const cost=recoveryCost(o)
  return '<h3>Scroll Points · '+available(o)+' free</h3><p class="fine">'+o.spent+' successful · '+o.failed+' recoverable · '+maxPoints(o)+' total</p>'+
    '<p class="fine">Scroll bonuses · '+(Object.entries(o.scrollBps||{}).map(([k,n])=>labels[k]+' +'+n/100+'%').join(' · ')||'None')+(o.spent+o.failed>maxPoints(o)?' · Legacy points retained':'')+'</p>'+
    '<div class="gearOptions">'+select('key',Object.fromEntries(keys.map(k=>[k,labels[k]])),v.key)+
    select('strength',strengths,v.strength)+select('grade',grades,v.grade)+'</div>'+
    '<p>+'+q.percent+'% base '+labels[v.key]+' · +'+compact(q.amount)+' displayed stat · '+q.points+' point'+(q.points===1?'':'s')+' · '+q.chance*100+'% success</p>'+
    button('scroll',img('scroll',28)+'Apply · '+compact(q.cost)+' Tuna',q.cost>s.tuna||available(o)<q.points,true)+
    '<p class="fine">Each attempt uses Tuna and exactly one Scroll Point, regardless of strength. Failed points can be recovered. All existing bonuses stay.</p>'+
    button('recover',img('recovery',28)+'Recover 1 point · '+compact(cost)+' Tuna',!o.failed||s.tuna<cost)
}
function stars(s,o){
  const q=starQuote(o),max=maxStars(o)
  const current=starBonus(o),next=starBonus(o,o.stars+1)
  const gain=Object.fromEntries(Object.entries(next).map(([k,n])=>[k,n-(current[k]||0)]))
  const filled=Math.min(30,o.stars),empty=Math.max(0,Math.min(30,max)-filled)
  return '<h3>Star enhancement</h3><div class="stars">'+'★'.repeat(filled)+'☆'.repeat(empty)+(max>30||o.stars>30?' · '+o.stars+' / '+max:'')+'</div>'+
    '<p>Current bonus · +'+starPercent(o.stars)+'% original base stats · '+summary(current)+'</p>'+
    (o.stars>=max?'<p>Maximum reached'+(o.stars>max?' · Legacy stars retained':'')+'</p>':'<p>Gain on success · +'+q.percent+'% base stats · '+summary(gain)+'</p><p>Next total · '+summary(next)+'</p>'+
    '<p>'+Math.round(q.chance*100)+'% success · Lose only the Tuna on failure.</p>'+
    button('star',img('star',28)+'Try +1 star · '+compact(q.cost)+' Tuna',!!available(o)||s.tuna<q.cost,true)+
    (available(o)?'<p class="fine">Use all remaining Scroll Points to enable stars.</p>':''))+
    '<p class="fine">Max stars = 3 + floor(item level / 12.5). Bonuses rise from 1% to 10% per star, added to original rarity-adjusted base stats. From star 31 onward, success is always 2%. No destruction, downgrade or guaranteed success. Small bonuses accumulate before rounding.</p>'
}
function potential(s,o){
  const step=o.potential<maxPotential(o)?advances[o.potential]:null
  if(o.potential<0)return '<h3>Unrevealed Potential</h3><p>Reveal three Rare lines independently of equipment rarity, scrolls or stars. Maximum tier: '+potentialTiers[maxPotential(o)]+'.</p>'+button('reveal',img('pien',28)+'Reveal · 1 Pien',!s.pien,true)
  const current='<section><h3>Current · '+tierLabel(o.potential)+'</h3>'+lineList(o,o.lines)+'</section>'
  if(o.pending)return '<p>Keep one complete set. Your roll has already been paid for.</p><div class="choice">'+current+'<section><h3>New roll</h3>'+lineList(o,o.pending)+'</section></div><div class="gearButtons">'+button('keep','Keep current')+button('accept','Take new',false,true)+'</div>'
  return current+(step?'<p>Next · '+tierLabel(o.potential+1)+' · '+(o.pity+1>=step[1]?100:Math.round(step[0]*100))+'%<br>Attempt '+(o.pity+1)+' of '+step[1]+' · Final attempt guaranteed</p>'+
    button('tier','Tier up · '+potentialCost(o,'tier')+' Pien',s.pien<potentialCost(o,'tier'),true)+'<p class="fine">Success replaces all lines. A failed attempt keeps the current tier and lines.</p>':'<p>Highest tier for this item reached'+(o.potential>maxPotential(o)?' · Legacy tier retained':'')+'</p>')+
    button('reroll','Reroll lines · '+potentialCost(o,'reroll')+' Pien',s.pien<potentialCost(o,'reroll'))+'<p class="fine">Compare both sets before deciding. Rerolls keep your tier and attempt count. “pp” means percentage points.</p>'
}
const pages={item:itemDetails,scrolls,stars,potential}
export function workshop(s,o,v){
  if(!o)return '<p>Select an item to inspect its details.</p>'
  return '<div class="focusGear">'+img(artKey(o),58)+'<div>'+rarity(o)+' · Lv. '+compact(o.level)+' · #'+compact(o.id)+'<h3>'+itemName(o)+'</h3><small>'+category(o)+' · '+'All PenPens'+'</small></div></div>'+
    '<p>'+steps(o)+'</p><div class="gearTabs">'+Object.entries({item:'Details',scrolls:'Scrolls',stars:'Stars',potential:'Potential'}).map(([k,t])=>button('tab:'+k,t,false,v.tab===k)).join('')+'</div>'+
    (o.pending&&v.tab!=='potential'?button('tab:potential','Choose pending roll'):'')+pages[v.tab](s,o,v)
}
const wallet=s=>'<div class="wallet bagWallet"><span>'+img('tuna',25)+compact(s.tuna)+' Tuna</span><span>'+img('pien',25)+compact(s.pien)+' Pien</span></div>'
export function gearPanel(g,v){
  const s=g.s,kit=s.profiles[s.id].kit
  const o=(kit.includes(v.selected)?findGear(s,v.selected):null)||kit.map(id=>findGear(s,id)).find(Boolean)
  if(v.selected!==o?.id){v.selected=o?.id??null;v.tab='item';v.confirm=false}
  const equipped='<div class="loadout">'+kit.map((id,slot)=>{
    const item=findGear(s,id)
    const info=item?itemName(item)+'<small>Lv. '+compact(item.level)+' · ★ '+item.stars+'</small>':'Empty · Browse inventory'
    return button(item?'pick:'+id:'slot:'+slot,(item?img(artKey(item)):'<b>+</b>')+
      '<span><small>'+(slot===0?'Weapon (all PenPens)':slots[slot])+'</small>'+info+'</span>',false,!!item&&item===o)
  }).join('')+'</div>'
  return '<div class="gearUI"><div class="wallet"><strong>'+g.hero.name+' · '+title(s)+'</strong></div>'+wallet(s)+
    '<small>Pien drop · '+(100*pienRate(g.zone.level+7*(s.round-1))).toFixed(1)+'% · Pity '+s.pienPity+' / '+pityLimit+' · Boss drops are guaranteed.</small>'+
    '<div class="workgrid"><div class="gearList"><h3>Currently equipped</h3>'+equipped+'<div class="gearButtons">'+button('browse','Open inventory')+'</div></div>'+
    '<div class="workbench">'+(v.message?'<p class="receipt" role="status">'+v.message+'</p>':'')+workshop(s,o,v)+'</div></div></div>'
}
const fieldNumber=v=>v==='all'?v:Number(v)
const filters=v=>({type:fieldNumber(v.quickType),rarity:fieldNumber(v.quickRarity),min:Number(v.quickMin),max:v.quickMax==='all'?Number.MAX_SAFE_INTEGER:Number(v.quickMax)})
function quickPanel(s,v){
  if(!v.quickOpen)return button('quickOpen','Quick sell…')
  const levels=Object.fromEntries([...new Set([1,...s.gear.map(o=>o.level)])].sort((a,b)=>a-b).map(l=>[l,'Lv. '+compact(l)]))
  const q=v.quickPreview
  return '<section class="quickSell"><h3>Quick sell</h3><p class="fine">Only unenhanced, unequipped equipment is eligible. Any scroll attempt (including recovered failures), stars or revealed/pending Potential protects an item. No potions are sold.</p>'+
    '<div class="quickFilters"><label>Type'+select('quickType',{all:'All types',...slots},v.quickType)+'</label><label>Rarity'+select('quickRarity',{all:'All rarities',...qualities},v.quickRarity)+'</label><label>Min level'+select('quickMin',levels,v.quickMin)+'</label><label>Max level'+select('quickMax',{all:'No maximum',...levels},v.quickMax)+'</label></div>'+
    (q?'<p role="status">'+q.count+' item(s) · '+compact(q.total)+' Tuna · '+q.protected+' protected item(s) excluded.</p>'+
      '<div class="salePreview">'+q.ids.map(id=>{const o=findGear(s,id);return o?'<div>'+itemName(o)+' #'+compact(o.id)+' · Lv. '+compact(o.level)+' · '+qualities[o.quality]+'</div>':''}).join('')+'</div>'+
      '<div class="gearButtons">'+button('quickConfirm','Confirm permanent sale',!q.count)+button('quickCancel','Cancel')+'</div>':
      '<div class="gearButtons">'+button('quickPreview','Preview sale',false,true)+button('quickCancel','Cancel')+'</div>')+'</section>'
}
const blanks=n=>Array.from({length:n},()=>'<span class="bagSlot empty" aria-hidden="true"></span>').join('')
const receipt=v=>v.message?'<p class="receipt" role="status">'+v.message+'</p>':''
export function inventoryPanel(g,map,v){
  const s=g.s,potions=v.bagTab==='potions'
  const tabs='<div class="gearTabs bagTabs">'+button('bagTab:equipment','Equipment',false,!potions)+button('bagTab:potions','Potions',false,potions)+'</div>'
  let cells='',detail='',options='',count=0
  if(potions){
    const list=[...new Set([...s.slots,...Object.keys(s.stock).filter(id=>s.stock[id])])].map(id=>items[id])
    const o=list.find(o=>o.id===v.supply)||list[0];v.supply=o?.id??null
    count=list.length
    cells=list.map(i=>'<button class="bagSlot" data-do="gear:supply:'+i.id+'" aria-label="'+i.name+' × '+s.stock[i.id]+'" aria-pressed="'+(i.id===v.supply)+'" title="'+i.name+'"><img src="'+artPath.consumable(i.pic)+'" alt=""><span class="slotCount">'+compact(s.stock[i.id])+'</span>'+(s.slots.includes(i.id)?'<span class="slotMark">'+display(map['potion'+s.slots.indexOf(i.id)])+'</span>':'')+'</button>').join('')
    if(o){
      const isFood=o.resource==='hp',full=s[o.resource]>=(isFood?g.maxHP:g.maxMP),n=s.stock[o.id]
      detail='<div class="summary"><b>'+compact(s.hp)+' / '+compact(g.maxHP)+' HP</b><b>'+compact(Math.floor(s.mp))+' / '+compact(g.maxMP)+' MP</b></div><div class="focusGear"><img width="58" height="58" src="'+artPath.consumable(o.pic)+'" alt=""><div><h3>'+o.name+'</h3><small>Quantity: '+compact(n)+' · '+(isFood?'HP food':'MP drink')+'</small></div></div>'+
        '<p>Restores '+o.pct+'% '+o.resource.toUpperCase()+'</p><p>Available at Lv. '+o.level+'</p><h3>Assign shortcut</h3><div class="gearButtons">'+(isFood?[0,2]:[1,3]).map(i=>'<button data-do="put:'+o.id+':'+i+'" aria-pressed="'+(s.slots[i]===o.id)+'" '+(!n&&!s.slots.includes(o.id)?'disabled':'')+'>'+display(map['potion'+i])+'</button>').join('')+'</div><div class="gearButtons"><button data-do="use:'+o.id+'" '+(!n||full?'disabled':'')+'>Use</button></div>'
    }else detail='<p>No supplies.</p>'
  }else{
    const list=s.gear.filter(i=>v.filter==='all'||v.filter==='usable'&&eligible(s,i)||String(i.slot)===v.filter)
    list.sort((a,b)=>(v.sort==='level'?b.level-a.level:v.sort==='quality'?b.quality-a.quality:0)||b.id-a.id)
    const o=list.find(i=>i.id===v.selected)||list[0]
    if(v.selected!==o?.id){v.selected=o?.id??null;v.tab='item';v.confirm=false}
    count=list.length
    options='<div class="gearOptions bagFilters">'+select('filter',{all:'All gear',usable:'Usable',...slots},v.filter)+select('sort',{recent:'Newest',level:'Level',quality:'Rarity'},v.sort)+'</div>'
    cells=list.map(i=>{const name=itemName(i)+' #'+i.id+' · '+qualities[i.quality]+' · Lv. '+i.level;const refs=references(s,i);return '<button class="bagSlot rarity'+i.quality+'" data-do="gear:pick:'+i.id+'" aria-label="'+name+'" title="'+name+'" aria-pressed="'+(i.id===v.selected)+'">'+img(artKey(i))+'<span class="slotCount">Lv '+compact(i.level)+'</span>'+(refs.length?'<span class="slotMark">E</span>':quickSellProtected(s,i)?'<span class="slotMark">★</span>':'')+'</button>'}).join('')
    detail=workshop(s,o,v)
  }
  return '<div class="gearUI bagUI">'+tabs+receipt(v)+'<div class="inventoryGridLayout"><section class="bagLeft"><div class="bagMeta"><b>Shared inventory</b><small>'+count+' '+(potions?'stacks':'items')+'</small></div>'+options+
    (!potions?'<div class="bagQuick">'+quickPanel(s,v)+'</div>':'')+'<div class="itemGridScroll" data-grid="'+v.bagTab+':'+v.filter+':'+v.sort+'"><div class="itemGrid">'+cells+blanks(Math.max(0,24-count)+(count>24?(4-count%4)%4:0))+'</div></div>'+
    (!potions?'<small class="bagLegend">E = equipped by family · ★ = enhanced/protected</small>':'')+'</section><section class="workbench inventoryDetails" data-detail="'+v.bagTab+':'+(potions?v.supply:v.selected)+'">'+detail+'</section></div>'+wallet(s)+'</div>'
}
export function gearStore(g,receipt=''){
  const {s,vendor}=g
  if(!['weapon','clothing'].includes(vendor))return ''
  const description=vendor==='weapon'?'Shared weapons · equip once for all PenPens':'Tops, bottoms, hats, gloves, shoes and belts for the whole family'
  const rows=shop(s).map((t,i)=>!sellsGear(vendor,t)?'':'<div class="stockGear">'+img(artKey(t))+
    '<div>Lv. '+compact(t.level)+' · '+itemName(t)+'<small>'+summary(baseStats(t))+'</small></div>'+
    button('buy:'+i,compact(price(t))+' Tuna',s.tuna<price(t))+'</div>').join('')
  return '<div class="gearUI"><h3>'+description+'</h3>'+(receipt?'<p class="receipt" role="status">'+receipt+'</p>':'')+rows+
    '<div class="menu">'+button('inventory','View inventory')+'<button data-do="gear">View equipment</button><button data-do="resume">Leave shop</button></div></div>'
}
export function gearInput(g,v,action,value){
  if(action==='sell'&&!v.confirm)return
  const previous=v.quickPreview
  v.message='';v.confirm=false;v.quickPreview=null
  if(action==='bagTab'){
    v.bagTab=value==='potions'?'potions':'equipment';v.tab='item';v.quickOpen=false
  }else if(['browse','slot','inventory'].includes(action)){
    v.bagTab='equipment';v.filter=action==='slot'?value:'all';if(action!=='inventory')v.selected=null;v.tab='item';v.quickOpen=false
  }else if(action==='supply'){v.supply=value}
  else if(action==='quickOpen'){v.quickOpen=true}
  else if(action==='quickCancel'){v.quickOpen=false}
  else if(action==='quickPreview'){
    v.quickPreview=quickSellQuote(g.s,filters(v));if(!v.quickPreview)v.message='Invalid level range'
  }else if(action==='quickConfirm'){
    if(!previous)return
    const result=g.gearAction('quickSell',null,[filters(v),previous])
    v.message=result?.message||'Sale unavailable; preview again.';if(result)v.quickOpen=false
  }else if(action==='pick'){v.selected=Number(value);v.tab='item'}
  else if(action==='tab'&&['item','scrolls','stars','potential'].includes(value))v.tab=value
  else if(action==='confirm')v.confirm=true
  else if(action!=='cancel'){
    const result=g.gearAction(action,action==='buy'?Number(value):v.selected,[v.key,v.strength,v.grade])
    v.message=result?.message||'Action unavailable'
    if(action==='buy'&&result){v.selected=result.item.id;v.tab='item';v.bagTab='equipment'}
    if(action==='sell'&&result)v.selected=null
  }
}
