// Reproducible moving-map smoke benchmark: fixed level, Common weapon, balanced AP,
// no SP or enhancement; active rotation, nearest-lane navigation and plentiful potions.
// It is not a human playtest and does not measure reaction time or UI latency.
import {Adventure} from '../dist/js/core/game.js'
import {createGear,template,bracket} from '../dist/js/progression/gear.js'
import {stages,layout,dice} from '../dist/js/core/data.js'
import {blankStop} from '../dist/js/world/journey.js'
import {spell,unlock} from '../dist/js/progression/progression.js'
const results=[]
const seconds=Number(process.argv[2])||90
for(const stage of [9,1,7,33,20,45,46,61]){
 for(let id=0;id<9;id++){
  const zone=stages[stage],level=zone.level
  let g=new Adventure(null,()=>{},dice(151+id))
  g.ensureLevel(level);g.select(id)
  g.s.sharedBuild.stats=Array(5).fill(level-1)
  const w=createGear(g.s,template(0,null,bracket(level),0))
  for(const p of g.s.profiles)p.kit[0]=w.id
  Object.assign(g.s,blankStop(),{stage,x:405,y:0,xp:0})
  g=new Adventure(g.s,()=>{},dice(151+id))
  g.s.hp=g.maxHP;g.s.mp=g.maxMP
  g.addBoss=()=>{};g.xp=()=>{}
  let equiv=0,regular=0,elite=0,prior=0,deaths=0
  const strike=g.strike.bind(g)
  g.strike=(m,...args)=>{const alive=m.hp>0;strike(m,...args);if(alive&&m.hp===0){equiv+=m.elite?2.4:1;regular+=!m.elite;elite+=!!m.elite}}
  const dt=1/30
  for(let frame=0;frame<seconds/dt;frame++){
   if(g.status==='down'){deaths++;g.revive()}
   if(g.s.hp<g.maxHP*.45){g.s.hp=Math.min(g.maxHP,g.s.hp+g.maxHP*.5)}
   if(g.s.mp<g.maxMP*.25)g.s.mp=Math.min(g.maxMP,g.s.mp+g.maxMP*.5)
   const p=g.player
   const alive=g.enemies.filter(m=>m.hp>0&&!m.reserved&&!m.boss)
   const same=alive.filter(m=>Math.abs(m.base-p.y)<80)
   const choose=(a)=>a.reduce((best,m)=>!best||Math.abs(m.x-p.x)+1.7*Math.abs(m.base-p.y)<Math.abs(best.x-p.x)+1.7*Math.abs(best.base-p.y)?m:best,null)
   let target=choose(same.filter(m=>Math.abs(m.x-p.x)<600))??choose(alive)
   const input={}
   if(target){
    let dx=target.x-p.x,dy=target.base-p.y
    if(Math.abs(dx)>8)p.dir=Math.sign(dx)
    const reach=spell(g.s,6).range*.75
    if(Math.abs(dx)>Math.min(180,reach))input[dx>0?'right':'left']=true
    if(dy< -80&&p.grounded){
     const next=g.map.platforms.filter(a=>a.y<p.y&&p.y-a.y<=330&&a.x<=p.x+30&&a.x+a.w>=p.x-30)
     if(next.length)g.jump()
     else {
      const ledges=g.map.platforms.filter(a=>a.y<p.y&&p.y-a.y<=330)
      if(ledges.length){
       const best=ledges.reduce((a,b)=>Math.abs(a.x+a.w/2-p.x)<Math.abs(b.x+b.w/2-p.x)?a:b)
       input.left=p.x>best.x+best.w/2;input.right=!input.left
      }
     }
    }else if(dy>80&&p.grounded)g.drop()
    if(!p.action&&!p.motion&&p.attack<=0){
     for(const slot of [3,4,5,2,0,1]){
      if(level<unlock(slot))continue
      const cd=slot?g.skillCD[slot]:g.cooldowns[id],h=spell(g.s,slot)
      if(cd>0||g.s.mp<h.mp||!h.move.stat&&Math.hypot(dx,dy)>h.range*.86)continue
      if(h.move.stat&&g.s.boosts[slot-3]>0)continue
      g.special(slot);if(p.attack>0)break
     }
     if(p.attack<=0&&Math.abs(dy)<100&&Math.abs(dx)<spell(g.s,6).range*.95)g.attack()
    }
   }
   g.step(dt,input)
  }
  results.push({stage,level,id,regular,elite,equiv:Math.round(equiv*60/seconds*100)/100,deaths})
 }
}
console.log(JSON.stringify(results))
