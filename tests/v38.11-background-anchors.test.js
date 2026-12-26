import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

// v38.11 — skill backgrounds are anchored to the point where the player
// cast the skill, never to the camera/viewport. Behavioural checks run
// each kit's background() against a recording 2D context with a fake
// view placed somewhere unrelated; the recorded world-space geometry
// must follow the cast point. (Pengy's band and Penman's realm are
// pinned by source: their draw paths need the full renderer transform.)
globalThis.Image = class { constructor() { this.naturalWidth = 100; this.naturalHeight = 50; this.complete = true } }
const {Adventure} = await import('../dist/js/core/game.js')

function recorder() {
  const calls = []
  const grad = {addColorStop() {}}
  const ctx = new Proxy({}, {
    get(t, k) {
      if (k === 'calls') return calls
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return (...a) => grad
      if (k === 'measureText') return () => ({width: 10})
      if (k === 'canvas') return {width: 1348, height: 758}
      if (typeof k === 'string') return (...a) => { calls.push([k, ...a]) }
      return undefined
    },
    set(t, k, v) { t[k] = v; return true }
  })
  return ctx
}
const VIEW = {left: 111, top: -222, width: 1600, height: 900} // deliberately unrelated to the cast points
function arena(id, level, x, y, mobs = []) {
  const g = new Adventure(null, () => {}, () => .99)
  g.select(id)
  g.ensureLevel(level)
  g.s.mp = 100000
  Object.assign(g.player, {x, y, dir: 1, grounded: true, immune: 1e6, attack: 0, vy: 0})
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  g.enemies = mobs
  g.patrol = () => {}
  g.loot = () => {}
  return g
}
const translates = ctx => ctx.calls.filter(c => c[0] === 'translate').map(c => [c[1], c[2]])
const images = ctx => ctx.calls.filter(c => c[0] === 'drawImage')

test('Ah Pen: bedroom backdrop sits 30/70 on the cast ground line (platform cast)', () => {
  const g = arena(0, 150, 1600, -328)
  g.special(5)
  const ult = g.kit.effects.find(e => e.i === 6)
  assert.ok(ult, 'D cast')
  assert.equal(ult.ulti.groundY, -328)
  const ctx = recorder()
  g.kit.background(ctx, VIEW)
  const img = images(ctx).find(c => c[4] === 1280 && c[5] === 720) // (img, dx, dy, dw, dh)
  assert.ok(img, 'bedroom drawn')
  const tr = translates(ctx).find(t => t[0] === VIEW.left && t[1] === VIEW.top)
  assert.ok(tr, 'background entered via the view translate')
  assert.equal(tr[0] + img[2], ult.fieldX - 640, 'centred on the cast field')
  assert.equal(tr[1] + img[3], -328 - 504, 'cast ground line at 70% of the backdrop height (ulti centring 30/70, xxRome 2026-12-26), not world 0')
})

test('Pinkypen: skyline backdrop sits 30/70 on the cast ground, centred on the player', () => {
  const g = arena(8, 150, 1600, -164)
  g.special(5)
  const ctx = recorder()
  g.kit.background(ctx, VIEW)
  const img = images(ctx).find(c => c[4] === 1600) // (img, dx, dy, dw, dh)
  assert.ok(img, 'skyline drawn')
  assert.equal(img[2] + 800, 1600, 'centred on cx = cast x (ulti centring, xxRome 2026-12-26)')
  assert.equal(img[3] + img[5], -164 + img[5] * .3, 'cast ground line at 70% of the backdrop height (ulti centring 30/70)')
})

test('Pendy: D garden scene box is anchored to the cast point', () => {
  const g = arena(5, 150, 1600, -164, [])
  g.special(5)
  const ctx = recorder()
  g.kit.background(ctx, VIEW)
  // Ulti centring (xxRome, 2026-12-26): box top = player line (py() = -164-32)
  // minus 70% of SCENE_H 758 — the player line divides the box 30/70.
  assert.ok(translates(ctx).some(t => t[0] === 1600 - 674 && t[1] === -196 - 758 * .7),
    `scene translated to the cast box, got ${JSON.stringify(translates(ctx).slice(0, 4))}`)
  assert.ok(!translates(ctx).some(t => t[0] === VIEW.left && t[1] === VIEW.top), 'no viewport-anchored translate')
})

test('Pengu: D aurora plate is anchored to the slam point (v38.31 aurora model)', () => {
  const g = arena(6, 150, 1600, -164, [])
  g.special(5)
  const ctx = recorder()
  g.kit.background(ctx, VIEW)
  // Tier VII: the auroraSky plate spans the two-way D area (2 * 1066 * TS(150)=1.45)
  // centred on the slam point; ulti centring (xxRome, 2026-12-26): the cast
  // ground line sits at 70% from the plate's top / 30% from its bottom.
  const w2 = 2 * 1066 * 1.45, h2 = w2 * (417 / 1344)
  const tr = translates(ctx).find(t => Math.abs(t[0] - (1600 - w2 / 2)) <= 13 && Math.abs(t[1] - (-164 - h2 * .7)) < 1)
  assert.ok(tr, `aurora translated to the slam-anchored box, got ${JSON.stringify(translates(ctx).slice(0, 4))}`)
  const img = images(ctx).find(c => Math.abs(c[4] - w2) < 1)
  assert.ok(img, 'aurora plate drawn at area width')
  assert.ok(!translates(ctx).some(t => t[0] === VIEW.left && t[1] === VIEW.top), 'no viewport-anchored translate')
})

test('Pengy venue band and Penman dream realm: source anchors', () => {
  const pengy = readFileSync(new URL('../dist/js/combat/pengy-skills.js', import.meta.url), 'utf8')
  assert.ok(pengy.includes('bx = fx.cx - bw / 2'), 'venue band centred on the cast point fx.cx')
  assert.ok(!pengy.includes('bx = viewport.left + (viewport.width - bw) / 2'), 'viewport centring gone')
  const penman = readFileSync(new URL('../dist/js/combat/penman-skills.js', import.meta.url), 'utf8')
  assert.ok(penman.includes('x=f.x,base=f.foot'), 'dream realm anchored to (f.x, f.foot)')
  assert.ok(!penman.includes('clamp(f.x,view.left'), 'view clamp gone')
})
