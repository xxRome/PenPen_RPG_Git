// v44.06 town transfer totem moves (xxRome's fix for the v43.08
// flag): the four town-side centre transfer totems whose 420-wide
// station art stood ENTIRELY hidden behind the centre shop row —
// Tampines DTL (59), Paya Lebar CCL (19), Bugis DTL (63), Buona
// Vista CCL (25) — move UP one platform onto Tier 1 (the NSL
// transfer rule), shifted right along the tier to x=3000 so the
// art + board fully clear the storefronts, the other portals and
// the nodes. Arrivals land on Tier 1 beside the totem via the
// reverse-exit y rule (game.js #arrive: reverse?.y ? reverse.x).
// The EWL-side twins stay at centre ground; ride behaviour and
// the transfer lock rule are unchanged. Box helpers mirror the
// audit geometry (portal-audit-v43.08.mjs / portals.js): transfer
// art 420 wide x dest-line height (EW 156), board 320x86 at
// -282..-196; entrance art 420 x line height, board 294x91 at
// -264..-173; shop/service node boxes 296x196 at -196..0.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout} from '../dist/js/core/data.js'

const box=(x0,y0,x1,y1)=>({x0,y0,x1,y1})
const hit=(a,b)=>Math.min(a.x1,b.x1)>Math.max(a.x0,b.x0)&&Math.min(a.y1,b.y1)>Math.max(a.y0,b.y0)
const rel=(x,y,w,h,top)=>box(x-w/2,y+top,x+w/2,y+top+h)
const LINE_H={NE:201,CC:174,DT:161,EW:156,NS:187}
const exitElements=(z,e)=>{
  const out=[]
  if(e.transfer){out.push(['art',rel(e.x,e.y,420,LINE_H.EW,-LINE_H.EW)],['board',rel(e.x,e.y,320,86,-282)])}
  else{
    const dest=stages[e.dest]
    const h=LINE_H[dest?.line]??182
    out.push(['art',rel(e.x,e.y,420,h,-h)],['board',rel(e.x,e.y,294,91,-264)])
  }
  return out.map(([kind,b])=>({owner:`exit@${e.x},${e.y} ${e.name}`,kind,box:b}))
}
const nodeElement=n=>({owner:`node@${n.x} ${n.name}`,kind:'node',box:rel(n.x,n.y??0,296,196,-196)})

// [stage id, totem y, dest (EWL twin id), twin name]
const TOWNS=[[59,-185,80,'Tampines DTL'],[19,-195,86,'Paya Lebar CCL'],[63,-185,90,'Bugis DTL'],[25,-195,98,'Buona Vista CCL']]
for(const [id,y,dest,twinName] of TOWNS){
  test(`v44.06: ${stages[id].name} — EWL totem on Tier 1 at x=3000, contained and clear`,()=>{
    const z=stages[id]
    const totem=z.exits.find(e=>e.transfer)
    assert.deepEqual(totem,{x:3000,y,step:2,dest,transfer:true,name:totem.name})
    // Tier 1 segment containment: structure ±120 and trigger ±95
    // fully inside the segment the totem stands on (v43.03-style).
    const seg=layout(id).platforms.find(p=>p.y===y&&totem.x>=p.x&&totem.x<=p.x+p.w)
    assert.ok(seg,'totem stands on a Tier 1 segment')
    assert.ok(seg.x<=totem.x-120&&totem.x+120<=seg.x+seg.w,`structure [${totem.x-120},${totem.x+120}] inside [${seg.x},${seg.x+seg.w}]`)
    assert.ok(seg.x<=totem.x-95&&totem.x+95<=seg.x+seg.w,'trigger contained')
    // Drawn-box clearance: the totem's art + board vs every node
    // and every other exit's elements on this map — zero hits.
    const els=[...z.exits.flatMap(e=>exitElements(z,e)),...(z.nodes||[]).map(nodeElement)]
    for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){
      if(els[i].owner===els[j].owner)continue
      assert.ok(!hit(els[i].box,els[j].box),`${z.name}: ${els[i].owner} ${els[i].kind} must clear ${els[j].owner} ${els[j].kind}`)
    }
    // The totem art clears the whole shop row horizontally (the
    // v43.08 collision): rightmost shop box ends at 2598.
    const art=rel(totem.x,totem.y,420,LINE_H.EW,-LINE_H.EW)
    assert.ok(art.x0>2598,'totem art right of the shop row')
    // The EWL-side twin stays at centre ground, unchanged.
    const twin=stages[dest].exits.find(e=>e.transfer&&e.dest===id)
    assert.deepEqual(twin,{x:2000,y:0,step:2,dest:id,transfer:true,name:twinName})
    // Arrival pairing: the reverse exit (this totem) carries the
    // Tier 1 y, so #arrive lands the rider at its x on Tier 1.
    assert.ok(totem.y<0&&totem.x===3000)
  })
}

test('v44.06: nothing else on the four town maps moved',()=>{
  for(const [id] of TOWNS){
    const z=stages[id]
    assert.deepEqual(z.exits.filter(e=>!e.transfer),[
      z.exits.find(e=>e.step===-1),z.exits.find(e=>e.step===1)])
    assert.deepEqual(z.exits.find(e=>e.step===-1).x,244)
    assert.deepEqual(z.exits.find(e=>e.step===1).x,3824)
    assert.equal(z.nodes.filter(n=>n.shop).length,4)
  }
  // Tampines keeps its rest node at ground x=700.
  assert.equal(stages[59].nodes.find(n=>n.service==='rest').x,700)
})
