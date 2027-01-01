import { COMBO_RESET_SECONDS } from '../progression/tiers.js';
import { nativeSpell, values } from '../progression/progression.js';
import { tierOf } from '../progression/tiers.js';
import { mobility } from '../progression/classes.js';
import { sweep, land } from './skill-motion.js';
import { SKILLS as PENDY_NUMBERS } from '../skill-numbers/pendy.js';
import { hitY } from '../world/plane.js';
// Spin Fast rebalance (Balancing, xxRome 2026-12-22, LOCAL ONLY):
// the A buff's attack-speed percent is stored in skill-numbers/pendy.js
// (A module buff.base) — flat +30% at every tier, applied as a x1.30
// multiplier on the cast clock (see springSpeed below).
const SPRING_PCT = PENDY_NUMBERS[3].buff.base;
// v52.02: D's fixed cast lock and B's lock floor live in the numbers
// file (D module CAST_LOCK, B module LOCK_FLOOR) — read them from there.
const PENDY_D_LOCK = PENDY_NUMBERS[5].CAST_LOCK,
  PENDY_B_LOCK_FLOOR = PENDY_NUMBERS[2].LOCK_FLOOR;
const Image = globalThis.Image ?? class {};

// Ported from the approved Ribbon Dancer arena. Native enemy objects own
// the transient seal and bind timers, never the persistent save record.
const W = 1348,
  H = 758,
  FLOOR = 0,
  TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  U = v => clamp(v, 0, 1),
  E = v => {
    v = U(v);
    return v * v * (3 - 2 * v);
  },
  mix = (a, b, t) => a + (b - a) * t,
  lerp = mix;
const rnd = (i, seed = 0) => {
    const v = Math.sin(i * 91.157 + seed * 17.347) * 43758.5453;
    return v - Math.floor(v);
  },
  fmt = v => Math.round(v).toLocaleString(),
  roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const skills = [{
  key: 'Z',
  name: 'Ribbons',
  type: 'Basic',
  slot: 6,
  unlock: 1,
  stages: [1, 10, 20, 50, 80, 100, 150],
  combos: 3,
  factors: [1, 1, 1.25], /* v52.07: power weights follow the rebalance framework (flat presses, x1.25 finisher), matching revised-config pendyFactors */
  timeFactors: [1, 1, 1.25], /* v52.03: step TIME follows the standard (flat 0.45s presses, final step x1.25); factors above remain the per-step POWER weights only */
  desc: 'Clockwise ribbon swing: north-west → overhead → forward → south-west (mirrored when facing left). Follow-through sweep → outward whip that continues from the second sweep, with a forceful spiralling snap. A light advancing step → flowing dash → sharp whip lunge with recoil; the ribbon roots travel with Pendy. Later tiers add finer strands and sakura glints without increasing thickness. Applies one seal and Flow per successful cast.'
}, {
  key: 'X',
  name: 'Spin Spin',
  type: 'MT1',
  slot: 0,
  unlock: 10,
  stages: [10, 20, 50, 80, 100, 150],
  combos: 1,
  factors: [1],
  desc: 'Hold X to extend a long forward cone of spinning silk ribbons, widening toward the far end, with tip width increasing by 6% per evolution tier (30% at Lv 150), and continuously attack at full reach. A continuous sakura vortex, blooming flowers and petal streams surround the thin ribbons. Each damage cycle uses native MP, damage and recovery; release to stop and retract.'
}, {
  key: 'V',
  name: 'Flowers Wow',
  type: 'ST',
  slot: 1,
  unlock: 20,
  stages: [20, 50, 80, 100, 150],
  combos: 3,
  factors: [1, 1, 1.25], /* v52.07: power weights follow the rebalance framework (flat stages, x1.25 finisher), matching revised-config pendyFactors */
  timeFactors: [1, 1, 1], /* v52.03: step TIME is the flat standard ST cast 0.80s per stage; factors above remain the per-step POWER weights only */
  desc: 'Deploy sweeping ribbons → weave the same silk into crossing figure-eights → reshape into a grand sakura pattern, tighten and whip. Ribbons remain visible during the 1.2s combo window; follow-ups inherit their current pose, with no relaunch. Boss priority, single target; finisher consumes seals and binds.'
}, {
  key: 'B',
  name: 'Tied Up Hehe',
  type: 'MT2',
  slot: 2,
  unlock: 20,
  stages: [20, 50, 80, 100, 150],
  combos: 1,
  factors: [1],
  desc: 'Petals gather; silk descends, weaves, contracts and snaps across nearby platforms. Bilateral area attack. 3s cooldown, applies seals and entanglement.'
}, {
  key: 'A',
  name: 'Spin Fast',
  type: 'Buff 1',
  slot: 3,
  unlock: 20,
  stages: [20, 50, 80, 100, 150],
  combos: 1,
  factors: [1],
  desc: 'Continuous flowing dance. +30% attack speed while active (flat at every tier), and double Flow gains.'
}, {
  key: 'S',
  name: 'Hehe Missed',
  type: 'Buff 2',
  slot: 4,
  unlock: 30,
  stages: [30, 50, 80, 100, 150],
  combos: 1,
  factors: [1],
  desc: 'Woven translucent silk barrier. Native guard 38/47/56/65/74% and +5/8/11/14/17 percentage points evasion (tiers III–VII). Press Receive hit to inspect recoil.'
}, {
  key: 'D',
  name: 'Flowers ByeBye',
  type: 'Ultimate',
  slot: 5,
  unlock: 60,
  stages: [60, 80, 100, 150],
  combos: 1,
  factors: [1],
  desc: 'Moonlit sakura garden. Sakura buds appear, bloom, then grow thin silk ribbons that swing through the battlefield before fading into falling petals. Consumes seals, binds targets. Native ultimate cooldown.'
}, {
  key: 'C',
  name: 'Petal Glide',
  type: 'Mobility',
  slot: 7,
  unlock: 10,
  stages: [10, 20, 50, 80, 100, 150],
  combos: 3,
  factors: [1, .98, .96],
  desc: 'Three aerial steps: rise forward → glide horizontally in midair → glide forward and descend onto terrain. Recast within 0.45s after steps 1–2; late presses buffer the next step. 8 MP per cast. Left/right chooses direction; interrupted chains fall naturally.'
}];
const byKey = Object.fromEntries(skills.map(s => [s.key, s]));
const gardenArt = new Image();
gardenArt.src = new URL('../../assets/skills/pendy/eternal-sakura-garden.webp', import.meta.url).href;
const sakuraSprites = new Map();
const sceneCache = new Map();
export function pendyController(g) {
  const s = g.s,
    player = g.player,
    world = g.zone.length;
  let seed = 0,
    view = {
      left: 0,
      top: -620,
      width: 1348,
      height: 758
    };
  const state = {
    player,
    get level() {
      return s.level;
    },
    get time() {
      return g.time;
    },
    get hp() {
      return s.hp;
    },
    get mobs() {
      return g.enemies.filter(m => !m.reserved);
    },
    flow: 0,
    flowNext: 0,
    combo: {},
    effects: [],
    shieldHit: -100
  };
  const platforms = () => [{
    x: 0,
    end: world,
    y: 0
  }, ...g.map.platforms.map(a => ({
    ...a,
    end: a.x + a.w
  }))];
  const height = m => m.renderHeight || m.h || m.w;
  const level = () => s.level,
    tier = () => tierOf(level()) - 1; // v37.1: shared ladder (was [20,30,60,80,100,150])
  const buffOn = k => s.boosts[k === 'A' ? 0 : 1] > 0;
  const isAlive = m => m.hp > 0,
    cy = m => m.y - height(m) * .51,
    py = () => state.player.y - 32;
  const flowSpeed = () => state.flow >= 9 ? 10 : state.flow >= 6 ? 5 : 0,
    flowDamage = () => state.flow >= 9 ? 1.1 : 1;
  // springSpeed feeds the ADDITIVE speed total in the cast lock /
  // basicRecovery, so it returns the pp-equivalent of the x1.30
  // multiplier against the unbuffed total (gear speed + Flow speed):
  // contribution C = pct*(1+T/100) gives 1+(T+C)/100 = 1.3*(1+T/100).
  const springSpeed = () => buffOn('A') ? SPRING_PCT + SPRING_PCT * (values(s).speed + flowSpeed()) / 100 : 0;
  const rank = k => Math.max(1, Math.min(byKey[k].stages.length, tierOf(level()) - tierOf(byKey[k].unlock) + 1));
  const GLIDE_DURATIONS = [.25, .23, .38],
    GLIDE_SCALES = [.92, 1.06, 1.18],
    GLIDE_LINK = .45;
  function stageFor(k) {
    const c = state.combo[k];
    return c && c.until >= state.time ? c.next : 1;
  }
  function gainFlow() {
    state.flow = Math.min(10, state.flow + (buffOn('A') ? 2 : 1));
    state.flowNext = state.time + 4;
  }
  function seal(m) {
    m.seals = Math.min(3, (m.seals || 0) + 1);
    m.sealUntil = state.time + 8;
  }
  function bind(m, d) {
    if (m.resistUntil > state.time) return;
    const duration = d * (m.boss ? .5 : 1);
    m.bindUntil = state.time + duration;
    m.resistUntil = m.bindUntil + 3;
  }
  function tempestTipScale() {
    return 1 + .06 * (rank('X') - 1);
  }
  // v52.10 (xxRome, via Skills Edit chat): Spin Spin is now a TRUE
  // cone/trapezium, superseding the v50.31/v50.44 parallel band (near
  // half-height 194 at every tier, tip 170 + 112*scale). At the top
  // rank the cone's FULL width is 150px at Pendy widening to 450px at
  // the far end of its range (half-heights 75 -> 225). Lower ranks
  // scale both widths by the old tip-growth ratio (170 + 112*scale)
  // normalised to its top-rank value (170 + 112*1.30 = 315.6), so the
  // cone grows across tiers exactly as the old tip did. The hit test
  // (inTempest) and the paint envelope read this same function, so the
  // ribbons ARE the hitbox (the v50.43 shared-profile pattern).
  // v52.12 (xxRome, via Skills Edit chat): the far/tip width widens
  // 450 -> 520px FULL width at the top rank (half-height 225 -> 260);
  // the near width stays 150 (half-height 75). Lower ranks rescale on
  // the same coneScale ladder, so every rank's far width grows by the
  // same 520/450 proportion the top rank gained.
  function tempestConeScale() {
    return (170 + 112 * tempestTipScale()) / (170 + 112 * 1.3);
  }
  function tempestHalfHeight(distance, range) {
    return tempestConeScale() * (75 + (260 - 75) * U(distance / Math.max(1, range)));
  }
  // Rear rule (in-game standard, same as Pengu's REAR): forward-facing
  // attacks stay eligible until 135px behind the player's centre —
  // body half 125 + ~10px rear margin — not just the sprite's half width.
  const REAR = 135;
  function inTempest(m, x, y, dir, range) {
    const d = (m.x - x) * dir;
    // v40.01: the cone's vertical test measures the target centre on a
    // STANDARD mob body (74 px — the game's MOB_W), not the sprite's full
    // height. The cone was calibrated for mob-sized centres (a 74-tall
    // mob's centre sits ~6 px above the aim line, inside the 24 px near
    // half-height), but a boss sprite is 137-182 tall, putting its true
    // centre ~61 px above the aim line: once a boss aggro-walked inside
    // ~240 px, every later pulse's centre test failed and the boss took
    // no further damage while the channel kept hitting mobs. Targets of
    // standard height are tested exactly as before (same cone boundary);
    // taller bodies are tested by their lower, mob-sized body, which is
    // the part the ground-sweeping ribbons actually cross.
    const cyT = hitY(g, m) - Math.min(height(m), 74) * .51;
    return d >= -REAR && Math.abs(m.x - x) <= range && Math.abs(cyT - y) <= tempestHalfHeight(d, range);
  }
  function selectTargets(k, h) {
    const p = state.player;
    const area = k === 'B' || k === 'D';
    // Ulti centring (xxRome, 2026-12-26): D's box keeps its total height
    // H=1040 (half 520) but the player line divides it Bottom 30% / Top
    // 70% — dy ∈ [−728, +312] around py(), not the old centred ±520.
    let list = state.mobs.filter(m => isAlive(m) && (k === 'X' ? inTempest(m, p.x, py(), p.dir, h.range) : Math.abs(m.x - p.x) <= h.range && (k === 'D' ? ((hitY(g, m) - height(m) * .51) - py() >= -728 && (hitY(g, m) - height(m) * .51) - py() <= 312) : Math.abs((hitY(g, m) - height(m) * .51) - py()) <= (k === 'B' ? h.range : 112)) && (area || (m.x - p.x) * p.dir >= -REAR))); // v57.00: B's vertical band is the standard range (was a fixed 245)
    list.sort((a, b) => k === 'V' && a.boss !== b.boss ? a.boss ? -1 : 1 : k === 'B' ? Math.hypot(a.x - p.x, (hitY(g, a) - height(a) * .51) - py()) - Math.hypot(b.x - p.x, (hitY(g, b) - height(b) * .51) - py()) : Math.abs(a.x - p.x) - Math.abs(b.x - p.x)); // v57.00: B sorts nearest-first in 2D
    return list.slice(0, h.targets);
  }
  function cast(slot, dirInput = {}, auto = false) {
    const skill = skills.find(a => a.slot === slot),
      p = player,
      now = g.time,
      k = skill?.key;
    if (!skill || s.id !== 5 || g.status !== 'play' || s.hp <= 0 || level() < skill.unlock || p.motion || p.action) return false;
    const cdTable = slot === 0 ? g.cooldowns : g.skillCD,
      cdKey = slot || 5;
    if (k === 'C' && state.glide && state.glide.step < 3 && now >= state.glide.start + state.glide.duration - .18) {
      state.glideQueued = {
        left: !!dirInput.left,
        right: !!dirInput.right
      };
      return true;
    }
    // v57.00: the MT2 auto-cast (auto=true, slot 2 only) skips the attack
    // and glide gates — B fires alongside whatever she is doing.
    if ((!auto && p.attack > 1e-6) || (!auto && state.glide) || (slot === 7 ? (s.motionCD > 0 && !(state.glideHoverUntil > now)) : slot < 6 && cdTable[cdKey] > 0)) return false; // v52.03: the 0.8s mobility cooldown gates a FRESH Petal Glide activation; chain steps 2-3 recast inside the GLIDE_LINK hover window (the skill's own recast rule, like Voidstep's chain) — the .18s CD this replaced never lived long enough to block them
    const h = slot === 7 ? {
      mp: 8,
      range: mobility(s).distance,
      lines: 0,
      targets: 0,
      power: 0
    } : {
      ...nativeSpell(s, slot)
    };
    h.skill = skill;
    if (s.mp < h.mp) return false;
    if (k !== 'X' && state.tempest?.released === null) endTempest();
    if (k !== 'C' && state.glideHoverUntil > 0) {
      state.glideHoverUntil = 0;
      state.glideQueued = null;
      delete state.combo.C;
    }
    let step = stageFor(k),
      factor = h.skill.factors[step - 1],
      timeFactor = h.skill.timeFactors?.[step - 1] ?? 1, /* v52.03: locks read the TIME factors, never the power weights */
      speed = Math.min(300, values(s).speed + flowSpeed() + springSpeed()),
      lock = Math.max(.18, h.baseInterval / (1 + speed / 100)) * timeFactor;
    if (k === 'D') lock = PENDY_D_LOCK;
    if (k === 'B') lock = Math.max(PENDY_B_LOCK_FLOOR, lock);
    if (k === 'C') lock = GLIDE_DURATIONS[step - 1];
    s.mp -= h.mp;
    if (slot === 7) s.motionCD = mobility(s).cooldown;else if (slot < 6) cdTable[cdKey] = h.cooldown; // v52.03: C cooldown is the standard 0.8s from mobility() (was a hard-coded .18)
    g.started = true;
    if (!auto) s.attackCD = p.attack = lock; // v57.00: the auto-cast sets NO attack lock (the lock value still times the ribbon effect itself)
    state.combo[k] = {
      next: step % h.skill.combos + 1,
      until: now + lock + (k === 'C' ? GLIDE_LINK : COMBO_RESET_SECONDS)
    };
    const list = selectTargets(k, h),
      target = list[0];
    const f = {
      k,
      start: now,
      lock,
      life: lock + .57,
      step,
      tier: tier(),
      id: ++seed,
      x: p.x,
      y: py(),
      foot: p.y,
      dir: p.dir,
      targets: list.map(m => ({
        m,
        x: m.x,
        y: cy(m)
      })),
      tx: target ? target.x : clamp(p.x + p.dir * Math.min(h.range * .65, 350), 50, world - 52),
      ty: target ? cy(target) : py(),
      range: h.range,
      flow: state.flow,
      budget: h.power * factor * flowDamage(),
      weights: h.weights || [],
      weightSum: h.weightSum || 1,
      stats: {
        ...g.attackStats
      },
      scale: g.multiplier,
      cast: g.beginDamageCast(),
      lines: h.lines,
      events: [],
      didHit: false,
      done: false,
      sealBonus: new Map()
    };
    if (k === 'Z') {
      const desired = [24, 42, 64][step - 1],
        nearest = state.mobs.filter(m => isAlive(m) && (m.x - p.x) * p.dir >= 0 && Math.abs((hitY(g, m) - height(m) * .51) - py()) <= 112).reduce((d, m) => Math.min(d, Math.max(0, (m.x - p.x) * p.dir - m.w / 2 - 34)), Infinity),
        room = p.dir > 0 ? world - 52 - p.x : p.x - 36;
      f.zMotion = {
        sx: p.x,
        sy: p.y,
        max: Math.min(desired, nearest, room),
        last: 0
      };
    }
    if (k === 'Z') {
      // Combo-flow smoothing (Pendy ladder cleanup): EVERY follow-up step inherits the
      // previous step's ribbon pose, not just step 3 — step 2 used to hard-
      // restart from step 1's arc. The previous effect is marked replaced
      // (same model as V's vReplaced) so one ribbon morphs through the
      // chain instead of two unrelated ribbons cross-fading.
      const prev = state.lastZ;
      if (step > 1 && prev && prev.step === step - 1) {
        const elapsed = now - prev.start;
        f.prevZ = {
          id: prev.id,
          x: prev.x,
          y: prev.y,
          dir: prev.dir,
          range: prev.range,
          tier: prev.tier,
          flow: prev.flow,
          foot: prev.foot,
          age: elapsed,
          p: U(elapsed / prev.lock),
          alpha: E(elapsed / .055) * (1 - U(Math.max(0, elapsed - prev.lock) / Math.max(.01, prev.life - prev.lock)))
        };
        prev.zReplaced = true;
      }
      state.lastZ = f;
      if (step === 2) state.lastSweep = f;
    }
    if (k === 'V' && step > 1) {
      const prev = [...state.effects].reverse().find(e => e.k === 'V' && e.step === step - 1 && !e.vReplaced);
      if (prev) {
        f.prevV = embracePose(prev, now);
        f.vSeed = prev.vSeed ?? prev.id;
        f.vClock = prev.vClock ?? prev.start;
        prev.vReplaced = true;
      }
    }
    if (k === 'A' || k === 'S') {
      s.boosts[k === 'A' ? 0 : 1] = h.duration;
      f.life = lock + .28;
    } else if (k === 'C') {
      const d = dirInput.left && !dirInput.right ? -1 : dirInput.right && !dirInput.left ? 1 : p.dir;
      state.glideHoverUntil = 0;
      state.glideQueued = null;
      p.dir = d;
      p.vx = 0;
      p.vy = 0;
      p.grounded = false;
      f.dir = d;
      f.glide = planGlide(p, step, d, h.range);
      f.life = lock + .95;
      state.glide = Object.assign(f.glide, {
        start: now,
        duration: lock,
        dir: d
      });
    } else {
      const first = k === 'D' ? lock * .24 : k === 'B' ? lock * .33 : k === 'V' && step === 3 ? lock * .43 : k === 'Z' ? lock * .28 : lock * .21;
      const end = lock * .94;
      for (let i = 0; i < h.lines; i++) f.events.push(h.lines === 1 ? lock * .82 : mix(first, end, i / (h.lines - 1)));
      f.life = lock + (k === 'D' ? .90 : k === 'V' ? step === 3 ? .72 : 1.1 : .55);
    }
    if (k === 'X') {
      const old = state.tempest;
      if (!old || old.released !== null) {
        state.tempest = {
          start: now,
          extend: Math.min(.30, lock * .44),
          released: null,
          releaseLength: 1,
          range: h.range,
          tier: f.tier,
          id: f.id,
          dir: p.dir,
          x: p.x,
          y: py(),
          pulse: f,
          lastHit: -99
        };
      } else {
        old.pulse = f;
        old.range = h.range;
        old.tier = f.tier;
        old.dir = f.dir;
      }
    }
    state.effects.push(f);
    state.active = f;
    g.emit(slot === 6 ? 'attack' : slot === 7 ? 'blink' : 'skill', slot);
    g.emit('save');
    g.showCast?.(slot,step,skill.combos);
    return true;
  }
  function impact(f, i) {
    const last = i === f.lines - 1,
      k = f.k,
      consume = k === 'D' || k === 'V' && f.step === 3;
    // v50.37 (xxRome Rule 3, NAMED conversion — Pendy X channel
    // pulses): the first pulse that reaches a mob pays the cast's full
    // lines in one hit event (seal applied once); later pulses pass it
    // by. The tempest visual/channel itself is unchanged.
    // v52.12 (xxRome, via Skills Edit chat): the payment is now TWO
    // ticks per pulse instead of one event — the line-event schedule's
    // first half is tick 1's window, the second half tick 2's, and each
    // tick pays its own slice of the SAME lines at first contact within
    // its window: tick 1 lines [0, split), tick 2 lines [split, lines)
    // with split = ceil(lines / 2) — 5 + 5 at the top rank's 10 lines,
    // 1 + 1 at rank 1's 2. Per-line % and the per-cast total are
    // unchanged; each tick tests the cone live at its own moment, so a
    // mob present for the whole pulse takes both ticks, while one that
    // leaves after tick 1 (or only enters the cone for tick 2) takes
    // just the tick it was present for. Seal still applies once per
    // pulse, on the mob's first tick.
    if (k === 'X') {
      const split = Math.ceil(f.lines / 2),
        tick = i < split ? 0 : 1,
        paid = f.tickPaid ??= new Map();
      for (const {
        m
      } of f.targets) {
        const live = isAlive(m) && !m.reserved && g.enemies.includes(m);
        if (!live && (m.hp > 0 || !f.cast.landed.has(m))) continue;
        if ((paid.get(m) || 0) > tick) continue;
        if (live && !inTempest(m, player.x, py(), f.dir, f.range)) continue;
        const firstTick = !paid.has(m);
        paid.set(m, tick + 1);
        if (!f.sealBonus.has(m)) f.sealBonus.set(m, 1);
        for (let j = tick * split; j < Math.min(f.lines, (tick + 1) * split); j++) g.strike(m, f.budget * f.weights[j] / f.weightSum * f.sealBonus.get(m), 0, f.scale, false, f.stats, f.cast);
        if (!live) continue;
        f.didHit = true;
        f.lastHit = g.time;
        if (state.tempest) state.tempest.lastHit = g.time;
        if (firstTick && isAlive(m)) seal(m);
      }
      if (f.didHit && !f.done) {
        gainFlow();
        f.done = true;
      }
      if (f.didHit) g.shake = Math.max(g.shake, 2.8);
      return;
    }
    for (const {
      m
    } of f.targets) {
      const live = isAlive(m) && !m.reserved && g.enemies.includes(m);
      if (!live && (m.hp > 0 || !f.cast.landed.has(m))) continue;
      if (live && k === 'X' && !inTempest(m, player.x, py(), f.dir, f.range)) continue;
      if (!f.sealBonus.has(m)) {
        const n = consume ? m.seals || 0 : 0;
        f.sealBonus.set(m, 1 + .06 * n);
        if (n) {
          m.seals = 0;
          m.sealUntil = 0;
          g.float(m.x, cy(m) - 20, 'Seals ×' + n, '#ffc5dc');
        }
      }
      g.strike(m, f.budget * f.weights[i] / f.weightSum * f.sealBonus.get(m), 0, f.scale, false, f.stats, f.cast);
      if (!live) continue;
      f.didHit = true;
      f.lastHit = g.time;
      if (k === 'X' && state.tempest) state.tempest.lastHit = g.time;
      if (last && isAlive(m)) {
        if (!consume) seal(m);
        if (k === 'B' || consume) bind(m, k === 'B' ? 2 : k === 'D' ? 3 : 2.5);
      }
    }
    if (last && f.didHit && !f.done) {
      gainFlow();
      f.done = true;
    }
    if (f.didHit) g.shake = Math.max(g.shake, last ? k === 'D' ? 7 : consume ? 5 : 2.8 : 1.2);
  }
  function endTempest() {
    const t = state?.tempest;
    if (!t || t.released !== null) return;
    t.released = state.time;
    t.releaseLength = E((state.time - t.start) / t.extend);
    for (const f of state.effects) if (f.k === 'X') f.events.length = 0;
  }
  function rawGlidePoint(g, t) {
    t = U(t);
    const travel = .18 * t + .82 * E(t);
    return {
      x: mix(g.sx, g.targetX, travel),
      y: mix(g.sy, g.targetY, g.step === 3 ? E(t) ** 1.15 : E(t))
    };
  }
  function leapPoint(g, t) {
    return rawGlidePoint(g, U(t) * (g.endT ?? 1));
  }
  function planGlide(p, step, dir, range) {
    const sx = p.x,
      sy = p.y,
      targetX = clamp(sx + dir * range * GLIDE_SCALES[step - 1], 36, world - 52),
      surfaces = platforms();
    let targetY = sy;
    if (step === 1) targetY = sy - 118;
    if (step === 3) targetY = surfaces.filter(a => targetX >= a.x && targetX <= a.end && a.y >= sy).reduce((y, a) => Math.min(y, a.y), FLOOR);
    const g = {
      sx,
      sy,
      targetX,
      targetY,
      step,
      endT: 1
    };
    // One-way platforms: a descending glide stops at the first actual surface crossed, never passes through it.
    if (step === 3 && targetY > sy) {
      for (const a of surfaces) {
        if (a.y <= sy || a.y > targetY) continue;
        let lo = 0,
          hi = 1;
        for (let i = 0; i < 28; i++) {
          const mid = (lo + hi) / 2;
          if (rawGlidePoint(g, mid).y < a.y) lo = mid;else hi = mid;
        }
        const q = rawGlidePoint(g, hi);
        if (q.x >= a.x && q.x <= a.end && hi < g.endT) g.endT = hi;
      }
    }
    const end = leapPoint(g, 1);
    g.ex = end.x;
    g.ey = end.y;
    const surface = surfaces.find(a => Math.abs(a.y - end.y) < .001 && end.x >= a.x && end.x <= a.end);
    if (step === 3 && surface) g.ey = surface.y;
    return g;
  }
  function waltzAdvance(f, t) {
    const z = f.zMotion;
    if (!z) return 0;
    t = U(t);
    if (f.step === 1) return z.max * E((t - .12) / .62);
    if (f.step === 2) return z.max * E((t - .06) / .57);
    return z.max * (E((t - .25) / .43) - .19 * E((t - .77) / .23));
  }
  function syncWaltz(f, p) {
    f.x = p.x;
    f.y = p.y - 32;
    f.foot = p.y;
  }
  function before(dt, input) {
    const p = player,
      now = g.time,
      f = state.active,
      a = state.glide;
    if (state.tempest?.released === null && input.acousticMT1 === false) endTempest();
    for (const m of g.enemies) if (m.seals && now >= m.sealUntil) m.seals = 0;
    if (state.flow && now >= state.flowNext) {
      state.flow--;
      state.flowNext += .75;
    }
    if (a) {
      const u = U((now - a.start) / a.duration),
        q = leapPoint(a, u);
      const next = sweep(g, q.x - p.x, q.y - p.y);
      p.x = next.x;
      p.y = next.y;
      p.vx = p.vy = 0;
      p.dir = a.dir;
      p.grounded = false;
      if (next.blocked) {
        a.endT *= u;
        state.glide = state.glideQueued = null;
        delete state.combo.C;
      } else if (u >= 1 - 1e-8) {
        state.glide = null;
        if (a.step === 3) land(g, a.ex, a.ey);else {
          state.glideHoverUntil = now + GLIDE_LINK;
          const queued = state.glideQueued;
          state.glideQueued = null;
          if (queued) cast(7, queued);
        }
      }
      return true;
    }
    if (state.glideHoverUntil > now && p.vy >= 0) {
      p.vx = p.vy = 0;
      p.dir = Number(!!input.right) - Number(!!input.left) || p.dir;
      return 'hover';
    }
    if (state.glideHoverUntil) {
      state.glideHoverUntil = 0;
      delete state.combo.C;
    }
    if (f?.k === 'Z') {
      const z = f.zMotion,
        d = waltzAdvance(f, (now - f.start) / f.lock);
      p.x = sweep(g, f.dir * (d - z.last)).x;
      p.vx = 0;
      p.dir = f.dir;
      z.last = d;
      return 'gravity';
    }
    return false;
  }
  function after(input) {
    const now = g.time,
      t = state.tempest,
      a = state.active;
    if (a?.k === 'Z') syncWaltz(a, player);
    if (t && t.released === null) {
      t.x = player.x;
      t.y = py();
    }
    for (const f of state.effects) {
      while (f.events.length && now - f.start + 1e-7 >= f.events[0]) {
        f.events.shift();
        // v50.37 (xxRome Rule 3): a non-X cast's lines land together in
        // one hit event at its first impact time; the remaining event
        // times were the sequential line schedule. X keeps its pulse
        // events — impact() itself converts X per mob at first contact.
        if (f.k !== 'X' && !f.merged) {
          f.merged = true;
          f.events.length = 0;
          for (let j = 0; j < f.lines; j++) impact(f, j);
        } else impact(f, f.lines - f.events.length - 1);
      }
    }
    if (t) {
      if (t.released !== null) {
        if (now - t.released >= .42) state.tempest = null;
      } else if (now + 1e-7 >= t.pulse.start + t.pulse.lock && (!input.acousticMT1 || s.mp < 7)) endTempest();
    }
    state.effects = state.effects.filter(f => now - f.start < f.life);
    if (a && now + 1e-7 >= a.start + a.lock) state.active = null;
  }
  const PALETTES = [['#f8c5d6', '#a92e63', '#ffe2cf'], ['#ffc8dc', '#a93467', '#f9d7ad'], ['#ffd2e4', '#8b2253', '#ffe1a6'], ['#f5c9e1', '#8d3e76', '#fff2c9'], ['#ffcee8', '#732555', '#fbe6cc'], ['#f2d2ff', '#69418f', '#fff3dc'], ['#f9d8ff', '#773886', '#fff1c7']];
  const scope = (c, fn) => {
    c.save();
    try {
      fn();
    } finally {
      c.restore();
    }
  };
  function glow(c, x, y, r, col, a = .6) {
    if (r <= 0 || a <= 0) return;
    scope(c, () => {
      c.globalAlpha = U(a);
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(.32, col + '66');
      g.addColorStop(1, col + '00');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    });
  }
  // v57.00 optimisation: the petal is BAKED once into an offscreen
  // sprite (identical path, gradient stops and vein stroke, drawn at a
  // reference size) and blitted per stamp — it used to rebuild a linear
  // gradient + bezier path for every one of the ~170 petal stamps per
  // frame in Tied Up Hehe. The time-squash is a ctx scale, so it
  // applies to the blit exactly as it did to the vector path. Falls
  // back to the vector path where document is unavailable (tests).
  let _petalSprite = null, _petalBakeTried = false;
  function drawPetalPath(c, size) {
    const g = c.createLinearGradient(-size, 0, size, size);
    g.addColorStop(0, '#ffedf2');
    g.addColorStop(.42, '#f7adcb');
    g.addColorStop(1, '#b53868');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, size * .72);
    c.bezierCurveTo(-size * .95, size * .10, -size * .8, -size * .65, -size * .18, -size * .75);
    c.lineTo(0, -size * .55);
    c.lineTo(size * .22, -size * .77);
    c.bezierCurveTo(size * .90, -size * .5, size * .76, size * .18, 0, size * .72);
    c.fill();
    c.strokeStyle = '#fff2ee7c';
    c.lineWidth = Math.max(.45, size * .055);
    c.beginPath();
    c.moveTo(0, size * .55);
    c.quadraticCurveTo(-size * .12, 0, -size * .06, -size * .35);
    c.stroke();
  }
  function petalSprite() {
    if (_petalBakeTried) return _petalSprite;
    _petalBakeTried = true;
    try {
      const S = 40, cv = document.createElement('canvas');
      cv.width = cv.height = S * 2;
      const bc = cv.getContext('2d');
      bc.translate(S, S);
      drawPetalPath(bc, S);
      _petalSprite = cv;
    } catch { _petalSprite = null; }
    return _petalSprite;
  }
  function petal(c, x, y, size, angle, t, a = 1, seed = 0) {
    if (a <= 0 || size <= 0) return;
    const spr = petalSprite();
    scope(c, () => {
      c.globalAlpha = U(a);
      c.translate(x, y);
      c.rotate(angle);
      c.scale(.40 + .60 * Math.abs(Math.cos(t * 3 + seed)), 1);
      if (spr) c.drawImage(spr, -size, -size, size * 2, size * 2);
      else drawPetalPath(c, size);
    });
  }
  function blossom(c, x, y, r, angle, a = 1) {
    scope(c, () => {
      c.translate(x, y);
      c.rotate(angle);
      for (let j = 0; j < 5; j++) {
        const ang = j * TAU / 5;
        petal(c, Math.sin(ang) * r * .62, -Math.cos(ang) * r * .62, r * .55, ang, 0, a, j * .14);
      }
      c.globalAlpha = a;
      c.fillStyle = '#f7d391';
      c.beginPath();
      c.arc(0, 0, Math.max(1, r * .12), 0, TAU);
      c.fill();
      for (let j = 0; j < 5; j++) {
        c.strokeStyle = '#fff5d8';
        c.lineWidth = .7;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(Math.cos(j * TAU / 5) * r * .25, Math.sin(j * TAU / 5) * r * .25);
        c.stroke();
      }
    });
  }
  function petals(c, x, y, rx, ry, age, a, count, seed, burst = false) {
    if (a <= 0) return;
    for (let i = 0; i < count; i++) {
      const ang = rnd(i, seed) * TAU,
        phase = (rnd(i, seed + 8) + age * (.22 + rnd(i, seed + 1) * .5)) % 1,
        rad = burst ? .12 + .88 * E(age / .60) : .25 + .75 * rnd(i, seed + 2);
      const xx = x + Math.cos(ang + age * (burst ? .15 : .9)) * rx * rad + Math.sin(phase * TAU + i) * 11,
        yy = y + Math.sin(ang + age * .55) * ry * rad + (burst ? -age * 34 : phase * 28 - 14),
        size = 3 + rnd(i, seed + 4) * 7;
      // Baked-stamp petal (B frame-cost fix): the sprite is rasterised
      // from petal() itself, so position, angle, flutter and alpha are
      // the live values — only the per-petal gradient + bezier + stroke
      // construction is replaced by one drawImage. Stamp r maps back to
      // petal size (sprite petal is drawn at ~0.95 x r).
      sakuraStamp(c, xx, yy, size * 1.053, ang + age * (1.5 + rnd(i, seed + 5)), a * (.45 + .55 * rnd(i, seed + 7)), 0, .40 + .60 * Math.abs(Math.cos(age * 3 + i)));
    }
  }
  // Cached blossoms/petals for richer, bounded effects across every skill.

  function sakuraStamp(c, x, y, r, angle, a, kind = 0, flutter = 1) {
    if (a <= .005 || r < .5) return;
    let im = sakuraSprites.get(kind);
    if (!im) {
      im = document.createElement('canvas');
      im.width = im.height = 96;
      const q = im.getContext('2d');
      if (kind === 0) petal(q, 48, 48, 34, 0, 0, 1, 0);else if (kind === 1) sakuraCrest(q, 48, 48, 36, 0, 1, 3);else blossom(q, 48, 48, 34, 0, 1);
      sakuraSprites.set(kind, im);
    }
    scope(c, () => {
      c.globalAlpha = U(a);
      c.translate(x, y);
      c.rotate(angle);
      c.scale(flutter, 1);
      c.drawImage(im, -r * 1.34, -r * 1.34, r * 2.68, r * 2.68);
    });
  }
  function ribbonSakura(c, pts, k, a, twist, seed, width) {
    const count = 4 + Math.floor(k / 2),
      n = pts.length - 1;
    for (let j = 0; j < count; j++) {
      const u = .07 + .9 * ((j / count + twist * .026 + rnd(j, seed + 250)) % 1),
        idx = Math.min(n - 1, Math.floor(u * n)),
        q = pts[idx],
        q2 = pts[idx + 1],
        ang = Math.atan2(q2.y - q.y, q2.x - q.x),
        phase = twist * .8 + j * 2.399,
        offset = (width + 7 + 6 * rnd(j, seed + 251)) * Math.sin(phase),
        px = q.x - Math.sin(ang) * offset,
        py = q.y + Math.cos(ang) * offset;
      const whole = j % 3 === 0;
      sakuraStamp(c, px, py, whole ? 6.5 + k * .55 : 4 + k * .35, ang + phase, a * (whole ? .88 : .72), whole ? 1 : 0, whole ? 1 : .45 + .55 * Math.abs(Math.sin(phase)));
    }
  }
  function sakuraRain(c, x, y, rx, ry, age, a, count, id) {
    if (a < .004) return;
    for (let i = 0; i < count; i++) {
      const speed = .32 + .36 * rnd(i, id + 701),
        p = (rnd(i, id + 702) + age * speed) % 1,
        vis = E(p / .12) * (1 - E((p - .83) / .17)),
        xx = x + (rnd(i, id + 703) - .5) * 2 * rx + Math.sin(age * 1.6 + i * 2.399) * (12 + 18 * rnd(i, id + 704)) + p * rx * .12,
        yy = y - ry + p * ry * 2,
        spin = i + age * (.7 + rnd(i, id + 705) * 2.4),
        r = 3.2 + 6.4 * rnd(i, id + 706);
      sakuraStamp(c, xx, yy, r, spin, a * vis * (.48 + .5 * rnd(i, id + 707)), i % 13 === 0 ? 2 : 0, .40 + .60 * Math.abs(Math.sin(spin * .75)));
    }
  }
  // A projected cloth strip: sample a moving centreline, derive tangent and rotating
  // cross-section, shade front/back independently, preserve continuous hems.
  // v57.00 optimisation: ribbon() scratch is pooled module-wide (it used
  // to allocate 3 arrays + 2 point objects per sample per call — at tier
  // VII Tied Up Hehe that was ~430 allocations per frame). ribbon() is
  // never re-entrant (path callbacks never call ribbon), so one shared
  // scratch set is safe.
  const _rPts = [], _rLeft = [], _rRight = [];
  function ribbon(c, path, width, k, a, twist, seed, detail = 70, qStep = 3, flat = false) {
    if (a <= .003 || width < .1) return;
    const pts = _rPts;
    pts.length = detail + 1;
    for (let i = 0; i <= detail; i++) {
      const u = i / detail,
        p = path(u);
      if (!Number.isFinite(p.x + p.y)) return;
      pts[i] = p;
    }
    const left = _rLeft,
      right = _rRight,
      pal = PALETTES[k],
      variant = Math.abs(Math.floor(seed)) % 5,
      hue = variant === 0 && k >= 2 ? 32 : variant === 1 ? 347 : k >= 5 && variant === 2 ? 310 : 337,
      baseSat = variant === 0 && k >= 2 ? 43 : variant === 1 ? 45 : k >= 5 && variant === 2 ? 49 : 64;
    for (let i = 0; i <= detail; i++) {
      const p = pts[i],
        before = pts[Math.max(0, i - 1)],
        after = pts[Math.min(detail, i + 1)],
        dx = after.x - before.x,
        dy = after.y - before.y,
        l = Math.hypot(dx, dy) || 1,
        u = i / detail,
        angle = twist + u * TAU * (.72 + k * .085) + Math.sin(u * TAU * 2 + seed) * .52,
        normal = Math.cos(angle),
        taper = .20 + .80 * Math.sin(Math.PI * clamp(u, .02, .98)) ** .38,
        ww = width * taper * (.11 + .89 * Math.abs(normal)) * .5;
      const nx = -dy / l,
        ny = dx / l;
      const lo = left[i] || (left[i] = {x: 0, y: 0, normal: 0, ang: 0}),
        ro = right[i] || (right[i] = {x: 0, y: 0});
      lo.x = p.x + nx * ww;
      lo.y = p.y + ny * ww;
      lo.normal = normal;
      lo.ang = angle;
      ro.x = p.x - nx * ww;
      ro.y = p.y - ny * ww;
    }
    left.length = right.length = detail + 1;
    // v57.00: the underlay + hem polylines step every 2nd sample at
    // detail >= 28 — the paths are gentle sinusoids, so the halved
    // polyline is visually identical and cuts ~3 stroke points/segment.
    const strokeStep = detail >= 28 ? 2 : 1;
    scope(c, () => {
      c.globalAlpha = a * .20;
      c.strokeStyle = pal[1];
      c.lineWidth = width * .8 + 3;
      c.lineJoin = 'round';
      c.lineCap = 'round';
      c.beginPath();
      pts.forEach((p, i) => { if (i % strokeStep && i !== detail) return; i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); });
      c.stroke();
    });
    scope(c, () => {
      c.globalAlpha = U(a);
      // Segment shading, run-merged (B frame-cost fix): brightness is
      // quantised to qStep-point steps and consecutive segments sharing a
      // (face, brightness) run are filled as ONE strip with ONE gradient
      // instead of a gradient + fill + stroke per segment — at tier VII
      // Tied Up Hehe alone built ~7,500 gradients per frame. The
      // strip polygon is the exact union of the run's segment quads, the
      // gradient uses the run's middle segment cross-line, and the run
      // outline keeps the old .6 seam stroke. Brightness steps of 3 are
      // ~1% lightness — below the antialias noise between segments.
      // v57.00: B passes qStep 6 (steps of 6 are ~2% — still below the
      // seam noise at ribbon widths) which roughly halves B's run count.
      c.lineWidth = .6;
      let runStart = 0;
      const segKey = i => {
        const l = left[i],
          sheen = Math.pow(Math.max(0, Math.cos(l.ang - .65)), 5),
          back = l.normal < 0;
        return (back ? 'b' : 'f') + Math.round((back ? 42 + sheen * 25 : 61 + sheen * 28) / qStep);
      };
      const flushRun = end => {
        const mid = left[Math.floor((runStart + end - 1) / 2)],
          mr = right[Math.floor((runStart + end - 1) / 2)],
          sheen = Math.pow(Math.max(0, Math.cos(mid.ang - .65)), 5),
          back = mid.normal < 0,
          bright = Math.round((back ? 42 + sheen * 25 : 61 + sheen * 28) / qStep) * qStep;
        // v57.00: with flat=true the run fills with its mid brightness as
        // a flat colour instead of building a 5-stop gradient. The
        // gradient ran ACROSS the strip — at B's strip widths (<=12px)
        // its cross-falloff is sub-visible, while the along-length
        // brightness (the run model itself) is the shading that reads.
        // This removes every per-run gradient from Tied Up Hehe.
        if (flat) {
          c.fillStyle = `hsl(${hue} ${baseSat}% ${bright}%)`;
        } else {
          const g = c.createLinearGradient(mid.x, mid.y, mr.x, mr.y);
          g.addColorStop(0, `hsl(${hue} ${baseSat}% ${Math.max(21, bright - 24)}%)`);
          g.addColorStop(.16, `hsl(${hue} ${baseSat}% ${Math.min(93, bright + 9)}%)`);
          g.addColorStop(.43, `hsl(${hue - 6} ${baseSat - 7}% ${Math.min(97, bright + 19)}%)`);
          g.addColorStop(.72, `hsl(${hue} ${baseSat}% ${bright}%)`);
          g.addColorStop(1, `hsl(${hue + 3} ${baseSat - 10}% ${Math.max(24, bright - 22)}%)`);
          c.fillStyle = g;
        }
        c.beginPath();
        c.moveTo(left[runStart].x, left[runStart].y);
        for (let i = runStart + 1; i <= end; i++) c.lineTo(left[i].x, left[i].y);
        for (let i = end; i >= runStart; i--) c.lineTo(right[i].x, right[i].y);
        c.closePath();
        c.fill(); // shared boundary hides antialias gaps
        c.strokeStyle = `hsl(${hue} ${baseSat}% ${bright}%)`;
        c.stroke();
      };
      let runKey = segKey(0);
      for (let i = 1; i < detail; i++) {
        const key = segKey(i);
        if (key !== runKey) {
          flushRun(i);
          runStart = i;
          runKey = key;
        }
      }
      flushRun(detail);
      for (const [edge, col] of [[left, k >= 2 ? pal[2] : '#ffcfdd'], [right, k >= 2 ? '#f9c79d' : '#a6406a']]) {
        c.strokeStyle = col;
        c.lineWidth = k >= 2 ? 1.25 : .8;
        c.globalAlpha = a * .78;
        c.beginPath();
        edge.forEach((p, i) => { if (i % strokeStep && i !== detail) return; i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); });
        c.stroke();
      }
      if (k >= 2) {
        c.globalAlpha = a * .62;
        for (let i = 6; i < detail; i += Math.max(4, 8 - Math.floor(k / 2))) {
          const l = left[i],
            r = right[i],
            p = pts[i],
            z = Math.hypot(l.x - r.x, l.y - r.y);
          if (z < 5) continue;
          const angle = Math.atan2(pts[i + 1].y - pts[i - 1].y, pts[i + 1].x - pts[i - 1].x);
          scope(c, () => {
            c.translate(p.x, p.y);
            c.rotate(angle);
            c.strokeStyle = pal[2];
            c.lineWidth = .7;
            c.beginPath();
            c.moveTo(-4, 0);
            c.quadraticCurveTo(0, -z * .22, 4, 0);
            c.quadraticCurveTo(0, z * .22, -4, 0);
            c.stroke();
            if (k >= 4) {
              c.fillStyle = '#fff3c9';
              c.fillRect(-.8, -.8, 1.6, 1.6);
            }
          });
        }
      }
    });
    ribbonSakura(c, pts, k, a, twist, seed, width);
  }
  function ring(c, x, y, rx, ry, a, k = 0, rot = 0) {
    if (a <= 0 || rx <= 0 || ry <= 0) return;
    scope(c, () => {
      c.translate(x, y);
      c.rotate(rot);
      c.globalAlpha = a * .22;
      c.strokeStyle = PALETTES[k][0];
      c.lineWidth = 8;
      c.beginPath();
      c.ellipse(0, 0, rx, ry, 0, 0, TAU);
      c.stroke();
      c.globalAlpha = a;
      c.lineWidth = 1.7;
      c.strokeStyle = PALETTES[k][2];
      c.stroke();
    });
  }
  function snapBurst(c, x, y, r, age, k, seed, a = 1) {
    if (age < 0 || age > .65 || a <= 0) return;
    const q = U(age / .65),
      alpha = (1 - q) ** 1.5 * a;
    glow(c, x, y, Math.max(8, r * (.32 + .8 * E(q))), '#ffbedb', alpha * .53);
    for (let j = 0; j < 3; j++) {
      const t = age - j * .045;
      if (t < 0) continue;
      const p = E(t / .58);
      ring(c, x, y, 8 + r * p * (.78 + j * .13), 5 + r * p * (.28 + j * .14), alpha * (.84 - j * .17), k, j * .5 - .5);
    }
    petals(c, x, y, r, r * .60, age, alpha, 10 + k * 3, seed, true);
    for (let i = 0; i < 5 + k; i++) {
      const ang = i * 2.399 + seed,
        rr = r * (.22 + .95 * E(q));
      scope(c, () => {
        c.globalAlpha = alpha * .88;
        c.strokeStyle = i % 2 ? '#ffefd5' : '#e89abd';
        c.lineWidth = 1 + 2 * (1 - q);
        c.beginPath();
        c.moveTo(x + Math.cos(ang) * rr * .61, y + Math.sin(ang) * rr * .46);
        c.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr * .7);
        c.stroke();
      });
    }
  }
  function sakuraScene(t) {
    if (gardenArt.complete && gardenArt.naturalWidth) {
      const key = "realistic-" + t;
      if (sceneCache.has(key)) return sceneCache.get(key);
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const c = canvas.getContext("2d");
      const scale = Math.max(W / gardenArt.naturalWidth, H / gardenArt.naturalHeight),
        iw = gardenArt.naturalWidth * scale,
        ih = gardenArt.naturalHeight * scale;
      c.drawImage(gardenArt, (W - iw) / 2, (H - ih) / 2, iw, ih);
      c.fillStyle = ["#130c2818", "#3e183b1a", "#38357a29", "#50205438"][t];
      c.fillRect(0, 0, W, H);
      const v = c.createRadialGradient(W * .5, H * .5, 100, W * .5, H * .5, W * .76);
      v.addColorStop(0, "#160b2229");
      v.addColorStop(1, "#13071f88");
      c.fillStyle = v;
      c.fillRect(0, 0, W, H);
      sceneCache.set(key, canvas);
      return canvas;
    }
    if (sceneCache.has(t)) return sceneCache.get(t);
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const c = canvas.getContext('2d');
    const sky = c.createLinearGradient(0, 0, 0, H);
    const palettes = [['#171a36', '#5c526d', '#dca9b4'], ['#11132a', '#514169', '#be8b9b'], ['#111b3c', '#503c74', '#bba9c5'], ['#0a0d27', '#3e3468', '#bd91be']];
    let colors = palettes[t];
    sky.addColorStop(0, colors[0]);
    sky.addColorStop(.57, colors[1]);
    sky.addColorStop(1, colors[2]);
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    const mx = [965, 1045, 965, 875][t],
      my = 125,
      r = 68 + t * 18;
    glow(c, mx, my, r * 2.6, '#f7c9db', .64);
    const moon = c.createRadialGradient(mx - r * .27, my - r * .28, 4, mx, my, r);
    moon.addColorStop(0, '#fff7dc');
    moon.addColorStop(.65, '#ffe9e0');
    moon.addColorStop(1, '#d2a7c5');
    c.fillStyle = moon;
    c.beginPath();
    c.arc(mx, my, r, 0, TAU);
    c.fill();
    scope(c, () => {
      c.beginPath();
      c.arc(mx, my, r, 0, TAU);
      c.clip();
      for (let i = 0; i < 180; i++) {
        c.fillStyle = i % 2 ? '#b49eb72b' : '#fff6df38';
        const rr = 2 + rnd(i, t + 4) * r * .20;
        c.beginPath();
        c.ellipse(mx + (rnd(i, 5) - .5) * r * 2, my + (rnd(i, 7) - .5) * r * 2, rr, rr * .7, 0, 0, TAU);
        c.fill();
      }
    });
    for (let i = 0; i < 180 + t * 150; i++) {
      const x = rnd(i, t + 3) * W,
        y = rnd(i, 23 + t) * H * .66;
      c.fillStyle = i % 7 ? '#ffe9ed70' : '#fff4d7c9';
      const r = .5 + rnd(i, 9) * 1.4;
      c.fillRect(x, y, r, r);
    }
    // Distant mountains; layered atmospheric perspective and individual pale peaks.
    for (let j = 0; j < 4; j++) {
      c.fillStyle = ['#5a536f', '#4d4869', '#393851', '#292d48'][j];
      c.beginPath();
      c.moveTo(0, H);
      for (let i = 0; i <= 90; i++) {
        const x = W * i / 90,
          y = 385 + j * 42 + Math.sin(i * .16 + j) * 52 + Math.sin(i * .42 + j) * 30 + rnd(i, j) * 13;
        c.lineTo(x, y);
      }
      c.lineTo(W, H);
      c.closePath();
      c.fill();
    }
    // Water and glimmering reflections, with ornate bridge and shrine silhouettes.
    const water = c.createLinearGradient(0, 475, 0, H);
    water.addColorStop(0, '#4e4864');
    water.addColorStop(.6, '#242c49');
    water.addColorStop(1, '#151b33');
    c.fillStyle = water;
    c.fillRect(0, 475, W, H - 475);
    for (let i = 0; i < 580; i++) {
      let y = 480 + rnd(i, 56) * (H - 480),
        x = rnd(i, 53) * W,
        len = 3 + rnd(i, 54) * 38 * (y - 450) / 300;
      c.strokeStyle = i % 5 ? '#c7a3bd25' : '#f3c9b151';
      c.lineWidth = .6 + rnd(i, 8);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + len, y);
      c.stroke();
    }
    function shrine(x, y, s, levels) {
      scope(c, () => {
        c.translate(x, y);
        c.scale(s, s);
        for (let j = 0; j < levels; j++) {
          const yy = -j * 45,
            ww = 135 - j * 26;
          c.fillStyle = '#412c42';
          c.fillRect(-ww * .34, yy - 42, ww * .68, 42);
          c.fillStyle = '#ab5967';
          for (let i = 0; i < 4; i++) {
            c.fillRect(-ww * .35 + i * ww * .23, yy - 42, 5, 42);
            c.fillStyle = '#eac58d';
            if (i < 3) c.fillRect(-ww * .29 + i * ww * .23, yy - 32, ww * .1, 17);
            c.fillStyle = '#ab5967';
          }
          c.fillStyle = '#292b43';
          c.beginPath();
          c.moveTo(-ww * .64, yy - 39);
          c.quadraticCurveTo(-ww * .22, yy - 50, 0, yy - 76);
          c.quadraticCurveTo(ww * .22, yy - 50, ww * .64, yy - 39);
          c.quadraticCurveTo(0, yy - 29, -ww * .64, yy - 39);
          c.fill();
          c.strokeStyle = '#d09b88';
          c.lineWidth = 1.3;
          c.stroke();
        }
        c.fillStyle = '#4a3449';
        c.fillRect(-84, 0, 168, 10);
      });
    }
    function island(x, y, s, i) {
      scope(c, () => {
        c.translate(x, y);
        c.scale(s, s);
        c.fillStyle = '#51455d';
        c.beginPath();
        c.moveTo(-115, 0);
        c.lineTo(-73, -10);
        c.lineTo(60, -10);
        c.lineTo(114, 0);
        c.lineTo(69, 28);
        c.lineTo(18, 90);
        c.lineTo(-17, 67);
        c.lineTo(-46, 78);
        c.lineTo(-85, 32);
        c.closePath();
        c.fill();
        c.fillStyle = '#b395af';
        c.fillRect(-100, -12, 200, 12);
        for (let j = 0; j < 18; j++) {
          c.strokeStyle = '#d6b8c141';
          c.beginPath();
          c.moveTo(-95 + rnd(j, i) * 190, 0);
          c.lineTo(-55 + rnd(j, i + 5) * 110, 30 + rnd(j, i + 9) * 44);
          c.stroke();
        }
        shrine(0, -12, .85, 2);
      });
    }
    if (t >= 2) {
      island(330, 265, .84, 1);
      island(1125, 303, .9, 3);
      if (t === 3) {
        island(675, 212, .72, 6);
        island(109, 326, .62, 7);
      }
    } else {
      shrine(t ? 955 : 1070, 475, t ? 1.2 : .65, t ? 4 : 2);
    }
    scope(c, () => {
      const x = t === 0 ? 770 : 645,
        y = 519;
      c.strokeStyle = '#4d2c42';
      c.lineWidth = 13;
      c.beginPath();
      c.moveTo(x - 190, y);
      c.quadraticCurveTo(x, y - 90, x + 190, y);
      c.stroke();
      c.strokeStyle = '#ad6c7f';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(x - 190, y - 21);
      c.quadraticCurveTo(x, y - 112, x + 190, y - 21);
      c.stroke();
      for (let i = 0; i <= 13; i++) {
        const u = i / 13,
          xx = x - 190 + 380 * u,
          yy = y - 4 * u * (1 - u) * 45;
        c.strokeStyle = '#9b6276';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(xx, yy - 6);
        c.lineTo(xx, yy - 24);
        c.stroke();
      }
    });
    // Branch silhouettes and layered sakura canopy clusters. Cached once per realm.
    function tree(x, y, s, seed) {
      scope(c, () => {
        c.translate(x, y);
        c.scale(s, s);
        const tips = [];
        function branch(x, y, ang, len, w, depth, id) {
          const x2 = x + Math.cos(ang) * len,
            y2 = y + Math.sin(ang) * len;
          c.lineCap = 'round';
          c.strokeStyle = depth > 1 ? '#38293f' : '#65445a';
          c.lineWidth = w;
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + Math.cos(ang + .25) * len * .56, y + Math.sin(ang + .25) * len * .56, x2, y2);
          c.stroke();
          if (depth === 0) {
            tips.push([x2, y2, id]);
            return;
          }
          for (let i = 0; i < 2 + (depth === 3 ? 1 : 0); i++) {
            const a = ang + (i - (depth === 3 ? 1 : .5)) * (.64 + rnd(i, id) * .44) + (rnd(i, id + 1) - .5) * .35;
            branch(x2, y2, a, len * (.58 + rnd(i, id + 2) * .19), w * .59, depth - 1, id * 3 + i + 1);
          }
        }
        branch(0, 0, -Math.PI / 2 + (rnd(seed, 9) - .5) * .35, 145, 24, 4, seed + 1);
        for (const [xx, yy, id] of tips) {
          const rr = 22 + rnd(id, 3) * 22;
          for (let j = 0; j < 28; j++) {
            const a = rnd(j, id) * TAU,
              rad = Math.sqrt(rnd(j, id + 5)) * rr,
              px = xx + Math.cos(a) * rad,
              py = yy + Math.sin(a) * rad * .68,
              sz = 3.4 + rnd(j, id + 7) * 7;
            c.fillStyle = ['#9e516e', '#b56d91', '#d28ca9', '#ebafc7', '#ffcedc', '#f7d4dc'][Math.floor(rnd(j, id + 4) * 6)];
            c.beginPath();
            c.ellipse(px, py, sz, sz * .75, a, 0, TAU);
            c.fill();
            if (j % 5 === 0) blossom(c, px, py, sz * .88, a, .83);
          }
        }
      });
    }
    for (let i = 0; i < 7; i++) tree(65 + i * 205, 523, .52 + rnd(i, t + 15) * .35, 10 + i);
    tree(28, 696, 1.27, 41);
    tree(1315, 690, 1.38, 51);
    if (t === 3) tree(650, 460, 1.08, 72);
    for (let i = 0; i < 6; i++) {
      const x = 220 + i * 185,
        y = 515 + Math.sin(i) * 22;
      glow(c, x, y - 29, 48, '#ffca83', .65);
      c.fillStyle = '#38293c';
      c.fillRect(x - 2, y - 35, 4, 36);
      c.fillStyle = '#d1a176';
      c.fillRect(x - 8, y - 38, 16, 14);
      c.fillStyle = '#ffe0a4';
      c.fillRect(x - 6, y - 36, 12, 10);
      c.fillStyle = '#492b43';
      c.fillRect(x - 10, y - 41, 20, 4);
    }
    const vign = c.createRadialGradient(W * .5, H * .43, 170, W * .5, H * .43, W * .63);
    vign.addColorStop(0, '#0000');
    vign.addColorStop(1, '#070410b0');
    c.fillStyle = vign;
    c.fillRect(0, 0, W, H);
    sceneCache.set(t, canvas);
    return canvas;
  }

  // Step 1's rotating arc, as a shared centreline: step 2's morph starts
  // from this pose (evaluated on the previous step's snapshot), so the
  // chain reads as one ribbon changing shape, not a new ribbon spawning.
  function waltzSwingPoint(f, p, age, u, offset = 0) {
    const k = f.tier,
      L = Math.min(f.range, 392 + k * 24) * (f.flow >= 3 ? 1.1 : 1),
      progress = U((p - .06) / .94),
      swing = progress * progress * (3 - 2 * progress),
      theta = -Math.PI * .75 + swing * Math.PI * 1.5,
      base = 120 + k * 8,
      front = Math.max(base, L * .90),
      up = 116 + k * 7,
      down = Math.min(up, Math.max(28, f.foot - f.y - 4)),
      lag = .63 + .055 * k,
      ang = theta - lag * (1 - u) * Math.sin(Math.PI * u * .5) + offset,
      cs = Math.cos(ang),
      sn = Math.sin(ang),
      rx = base + (front - base) * Math.max(0, cs) ** 1.5,
      ry = sn < 0 ? up : down,
      rad = u * (.92 + .08 * E(p / .15));
    return {
      x: f.x + f.dir * (cs * rx * rad + 6 * (1 - u)),
      y: f.y + sn * ry * rad + Math.sin(Math.PI * u) * Math.sin(age * 8 + u * TAU) * k * .7
    };
  }
  // Shared centreline: the third attack inherits the preceding sweep, including its tip and cloth twist.
  function waltzSweep(f, p, u, echo = false) {
    const k = f.tier,
      L = Math.min(f.range, 392 + k * 24) * (f.flow >= 3 ? 1.1 : 1),
      length = Math.max(12, L * E(p / .78) * (1 - .14 * E((p - .86) / .14))),
      crest = Math.max(20, length * .94),
      follow = E((p - .04) / .96),
      ext = crest * ((echo ? .02 : .06) + (echo ? .98 : .94) * u),
      baseY = (echo ? 66 + k * 7 : 88 + k * 9) * Math.sin(((echo ? .14 : .08) + u * (echo ? .98 : 1.05)) * Math.PI),
      settle = (echo ? 24 + k * 5 : 34 + k * 7) * E((u - (echo ? .54 : .52)) / (echo ? .46 : .48)),
      curl = echo ? 0 : (14 + k * 4) * Math.sin(u * TAU * .82 + p * 2.8) * (1 - u * .28);
    return {
      x: f.x + f.dir * ((echo ? -8 : 12) + ext + curl),
      y: f.y - baseY + settle + (echo ? 14 : -(1 - follow) * (18 + 12 * u))
    };
  }
  function waltzWhip(f, p, u, echo = false) {
    const k = f.tier,
      prior = f.prevZ || f,
      source = waltzSweep(prior, f.prevZ ? f.prevZ.p : 1, u, echo),
      L = Math.min(f.range, 392 + k * 24) * (f.flow >= 3 ? 1.1 : 1),
      endTime = f.lines === 1 ? .82 : .94;
    // Draw back gently, then transmit a sharp tension wave from root to tip.
    const wind = E(p / .25),
      delay = .26 + (endTime - .46) * u,
      release = E((p - delay) / (.15 + .05 * u)),
      follow = E((p - endTime) / Math.max(.06, 1 - endTime)),
      root = f.x + f.dir * 8;
    const gathered = {
      x: root + f.dir * (L * (.03 + .69 * u) - Math.sin(Math.PI * u) * L * .26),
      y: f.y - Math.sin(Math.PI * u) * (82 + k * 6) + u * (18 + echo * 12)
    };
    const phase = u * TAU * (1.35 + k * .10) - p * TAU * 1.5 + echo * .72,
      amp = (40 + k * 7) * Math.sin(Math.PI * u) * (.45 + .55 * (1 - release)),
      wave = U((p - .26) / (endTime - .26)),
      v = (u - wave) / .19,
      crack = (42 + k * 5) * Math.exp(-v * v) * Math.sin(v * 2.4) * E((p - .26) / .15) * (1 - follow),
      tipFlick = (24 + k * 3) * E((p - endTime + .16) / .16) * (1 - 2 * follow) * u ** 5;
    const target = {
      x: root + f.dir * (L * (.02 + 1.03 * u) + Math.cos(phase) * amp * .20),
      y: f.y + Math.sin(phase) * amp + crack - tipFlick + Math.sin(Math.PI * u) * follow * 18 + u * (10 + echo * 12 + follow * 15)
    };
    const loaded = {
      x: mix(source.x, gathered.x, wind),
      y: mix(source.y, gathered.y, wind)
    };
    return {
      x: mix(loaded.x, target.x, release),
      y: mix(loaded.y, target.y, release)
    };
  }
  // Large translucent, notched sakura petals: shaded surfaces, radial veins and gold stamens.
  function sakuraCrest(c, x, y, r, angle, a, k) {
    if (r < 2 || a <= .003) return;
    scope(c, () => {
      c.translate(x, y);
      c.rotate(angle);
      c.globalAlpha = U(a);
      for (let j = 0; j < 5; j++) {
        scope(c, () => {
          c.rotate(j * TAU / 5);
          const g = c.createLinearGradient(0, 0, 0, -r);
          g.addColorStop(0, '#fff2df');
          g.addColorStop(.26, '#f9b1cc');
          g.addColorStop(.66, '#be3c79');
          g.addColorStop(1, '#ffe0ed');
          c.fillStyle = g;
          c.strokeStyle = '#ffe4ed';
          c.lineWidth = 1.3;
          c.beginPath();
          c.moveTo(0, -r * .10);
          c.bezierCurveTo(-r * .64, -r * .31, -r * .55, -r * 1.01, -r * .16, -r * .96);
          c.lineTo(0, -r * .83);
          c.lineTo(r * .16, -r * .96);
          c.bezierCurveTo(r * .55, -r * 1.01, r * .64, -r * .31, 0, -r * .10);
          c.fill();
          c.stroke();
          c.strokeStyle = '#ffecdc';
          c.lineWidth = .8;
          for (let i = -1; i <= 1; i++) {
            c.beginPath();
            c.moveTo(0, -r * .13);
            c.quadraticCurveTo(i * r * .18, -r * .40, i * r * .19, -r * .72);
            c.stroke();
          }
        });
      }
      for (let j = 0; j < 10; j++) {
        const t = j * TAU / 10;
        c.strokeStyle = '#ffe6a8';
        c.lineWidth = 1.3;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(Math.cos(t) * r * .19, Math.sin(t) * r * .19);
        c.stroke();
        c.fillStyle = '#fff3b9';
        c.beginPath();
        c.arc(Math.cos(t) * r * .19, Math.sin(t) * r * .19, 1.7 + k * .15, 0, TAU);
        c.fill();
      }
      c.fillStyle = '#fff4dc';
      c.beginPath();
      c.arc(0, 0, r * .055, 0, TAU);
      c.fill();
    });
  }
  // Target-focused swing: a smooth caster-to-arc lead-in, followed by a wide rotating silk stroke.
  function embraceSwing(f, p, u, j, tx, ty) {
    const k = f.tier,
      s = f.step,
      dir = f.dir,
      rx = (s === 1 ? 125 : s === 2 ? 166 : 205) + k * 9,
      ry = (s === 1 ? 92 : s === 2 ? 128 : 157) + k * 6,
      side = j % 2 === 0 ? 1 : -1,
      stagger = j * .045,
      t = U((p - stagger) / Math.max(.1, 1 - stagger)),
      sweep = E(t / .86),
      ang = -Math.PI * .94 + side * (s === 1 ? 1.42 : s === 2 ? 1.8 : 2.18) * Math.PI * sweep + (s === 1 ? 0 : j * .58),
      head = ang - (1 - u) * (.95 + k * .085),
      reach = E(t / .19),
      crack = E((t - .66) / .25),
      radius = (.68 + .32 * reach) * (1 - (s === 3 ? .50 : .14) * crack),
      tilt = s === 2 ? side * .36 : s === 3 ? side * .26 : .13,
      cs = Math.cos(head),
      sn = Math.sin(head),
      ox = rx * cs * radius,
      oy = ry * sn * radius,
      arcX = tx + dir * (ox * Math.cos(tilt) - oy * Math.sin(tilt)),
      arcY = ty + ox * Math.sin(tilt) + oy * Math.cos(tilt),
      tail = E(u / .62),
      grow = E(t / .22);
    // Smoothly unfurl from Pendy rather than materializing a circle around the target.
    const startX = f.x + dir * (7 + 10 * u),
      startY = f.y + Math.sin(u * Math.PI) * (-28 - j * 5),
      guideX = mix(startX, arcX, tail),
      guideY = mix(startY, arcY, tail) - Math.sin(Math.PI * tail) * (30 + j * 8);
    return {
      x: mix(startX, guideX, grow),
      y: mix(startY, guideY, grow)
    };
  }
  // Flowers Wow: stable ribbon identities, geometry and fabric phase through all three casts.
  const EMBRACE_DETAIL = 96;
  function embraceCount(f) {
    return 2 + Math.floor(f.tier / 2);
  }
  function embraceAlpha(f, now) {
    const age = Math.max(0, now - f.start),
      tail = Math.max(0, age - f.lock),
      intro = f.prevV ? mix(f.prevV.alpha, 1, E(age / .12)) : E(age / .055),
      fade = f.step < 3 ? 1 - E((tail - .85) / .25) : 1 - E(tail / .72);
    return U(intro * fade);
  }
  function embraceTarget(f) {
    const m = f.targets[0]?.m;
    return m && isAlive(m) ? {
      x: m.x,
      y: cy(m)
    } : {
      x: f.tx,
      y: f.ty
    };
  }
  function embracePattern(f, p, u, j, tx, ty) {
    const k = f.tier,
      s = f.step,
      dir = f.dir;
    if (s === 1) return embraceSwing(f, p, u, j, tx, ty);
    const side = j % 2 === 0 ? 1 : -1,
      phase = j * TAU / embraceCount(f),
      rootX = f.x + dir * 7,
      rootY = f.y;
    const q = E(u / .44),
      v = U((u - .14) / .86),
      turn = E(p / .90),
      wave = Math.sin(Math.PI * u),
      tilt = side * (.16 + .055 * k);
    let ox, oy;
    if (s === 2) {
      // Figure-eight weaving: the fabric crosses itself and sweeps through the target.
      const th = phase + side * (v * TAU * (1.10 + k * .055) + turn * TAU * .90);
      const rx = (152 + k * 11) * (1 - .12 * E((p - .80) / .20)),
        ry = 106 + k * 8;
      ox = rx * Math.sin(th);
      oy = ry * Math.sin(2 * th) * .73;
    } else {
      // Unfold the figure-eight into a broad five-petal rosette, then tighten and whip outward.
      const gather = E((p - .43) / .29),
        snap = E((p - .76) / .18),
        recoil = E((p - .94) / .06);
      const th = phase + side * (v * TAU * (1.04 + k * .04) + turn * TAU * .71);
      const lobes = .52 + .48 * Math.cos(5 * th * .5) ** 2;
      const radius = (202 + k * 13) * lobes * (1 - .62 * gather + .54 * snap - .12 * recoil);
      const whip = (snap - .42 * recoil) * Math.pow(u, 2.5) * (88 + k * 8);
      ox = radius * Math.cos(th) + Math.cos(phase + side * 1.1) * whip;
      oy = radius * Math.sin(th) * .78 + Math.sin(phase + side * 1.1) * whip * .7;
    }
    const xx = tx + dir * (ox * Math.cos(tilt) - oy * Math.sin(tilt)),
      yy = ty + ox * Math.sin(tilt) + oy * Math.cos(tilt);
    return {
      x: mix(rootX, xx, q),
      y: mix(rootY, yy, q) - wave * (12 + j * 2)
    };
  }
  function embracePath(f, p, u, j, tx, ty) {
    const dest = embracePattern(f, p, u, j, tx, ty);
    if (!f.prevV) return dest;
    const points = f.prevV.strands[j];
    if (!points) return dest;
    const index = U(u) * EMBRACE_DETAIL,
      i = Math.floor(index),
      b = points[Math.min(i + 1, EMBRACE_DETAIL)],
      a = points[i],
      t = index - i,
      from = {
        x: mix(a.x, b.x, t),
        y: mix(a.y, b.y, t)
      },
      blend = E(p / .30);
    return {
      x: mix(from.x, dest.x, blend),
      y: mix(from.y, dest.y, blend)
    };
  }
  function embraceTwist(f, now, j) {
    return (now - (f.vClock ?? f.start)) * 7.8 + j * .9;
  }
  function embracePose(f, now) {
    const t = embraceTarget(f),
      p = U((now - f.start) / f.lock);
    return {
      alpha: embraceAlpha(f, now),
      strands: Array.from({
        length: embraceCount(f)
      }, (_, j) => Array.from({
        length: EMBRACE_DETAIL + 1
      }, (_, i) => embracePath(f, p, i / EMBRACE_DETAIL, j, t.x, t.y)))
    };
  }
  function embraceBloom(c, f, tx, ty, age, a, back) {
    const k = f.tier,
      s = f.step,
      p = U(age / f.lock),
      r = (s === 1 ? 86 : s === 2 ? 127 : 178) + k * 10,
      form = E((p - .10) / .43),
      impact = age - f.lock * .94,
      after = E(Math.max(0, impact) / .48),
      alpha = a * (1 - .55 * after),
      rot = age * (s === 3 ? .72 : .95) + s * .36;
    if (form <= 0) return;
    if (back) {
      glow(c, tx, ty, r * 1.37, '#e183b7', alpha * .28 * form);
      sakuraCrest(c, tx, ty, r * form, rot, alpha * (s === 3 ? .45 : .23), k);
      if (s >= 2) {
        sakuraCrest(c, tx, ty, r * 1.30 * form, -rot * .6, alpha * .16, k);
        ring(c, tx, ty, r * 1.12 * form, r * .54 * form, alpha * .35, k, .22);
      }
      return;
    }
    const n = 18 + s * 12 + k * 9;
    for (let i = 0; i < n; i++) {
      const theta = rnd(i, f.id + 306) * TAU + age * (i % 2 === 0 ? 1.5 : -1.1),
        rad = r * (.27 + .80 * rnd(i, f.id + 307)) * form * (1 + .65 * after),
        xx = tx + Math.cos(theta) * rad,
        yy = ty + Math.sin(theta) * rad * .79 + after * 35;
      petal(c, xx, yy, 4 + 6 * rnd(i, f.id + 308), theta + age * 3, age, alpha * .72, i);
    }
    for (let i = 0; i < 5 + s * 2 + Math.floor(k / 2); i++) {
      const angle = i * TAU / (5 + s * 2 + Math.floor(k / 2)) + rot,
        rad = r * (.82 + .25 * after) * form,
        xx = tx + Math.cos(angle) * rad,
        yy = ty + Math.sin(angle) * rad * .77;
      blossom(c, xx, yy, (9 + s * 2 + k * .75) * form, angle + age, alpha * .85);
      if (k >= 2) glow(c, xx, yy, 14 + k * 2, '#fff0da', alpha * .25);
    }
    if (impact >= 0 && s === 3) {
      const q = U(impact / .63),
        fade = a * (1 - q);
      sakuraCrest(c, tx, ty, r * (.75 + .55 * E(q)), rot, fade * .65, k);
      for (let j = 0; j < 5; j++) {
        const ang = j * TAU / 5 + rot,
          rr = r * (.24 + .95 * E(q));
        blossom(c, tx + Math.cos(ang) * rr, ty + Math.sin(ang) * rr * .8, (18 + k * 1.4) * (1 - .45 * q), ang, fade * .90);
      }
      petals(c, tx, ty, r * 1.55, r * 1.15, impact, fade * .85, 35 + k * 6, f.id + 400, true);
    }
  }
  // v38.11: the D garden scene is anchored to the cast point — a
  // 1348x758 world box centred on (f.x, f.foot - 260) — instead of
  // filling the viewport wherever the camera goes.
  // Ulti centring (xxRome, 2026-12-26): the box stays horizontally
  // centred on f.x, but vertically the player line (f.y = py() at cast)
  // sits at 70% from the box's top / 30% from its bottom, so the origin
  // is f.y − .70·SCENE_H (box centre = f.y − .20·SCENE_H).
  const SCENE_W = 1348,
    SCENE_H = 758;
  const sceneOrigin = f => ({x: f.x - SCENE_W / 2, y: f.y - SCENE_H * .7});
  function castScene(c, f, draw) {
    const o = sceneOrigin(f);
    c.save();
    c.translate(o.x, o.y);
    draw();
    c.restore();
  }
  function eternalSakura(c, f, age, a, back) {
    // Keep blooms circular in portrait. Only the garden plate uses aspect-fill.
    const W = SCENE_W,
      H = SCENE_H;
    const k = f.tier,
      p = U(age / f.lock),
      tail = Math.max(0, age - f.lock),
      fade = 1 - E(tail / .90),
      id = f.id,
      anchors = 5 + Math.floor(k / 2),
      bloom = E((p - .035) / .125),
      growth = E((p - .145) / .15),
      sweep = E((p - .22) / .70),
      rot = age * .32;
    if (back) {
      const sceneTier = [60, 80, 100, 150].filter(v => v <= level()).length - 1;
      scope(c, () => {
        c.globalAlpha = E(p / .13) * fade * .95;
        c.drawImage(sakuraScene(Math.max(0, sceneTier)), 0, 0);
      });
      sakuraRain(c, W * .5, H * .5, W * .5, H * .5, age, a * .65, 100 + k * 10, id + 810);
      return;
    }
    for (let j = 0; j < anchors; j++) {
      const cx = W * (.10 + .80 * j / Math.max(1, anchors - 1)),
        cy = H * (.32 + .19 * (j % 2)) + (rnd(j, id + 11) - .5) * 58,
        r = (52 + k * 8) * (j % 2 ? .85 : 1.10),
        bud = E((p - .015 - j * .003) / .055),
        open = E((p - .035 - j * .004) / .13),
        visibility = a * bud * fade;
      if (visibility < .003) continue;
      // Closed bud appears before its five petals spread outward.
      if (open < 1) {
        for (let l = 0; l < 5; l++) {
          const ang = l * TAU / 5 + rot;
          scope(c, () => {
            c.translate(cx + Math.sin(ang) * r * .28 * open, cy - Math.cos(ang) * r * .28 * open);
            c.rotate(ang);
            c.scale(.34 + .66 * open, .55 + .45 * open);
            petal(c, 0, -r * .19 * bud, r * .48 * bud, 0, age, visibility * (1 - open), l);
          });
        }
      }
      glow(c, cx, cy, r * 1.65, '#ffd6eb', visibility * .24 * open);
      sakuraCrest(c, cx, cy, r * (.24 + .76 * open), rot + j * .28, visibility * open * .82, k);
      if (k >= 3) sakuraCrest(c, cx, cy, r * 1.27 * open, -rot + j, visibility * open * .24, k);
      for (let l = 0; l < 2 + Math.floor(k / 3); l++) {
        if (growth <= 0) continue;
        const direction = (j + l) % 2 ? -1 : 1,
          phase = j * .87 + l * 1.7,
          angle = phase + direction * (sweep * TAU * 1.35 + rot),
          reach = (220 + k * 24) * growth,
          curve = 1.05 + .13 * k,
          op = visibility * growth * (l === 0 ? .98 : .74);
        const path = u => {
          const theta = angle - direction * (1 - u) * (curve + Math.sin(u * TAU) * .45),
            len = reach * u * (.90 + .10 * Math.sin(age * 3 + phase));
          return {
            x: cx + Math.cos(theta) * len * 1.18,
            y: cy + Math.sin(theta) * len * .69 + Math.sin(u * TAU * 1.25 - age * 6 + phase) * 27 * u * growth
          };
        };
        ribbon(c, path, l === 0 ? 9 : 5.5, k, op, age * 6 + phase, id + j * 19 + l, 88);
        const tip = path(1);
        sakuraStamp(c, tip.x, tip.y, 12 + k * 1.3, angle, op, 1);
      }
      if (growth > 0) sakuraRain(c, cx, cy, r * 2.1, r * 1.9, age, visibility * growth * .8, 13 + k * 3, id + 200 + j);
    }
    if (f.lastHit !== undefined) {
      const q = state.time - f.lastHit;
      if (q < .42) {
        for (const target of f.targets) {
          if (!isAlive(target.m)) continue;
          const so = sceneOrigin(f),
            xx = target.m.x - so.x,
            yy = cy(target.m) - so.y;
          sakuraCrest(c, xx, yy, (55 + k * 9) * (.55 + E(q / .25)), rot, a * (1 - U(q / .42)) * .67, k);
          snapBurst(c, xx, yy, 75 + k * 10, q, k, id + target.m.id, a * .55);
        }
      }
    }
    sakuraRain(c, W * .5, H * .5, W * .49, H * .50, age, a * .80 * bloom, 70 + k * 10, id + 812);
  }
  function effect(c, f, back = false) {
    if (f.k === 'X') return;
    const age = state.time - f.start,
      p = U(age / f.lock),
      tail = Math.max(0, age - f.lock),
      a = E(age / .055) * (1 - U(tail / Math.max(.01, f.life - f.lock))) * (f.k !== 'C' && state.effects.some(e => e.k === f.k && e.id > f.id) ? 1 - U((state.time - state.effects.find(e => e.k === f.k && e.id > f.id).start) / .17) : 1),
      k = f.tier,
      seed = f.id,
      dir = f.dir,
      w = 10,
      x = f.x,
      y = f.y,
      t = age / f.lock;
    let tx = f.targets[0] && isAlive(f.targets[0].m) ? f.targets[0].m.x : f.tx,
      ty = f.targets[0] && isAlive(f.targets[0].m) ? cy(f.targets[0].m) : f.ty;
    if (f.k === 'V' && f.vReplaced) return;
    if (f.k === 'Z' && f.zReplaced) return;
    if (f.k === 'Z' && f.step === 2 && state.effects.some(e => e.k === 'Z' && e.prevZ?.id === f.id)) return;
    if (a <= 0 && !(f.k === 'Z' && f.step >= 2 && f.prevZ) && !(f.k === 'V' && embraceAlpha(f, state.time) > 0)) return;
    const end = f.lock * .94,
      hit = age - end;
    if (f.k === 'D') {
      eternalSakura(c, f, age, a, back);
      return;
    }
    if (back) {
      if (f.k === 'V') {
        const opacity = embraceAlpha(f, state.time);
        embraceBloom(c, f, tx, ty, age, opacity, true);
        sakuraRain(c, tx, ty - 30, 140 + k * 12, 160 + k * 6, age, opacity * .77, 18 + k * 5, f.vSeed ?? seed);
        return;
      }
      const area = f.k === 'B' ? Math.min(f.range, 590) : f.k === 'V' ? 140 + k * 12 : f.k === 'Z' ? Math.min(f.range, 390) * .6 : 85 + k * 9;
      const q = f.k === 'C' && f.glide ? leapPoint(f.glide, U(age / f.lock)) : null;
      const xx = q ? q.x : f.k === 'V' ? tx : f.k === 'Z' ? x + dir * area * .65 : x,
        yy = q ? q.y - 32 : f.k === 'V' ? ty : y;
      sakuraRain(c, xx, yy - 30, area, Math.min(200, area * .75 + 45), age, a * .77, 18 + k * 5, seed + 913);
      return;
    }
    if (f.k === 'Z') {
      if (f.zMotion) {
        const z = f.zMotion,
          d = f.x - z.sx;
        if (Math.abs(d) > 3) {
          const fade = 1 - U(tail / .38);
          for (let i = 0; i < 6 + k; i++) {
            const u = rnd(i, seed + 701),
              xx = mix(z.sx, f.x, u),
              yy = mix(z.sy, f.foot, u) - 8 - 12 * rnd(i, seed + 702) - tail * 24;
            petal(c, xx, yy, 2.8 + rnd(i, seed + 703) * 3.5, age * 4 + i, age, a * fade * .6 * (.35 + .65 * u), i);
          }
        }
      }
      const s = f.step,
        L = Math.min(f.range, 392 + k * 24) * (f.flow >= 3 ? 1.1 : 1),
        reach = E(p / (s === 1 ? .82 : s === 2 ? .78 : .72)),
        release = 1 - .14 * E((p - .86) / .14),
        length = Math.max(12, L * reach * release),
        thin = w * (s === 3 ? 1.02 : 1),
        coil = Math.max(0, 1 - E((p - .84) / .16));
      if (s === 1) {
        const sweepPoint = (u, offset = 0) => waltzSwingPoint(f, p, age, u, offset);
        ribbon(c, u => sweepPoint(u), 10, k, a, age * 5.4 + 1.1, seed, 90);
        if (k >= 2) {
          scope(c, () => {
            c.globalAlpha = a * .54;
            c.strokeStyle = PALETTES[k][2];
            c.lineWidth = .9;
            c.beginPath();
            for (let i = 0; i <= 56; i++) {
              const u = i / 56,
                q = sweepPoint(u, -.055 * Math.sin(Math.PI * u));
              if (i === 0) c.moveTo(q.x, q.y - 3);else c.lineTo(q.x, q.y - 3);
            }
            c.stroke();
          });
        }
        const tip = sweepPoint(1);
        petals(c, tip.x, tip.y, 20 + k * 5, 18 + k * 3, age, a * .66, 4 + k * 2, seed);
        if (k >= 3) {
          for (let i = 0; i < k - 1; i++) {
            const u = .32 + (i * .21 + age * .7) % .65,
              q = sweepPoint(u);
            glow(c, q.x, q.y, 5 + k, '#fff0d9', a * .30);
            if (k >= 5 && i % 2 === 0) blossom(c, q.x, q.y, 4 + k * .4, age + i, a * .70);
          }
        }
      } else if (s === 2) {
        const crest = Math.max(20, length * .94),
          prior = f.prevZ,
          // Morph out of step 1's final arc pose over the first 16% of
          // this step (same wind-blend shape as step 3's whip handover).
          blend = prior ? E(p / .16) : 1,
          op = prior ? mix(prior.alpha, 1, E(p / .14)) * (1 - U(tail / Math.max(.01, f.life - f.lock))) : a,
          sweepPath = (u, echo = false) => {
            const q = waltzSweep(f, p, u, echo);
            if (!prior || blend >= 1) return q;
            const s1 = waltzSwingPoint(prior, prior.p, prior.age + age, u);
            return {
              x: mix(s1.x, q.x, blend),
              y: mix(s1.y, q.y, blend)
            };
          };
        ribbon(c, u => sweepPath(u), 10, k, op, age * 8.9 + .7, seed + 29, 88);
        if (k >= 1) ribbon(c, u => sweepPath(u, true), 6.8, k, op * .46, age * 8.3 + 1.4, seed + 41, 74);
        petals(c, x + dir * (crest * .78), y - 24, 50 + crest * .15, 42 + k * 4, age, op * .72, 10 + k * 2, seed + 3);
        glow(c, x + dir * (crest * .55), y - 58, 34 + k * 6, '#fff1f6', op * .13);
      } else {
        const prior = f.prevZ,
          opacity = prior ? mix(prior.alpha, 1, E(p / .14)) * (1 - U(tail / Math.max(.01, f.life - f.lock))) : a,
          baseId = prior ? prior.id : seed,
          twist = prior ? prior.age * 8.9 + .7 + age * 8.9 : age * 8.9 + .7;
        const path = u => waltzWhip(f, p, u);
        ribbon(c, path, 10, k, opacity, twist, baseId + 29, 88);
        if (k >= 1) ribbon(c, u => waltzWhip(f, p, u, true), 6.8, k, opacity * .46, (prior ? prior.age : 0) * 8.3 + 1.4 + age * 8.3, baseId + 41, 74);
        const tip = path(1),
          snapAge = age - f.lock * (f.lines === 1 ? .82 : .94);
        if (p > .30 && p < .96) {
          scope(c, () => {
            c.globalAlpha = opacity * .36 * Math.sin(Math.PI * U((p - .30) / .66));
            c.strokeStyle = '#ffe7bd';
            c.lineWidth = 1.2;
            c.beginPath();
            for (let i = 0; i <= 50; i++) {
              const u = i / 50,
                q = path(u);
              if (i === 0) c.moveTo(q.x, q.y - 3);else c.lineTo(q.x, q.y - 3);
            }
            c.stroke();
          });
        }
        petals(c, tip.x, tip.y, 42 + k * 8, 30 + k * 4, age, opacity * .8, 15 + k * 4, seed + 7);
        if (snapAge >= 0) {
          snapBurst(c, tip.x, tip.y, 85 + k * 12, snapAge, k, seed + 9, opacity);
          blossom(c, tip.x, tip.y, (17 + k * 2) * (1 + E(snapAge / .25)), age * 3, opacity * (1 - U(snapAge / .48)));
        }
      }
      if (f.lastHit !== undefined) snapBurst(c, tx, ty, 34 + k * 8 + (s === 3 ? 26 : 0), state.time - f.lastHit, k, seed, a * .8);
    } else if (f.k === 'V') {
      const s = f.step,
        n = embraceCount(f),
        opacity = embraceAlpha(f, state.time),
        chainSeed = f.vSeed ?? seed,
        chainAge = state.time - (f.vClock ?? f.start);
      // Only the opening cast unfurls. Follow-ups morph the same centreline samples into new shapes.
      for (let j = 0; j < n; j++) {
        const path = u => embracePath(f, p, u, j, tx, ty),
          op = opacity * (j === 0 ? .98 : .68);
        ribbon(c, path, j === 0 ? 9 : 5, k, op, embraceTwist(f, state.time, j), chainSeed + 13 * j, EMBRACE_DETAIL);
        const tip = path(1);
        petals(c, tip.x, tip.y, 26 + k * 4 + s * 5, 24 + k * 3, chainAge, op * .82, 7 + k * 2, chainSeed + 29 + j);
        blossom(c, tip.x, tip.y, 10 + k * .8 + s * 2, chainAge * 2 + j, op * .88 * (f.prevV ? 1 : E(p / .18)));
      }
      embraceBloom(c, f, tx, ty, age, opacity, false);
      if (f.lastHit !== undefined) {
        const r = (s === 1 ? 75 : s === 2 ? 100 : 154) + k * 11,
          lastAge = state.time - f.lastHit;
        glow(c, tx, ty, r * .75, '#ffbcd9', opacity * .45 * (1 - U(lastAge / .21)));
        if (s !== 3 || hit < 0) snapBurst(c, tx, ty, r, lastAge, k, seed + 15, opacity * .65);
      }
      if (s === 3 && hit >= 0) {
        snapBurst(c, tx, ty, 218 + k * 15, hit, k, seed + 19, opacity);
        for (let j = 0; j < 3; j++) {
          const q = hit - j * .045;
          if (q >= 0 && q < .5) ring(c, tx, ty, Math.max(5, (180 + k * 10) * E(q / .5)), Math.max(4, (95 + k * 6) * E(q / .5)), opacity * (1 - U(q / .5)) * .70, k, j * .62 - .62);
        }
      }
    } else if (f.k === 'B') {
      const spread = Math.min(f.range, 610),
        gather = E(Math.min(1, p / .22)),
        descend = E((p - .06) / .28),
        weave = E((p - .28) / .30),
        contract = 1 - .68 * E((p - .66) / .18),
        burst = E((p - .82) / .14),
        n = 6 + k;
      const globalAlpha = a * (.94 - .18 * burst);
      // v57.00 optimisation (measured, profile-pendy): ambient stamp
      // counts are hard-capped — at 12 lanes the uncapped counts stacked
      // to ~1,400 stamps/frame. The caps keep the same density read.
      sakuraRain(c, x, y - 150, spread * .72, 180 + k * 10, age, .56 + weave * .18, Math.min(36, 24 + k * 5), seed + 401);
      petals(c, x, y - 8, spread * .85, 165 + k * 14, age, globalAlpha * .70, Math.min(40, 42 + k * 5), seed + 402);
      for (let j = 0; j < n; j++) {
        const spot = f.targets[j % Math.max(1, f.targets.length)]?.m;
        const lane = j / Math.max(1, n - 1) - .5;
        const xx = spot ? spot.x : clamp(x + lane * spread * 1.82, 44, world - 44);
        const yy = spot ? cy(spot) : y;
        const sourceY = spot ? spot.y - height(spot) * 1.20 : f.foot - 74 * 1.20; // Blossom centre 20% of mob height above its head.
        const sourceX = xx + Math.sin(j * 1.73) * 22;
        const phase = j * 1.947 + age * .55;
        const blossomSize = (14 + k * 2) * (0.68 + .32 * gather);
        if (gather < 1 || burst < 1) {
          blossom(c, sourceX, sourceY, blossomSize, age * .82 + j, globalAlpha * .92);
          glow(c, sourceX, sourceY, 20 + k * 3, '#ffdbe9', globalAlpha * .16);
          ring(c, sourceX, sourceY, 16 + 28 * gather, 4 + 10 * gather, globalAlpha * .22, k);
        }
        const baseR = (54 + k * 8) * contract;
        const weaveR = (78 + k * 10) * (1 - .34 * burst);
        // main descending ribbons
        // v57.00: at tier VI+ the thinnest duplicate strand (r=5, alpha
        // .36) is dropped — 12 lanes x 6 strands was the frame spike.
        for (let r = 0; r < (k >= 5 ? 5 : 3 + Math.floor(k / 2)); r++) {
          const off = (r - 1) * (10 + k * 1.3),
            sw = r % 2 ? -1 : 1;
          const path = u => {
            const q = u,
              lead = descend * Math.pow(q, .84),
              spin = q * TAU * (1.10 + .08 * r) + phase;
            const sway = Math.sin(spin) * baseR * (.10 + .04 * r) * descend;
            const bow = Math.sin(Math.PI * q) * baseR * (.08 + .03 * r);
            return {
              x: mix(sourceX + sw * off, xx, lead) + sway - sw * bow * .12,
              y: mix(sourceY, yy + 26, lead) + Math.cos(spin) * baseR * .14 * descend
            };
          };
          if (p < .94) ribbon(c, path, r === 0 ? 11.8 : 7.4 - r * .4, k, globalAlpha * (r === 0 ? .96 : .66 - r * .06), age * (7.2 + .22 * r) + j, seed + 40 + j * 7 + r, 30, 10, true); // v57.00: detail 88->30 + qStep 10 (smooth sinusoid paths; the strip is ~12px wide so 10-point brightness steps stay invisible — measured in profile-pendy)
        }
        // woven cradle around lower half of target zone
        for (let r = 0; r < 2 + Math.floor(k / 3); r++) {
          const phase2 = phase + r * .88;
          const path = u => {
            const theta = -Math.PI * .12 + u * (Math.PI * 1.36);
            const rad = weaveR * (.44 + .12 * Math.sin(u * TAU * 2 + phase2)) * weave;
            return {
              x: xx + Math.cos(theta + phase2 * .06) * rad,
              y: yy + 22 + Math.sin(theta) * (30 + k * 6) + Math.sin(u * TAU * 2 + phase2) * 10
            };
          };
          if (weave > 0.02) ribbon(c, path, 6.8 - r * .42, k, globalAlpha * (.42 + .10 * weave), age * 5.6 + j + r, seed + 140 + j * 5 + r, 26, 10, true); // v57.00: detail 74->26 + qStep 10
        }
        // side swings and snap finish
        if (weave > 0.08) {
          for (let r = 0; r < 2; r++) {
            const sign = r === 0 ? -1 : 1;
            const path = u => {
              const q = u,
                theta = (-.72 + 1.44 * q) * sign;
              const rad = (22 + weaveR * (.32 + .46 * q)) * (1 - .18 * burst);
              return {
                x: xx + Math.cos(theta) * rad,
                y: yy + 10 + Math.sin(theta) * (42 + k * 7)
              };
            };
            ribbon(c, path, 7.2, k, globalAlpha * (.36 + .16 * weave), age * 6.4 + j + r, seed + 220 + j * 3 + r, 22, 10, true); // v57.00: detail 58->22 + qStep 10
          }
        }
        petals(c, xx, yy + 4, 42 + k * 5, 34 + k * 4, age + j * .03, globalAlpha * .42, Math.max(4, Math.round((8 + k) * 6 / n)), seed + 280 + j); // v57.00: per-lane petal count scales down as lane count rises (hard cap on total stamps)
        if (j % 2 === 0) blossom(c, xx, yy - (20 + k * 2), 7 + k * 1.2, age + j * .4, globalAlpha * .58);
        if (hit >= 0) {
          snapBurst(c, xx, yy, 104 + k * 17, hit, k, seed + j, globalAlpha * .94);
          ring(c, xx, yy + 20, Math.max(8, 44 * E(hit / .26)), Math.max(4, 18 * E(hit / .26)), globalAlpha * .28, k);
        }
      }
      if (hit >= 0) {
        ring(c, x, f.foot - 4, Math.max(10, spread * E(hit / .58)), Math.max(7, 126 * E(hit / .58)), a * .72, k);
        glow(c, x, y + 8, 60 + k * 9, '#ffd6e7', a * .10);
      }
    } else if (f.k === 'C') {
      const g = f.glide;
      if (!g) return;
      const head = U(age / f.lock),
        after = Math.max(0, age - f.lock),
        fade = 1 - U(after / .72),
        start = U((age - f.lock - .10) / .62) * head,
        dist = Math.hypot(g.ex - g.sx, g.ey - g.sy),
        step = g.step || 1;
      if (dist < 1) return;
      const trailCount = 2 + Math.floor(k / 3) + (step > 1 ? 1 : 0);
      for (let j = 0; j < trailCount; j++) {
        const phase = j * 1.9 + step * .45,
          amp = (9 + k * 2 + j * 4) * (step === 2 ? 1.08 : 1),
          opacity = a * (j === 0 ? .94 : .68 - j * .06) * (step === 3 ? 1.05 : 1),
          width = j === 0 ? 8.6 : 5.4 - j * .22;
        ribbon(c, u => {
          const t = mix(head, start, u),
            q = leapPoint(g, t),
            lag = Math.sin(Math.PI * u * .92),
            curl = Math.sin(u * TAU * (1.05 + .08 * step + k * .08) - age * (8.4 + .28 * step) + phase);
          const flow = step === 1 ? 1 : step === 2 ? 1.22 : 1.16;
          return {
            x: q.x - f.dir * lag * (13 + j * 6) * curl * flow,
            y: q.y - 31 + lag * amp * curl + Math.sin(u * Math.PI) * ((step - 2) * 6) + after * (j - 1) * 10 * u
          };
        }, width, k, opacity, age * (8.2 + .25 * step) + j, seed + j + step * 13, 82);
      }
      const n = 24 + k * 10 + step * 8;
      for (let i = 0; i < n; i++) {
        const t = rnd(i, seed + 4) * head,
          passed = age - t * f.lock;
        if (passed < 0 || passed > .88) continue;
        const q = leapPoint(g, t),
          spread = (8 + passed * 58) * (rnd(i, seed + 2) - .5),
          drift = (step === 2 ? 22 : 14) + rnd(i, seed + 8) * 54,
          xx = q.x - f.dir * passed * drift,
          yy = q.y - 31 + spread + Math.sin(age * 5.5 + i * .9) * 6 + passed * (24 + step * 3),
          alpha = (1 - passed / .88) * fade * .92;
        petal(c, xx, yy, 3.2 + rnd(i, seed + 6) * 5.1, i + age * 4, age, alpha, i);
        if (k >= 3 && i % (step === 3 ? 7 : 9) === 0) blossom(c, xx, yy, 4.5 + k * .42, i + age * 2, alpha * .82);
      }
      const q = leapPoint(g, head);
      petals(c, q.x, q.y - 31, 22 + k * 4 + step * 4, 22 + k * 3 + step * 4, age, a * .50, 6 + k * 2 + step, seed + 88 + step);
      if (after > 0 && step === 3) petals(c, g.ex, g.ey - 10, 44 + k * 6 + step * 4, 18 + k * 3, after, a * .82, 10 + k * 2 + step, seed + 90 + step, true);
    } else if (f.k === 'A' || f.k === 'S') {
      ring(c, x, y, 50 + 100 * E(p), 28 + 56 * E(p), a * .75, k);
      petals(c, x, y, 88, 85, age, a, 18 + k * 2, seed);
    }
  }
  function playerBuff(c, back) {
    const p = state.player,
      x = p.x,
      y = py(),
      k = tier(),
      t = state.time;
    if (buffOn('A') && back) {
      for (let j = 0; j < 2 + Math.floor(k / 2); j++) {
        const phase = j * TAU / 4;
        ribbon(c, u => {
          const ang = u * TAU * 1.55 + t * 2.8 + phase,
            rr = 62 + k * 8;
          return {
            x: x + Math.cos(ang) * rr,
            y: y + Math.sin(ang) * rr * .58 + Math.sin(u * TAU) * 14
          };
        }, 8, k, .68, t * 4 + j, 12 + j, 60);
      }
      petals(c, x, y, 85 + k * 9, 70 + k * 6, t, .55, 14 + k, 32);
    }
    if (back && (buffOn('A') || buffOn('S'))) sakuraRain(c, x, y - 45, 110 + k * 9, 125 + k * 6, t, .75, 26 + k * 4, 902);
    if (buffOn('S') && back) {
      glow(c, x, y, 90 + k * 7, '#dba0c7', .18);
    }
    if (buffOn('S') && !back) {
      const pulse = Math.exp(-Math.max(0, t - state.shieldHit) * 9),
        r = 69 + k * 7 + 24 * pulse;
      for (let j = 0; j < 4; j++) {
        const a = j * TAU / 4,
          tilt = a * .6;
        ribbon(c, u => {
          const ang = u * TAU * 1.04 + t * .75 + a,
            dx = Math.cos(ang) * r,
            dy = Math.sin(ang) * r * .76;
          return {
            x: x + dx * Math.cos(tilt) - dy * Math.sin(tilt),
            y: y + dx * Math.sin(tilt) + dy * Math.cos(tilt)
          };
        }, 9, k, .58 + pulse * .25, t * 2 + j, 34 + j, 72);
      }
      if (pulse > .07) snapBurst(c, x, y, r * 1.5, t - state.shieldHit, k, 32, .65);
    }
  }
  function paintTempest(c, back) {
    const t = state.tempest;
    if (!t) return;
    const age = state.time - t.start,
      k = t.tier,
      release = t.released === null ? 0 : U((state.time - t.released) / .42),
      a = E(age / .08) * (1 - E(release)),
      reach = t.released === null ? E(age / t.extend) : t.releaseLength * (1 - .82 * E(release));
    if (a < .003 || reach < .005) return;
    const x = t.x,
      y = t.y,
      dir = t.dir,
      len = t.range * reach,
      turns = 2.1 + k * .23,
      amp = tempestHalfHeight(len, t.range),
      spin = age * (7.6 + k * .45),
      id = t.id;
    // Two long intertwined silk strips, and fine subsidiary filaments, not thicker ribbons.
    const helix = (u, j) => {
      const phase = j * Math.PI + spin - u * TAU * turns,
        env = E(u / .07);
      const r = tempestHalfHeight(u * len, t.range) * env;
      return {
        x: x + dir * u * len,
        y: y + Math.sin(phase) * r
      };
    };
    const count = 2 + (k >= 2 ? 1 : 0) + (k >= 5 ? 1 : 0);
    for (let j = 0; j < count; j++) {
      if (j % 2 === 0 !== back) continue;
      const primary = j < 2;
      const path = u => helix(u, j < 2 ? j : j - .5);
      ribbon(c, path, primary ? 7 : 3.3, k, a * (primary ? .98 : .66), spin * .52 + j * .9, id + j * 13, 110 + k * 8);
    }
    if (back) {
      glow(c, x + dir * len * .55, y, Math.max(15, Math.min(240, len * .58)), '#eaa3c4', a * .15);
      return;
    }
    // Petals continuously stream from the root to the tip, spiralling in the wake.
    // Deterministic sampling avoids allocating persistent particles at each hit.
    for (let i = 0; i < 65 + k * 15; i++) {
      const v = (rnd(i, id + 51) + age * (.32 + .55 * rnd(i, id + 52))) % 1,
        phase = rnd(i, id + 53) * TAU + spin * .62 - v * TAU * turns,
        rad = tempestHalfHeight(v * len, t.range) * (.22 + .78 * rnd(i, id + 54)) * E(v / .07),
        xx = x + dir * v * len,
        yy = y + Math.sin(phase) * rad;
      petal(c, xx, yy, 3.1 + 5.2 * rnd(i, id + 56), phase + age * 2.2, age, a * (.46 + .52 * rnd(i, id + 57)), i);
    }
    // Falling petals in the widening cone, kept within its envelope.
    for (let i = 0; i < 42 + k * 8; i++) {
      const u = rnd(i, id + 901),
        ph = (rnd(i, id + 902) + age * (.42 + .4 * rnd(i, id + 903))) % 1,
        r = tempestHalfHeight(u * len, t.range),
        xx = x + dir * u * len,
        yy = y - r + 2 * r * ph;
      sakuraStamp(c, xx, yy, 4 + 5 * rnd(i, id + 904), i + age * 2, a * .78 * E(ph / .10) * (1 - E((ph - .85) / .15)), i % 11 === 0 ? 1 : 0, .48 + .52 * Math.abs(Math.sin(i + age * 3)));
    }
    // Whole sakura blossoms bloom along the rotating spiral, with luminous stamens.
    for (let i = 0; i < 5 + k * 2; i++) {
      const u = (rnd(i, id + 71) + age * .19) % 1,
        q = helix(u, i % 2),
        r = 7 + 4 * rnd(i, id + 72) + k * .45,
        vis = Math.sin(u * Math.PI) ** .55;
      blossom(c, q.x, q.y, r, spin * .25 + i, a * vis * .88);
      if (k >= 2 && i % 3 === 0) glow(c, q.x, q.y, r * 2.4, '#ffcce3', a * vis * .27);
    }
    // Rose-gold star glints move along the hems; thin white-hot accents appear at higher ranks.
    for (let i = 0; i < 9 + k * 4; i++) {
      const u = (rnd(i, id + 81) + age * .72) % 1,
        q = helix(u, i % 2),
        r = 2 + 4 * rnd(i, id + 82),
        flash = (.4 + .6 * Math.sin(age * 5 + i) ** 2) * a;
      scope(c, () => {
        c.globalAlpha = flash;
        c.strokeStyle = i % 2 ? '#fff4cb' : '#ffe6f4';
        c.lineWidth = .9;
        c.beginPath();
        c.moveTo(q.x - r, q.y);
        c.lineTo(q.x + r, q.y);
        c.moveTo(q.x, q.y - r);
        c.lineTo(q.x, q.y + r);
        c.stroke();
      });
    }
    // A flower-shaped crown and petal wake at the far end, maintained for the entire hold.
    const tip = x + dir * len * .94;
    for (let j = 0; j < 5; j++) {
      const phi = j * TAU / 5 + spin * .25;
      blossom(c, tip + Math.cos(phi) * amp * .20, y + Math.sin(phi) * amp * .52 * reach, 8 + k * .8, phi, a * .82);
    }
    const hitAge = state.time - t.lastHit;
    if (hitAge >= 0 && hitAge < .23) {
      const p = U(hitAge / .23);
      for (const q of t.pulse.targets) {
        if (!isAlive(q.m) || !inTempest(q.m, x, y, dir, t.range)) continue;
        const mx = q.m.x,
          my = cy(q.m);
        glow(c, mx, my, 26 + 32 * p, '#ffc3dd', a * (1 - p) * .38);
        petals(c, mx, my, 22 + 48 * p, 18 + 38 * p, hitAge, a * (1 - p) * .78, 8 + k * 2, id + q.m.id, true);
      }
    }
  }
  function marks(c, m) {
    const x = m.x,
      y = m.y,
      w = m.w,
      h = height(m);
    scope(c, () => {
      c.textAlign = 'center';
      c.font = 'bold 13px system-ui';
      for (let j = 0; j < m.seals; j++) blossom(c, x + (j - (m.seals - 1) / 2) * 20, y - h - 39, 9, state.time * .5, .95);
      if (m.bindUntil > state.time) {
        const k = tier();
        ribbon(c, u => ({
          x: x + Math.cos(u * TAU * 2.3 + state.time * .7) * w * .62,
          y: y - h + u * h
        }), 9, k, .82, state.time, 9 + m.id, 55);
        c.fillStyle = '#ffd3e4';
        c.fillText('BOUND ' + (m.bindUntil - state.time).toFixed(1), x, y + 16);
      } else if (m.resistUntil > state.time) {
        c.fillStyle = '#bba6c8';
        c.fillText('RESIST', x, y + 16);
      }
    });
  }
  function pose(c, h) {
    const f = state.active;
    if (!f?.zMotion) return false;
    c.translate(0, h / 2);
    const t = U((state.time - f.start) / f.lock),
      strength = f.zMotion.max / [24, 42, 64][f.step - 1],
      drive = Math.max(0, waltzAdvance(f, t + .035) - waltzAdvance(f, t - .035)) / Math.max(1, f.zMotion.max) * 4,
      wind = f.step === 3 ? Math.sin(Math.PI * U(t / .27)) * (1 - E((t - .2) / .08)) : 0,
      recoil = f.step === 3 ? Math.sin(Math.PI * U((t - .77) / .23)) : 0,
      lean = (.17 * drive - .10 * wind - .09 * recoil) * strength;
    c.rotate(f.dir * lean);
    c.scale(1 + .045 * drive, 1 - .035 * drive);
    c.translate(0, -h / 2);
    return true;
  }
  return {
    cast,
    autoB: () => cast(2, {}, true),
    before,
    after,
    pose,
    stage: stageFor,
    get effects() {
      return state.effects;
    },
    get flow() {
      return state.flow;
    },
    get basicRecovery() {
      // v52.03: the basic clock is the standard 0.45s (was hero.rate x the
      // Z power weight .79, which showed 0.62s against the spell's 0.41s)
      return Math.max(.18, .45 / (1 + Math.min(300, values(s).speed + flowSpeed() + springSpeed()) / 100)) * (byKey.Z.timeFactors?.[0] ?? 1);
    },
    get channeling() {
      return state.tempest?.released === null;
    },
    get gliding() {
      return !!state.glide;
    },
    get evade() {
      return buffOn('S') ? .05 + .03 * (rank('S') - 1) : 0;
    },
    hit() {
      state.shieldHit = g.time;
    },
    release: endTempest,
    background(c, v) {
      view = v;
      for (const f of state.effects) if (f.k === 'D') castScene(c, f, () => effect(c, f, true));
    },
    paint(c, back) {
      scope(c, () => {
        for (const f of state.effects) {
          if (f.k !== 'D') effect(c, f, back);else if (!back) castScene(c, f, () => effect(c, f));
        }
        paintTempest(c, back);
        playerBuff(c, back);
        if (!back) for (const m of g.enemies) if (isAlive(m) && (m.seals || m.resistUntil > g.time)) marks(c, m);
      });
    },
    reset() {
      state.flow = 0;
      state.lastSweep = null;
      state.lastZ = null;
      state.combo = {};
      state.effects = [];
      state.glideHoverUntil = 0;
      state.glideQueued = state.glide = state.active = state.tempest = null;
      s.boosts.fill(0);
      for (const m of g.enemies) {
        delete m.seals;
        delete m.sealUntil;
        delete m.bindUntil;
        delete m.resistUntil;
      }
    }
  };
}
