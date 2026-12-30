import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// v55.09: landscape-only Interact reposition + action buttons +20%.
// The geometry itself is verified in the browser harness (see
// hud-mobile-audit conventions); these pins keep the shipped CSS
// contract from drifting: frozen Interact size vars, the x1.2 action
// growth, the gap-centring tops, and landscape-only scoping.

const css = readFileSync(new URL('../dist/css/style.css', import.meta.url), 'utf8')
const section = css.slice(css.indexOf('v55.09 — Landscape Interact position'))

test('v55.09 section exists and every rule in it is landscape-scoped', () => {
  assert.ok(section.length > 100, 'v55.09 section present')
  const medias = [...section.matchAll(/@media([^{]+)\{/g)].map(m => m[1])
  assert.ok(medias.length >= 3, 'phone, narrow and tablet blocks present')
  for (const m of medias) assert.ok(m.includes('landscape'), `landscape-only scope: ${m.trim()}`)
  // No v55.09 declaration may live outside a media block: with comments
  // stripped, the section's first rule opener is an @media.
  const stripped = section.slice(section.indexOf('*/') + 2).replace(/\/\*[\s\S]*?\*\//g, '')
  assert.ok(stripped.trimStart().startsWith('@media'))
})

test('Interact size is frozen on decoupled vars at the v55.07 values', () => {
  // Phone landscape: the compact :root action pair.
  assert.ok(section.includes('--iact-h:clamp(40px,11.4dvh,52px)'))
  assert.ok(section.includes('--iact-w:calc(1.06 * var(--iact-h))'))
  // Very narrow landscape keeps its own 36/38 pair.
  assert.ok(section.includes('--iact-h:36px;--iact-w:38px'))
  // Tablet landscape: the x1.154-unit action pair.
  assert.ok(section.includes('--iact-h:calc(1.154 * var(--unit))'))
  assert.ok(section.includes('--iact-w:calc(1.15 * var(--iact-h))'))
  // #interact is sized from the frozen vars, never from --action directly.
  const interactRules = [...section.matchAll(/#interact\{([^}]+)\}/g)].map(m => m[1])
  assert.ok(interactRules.length >= 2)
  for (const r of interactRules) {
    assert.ok(r.includes('width:var(--iact-w);height:var(--iact-h)'), 'interact sized from frozen vars')
    assert.ok(r.includes('right:var(--right)'), 'interact right-aligned with #money column')
  }
})

test('action buttons grow exactly x1.2, landscape only', () => {
  // Phone landscape: the dock arrow restated x1.2 for #actions only.
  assert.ok(section.includes('--actbtn:calc(clamp(40px,min(14.4dvh,8.1vw),56px) * 1.2)'))
  assert.ok(section.includes('#actions{grid-template-columns:repeat(2,var(--actbtn));grid-template-rows:repeat(2,var(--actbtn))}'))
  // Tablet landscape: unit action x1.154 -> x1.3848 (= x1.154 * 1.2).
  assert.ok(section.includes('--action:calc(1.3848 * var(--unit))'))
  // The movement pad is never re-gridded by this section.
  assert.ok(!/#movement\{[^}]*grid-template/.test(section), 'movement pad untouched')
})

test('Interact top centres it in the money-to-actions gap', () => {
  // Phone: midpoint of money bottom (--hud-top + 67px) and the grown
  // cluster top (100dvh - dock bottom offset - cluster height).
  assert.ok(section.includes('top:calc((var(--hud-top) + 67px + 100dvh - max(5px,env(safe-area-inset-bottom)) - 26px - 2 * var(--actbtn)) / 2)'))
  // Tablet: screen-centre based midpoint.
  assert.ok(section.includes('top:calc(50dvh + var(--pad) / 2 - 79px)'))
  // Both keep the -50% self-translate so `top` is the centre line.
  for (const r of [...section.matchAll(/#interact\{([^}]+)\}/g)].map(m => m[1]))
    assert.ok(r.includes('translate:0 -50%'))
})

test('tablet scope cannot reach coarse phones (v55.08 overlap closed)', () => {
  // The narrowed coarse alternative requires tablet-class width AND
  // height, so 741-1090px-wide coarse phones stay on the phone scope.
  assert.ok(section.includes('@media (pointer:coarse) and (min-width:1091px) and (min-height:651px) and (orientation:landscape), (min-width:1100px) and (max-width:1240px) and (min-height:700px) and (orientation:landscape)'))
})
