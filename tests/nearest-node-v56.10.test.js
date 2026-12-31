// v56.10 — nearest node wins the interact/talk prompt (xxRome ruling,
// Implementation 5 gate chat, 2026-12-31).
//
// Before v56.10, get node() was find-first in list order. After the
// v56.07 interact widening (INTERACT_DX 120), overlapping dest-less
// nodes shadowed each other by list position instead of distance —
// e.g. on the Hougang Village home deck, standing between Ah Pen
// (1594) and Pen Ah (1809) always resolved to Ah Pen even with
// Kujipen (1703) steps away. get node() now returns the in-range
// node with the smallest |player.x - node.x|; exact ties keep the
// earlier list entry. get portal() is deliberately unchanged
// (find-first), and at() / INTERACT_* are untouched.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice,stages} from '../dist/js/core/data.js'

function rig(zone){
  const g=new Adventure(null,()=>{},dice(7))
  g.zone=zone
  Object.assign(g.player,{x:0,y:0,z:.5,upper:false,grounded:true,action:0,motion:0})
  return g
}

// Real home map: stage 0, deck tier y=-195 (plain zone, so deck
// nodes test |player.y - node.y| <= INTERACT_DY; stand at y=-195).
function deckAt(x){
  const g=rig(stages[0])
  g.player.x=x;g.player.y=-195
  return g
}

test('v56.10: Hougang deck — nearest resident wins in the overlap bands',()=>{
  assert.equal(deckAt(1600).node?.name,'Ah Pen','x1600: Ah Pen 6 away, Kujipen 103')
  assert.equal(deckAt(1700).node?.name,'Kujipen','x1700: Kujipen 3 away — the old problem strip (1689–1714) no longer forces Ah Pen')
  assert.equal(deckAt(1800).node?.name,'Pen Ah','x1800: Pen Ah 9 away, Kujipen 97')
  assert.equal(deckAt(500).node?.name,'Penman','x500: Penman 67 away, Pendy 72 — nearest still Penman')
  assert.equal(deckAt(510).node?.name,'Pendy','x510: Pendy 62 away, Penman 77 — previously Penman by list order; this pin proves the flip')
})

test('v56.10: Hougang deck — single-resident range and no-node range unchanged',()=>{
  assert.equal(deckAt(433).node?.name,'Penman','x433: only Penman in range (Pendy dx 139 is out)')
  assert.equal(deckAt(2500).node?.name,'Pengy','x2500: only Pengy in range (Pengu dx 132 is out)')
  assert.equal(deckAt(1000).node,undefined,'x1000 on the deck: no node in range')
  assert.equal(deckAt(2050).node,undefined,'x2050 on the deck: gap between Pen Ah and Pengu, nothing in range')
})

test('v56.10: exact distance tie keeps the earlier list entry',()=>{
  const g=rig({plane25d:false,nodes:[{x:900,y:0,name:'First'},{x:1100,y:0,name:'Second'}],exits:[]})
  g.player.x=1000;g.player.y=0
  assert.equal(g.node?.name,'First','both at dx 100 — earlier list entry wins the tie')
  const g2=rig({plane25d:false,nodes:[{x:1100,y:0,name:'Second'},{x:900,y:0,name:'First'}],exits:[]})
  g2.player.x=1000;g2.player.y=0
  assert.equal(g2.node?.name,'Second','reversed list order reverses the tie winner — order, not name, decides')
})

test('v56.10: dest nodes are still excluded from get node()',()=>{
  const g=rig({plane25d:false,nodes:[{x:1000,y:0,name:'Travel node',dest:1},{x:1090,y:0,name:'Talk node'}],exits:[]})
  g.player.x=1000;g.player.y=0
  assert.equal(g.node?.name,'Talk node','the dest node at dx 0 is skipped; the dest-less node at dx 90 wins')
})

test('v56.10: get portal() is unchanged — find-first, not nearest',()=>{
  const g=rig({plane25d:false,nodes:[],exits:[{x:900,y:0,name:'Far portal'},{x:1090,y:0,name:'Near portal'}]})
  g.player.x=1000;g.player.y=0
  assert.equal(g.portal?.name,'Far portal','portal at dx 100 listed first still beats the dx 90 portal — portal resolution did not change')
})
