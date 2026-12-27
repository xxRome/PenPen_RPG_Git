import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Adventure} from '../dist/js/core/game.js'
import {unlock} from '../dist/js/progression/progression.js'

// v41.19 Auto MT1 toggle: one text-only liquid-glass button in #statusGroup,
// sized exactly like #goHome at every breakpoint, driving MT1 through the
// game's real held-input path (app.js registers a virtual X-hold via
// pressSkill with the autoKeys source). app.js is DOM-bound, so the
// button/CSS contract is pinned here as text and the cast contract is
// pinned at the game.js input layer the virtual hold feeds.
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
const css=readFileSync(new URL('../dist/css/style.css',import.meta.url),'utf8')

test('Auto MT1 button: single text-only toggle immediately right of #goHome',()=>{
  const group=html.slice(html.indexOf('id="statusGroup"'),html.indexOf('id="objective"'))
  const home=group.indexOf('id="goHome"'),auto=group.indexOf('id="autoMT1"')
  assert.ok(home>=0&&auto>home,'button exists inside #statusGroup after #goHome')
  const btn=group.slice(auto,group.indexOf('</button>',auto))
  assert.ok(!/<svg|<img/.test(btn),'text only — no icon')
  assert.ok(btn.includes('aria-pressed="false"'),'starts unpressed (OFF on load, never saved)')
  assert.ok(btn.includes('>Auto<')&&btn.includes('>MT1<')&&btn.includes('○ OFF'),'Auto / MT1 rows + OFF status line')
  assert.ok(btn.includes('auto-cast MT1 repeatedly'),'tooltip explains the toggle')
})

test('Auto MT1 CSS: plain .panel family recipe, size + radius mirror #goHome at every breakpoint',()=>{
  const rule=(sel)=>{const m=css.match(new RegExp(sel.replace(/[#.]/g,'\\$&')+'\\{([^}]*)\\}'));return m?m[1]:''}
  const size=(sel)=>{const r=rule(sel);const w=r.match(/width:(\d+)px/),h=r.match(/height:(\d+)px/);return [w&&+w[1],h&&+h[1]]}
  assert.deepEqual(size('#autoMT1'),size('#goHome'),'base size identical')
  assert.deepEqual(size('#autoMT1'),[70,66])
  for(const [w,h] of [[66,null],[58,48],[50,52],[45,null],[45,39]])
    assert.ok(css.includes('#autoMT1{width:'+w+'px'+(h?';height:'+h+'px':'')),'breakpoint mirror '+w+'x'+h) // v52.06: prefix match — the sized rules now also carry the mirrored radius/shadow
  // v52.06: the bespoke v41.19 glass recipe is deleted — the base rule
  // declares NO surface properties, so the button inherits the .panel
  // family recipe exactly like #goHome (background / border /
  // box-shadow / backdrop-filter all come from the shared .panel rules).
  assert.ok(rule('#autoMT1').includes('border-radius:17px'),'same 17px radius as #goHome')
  assert.ok(rule('#goHome').includes('border-radius:17px'),'#goHome base radius is 17px')
  assert.ok(!/background|border:|box-shadow|backdrop-filter/.test(rule('#autoMT1')),'base rule sets no surface of its own — .panel recipe applies')
  assert.ok(!css.includes('#autoMT1::before')&&!css.includes('#autoMT1::after'),'sheen layers deleted')
  // v52.06: #goHome's responsive radii (and its smallest-breakpoint
  // flat shadow) are mirrored on #autoMT1.
  assert.ok(css.includes('#autoMT1{width:58px;height:48px;border-radius:11px}'),'radius mirror 11px')
  assert.ok(css.includes('#autoMT1{width:50px;height:52px;border-radius:12px}'),'radius mirror 12px')
  assert.ok(css.includes('#autoMT1{width:45px;height:39px;border-radius:9px;box-shadow:0 0 0 1px #233250,0 2px 3px #17204466}'),'radius + shadow mirror at the smallest breakpoint')
  // v52.06: ON takes the family's own gold accent recipe (--glass-gold,
  // as on .menu .primary) with that recipe's ink — no bespoke glass.
  assert.ok(rule('#autoMT1.on').includes('background:var(--glass-gold)'),'ON uses the family --glass-gold fill')
  assert.ok(rule('#autoMT1.on').includes('border-color:rgba(255,255,255,.8)'),'ON border matches the gold recipe')
  assert.ok(rule('#autoMT1.on').includes('box-shadow:var(--glass-sh-sm)'),'ON shadow matches the gold recipe')
  assert.ok(rule('#autoMT1.on').includes('backdrop-filter:var(--glass-fx-sm)'),'ON backdrop matches the gold recipe')
  assert.ok(css.includes('#autoMT1.on .autoMain,#autoMT1.on .autoState{color:#4a3200'),'ON text takes the gold recipe ink #4a3200')
  assert.ok(!css.slice(css.indexOf('#autoMT1'),css.indexOf('#identity')).includes('url('),'no image/filter assets in the Auto MT1 rules (v49.21: dialog glass noise lives elsewhere)')
})

// The exact held-input shapes app.js produces for a real X-hold per class
// (heldAction in app.js): acoustic classes get acousticMT1, Kujipen and
// Pinkypen get the held combo slot. The virtual hold feeds the same flags.
const holdFor=id=>[2,8].includes(id)?{heldSlot:0}:{acousticMT1:true}

test('Virtual MT1 hold drives real casts for every class at unlock level',()=>{
  for(let id=0;id<9;id++){
    const g=new Adventure(null)
    g.ensureLevel(30)
    g.select(id)
    const input=holdFor(id),startMp=g.s.mp
    let minMp=startMp,castSeen=false
    for(let i=0;i<240;i++){
      g.step(1/60,input)
      minMp=Math.min(minMp,g.s.mp)
      if(g.player.attack>0||g.kit?.state?.casts?.length)castSeen=true
    }
    assert.ok(minMp<startMp||castSeen,'hero '+id+' cast MT1 under the virtual hold (MP '+startMp+' -> '+minMp+')')
  }
})

test('MT1 stays locked below its unlock level even with the hold active',()=>{
  assert.equal(unlock(0),10)
  for(let id=0;id<9;id++){
    const g=new Adventure(null)
    g.select(id)
    assert.ok(g.s.level<unlock(0))
    const startMp=g.s.mp
    for(let i=0;i<90;i++)g.step(1/60,{acousticMT1:true,heldSlot:0})
    assert.equal(g.s.mp,startMp,'hero '+id+' spent no MP while MT1 is locked')
    assert.equal(g.player.attack,0,'hero '+id+' never entered a cast while MT1 is locked')
  }
})
