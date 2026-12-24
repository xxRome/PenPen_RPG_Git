import {compact} from '../core/numbers.js'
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
  {id:'x0',name:'Duty-Free Grand Elixir',pic:'x0',resource:'hp',price:1000,level:200,pct:100,dfsOnly:true} // v44.01: price 900 -> 1000 (xxRome correction 2026-12-25)
]
export const items=Object.fromEntries(catalogue.map(item=>[item.id,item]))
export const recoveryLabel=item=>item.flat!=null?`${item.flat} ${item.resource.toUpperCase()}`:`${item.pct}% ${item.resource.toUpperCase()}`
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
