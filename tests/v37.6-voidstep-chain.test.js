// v37.6 (Kujipen pack batch 2): C Voidstep becomes the 5-step chain —
// steps 1/2/3/4/5/5 across tiers II–VII, capsule hit test with an exact
// 10px rear bleed, diagonal rise/dive steps, and hold-C advancement
// paced at .15s/step.
// v50.49 (xxRome, via Skills Edit chat): travel is now purely HORIZONTAL at
// every step — the step-3 rise and step-4 dive are removed (see the
// rewritten steps 3/4/5 test and the platform test below); CD stays 0.5s.
// v52.03 (timing standard): the chain window is the uniform combo window
// 1.2s (was .6s) and the chain-end CD is the standard mobility 0.8s (was
// 0.5s — the standard overrides the v50.49 value).
// v52.05 (xxRome ruling): the chain-end CD is 0.3s — a deliberate
// exception to the 0.8s standard, Kujipen only (his quick, zoomy
// identity). The 1.2s chain window is unchanged.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'

function arena(level, mobXs = []) {
  const g = new Adventure(null, () => {}, () => .99)
  g.ensureLevel(level); g.select(2)
  g.s.sharedBuild.learned={0:150,1:150,2:150,3:150,4:150,5:150,6:150} // skill-numbers rework: tests run at max Skill Lv (calibration anchor)
  const src = g.enemies[0]
  g.map = {...g.map, platforms: [], solids: [], coins: [], stamps: [], chests: []}
  Object.assign(g.player, {x: 2400, y: 0, dir: 1, immune: 1e6, attack: 0, grounded: true, vy: 0})
  g.enemies = mobXs.map(x => ({...src, id: 999, x, y: 0, base: 0, w: 74, hp: 1e13, max: 1e13, speed: 0, stun: 0, bound: 0, confused: 0, cool: 1e6}))
  g.patrol = () => {}
  g.s.mp = 1e9
  return g
}
const frames = (g, seconds, input = {}) => { for (let i = 0; i < seconds * 120; i++) g.step(1 / 120, input) }

test('chain length follows the ladder prefix: 1/2/3/4/5/5 steps at Lv10/20/50/80/100/150', () => {
  const rows = [[10, 1], [20, 2], [50, 3], [80, 4], [100, 5], [150, 5]]
  for (const [level, want] of rows) assert.equal(arena(level).voidstep.maxSteps, want, `Lv${level}`)
})

test('Tier IV runs exactly steps 1-3; the 4th press is refused, then the .3s CD releases', () => {
  const g = arena(50)
  g.player.x = 1200 // room to blink forward; at the arena wall a fresh cast is a refused zero-travel blink
  assert.equal(g.mobility(), true); assert.equal(g.mobility(), true); assert.equal(g.mobility(), true)
  assert.equal(g.voidstep.step, 3)
  assert.equal(g.mobility(), false, 'chain is complete — no 4th step at tier IV')
  frames(g, .2) // v52.05: a completed chain starts its .3s CD at once (a lapsed chain starts it at the lapse)
  assert.equal(g.mobility(), false, 'still on the chain-end CD')
  frames(g, .2)
  assert.equal(g.voidstep.step, 0)
  assert.equal(g.mobility(), true, 'CD over — a fresh chain starts')
})

test('window lapse at 1.2s ends the chain and starts the .3s CD at the lapse', () => {
  const g = arena(100)
  assert.equal(g.mobility(), true)
  frames(g, 1.3)
  assert.equal(g.voidstep.step, 0, 'chain lapsed')
  assert.equal(g.mobility(), false, 'still on the post-lapse CD')
  frames(g, .1)
  assert.equal(g.mobility(), false, 'CD (lapse + .3s) has not passed yet')
  frames(g, .45)
  assert.equal(g.mobility(), true, 'CD (lapse + .3s) has passed')
})

test('rear bleed is half the body width: a mob 8px behind is hit, one 35px behind is not', () => {
  const behind8 = arena(20, [2392])
  assert.equal(behind8.mobility(), true)
  assert.ok(behind8.enemies[0].hp < 1e13, 'mob 8px behind the start is inside the bleed')
  const behind35 = arena(20, [2365])
  assert.equal(behind35.mobility(), true)
  assert.equal(behind35.enemies[0].hp, 1e13, 'mob 35px behind is outside the bleed — the cap does not leak')
  const ahead = arena(20, [2500])
  assert.equal(ahead.mobility(), true)
  assert.ok(ahead.enemies[0].hp < 1e13, 'mob ahead in the corridor is hit')
})

test('steps 3/4/5: all horizontal — no rise, no dive, finisher — with the table distances', () => {
  // v50.49: step 3 used to rise 64 + 4*tier (80 at tier VI, y=-80, airborne)
  // and step 4 used to dive back to the floor; both are gone — y, grounded
  // and vy never change on any step, distances unchanged.
  const g = arena(100)
  g.player.dir = -1
  assert.equal(g.mobility(), true); assert.equal(g.player.x, 2100) // step 1: 300
  assert.equal(g.mobility(), true); assert.equal(g.player.x, 1770) // step 2: 330
  assert.equal(g.mobility(), true) // step 3: 300 across, level (was: rise 80)
  assert.equal(g.player.x, 1470); assert.equal(g.player.y, 0)
  assert.equal(g.player.grounded, true); assert.equal(g.player.vy, 0)
  assert.equal(g.mobility(), true) // step 4: 330 across, level (was: dive to the floor)
  assert.equal(g.player.x, 1140); assert.equal(g.player.y, 0); assert.equal(g.player.grounded, true)
  assert.equal(g.mobility(), true) // step 5 finisher: 330 * 1.15 = 380
  assert.equal(g.player.x, 760); assert.equal(g.voidstep.step, 5)
  assert.equal(g.mobility(), false, 'chain complete')
})

test('v50.49: a chain cast on a platform never changes height — step 4 no longer dives off it', () => {
  const g = arena(80)
  g.map = {...g.map, platforms: [{x: 1800, y: -195, w: 1200, h: 18}]}
  Object.assign(g.player, {x: 2000, y: -195, dir: 1, grounded: true})
  for (let n = 0; n < 4; n++) {
    assert.equal(g.mobility(), true)
    assert.equal(g.player.y, -195, `step ${n + 1} keeps the platform height (pre-v50.49 step 3 rose to -271 and step 4 landed on the ground at y=0)`)
  }
})

test('holding C advances the chain paced at .15s/step, never faster', () => {
  const g = arena(100)
  g.player.dir = -1 // the full Lv100 chain travels 1,640px; blink left so the wall never truncates it
  assert.equal(g.mobility(), true)
  frames(g, .1, {mobilityHeld: true})
  assert.equal(g.voidstep.step, 1, 'no advance before the .15s pace')
  frames(g, .2, {mobilityHeld: true})
  assert.ok(g.voidstep.step >= 2, 'advanced once the pace elapsed')
  let peak = g.voidstep.step
  for (let i = 0; i < 120; i++) { g.step(1 / 120, {mobilityHeld: true}); peak = Math.max(peak, g.voidstep.step) }
  assert.equal(peak, 5, 'held C walks the whole chain to the finisher')
})

test('a zero-travel blink into a wall is refused', () => {
  const g = arena(100)
  Object.assign(g.player, {x: 36, dir: -1})
  assert.equal(g.mobility(), false)
  assert.equal(g.voidstep.step, 0)
})
