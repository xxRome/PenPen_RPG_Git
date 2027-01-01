import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {spell,unlock,rank} from '../dist/js/progression/progression.js'
import {mobility} from '../dist/js/progression/classes.js'
import {basicComboText,slotComboText} from '../dist/js/ui/hotbar.js'
import {stages} from '../dist/js/world/network.js'
import {blankStop} from '../dist/js/world/journey.js'

const levels=[1,9,10,19,20,29,30,49,50,59,60,79,80,99,100,149,150]
const ladder=[1,10,20,50,80,100,150]
const unlocks=[10,20,20,20,30,60,1,10]
function arena(id,lv,dir){
 const g=new Adventure(null,()=>{},()=>.99)
 g.ensureLevel(lv);g.select(id);g.s.sharedBuild.learned={0:lv,1:lv,2:lv,3:lv,4:lv,5:lv,6:lv};g.s.mp=5000 // skill-numbers rework: max Skill Lv
 Object.assign(g.player,{x:1400,y:0,grounded:true,dir,immune:20})
 g.patrol=g.loot=()=>{}
 g.enemies=[{...g.enemies[0],x:1400+dir*100,y:0,base:0,w:52,hp:1e12,max:1e12}]
 return g
}
test('Sengkang boss requires the quota but no combo, even on an old incomplete save',()=>{
 const stage=stages.findIndex(z=>z?.bg==='sengkang'),zone=stages[stage]
 const {s}=arena(0,10,1)
 Object.assign(s,blankStop(),{stage,level:10,killCount:zone.target-1,lessonDone:false})
 const g=new Adventure(s,()=>{},()=>.99)
 assert.equal(g.zone.bg,'sengkang')
 assert.ok(!g.enemies.some(m=>m.boss))
 g.s.killCount=zone.target;g.addBoss()
 assert.ok(g.enemies.some(m=>m.boss))
})
test('all nine classes share the unlock and tier boundaries, including levels between rungs',()=>{
 for(let id=0;id<9;id++){
  const {s}=arena(id,1,1)
  for(let level=1;level<=200;level++){
   s.level=level
   assert.equal(mobility(s).ready,level>=10)
   for(let i=0;i<7;i++){
    const start=unlocks[i]
    assert.equal(unlock(i),start)
    assert.equal(rank(s,i),Number(level>=start)+ladder.filter(x=>x>start&&x<=level).length)
   }
  }
 }
})
test('all skills at boundaries, cast gates and next-step counters',()=>{
 for(let id=0;id<9;id++)for(const lv of levels)for(let i=0;i<8;i++){
  const dir=lv%2?1:-1,g=arena(id,lv,dir),key=[id,lv,i].join('/')
  const max=i===7?0:spell(g.s,i).comboSteps?.length||0
  const badge=()=>i===6?basicComboText(g):slotComboText(g,i)
  const ready=lv>=unlocks[i]
  if(i!==7)assert.equal(badge(),ready&&max>1?'1/'+max:'',key)
  if(i===6)g.attack();else if(i===7)g.mobility({right:dir===1,left:dir===-1});else if(i===2){g.attack();g.step(1/60,{})}else g.special(i) // v57.00: B auto-casts off the attack pulse — one step lets the trigger fire it
  assert.equal(i===2?g.skillCD[2]>0:(g.s.mp<5000||g.player.attack>0||g.player.motion!=null),ready,key) // v57.00: B's cast signal is its running 8s cooldown
  if(!ready)continue
  for(let k=0;k<300;k++){
   g.step(1/60,{})
   if(k===4&&max>1)assert.equal(badge(),'2/'+max,key)
  }
  assert.ok(Number.isFinite(g.player.x+g.player.y+g.s.mp+g.s.hp),key)
  if(max>1)assert.equal(badge(),'1/'+max,key)
  if([0,1,2,5,6].includes(i))assert.ok(g.enemies[0].hp<1e12,key)
 }
})
test('attacks cover the centre and rear half of each body in either direction',()=>{
 for(let id=0;id<9;id++)for(const slot of [6,0,1,2,5])for(const dir of [-1,1])for(const frac of [0,.5]){
  // v38.16 (pack §3, round 30): Ah Pen's X is a forward zone — its rear
  // edge sits 20px ahead of the caster by the pack's zone-centre
  // formula, so a mob on the rear half of his body is outside the rain
  // by design (the deleted dive volley used to cover it via 900px
  // eligibility). Flagged to xxRome with the v38.16 report.
  if(id===0&&slot===0&&frac===.5)continue
  // v38.19 (pack §6): Bed Drop's nearest fall lands 130px out with a
  // 96px width — a mob standing on Penman's body is between the falls
  // by the pack's bilateral geometry, in either direction.
  if(id===4&&slot===2)continue
  // v38.29 (pack §2.4): Big Splash's select zone is forward with only a
  // 10px rear bleed and the leap always travels forward — a mob on the
  // rear half of Pengu's body is not a B target by the pack's geometry.
  if(id===6&&slot===2&&frac===.5)continue
  const g=arena(id,150,dir),m=g.enemies[0]
  m.x=g.player.x-dir*g.hero.width*frac
  if(slot===6||slot===2)g.attack();else g.special(slot) // v57.00: slot 2 fires via the attack pulse during the steps below — its four-direction box covers the body in either direction
  for(let k=0;k<300;k++)g.step(1/60,{})
  assert.ok(m.hp<1e12,[id,slot,dir,frac].join('/'))
 }
})
import {readFileSync} from 'node:fs'
import {skillTitle,tierOf} from '../dist/js/progression/tiers.js'
import {skillArt} from '../dist/js/ui/icons.js'
test('all 72 skill icons map to distinct WebPs and unlocked titles use the shared Roman tier',()=>{
 const files=new Set()
 for(let id=0;id<9;id++){
  const {s}=arena(id,1,1)
  for(let slot=0;slot<8;slot++){
   const file='assets/icons/abilities/'+id+'-'+slot+'.webp'
   assert.ok(skillArt(id,slot).includes(file))
   const bytes=readFileSync(new URL('../dist/'+file,import.meta.url))
   assert.equal(bytes.toString('ascii',8,12),'WEBP')
   files.add(bytes.toString('base64'))
   for(const lv of levels){
    s.level=lv
    const name=slot===7?mobility(s).name:spell(s,slot).name
    const title=skillTitle(name,lv,lv>=unlocks[slot])
    assert.ok(!/undefined|NaN/.test(title))
    assert.equal(title.match(/ ([IV]+)$/)?.[1],lv<unlocks[slot]?undefined:['I','II','III','IV','V','VI','VII'][tierOf(lv)-1])
   }
  }
 }
 assert.equal(files.size,72)
})
