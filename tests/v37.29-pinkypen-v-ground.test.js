import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {dice} from '../dist/js/core/data.js'
import {blankStop} from '../dist/js/world/journey.js'

// v37.29 — V Checkmate Sequence ground contact. The piece sprites are
// tightly trimmed (measured bottom pads <= 0.006), so a piece's visible
// bottom is its frame bottom: centre-anchored pieces land when
// f.y + h/2 == target ground (target.y, the kit's feet-line convention);
// the finisher book is top-anchored in the painter, so it lands when
// f.y + h == target.y. Before the fix the rook rode sunk h/2 into the
// ground, the knight/queen dives floated .05h, and the book sank h/2.
const at=(stage,level,extra={})=>{
  const s=new Adventure(null,()=>{},dice(71)).s
  Object.assign(s,blankStop(),{stage,level,xp:0,finished:true,id:8,mp:9999},extra)
  const g=new Adventure(s,()=>{},dice(71))
  g.s.mp=9999
  g.patrol=()=>{}
  return g
}
function loneTarget(g,dx=300,hp=1000000000000){
  const m=g.enemies.find(e=>e.hp>0&&!e.boss)
  for(const e of g.enemies)if(e!==m)Object.assign(e,{x:g.player.x-1500,y:e.y})
  Object.assign(m,{x:g.player.x+dx,y:g.player.y,hp,max:hp})
  g.player.dir=dx>0?1:-1
  return m
}
// hold V and step until the session reaches `move`; capture that move's
// fx objects and keep stepping until the session advances past it — the
// captured objects freeze at their final update (u=1, exact end state)
function playToMoveEnd(g,move){
  let captured=null,ground=null,guard=0
  while(guard++<3000){
    g.step(1/60,{barrage:true,heldSlot:1})
    const vs=g.kit.vSess
    if(!captured&&vs&&vs.move===move){
      const fx=g.kit.vFx.filter(f=>f.move===move)
      if(fx.length){captured=fx;ground=vs.target.y}
    }else if(captured&&(!vs||vs.move!==move)){
      return {fx:captured,ground}
    }
  }
  throw new Error('never reached end of move '+move)
}

test('Rook File: the rook bottom rides exactly on the target ground for the whole ram',()=>{
  const g=at(1,150),m=loneTarget(g)
  g.kit.cast(1)
  // sample the rook across its move, not just at the end
  let rook=null,ground=null,guard=0,maxDev=0
  while(guard++<3000){
    g.step(1/60,{barrage:true,heldSlot:1})
    const vs=g.kit.vSess
    if(vs&&vs.move===2){
      const f=g.kit.vFx.find(q=>q.move===2&&q.img==='rook')
      if(f){rook=f;ground=vs.target.y;maxDev=Math.max(maxDev,Math.abs(f.y+f.h/2-ground))}
      if(f&&f.t>=f.dur-.03)break
    }
  }
  assert.ok(rook,'rook fx found')
  assert.ok(maxDev<=1,'rook bottom stayed on the ground line (max deviation '+maxDev.toFixed(2)+'px)')
})

test('Knight Fork dive ends with its bottom on the target ground',()=>{
  const g=at(1,150); loneTarget(g)
  g.kit.cast(1)
  const {fx,ground}=playToMoveEnd(g,0)
  const k=fx.find(f=>f.img==='knight')
  assert.ok(k,'knight fx found')
  assert.ok(Math.abs(k.y+k.h/2-ground)<=1,'knight bottom on ground at contact end: '+(k.y+k.h/2)+' vs '+ground)
})

test("Queen's Gambit dive ends with its bottom on the target ground",()=>{
  const g=at(1,150); loneTarget(g)
  g.kit.cast(1)
  const {fx,ground}=playToMoveEnd(g,3)
  const q=fx.find(f=>f.img==='queen')
  assert.ok(q,'queen fx found')
  assert.ok(Math.abs(q.y+q.h/2-ground)<=1,'queen bottom on ground at dive end: '+(q.y+q.h/2)+' vs '+ground)
})

test('Checkmate book lands with its bottom on the target ground (top-anchored sprite)',()=>{
  const g=at(1,150); loneTarget(g)
  g.kit.cast(1)
  const {fx,ground}=playToMoveEnd(g,4)
  const b=fx.find(f=>f.book)
  assert.ok(b,'book fx found')
  assert.ok(Math.abs(b.y+b.h-ground)<=1,'book bottom on ground at drop end: '+(b.y+b.h)+' vs '+ground)
})
