import {compact} from '../core/numbers.js'
import {SELL_RATE} from './gear.js'
// Prices are in Tuna. Tiers determine unlocks and restoration, independently
// of which action the player assigns to a stack.
const dishes=['Kaya Toast','Big Pau','Curry Puff','Cai Png','Nasi Lemak','Prata',
  'Butter Chicken','Chicken Rice','Roasted Pork Rice','Laksa','Bak Kut Teh']
const drinks=[
  ['Teh O',0],['Kopi O',1],['Teh',2],['Kopi',3],['Teh C',13],['Kopi C',14],
  ['Teh C Kosong',15],['Kopi C Kosong',14],['Milo',12],
  ['Teh O Peng',4],['Kopi O Peng',5],['Teh Peng',6],['Kopi Peng',7],
  ['Teh C Peng',8],['Kopi C Peng',9],['Teh C Kosong Peng',8],['Kopi C Kosong Peng',9],
  ['Milo Peng',10],['Bandung',11],['Sugar Cane Juice','f12'],['Ice Lemon Tea','f13'],
  ['Lime Soda','f11'],['Cola','f14'],['Brown Sugar Milk Tea','f15']
]
export const catalogue=[
  ...dishes.map((name,i)=>({id:'f'+i,name,pic:'f'+i,resource:'hp',
    price:4+3*i,level:i<2?1:3*(i-1),...(i===0?{flat:150}:{pct:20+i*8})})),
  ...drinks.map(([name,pic],i)=>({id:'d'+i,name,pic:typeof pic==='string'?pic:'d'+pic,resource:'mp',
    price:3+2*i,level:Math.max(1,i*2-2),pct:8+i*4})),
  // v43.11 (T3 pack §3): the DFS PenPen's airport-exclusive premium
  // elixir — sold ONLY at the DFS shop in Changi Airport T3 (the
  // buy path and the shop lists both gate on the 'dfs' vendor), full
  // HP restore. Appended last so every existing catalogue index, stock
  // key and save is untouched.
  {id:'x0',name:'Duty-Free Grand Elixir',pic:'x0',resource:'hp',price:1000,level:200,pct:100,dfsOnly:true}, // v44.01: price 900 -> 1000 (xxRome correction 2026-12-25)
  // v45.00 (airports pack §2/§5): the international airports' local
  // menus — three items per themed PenPen shop, tagged with the
  // shop's vendor key (`shop`); game.js buy() sells a tagged item
  // ONLY at its own shop, and panels.js lists only the matching
  // shop's items there. The duty-free PenPens use the shared 'dfs'
  // vendor instead (whole catalogue, 25% off). Dish lists and
  // prices are implementation balance calls (pack §5 leaves them
  // open) — flagged in the v45.00 changelog. Appended last so every
  // existing catalogue index, stock key and save is untouched;
  // icons reuse the standard food/drink art.
  ...[
    ['icn-kfood','Bibimbap','f9','hp',420,45],['icn-kfood','Kimchi Jjigae','f10','hp',460,48],['icn-kfood','Tteokbokki','f5','hp',300,36],
    ['icn-bingsu','Patbingsu','f12','hp',380,40],['icn-bingsu','Mango Bingsu','f13','hp',440,44],['icn-bingsu','Injeolmi Bingsu','f14','hp',400,42],
    ['icn-craft','Celadon Tea','d13','mp',360,40],['icn-craft','Hanji Plum Candy','f2','hp',240,28],['icn-craft','Lacquer Box Lunch','f8','hp',560,52],
    ['icn-souvenir','Gat Hat Choco Pie','f3','hp',350,34],['icn-souvenir','Seoul Tower Pudding','f15','hp',420,40],['icn-souvenir','Lightstick Soda','d14','mp',300,36],
    ['hnd-sushi','Sushi Set','f9','hp',520,50],['hnd-sushi','Chirashi Don','f8','hp',480,47],['hnd-sushi','Salmon Nigiri Plate','f7','hp',440,44],
    ['hnd-ramen','Tonkotsu Ramen','f10','hp',460,48],['hnd-ramen','Shoyu Ramen','f6','hp',420,45],['hnd-ramen','Miso Butter Ramen','f11','hp',500,50],
    ['hnd-tea','Ceremonial Matcha','d12','mp',380,44],['hnd-tea','Sencha','d0','mp',240,30],['hnd-tea','Houjicha Latte','d15','mp',340,40],
    ['hnd-sweets','Mitarashi Dango','f2','hp',260,30],['hnd-sweets','Dorayaki','f1','hp',300,34],['hnd-sweets','Sakura Mochi','f14','hp',360,38],
    ['hnd-souvenir','Tokyo Banana Cake','f3','hp',390,38],['hnd-souvenir','Daruma Soda','d11','mp',280,34],['hnd-souvenir','Sakura Jelly Cup','f13','hp',330,36],
    ['pen-nasikandar','Nasi Kandar','f5','hp',380,44],['pen-nasikandar','Roti Canai Set','f1','hp',260,32],['pen-nasikandar','Murtabak','f4','hp',340,40],
    ['pen-cendol','Penang Cendol','f12','hp',280,34],['pen-cendol','Ais Kacang','f13','hp',320,38],['pen-cendol','Penang Rojak','f6','hp',300,36],
    ['pen-heritage','Nyonya Kuih Platter','f14','hp',360,40],['pen-heritage','Kuih Lapis','f15','hp',300,34],['pen-heritage','Penang White Coffee','d3','mp',260,32],
    ['pen-souvenir','Durian Cake','f3','hp',450,42],['pen-souvenir','Tambun Biscuits','f2','hp',240,28],['pen-souvenir','Nutmeg Juice','d10','mp',270,32]
  ].map(([shop,name,pic,resource,price,pct],i)=>({id:'a'+i,name,pic,resource,price,level:200,pct,shop}))
]
export const items=Object.fromEntries(catalogue.map(item=>[item.id,item]))
export const recoveryLabel=item=>item.flat!=null?`${item.flat} ${item.resource.toUpperCase()}`:`${item.pct}% ${item.resource.toUpperCase()}`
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
