import {artPath} from '../core/asset-paths.js'
import {compact} from '../core/numbers.js'
import {pityLimit,pienRate} from '../progression/loot.js'
import {heroes} from '../core/data.js'
import {items,recoveryLabel,supplySellPrice,sellAllQuote} from '../progression/supplies.js'
import {display} from './controls.js'
import {title} from '../progression/classes.js'
import {slots,labels,qualities,artKey,itemName,baseStats,itemStats,statBreakdown,quickSellQuote,quickSellProtected,starBonus,price,sellPrice,shop,sellsGear,findGear,references,eligible,
  strengths,grades,scrollKeys,scrollQuote,recoveryCost,available,maxPoints,maxStars,starQuote,starPercent,maxPotential,potentialCost,potentialTiers,potentials,unit,advances,pool,potentialValueOf,bagShop,craftShop,BAG_SLOT,targetedRerollQuote,targetedRerollCost} from '../progression/gear.js'

export const gearState=()=>({tab:'item',bagTab:'equipment',selected:null,supply:null,filter:'all',sort:'recent',key:'',strength:0,grade:1,message:'',confirm:false,quickOpen:false,quickPreview:null,quickType:'all',quickRarity:'all',quickMin:'1',quickMax:'all',view:'list',rarityFilter:'all',ownership:'all',query:'',moreFilters:false,scrollPositions:new Map(),picks:[]})
const img=(key,size=40)=>'<img src="'+artPath.equipment(key)+'" width="'+size+'" height="'+size+'" alt="">'
const button=(key,label,disabled=false,active)=>{
  const state=active==null?'':' aria-pressed="'+active+'"'
  return '<button data-do="gear:'+key+'"'+(disabled?' disabled':'')+state+'>'+label+'</button>'
}
const fieldLabels={filter:'Item type',sort:'Sort by',rarityFilter:'Rarity',ownership:'Equipped status',key:'Stat to enhance',strength:'Scroll strength',grade:'Success rate',quickType:'Sale type',quickRarity:'Sale rarity',quickMin:'Minimum level',quickMax:'Maximum level'}
const escapeHTML=text=>String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const select=(id,list,current)=>'<select aria-label="'+(fieldLabels[id]||id)+'" data-gear="'+id+'">'+Object.entries(list).map(([v,l])=>
  '<option value="'+v+'" '+(v==current?'selected':'')+'>'+l+'</option>').join('')+'</select>'
const summary=(obj,percent=false)=>Object.entries(obj).filter(([,v])=>v).map(([k,v])=>labels[k]+' +'+compact(v)+(percent?unit(k):'')).join(' · ')||'None'
// v43.11: line values read through potentialValueOf so Bag lines show
// their own table's numbers (bags have keys the shared table lacks).
const lineList=(o,list)=>list.map(k=>'<div>'+labels[k]+' <b>+'+potentialValueOf(o,k)+unit(k)+'</b>'+(!pool(o).includes(k)?' <small>Legacy line</small>':'')+'</div>').join('')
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
  return '<section class="gearCompare"><h3>Compared with equipped item</h3><small>'+itemName(current)+' #'+compact(current.id)+'</small><div class="compareChanges">'+(diff.join('')||'Same stats')+'</div></section>'
}
export function itemActions(s,o,confirm,equipped=false){
  const refs=references(s,o),used=refs.includes(s.id)
  return confirm?'<section class="saleConfirm"><p>Sell this item permanently for '+compact(sellPrice(o))+' Tuna?</p><div class="gearButtons">'+button('sell','Confirm sale')+button('cancel','Keep item')+'</div></section>':
    '<div class="gearButtons itemActions">'+button('equip',used?'Unequip for all':eligible(s,o)?'Equip for all':'Requires Lv. '+compact(o.level),!eligible(s,o),true)+
    (equipped?button('slot:'+o.slot,'Find replacement'):button('confirm','Sell · '+compact(sellPrice(o))+' Tuna',!!refs.length||!!o.pending))+'</div>'
}
export function itemDetails(s,o,v,equipped=false){
  const refs=references(s,o)
  const potentialValue=(k,n)=>n?'+'+compact(n)+unit(k):'0'
  const stats=statBreakdown(o).map(({key,total,base,scrolled,starred,potential})=>{
    const flat=compact(total),pot=potentialValue(key,potential)
    const sum=total?(flat+(potential?' '+pot:'')):pot
    return '<strong>'+labels[key]+'</strong><span><b>'+sum+'</b> ('+[base,scrolled,starred].map(n=>compact(n)).join(' : ')+' : '+pot+')</span>'
  }).join('')
  const actions=itemActions(s,o,v.confirm,equipped)
  return actions+compare(s,o)+'<h3 class="detailHeading">Item stats</h3><div class="statFormat">Total (Base : Scrolled : Starred : Potential)</div><div class="ledger itemLedger">'+stats+'</div>'+
    '<section class="gearInfo"><h3>Potential · '+tierLabel(o.potential)+'</h3>'+lineList(o,o.lines)+'</section>'+
    '<p class="fine">'+(refs.length?'Equipped by '+(refs.length===heroes.length?'all PenPens':refs.map(i=>heroes[i].name).join(', ')):'In shared inventory')+' · '+o.failed+' recoverable points'+(quickSellProtected(s,o)?' · Protected from quick sell':'')+'</p>'+
    '<details class="gearHelp"><summary>How item stats work</summary><p class="fine">Weapon base Attack = (10 + item level) × rarity. Scrolls and stars add a percentage of that weapon base. Attack % Potential applies to total weapon Attack only (weapon base + scrolls + stars); Potential percentages for other stats apply to that stat’s combined character and equipment total. Percentage points and regen are separate bonuses. Regen rates quoted per 5 seconds are prorated to the 3-second recovery tick.</p></details>'

}
export function scrollButton(s,o,q){
  return button('scroll',img('scroll',28)+'Apply · '+compact(q.cost)+' Tuna',q.cost>s.tuna||available(o)<q.points,true)
}
function scrolls(s,o,v){
  const keys=scrollKeys(o)
  if(!keys.includes(v.key))v.key=keys[0]
  const q=scrollQuote(o,v.key,v.strength,v.grade)
  const cost=recoveryCost(o)
  return '<h3>Scroll Points · '+available(o)+' free</h3><p class="fine">'+o.spent+' successful · '+o.failed+' recoverable · '+maxPoints(o)+' total</p>'+
    '<p class="fine">Scroll bonuses · '+(Object.entries(o.scrollBps||{}).map(([k,n])=>labels[k]+' +'+n/100+'%').join(' · ')||'None')+(o.spent+o.failed>maxPoints(o)?' · Legacy points retained':'')+'</p>'+
    '<div class="gearOptions labelledOptions"><label>Stat'+select('key',Object.fromEntries(keys.map(k=>[k,labels[k]])),v.key)+'</label><label>Strength'+select('strength',strengths,v.strength)+'</label><label>Success rate'+select('grade',grades,v.grade)+'</label></div>'+
    '<p>+'+q.percent+'% base '+labels[v.key]+' · +'+compact(q.amount)+' displayed stat · '+q.points+' point'+(q.points===1?'':'s')+' · '+q.chance*100+'% success</p>'+
    scrollButton(s,o,q)+
    '<p class="fine">Each attempt uses Tuna and exactly one Scroll Point, regardless of strength. Failed points can be recovered. All existing bonuses stay.</p>'+
    button('recover',img('recovery',28)+'Recover 1 point · '+compact(cost)+' Tuna',!o.failed||s.tuna<cost)
}
export function starButton(s,o,q){
  return button('star',img('star',28)+'Try +1 star · '+compact(q.cost)+' Tuna',!!available(o)||s.tuna<q.cost,true)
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
    '<p>Pity · '+(o.starPity||0)+' of '+q.pity+' · Success guaranteed in '+(q.pity-(o.starPity||0))+' attempt'+(q.pity-(o.starPity||0)===1?'':'s')+' at most.</p>'+
    starButton(s,o,q)+
    (available(o)?'<p class="fine">Use all remaining Scroll Points to enable stars.</p>':''))+
    '<p class="fine">Max stars = 3 + floor(item level / 12.5). Bonuses rise from 1% to 10% per star, added to original rarity-adjusted base stats. From star 31 onward, success is always 2%. No destruction or downgrade — a failed attempt keeps every star, and success is guaranteed within the pity count shown above. Scroll and star gains on every stat are separate components that round up, with a minimum of +1 each, so a bonus never rounds to zero.</p>'
}
// v56.37 (xxRome): the targeted reroll picker — panel state only
// (v.picks, never saved). Each eligible stat button adds one
// guaranteed pick (duplicates allowed; a Bag's Attack % is capped at
// one pick, matching its max-1-per-roll rule). The button price is
// the LIVE quote for this item from gear.js, and the per-pick prices
// for 1/2/3 picks are shown alongside.
function targeted(s,o,v){
  const picks=v.picks||[]
  const eligible=[...new Set(pool(o))]
  const q=picks.length?targetedRerollQuote(o,picks):null
  const prices=[1,2,3].map(n=>n+' pick'+(n===1?'':'s')+' · '+compact(targetedRerollCost(o.potential,o.level,n))+' Pien').join(' · ')
  const chosen=picks.length?'<p>Picked · '+picks.map(k=>labels[k]+' +'+potentialValueOf(o,k)+unit(k)).join(' · ')+'</p>':'<p class="fine">No stats picked yet.</p>'
  const statButtons=eligible.map(k=>button('pickStat:'+k,labels[k]+' +'+potentialValueOf(o,k)+unit(k),
    picks.length>=3||(o.slot===BAG_SLOT&&k==='attack'&&picks.includes('attack')))).join('')
  return '<section><h3>Targeted reroll</h3>'+chosen+
    '<div class="gearButtons">'+statButtons+'</div>'+
    '<div class="gearButtons">'+button('clearPicks','Clear picks',!picks.length)+
    button('targeted',q?'Targeted reroll · '+compact(q.cost)+' Pien':'Targeted reroll · pick stats first',!q||s.pien<q.cost,true)+'</div>'+
    '<p class="fine">Prices for this item · '+prices+'. Picked stats are guaranteed to appear once each at this tier’s values; the remaining lines roll normally. Your tier and tier-up attempt count do not change.</p></section>'
}
function potential(s,o,v){
  const step=o.potential<maxPotential(o)?advances[o.potential]:null
  if(o.potential<0)return '<h3>Unrevealed Potential</h3><p>Reveal three Rare lines independently of equipment rarity, scrolls or stars. Maximum tier: '+potentialTiers[maxPotential(o)]+'.</p>'+button('reveal',img('pien',28)+'Reveal · 1 Pien',!s.pien,true)
  const current='<section><h3>Current · '+tierLabel(o.potential)+'</h3>'+lineList(o,o.lines)+'</section>'
  if(o.pending)return '<p>Keep one complete set. Your roll has already been paid for.</p><div class="choice">'+current+'<section><h3>New roll</h3>'+lineList(o,o.pending)+'</section></div><div class="gearButtons">'+button('keep','Keep current')+button('accept','Take new',false,true)+'</div>'
  return current+(step?'<p>Next · '+tierLabel(o.potential+1)+' · '+(o.pity+1>=step[1]?100:Math.round(step[0]*100))+'%<br>Attempt '+(o.pity+1)+' of '+step[1]+' · Final attempt guaranteed</p>'+
    button('tier','Tier up · '+potentialCost(o,'tier')+' Pien',s.pien<potentialCost(o,'tier'),true)+'<p class="fine">Success replaces all lines. A failed attempt keeps the current tier and lines.</p>':'<p>Highest tier for this item reached'+(o.potential>maxPotential(o)?' · Legacy tier retained':'')+'</p>')+
    button('reroll','Reroll lines · '+potentialCost(o,'reroll')+' Pien',s.pien<potentialCost(o,'reroll'))+'<p class="fine">Compare both sets before deciding. Rerolls keep your tier and attempt count. “pp” means percentage points.</p>'+
    targeted(s,o,v)
}
const pages={item:itemDetails,scrolls,stars,potential}
export function gearHeader(o,tab){
  return '<div class="focusGear">'+img(artKey(o),58)+'<div>'+rarity(o)+' · Lv. '+compact(o.level)+' · #'+compact(o.id)+'<h3>'+itemName(o)+'</h3><small>'+category(o)+' · All PenPens</small></div>'+
    '<div class="gearProgress"><span>★ '+o.stars+'/'+maxStars(o)+'</span><span>Scroll '+available(o)+'/'+maxPoints(o)+'</span><span>'+tierLabel(o.potential)+'</span></div></div><div class="gearTabs">'+Object.entries({item:'Details',scrolls:'Scrolls',stars:'Stars',potential:'Potential'}).map(([k,t])=>button('tab:'+k,t,false,tab===k)).join('')+'</div>'
}
export function workshop(s,o,v,equipped=false){
  if(!o)return '<div class="bagEmpty">Select an item to inspect its stats and enhancements.</div>'
  return gearHeader(o,v.tab)+
    (o.pending&&v.tab!=='potential'?button('tab:potential','Choose pending roll'):'')+pages[v.tab](s,o,v,equipped)
}
const wallet=s=>'<div class="wallet bagWallet"><span>'+img('tuna',25)+compact(s.tuna)+' Tuna</span><span>'+img('pien',25)+compact(s.pien)+' Pien</span></div>'
// Inventory and equipment share the same two-pane inspection UI.
const navigation=(s,mode)=>'<div class="gearNavigation"><div class="gearTabs gearNavTabs"><button data-do="bag" aria-pressed="'+(mode==='bag')+'">Inventory</button><button data-do="gear" aria-pressed="'+(mode==='gear')+'">Equipped</button></div>'+wallet(s)+'</div>'
const backToList=label=>'<div class="detailBack">'+button('list','‹ '+label)+'</div>'
const manage=(s,v,mode,body)=>'<div class="gearUI manageGear" data-view="'+v.view+'">'+navigation(s,mode)+receipt(v)+body+'</div>'
export function gearPanel(g,v){
  const s=g.s,kit=s.profiles[s.id].kit
  const o=(kit.includes(v.selected)?findGear(s,v.selected):null)||kit.map(id=>findGear(s,id)).find(Boolean)
  if(v.selected!==o?.id){v.selected=o?.id??null;v.tab='item';v.confirm=false;v.picks=[]}
  const equipped='<div class="loadout">'+kit.map((id,slot)=>{
    const item=findGear(s,id)
    const info=item?'<strong>'+itemName(item)+'</strong><small>'+rarity(item)+' · Lv. '+compact(item.level)+' · ★ '+item.stars+'</small>':'<strong>Empty</strong><small>Find equipment</small>'
    return button(item?'pick:'+id:'slot:'+slot,(item?img(artKey(item)):'<b>+</b>')+
      '<span><small class="slotType">'+(slot===0?'Weapon (all PenPens)':slots[slot])+'</small>'+info+'</span>',false,!!item&&item===o)
  }).join('')+'</div>'
  const list='<div class="loadoutHero"><img src="'+artPath.portrait(s.id)+'" alt=""><div><h3>'+g.hero.name+' · Lv. '+compact(s.level)+'</h3><small>'+g.hero.role+'</small><small>'+kit.filter(id=>findGear(s,id)).length+' / '+slots.length+' slots equipped</small></div></div>'+
    '<div class="bagMeta"><b>Currently equipped</b><small>Tap a slot to inspect</small></div>'+equipped+'<div class="gearButtons">'+button('browse','Browse all equipment')+'</div><details class="gearHelp"><summary>Pien drop information</summary><p class="fine">Pien drop · '+(100*pienRate(g.zone.level+7*(s.round-1))).toFixed(1)+'% · Pity '+s.pienPity+' / '+pityLimit+' · Boss drops are guaranteed.</p></details>'
  return manage(s,v,'gear','<div class="inventoryGridLayout manageLayout"><section class="gearBrowse gearList" data-grid="loadout:'+s.id+'">'+list+'</section><section class="workbench inventoryDetails" data-detail="equipped:'+v.selected+':'+v.tab+'">'+backToList('Equipped items')+workshop(s,o,v,true)+'</section></div>')
}
const fieldNumber=v=>v==='all'?v:Number(v)
const filters=v=>({type:fieldNumber(v.quickType),rarity:fieldNumber(v.quickRarity),min:Number(v.quickMin),max:v.quickMax==='all'?Number.MAX_SAFE_INTEGER:Number(v.quickMax)})
function quickPanel(s,v){
    const levels=Object.fromEntries([...new Set([1,...s.gear.map(o=>o.level)])].sort((a,b)=>a-b).map(l=>[l,'Lv. '+compact(l)]))
  const q=v.quickPreview
  return '<section class="quickSell"><h3>Quick sell</h3><p class="fine">Only unenhanced, unequipped equipment is eligible. Any scroll attempt (including recovered failures), stars or revealed/pending Potential protects an item. Food and drinks are not sold here — sell them from the Potions tab.</p>'+
    '<div class="quickFilters"><label>Type'+select('quickType',{all:'All types',...slots},v.quickType)+'</label><label>Rarity'+select('quickRarity',{all:'All rarities',...qualities},v.quickRarity)+'</label><label>Min level'+select('quickMin',levels,v.quickMin)+'</label><label>Max level'+select('quickMax',{all:'No maximum',...levels},v.quickMax)+'</label></div>'+
    (q?'<p role="status">'+q.count+' item(s) · '+compact(q.total)+' Tuna · '+q.protected+' protected item(s) excluded.</p>'+
      '<div class="salePreview">'+q.ids.map(id=>{const o=findGear(s,id);return o?'<div>'+itemName(o)+' #'+compact(o.id)+' · Lv. '+compact(o.level)+' · '+qualities[o.quality]+'</div>':''}).join('')+'</div>'+
      '<div class="gearButtons">'+button('quickConfirm','Confirm permanent sale',!q.count)+button('quickCancel','Cancel')+'</div>':
      '<div class="gearButtons">'+button('quickPreview','Preview sale',false,true)+button('quickCancel','Cancel')+'</div>')+'</section>'
}
const receipt=v=>v.message?'<p class="receipt" role="status">'+v.message+'</p>':''
export function filteredGear(s,v){
  const q=(v.query||'').trim().toLowerCase()
  return s.gear.filter(i=>{
    if(!(v.filter==='all'||v.filter==='usable'&&eligible(s,i)||String(i.slot)===v.filter))return false
    if(v.rarityFilter!=='all'&&String(i.quality)!==v.rarityFilter)return false
    const worn=references(s,i).length>0,protectedItem=quickSellProtected(s,i)
    if(v.ownership==='worn'&&!worn||v.ownership==='unworn'&&worn||v.ownership==='protected'&&!protectedItem||v.ownership==='sellable'&&protectedItem)return false
    return !q||[itemName(i),slots[i.slot],qualities[i.quality],'Lv '+i.level,'#'+i.id].join(' ').toLowerCase().includes(q)
  }).sort((a,b)=>(v.sort==='level'?b.level-a.level:v.sort==='quality'?b.quality-a.quality:0)||b.id-a.id)
}
const resetFilters=v=>Object.assign(v,{filter:'all',sort:'recent',rarityFilter:'all',ownership:'all',query:''})
export function inventoryPanel(g,map,v){
  const s=g.s,potions=v.bagTab==='potions'
  const tabs='<div class="gearTabs bagTabs">'+button('bagTab:equipment','Equipment',false,!potions)+button('bagTab:potions','Potions',false,potions)+'</div>'
  let cells='',detail='',options='',count=0
  if(potions){
    const list=[...new Set([...s.slots,...Object.keys(s.stock).filter(id=>s.stock[id])])].map(id=>items[id])
    const o=list.find(o=>o.id===v.supply)||list[0];v.supply=o?.id??null
    count=list.length
    cells=list.map(i=>'<button class="bagSlot supplyCard" data-do="gear:supply:'+i.id+'" aria-label="'+i.name+' × '+s.stock[i.id]+'" aria-pressed="'+(i.id===v.supply)+'" title="'+i.name+'"><img src="'+artPath.consumable(i.pic)+'" alt=""><span class="slotCount">'+compact(s.stock[i.id])+'</span>'+(s.slots.includes(i.id)?'<span class="slotMark">'+display(map['potion'+s.slots.indexOf(i.id)])+'</span>':'')+'<span class="bagItemName">'+i.name+'</span><small class="bagItemMeta">'+recoveryLabel(i)+'</small></button>').join('')
    if(o){
      // v56.29: buff drinks are never "full" (drinking starts or
      // refreshes the buff) and describe themselves by their note.
      const isFood=o.resource==='hp',full=!o.buff&&s[o.resource]>=(isFood?g.maxHP:g.maxMP),n=s.stock[o.id],sq=sellAllQuote(s)
      detail='<div class="summary"><b>'+compact(s.hp)+' / '+compact(g.maxHP)+' HP</b><b>'+compact(Math.floor(s.mp))+' / '+compact(g.maxMP)+' MP</b></div><div class="focusGear"><img width="58" height="58" src="'+artPath.consumable(o.pic)+'" alt=""><div><h3>'+o.name+'</h3><small>Quantity: '+compact(n)+' · '+(o.buff?'Buff drink':isFood?'HP food':'MP drink')+'</small></div></div>'+
        '<p>'+(o.buff?o.note:'Restores '+recoveryLabel(o))+' · Available at Lv. '+o.level+'</p><div class="gearButtons itemActions"><button data-do="use:'+o.id+'" '+(!n||full?'disabled':'')+'>'+(full?o.resource.toUpperCase()+' full':!n?'Out of stock':'Use '+o.name)+'</button></div>'+
        '<div class="gearButtons"><button data-do="sell:'+o.id+'" '+(!n?'disabled':'')+'>Sell · '+compact(supplySellPrice(o))+' Tuna each</button><button data-do="sellAll" '+(sq.units?'':'disabled')+'>Sell all unassigned · '+compact(sq.total)+' Tuna</button></div><h3>Assign shortcut</h3><div class="gearButtons">'+(isFood?[0,2]:[1,3]).map(i=>'<button data-do="put:'+o.id+':'+i+'" aria-pressed="'+(s.slots[i]===o.id)+'" '+(!n&&!s.slots.includes(o.id)?'disabled':'')+'>'+display(map['potion'+i])+'</button>').join('')+'</div>'
    }else detail='<p>No supplies.</p>'
  }else{
    const list=filteredGear(s,v)
    const o=list.find(i=>i.id===v.selected)||list[0]
    if(v.selected!==o?.id){v.selected=o?.id??null;v.tab='item';v.confirm=false;v.picks=[]}
    count=list.length
    options='<div class="gearOptions bagFilters labelledOptions"><label>Type'+select('filter',{all:'All gear',usable:'Usable now',...slots},v.filter)+'</label><label>Sort'+select('sort',{recent:'Newest first',level:'Highest level',quality:'Highest rarity'},v.sort)+'</label></div>'+
      '<div class="bagFilterActions">'+button('moreFilters',v.moreFilters?'Fewer filters':(v.rarityFilter!=='all'||v.ownership!=='all'||v.query?'Filters (active)':'More filters'),false,v.moreFilters)+button('clearFilters','Reset filters')+button('quickOpen','Quick sell…')+'</div>'+
      (v.moreFilters?'<div class="gearOptions labelledOptions"><label>Rarity'+select('rarityFilter',{all:'All rarities',...qualities},v.rarityFilter)+'</label><label>Status'+select('ownership',{all:'All items',worn:'Equipped (any PenPen)',unworn:'Not equipped',protected:'Protected',sellable:'Quick-sell eligible'},v.ownership)+'</label></div><form class="bagSearch" data-bag-search><label for="bagQuery">Search items</label><div><input id="bagQuery" name="query" maxlength="80" type="search" value="'+escapeHTML(v.query)+'" placeholder="Name, level, ID"><button type="submit">Search</button></div></form>':'')
    cells=list.map(i=>{const name=itemName(i)+' #'+i.id+' · '+qualities[i.quality]+' · Lv. '+i.level;const refs=references(s,i);const mark=refs.includes(s.id)?'Equipped':refs.length?'On others':!eligible(s,i)?'Locked':quickSellProtected(s,i)?'Protected':'';return '<button class="bagSlot rarity'+i.quality+'" data-do="gear:pick:'+i.id+'" aria-label="'+name+(mark?' · '+mark:'')+(mark!=='Protected'&&quickSellProtected(s,i)?' · Protected':'')+'" title="'+name+'" aria-pressed="'+(i.id===v.selected)+'">'+img(artKey(i))+(mark?'<span class="slotMark">'+mark+'</span>':'')+'<span class="bagItemName">'+itemName(i)+'</span><small class="bagItemMeta">'+rarity(i)+' · Lv '+compact(i.level)+'</small>'+(i.stars?'<span class="bagStars">★ '+i.stars+'</span>':'')+'</button>'}).join('')
    detail=workshop(s,o,v)
  }
  const countText=potions?count+' supply stacks':count+' / '+s.gear.length+' items'
  const activeFilter=v.filter!=='all'||v.rarityFilter!=='all'||v.ownership!=='all'||v.query
  const tools=potions?'<div class="bagMeta">'+countText+'</div>':
    '<details class="bagTools"><summary>Filters &amp; sort'+(activeFilter?' •':'')+' · '+countText+'</summary>'+options+'</details>'
  const list=tabs+(!potions&&v.quickOpen?quickPanel(s,v):tools+
      '<div class="itemGridScroll"><div class="itemGrid">'+cells+'</div>'+(!count?'<div class="bagEmpty">'+(potions?'No supplies.':activeFilter?'No matching equipment. Try resetting filters.':'No equipment in the bag.')+'</div>':'')+'</div>')
  return manage(s,v,'bag','<div class="inventoryGridLayout manageLayout bagUI"><section class="bagLeft gearBrowse" data-grid="'+escapeHTML([v.bagTab,v.filter,v.sort,v.rarityFilter,v.ownership,v.query,v.quickOpen].join(':'))+'">'+list+'</section><section class="workbench inventoryDetails" data-detail="'+v.bagTab+':'+(potions?v.supply:v.selected+':'+v.tab)+'">'+backToList(potions?'Supplies':'Inventory')+detail+'</section></div>')

}
export function gearStore(g,receipt=''){
  const {s,vendor}=g
  if(!['weapon','clothing','bags','craft'].includes(vendor))return ''
  // v43.11: Travel PenPen's Bags shop — the four pack bags only, from
  // bagShop(); the buy index matches operate()'s 'bags' stock.
  // v56.27: the airport Craft PenPens stock craftShop() — Level 300
  // gear at standard prices; the buy index matches operate()'s
  // 'craft' stock.
  const description=vendor==='bags'?'Airport-exclusive Bags · mobility & farming · equip once for all PenPens':vendor==='craft'?'Level 300 equipment · the airport craft standard · equip once for all PenPens':vendor==='weapon'?'Shared weapons · equip once for all PenPens':'Shared clothing & accessories · equip once for all PenPens'
  const stock=vendor==='bags'?bagShop():vendor==='craft'?craftShop():shop(s)
  const rows=stock.map((t,i)=>!sellsGear(vendor,t)?'':'<div class="stockGear">'+img(artKey(t))+
    '<div>Lv. '+compact(t.level)+' · '+itemName(t)+'<small>'+summary(baseStats(t))+'</small></div>'+
    button('buy:'+i,compact(price(t))+' Tuna',s.tuna<price(t))+'</div>').join('')
  return '<div class="gearUI"><h3>'+description+'</h3>'+(receipt?'<p class="receipt" role="status">'+receipt+'</p>':'')+rows+
    '<div class="menu">'+button('inventory','View inventory')+'<button data-do="gear">View equipment</button><button data-do="resume">Leave shop</button></div></div>'
}
export function gearInput(g,v,action,value){
  if(action==='sell'&&!v.confirm)return
  const previous=v.quickPreview
  v.message='';v.confirm=false;v.quickPreview=null
  if(action==='list'){v.view='list'}
  else if(action==='moreFilters'){v.moreFilters=!v.moreFilters}
  else if(action==='clearFilters'){resetFilters(v);v.view='list'}
  else if(action==='bagTab'){
    v.bagTab=value==='potions'?'potions':'equipment';v.tab='item';v.quickOpen=false;v.view='list'
  }else if(['browse','slot','inventory'].includes(action)){
    resetFilters(v);v.view='list';v.bagTab='equipment';v.filter=action==='slot'?value:'all';if(action!=='inventory')v.selected=null;v.tab='item';v.quickOpen=false;v.picks=[]
  }else if(action==='supply'){v.supply=value;v.view='detail'}
  else if(action==='quickOpen'){v.quickOpen=true;v.view='list'}
  else if(action==='quickCancel'){v.quickOpen=false}
  else if(action==='quickPreview'){
    v.quickPreview=quickSellQuote(g.s,filters(v));if(!v.quickPreview)v.message='Invalid level range'
  }else if(action==='quickConfirm'){
    if(!previous)return
    const result=g.gearAction('quickSell',null,[filters(v),previous])
    v.message=result?.message||'Sale unavailable; preview again.';if(result)v.quickOpen=false
  }else if(action==='pick'){v.selected=Number(value);v.tab='item';v.view='detail';v.quickOpen=false;v.picks=[]}
  else if(action==='tab'&&['item','scrolls','stars','potential'].includes(value))v.tab=value
  else if(action==='pickStat'){const picks=v.picks||(v.picks=[]);if(picks.length<3)picks.push(value)}
  else if(action==='clearPicks'){v.picks=[]}
  else if(action==='targeted'){
    const result=g.gearAction('targeted',v.selected,[v.picks||[]])
    v.message=result?.message||'Action unavailable'
    if(result)v.picks=[]
  }
  else if(action==='confirm')v.confirm=true
  else if(action!=='cancel'){
    const result=g.gearAction(action,action==='buy'?Number(value):v.selected,[v.key,v.strength,v.grade])
    v.message=result?.message||'Action unavailable'
    if(action==='buy'&&result){v.selected=result.item.id;v.tab='item';v.bagTab='equipment'}
    if(action==='sell'&&result){v.selected=null;v.view='list'}
  }
}
