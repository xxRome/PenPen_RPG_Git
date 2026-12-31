// v56.07 — portal/node interact range widening (xxRome ruling,
// portal-interact-range/SPEC.md incl. its amendment).
//
// The range lives in ONE shared test, Adventure.at() in game.js:
// get portal() and get node() both use it, so portals and
// shops/services/talk nodes widen together and the interact feel
// stays consistent. xxRome: horizontal 95 -> 120 each side, +30 px
// up and +30 px down; airport/intl hub/dungeon (plane25d) portals
// get the matching depth leeway — the at()-only lane tolerance
// INTERACT_LANE_DZ = PLANE.lane + 30/PLANE.depth ≈ .310, while
// PLANE.lane itself stays .14 for combat.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure,INTERACT_DX,INTERACT_DY,INTERACT_LANE_DZ} from '../dist/js/core/game.js'
import {PLANE} from '../dist/js/progression/dungeon-numbers.js'
import {inDepth,sameLane} from '../dist/js/world/plane.js'
import {dice,stages} from '../dist/js/core/data.js'

function rig(zone){
  const g=new Adventure(null,()=>{},dice(7))
  g.zone=zone
  Object.assign(g.player,{x:0,y:0,z:.5,upper:false,grounded:true,action:0,motion:0})
  return g
}
const plain=()=>({plane25d:false,nodes:[],exits:[]})
const plane=()=>({plane25d:true,nodes:[],exits:[]})

test('v56.07: constants — DX 120, DY 30, lane DZ ≈ .310, PLANE.lane untouched',()=>{
  assert.equal(INTERACT_DX,120)
  assert.equal(INTERACT_DY,30)
  assert.ok(Math.abs(INTERACT_LANE_DZ-(PLANE.lane+30/PLANE.depth))<1e-12)
  assert.ok(Math.abs(INTERACT_LANE_DZ-.3105)<.001,'lane tolerance ≈ .310 (z ≈ 0.19–0.81)')
  assert.equal(PLANE.lane,.14,'PLANE.lane itself must NOT widen — combat shares it')
  assert.equal(PLANE.depth,176)
})

test('v56.07: normal branch — dx 120 in / 121 out, both sides',()=>{
  const g=rig(plain()),n={x:1000,y:0}
  for(const [x,want] of [[1120,true],[1121,false],[880,true],[879,false],[1095,true],[1000,true]]){
    g.player.x=x;g.player.y=0
    assert.equal(g.at(n),want,`dx ${Math.abs(x-1000)}`)
  }
})

test('v56.07: normal branch — dy 30 in / 31 out, up and down',()=>{
  const g=rig(plain()),n={x:1000,y:0}
  for(const [y,want] of [[30,true],[31,false],[-30,true],[-31,false],[1,true],[0,true]]){
    g.player.x=1000;g.player.y=y
    assert.equal(g.at(n),want,`dy ${Math.abs(y)}`)
  }
})

test('v56.07: safety — dy 30 cannot reach the next tier (spacing 156–185)',()=>{
  const g=rig(plain())
  const elevated={x:1000,y:-156}
  g.player.x=1000;g.player.y=0
  assert.equal(g.at(elevated),false,'ground player must NOT trigger an elevated portal (dy 156)')
  const ground={x:1000,y:0}
  g.player.y=-156
  assert.equal(g.at(ground),false,'elevated player must NOT trigger a ground portal (dy 156)')
  g.player.y=-185
  assert.equal(g.at(ground),false,'dy 185 also out')
})

test('v56.07: guards unchanged — grounded / !action / !motion still required',()=>{
  const g=rig(plain()),n={x:1000,y:0}
  g.player.x=1000;g.player.y=0
  assert.equal(g.at(n),true)
  g.player.grounded=false;assert.equal(g.at(n),false,'airborne is out');g.player.grounded=true
  g.player.action=1;assert.equal(g.at(n),false,'mid-action is out');g.player.action=0
  g.player.motion=1;assert.equal(g.at(n),false,'mid-motion is out');g.player.motion=0
  assert.equal(g.at(n),true)
})

test('v56.07: deck branch in a plain zone uses the same widened dy/dx',()=>{
  const g=rig(plain()),n={x:1000,y:-156,deck:true}
  g.player.x=1000
  for(const [y,want] of [[-126,true],[-125,false],[-186,true],[-187,false],[-156,true]]){
    g.player.y=y
    assert.equal(g.at(n),want,`deck dy ${Math.abs(y+156)}`)
  }
  g.player.y=-156;g.player.x=1120;assert.equal(g.at(n),true,'deck dx 120 in')
  g.player.x=1121;assert.equal(g.at(n),false,'deck dx 121 out')
})

test('v56.07: deck branch in plane25d still keys on p.upper (no lane test)',()=>{
  const g=rig(plane()),n={x:1000,y:-88,deck:true}
  g.player.x=1000;g.player.z=0 // depth is irrelevant for deck nodes
  g.player.upper=true;assert.equal(g.at(n),true,'on the upper slab: in')
  g.player.upper=false;assert.equal(g.at(n),false,'off the slab: out')
  g.player.upper=true;g.player.x=1121;assert.equal(g.at(n),false,'deck dx 121 out even on the slab')
})

test('v56.07: plane25d branch — lane leeway dz .30 in / .32 out, edges still out',()=>{
  const g=rig(plane()),n={x:1000,y:-88}
  g.player.x=1000;g.player.upper=false
  for(const [z,want] of [[.5,true],[.80,true],[.82,false],[.20,true],[.18,false],[0,false],[1,false],[.64,true]]){
    g.player.z=z
    assert.equal(g.at(n),want,`dz ${Math.abs(z-.5).toFixed(2)}`)
  }
})

test('v56.07: plane25d branch — dx widened too, !upper and grounded kept',()=>{
  const g=rig(plane()),n={x:1000,y:-88}
  g.player.z=.5
  g.player.x=1120;assert.equal(g.at(n),true,'plane dx 120 in')
  g.player.x=1121;assert.equal(g.at(n),false,'plane dx 121 out')
  g.player.x=1000;g.player.upper=true
  assert.equal(g.at(n),false,'upper slab still does not trigger a ground portal')
  g.player.upper=false;g.player.grounded=false
  assert.equal(g.at(n),false,'airborne is out')
})

test('v56.07: getters — portal and node both resolve at the new edge (shared scope)',()=>{
  const g=rig({plane25d:false,exits:[{x:2000,y:0,name:'Exit E'}],nodes:[{x:500,y:0,name:'Node N'}]})
  g.player.y=0
  g.player.x=2115;assert.equal(g.portal?.name,'Exit E','portal at dx 115 (old 95 test failed here)')
  g.player.x=2130;assert.equal(g.portal,undefined,'portal at dx 130 is out')
  g.player.x=615;assert.equal(g.node?.name,'Node N','node at dx 115 (nodes share the widening)')
  g.player.x=500;g.player.y=30;assert.equal(g.node?.name,'Node N','node at dy 30')
  g.player.y=31;assert.equal(g.node,undefined,'node at dy 31 is out')
})

test('v56.07: getters — intl hub portal reachable from deeper z (old .14 lane missed it)',()=>{
  const g=rig({plane25d:true,exits:[{x:2000,y:-88,name:'Hub exit'}],nodes:[]})
  g.player.x=2000;g.player.upper=false
  g.player.z=.75;assert.equal(g.portal?.name,'Hub exit','dz .25: inside the new .310 lane tolerance')
  g.player.z=.85;assert.equal(g.portal,undefined,'dz .35: still out')
  g.player.z=.25;assert.equal(g.portal?.name,'Hub exit','dz .25 on the front side too')
})

test('v56.08: hub NPC — Dungeon Bot resolves via get node() in the widened depth band (NPCs share the +30, not stacked)',()=>{
  // xxRome (2026-12-31): "for those international map npcs, increase
  // the vertical plane range for interaction too, by 30 px up, 30px
  // down". Hub NPCs are nodes, so they already ride the same at()
  // plane25d branch as hub portals — this pin proves it on a real hub
  // (George Town · Penang, stage 1001) for a real NPC (Dungeon Bot).
  const hub=stages[1001]
  assert.ok(hub?.plane25d,'stage 1001 is a plane25d hub')
  const bot=hub.nodes.find(n=>n.service==='dungeons')
  assert.ok(bot,'hub has a Dungeon Bot node')
  const g=rig(hub)
  g.player.x=bot.x;g.player.y=bot.y;g.player.upper=false
  for(const [z,want] of [[.5,'Dungeon Bot'],[.80,'Dungeon Bot'],[.82,undefined],[.20,'Dungeon Bot'],[.18,undefined]]){
    g.player.z=z
    assert.equal(g.node?.name,want,`dz ${Math.abs(z-.5).toFixed(2)}`)
  }
  // NOT a second +30 stacked for NPCs: dz .45 would resolve if the
  // lane had widened to ≈ .48 (effectively the whole depth).
  g.player.z=.95;assert.equal(g.node,undefined,'dz .45 out — the +30 is shared with portals, not doubled')
})

test('v56.07: combat lane checks stay at .14 (inDepth / sameLane unchanged)',()=>{
  assert.equal(inDepth({z:.5},{z:.63}),true,'dz .13 in combat depth')
  assert.equal(inDepth({z:.5},{z:.65}),false,'dz .15 out of combat depth')
  assert.equal(inDepth({z:.5},{z:.80}),false,'dz .30 — inside the INTERACT lane tolerance but OUT of combat depth')
  assert.equal(sameLane({z:.5},{z:.9,boss:false}),false)
  assert.equal(sameLane({z:.5},{z:.9,boss:true}),true,'boss exemption unchanged')
})
