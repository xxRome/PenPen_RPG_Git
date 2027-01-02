import {compact} from '../core/numbers.js'
import {SELL_RATE} from './gear.js'
import {DUTY_FREE_BUFF_SECONDS} from '../world/t3.js'
// Prices are in Tuna. Tiers determine unlocks and restoration, independently
// of which action the player assigns to a stack.
const dishes=['Kaya Toast','Big Pau','Curry Puff','Cai Png','Nasi Lemak','Prata',
  'Butter Chicken','Chicken Rice','Roasted Pork Rice','Laksa','Bak Kut Teh']
// v56.27 (xxRome, SG catalogue standard): the drinks list is now
// EXPLICIT — id, level and pic are pinned per drink because eight
// drinks were removed (Teh C Kosong, Kopi C Kosong, Teh C Kosong
// Peng, Kopi C Kosong Peng, Bandung, Lime Soda, Cola, Brown Sugar
// Milk Tea — old ids d6/d7/d15/d16/d18/d21/d22/d23). Survivors keep
// their existing ids, pics and level unlocks, so a legacy save's
// stock of a surviving drink is untouched; stock of a removed id
// simply vanishes on load (restoreBag rebuilds stock from the
// catalogue — xxRome ruled: no refund, no conversion). Teh O is
// flat 150 MP; the rest run 10% -> 80% MP in +5% steps at the ruled
// price rate of 1% = 2 Tuna (the two flat starters cost 10T).
const drinks=[
  ['d0','Teh O','d0',1,{flat:150,price:10}],['d1','Kopi O','d1',1,{pct:10}],['d2','Teh','d2',2,{pct:15}],
  ['d3','Kopi','d3',4,{pct:20}],['d4','Teh C','d13',6,{pct:25}],['d5','Kopi C','d14',8,{pct:30}],
  ['d8','Milo','d12',14,{pct:35}],['d9','Teh O Peng','d4',16,{pct:40}],['d10','Kopi O Peng','d5',18,{pct:45}],
  ['d11','Teh Peng','d6',20,{pct:50}],['d12','Kopi Peng','d7',22,{pct:55}],['d13','Teh C Peng','d8',24,{pct:60}],
  ['d14','Kopi C Peng','d9',26,{pct:65}],['d17','Milo Peng','d10',32,{pct:70}],
  ['d19','Sugar Cane Juice','f12',36,{pct:75}],['d20','Ice Lemon Tea','f13',38,{pct:80}]
]
export const catalogue=[
  // v56.27: Kaya Toast stays flat 150 HP at 10T; the other foods run
  // 10% -> 55% HP in +5% steps at 1% = 2 Tuna (20T..110T). Level
  // unlocks unchanged.
  ...dishes.map((name,i)=>({id:'f'+i,name,pic:'f'+i,resource:'hp',
    level:i<2?1:3*(i-1),...(i===0?{flat:150,price:10}:{pct:5+5*i,price:2*(5+5*i)})})),
  ...drinks.map(([id,name,pic,level,rest])=>({id,name,pic,resource:'mp',level,
    ...(rest.flat!=null?{flat:rest.flat,price:rest.price}:{pct:rest.pct,price:2*rest.pct})})),
  // v43.11 (T3 pack §3): the DFS PenPen's airport-exclusive premium
  // elixir — sold ONLY at the DFS shop in Changi Airport T3 (the
  // buy path and the shop lists both gate on the 'dfs' vendor), full
  // HP restore. Appended last so every existing catalogue index, stock
  // key and save is untouched.
  {id:'x0',name:'Duty-Free Grand Elixir',pic:'x0',resource:'hp',price:1000,level:200,pct:100,dfsOnly:true}, // v44.01: price 900 -> 1000 (xxRome correction 2026-12-25)
  // v56.27 (xxRome, airport shop cleanup): the v45.00 themed menus
  // (39 items, implementation balance calls) are REPLACED by the
  // Local Kitchen standard — exactly 6 items per country (3 HP foods
  // + 3 MP drinks on a 30/60/90 ladder), sold at the hub Local
  // Kitchen (vendor 'kitchen-<cc>') at the LOCKED base prices
  // 300/600/900 and at the country's airport Food/Drinks NPC (the
  // `shop` vendor) at 1.5x (450/900/1,350 — the markup lives in
  // game.js price(), so the catalogue price is the kitchen price and
  // the v56.24 sell-back stays 35% of it everywhere). Every item has
  // its own dedicated icon (xxRome's rule: no borrowed f/d pool
  // icons). Dishes that continue from the old menus keep their old
  // catalogue ids (Bibimbap a0, Kimchi Jiggae a1 — renamed from
  // Jjigae on xxRome's spelling, Tteokbokki a2, Sushi Set a12,
  // Tonkotsu Ramen a15, Ceremonial Matcha a18, Sencha a19, Nasi
  // Kandar a27, Roti Canai a28 — renamed from Roti Canai Set,
  // Penang White Coffee a35, Nigiri Plate a14 — renamed from Salmon
  // Nigiri Plate), so their stock carries over; the genuinely new
  // items take fresh ids a39+, and every other old airport item's
  // stock vanishes on load via restoreBag, like the removed SG
  // drinks. Level stays 200 for all 18 (source chat proposal).
  ...[
    ['a28','Roti Canai','roti-canai','hp',30,'pen-nasikandar','my'],
    ['a27','Nasi Kandar','nasi-kandar','hp',60,'pen-nasikandar','my'],
    ['a39','Assam Laksa','assam-laksa','hp',90,'pen-nasikandar','my'],
    ['a40','Bandung Ais','bandung-ais','mp',30,'pen-cendol','my'],
    ['a35','Penang White Coffee','penang-white-coffee','mp',60,'pen-cendol','my'],
    ['a41','Teh Tarik','teh-tarik','mp',90,'pen-cendol','my'],
    ['a2','Tteokbokki','tteokbokki','hp',30,'icn-kfood','kr'],
    ['a0','Bibimbap','bibimbap','hp',60,'icn-kfood','kr'],
    ['a1','Kimchi Jiggae','kimchi-jiggae','hp',90,'icn-kfood','kr'],
    ['a42','Banana Milk','banana-milk','mp',30,'icn-bingsu','kr'],
    // v56.29 (xxRome, Duty Free amendment): Soju LEAVES the KR
    // drinks menu (it is a Duty Free buff item now, below); Mango
    // Bingsu is the new KR 60% drink and Sikhye moves 60 -> 90%.
    ['a46','Mango Bingsu','mango-bingsu','mp',60,'icn-bingsu','kr'],
    ['a43','Sikhye','sikhye','mp',90,'icn-bingsu','kr'],
    ['a14','Nigiri Plate','nigiri-plate','hp',30,'hnd-sushi','jp'],
    ['a12','Sushi Set','sushi-set','hp',60,'hnd-sushi','jp'],
    ['a15','Tonkotsu Ramen','tonkotsu-ramen','hp',90,'hnd-sushi','jp'],
    ['a19','Sencha','sencha','mp',30,'hnd-tea','jp'],
    // v56.29: Sake LEAVES the JP drinks menu (Duty Free buff item
    // below); Melon Soda is the new JP 60% drink and Ceremonial
    // Matcha moves 60 -> 90%.
    ['a47','Melon Soda','melon-soda','mp',60,'hnd-tea','jp'],
    ['a18','Ceremonial Matcha','ceremonial-matcha','mp',90,'hnd-tea','jp'],
    // v57.04 (xxRome, Taiwan expansion): Taiwan's locked Step 3
    // kitchen menu on the same 30/60/90 ladder and base prices,
    // fresh ids a49+ (a48 is Tiger Beer), dedicated pack icons.
    ['a49','Gua Bao','gua-bao','hp',30,'tpe-beefnoodle','tw'],
    ['a50','Lu Rou Fan','lu-rou-fan','hp',60,'tpe-beefnoodle','tw'],
    ['a51','Beef Noodle Soup','beef-noodle-soup','hp',90,'tpe-beefnoodle','tw'],
    ['a52','Winter Melon Tea','winter-melon-tea','mp',30,'tpe-bubbletea','tw'],
    ['a53','Papaya Milk','papaya-milk','mp',60,'tpe-bubbletea','tw'],
    ['a54','Bubble Milk Tea','bubble-milk-tea','mp',90,'tpe-bubbletea','tw'],
    // v58.00 (xxRome, China expansion): China's locked Step 3
    // kitchen menu on the same 30/60/90 ladder and base prices,
    // fresh ids a55+, dedicated pack icons.
    ['a55','Xiaolongbao','xiaolongbao','hp',30,'pvg-pekingduck','cn'],
    ['a56','Mapo Tofu Rice','mapo-tofu-rice','hp',60,'pvg-pekingduck','cn'],
    ['a57','Peking Duck','peking-duck','hp',90,'pvg-pekingduck','cn'],
    ['a58','Soy Milk','soy-milk','mp',30,'pvg-baijiu','cn'],
    ['a59','Chrysanthemum Tea','chrysanthemum-tea','mp',60,'pvg-baijiu','cn'],
    ['a60','Baijiu','baijiu','mp',90,'pvg-baijiu','cn']
  ].map(([id,name,pic,resource,pct,shop,kitchen])=>({id,name,pic,resource,price:pct*10,level:200,pct,shop,kitchen})),
  // v58.01 (xxRome): Moutai joins the shared Duty Free catalogue
  // below as its FOURTH item — xxRome ruled every Duty Free store
  // sells the exact same things, so it is NOT a PVG-only item: the
  // one 'dutyfree' list serves PEN / ICN / HND / TPE / PVG alike.
  // Price 50,000 Tuna (the china-expansion spec candidate, adopted
  // with the name ruling); buff = Base Damage +5% for 300s, folded
  // into baseDamage's % layer in game.js via t3.js. Fresh id a61
  // (a60 is Baijiu); icon derived from the baijiu porcelain icon
  // with a red label band added (see the v58.01 ship report).
  // v56.29 (xxRome, Duty Free amendment): the Duty Free PenPens at
  // PEN / ICN / HND sell exactly these three alcohol items — a NEW
  // alcohol-only shop (vendor 'dutyfree'), NOT the old DFS catalogue
  // reseller, so they never enter the T3 DFS list. They are bag
  // consumables: bought into stock, assignable to the MP supply
  // slots (Ctrl / E, like MP pots) and rebindable in Controls;
  // drinking one starts its 300s buff (timers in world/t3.js).
  // Prices RULED by xxRome: Tiger Beer 10,000 · Soju 15,000 ·
  // Sake 30,000 Tuna. Soju (a44) and Sake (a45) keep their v56.27
  // ids and dedicated icons — only their effect changes (MP drink
  // -> buff), so existing bag stock simply becomes the buff
  // version with no migration. Item level Lv200 (source chat
  // proposal, built as proposed). Sell-back is the standard
  // v56.24 rule: 35% of catalogue via supplySellPrice (the spec
  // is silent, so the one shared rate applies like every supply).
  {id:'a48',name:'Tiger Beer',pic:'tiger-beer',resource:'mp',price:10000,level:200,shop:'dutyfree',buff:'beer',
   buffLabel:'Regen +40% max HP / 3s · 5 min',note:'Duty Free buff drink: regenerates +40% of max HP every 3 seconds for 5 minutes.'},
  {id:'a44',name:'Soju',pic:'soju',resource:'mp',price:15000,level:200,shop:'dutyfree',buff:'soju',
   buffLabel:'Crit Rate +15pp · 5 min',note:'Duty Free buff drink: +15 percentage points Critical Rate for 5 minutes.'},
  {id:'a45',name:'Sake',pic:'sake',resource:'mp',price:30000,level:200,shop:'dutyfree',buff:'sake',
   buffLabel:'CDR +10pp · 5 min',note:'Duty Free buff drink: +10 percentage points Cooldown Reduction for 5 minutes.'},
  {id:'a61',name:'Moutai',pic:'moutai',resource:'mp',price:50000,level:200,shop:'dutyfree',buff:'moutai',
   buffLabel:'Base Damage +5% · 5 min',note:'Duty Free buff drink: +5% Base Damage for 5 minutes.'}
]
export const items=Object.fromEntries(catalogue.map(item=>[item.id,item]))
export const recoveryLabel=item=>item.buff?item.buffLabel:item.flat!=null?`${item.flat} ${item.resource.toUpperCase()}`:`${item.pct}% ${item.resource.toUpperCase()}`
// v56.24 (xxRome): supplies sell back at the game's one sell rate
// (SELL_RATE in gear.js — the same 35% gear uses) off the CATALOGUE
// price: an item bought at the DFS shop's 25% discount still sells
// at 35% of catalogue, never 35% of the discounted price.
export const supplySellPrice=item=>Math.floor(item.price*SELL_RATE)
// Sell All quote (v56.24): every stocked stack whose id is NOT
// assigned to one of the four supply slots (s.slots). Assignments
// reference the id, so an assigned item's WHOLE stack is kept; the
// per-item sell ignores assignments. (The spare shortcut pins in the
// Controls panel are browser preferences outside the save — they
// read stock live and simply show × 0, exactly like using the last
// unit — so they are not part of this quote.)
export function sellAllQuote(s){
  const ids=catalogue.filter(item=>(s.stock?.[item.id]||0)>0&&!(s.slots||[]).includes(item.id)).map(item=>item.id)
  return {ids,units:ids.reduce((n,id)=>n+s.stock[id],0),total:ids.reduce((n,id)=>n+supplySellPrice(items[id])*s.stock[id],0)}
}
export const starter=['f0','d0','f1','d1']
export const stockDefault={f0:50,d0:50,f1:10,d1:10}
export function restoreBag(s){
  s.stock=Object.fromEntries(catalogue.map(({id})=>{
    const n=s.stock==null?(stockDefault[id]??0):(s.stock[id]??0)
    return [id,Number.isSafeInteger(n)&&n>=0?n:0]
  }))
  const slots=starter.map((id,i)=>{
    const choice=s.slots?.[i]
    return typeof choice==='string'&&Object.hasOwn(items,choice)&&items[choice].resource===items[id].resource?choice:id
  })
  for(const i of [2,3])if(slots[i]===slots[i-2])slots[i]=slots[i]===starter[i]?starter[i-2]:starter[i]
  s.slots=slots
}
export function consume(g,id){
  const s=g.s,item=items[id],p=g.player
  if(!item||!Object.hasOwn(items,id)||g.status!=='play')return false
  // v56.29: Duty Free buff drinks — no HP/MP restore and no
  // full-bar gate; drinking starts (or refreshes — never stacks)
  // the item's 300s buff timer on s.airportBuffs, the Kopi/Lounge
  // duration-seconds pattern.
  if(item.buff){
    if(!s.stock[id]){g.cue('Out of '+item.name+' · Open inventory');return false}
    s.stock[id]--
    if(!s.airportBuffs)s.airportBuffs={}
    s.airportBuffs[item.buff]=DUTY_FREE_BUFF_SECONDS
    g.effects.push({kind:'snack',icon:'item-'+item.pic,drink:true,dir:p.dir,max:1.05,life:1.05})
    g.cue(item.name+' · '+item.buffLabel)
    g.emit('heal');g.emit('save')
    return true
  }
  const {resource,name,pct,pic,flat}=item,max=resource==='hp'?g.maxHP:g.maxMP
  if(!s.stock[id]){g.cue('Out of '+name+' · Open inventory');return false}
  if(s[resource]>=max){g.cue(resource.toUpperCase()+' already full');return false}
  const gain=Math.min(max-s[resource],flat??Math.ceil(max*pct/100))
  s.stock[id]--
  if(resource==='hp')g.heal(s.id===4?(flat??Math.ceil(max*pct/100)):gain)
  else{s.mp+=gain;g.float(p.x,p.y-130,'+'+compact(Math.ceil(gain))+' MP','#94eaff')}
  g.effects.push({kind:'snack',icon:'item-'+pic,drink:resource==='mp',dir:p.dir,max:1.05,life:1.05})
  g.emit('heal');g.emit('save')
  return true
}
// Keep old counts by item. Only the first three maps existed in v1.
export function migrate(s){
  if(s?.version!==1)return s
  const remap=[0,2,3]
  const stops={}
  for(const [i,stop] of Object.entries(s.stops||{}))if(remap[i]!=null)stops[remap[i]]=stop
  const stage=remap[s.stage]??0
  // Hougang Central was added after these players had already passed it.
  if(stage>0||s.farthest>0)stops[1]={cleared:[],found:[],opened:[],bossHP:null}
  const stock={f0:s.snacks??2,d15:s.tonics??3,d1:s.mana??4,f4:s.meals??1,f1:3}
  return {...s,stage,version:2,stops,stock,farthest:remap[s.farthest]??stage,won:false,
    x:s.won?4450:s.x}
}
