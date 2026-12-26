// v49.18 — transparent platform tiers on international hubs (xxRome):
// all 11 hubs get SG-style 3-tier one-way platforms at 10% opacity;
// dungeon rooms keep the single-ledge rule.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {stages} from '../dist/js/world/network.js'
import {planeLayout,hubs} from '../dist/js/world/international.js'
import {ground,ledge} from '../dist/js/world/plane.js'
import {PLANE} from '../dist/js/progression/dungeon-numbers.js'

function hub(stage=1001){
  const g=new Adventure(null,()=>{},dice(3))
  Object.assign(g.s,{stage,x:1000,level:500,seed:43})
  g.recalculate();g.load();g.s.hp=g.maxHP;g.s.mp=g.maxMP
  return g
}
function position(g,x,z=.5){Object.assign(g.player,{x,y:ground(z),z,grounded:true,upper:false})}
function step(g,n,input={}){for(let i=0;i<n;i++)g.step(1/120,input)}
function settle(g){for(let i=0;i<240&&!g.player.grounded;i++)g.step(1/120)}

test('v49.18/v49.19: every hub has 3 even tiers (2 aligned columns), in service corridors, BFS-reachable',()=>{
  assert.equal(hubs.length,11)
  for(const h of hubs){
    const z=stages[h.hub]
    assert.ok(z.safeHub)
    const plats=planeLayout(z).platforms
    const tiers=[-300,-485,-670].map(y=>plats.filter(a=>a.y===y))
    // v49.19 (xxRome): exactly 2 per tier, equal width, same spans on
    // all three tiers — two aligned vertical columns, 6 per hub.
    assert.ok(tiers.every(t=>t.length===2),'hub '+h.hub+' exactly 2 per tier')
    const spans=y=>tiers[y].map(a=>a.x+':'+a.w).sort().join('|')
    assert.equal(spans(0),spans(1));assert.equal(spans(1),spans(2))
    assert.equal(plats.length,6)
    assert.ok(plats.every(a=>[-300,-485,-670].includes(a.y)))
    // v49.23 (xxRome): hub spans are LONG — exactly x 200-1800 and
    // 2200-3800 on every tier. They deliberately pass over node
    // columns; the v47 ±95px corridor clearance no longer applies
    // to hub platforms (dungeon clearance pins are untouched).
    assert.equal(spans(0),'200:1600|2200:1600','hub '+h.hub+' long spans')
    // BFS jump reachability (single jump rise 235, double 430 from ground, gap <= 200)
    const nodes=[{x:0,w:4000,y:0,ground:true},...plats]
    const seen=new Set([0])
    const gap=(a,b)=>Math.max(0,Math.max(b.x-(a.x+a.w),a.x-(b.x+b.w)))
    let grew=true
    while(grew){grew=false
      for(let i=0;i<nodes.length;i++){if(seen.has(i))continue
        for(const j of seen){const a=nodes[j],b=nodes[i],rise=a.y-b.y
          if(rise>0&&gap(a,b)<=200&&(rise<=235||a.ground&&rise<=430)){seen.add(i);grew=true;break}}}}
    assert.equal(seen.size,nodes.length,'hub '+h.hub+' all platforms reachable')
  }
})

test('v49.18: dungeon rooms keep the single ledge; hub opacity is 10%',()=>{
  for(const h of hubs)for(const d of h.dungeons){
    for(let room=0;room<4;room++){
      const plats=planeLayout(stages[d.id+room]).platforms
      assert.ok(plats.every(a=>a.y===ledge))
    }
  }
  assert.equal(PLANE.hubOpacity,.1)
  assert.equal(PLANE.opacity,.2)
  const streets=readFileSync(new URL('../dist/js/render/streets.js',import.meta.url),'utf8')
  assert.ok(streets.includes('safeHub?PLANE.hubOpacity:PLANE.opacity'))
})

test('v49.18: hub climbing — double jump to tier 2, single to tier 3, drop-through tier by tier',()=>{
  const g=hub(1001)
  position(g,1000,.5)
  g.jump();step(g,55);g.jump();settle(g) // full double jump (second at the apex) clears tier 2's face
  assert.equal(g.player.upper,true)
  assert.equal(g.player.y,-485)
  g.jump();settle(g) // single jump: tier 2 -> tier 3
  assert.equal(g.player.y,-670)
  g.drop(true);settle(g) // drop-through lands on the next tier down
  assert.equal(g.player.y,-485)
  g.drop(true);settle(g)
  assert.equal(g.player.y,-300)
  g.drop(true);settle(g) // and finally the ground plane, depth restored
  assert.equal(g.player.upper,false)
  assert.equal(g.player.y,ground(.5))
  assert.equal(g.player.z,.5)
})
