import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {nameLabelAnchor,PLAYER_NAME_FONT_SIZE} from '../dist/js/render/renderer.js'
import {castLabelPosition} from '../dist/js/ui/cast-label.js'

// v55.08: #castLabel moved from fixed top-centre to above the player's
// name label. The renderer exposes the name's screen anchor
// (nameLabelAnchor); cast-label.js places the element from it
// (castLabelPosition). These tests pin both halves of the maths and the
// CSS decoupling from #toast.

test('nameLabelAnchor converts the name baseline to a CSS-px top edge',()=>{
  const cam={x:1200,shakeX:0,floor:640,shakeY:0,cssScale:.7}
  // Name baseline at world (2000, 300): centre x = (2000-1200)*.7 = 560;
  // top edge = baseline - font size, then through the floor transform.
  assert.deepEqual(nameLabelAnchor(2000,300,cam),{x:560,top:(300-PLAYER_NAME_FONT_SIZE+640)*.7})
  // Camera shake rides along so the label tracks the name exactly.
  const shaken=nameLabelAnchor(2000,300,{...cam,shakeX:10,shakeY:-5})
  assert.equal(shaken.x,560+10*.7)
  assert.equal(shaken.top,(300-PLAYER_NAME_FONT_SIZE+640-5)*.7)
  // cssScale 1 (desktop logical == CSS px): no scaling surprises.
  assert.deepEqual(nameLabelAnchor(500,200,{x:100,shakeX:0,floor:400,shakeY:0,cssScale:1}),
    {x:400,top:200-PLAYER_NAME_FONT_SIZE+400})
})

const el=(w,h)=>({offsetWidth:w,offsetHeight:h})
const env={width:1280,height:800,minTop:100}

test('castLabelPosition centres the label above the name with an 8px gap',()=>{
  // Label 120x37, name top at y=500, centre x=640: left=640-60,
  // top=500-8-37.
  assert.deepEqual(castLabelPosition(el(120,37),{x:640,top:500},env),{left:580,top:455})
})

test('castLabelPosition clamps inside the viewport edges',()=>{
  // Player at the left map edge: label would hang off-screen.
  assert.equal(castLabelPosition(el(120,37),{x:20,top:500},env).left,6)
  // Player at the right map edge.
  assert.equal(castLabelPosition(el(120,37),{x:1270,top:500},env).left,1280-120-6)
  // Player at the bottom of the screen: label never leaves the viewport.
  assert.equal(castLabelPosition(el(120,37),{x:640,top:820},env).top,800-37-6)
})

test('castLabelPosition never slides under the top HUD cluster',()=>{
  // Highest platform: name top near the very top of the screen — the
  // unclamped top would be 60-8-37 = 15, above minTop.
  const pos=castLabelPosition(el(120,37),{x:640,top:60},env)
  assert.equal(pos.top,100)
  // A name just low enough keeps the exact 8px gap (no clamp engaged).
  assert.equal(castLabelPosition(el(120,37),{x:640,top:145},env).top,100)
})

test('cast label CSS is decoupled from the toast and fixed at 14px',()=>{
  const css=readFileSync(new URL('../dist/css/style.css',import.meta.url),'utf8')
  // No shared positioning selectors remain (the glass-chrome lists may
  // still name both elements for appearance only), and the toast nudge
  // rule is gone.
  assert.ok(!/(^|\n)#toast,#castLabel\{/.test(css))
  assert.ok(!css.includes('#toast.show + #castLabel'))
  // The toast keeps every one of its own position rules verbatim.
  for(const rule of ['#toast{position:absolute;top:20%;left:50%','#toast{top:max(155px,19dvh);z-index:1}',
    '#toast{top:max(112px,22dvh);font-size:17px;padding:6px 14px}','#toast{top:80px;font-size:14.5px}',
    '#toast{top:26%}','#toast{top:100px}','#toast{top:84px}'])
    assert.ok(css.includes(rule),'missing toast rule: '+rule)
  // The cast label's own rule: single 14px size, JS-driven left/top,
  // hero-colour stroke treatment preserved.
  const block=css.match(/#castLabel\{([^}]*)\}/)[1]
  assert.ok(block.includes('font-size:14px'))
  assert.ok(block.includes('position:absolute'))
  assert.ok(block.includes('-webkit-text-stroke:.115em #000'))
  assert.ok(block.includes('font-weight:900'))
  // No breakpoint variant re-sizes the cast label anywhere else.
  assert.ok(!/#castLabel\{[^}]*font-size:(?!14px)/.test(css))
})
