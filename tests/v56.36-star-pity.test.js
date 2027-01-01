import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {template,createGear,operate,maxPoints,maxStars,starQuote,starPityThreshold,findGear} from '../dist/js/progression/gear.js'
import {STAR_PITY,STAR_TIERS} from '../dist/js/progression/gear-numbers.js'
import {workshop,gearState} from '../dist/js/ui/gear-panel.js'
const fresh=level=>{const g=new Adventure(null);g.ensureLevel(level);g.s.tuna=1e9;g.s.pien=1000;return g}
const clone=structuredClone
const add=(s,slot,level,quality=0)=>createGear(s,template(slot,null,level,quality))
// A star-ready item: all Scroll Points spent (stars require available==0).
const starReady=(s,level,stars)=>{const o=add(s,0,level);o.spent=maxPoints(o);o.stars=stars;return o}

test('v56.36 threshold table: STAR_PITY is ceil(1/chance) of STAR_TIERS, and starQuote returns it',()=>{
 assert.deepEqual(STAR_PITY,[[3,1],[5,2],[10,2],[15,3],[20,5],[25,10],[30,20],[Infinity,50]])
 for(const [end,,chance] of STAR_TIERS){
   const t=STAR_PITY.find(([e])=>e===end)[1]
   assert.equal(t,Math.ceil(1/chance))
 }
 // The table xxRome ruled: 100% -> 1, 80% -> 2, 60% -> 2, 40% -> 3,
 // 20% -> 5, 10% -> 10, 5% -> 20, 2% -> 50 (keyed by the star attempted).
 for(const [stars,pity] of [[0,1],[2,1],[3,2],[4,2],[5,2],[9,2],[10,3],[14,3],[15,5],[19,5],[20,10],[24,10],[25,20],[29,20],[30,50],[82,50]]){
   assert.equal(starQuote({level:1000,stars}).pity,pity,'star '+(stars+1))
   assert.equal(starPityThreshold(stars+1),pity)
 }
})

test('v56.36 full pity cycle at the 5% star: 19 paid failures rise Pity N of 20, the 20th succeeds without rolling, counter resets, Tuna charged on every attempt',()=>{
 const {s}=fresh(400),o=starReady(s,400,25) // attempting star 26: 5% chance, threshold 20
 const cost=starQuote(o).cost,prior=s.tuna
 let rolls=0
 const failRng=()=>{rolls++;return .99} // .99 >= .05: the roll always fails
 for(let i=1;i<20;i++){
   const r=operate(s,'star',o.id,[],failRng)
   assert.equal(r.message,'Failed · All stars retained · Pity '+i+' of 20')
   assert.equal(o.stars,25);assert.equal(o.starPity,i)
 }
 const r=operate(s,'star',o.id,[],failRng)
 assert.equal(r.message,'Success · 26 stars · Pity guarantee')
 assert.equal(o.stars,26);assert.equal(o.starPity,0)
 assert.equal(rolls,19) // the pitied attempt never rolled
 assert.equal(s.tuna,prior-20*cost) // every attempt paid, including the pitied one
})

test('v56.36 rolled success resets starPity too',()=>{
 const {s}=fresh(400),o=starReady(s,400,25)
 o.starPity=7
 const r=operate(s,'star',o.id,[],()=>0) // roll succeeds at once
 assert.equal(r.message,'Success · 26 stars')
 assert.equal(o.stars,26);assert.equal(o.starPity,0)
})

test('v56.36 createGear defaults starPity to 0; old saves restore to 0; restore caps at next-star threshold - 1',()=>{
 const {s}=fresh(400)
 const o=starReady(s,400,25)
 assert.equal(o.starPity,0)
 // Old save: the field is simply absent.
 delete o.starPity
 const restored=findGear(new Adventure(clone(s)).s,o.id)
 assert.equal(restored.starPity,0)
 // A forged/excess count is capped at threshold - 1 (20 - 1 at the 5% star).
 const p=starReady(s,400,25);p.starPity=999
 assert.equal(findGear(new Adventure(clone(s)).s,p.id).starPity,19)
 // A count at the cap survives untouched.
 const q=starReady(s,400,25);q.starPity=19
 assert.equal(findGear(new Adventure(clone(s)).s,q.id).starPity,19)
 // At the star cap there is no next star: the count restores to 0.
 const capped=starReady(s,400,maxStars({level:400}));capped.starPity=12
 assert.equal(findGear(new Adventure(clone(s)).s,capped.id).starPity,0)
})

test('v56.36 star pity and Potential pity are independent systems',()=>{
 const {s}=fresh(150),o=starReady(s,150,10)
 assert.ok(operate(s,'reveal',o.id,[],()=>0)) // Potential revealed, o.pity live
 o.starPity=1;o.pity=2 // star 11 is the 40% tier: threshold 3, so one failure cannot pity yet
 // A star failure moves starPity only.
 assert.match(operate(s,'star',o.id,[],()=>.99).message,/Failed/)
 assert.equal(o.starPity,2);assert.equal(o.pity,2)
 // A Potential tier failure moves o.pity only.
 assert.ok(operate(s,'tier',o.id,[],()=>.99))
 assert.equal(o.pity,3);assert.equal(o.starPity,2)
})

test('v56.36 Stars tab shows pity progress and the corrected fine print',()=>{
 const {s}=fresh(400),o=starReady(s,400,25)
 o.starPity=7
 const html=workshop(s,o,{...gearState(),tab:'stars'})
 assert.match(html,/Pity · 7 of 20 · Success guaranteed in 13 attempts at most\./)
 assert.match(html,/No destruction or downgrade/)
 assert.doesNotMatch(html,/No destruction, downgrade or guaranteed success/)
})
