// v43.08 portal-overlap fix (xxRome, from play): "for all portals,
// ensure they don't overlap with other portals/nodes or storefronts."
// A game-wide drawn-box audit (portal structures + boards vs nodes,
// geometry taken from portals.js) found three fixable collisions —
// fixed here with minimal moves/board offsets — and four town-side
// centre transfer totems (Tampines DTL 59, Paya Lebar CCL 19, Bugis
// DTL 63, Buona Vista CCL 25) whose station art sits entirely behind
// the centre shop row; those need a design call (relocating the
// totems off centre ground) and are left for xxRome, NOT fixed here.
// v44.06 RESOLVES that flag with xxRome's fix: all four totems move
// up onto Tier 1 at x=3000 — see tests/v44.06-town-totems.test.js
// for their containment + clearance proofs; the game-wide portal
// audit now reports ZERO collisions.
// The box helpers below mirror portals.js draw geometry exactly:
// entrance art 420 wide (per-line heights), sign board 294x91 at
// -264..-173 (+boardDy), transfer art 420x161, stub board/panel.
import test from 'node:test'
import assert from 'node:assert/strict'
import {stages,layout} from '../dist/js/core/data.js'

const box=(x0,y0,x1,y1)=>({x0,y0,x1,y1})
const hit=(a,b)=>Math.min(a.x1,b.x1)>Math.max(a.x0,b.x0)&&Math.min(a.y1,b.y1)>Math.max(a.y0,b.y0)
const entranceArt=(x,y,h)=>box(x-210,y-h,x+210,y)
const entranceBoard=(x,y,dy=0)=>box(x-147,y-264+dy,x+147,y-173+dy)

test('v43.08: Expo EWL — totem at the segment edge, Changi board dropped clear of its art',()=>{
  const z=stages[77]
  const totem=z.exits.find(e=>e.transfer),changi=z.exits.find(e=>e.step===-1)
  assert.equal(totem.x,360);assert.equal(totem.spawnX,360)
  // Containment re-proof: Tier 1's left segment is [240,1520]; the
  // structure window [240,480] sits exactly on its start, the trigger
  // [265,455] is fully inside.
  const seg=layout(77).platforms.find(p=>p.y===totem.y)
  assert.equal(seg.x,240);assert.equal(seg.x+seg.w,1520)
  assert.ok(seg.x<=totem.x-120&&totem.x+120<=seg.x+seg.w,'structure contained')
  assert.ok(seg.x<=totem.x-95&&totem.x+95<=seg.x+seg.w,'trigger contained')
  // The fix: totem art vs the Changi board (boardDy applied) no
  // longer intersect — the board's top (-188) sits 7px below the
  // totem art's bottom edge (-195). Before v43.08 they overlapped
  // 221x69px.
  assert.equal(changi.boardDy,76)
  const art=entranceArt(totem.x,totem.y,161),board=entranceBoard(changi.x,changi.y,changi.boardDy)
  assert.ok(!hit(art,board),'totem art must clear the Changi board')
  assert.equal(board.y0-art.y1,7)
  // Nothing else on the hub moved.
  assert.deepEqual(z.exits.find(e=>e.grab),{x:3824,y:0,step:3,dest:79,grab:true,spawnX:3595,name:'Grab to Pasir Ris EWL'})
  assert.equal(z.nodes.filter(n=>n.shop).length,4)
  assert.equal(z.nodes.find(n=>n.service==='rest').x,1250)
})

test('v43.08: Bayfront — Promenade art clears the Downtown board, still fully on its segment',()=>{
  const z=stages[32]
  const prom=z.exits.find(e=>e.code==='DT15'),down=z.exits.find(e=>e.code==='DT17')
  assert.deepEqual([prom.x,prom.y],[3450,-185]);assert.deepEqual([down.x,down.y],[3824,0])
  const seg=layout(32).platforms.find(p=>p.y===prom.y&&prom.x>=p.x&&prom.x<=p.x+p.w)
  assert.ok(seg&&seg.x<=prom.x-120&&prom.x+120<=seg.x+seg.w,'structure contained')
  assert.ok(seg.x<=prom.x-95&&prom.x+95<=seg.x+seg.w,'trigger contained')
  // Promenade art [3240,3660] vs Downtown board [3677,3971]: 17px
  // clear. Before v43.08 (portal at 3620) they overlapped 153x79px.
  const art=entranceArt(prom.x,prom.y,161),board=entranceBoard(down.x,down.y)
  assert.ok(!hit(art,board),'Promenade art must clear the Downtown board')
  assert.equal(board.x0-art.x1,17)
})

test('v43.08: Jurong East — the NSL stub panel clears the Tuas board',()=>{
  // v44.00 SUPERSEDES this pin: the NSL stub is now the live transfer
  // totem (dest 103). The overlap concern survives in the new form:
  // the totem draws the 420-wide portal model (portal-nsl, 187 tall)
  // plus a 320x86 board at -282..-196 relative to the exit, and the
  // exit slid 3560 -> 3440 so the art's right edge (3650) still
  // clears the Tuas board's left edge (3674) — verified game-wide by
  // the portal-audit script (workspace portal-audit-v43.08.mjs, NS:187
  // added) and pinned here in totem geometry.
  const z=stages[101]
  const tuas=z.exits.find(e=>e.stub&&e.y===0),nsl=z.exits.find(e=>e.transfer&&e.y<0)
  assert.deepEqual([tuas.x,tuas.y],[3824,0]);assert.deepEqual([nsl.x,nsl.y],[3440,-185])
  assert.equal(nsl.dest,103);assert.equal(nsl.stub,undefined)
  const tuasBoard=box(tuas.x-150,-262,tuas.x+150,-176)
  const nslArt=box(nsl.x-210,nsl.y-187,nsl.x+210,nsl.y)
  const nslBoard=box(nsl.x-160,nsl.y-282,nsl.x+160,nsl.y-196)
  assert.ok(!hit(nslArt,tuasBoard),'NSL totem art must clear the Tuas board')
  assert.ok(!hit(nslBoard,tuasBoard),'totem board must not collide with the Tuas board')
  assert.equal(tuasBoard.x0-nslArt.x1,24)
  // The NSL totem stays on its extended Tier 1 segment [2240,3760].
  const seg=layout(101).platforms.find(p=>p.y===nsl.y&&nsl.x>=p.x&&nsl.x<=p.x+p.w)
  assert.ok(seg&&seg.x<=nsl.x-150&&nsl.x+150<=seg.x+seg.w,'totem board span on segment')
})
