import { COMBO_RESET_SECONDS } from '../progression/tiers.js';
import { spell } from '../progression/progression.js';
import { obstructed } from './projectiles.js';
import { hitY } from '../world/plane.js';
import { materials } from './pengy-art.js';
import { SKILLS, slots, tierOf, stageCount, CADENCE, Z_CADENCE, Z_STEPS, buffDur, slideProgress } from './pengy-config.js';
const W = 1280,
  GROUND = 0,
  TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v,
  lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3),
  easeIn = t => {
    t = clamp(t, 0, 1);
    return t * t * t;
  };
const smooth = t => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOut = t => {
  t = clamp(t, 0, 1);
  return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const easeOutBack = t => {
  t = clamp(t, 0, 1);
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const wobble = t => t <= 0 ? 0 : Math.exp(-t * 5.2) * Math.sin(t * 17); /* damped spring settle */
const spinRot = (seed, age, speed) => seed + speed * (1 - Math.exp(-age * 2.4)) / 2.4; /* angular velocity + damping */

// One world unit per approved preview pixel. Keep pools private to this encounter.
export function pengyController(g) {
  const {
    IMG,
    SPR,
    MAC_COLS,
    SPLAT_MATS,
    SPLATS,
    DOLLOPS,
    partSprite,
    SHEEN,
    MACARONS,
    BERRIES,
    LAYER_IMGS,
    band,
    bake
  } = materials();
  let ctx,
    base,
    viewport = {
      left: 0,
      top: -620,
      width: 1280,
      height: 720
    };
  let links = new WeakMap(),
    active,
    serial = 0;
  let seed = 987654321;
  const rnd = () => {
    seed = seed * 1664525 + 1013904223 >>> 0;
    return seed / 4294967296;
  };
  function drawAsset(img, x, y, w, rot, alpha, sx, sy) {
    if (!img || !img.naturalWidth || img.complete === false) { /* pack §29 guard, as in drawLayerBase */
      softAt(SPR.pink, x, y, w * .42, (alpha === undefined ? 1 : alpha) * .45);
      return;
    }
    const h = w * img.naturalHeight / img.naturalWidth;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.scale(sx || 1, sy || 1);
    if (alpha !== undefined) ctx.globalAlpha *= alpha;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  function drawAssetBase(img, x, yBase, w, alpha, sx, sy, rot) {
    /* anchored at bottom-centre */
    if (!img || !img.complete || !img.naturalWidth) {
      softAt(SPR.pink, x, yBase - w * .3, w * .45, (alpha === undefined ? 1 : alpha) * .45);
      return;
    }
    const h = w * img.naturalHeight / img.naturalWidth;
    ctx.save();
    ctx.translate(x, yBase);
    if (rot) ctx.rotate(rot);
    ctx.scale(sx || 1, sy || 1);
    if (alpha !== undefined) ctx.globalAlpha *= alpha;
    ctx.drawImage(img, -w / 2, -h, w, h);
    ctx.restore();
  }
  const assetH = (img, w) => img && img.naturalWidth ? w * img.naturalHeight / img.naturalWidth : w * .7;
  /* Pack §18: layers are FULL rounded cakes — never cropped; stacking is
     painter's order with a 0.86 rim step. */
  const LAYER_CROP = [1, 1, 1, 1, 1, 1, 1, 1, 1];
  function drawLayerBase(img, x, yBase, w, crop, alpha, sx, sy, rot) {
    if (!img || !img.naturalWidth || img.complete === false) { /* pack §29 guard: canvases (tinted layers, baked chunks) have no .complete — test naturalWidth / complete===false, never !complete */
      softAt(SPR.pink, x, yBase - w * .16, w * .45, (alpha === undefined ? 1 : alpha) * .45);
      return;
    }
    const h = w * img.naturalHeight / img.naturalWidth * crop;
    ctx.save();
    ctx.translate(x, yBase);
    if (rot) ctx.rotate(rot);
    ctx.scale(sx || 1, sy || 1);
    if (alpha !== undefined) ctx.globalAlpha *= alpha;
    ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight * crop, -w / 2, -h, w, h);
    ctx.restore();
  }
  const layerHOf = (k, w) => assetH(LAYER_IMGS[k], w) * LAYER_CROP[k];
  /* ---- particle pool: zero allocation in the hot loop ---- */
  const MAX_PARTS = 520,
    POOL = [];
  for (let i = 0; i < MAX_PARTS; i++) POOL.push({
    kind: '',
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    r: 0,
    t: 0,
    dur: 1,
    rot: 0,
    rotV: 0,
    g: 0,
    bounce: 0,
    spr: null,
    col: '',
    img: null
  });
  let poolHead = 0,
    partCount = 0;
  const QUALITY = {
    scale: 1,
    ema: 16.7,
    fps: 60
  };
  const emitN = n => Math.max(1, Math.round(n * QUALITY.scale));
  function spawn(kind, x, y, vx, vy, r, dur, gravity, bounce = 0, col = "", spr = null, img = null) {
    const p = POOL[poolHead];
    p.floor = floor(x, y);
    poolHead = (poolHead + 1) % MAX_PARTS;
    p.kind = kind;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.r = r;
    p.t = 0;
    p.dur = dur;
    p.rot = rnd() * TAU;
    p.rotV = (rnd() - .5) * 9;
    p.g = gravity;
    p.bounce = bounce;
    p.spr = spr;
    p.col = col;
    p.img = img;
    p.tile = img || spr ? null : partSprite(kind === 'splat' || kind === 'drop' ? 'drop' : kind === 'shard' ? 'shard' : 'crumb', col);
    if (partCount < MAX_PARTS) partCount++;
    return p;
  }
  function burst(x, y, n, kind, spread, speed, rBase, col) {
    n = emitN(n);
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU,
        sp = speed * (.35 + rnd() * .85);
      let gravity = 1050,
        bounce = .38,
        color = '',
        sprite = null,
        image = null;
      switch (kind) {
        case 'splat':
          gravity = 1280;
          bounce = .22;
          color = col || '#f3a9c7';
          break;
        case 'drop':
          gravity = 1250;
          bounce = .3;
          color = col || (rnd() < .6 ? '#f3a9c7' : '#fff3df');
          break;
        case 'berry':
          gravity = 1100;
          bounce = .55;
          image = BERRIES[rnd() * 3 | 0];
          break;
        case 'spark':
          gravity = -140;
          bounce = 0;
          sprite = SPR.gold;
          break;
        case 'shard':
          gravity = 1000;
          bounce = .3;
          color = MAC_COLS[rnd() * 5 | 0][0];
          break;
        default:
          color = rnd() < .5 ? '#f2cf96' : '#fff3df';
      }
      spawn(kind, x + (rnd() - .5) * spread, y + (rnd() - .5) * spread * .6, Math.cos(a) * sp, Math.sin(a) * sp - speed * .45, rBase * (.6 + rnd() * .9), kind === 'splat' || kind === 'drop' ? .5 + rnd() * .6 : .55 + rnd() * .8, gravity, bounce, color, sprite, image);
    }
  }
  /* ---- splat decal pool: contact blobs + ground puddles, oldest recycled ---- */
  const MAX_DECALS = 24,
    DECALS = [];
  for (let i = 0; i < MAX_DECALS; i++) DECALS.push({
    mat: '',
    x: 0,
    y: 0,
    r: 0,
    t: 0,
    dur: 1,
    rot: 0,
    variant: 0,
    ground: false
  });
  let decalHead = 0,
    decalCount = 0;
  function spawnDecal(x, y, r, mat, dur, ground) {
    const d = DECALS[decalHead];
    decalHead = (decalHead + 1) % MAX_DECALS;
    d.mat = mat;
    d.x = x;
    d.y = y;
    d.r = r;
    d.t = 0;
    d.dur = dur;
    d.rot = (rnd() - .5) * .9;
    d.variant = rnd() * 2 | 0;
    d.ground = !!ground;
    if (decalCount < MAX_DECALS) decalCount++;
    return d;
  }
  /* One pastry splat: dripping decal on the dummy, radial teardrop droplets in
     material colours, crumbs/shards/berries as the solid debris, optional
     ground puddle. Scale grows with tier and hit weight. */
  function splatHit(x, y, mat, scale, groundY, dir) {
    const m = SPLAT_MATS[mat] || SPLAT_MATS.glaze;
    const sc = (scale || 1) * (.82 + .11 * S.tier);
    spawnDecal(x, y, 34 * sc, mat, 1.35, false);
    const n = Math.round(15 * sc);
    for (let i = 0; i < m.cols.length; i++) burst(x, y, Math.max(2, Math.round(n / m.cols.length)), 'splat', 34 * sc, 250 + 90 * sc, 4.6 * sc, m.cols[i]);
    if (dir) for (let i = 0; i < 7; i++) /* whisk cream streaks flung forward */
    spawn('splat', x, y - 8 + rnd() * 16, dir * (190 + rnd() * 230), -70 + rnd() * 110, 4.6 + rnd() * 2, .5 + rnd() * .35, 1100, .2, '#fff3df');
    burst(x, y, Math.round(8 * sc), m.frag, 40 * sc, 230, 4 * sc);
    if (m.berry) burst(x, y, Math.round(m.berry * sc), 'berry', 44 * sc, 240, 4.6);
    if (groundY !== undefined) spawnDecal(x, groundY, 58 * sc, mat, 1.9, true);
  }
  /* ---- state ---- */
  const S = {
    level: g.s.level,
    tier: tierOf(g.s.level),
    time: 0,
    player: {
      x: 300,
      y: GROUND,
      vy: 0,
      face: 1,
      tilt: 0,
      grounded: true,
      jumps: 0,
      castT: -9,
      squash: 0,
      stretch: 0
    },
    targets: [],
    fx: [],
    events: [],
    comboStage: 0,
    comboUntil: -9,
    busyUntil: -9,
    cooldowns: {},
    buffAUntil: -9,
    buffAStart: -9,
    buffSUntil: -9,
    slide: null
  };
  const B_TIERS_Y = [-118, -188, -252],
    B_TIERS_R = [86, 68, 50],
    D_WIDTHS = [440, 368, 300, 238, 190, 150, 118]; /* + narrower repeats for D layers 5-7 at tiers V-VII */
  const skillRow = i => SKILLS[i].t[S.tier - 1];
  const buffAOn = () => S.time < S.buffAUntil,
    buffSOn = () => S.time < S.buffSUntil;
  function schedule(delay, fn) {
    S.events.push({
      at: S.time + delay,
      fn
    });
  }
  /* Pack §14 shared hitbox geometry: forward box from (player.x - half body width
     rear bleed) extending range px forward, height 115 (Z) / 195 —
     the same geometry the hit test and any overlay use. */
  function skillTargets(range, height, cap, bossFirst) {
    const p = S.player,
      f = p.face >= 0 ? 1 : -1;
    const x0 = f > 0 ? p.x - g.hero.width/2 : p.x - range,
      x1 = f > 0 ? p.x + range : p.x + g.hero.width/2,
      y0 = p.y - height,
      y1 = p.y;
    let a = S.targets.filter(d => {
      const bx0 = d.x - d.w / 2,
        bx1 = d.x + d.w / 2,
        by0 = hitY(g, d.mob) - d.h,
        by1 = hitY(g, d.mob);
      return bx1 >= x0 && bx0 <= x1 && by1 >= y0 && by0 <= y1;
    });
    a.sort((a, b) => bossFirst && a.boss !== b.boss ? a.boss ? -1 : 1 : Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
    return cap ? a.slice(0, cap) : a;
  }
  /* D only: the same box geometry extended BOTH directions (pack §14).
     Ulti centring (xxRome, 2026-12-26): the box keeps its total height
     but the player line divides it Bottom 30% / Top 70% — it now spans
     [p.y − .70·height, p.y + .30·height] instead of all above p.y. */
  function skillTargetsBoth(range, height, cap) {
    const p = S.player,
      x0 = p.x - range,
      x1 = p.x + range,
      y0 = p.y - height * .7,
      y1 = p.y + height * .3;
    let a = S.targets.filter(d => {
      const bx0 = d.x - d.w / 2,
        bx1 = d.x + d.w / 2,
        by0 = hitY(g, d.mob) - d.h,
        by1 = hitY(g, d.mob);
      return bx1 >= x0 && bx0 <= x1 && by1 >= y0 && by0 <= y1;
    });
    a.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
    return cap ? a.slice(0, cap) : a;
  }
  function targetsFor(i) {
    const row = skillRow(i),
      range = row[3],
      cap = row[2],
      p = S.player;
    let a = S.targets.filter(d => {
      const dx = d.x - p.x,
        dy = Math.abs(hitY(g, d.mob) - p.y),
        cenY = i === 6 ? p.y - range * .4 : p.y; /* ulti centring (xxRome, 2026-12-26): the ulti's radial test keeps radius R but centres at playerY − .4R, so the player line divides its 2R height Bottom 30% / Top 70% */
      if (Math.hypot(dx, hitY(g, d.mob) - cenY) > range + d.w / 2) return false;
      if (i === 6) return true; /* ulti: both directions */
      return dx * p.face >= -g.hero.width/2 && dy < (i === 0 ? 115 : 195);
    });
    a.sort((a, b) => i === 2 && a.boss !== b.boss ? a.boss ? -1 : 1 : Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
    return a.slice(0, cap);
  }
  function hitLine(i, d, ctx, lineIdx) {
    const m = d.mob;
    if (!m || g.s.id !== 7 || g.status !== 'play' || g.s.level !== S.level) return;
    const live = m.hp > 0 && g.enemies.includes(m) && !m.reserved;
    if (!live && !ctx.cast.landed.has(m)) return;
    if (live && !ctx.contacted.has(d)) {
      ctx.contacted.add(d);
      if (i === 1 || i === 3 || i === 0 && ctx.stage === stageCount(S.level) - 1) d.markUntil = S.time + ctx.markDuration;
      if (i === 2 || i === 6) d.markUntil = -9;
      if (i !== 1 && i !== 3) splatHit(d.x, d.y - d.h * .55, ctx.mat, ctx.splatScale, ctx.noGround ? undefined : floor(d.x, d.y), ctx.dir);
      d.squash = 1;
    }
    const amount = ctx.skill.percent * ctx.dmgMul * (ctx.marked.has(d) && (i === 2 || i === 6) ? 1 + ctx.markBonus : 1) * (m.boss && i === 2 ? ctx.skill.move.boss : 1);
    g.strike(m, amount, 0, ctx.scale, false, ctx.stats, ctx.cast);
  }
  // v50.37 (xxRome Rule 3): a cast's lines land together in one hit
  // event per target at the first line's moment (the step stagger was
  // the sequential-line schedule; totals per target are unchanged).
  function scheduleLines(i, targets, ctx, firstAt, step) {
    const lines = skillRow(i)[1];
    for (const d of targets) schedule(firstAt, () => {
      for (let j = 0; j < lines; j++) hitLine(i, d, ctx, j);
    });
  }
  function newCtx(i, targets, stage, frag, fragN) {
    active.targets = targets.map(d => d.mob);
    return {
      ...active,
      markDuration: buffSOn() ? 9 : 6,
      contacted: new Set(),
      stage: stage || 0,
      dmgMul: buffAOn() ? 1.525 : 1, /* Sugar Good +52.5% (Rebalanced 35pct, 2026-12-23): mirrors skill-numbers/pengy.js A buff base 52.5 */
      /* Sugar Good snapshot at cast */
      markBonus: buffSOn() ? .18 : .10,
      /* Hehe Cut Leg raises finisher bonus */
      marked: new Set(targets.filter(d => S.time < d.markUntil)),
      frag: frag || 'crumb',
      fragN: fragN || 12,
      fragSpeed: 230,
      fragR: 4,
      mat: 'glaze',
      splatScale: 1,
      dir: S.player.face,
      noGround: false
    };
  }
  function castGate(i) {
    if (S.level < SKILLS[i].unlock) {
      return false;
    }
    if (S.time + 1e-8 < (S.cooldowns[i] || 0)) return false;
    if (S.slide) return false;
    if (i !== 7 && S.time + 1e-8 < S.busyUntil) return false;
    return true;
  }
  function beginCast(i, busy, cd) {
    S.player.castT = S.time;
    S.player.stretch = 1;
    S.busyUntil = S.time + busy;
    if (cd) S.cooldowns[i] = S.time + (active?.skill?.cooldown ?? cd);
  }
  /* Z — Cake Pew combo (pack §15: 8 unique steps, prefix by tier;
     per-step range/cap/lines from Z_STEPS, shared box geometry) */
  function castZ() {
    if (!castGate(0)) return false;
    if (S.time > S.comboUntil + 1e-8) S.comboStage = 0;
    const stepIdx = S.comboStage,
      stage = stepIdx,
      def = Z_STEPS[stage],
      row = skillRow(0),
      busy = row[4] * Z_CADENCE[stage];
    const targets = skillTargets(def.range, 115, def.cap);
    const ctx = newCtx(0, targets, stepIdx, 'crumb', 14);
    ctx.mat = def.mat;
    ctx.splatScale = def.splat;
    if (stage === 0) ctx.dir = S.player.face;else ctx.dir = 0;
    const p = S.player,
      fx = {
        kind: 'z',
        stage,
        t0: S.time,
        dur: busy + .55,
        face: p.face,
        x: p.x,
        y: p.y,
        projs: [],
        tier: S.tier
      };
    const travel = def.travel;
    if (stage === 3) {
      /* Petit Four Trio: scatter fan, 60ms stagger */
      const base = targets[0] || null;
      for (let k = 0; k < 3; k++) {
        const tx = base ? base.x + (k - 1) * 36 : p.x + p.face * (170 + k * 30),
          ty = base ? base.y - base.h * .55 : p.y - 52 + (k - 1) * 10;
        fx.projs.push({
          d: base,
          tx,
          ty,
          arrive: travel + k * .06,
          launch: k * .06,
          seed: k * 2.1
        });
      }
    } else if (targets.length) for (const d of targets) fx.projs.push({
      d,
      tx: d.x,
      ty: d.y - d.h * .55,
      arrive: travel,
      launch: 0
    });
    else {
      const tx = p.x + p.face * Math.min(def.range, 300);
      fx.projs.push({
        d: null,
        tx,
        ty: p.y - 52,
        arrive: travel,
        launch: 0
      });
      schedule(travel, () => splatHit(tx, p.y - 52, ctx.mat, ctx.splatScale, floor(tx, fx.y), ctx.dir));
    }
    // v50.37 (xxRome Rule 3): the step's lines land together at arrival.
    for (const d of targets) schedule(travel, () => {
      for (let j = 0; j < def.lines; j++) hitLine(0, d, ctx, j);
    });
    if (stepIdx === stageCount(S.level) - 1 && targets.length) schedule(travel, () => {
      for (const d of targets) if (S.targets.includes(d)) S.fx.push({
        kind: 'ring',
        t0: S.time,
        dur: .6,
        x: d.x,
        y: d.y - 4,
        r: 52,
        col: '#f3a9c7',
        mat: 'glaze',
        variant: 1
      });
    });
    S.fx.push(fx);
    beginCast(0, busy, row[5]);
    S.comboStage = (stepIdx + 1) % stageCount(S.level);
    S.comboUntil = S.time + busy + COMBO_RESET_SECONDS;
    return true;
  }
  /* X — Many Cakes */
  // Keep the approved stagger and flight paths. Damage starts at each
  // target's first arrival, even if the next cast has already begun.
  // v52.04 light trim (was x2.17 over the .60s slot incl. tail): launch
  // stagger .085 -> .065, flight base .42 -> .38, fx tail +.7 -> +.5;
  // action beats and the fixed damage beat (.5 + i*.075) untouched.
  function castX() {
    if (!castGate(1)) return false;
    const row = skillRow(1),
      busy = row[4] * CADENCE[1],
      targets = skillTargets(row[3], 195, row[2]);
    const ctx = newCtx(1, targets, 0, 'shard', 11);
    ctx.mat = 'parade';
    ctx.splatScale = .8;
    ctx.dir = 0;
    const p = S.player,
      n = 4 + S.tier,
      fx = {
        kind: 'x',
        t0: S.time,
        dur: busy + .5,
        face: p.face,
        x: p.x,
        y: p.y,
        projs: [],
        tier: S.tier,
        live: 1
      };
    for (let j = 0; j < n; j++) {
      const d = targets.length ? targets[j % targets.length] : null;
      const tx = d ? d.x : p.x + p.face * (240 + j * 46),
        ty = d ? d.y - d.h * .55 : p.y - 46;
      const launch = j * .065,
        flight = .38 + Math.abs(tx - p.x) / 1400;
      fx.projs.push({
        d,
        tx,
        ty,
        launch,
        arrive: launch + flight,
        kind: j % 3,
        seed: rnd() * TAU
      });
      if (d) schedule(launch + flight, () => {
        if (S.targets.includes(d)) {
          splatHit(d.x, d.y - d.h * .55, ['macaron', 'tart', 'petit'][j % 3], .72, floor(d.x, d.y));
          d.squash = Math.max(d.squash, .6);
        }
      });else schedule(launch + flight, () => splatHit(tx, ty, ['macaron', 'tart', 'petit'][j % 3], .65, floor(tx, fx.y)));
    }
    /* Pack: damage lines land on the fixed parade beat (.5s + line
       tick), independent of each pastry's visual arrival. */
    scheduleLines(1, targets, ctx, .5, .075);
    S.fx.push(fx);
    beginCast(1, busy, 0);
    return true;
  }
  /* V — Tall Cake */
  /* v52.04 (xxRome ruling): the collapse phase plays at a flat V_RATE
     playback speed-up so the show fits the .80s ST slot (the authored
     collapse ran ~2.6s past impact, x3.29 over). The formation phase,
     the impact moment and the damage line schedule keep their clocks;
     only the collapse clock (paint ct, the scheduled crumble events and
     the fx life) is divided by V_RATE. */
  const V_RATE = 3.29;
  function castV() {
    if (!castGate(2)) return false;
    const row = skillRow(2),
      busy = row[4] * CADENCE[2],
      targets = skillTargets(row[3], 195, row[2], true);
    const p = S.player,
      d = targets[0] || null;
    const ctx = newCtx(2, targets, 0, 'drop', 26);
    ctx.fragSpeed = 320;
    ctx.fragR = 5;
    ctx.mat = 'glaze';
    ctx.splatScale = 1.7;
    ctx.dir = 0;
    ctx.noGround = true;
    const tx = d ? d.x : clamp(p.x + p.face * 330, 36, g.zone.length - 52),
      ty = d ? d.y : floor(tx, p.y);
    const impact = busy - .42,
      landingX = tx,
      landingY = ty;
    const fxV = {
      kind: 'v',
      target: d,
      t0: S.time,
      dur: busy + 3.0,
      face: p.face,
      x: p.x,
      y: p.y,
      tx,
      ty,
      impact,
      tier: S.tier,
      layers: 2 + S.tier,
      squash: 0,
      landed: false
    };
    S.fx.push(fxV);
    buildVCollapse(fxV); /* deterministic burst/spread/rest plan, computed once at cast */
    /* v52.04: the fx life shrinks to the sped-up collapse (was busy+3.0) */
    fxV.dur = impact + .30 + (fxV._vcol.clearAt + .9) / V_RATE + .25;
    for (const b of fxV._vcol.bodies) {
      schedule(impact + .30 + b.impactAt / V_RATE, () => spawnVImpact(fxV, b)); /* crumble & splat at each layer's own landing */
      schedule(impact + .30 + (fxV._vcol.clearAt + .05 + (b.i % 3) * .17) / V_RATE, () => burst(b.restX, ty - 10, 7, 'crumb', b.w * .5, 210, 4));
    } /* remains keep crumbling as they clear */
    scheduleLines(2, targets, ctx, impact, .06);
    schedule(impact, () => {
      const tx = d ? d.x : landingX,
        ty = d ? d.y : landingY;
      burst(tx, ty - 8, 30, 'drop', 90, 340, 5.5);
      burst(tx, ty - 16, 16, 'crumb', 80, 300, 4.5);
      burst(tx, ty - 10, 12, 'berry', 70, 280, 5);
      spawnDecal(tx, ty, 112, 'glaze', 2.1, true);
      spawnDecal(tx + 52, ty, 64, 'cream', 1.8, true);
      spawnDecal(tx - 58, ty, 54, 'glaze', 1.8, true);
      S.fx.push({
        kind: 'ring',
        t0: S.time,
        dur: .7,
        x: tx,
        y: ty - 4,
        r: 96,
        col: '#ffd76a',
        mat: 'glaze'
      });
    });
    beginCast(2, busy, 0);
    return true;
  }
  /* B — Cakes SpinSpin */
  function castB(auto = false) {
    if (!auto && !castGate(3)) return false;
    const row = skillRow(3),
      busy = row[4] * CADENCE[3],
      // v57.00: the auto-cast targets the standard four-direction box
      // (range each way, vertically through hitY), nearest first.
      targets = auto ? S.targets.filter(d => d.mob.hp > 0 && !d.mob.reserved && Math.abs(d.mob.x - S.player.x) <= row[3] + d.mob.w / 2 && Math.abs(hitY(g, d.mob) - S.player.y) <= row[3] + d.mob.w / 2)
        .sort((a, b) => Math.hypot(a.x - S.player.x, a.y - S.player.y) - Math.hypot(b.x - S.player.x, b.y - S.player.y)).slice(0, row[2]) : skillTargets(row[3], 195, row[2]);
    const ctx = newCtx(3, targets, 0, 'shard', 12);
    ctx.mat = 'parade';
    ctx.splatScale = .85;
    ctx.dir = 0;
    const p = S.player,
      fx = {
        kind: 'b',
        t0: S.time,
        dur: busy + 2.9,
        face: p.face,
        x: p.x - p.face * 86,
        y: p.y,
        projs: [],
        tier: S.tier,
        plantX: p.x - p.face * 86
      }; /* stand PLANTED at the cast point while she walks away */
    const waves = Math.max(3, S.tier); /* 3 at unlock tier III, +1 per tier to 7 at VII */
    for (let wv = 0; wv < waves; wv++) {
      const launch = .34 + wv * .34;
      const list = targets.length ? targets : [null, null, null];
      list.forEach((d, k) => {
        const tx = d ? d.x : p.x + p.face * (300 + k * 130 + wv * 60),
          ty = d ? d.y - d.h * .55 : p.y - 50;
        fx.projs.push({
          d,
          tx,
          ty,
          launch: launch + k * .03,
          arrive: launch + k * .03 + .42,
          kind: (wv + k) % 3,
          seed: rnd() * TAU,
          fromTier: wv,
          sx: fx.x + p.face * (46 + wv * 16),
          sy: p.y - [118, 188, 252][wv % 3] /* the stand has 3 tiers; waves cycle them (preview indexed [wv] — undefined past wave 3, pastries vanished) */
        });
        const mat = ['macaron', 'tart', 'petit'][(wv + k) % 3];
        schedule(launch + k * .03 + .42, () => {
          if (d) {
            if (S.targets.includes(d)) splatHit(d.x, d.y - d.h * .55, mat, .72, floor(d.x, d.y));
          } else splatHit(tx, ty, mat, .65, floor(tx, fx.y));
        });
      });
    }
    // v57.00: on the auto path the lines land when the FIRST wave's
    // objects hit the mobs (.34 launch + .42 flight); later waves are
    // visual only (scheduleLines pays each target once, in one event).
    scheduleLines(3, targets, ctx, auto ? .34 + .42 : .34 + (waves - 1) * .34 + .42, .07); /* lines land as the last wave launches (pack §30) */
    S.fx.push(fx);
    if (auto) {
      // beginCast without the busy lock: cooldown only.
      S.player.castT = S.time;
      S.player.stretch = 1;
      S.cooldowns[3] = S.time + (active?.skill?.cooldown ?? row[5]);
    } else beginCast(3, busy, row[5]);
    return true;
  }
  // v57.00: MT2 auto-cast entry (combat.tryMT2) — mirrors cast()'s
  // commit for slot 2 with NO attack lock and NO busy lock.
  function autoB() {
    const p = g.player,
      s = g.s;
    if (s.id !== 7 || g.status !== 'play' || p.action || p.motion) return false;
    sync();
    if (S.level < SKILLS[3].unlock || S.slide) return false;
    if (S.time + 1e-8 < (S.cooldowns[3] || 0)) return false;
    if ((g.skillCD[2] || 0) > 1e-7) return false;
    const h = spell(s, 2, 0);
    if (!h.rank || s.mp < h.mp) return false;
    active = {
      i: 3,
      step: 0,
      skill: h,
      targets: [],
      stats: {
        ...g.attackStats
      },
      scale: g.multiplier,
      cast: g.beginDamageCast(),
      dir: p.dir
    };
    if (!castB(true)) {
      active = null;
      return false;
    }
    g.skillCD[2] = h.cooldown;
    effects.push({
      i: 3,
      step: 0,
      start: S.time,
      dur: h.recovery,
      life: S.fx.at(-1).dur,
      targets: active.targets,
      lines: h.lines
    });
    active = null;
    s.mp -= h.mp;
    g.started = true;
    g.showCast?.(2);
    g.emit('skill', 2);
    g.emit('save');
    return true;
  }
  /* A/S buffs */
  function castBuff(i) {
    if (!castGate(i)) return false;
    const row = skillRow(i),
      dur = buffDur(S.level);
    if (i === 4) {
      S.buffAUntil = S.time + dur;
      S.buffAStart = S.time;
    } else S.buffSUntil = S.time + dur;
    S.fx.push({
      kind: i === 4 ? 'buffA' : 'buffS',
      t0: S.time,
      dur: i === 4 ? .85 : 1.1,
      x: S.player.x,
      y: S.player.y
    });
    if (i !== 4) burst(S.player.x, S.player.y - 60, 16, 'splat', 70, 150, 5, '#fff3df');
    beginCast(i, row[4] * CADENCE[i], row[5]);
    return true;
  }
  /* D — Cake ByeBye */
  function castD() {
    if (!castGate(6)) return false;
    const row = skillRow(6),
      busy = row[4] * CADENCE[6],
      targets = skillTargetsBoth(row[3], 195, row[2]); /* cast-time snapshot, both directions (pack) */
    const ctx = newCtx(6, targets, 0, 'drop', 22);
    ctx.fragSpeed = 330;
    ctx.fragR = 5.5;
    ctx.mat = 'glaze';
    ctx.splatScale = 1.5;
    ctx.dir = 0;
    ctx.noGround = true;
    const cx = S.player.x, /* ulti centring (xxRome, 2026-12-26): the palace centre IS the player's x — the old +face·260 forward offset and its centre-shifting zone clamp are gone */
      baseY = floor(cx, S.player.y);
    const fxD = {
      kind: 'd',
      t0: S.time,
      dur: busy + 2.6,
      face: S.player.face,
      x: S.player.x,
      y: S.player.y,
      cx,
      baseY,
      tier: S.tier,
      impact: busy - .9,
      layers: S.tier /* layers = tier (4 at unlock tier IV) + single-layer topper */
    };
    buildDCollapse(fxD); /* deterministic fall/spread/rest plan, computed once at cast */
    for (const b of fxD._col.bodies) {
      schedule(fxD.impact + b.impactAt, () => spawnDImpact(fxD, b)); /* crumble & splat at each body's own impact */
      schedule(fxD._col.clearAt + .05 + (b.i % 3) * .17, () => burst(b.restX, baseY - 10, 7, 'crumb', b.w * .5, 210, 4));
    } /* remains keep crumbling as they clear */
    S.fx.push(fxD);
    scheduleLines(6, targets, ctx, busy - .85, .075);
    schedule(busy - .9, () => {
      for (let k = 0; k < 7; k++) {
        burst(cx - 330 + k * 110, baseY - 12, 14, 'drop', 90, 320, 5.5);
        spawnDecal(cx - 330 + k * 110, baseY, 74, k % 2 ? 'cream' : 'glaze', 2.1, true);
      }
      burst(cx, baseY - 30, 22, 'crumb', 260, 360, 5);
      burst(cx, baseY - 20, 14, 'berry', 220, 300, 5);
    });
    beginCast(6, busy, row[5]);
    return true;
  }
  /* C — Chantilly Glide (whipped-cream slide) */
  function castC() {
    if (!castGate(7)) return false;
    const [dist, dur, cd] = skillRow(7),
      p = S.player;
    const dir = active.dir;
    p.face = dir;
    const end = clamp(p.x + dir * dist, 36, g.zone.length - 52);
    const realDur = Math.max(.2, dur * Math.min(1, Math.abs(end - p.x) / dist + .15));
    S.slide = {
      x0: p.x,
      end,
      t0: S.time,
      dur: realDur,
      dir,
      trail: [{
        x: p.x,
        y: p.y,
        t: S.time
      }]
    };
    p.stretch = .8;
    spawnDecal(p.x, p.y, 46, 'cream', 1.4, true); /* piped dollop at launch */
    S.cooldowns[7] = S.time + cd;
    p.castT = S.time;
    return true;
  }
  const CASTS = [castZ, castX, castV, castB, () => castBuff(4), () => castBuff(5), castD, castC];
  function castSkill(i) {
    return CASTS[i]();
  }
  /* ---- simulation step ---- */
  function step(dt) {
    S.time += dt;
    const p = S.player;
    if (S.events.length) {
      due.length = 0;
      let w = 0; /* stable compaction, no splice */
      for (let i = 0; i < S.events.length; i++) {
        const e = S.events[i];
        if (e.at <= S.time + 1e-8) due.push(e);else S.events[w++] = e;
      }
      S.events.length = w;
      due.sort((a, b) => a.at - b.at);
      for (const e of due) e.fn();
      due.length = 0;
    }
    if (S.time > S.comboUntil + 1e-8 && S.comboStage !== 0) {
      S.comboStage = 0;
    }
    /* X live origins (pack movement ruling): each parade pastry
       launches from Pengy's CURRENT position/facing at its stagger
       tick; a facing flip mirrors the target around her. */
    for (const f of S.fx) if (f.kind === 'x' && f.live) for (const pr of f.projs) {
      if (pr.sx === undefined && S.time - f.t0 >= pr.launch) {
        pr.sx = p.x + p.face * 30;
        pr.sy = p.y - 64;
        pr.faceAt = p.face;
        if (p.face !== f.face) pr.tx = p.x + (pr.tx - f.x) * p.face;
      }
    }
    /* slide */
    if (S.slide) {
      const sl = S.slide,
        u = clamp((S.time - sl.t0) / sl.dur, 0, 1);
      const last = sl.trail[sl.trail.length - 1];
      if (Math.hypot(p.x - last.x, p.y - last.y) > 13) {
        sl.trail.push({
          x: p.x,
          y: p.y,
          t: S.time
        });
        if (sl.trail.length > 52) sl.trail.shift();
      }
      /* chantilly heel spray, dt-scaled so rate is substep-independent
         (was per-step probability: .85 fluff / .15 droplet at 240Hz) */
      let spray = dt * 240 * QUALITY.scale;
      while (spray > 0) {
        if (spray < 1 && rnd() >= spray) break;
        spray -= 1;
        if (rnd() < .85) spawn('fluff', p.x - sl.dir * 26, p.y - 6, -sl.dir * (80 + rnd() * 170), -(50 + rnd() * 150), 3.2 + rnd() * 3.6, .55 + rnd() * .45, 760, .28, '', DOLLOPS[rnd() * 2 | 0]);else spawn('splat', p.x - sl.dir * 24, p.y - 5, -sl.dir * (110 + rnd() * 150), -(40 + rnd() * 110), 3.6 + rnd() * 2.4, .5 + rnd() * .35, 1000, .2, '#fffaf1');
      }
      if (u >= 1 - 1e-8 || sl.stopped) {
        S.fx.push({
          kind: 'trail',
          t0: S.time,
          dur: .9,
          trail: sl.trail,
          dir: sl.dir
        });
        spawnDecal(p.x, p.y, 54, 'cream', 1.7, true); /* dollop puddle where she stops */
        for (let i = 0; i < 6; i++) spawn('fluff', p.x + (rnd() - .5) * 44, p.y - 8, (rnd() - .5) * 150, -(60 + rnd() * 120), 3.4 + rnd() * 3, .6 + rnd() * .4, 760, .3, '', DOLLOPS[i % 2]);
        S.slide = null;
        p.squash = .7;
      }
    }
    p.squash = Math.max(0, p.squash - dt * 4.2);
    p.stretch = Math.max(0, p.stretch - dt * 3.4);
    const tiltT = S.slide ? S.slide.dir * .15 : clamp(p.vy / 4200, -.06, .1) * (p.grounded ? 0 : 1);
    p.tilt += (tiltT - p.tilt) * Math.min(1, dt * 9);
    for (const d of S.targets) d.squash = Math.max(0, d.squash - dt * 4.5);
    /* fx / numbers cleanup */
    {
      let w = 0;
      for (let i = 0; i < S.fx.length; i++) {
        const f = S.fx[i];
        if (S.time - f.t0 <= f.dur) S.fx[w++] = f;
      }
      S.fx.length = w;
    }
    /* particles */
    let alive = 0;
    if (partCount > 0) for (let i = 0; i < MAX_PARTS; i++) {
      const q = POOL[i];
      if (!q.kind) continue;
      q.t += dt;
      if (q.t >= q.dur) {
        q.kind = '';
        continue;
      }
      alive++;
      q.vy += q.g * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.rot += q.rotV * dt;
      if (q.bounce && q.y > q.floor - q.r && q.vy > 0) {
        q.y = q.floor - q.r;
        q.vy *= -q.bounce;
        q.vx *= .72;
        if (Math.abs(q.vy) < 46) q.vy = 0;
      }
    }
    partCount = alive;
    let dAlive = 0;
    if (decalCount > 0) for (const d of DECALS) {
      if (!d.mat) continue;
      d.t += dt;
      if (d.t >= d.dur) {
        d.mat = '';
        continue;
      }
      dAlive++;
    }
    decalCount = dAlive;
    /* Hehe Cut Leg sparkle, throttled (Sugar Good motes are analytic) */
    if (buffSOn() && rnd() < dt * 7) spawn('spark', p.x + (rnd() - .5) * 90, p.y - 30 - rnd() * 80, (rnd() - .5) * 30, -34, 9 + rnd() * 8, .7, -40, 0, '', SPR.pink);
  }
  /* ---- rendering helpers ---- */
  function blit(img, x, y, w, h, rot, alpha) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (alpha !== undefined) ctx.globalAlpha *= alpha;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  function softAt(spr, x, y, r, alpha) {
    ctx.globalAlpha = alpha;
    ctx.drawImage(spr, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = 1;
  }
  function ribbon(x0, y0, x1, y1, lift, width, col, alpha, wob) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = col;
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.lineWidth = width * (pass ? .45 : 1);
      ctx.strokeStyle = pass ? 'rgba(255,255,255,.85)' : col;
      ctx.beginPath();
      for (let k = 0; k <= 10; k++) {
        const u = k / 10,
          x = lerp(x0, x1, u),
          y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * lift + Math.sin(u * 9 + (wob || 0)) * 4;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function arcSlash(x, y, face, r, u, col, width) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(face, 1);
    ctx.globalAlpha = Math.sin(Math.PI * clamp(u, 0, 1)) * .95;
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 3; pass++) {
      ctx.strokeStyle = pass === 1 ? 'rgba(255,255,255,.95)' : col;
      ctx.lineWidth = width * (pass === 1 ? .4 : 1 - pass * .22);
      ctx.beginPath();
      const a0 = lerp(-2.35, -.5, easeOut(u)),
        a1 = a0 + 1.55;
      ctx.arc(0, 0, r - pass * 9, a0, a1);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawPastry(kind, x, y, size, rot, seed, pop, face) {
    const img = kind === 0 ? MACARONS[Math.abs(seed * 7 | 0) % 3] : kind === 1 ? IMG.tart : IMG.petit;
    const wob = 1 + .05 * Math.sin(S.time * 11 + seed * 9);
    /* Era dressing (pack §24/§26): VII spirit echo behind; II/IV faint
       gilded ring BEHIND the pastry at x0.95, alpha .35 — never over it;
       the pastry itself is always the hero. */
    if (S.tier === 7) {
      drawAsset(img, x - 5, y - 5, size * (pop || 1), rot, .38, 1, wob);
      softAt(SPR.pink, x, y, size * .6, .30);
    }
    if (S.tier === 2 || S.tier === 4) drawAsset(IMG.goldRing, x, y, size * .95 * (pop || 1), 0, .35, 1, wob);
    drawAsset(img, x, y, size * (pop || 1), rot, 1, 1, wob);
    ctx.save();
    ctx.translate(x, y);
    if (S.tier === 5) drawAsset(IMG.gear, -(face || 1) * size * .36, -size * .38, size * .35, S.time * 1.2, .95); /* V: small brass gear CHARM at the upper-rear corner */
    else if (S.tier === 6) drawAsset(IMG.eyesSprig, 0, -size * .30, size * .66, 0, .95); /* VI living eyes + leaf sprig */
    ctx.restore();
  }
  const PROJ_SCRATCH = {
    x: 0,
    y: 0,
    u: 0
  }; /* reused: no per-projectile allocation */
  function projPos(fx, pr, age, out) {
    const u = clamp((age - pr.launch) / (pr.arrive - pr.launch), 0, 1);
    const sx = pr.sx !== undefined ? pr.sx : fx.x + fx.face * 30,
      sy = pr.sy !== undefined ? pr.sy : fx.y - 64;
    const e = u * .55 + smooth(u) * .45; /* gentle ease at both ends, never a linear slide */
    out = out || PROJ_SCRATCH;
    out.x = lerp(sx, pr.tx, e);
    out.y = lerp(sy, pr.ty, easeInOut(u)) - Math.sin(u * Math.PI) * (64 + Math.abs(pr.tx - sx) * .13);
    out.u = u;
    return out;
  }
  const TRAIL_SCRATCH = {
    x: 0,
    y: 0,
    u: 0
  };
  function projTrail(fx, pr, age) {
    /* analytic sugar-sparkle trail: sprite dots,
    no particles spent, no stroked arcs */
    for (let k = 1; k <= 3; k++) {
      const a = age - k * .05;
      if (a < pr.launch) break;
      const q = projPos(fx, pr, a, TRAIL_SCRATCH);
      if (q.u >= 1) continue;
      softAt(SPR.pink, q.x, q.y, 7 - k * 1.4, .20 - k * .05);
    }
  }
  /* ==== Shared cake-collapse physics (pack §§18–20; V now, D reuses) ====
     Deterministic: every body parameter hashes from (index, tier) — no
     rnd in the plan, so tests can assert exact rest positions. Bodies
     fall with gravity, may rest ON an already-landed body only when the
     rider's centre sits in the support's middle ~44% at final rest x,
     land soft (squash .56–.69, no bounce) and crumble flat into the
     ground line — never an alpha fade. */
  const D_HASH = n => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const D_COLG = 2050,
    D_FRICTION = 1500;
  function bakeChunk(img, seedI, w, h) {
    const bw = Math.max(10, Math.round(w)),
      bh = Math.max(10, Math.round(h));
    const cv = bake(bw, bh, c => {
      if (!img || !img.naturalWidth) return;
      const j = n => D_HASH(seedI * 7 + n * 13) - .5;
      const pts = [[.06 + j(1) * .10, .30 + j(2) * .20], [.30 + j(3) * .15, .04], [.75 + j(4) * .12, .10 + j(5) * .15], [.97, .45 + j(6) * .20], [.80 + j(7) * .10, .90], [.35 + j(8) * .15, .97], [.05, .70 + j(9) * .15]];
      c.beginPath();
      pts.forEach((p, i) => {
        i ? c.lineTo(p[0] * bw, p[1] * bh) : c.moveTo(p[0] * bw, p[1] * bh);
      });
      c.closePath();
      c.clip();
      const sw = img.naturalWidth,
        sh = img.naturalHeight;
      c.drawImage(img, sw * (.12 + .4 * D_HASH(seedI * 3 + 1)), sh * (.08 + .35 * D_HASH(seedI * 5 + 2)), sw * .58, sh * .58, 0, 0, bw, bh);
      c.strokeStyle = 'rgba(120,60,40,.35)';
      c.lineWidth = 2;
      c.stroke();
    });
    if (cv) {
      cv.naturalWidth = cv.width;
      cv.naturalHeight = cv.height;
    }
    return cv;
  }
  function solveCollapseRests(bodies, cx, baseY, clampX) {
    const fallT = b => {
      const d = Math.max(1, b.restBottom - b.y0),
        v0 = b.vy0 || 0;
      return v0 ? (-v0 + Math.sqrt(v0 * v0 + 2 * D_COLG * d)) / D_COLG : Math.sqrt(2 * d / D_COLG);
    };
    for (const b of bodies) {
      b.tFall = fallT(b);
      b.xImp = cx + b.vx * b.tFall;
      b.tSlide = Math.abs(b.vx) / D_FRICTION;
      b.restX = clampX(b, b.xImp + b.vx * Math.abs(b.vx) / (2 * D_FRICTION));
      b.impactAt = b.detach + b.tFall;
    }
    for (let iter = 0; iter < 2; iter++) {
      const order = bodies.slice().sort((a, b) => a.impactAt - b.impactAt),
        rested = [];
      for (const b of order) {
        let sup = baseY,
          supI = -1;
        for (const r of rested) {
          const top = r.restBottom - r.h * r.squashY;
          if (Math.abs(b.restX - r.restX) < (b.w + r.w) * .30 && top < sup && top > b.y0) {
            sup = top;
            supI = r.i;
          }
        }
        b.restBottom = sup;
        b.support = supI;
        b.tFall = fallT(b);
        b.xImp = cx + b.vx * b.tFall;
        b.restX = clampX(b, b.xImp + b.vx * Math.abs(b.vx) / (2 * D_FRICTION));
        b.impactAt = b.detach + b.tFall;
        b.restRot = clamp(b.rotV * b.tFall, -.55, .55);
        rested.push(b);
      }
    }
    const sweep = bodies.slice().sort((a, b) => b.restBottom - a.restBottom || a.impactAt - b.impactAt),
      valid = [];
    for (const b of sweep) {
      if (Math.abs(b.restBottom - baseY) > .5) {
        const sup = valid.find(r => Math.abs(b.restBottom - (r.restBottom - r.h * r.squashY)) < 1.5 && Math.abs(b.restX - r.restX) < (b.w + r.w) * .30 && Math.abs(b.restX - r.restX) <= r.w * .22);
        if (!sup) {
          b.restBottom = baseY;
          b.support = -1;
          b.tFall = fallT(b);
          b.xImp = cx + b.vx * b.tFall;
          b.restX = clampX(b, b.xImp + b.vx * Math.abs(b.vx) / (2 * D_FRICTION));
          b.impactAt = b.detach + b.tFall;
          b.restRot = clamp(b.rotV * b.tFall, -.55, .55);
        } else b.support = sup.i;
      }
      valid.push(b);
    }
  }
  function colBodyState(b, ct, cx, grav) {
    const lt = ct - b.detach;
    if (lt < 0) return {pre: true, air: false, x: cx, yB: b.y0, rot: 0, sx: 1, sy: 1, st: 0, lt};
    if (lt < b.tFall) return {pre: false, air: true, x: cx + b.vx * lt, yB: b.y0 + (b.vy0 || 0) * lt + .5 * grav * lt * lt, rot: b.rotV * lt, sx: 1, sy: 1, st: 0, lt};
    const st = lt - b.tFall;
    const x = st >= b.tSlide ? b.restX : b.xImp + b.vx * st - .5 * D_FRICTION * Math.sign(b.vx) * st * st;
    const env = st < .10 ? easeOut(st / .10) : 1 - .12 * Math.sin(clamp((st - .10) / .28, 0, 1) * Math.PI);
    const sy = 1 - (1 - b.squashY) * env,
      sx = 1 + (1 - sy) * .55;
    let rot = b.restRot;
    if (st < .38) rot += Math.sin(st * 18 + b.i) * .03 * (1 - st / .38); /* settle shudder */
    return {pre: false, air: false, x, yB: b.restBottom, rot, sx, sy, st, lt};
  }
  /* V stack geometry: computed once per cast, shared by the draw path
     and the collapse plan (identical widths/heights/base as assembly). */
  function vStackGeom(fx) {
    if (fx._geom) return fx._geom;
    const tierScale = .80 + .10 * Math.min(fx.tier, 5);
    let widths = [262, 216, 172, 136, 104, 82, 64, 50, 38].slice(0, fx.layers);
    let hs = widths.map((w, k) => layerHOf(k, w * tierScale));
    let totalH = 0;
    for (let k = 0; k < fx.layers; k++) totalH += hs[k] * (k < fx.layers - 1 ? .86 : 1);
    const baseY = Math.min(fx.ty - 138, 452); /* assembly base (bottom of widest layer) */
    const avail = Math.max(190, baseY - 58);
    if (totalH > avail) {
      const f = avail / totalH;
      widths = widths.map(w => w * f);
      hs = widths.map((w, k) => layerHOf(k, w * tierScale));
      totalH = avail;
    }
    return fx._geom = {widths, hs, totalH, baseY, tierScale};
  }
  /* V collapse plan: bottom layer detaches first (shock climbs), bodies
     start from the landed stack positions; higher layers burst further. */
  function buildVCollapse(fx) {
    if (fx._vcol) return fx._vcol;
    const G = vStackGeom(fx),
      groundY = fx.ty + 4,
      bodies = [];
    const y0 = [];
    {
      let y = groundY;
      for (let k = 0; k < fx.layers; k++) {
        y0.push(y);
        y -= G.hs[k] * .86;
      }
    }
    const mk = k => {
      const h1 = D_HASH(k * 3 + fx.tier * 11 + 41),
        h2 = D_HASH(k * 7 + fx.tier * 5 + 43);
      const dir = k === 0 ? (D_HASH(k * 13 + fx.tier * 7 + 47) < .5 ? -1 : 1) : (k % 2 ? 1 : -1) * (D_HASH(k * 13 + fx.tier * 7 + 47) < .28 ? -1 : 1);
      const mag = 30 + k * 34 + h1 * 36; /* higher layers burst further */
      return {i: k, type: 'layer', k, img: LAYER_IMGS[k], w: G.widths[k] * G.tierScale, h: G.hs[k], y0: y0[k], dir, vx: dir * mag, vy0: -(26 + k * 22 + h2 * 20), detach: k * .045, rotV: dir * (.30 + .13 * k + h2 * .30), squashY: .56 + .13 * h2, restX: fx.tx, restBottom: groundY, xImp: fx.tx, tFall: 0, tSlide: 0, support: -1, chunks: []};
    };
    for (let k = 0; k < fx.layers; k++) bodies.push(mk(k));
    if (bodies.length > 1 && bodies.every(b => b.dir > 0)) {
      const t = bodies[bodies.length - 1];
      t.dir = -1;
      t.vx *= -1;
      t.rotV *= -1;
    }
    if (bodies.length > 1 && bodies.every(b => b.dir < 0)) {
      const t = bodies[bodies.length - 1];
      t.dir = 1;
      t.vx *= -1;
      t.rotV *= -1;
    }
    solveCollapseRests(bodies, fx.tx, groundY, (b, v) => clamp(v, b.w / 2 + 6, g.zone.length - b.w / 2 - 6));
    let maxImpact = 0;
    for (const b of bodies) maxImpact = Math.max(maxImpact, b.impactAt);
    for (const b of bodies) {
      const cw = Math.min(b.w * .30, 120),
        chh = Math.min(b.h * .45, 90);
      for (let c = 0; c < 3; c++) {
        const cwid = cw * (.8 + D_HASH(b.i + c * 17) * .4),
          chei = chh * (.8 + D_HASH(b.i + c * 23) * .4);
        b.chunks.push({cv: bakeChunk(b.img, b.i * 3 + c, cwid, chei), r: Math.max(7, cwid / 4.6)});
      }
    }
    return fx._vcol = {bodies, g: D_COLG, baseY: groundY, maxImpact, clearAt: (fx.dur - .95) - (fx.impact + .30)}; /* clearAt in collapse-time terms */
  }
  function spawnVImpact(fx, b) {
    /* crumble & splat at one layer's own landing */
    spawnDecal(b.restX, fx.ty, Math.min(120, b.w * .36), 'glaze', 3.6, true);
    burst(b.restX, fx.ty - 12, 9, 'drop', b.w * .5, 300, 5, '#f3a9c7');
    burst(b.restX, fx.ty - 10, 7, 'drop', b.w * .4, 240, 4.2, '#fff3df');
    burst(b.restX, fx.ty - 14, 8, 'crumb', b.w * .5, 230, 4);
    if (fx.tier >= 3) burst(b.restX, fx.ty - 16, 2, 'berry', b.w * .4, 240, 4.6);
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++)
      spawn('splat', b.restX + s * b.w * .2, fx.ty - 6, s * (130 + rnd() * 170), -(50 + rnd() * 130), 4.4 + rnd() * 2, .5 + rnd() * .3, 1150, .18, j % 2 ? '#e58bb0' : '#f3a9c7');
    for (const ch of b.chunks)
      spawn('chunk', b.restX + (rnd() - .5) * b.w * .35, fx.ty - b.h * b.squashY * .55, b.dir * (50 + rnd() * 130) + (rnd() - .5) * 70, -(170 + rnd() * 230), ch.r, 2.1 + rnd() * .5, 1500, .12, '', null, ch.cv);
  }
  /* ==== D tower geometry + collapse (pack §§19/22/25) ==== */
  function dTowerGeom(fx) {
    if (fx._geomD) return fx._geomD;
    const tierScale = .90 + .08 * Math.min(fx.tier, 5);
    let widths = D_WIDTHS.slice(0, fx.layers);
    const hs = widths.map((w, k) => layerHOf(k, w * tierScale));
    let tH = 0;
    for (let k = 0; k < fx.layers; k++) tH += hs[k] * (k < fx.layers - 1 ? .86 : 1);
    const availD = 440; /* full rounded layers are taller: shrink widths so tower + topper fit the venue band */
    if (tH > availD) {
      const fD = availD / tH;
      widths = widths.map(w => w * fD);
      for (let k = 0; k < fx.layers; k++) hs[k] = layerHOf(k, widths[k] * tierScale);
    }
    const baseY = fx.baseY + 6,
      y0 = [];
    let y = baseY;
    for (let k = 0; k < fx.layers; k++) {
      y0.push(y);
      y -= k < fx.layers - 1 ? hs[k] * .86 : hs[k];
    }
    /* Single-layer topper (§22): the tower's final, smallest layer — the
       narrow full rounded layer at ~60% of the top layer's width, seated
       with the same .86 rim step, + a berry cluster. NOT the Royal Cake
       asset (that lives only in Z step 8). */
    const topperImg = LAYER_IMGS[2];
    const topperW = widths[fx.layers - 1] * tierScale * .60,
      topperH = assetH(topperImg, topperW);
    return fx._geomD = {tierScale, widths, hs, baseY, y0, topY: y, topperImg, topperW, topperH, topperY0: y + hs[fx.layers - 1] * .14};
  }
  /* Venue tint baked INTO the layer sprite (source-atop, once per
     img+tint) instead of a flat tint drawn over each layer. */
  const TINT_CACHE = {};
  function dTintFor(tier, k) {
    return tier === 4 ? '#fff6e6' : tier === 5 ? (k % 2 ? '#f9c6dd' : '#cdeeda') : tier === 6 ? (k % 2 ? '#6b3a22' : '#c98a4b') : '#f6b8d0';
  }
  function tintedImg(img, tint) {
    if (!img || !img.naturalWidth) return img;
    const key = tint + '|' + img.src.slice(-28);
    let cv = TINT_CACHE[key];
    if (cv) return cv;
    cv = bake(img.naturalWidth, img.naturalHeight, c => {
      c.drawImage(img, 0, 0);
      c.globalCompositeOperation = 'source-atop';
      c.globalAlpha = .22;
      c.fillStyle = tint;
      c.fillRect(0, 0, img.naturalWidth, img.naturalHeight);
    });
    if (!cv) return img;
    cv.naturalWidth = img.naturalWidth;
    cv.naturalHeight = img.naturalHeight;
    return TINT_CACHE[key] = cv;
  }
  const D_VEN = {
    4: {cols: ['#fff3df', '#ffe3c2'], mat: 'cream'},
    5: {cols: ['#f9c6dd', '#cdeeda'], mat: 'glaze'},
    6: {cols: ['#6b3a22', '#c98a4b'], mat: 'tart'},
    7: {cols: ['#f3a9c7', '#e58bb0'], mat: 'glaze'}
  };
  const D_VEN7EXTRA = ['#e5484d', '#7fb98e', '#f7d98b'];
  function buildDCollapse(fx) {
    if (fx._col) return fx._col;
    const G = dTowerGeom(fx),
      n = fx.layers + 1,
      bodies = [];
    const mk = (i, type, k, img, w, h, y0) => {
      const h1 = D_HASH(i * 3 + fx.tier * 11 + 1),
        h2 = D_HASH(i * 7 + fx.tier * 5 + 3);
      const dir = D_HASH(i * 13 + fx.tier * 7 + 2) < .5 ? -1 : 1;
      const mag = 24 + i * 36 + h1 * 34; /* higher bodies spread further — the topper flies furthest */
      return {i, type, k, img, w, h, y0, dir, vx: dir * mag, detach: (n - 1 - i) * .055, /* top body (topper) detaches first, bottom last */
        rotV: dir * (.32 + .15 * i + h2 * .3), squashY: .56 + .13 * h2, restX: fx.cx, restBottom: G.baseY, xImp: fx.cx, tFall: 0, tSlide: 0, support: -1, chunks: []};
    };
    for (let k = 0; k < fx.layers; k++) bodies.push(mk(k, 'layer', k, LAYER_IMGS[k], G.widths[k] * G.tierScale, G.hs[k], G.y0[k]));
    bodies.push(mk(fx.layers, 'topper', fx.layers, G.topperImg, G.topperW, G.topperH, G.topperY0));
    {
      const cr = bodies[n - 1]; /* topper always flies AWAY from the caster, never back over her */
      if (Math.sign(cr.vx) !== (fx.face || 1)) {
        cr.dir *= -1;
        cr.vx *= -1;
        cr.rotV *= -1;
      }
    }
    if (bodies.every(b => b.dir > 0)) {
      const t = bodies[n - 2];
      t.dir = -1;
      t.vx *= -1;
      t.rotV *= -1;
    }
    if (bodies.every(b => b.dir < 0)) {
      const t = bodies[n - 2];
      t.dir = 1;
      t.vx *= -1;
      t.rotV *= -1;
    }
    const restClamp = (b, v) => {
      let r = clamp(v, b.w / 2 + 6, g.zone.length - b.w / 2 - 6); /* zone edges */
      r = (fx.face || 1) > 0 ? Math.max(r, fx.x + 95) : Math.min(r, fx.x - 95);
      return r;
    }; /* never rest on the caster */
    solveCollapseRests(bodies, fx.cx, G.baseY, restClamp);
    let maxImpact = 0;
    for (const b of bodies) maxImpact = Math.max(maxImpact, b.impactAt);
    for (const b of bodies) {
      const cw = Math.min(b.w * .30, 120),
        chh = Math.min(b.h * .45, 90);
      for (let c = 0; c < 3; c++) {
        const cwid = cw * (.8 + D_HASH(b.i + c * 17) * .4),
          chei = chh * (.8 + D_HASH(b.i + c * 23) * .4);
        b.chunks.push({cv: bakeChunk(b.img, b.i * 3 + c, cwid, chei), r: Math.max(7, cwid / 4.6)});
      }
    }
    return fx._col = {bodies, g: D_COLG, baseY: G.baseY, maxImpact, clearAt: fx.dur - .95};
  }
  function spawnDImpact(fx, b) {
    /* crumble & splat at one body's own ground impact, venue-flavoured */
    const ven = D_VEN[fx.tier] || D_VEN[7];
    const cols = fx.tier === 7 ? ven.cols.concat(D_VEN7EXTRA) : ven.cols;
    const c1 = cols[b.i % cols.length],
      c2 = cols[(b.i + 1) % cols.length],
      GROUND = fx.baseY;
    spawnDecal(b.restX, GROUND, Math.min(120, b.w * .36), ven.mat, 3.6, true);
    burst(b.restX, GROUND - 12, 9, 'drop', b.w * .5, 300, 5, c1);
    burst(b.restX, GROUND - 10, 7, 'drop', b.w * .4, 240, 4.2, c2);
    burst(b.restX, GROUND - 14, 8, 'crumb', b.w * .5, 230, 4);
    if (b.type === 'topper') burst(b.restX, GROUND - 16, 5, 'berry', b.w * .5, 260, 4.6);
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++)
      spawn('splat', b.restX + s * b.w * .2, GROUND - 6, s * (130 + rnd() * 170), -(50 + rnd() * 130), 4.4 + rnd() * 2, .5 + rnd() * .3, 1150, .18, j % 2 ? c2 : c1);
    for (const ch of b.chunks)
      spawn('chunk', b.restX + (rnd() - .5) * b.w * .35, GROUND - b.h * b.squashY * .55, b.dir * (50 + rnd() * 130) + (rnd() - .5) * 70, -(170 + rnd() * 230), ch.r, 2.1 + rnd() * .5, 1500, .12, '', null, ch.cv);
  }
  /* Sugar Good: ONE pulled-sugar ribbon halo — glossy amber ring with a
     gentle undulation, the real whisk riding it slowly like a charm, a few
     analytic gold motes. Back half behind Pengy, front arc over her feet;
     warm + wide + low so it never collides with Hehe Cut Leg's cool pearl
     orbit (higher, tighter) or crown. Fades/scales in on cast, dissolves
     over the last 0.6s — no pop, no particles. */
  function drawSugarHalo(front) {
    const p = S.player;
    const age = S.time - S.buffAStart,
      left = S.buffAUntil - S.time;
    const env = easeOut(clamp(age / .45, 0, 1)) * clamp(left / .6, 0, 1);
    if (env <= 0) return;
    const grow = .84 + .16 * easeOut(clamp(age / .45, 0, 1)) - (left < .6 ? (1 - left / .6) * .10 : 0);
    const cx = p.x,
      cy = p.y - 44 + Math.sin(S.time * 1.6) * 2.2,
      rx = 86 * grow,
      ry = 25 * grow;
    if (!front) softAt(SPR.gold, cx, cy, 72 * grow, .10 * env);
    /* pulled-sugar ring (asset, pack §§24/27): a real elliptical sugar
       ring drawn in two clipped halves — back half behind Pengy, front
       half over her feet. The regenerated asset is natively a flat
       ellipse (band ~7% of diameter), so ringSy lands ~0.99 — near 1:1,
       no donut squash. The old stroked ellipse paths are gone. */
    const ringW = rx * 2 * 1.10,
      ringNatH = ringW * IMG.sugarHalo.naturalHeight / Math.max(1, IMG.sugarHalo.naturalWidth);
    const ringSy = (ry * 2 * .85) / Math.max(1, ringNatH);
    ctx.save();
    ctx.beginPath();
    if (front) ctx.rect(cx - ringW / 2 - 10, cy, ringW + 20, ry + 22);
    else ctx.rect(cx - ringW / 2 - 10, cy - ry - 22, ringW + 20, ry + 22);
    ctx.clip();
    drawAsset(IMG.sugarHalo, cx, cy, ringW, 0, .94 * env, 1, ringSy);
    ctx.restore();
    if (S.tier === 5) {
      /* V clockwork: small brass gears riding the ring (assets) */
      for (let gi = 0; gi < 6; gi++) {
        const ga = S.time * .8 + gi * TAU / 6;
        if ((Math.sin(ga) >= 0) !== front) continue;
        drawAsset(IMG.gear, cx + Math.cos(ga) * rx * 1.08, cy + Math.sin(ga) * ry * 1.08, 17, S.time * 1.6, .8 * env);
      }
    }
    if (S.tier === 6 && !front) drawAsset(IMG.eyesSprig, cx - rx * .3 + 5, cy - 10, 27, 0, .9 * env); /* VI living sprig eyes on the ring */
    if (S.tier === 7) {
      softAt(SPR.pink, cx, cy - 16, 120 * grow, .20 * env); /* VII spirit mantle glow */
      if (IMG.gate) drawAsset(IMG.gate, cx, p.y - 216, 120, 0, .55 * env); /* VII: mantle descends from a mini sovereign gate */
    }
    /* whisk charm: slow circuit, upright-ish, depth-scaled */
    const a = S.time * .55,
      frontSide = Math.sin(a) >= 0;
    if (frontSide === front) {
      const wob = 1 + .028 * Math.sin(a * 3 - S.time * 1.25);
      const depth = .82 + .18 * Math.sin(a);
      drawAsset(IMG.whisk, cx + Math.cos(a) * rx * wob, cy + Math.sin(a) * ry * wob - 6 + Math.sin(S.time * 2.1) * 2, 46 * depth * grow, -.45 + Math.sin(S.time * 1.3) * .13, .95 * env);
    }
    /* sparse gold motes, analytic fade in/out */
    const motes = 3 + Math.min(3, S.tier);
    for (let i = 0; i < motes; i++) {
      const a = S.time * .32 + i * TAU / motes;
      if (Math.sin(a) >= 0 !== front) continue;
      const pulse = .5 + .5 * Math.sin(S.time * 1.7 + i * 2.4);
      softAt(SPR.gold, cx + Math.cos(a) * (rx + 7), cy + Math.sin(a) * (ry + 5) - 8, 4.5 + 2 * pulse, .30 * env * pulse);
    }
    if (S.tier === 4 && front) drawAsset(IMG.crown, cx + rx * .62, cy - 18, 34, 0, .9 * env); /* IV crown charm beside the whisk */
  }
  function drawPlayer(fallback) {
    const p = S.player;
    ctx.drawImage(SPR.shadow, p.x - 62, p.y - 9, 124, 24);
    if (S.slide && S.tier === 7) {
      /* VII spirit-cream carpet: piped-cream segments laid behind her (assets, not a rect) */
      for (let ci = 0; ci < 5; ci++) drawAsset(IMG.creamSeg, p.x - S.slide.dir * (24 + ci * 38), p.y + 1, 46, 0, .5);
      if (IMG.gate) drawAsset(IMG.gate, p.x - S.slide.dir * 210, p.y - 58, 110, 0, .7);
    }
    if (S.slide && S.tier === 5) /* V clockwork cream engine: brass gear (asset) */
      drawAsset(IMG.gear, p.x - S.slide.dir * 52, p.y - 14, 34, S.time * 6, .95);
    if (S.slide && S.tier === 4) /* IV gold runners: gold ring asset squashed thin under the dollop */
      drawAsset(IMG.goldRing, p.x, p.y + 3, 120, 0, .8, 1, .13);
    if (S.slide) {
      const w = (S.tier === 6 ? 132 : 118) + Math.sin(S.time * 13) * 5; /* chantilly dollop she rides; VI living wave is bigger */
      ctx.save();
      ctx.translate(p.x - S.slide.dir * 6, p.y + 4);
      ctx.rotate(S.slide.dir * .05);
      ctx.drawImage(DOLLOPS[0], -w / 2, -w * .62, w, w * .78);
      ctx.restore();
    }
    if (buffSOn()) {
      /* pearl orbit: real pearl assets carry the orbit — the stroked
         ellipse path is gone (pack §24) */
      const tiltO = Math.sin(S.time * 2.2) * .14,
        cosT = Math.cos(tiltO),
        sinT = Math.sin(tiltO);
      for (let i = 0; i < 7; i++) {
        const a = S.time * 2.6 + i * TAU / 7;
        const ex = Math.cos(a) * 64,
          ey = Math.sin(a) * 21;
        const x = p.x + ex * cosT - ey * sinT,
          y = p.y - 52 + ex * sinT + ey * cosT + Math.sin(S.time * 4 + i) * 2;
        const depth = .75 + .35 * Math.sin(a);
        drawAsset(IMG.pearl, x, y, 10.5 * depth, 0, .96);
      }
    }
    if (buffAOn()) drawSugarHalo(false);
    const sq = p.squash,
      st = p.stretch;
    const sy = 1 - sq * .10 + Math.sin((1 - sq) * 9) * sq * .035 + st * .055; /* squash, rebound, cast stretch */
    const sx = 1 + sq * .10 - st * .04;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.tilt);
    ctx.scale(sx, sy);
    const castAge = S.time - p.castT,
      lean = castAge < .34 ? Math.sin(castAge / .34 * Math.PI) * .06 * p.face : 0;
    ctx.rotate(lean);
    ctx.scale(-p.face, 1); /* v36.10: instant flip on direction change, like every other PenPen — the old smoothed faceSm scale passed through 0 and read as a vertical card-flip */
    if (IMG.sprite.complete && IMG.sprite.naturalWidth) {
      const w = 151,
        h = w * IMG.sprite.naturalHeight / IMG.sprite.naturalWidth;
      const bob = p.grounded && !S.slide ? Math.sin(S.time * 2.4) * 1.6 : 0;
      ctx.drawImage(IMG.sprite, -w / 2, -h + bob, w, h);
    } else if (fallback?.width) {
      const h = 151 * fallback.height / fallback.width;
      ctx.drawImage(fallback, -75.5, -h, 151, h);
    }
    ctx.restore();
    if (buffAOn()) drawSugarHalo(true);
    if (buffSOn()) {
      /* royal icing crown (asset); era accents are assets too */
      ctx.save();
      ctx.translate(p.x, p.y - 128 + Math.sin(S.time * 2.6) * 2.4);
      if (S.tier === 7 && IMG.gate) drawAsset(IMG.gate, 0, -64, 96, 0, .6); /* VII: crown descends from a mini sovereign gate */
      if (S.tier === 6) drawAsset(IMG.vine, 0, -40, 46, 1.25, .8); /* VI living vine draped over the crown */
      drawAsset(IMG.crown, 0, -16, 80, 0, .98);
      if (S.tier === 4) {
        /* IV berry jewels */
        drawAsset(IMG.strawberry, 0, -56, 17, 0, 1);
        drawAsset(IMG.blueberry, -21, -44, 13, .4, 1);
        drawAsset(IMG.blueberry, 21, -44, 13, -.4, 1);
      }
      if (S.tier === 5) {
        /* V brass gear accents */
        drawAsset(IMG.gear, -25, -38, 17, S.time * 1.5, .95);
        drawAsset(IMG.gear, 25, -38, 17, -S.time * 1.5, .95);
      }
      ctx.restore();
    }
    if (S.comboStage > 0 && S.time < S.comboUntil) {
      const remain = clamp((S.comboUntil - S.time) / COMBO_RESET_SECONDS, 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.fillRect(p.x - 34, p.y - 150, 68, 5);
      ctx.fillStyle = '#ffd76a';
      ctx.fillRect(p.x - 34, p.y - 150, 68 * remain, 5);
    }
  }
  function drawMarks() {
    for (const d of S.targets) {
      if (S.time >= d.markUntil) continue;
      ctx.save();
      const sq = d.squash * .09,
        h = d.h * (1 - sq),
        w = d.w * (1 + sq);
      if (S.time < d.markUntil) {
        /* Sugarcoat: glossy icing sheen + piped-cream segments along
           the top + baked droplet sprites (pack §24) */
        ctx.drawImage(SHEEN, d.x - w / 2, d.y - h, w, h);
        for (let i = 0; i < 3; i++) drawAsset(IMG.creamSeg, d.x - w / 2 + (i + .5) * w / 3, d.y - h + 4, w / 3 + 8, 0, .92);
        const dripSpr = partSprite('drop', '#f6b8d0');
        for (let i = 0; i < 4; i++) {
          const x = d.x - w / 2 + 8 + i * (w - 16) / 3;
          const dl = 9 + (i % 2) * 7 + Math.sin(S.time * 2.6 + i * 1.7 + d.id) * 2.6; /* glaze slowly dripping */
          const a2 = (dl + 6) / 56;
          transform(0, a2, -.30, 0, x, d.y - h + 4 + dl / 2);
          ctx.drawImage(dripSpr, -28, -20);
          transform(1, 0, 0, 1, 0, 0);
          const fall = (S.time * .55 + i * .27 + d.id * .13) % 1;
          if (fall < .8) {
            ctx.globalAlpha = .85 * (1 - fall / .8);
            transform(0, .42, -.30, 0, x, d.y - h + 12 + fall * fall * (h - 24));
            ctx.drawImage(dripSpr, -28, -20);
            transform(1, 0, 0, 1, 0, 0);
            ctx.globalAlpha = 1;
          }
        }
        ctx.fillStyle = '#ffd9e9';
        ctx.font = 'bold 11px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('Sugarcoat ' + (d.markUntil - S.time).toFixed(0) + 's', d.x, d.y - h - 8);
      }
      ctx.restore();
    }
  }
  function drawDecals(groundPass) {
    for (const d of DECALS) {
      if (!d.mat || d.ground !== groundPass) continue;
      const u = d.t / d.dur,
        spread = easeOut(clamp(d.t / .20, 0, 1));
      const alpha = (u < .55 ? .92 : .92 * (1 - (u - .55) / .45)) * (groundPass ? .85 : 1);
      const r = d.r * (.45 + .55 * spread) * (1 + u * .12); /* splat spreads, then fades */
      const cs = Math.cos(d.rot),
        sn = Math.sin(d.rot),
        sy = groundPass ? .30 : 1;
      ctx.globalAlpha = alpha;
      transform(cs, sn, -sn * sy, cs * sy, d.x, d.y); /* ground puddles lie flat */
      ctx.drawImage(SPLATS[d.mat][d.variant], -r, -r * 72 / 88, r * 2, r * 2);
    }
    transform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
  }
  function drawParticles() {
    for (let i = 0; i < MAX_PARTS; i++) {
      const q = POOL[i];
      if (!q.kind) continue;
      const u = q.t / q.dur,
        alpha = u < .7 ? 1 : 1 - (u - .7) / .3;
      if (q.img) {
        if (!q.img.naturalWidth) continue; /* berry sprite, rotated blit */
        const w = q.r * 4.6,
          h = w * q.img.naturalHeight / q.img.naturalWidth;
        const cs = Math.cos(q.rot),
          sn = Math.sin(q.rot);
        ctx.globalAlpha = alpha;
        transform(cs, sn, -sn, cs, q.x, q.y);
        ctx.drawImage(q.img, -w / 2, -h / 2, w, h);
      } else if (q.kind === 'splat' || q.kind === 'drop') {
        /* baked teardrop, stretched
        along velocity (was a 2-curve path + highlight arc per droplet) */
        const sp = Math.hypot(q.vx, q.vy),
          ang = Math.atan2(q.vy, q.vx);
        const sx = (1 + Math.min(1.6, sp / 260)) * q.r / 14,
          sy = q.r / 14;
        const cs = Math.cos(ang),
          sn = Math.sin(ang);
        ctx.globalAlpha = alpha;
        transform(cs * sx, sn * sx, -sn * sy, cs * sy, q.x, q.y);
        ctx.drawImage(q.tile, -28, -20);
      } else if (q.kind === 'fluff' && q.spr) {
        const w = q.r * 8.4; /* whipped-cream dollop */
        const rot = q.rot * .35,
          cs = Math.cos(rot),
          sn = Math.sin(rot);
        ctx.globalAlpha = alpha;
        transform(cs, sn, -sn, cs, q.x, q.y);
        ctx.drawImage(q.spr, -w / 2, -w * .78, w, w * .78);
      } else if (q.spr) softAt(q.spr, q.x, q.y, q.r, alpha * .85);else {
        /* baked shard/crumb sprite */
        const s = q.r / 16,
          cs = Math.cos(q.rot),
          sn = Math.sin(q.rot);
        ctx.globalAlpha = alpha;
        transform(cs * s, sn * s, -sn * s, cs * s, q.x, q.y);
        ctx.drawImage(q.tile, -28, -20);
      }
    }
    transform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
  }
  let FLOOD_GRAD = null; /* D gradients: created once, reused */
  /* ---- whisk swing (pack §21): real swing mechanics, no cartoon swoosh.
     Anticipation pull-back, smoothstep whip, follow-through overshoot; the
     drawn angle LAGS the swing angle (wire flex); motion smear = echoes of
     the whisk sprite itself; trail = tip-path cream segments + droplets
     shed at the whip point. Shared by Z step 1, X's flick and V. ---- */
  const WHISK_TIP = {
    x: .36,
    y: .40
  };
  function whiskAngle(u, mode) {
    u = clamp(u, 0, 1);
    if (mode === 'chop') {
      if (u < .30) return lerp(-.35, -.78, easeOut(u / .30));
      const v = (u - .30) / .70;
      let a = lerp(-.78, 1.02, smooth(v));
      if (v > .74) a += Math.sin((v - .74) / .26 * Math.PI) * .10;
      return a;
    }
    if (u < .22) return lerp(-1.15, -1.52, easeOut(u / .22));
    const v = (u - .22) / .78;
    let a = lerp(-1.52, .55, smooth(v));
    if (v > .72) a += Math.sin((v - .72) / .28 * Math.PI) * .13;
    return a;
  }
  function creamTrail(x0, y0, x1, y1, lift, alpha) {
    /* piped-cream trail: textured segments stamped along the arc */
    for (let k = 0; k <= 7; k++) {
      const u = k / 7,
        x = lerp(x0, x1, u),
        y = lerp(y0, y1, u) - Math.sin(u * Math.PI) * lift;
      const u2 = Math.min(1, u + .09),
        x2 = lerp(x0, x1, u2),
        y2 = lerp(y0, y1, u2) - Math.sin(u2 * Math.PI) * lift;
      drawAsset(IMG.creamSeg, x, y, 13 + 15 * u, Math.atan2(y2 - y, x2 - x), alpha * (.35 + .65 * u));
    }
  }
  function drawWhiskSwing(fx, age, t0, dur, hx, hy, face, R, w, key, mode, alpha) {
    const img = IMG.whisk;
    if (!img || !img.complete || !img.naturalWidth) return;
    const u = (age - t0) / dur,
      a = whiskAngle(u, mode);
    const avel = u >= 1 ? 0 : (whiskAngle(Math.min(1, u + .012), mode) - whiskAngle(Math.max(0, u - .012), mode)) / (.024 * dur);
    const lag = clamp(avel * .030, -.26, .26);
    const rotP = face * (a + .85 - lag);
    const wx = hx + face * Math.cos(a) * R,
      wy = hy + Math.sin(a) * R;
    const h = w * img.naturalHeight / img.naturalWidth;
    const speedF = clamp(Math.abs(avel) / 8.5, 0, 1);
    const rec = fx._whisk || (fx._whisk = {
      peak: 0,
      trail: 0
    });
    if (speedF > rec.peak) rec.peak = speedF;
    const lx = face * WHISK_TIP.x * w,
      ly = WHISK_TIP.y * h;
    const tipX = wx + Math.cos(rotP) * lx - Math.sin(rotP) * ly,
      tipY = wy + Math.sin(rotP) * lx + Math.cos(rotP) * ly;
    fx._wt = fx._wt || {};
    const hist = fx._wt[key] || (fx._wt[key] = []);
    if (u >= 0 && u <= 1) {
      hist.push({
        x: tipX,
        y: tipY,
        t: S.time
      });
      if (hist.length > 14) hist.shift();
    }
    fx._wtShed = fx._wtShed || {};
    if (!fx._wtShed[key] && u > .34 && u < .8) {
      fx._wtShed[key] = 1;
      const tvx = -face * Math.sin(a) * avel,
        tvy = Math.cos(a) * avel,
        tl = Math.hypot(tvx, tvy) || 1;
      for (let j = 0; j < 6; j++) spawn('drop', tipX, tipY, tvx / tl * (90 + rnd() * 110) + (rnd() - .5) * 60, tvy / tl * (90 + rnd() * 110) - 40 - rnd() * 60, 3.6 + rnd() * 2, .55 + rnd() * .35, 980, .22, j % 2 ? '#fff3df' : '#f3a9c7');
    }
    if (speedF > .35) for (let e = 1; e <= 2; e++) {
      const ea = a - avel * dur * .030 * e,
        erot = face * (ea + .85 - lag * 1.3);
      drawAsset(img, hx + face * Math.cos(ea) * R, hy + Math.sin(ea) * R, w, erot, (e === 1 ? .26 : .13) * speedF * (alpha === undefined ? 1 : alpha), face * (1 + .10 * speedF), 1 - .06 * speedF);
    }
    drawAsset(img, wx, wy, w, rotP, alpha, face * (1 + .13 * speedF), 1 - .05 * speedF);
    softAt(SPR.cream, tipX, tipY, 12 + 7 * speedF, (.35 + .30 * speedF) * (alpha === undefined ? 1 : alpha));
    while (hist.length && S.time - hist[0].t > .34) hist.shift();
    if (hist.length > rec.trail) rec.trail = hist.length;
    if (hist.length > 1) {
      for (let i = 0; i < hist.length; i++) {
        const f = hist.length < 2 ? 1 : i / (hist.length - 1);
        const ageP = clamp(1 - (S.time - hist[i].t) / .34, 0, 1);
        if (ageP <= 0) continue;
        const p0 = hist[Math.max(0, i - 1)],
          p1 = hist[Math.min(hist.length - 1, i + 1)];
        drawAsset(IMG.creamSeg, hist[i].x, hist[i].y, 9 + 19 * Math.pow(f, 1.5), Math.atan2(p1.y - p0.y, p1.x - p0.x), ageP * .8 * (alpha === undefined ? 1 : alpha));
      }
    }
  }
  function drawFx(fx) {
    const age = S.time - fx.t0,
      tier = S.tier;
    if (fx.kind === 'ring') {
      const u = age / fx.dur,
        e = easeOut(u);
      if (fx.puff) {
        /* double jump: whipped-cream dollop puff, not a stroked ring */
        const w = fx.r * 2 * (.5 + .7 * e);
        ctx.save();
        ctx.globalAlpha = (1 - u) * .9;
        ctx.translate(fx.x, fx.y);
        ctx.scale(1, .62);
        ctx.drawImage(DOLLOPS[0], -w / 2, -w * .78, w, w * .78);
        ctx.restore();
      } else {
        /* impact ring = expanding baked pastry splat (pack §24) */
        const spr = SPLATS[fx.mat || 'glaze'][fx.variant || 0],
          w = fx.r * 2 * (.35 + .85 * e);
        ctx.save();
        ctx.globalAlpha = (1 - u) * .95;
        ctx.translate(fx.x, fx.y);
        ctx.scale(1, .34);
        ctx.rotate(fx.rot || 0);
        ctx.drawImage(spr, -w / 2, -w / 2, w, w);
        ctx.restore();
      }
      return;
    }
    if (fx.kind === 'trail') {
      drawTrail(fx.trail, 1 - age / fx.dur);
      return;
    }
    if (fx.kind === 'buffA') {
      const u = age / fx.dur,
        e = easeOut(u); /* one clean ring
                        expanding into the halo + soft glow settling — no burst clutter */
      softAt(SPR.gold, fx.x, fx.y - 46, 52 + 34 * e, (1 - u) * .34);
      ctx.save();
      ctx.globalAlpha = (1 - u) * .85;
      ctx.strokeStyle = '#f0aa5f';
      ctx.lineWidth = 3.5 * (1 - u) + 1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(fx.x, fx.y - 46, 30 + 56 * e, (30 + 56 * e) * .30, 0, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = (1 - u) * .5;
      ctx.strokeStyle = '#fff3df';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(fx.x, fx.y - 47.5, 30 + 56 * e, (30 + 56 * e) * .30, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (fx.kind === 'buffS') {
      const u = age / fx.dur;
      softAt(SPR.pink, fx.x, fx.y - 62, 54 + 86 * easeOut(u), (1 - u) * .55);
      arcSlash(fx.x, fx.y - 58, 1, 78, u, '#f3a9c7', 7);
      arcSlash(fx.x, fx.y - 58, -1, 78, u, '#fff3df', 5);
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + u * 2.2,
          r = 30 + 58 * easeOut(u);
        softAt(SPR.pink, fx.x + Math.cos(a) * r, fx.y - 62 + Math.sin(a) * r * .62, 15, (1 - u) * .8);
      }
      return;
    }
    if (fx.kind === 'z') {
      const vtier = Math.min(S.tier, 5); /* visual scale caps at Tier V (pack §14) */
      if (fx.stage === 0)
        /* Whisk Flick: real swing mechanics + tip-path trail (pack §21) */
        drawWhiskSwing(fx, age, 0, .52, fx.x + fx.face * 24, fx.y - 60, fx.face, 80, 96 + 8 * vtier, 'z0', 'swing', 1);
      for (const pr of fx.projs) {
        const u = clamp(age / pr.arrive, 0, 1);
        const sx = fx.x + fx.face * 46,
          sy = fx.y - 70;
        if (fx.stage === 7 || fx.stage === 6) {
          /* drop steps: Entremet Drop (6) / Royal Cake Finisher (7, from the sovereign gate at VII) */
          const size = fx.stage === 7 ? 118 + 13 * vtier : 96 + 10 * vtier;
          if (u < 1) {
            const x = lerp(sx, pr.tx, easeOut(u) * .35 + u * .65);
            const hangY = pr.ty - 196;
            const cy = u < .5 ? lerp(sy, hangY, easeOut(u * 2)) - Math.sin(u * 2 * Math.PI) * 26 : u < .62 ? hangY + Math.sin((u - .5) / .12 * Math.PI) * 5 : lerp(hangY, pr.ty - size * .42, easeIn((u - .62) / .38));
            ctx.drawImage(SPR.shadow, pr.tx - size * .55, pr.ty - 9, size * 1.1 * (.4 + .6 * u), 22);
            if (vtier >= 4) softAt(SPR.gold, x, cy, 74, .32);
            if (fx.stage === 7 && IMG.gate) drawAsset(IMG.gate, pr.tx, pr.ty - 268, 190, 0, .9); /* VII delivery: sovereign sugar-gate is the drop origin */
            if (fx.stage === 7) drawAsset(IMG.royalCake, x, cy, size, Math.sin(age * 4.2) * .045 * (1 - u), 1, 1, 1 + .03 * Math.sin(age * 9));
            else {
              const wA = size * .92,
                wB = size * .70,
                wC = size * .48,
                yA = cy + size * .40,
                yB = yA - layerHOf(0, wA) * .86,
                yC = yB - layerHOf(1, wB) * .86;
              fx._stackX = [x, x, x];
              fx._stackCx = x; /* all three layers share the drop centre x */
              drawLayerBase(LAYER_IMGS[0], x, yA, wA, 1, 1);
              drawLayerBase(LAYER_IMGS[1], x, yB, wB, 1, 1);
              drawLayerBase(LAYER_IMGS[2], x, yC, wC, 1, 1);
            }
          } else {
            const su = age - pr.arrive;
            if (su < .5) {
              const sq = wobble(su * 1.15);
              if (fx.stage === 7) drawAssetBase(IMG.royalCake, pr.tx, pr.ty + 4, size, 1 - su * 1.7, 1 + sq * .16, 1 - sq * .20);
              else drawAssetBase(IMG.layerWide, pr.tx, pr.ty + 4, size * .9, 1 - su * 1.7, 1 + sq * .16, 1 - sq * .20);
              const swS = size * (1 + su * 2.3); /* landing splash = baked splat texture */
              ctx.save();
              ctx.globalAlpha = (1 - su * 2) * .85;
              ctx.translate(pr.tx, pr.ty - 2);
              ctx.scale(1, .30);
              ctx.drawImage(SPLATS.glaze[1], -swS / 2, -swS / 2, swS, swS);
              ctx.restore();
            }
          }
          continue;
        }
        if (u >= 1) continue;
        const e = u * .5 + smooth(u) * .5;
        const x = lerp(sx, pr.tx, e),
          y = lerp(sy, pr.ty, easeInOut(u)) - Math.sin(u * Math.PI) * (fx.stage === 1 ? 74 : 62);
        const pop = easeOutBack(clamp(age / .16, 0, 1));
        if (fx.stage === 1) {
          /* macaron spin with damping + wobble */
          creamTrail(sx, sy, x, y, 22, .55);
          drawAsset(MACARONS[vtier % 3], x, y, (62 + 7 * vtier) * pop, spinRot(0, age, 15 * fx.face), 1, 1, 1 + .07 * Math.sin(age * 16));
        } else if (fx.stage === 3) {
          /* petit four trio cube, crumb trail */
          softAt(SPR.cream, x, y, 30, .30);
          drawAsset(IMG.petit, x, y, (46 + 5 * vtier) * pop, spinRot(pr.seed || 0, age, 9 * fx.face), 1);
        } else if (fx.stage === 4) {
          /* tart disc: flat spinning disc, berry shatter on hit */
          softAt(SPR.berry, x, y, 34, .26);
          drawAsset(IMG.tart, x, y, (72 + 7 * vtier) * pop, spinRot(.3, age, 17 * fx.face), 1, 1, .52);
        } else if (fx.stage === 5) {
          /* strawberry arc + orbiting berry satellites */
          softAt(SPR.berry, x, y, 36, .30);
          drawAsset(IMG.strawberry, x, y, (58 + 6 * vtier) * pop, spinRot(.2, age, 6 * fx.face), 1);
          for (let b = 0; b < 3; b++) {
            const ba = age * 7 + b * TAU / 3;
            drawAsset(BERRIES[b], x + Math.cos(ba) * 30, y + Math.sin(ba) * 16, 22, ba, 1);
          }
        } else if (fx.stage === 2) {
          /* sponge slice tumbles, cream trail */
          softAt(SPR.cream, x, y, 38, .32);
          drawAsset(IMG.sponge, x, y, (80 + 8 * vtier) * pop, spinRot(.4, age, 7.5 * fx.face), 1, 1, 1 + .04 * Math.sin(age * 13));
        }
      }
      return;
    }
    if (fx.kind === 'x' || fx.kind === 'b') {
      if (fx.kind === 'b') {
        const u = age / fx.dur,
          pop = easeOutBack(clamp(age / .42, 0, 1));
        const fade = u > .84 ? 1 - (u - .84) / .16 : 1;
        const rise = (1 - easeOut(clamp(age / .42, 0, 1))) * 46;
        const sway = Math.sin(S.time * 1.9) * .012 * (1 - u);
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(fx.x, fx.y + rise);
        ctx.rotate(sway);
        ctx.scale(pop, pop);
        ctx.drawImage(SPR.shadow, -104, -10, 208, 26);
        if (fx.tier === 5 && IMG.clockCarousel) drawAssetBase(IMG.clockCarousel, 0, 6, 216, 1); /* V Clockwork Atelier carousel model */
        else {
          drawAssetBase(IMG.stand, 0, 6, 202, fx.tier === 7 ? .55 : 1); /* VII: stand turns translucent spirit base */
          if (fx.tier === 4) drawAsset(IMG.canopy, 0, -238, 254, 0, 1); /* IV royal canopy */
          if (fx.tier === 6) {
            /* VI living vine legs (asset) */
            for (const lx of [-64, 0, 64]) drawAsset(IMG.vine, lx + Math.sin(S.time * 2.2 + lx) * 8, 20, 32, Math.sin(S.time * 1.7 + lx) * .06, .92);
          }
          if (fx.tier === 7) drawAsset(IMG.spiritRing, 0, -120, 254, 0, .92); /* VII sugar-crystal ring */
        }
        /* pastries orbiting each tier at different speeds, depth-scaled */
        const tiersY = B_TIERS_Y,
          tiersR = B_TIERS_R;
        for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) {
          const a = S.time * (2.5 - k * .55) * (k % 2 ? -1 : 1) + i * TAU / 5 + k * 1.3;
          const ox = Math.cos(a) * tiersR[k],
            oy = tiersY[k] + Math.sin(a) * 13 - 12;
          const depth = .72 + .4 * (Math.sin(a) * .5 + .5);
          drawPastry((i + k) % 3, ox, oy, 34 * depth, Math.sin(a * 2) * .16, i + k * 3, 1, fx.face || 1);
        }
        for (let k = 0; k < 3; k++) {
          const gw = (tiersR[k] + 8) * 2; /* tier rings = gold ring assets, squashed to the tier ellipse */
          drawAsset(IMG.goldRing, 0, tiersY[k] + 2, gw, 0, .55, 1, 34 / Math.max(1, gw * IMG.goldRing.naturalHeight / Math.max(1, IMG.goldRing.naturalWidth)));
        }
        ctx.restore();
        softAt(SPR.gold, fx.x, fx.y - 176, 126, .20 * fade);
      }
      for (const pr of fx.projs) {
        if (age < pr.launch) continue;
        const {
          x,
          y,
          u
        } = projPos(fx, pr, age);
        if (u >= 1) continue;
        projTrail(fx, pr, age);
        const pop = easeOutBack(clamp((age - pr.launch) / .15, 0, 1));
        drawPastry(pr.kind, x, y, (52 + 6 * tier) * pop, spinRot(pr.seed, age - pr.launch, (pr.kind === 1 ? 8 : 13) * (fx.face || 1)), pr.seed, 1, fx.face || 1);
      }
      if (fx.kind === 'x' && fx.tier === 7 && IMG.gate) drawAssetBase(IMG.gate, fx.x + fx.face * 86, fx.y + 2, 168, .92); /* VII delivery: sovereign gate is the parade origin, base on the ground line */
      if (fx.kind === 'x' && age < .85)
        /* opening whisk flick — same swing system as Z/V (pack §21) */
        drawWhiskSwing(fx, age, 0, .45, fx.x + fx.face * 24, fx.y - 60, fx.face, 66, 74, 'x0', 'swing', age > .48 ? clamp(1 - (age - .48) / .22, 0, 1) : 1);
      return;
    }
    if (fx.kind === 'v') {
      const tierScale = .80 + .10 * tier;
      /* era dressing (fx.tier = cast tier): IV glass cloche lifts off
         before the drop, V clockwork arms place layers, VI living eyes,
         VII sugar crystals construct above the target (NO hands) */
      if (fx.tier === 7 && IMG.gate) drawAsset(IMG.gate, fx.tx, fx.ty - 330, 200, 0, .85);
      if (fx.tier === 5) {
        /* clockwork arms (asset): brass arms reach in from above */
        for (const sd of [-1, 1])
          drawAsset(IMG.clockArm, fx.tx + sd * 158, fx.ty - 248 + Math.sin(S.time * 1.4 + sd * 2) * 3, 208, sd * .12, .95, -sd, 1);
      }
      if (fx.tier === 7) {
        /* SUGAR CRYSTALS (pack §24): a ring of crystals orbits the
           forming stack; as each layer descends, 3 swoop in beside /
           beneath it and carry it down, then return to orbit. After
           the drop they scatter into sugar motes. No hands anywhere. */
        const G7 = vStackGeom(fx),
          midY = G7.baseY - G7.totalH / 2;
        const cIn = easeOut(clamp(age / .55, 0, 1));
        const scatT = clamp((age - (fx.impact + .30)) / .55, 0, 1);
        const NC = 7;
        let guiding = 0;
        const orbPos = i => {
          const a = S.time * .85 + i * TAU / NC;
          return {x: fx.tx + Math.cos(a) * 172, y: midY + Math.sin(a) * 56 + Math.sin(S.time * 1.8 + i * 1.7) * 4, depth: .78 + .30 * (Math.sin(a) * .5 + .5), a};
        };
        for (let i = 0; i < NC; i++) {
          let {x, y, depth} = orbPos(i);
          let rot = Math.sin(S.time * .9 + i * 2.1) * .24,
            sc = 1;
          if (scatT <= 0) for (let k = 0; k < fx.layers; k++) {
            const ap = clamp((clamp(age / fx.impact, 0, 1) - k * .16) / .16, 0, 1);
            if (ap <= 0 || ap >= 1) continue;
            const ci = (k * 3) % NC,
              cj = (k * 3 + 1) % NC,
              ck = (k * 3 + 2) % NC;
            if (i !== ci && i !== cj && i !== ck) continue;
            const slot = i === ci ? -1 : i === cj ? 1 : 0;
            let bot = G7.baseY;
            for (let j = 0; j < k; j++) bot -= G7.hs[j] * .86;
            const dropOff = (1 - easeOut(ap)) * 110,
              lw = G7.widths[k] * G7.tierScale;
            const gx = fx.tx + slot * (lw / 2 + 24),
              gy = bot - G7.hs[k] * (slot === 0 ? .06 : .45) - dropOff;
            const gg = smooth(clamp(ap / .30, 0, 1)) * smooth(clamp((1 - ap) / .18, 0, 1));
            if (gg > 0.02) {
              x = lerp(x, gx, gg);
              y = lerp(y, gy, gg);
              rot = lerp(rot, slot * .18, gg);
              if (gg > .5) guiding++;
            }
          }
          if (scatT > 0) {
            const o0 = orbPos(i),
              dd = easeOut(scatT) * 190;
            x = o0.x + Math.cos(o0.a) * dd;
            y = o0.y + Math.sin(o0.a) * .6 * dd - 14 * scatT;
            sc *= 1 - scatT * .55;
            rot += scatT * 2.2;
          }
          const al = .92 * cIn * (1 - scatT * .85);
          if (al <= 0.01) continue;
          const useCluster = i % 3 === 0;
          drawAsset(useCluster ? IMG.crystalCluster : IMG.sugarCrystal, x, y, (useCluster ? 62 : 34) * depth * sc, rot, al);
          fx._crystals = {orbit: NC, guiding, scattered: scatT > 0};
          if (scatT > 0 && scatT < .6 && rnd() < .30)
            spawn('spark', x + (rnd() - .5) * 22, y + (rnd() - .5) * 22, (rnd() - .5) * 36, -20 - rnd() * 26, 6 + rnd() * 5, .7, -24, 0, '', SPR.pink);
          else if (scatT === 0 && rnd() < .05)
            spawn('spark', x + (rnd() - .5) * 16, y + (rnd() - .5) * 16, (rnd() - .5) * 12, -14 - rnd() * 14, 5 + rnd() * 4, .8, -20, 0, '', SPR.gold);
        }
      }
      if (fx.tier === 4 && age < fx.impact) {
        /* royal dome = glass cloche (asset): covers the forming stack,
           lifts off in the last .5s before the drop */
        const G4 = vStackGeom(fx),
          lift = age > fx.impact - .5 ? easeIn(clamp((age - (fx.impact - .5)) / .5, 0, 1)) * 200 : 0;
        const clocheH = G4.totalH + 44,
          clocheW = clocheH * IMG.cloche.naturalWidth / Math.max(1, IMG.cloche.naturalHeight);
        drawAssetBase(IMG.cloche, fx.tx, G4.baseY + 8 - lift, clocheW, .96 * (1 - lift / 200 * .45));
      }
      /* whisk conduct (pack §21): a full flourish at cast, then a short
         downward chop that releases the drop. Caster-side only. */
      const wTier = Math.min(fx.tier, 5);
      if (age < 1.30) drawWhiskSwing(fx, age, .10, .62, fx.x + fx.face * 24, fx.y - 60, fx.face, 80, 96 + 8 * wTier, 'v0', 'swing', age > .70 ? clamp(1 - (age - .70) / .28, 0, 1) : 1);
      if (age > fx.impact - .42 && age < fx.impact + .20) drawWhiskSwing(fx, age, fx.impact - .42, .40, fx.x + fx.face * 24, fx.y - 60, fx.face, 74, 96 + 8 * wTier, 'v1', 'chop', age > fx.impact + .02 ? clamp(1 - (age - (fx.impact + .02)) / .16, 0, 1) : 1);
      const {widths, totalH, baseY} = vStackGeom(fx); /* geometry shared with the collapse plan */
      const layerH = k => layerHOf(k, widths[k] * tierScale);
      const drawStack = (cx, by, alpha, sqx, sqy, swayAmp, appearU) => {
        let y = by;
        /* bottom layer forms first; each upper layer starts only once
           the one below is mostly formed. Stacking is painter's order
           only (§18): full rounded sprites, rim step .86, no seams, no
           contact-shadow plates. Formation sway eases to exactly 0 as
           each layer settles — the formed stack is perfectly concentric. */
        for (let k = 0; k < fx.layers; k++) {
          const ap = appearU === undefined ? 1 : clamp((appearU - k * .16) / .16, 0, 1);
          const w = widths[k] * tierScale,
            h = layerH(k);
          if (ap > 0) {
            const settle = wobble(Math.max(0, (appearU === undefined ? 9 : appearU - k * .16 - .16)) * 2.4);
            const dropOff = appearU === undefined ? 0 : (1 - easeOut(ap)) * 110;
            const sway = Math.sin(S.time * 2.1 + k * 1.2) * swayAmp * (k + 1) * (1 - ap);
            (fx._stackX = fx._stackX || [])[k] = cx + sway;
            fx._stackCx = cx; /* test record: drawn centre per layer */
            (fx._layerPos = fx._layerPos || [])[k] = {x: cx + sway, y: y - dropOff - h / 2, w};
            drawLayerBase(LAYER_IMGS[k], cx + sway, y - dropOff, w, LAYER_CROP[k], alpha * ap, sqx * (1 + settle * .07), sqy * (1 - settle * .09), sway * .004);
          }
          y -= k < fx.layers - 1 ? h * .86 : h;
        }
        return y;
      };
      if (age < fx.impact) {
        const u = clamp(age / fx.impact, 0, 1);
        ctx.drawImage(SPR.shadow, fx.tx - widths[0] * tierScale * .6, fx.ty - 10, widths[0] * tierScale * 1.2 * (.45 + .55 * u), 26);
        const hang = u > .9 ? Math.sin((u - .9) / .1 * Math.PI) * 4 : 0; /* brief anticipation hang */
        const topY = drawStack(fx.tx, baseY - hang, 1, 1, 1, 1.6, u);
        if (fx.tier === 6 && fx._layerPos) for (let k = 0; k < fx.layers; k++) {
          const lp = fx._layerPos[k]; /* VI living eyes ride each layer (asset) */
          if (lp) drawAsset(IMG.eyesSprig, lp.x, lp.y, Math.min(56, lp.w * .36), 0, .95);
        }
        if (u > .62) {
          /* glaze pours once the stack is formed: baked teardrop sprites
             stretched along the strand (texture, not ellipses) */
          const gu = clamp((u - .62) / .20, 0, 1);
          const glazeSpr = partSprite('drop', '#f6b8d0');
          for (let i = 0; i < 7; i++) {
            const fxOff = (i / 6 - .5) * widths[0] * tierScale * .86;
            const len = totalH * (.35 + .6 * ((i * 37) % 5) / 4) * easeOut(gu);
            if (len < 6) continue;
            const x = fx.tx + fxOff,
              y0 = baseY - totalH + 8,
              a = len / 56,
              b = .24;
            transform(0, a, -b, 0, x, y0 + len / 2); /* rotate +90deg: teardrop tip points down the strand (composed with the camera via transform()) */
            ctx.globalAlpha = .94;
            ctx.drawImage(glazeSpr, -28, -20);
            transform(1, 0, 0, 1, 0, 0);
            ctx.globalAlpha = 1;
            softAt(SPR.pink, x, y0 + len, 6.5, .85);
          }
          softAt(SPR.pink, fx.tx, topY, 96, .38);
        }
        if (u > .74) {
          /* berries drop in with tiny bounce, pearls ring (assets) */
          const n = 5 + tier;
          for (let i = 0; i < n; i++) {
            const bu = clamp((u - .74 - i * .014) / .12, 0, 1);
            if (bu <= 0) continue;
            const a = i / n * TAU + .5,
              bx = fx.tx + Math.cos(a) * widths[fx.layers - 1] * tierScale * .38;
            const by = topY + 4 + Math.sin(a) * 6;
            const bounce = Math.abs(Math.sin(bu * Math.PI * 1.6)) * (1 - bu) * 16;
            drawAsset(BERRIES[i % 3], bx, by - (1 - easeOut(bu)) * 74 - bounce, 30 + 4 * tier, Math.sin(i * 3 + age * 3) * .2, bu);
          }
          for (let i = 0; i < 9; i++) {
            const a = i / 9 * TAU + S.time * .5;
            drawAsset(IMG.pearl, fx.tx + Math.cos(a) * widths[fx.layers - 1] * tierScale * .52, topY + 12 + Math.sin(a) * 8, 9.5, 0, .95);
          }
          if (u > .86) {
            const gu = (u - .86) / .14; /* gleam sweep = soft glow sprite, no hard rect */
            softAt(SPR.gold, fx.tx, baseY - totalH * .55, 150, Math.sin(gu * Math.PI) * .5);
            ctx.save();
            ctx.globalAlpha = Math.sin(gu * Math.PI) * .5;
            ctx.translate(lerp(fx.tx - widths[0] * .4, fx.tx + widths[0] * .4, gu), baseY - totalH * .55);
            ctx.rotate(.5);
            ctx.drawImage(SPR.cream, -9, -totalH * .62, 18, totalH * 1.24);
            ctx.restore();
          }
        }
      } else if (age < fx.impact + .30) {
        /* intact drop: accelerating fall, deep squash — the stack stays
           WHOLE until ground contact */
        const du = age - fx.impact,
          fall = clamp(du / .30, 0, 1);
        const by = lerp(baseY, fx.ty + 4, easeIn(fall));
        const sq = fall >= 1 ? wobble((du - .30) * 1.25) : 0;
        const stretch = fall < 1 ? 1 + fall * .10 : 1 - sq * .22;
        const topY = drawStack(fx.tx, by, 1, 1 + sq * .17, stretch, fall < 1 ? .7 : 0, undefined);
        if (fx.tier === 6 && fx._layerPos) for (let k = 0; k < fx.layers; k++) {
          const lp = fx._layerPos[k];
          if (lp) drawAsset(IMG.eyesSprig, lp.x, lp.y, Math.min(56, lp.w * .36), 0, .95);
        }
        drawAsset(IMG.strawberry, fx.tx, topY - 12, 42, Math.sin(age * 5) * .1, 1);
        if (fall >= 1) {
          const swI = widths[0] * tierScale * (1.04 + clamp(du - .3, 0, .7) * 1.24); /* impact splash = baked splat */
          ctx.save();
          ctx.globalAlpha = .85;
          ctx.translate(fx.tx, fx.ty - 2);
          ctx.scale(1, .30);
          ctx.drawImage(SPLATS.glaze[0], -swI / 2, -swI / 2, swI, swI);
          ctx.restore();
        }
      } else {
        /* COLLAPSE (pack §§19–20): at ground contact the stack bursts
           apart with the shared collapse physics (fx._vcol) — every
           layer a falling body: outward burst scaled by height, spin,
           soft squash landing, sprite chunks + glaze splats, remains
           crumble-clear into the ground line */
        const plan = buildVCollapse(fx),
          ct = (age - (fx.impact + .30)) * V_RATE; /* v52.04: collapse clock sped up (see castV) */
        const clearU = clamp((ct - plan.clearAt) / .9, 0, 1);
        if (ct < .35) {
          const swC = widths[0] * tierScale * 2.28;
          ctx.save();
          ctx.globalAlpha = .85 * (1 - ct / .35);
          ctx.translate(fx.tx, fx.ty - 2);
          ctx.scale(1, .30);
          ctx.drawImage(SPLATS.glaze[1], -swC / 2, -swC / 2, swC, swC);
          ctx.restore();
        }
        let topSt = null;
        for (const b of plan.bodies) {
          /* painter's order: bottom layer first */
          const st = colBodyState(b, ct, fx.tx, plan.g);
          let sx = st.sx,
            sy = st.sy,
            rot = st.rot;
          if (st.pre) {
            /* not yet detached: stacked, trembling as the shock climbs */
            const tr = clamp((st.lt + .12) / .12, 0, 1);
            st.x += Math.sin(S.time * 46 + b.i * 3.1) * 1.3 * tr;
            rot = Math.sin(S.time * 40 + b.i * 2.3) * .012 * tr;
          } else if (st.air) {
            const fd = b.restBottom - b.y0;
            if (fd > 24) {
              const pr = clamp((st.yB - b.y0) / fd, 0, 1); /* ground shadow grows as it nears the floor */
              ctx.save();
              ctx.globalAlpha = .10 + .26 * pr;
              const sw = b.w * .8 * (.4 + .6 * pr);
              ctx.drawImage(SPR.shadow, st.x - sw / 2, fx.ty - 4, sw, 15);
              ctx.restore();
            }
          }
          if (clearU > 0) {
            sy *= 1 - clearU * .92;
            sx *= 1 + clearU * .18;
          } /* crumble-clear: flattens into the ground line */
          (fx._vcolDraw = fx._vcolDraw || [])[b.i] = {x: st.x, bottom: st.yB};
          drawLayerBase(b.img, st.x, st.yB, b.w, 1, 1, sx, Math.max(.03, sy), rot);
          if (b.i === plan.bodies.length - 1) topSt = {st, b, sy};
        }
        if (topSt) {
          const {st, b} = topSt; /* strawberry topper rides the top layer down, then tumbles off beside it */
          if (st.pre || st.air) drawAsset(IMG.strawberry, st.x, st.yB - b.h * st.sy - 12, 42, Math.sin(age * 5) * .1, 1);
          else drawAsset(IMG.strawberry, b.restX + b.w * .34, b.restBottom - b.h * b.squashY * .35, 42, .55, Math.max(.1, 1 - clearU * .9));
        }
      }
      return;
    }
    if (fx.kind === 'd') {
      const u = age / fx.dur,
        GROUND = fx.baseY;
      const bandA = smooth(clamp(age / .5, 0, 1)) * (u > .86 ? 1 - (u - .86) / .14 : 1);
      /* D VENUE ARC (pack §§25/29): backgrounds are the GENERATED venue
         bands (venue4-7) ONLY — the old palace/scenery fallbacks were
         removed deliberately; if a band fails to decode, the band area
         is a flat dark fill, never another asset. */
      // v38.11: the band is anchored to the cast point (fx.cx), not
      // centred on the viewport — the tower already stands on fx.cx.
      const bw = viewport.width * .94,
        bx = fx.cx - bw / 2,
        bh = 430,
        by = GROUND - bh * .7; /* ulti centring (xxRome, 2026-12-26): band keeps its 430 height, player/ground line at 70% from its top / 30% from its bottom (was GROUND − 388, ≈90/10) */
      ctx.save();
      ctx.globalAlpha = bandA * .95;
      ctx.beginPath();
      ctx.rect(bx, by, bw, bh);
      ctx.clip();
      const vimg = fx.tier === 4 ? IMG.venue4 : fx.tier === 5 ? IMG.venue5 : fx.tier === 6 ? IMG.venue6 : IMG.venue7;
      if (vimg && vimg.naturalWidth && vimg.complete !== false) {
        const iw = vimg.naturalWidth,
          ih = vimg.naturalHeight,
          sc = Math.max(bw / iw, bh / ih);
        ctx.drawImage(vimg, bx + (bw - iw * sc) / 2, by + (bh - ih * sc) / 2, iw * sc, ih * sc);
        ctx.fillStyle = fx.tier === 4 ? 'rgba(60,45,25,.10)' : fx.tier === 5 ? 'rgba(80,30,60,.12)' : fx.tier === 6 ? 'rgba(60,32,8,.20)' : 'rgba(43,16,32,.20)';
        ctx.fillRect(bx, by, bw, bh);
      } else {
        ctx.fillStyle = '#16111d';
        ctx.fillRect(bx, by, bw, bh);
      } /* venue band failed to decode: flat dark backdrop only */
      ctx.restore();
      /* towering stack: BOTTOM layer forms first, each upper layer only
         once its support exists, painter's order, concentric on fx.cx.
         At impact the tower COLLAPSES as physics bodies (fx._col). */
      const formU = clamp(age / (fx.impact * .72), 0, 1);
      const collapse = clamp((age - fx.impact) / .9, 0, 1); /* flood driver */
      const G = dTowerGeom(fx),
        widths = G.widths,
        tierScale = G.tierScale;
      const dTint = k => dTintFor(fx.tier, k);
      ctx.save();
      if (age < fx.impact) {
        /* formation */
        let y = GROUND + 6;
        for (let k = 0; k < fx.layers; k++) {
          const w = widths[k] * tierScale;
          const h = G.hs[k];
          const ap = clamp((formU - k * (.62 / Math.max(1, fx.layers))) / .24, 0, 1); /* sequential bottom->top */
          if (ap > 0) {
            const grow = easeOutBack(ap);
            const settle = wobble(Math.max(0, formU - k * (.62 / Math.max(1, fx.layers)) - .24) * 3);
            const sway = Math.sin(S.time * 1.7 + k * 1.1) * (1 - ap) * 2.2 * (k + 1) * ap; /* formation sway eases to exactly 0 — formed tower is perfectly concentric */
            (fx._stackX = fx._stackX || [])[k] = fx.cx + sway;
            fx._stackCx = fx.cx; /* test record */
            drawLayerBase(tintedImg(LAYER_IMGS[k], dTint(k)), fx.cx + sway, y, w, LAYER_CROP[k], ap, (1 + settle * .05), Math.max(.02, grow) * (1 - settle * .06), 0);
          }
          y -= k < fx.layers - 1 ? h * .86 : h;
        } /* rim step: upper layer's rounded underside rests on the lower layer's top */
        const topperAp = clamp((formU - .74) / .26, 0, 1); /* topper only after the top layer */
        if (topperAp > 0) {
          ctx.drawImage(SPR.shadow, fx.cx - G.topperW * .4, G.topperY0 - 7, G.topperW * .8, 16);
          fx._topperX = fx.cx + Math.sin(S.time * 1.7 + 4) * (1 - topperAp) * 3; /* topper sway eases to 0 as it settles */
          const growT = Math.max(.02, easeOutBack(topperAp));
          drawLayerBase(tintedImg(G.topperImg, dTint(fx.layers)), fx._topperX, G.topperY0, G.topperW, 1, topperAp, 1, growT, 0);
          if (topperAp > .55) {
            /* berry cluster on the topper */
            const ba = clamp((topperAp - .55) / .45, 0, 1),
              bxT = fx._topperX,
              byT = G.topperY0 - G.topperH * growT;
            drawAsset(IMG.strawberry, bxT, byT - 8, 30, Math.sin(S.time * 2.2) * .08, ba);
            drawAsset(IMG.blueberry, bxT - G.topperW * .20, byT - 2, 17, .4, ba);
            drawAsset(IMG.raspberry, bxT + G.topperW * .20, byT - 2, 18, -.3, ba);
            drawAsset(IMG.blueberry, bxT + G.topperW * .09, byT + 1, 13, .9, ba);
          }
        }
      } else {
        /* COLLAPSE PHYSICS: every layer + topper is a falling body from
           fx._col — gravity, outward spread, rotation, soft squash
           landing (no bounce: cake), rest spread around the base, then
           remains crumble flat into the ground (no fade, no sinking) */
        const plan = buildDCollapse(fx),
          ct = age - fx.impact;
        const clearU = clamp((age - plan.clearAt) / .9, 0, 1);
        for (const b of plan.bodies) {
          /* painter's order: bottom layer first, topper last */
          const st = colBodyState(b, ct, fx.cx, plan.g); /* shared body state (D + V collapse) */
          let x = st.x,
            yB = st.yB,
            sx = st.sx,
            sy = st.sy,
            rot = st.rot;
          if (st.pre) {
            /* still stacked, trembling as its support goes */
            const tr = clamp((st.lt + .12) / .12, 0, 1);
            x += Math.sin(S.time * 46 + b.i * 3.1) * 1.3 * tr;
            rot = Math.sin(S.time * 40 + b.i * 2.3) * .012 * tr;
          } else if (st.air) {
            /* ground shadow grows as it nears the floor */
            const fd = b.restBottom - b.y0;
            if (fd > 24) {
              const pr = (yB - b.y0) / fd;
              ctx.save();
              ctx.globalAlpha = .10 + .26 * pr;
              const sw = b.w * .8 * (.4 + .6 * pr);
              ctx.drawImage(SPR.shadow, x - sw / 2, GROUND - 4, sw, 15);
              ctx.restore();
            }
          } else if (clearU > 0) {
            sy *= 1 - clearU * .92;
            sx *= 1 + clearU * .18;
          } /* crumble-clear: flattens into the ground line, bottom never leaves restBottom */
          (fx._colDraw = fx._colDraw || [])[b.i] = {x, bottom: yB};
          drawLayerBase(tintedImg(b.img, dTint(b.k)), x, yB, b.w, 1, 1, sx, Math.max(.03, sy), rot);
          if (b.type === 'topper' && (st.pre || st.air)) {
            /* berry cluster rides the topper until its impact */
            const byT = yB - b.h * Math.max(.03, sy);
            drawAsset(IMG.strawberry, x, byT - 8, 30, rot * .6, 1);
            drawAsset(IMG.blueberry, x - b.w * .20, byT - 2, 17, .4, 1);
            drawAsset(IMG.raspberry, x + b.w * .20, byT - 2, 18, -.3, 1);
          }
        }
      }
      ctx.restore();
      if (collapse > 0) {
        /* glaze flood with rolling front + drips */
        const fw = easeOut(collapse) * 1280 * (.80 + .032 * fx.tier); /* Area Arc: flood footprint grows per tier */
        ctx.save();
        ctx.globalAlpha = (1 - collapse * .4) * .88;
        const gk = Math.round(fw / 32); /* flood gradient cached per width bucket */
        if (!FLOOD_GRAD || FLOOD_GRAD.k !== gk) {
          const gr = ctx.createLinearGradient(fx.cx - fw / 2, 0, fx.cx + fw / 2, 0);
          const FC = fx.tier === 4 ? ['255,243,223', '246,230,200'] : fx.tier === 5 ? ['249,198,221', '205,238,218'] : fx.tier === 6 ? ['107,58,34', '201,138,75'] : ['246,184,208', '229,139,176'];
          gr.addColorStop(0, 'rgba(' + FC[0] + ',0)');
          gr.addColorStop(.16, 'rgba(' + FC[0] + ',.95)');
          gr.addColorStop(.5, 'rgba(' + FC[0] + ',.98)');
          gr.addColorStop(.84, 'rgba(' + FC[1] + ',.95)');
          gr.addColorStop(1, 'rgba(' + FC[1] + ',0)');
          FLOOD_GRAD = {k: gk * 10 + fx.tier, g: gr};
        }
        ctx.fillStyle = FLOOD_GRAD.g;
        ctx.beginPath();
        ctx.ellipse(fx.cx, GROUND - 5, fw / 2, 19 + collapse * 17, 0, 0, TAU);
        ctx.fill();
        for (const side of [-1, 1]) {
          const fxr = fx.cx + side * fw / 2,
            fw2 = 46 + collapse * 26; /* rolling fronts = baked splats */
          ctx.save();
          ctx.translate(fxr, GROUND - 13 - collapse * 8);
          ctx.scale(1, .42);
          ctx.rotate(side * .35);
          ctx.drawImage(SPLATS[fx.tier === 6 ? 'tart' : 'cream'][side > 0 ? 0 : 1], -fw2 / 2, -fw2 / 2, fw2, fw2);
          ctx.restore();
        }
        ctx.restore();
        for (let i = 0; i < 9; i++) {
          const x = fx.cx - fw / 2 + fw * i / 8;
          softAt(i % 2 ? SPR.pink : SPR.cream, x, GROUND - 20 - collapse * 32 + Math.sin(S.time * 6 + i) * 4, 44, (1 - collapse) * .6);
        }
        for (let i = 0; i < 5; i++) {
          const bx = fx.cx + (i - 2) * fw * .17;
          drawAsset(BERRIES[i % 3], bx, GROUND - 16 - Math.abs(Math.sin(collapse * 7 + i * 1.8)) * (1 - collapse) * 34, 34, spinRot(i, collapse, 6), (1 - collapse * .5));
        }
      }
      return;
    }
  }
  function drawTrail(trail, alpha) {
    if (trail.length < 2) return;
    const n = trail.length;
    /* piped-cream underlay: textured cream-rope segments stamped along
       the recorded path (pack §24 — replaces the batched stroke bands) */
    for (let i = 1; i < n; i++) {
      const f = i / n,
        p0 = trail[i - 1],
        p1 = trail[i];
      drawAsset(IMG.creamSeg, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2 - 4, 15 + 30 * f * f, Math.atan2(p1.y - p0.y, p1.x - p0.x), alpha * (.30 + .62 * f));
    }
    ctx.globalAlpha = 1;
    /* piped chantilly dollops: fresh peaks at the head, melting toward tail */
    for (let i = 0; i < n; i++) {
      const f = n === 1 ? 1 : i / (n - 1),
        pt = trail[i];
      const melt = .45 + .55 * f; /* tail dollops slump flat */
      const w = (44 + 34 * f) * (0.92 + 0.08 * Math.sin(i * 2.7));
      const rot = Math.sin(i * 1.9) * .10,
        cs = Math.cos(rot),
        sn = Math.sin(rot);
      ctx.globalAlpha = alpha * (.30 + .70 * f);
      transform(cs, sn, -sn * melt, cs * melt, pt.x, pt.y + 3);
      ctx.drawImage(DOLLOPS[i % 2], -w / 2, -w * .78, w, w * .78);
    }
    transform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
  }
  const due = [],
    effects = [];
  function floor(x, y) {
    let value = 0;
    for (const a of g.map.platforms) if (x >= a.x - 5 && x <= a.x + a.w + 5 && a.y >= y - 2) value = Math.min(value, a.y);
    return value;
  }
  function sync() {
    if (S.level !== g.s.level) reset();
    const p = g.player,
      q = S.player;
    if (!q.grounded && p.grounded) q.squash = 1;
    q.x = p.x;
    q.y = p.y;
    q.face = p.dir;
    q.vy = p.vy;
    q.grounded = p.grounded;
    let n = 0;
    for (const m of g.enemies) {
      if (m.hp <= 0 || m.reserved) continue;
      let d = links.get(m);
      if (!d) {
        d = {
          mob: m,
          id: ++serial,
          boss: !!m.boss,
          squash: 0,
          markUntil: -9
        };
        links.set(m, d);
      }
      d.x = m.x;
      d.y = m.y;
      d.w = m.w;
      d.h = m.renderHeight || m.w;
      S.targets[n++] = d;
    }
    S.targets.length = n;
    for (const f of S.fx) {
      if (f.target && S.time - f.t0 < f.impact) {
        f.tx = f.target.x;
        f.ty = f.target.y;
      }
      if (f.projs) for (const a of f.projs) if (a.d && S.time - f.t0 < a.arrive) {
        a.tx = a.d.x;
        a.ty = a.d.y - a.d.h * .55;
      }
    }
  }
  function reset() {
    S.level = g.s.level;
    S.tier = tierOf(S.level);
    S.busyUntil = S.comboUntil = S.buffAUntil = S.buffSUntil = S.player.castT = -9;
    S.player.stretch = S.player.squash = S.player.tilt = S.comboStage = 0;
    S.player.x = g.player.x;
    S.player.y = g.player.y;
    S.slide = null;
    S.cooldowns = {};
    links = new WeakMap();
    active = null;
    S.events.length = S.fx.length = S.targets.length = effects.length = due.length = 0;
    for (const p of POOL) p.kind = '';
    for (const d of DECALS) d.mat = '';
    poolHead = partCount = decalHead = decalCount = 0;
    if (g.player.motion?.pengy) g.player.motion = null;
    if (g.s.id === 7) g.s.boosts.fill(0);
  }
  function cast(slot, input = {}) {
    const i = slots.indexOf(slot),
      p = g.player,
      s = g.s;
    if (i < 0 || s.id !== 7 || g.status !== 'play' || p.action || p.motion) return false;
    sync();
    if (!castGate(i) || i !== 7 && p.attack > 1e-7) return false;
    const stage = i === 0 && S.time <= S.comboUntil + 1e-8 ? S.comboStage : 0;
    const h = i === 7 ? null : spell(s, slot, stage);
    const cost = h?.mp ?? 8;
    if (s.mp < cost || (i === 7 ? s.motionCD : slot < 6 ? g.skillCD[slot] : 0) > 1e-7) return false;
    active = {
      i,
      step: stage,
      skill: h,
      targets: [],
      stats: {
        ...g.attackStats
      },
      scale: g.multiplier,
      cast: g.beginDamageCast(),
      dir: Number(!!input.right) - Number(!!input.left) || p.dir
    };
    if (!castSkill(i)) return false;
    const dur = h?.recovery ?? S.slide.dur;
    if (i === 7) {
      p.dir = S.slide.dir;
      p.vx = p.knock = 0;
      p.motion = {
        pengy: true,
        age: 0,
        duration: dur
      };
      s.motionCD = .8; // v52.03: standard mobility cooldown (was 1)
    } else {
      p.attack = s.attackCD = dur;
      if (slot < 6) g.skillCD[slot] = h.cooldown;
      if (i === 4 || i === 5) s.boosts[i - 4] = buffDur(s.level);
    }
    effects.push({
      i,
      step: stage,
      start: S.time,
      dur,
      life: i === 7 ? dur + .9 : S.fx.at(-1).dur,
      targets: active.targets,
      lines: h?.lines || 0
    });
    active = null;
    s.mp -= cost;
    g.started = true;
    g.showCast?.(slot,stage+1,i===0?stageCount(s.level):1); g.emit(i === 7 ? 'blink' : i === 0 ? 'attack' : 'skill', slot);
    g.emit('save');
    return true;
  }
  function slideStep(dt) {
    const p = g.player,
      m = p.motion,
      sl = S.slide;
    if (!sl) {
      p.motion = null;
      return 0;
    }
    m.age = Math.min(m.duration, m.age + dt);
    let dx = lerp(sl.x0, sl.end, slideProgress(m.age / m.duration)) - p.x;
    const blocked = x => obstructed(g.map, p.x, p.y - 10, x, 0) || obstructed(g.map, p.x, p.y - 32, x, 0) || obstructed(g.map, p.x, p.y - 60, x, 0);
    if (blocked(dx)) {
      let lo = 0,
        hi = 1;
      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) / 2;
        if (blocked(dx * mid)) hi = mid;else lo = mid;
      }
      dx *= lo;
      sl.stopped = true;
    }
    if (sl.stopped || m.age >= m.duration - 1e-8) {
      sl.stopped = true;
      p.motion = null;
    }
    return dx;
  }
  function update(dt) {
    sync();
    while (dt > 1e-10) {
      const h = Math.min(dt, 1 / 120);
      step(h);
      dt -= h;
      if (g.s.level !== S.level) {
        reset();
        break;
      }
    }
    while (effects.length && S.time - effects[0].start >= effects[0].life) effects.shift();
  }
  // Compose baked blits with the renderer's camera, zoom and device scale.
  function transform(a, b, c, d, x, y) {
    ctx.setTransform(base.a * a + base.c * b, base.b * a + base.d * b, base.a * c + base.c * d, base.b * c + base.d * d, base.a * x + base.c * y + base.e, base.b * x + base.d * y + base.f);
  }
  function start(c) {
    ctx = c;
    c.save();
    base = c.getTransform();
  }
  function paintBackground(c) {
    start(c);
    for (const f of S.fx) if (f.kind === 'd') drawFx(f); /* venue band is drawn inside the 'd' branch (pack §§25/29) */
    c.restore();
  }
  function paint(c, behind) {
    start(c);
    if (behind) {
      if (decalCount) drawDecals(true);
    } else if (partCount) drawParticles();
    c.restore();
  }
  function body(c, fallback) {
    start(c);
    drawMarks();
    for (const f of S.fx) if (f.kind !== 'd') drawFx(f);
    if (decalCount) drawDecals(false);
    if (S.slide) drawTrail(S.slide.trail, 1);
    drawPlayer(fallback);
    c.restore();
  }
  function frame(frameMs) {
    if (!(frameMs > 0)) return;
    QUALITY.ema = QUALITY.ema * .92 + Math.min(frameMs, 100) * .08;
    QUALITY.fps = 1000 / Math.max(1, QUALITY.ema);
    if (QUALITY.ema > 21 && QUALITY.scale > .35) QUALITY.scale = Math.max(.35, QUALITY.scale - .08);else if (QUALITY.ema < 13.5 && QUALITY.scale < 1) QUALITY.scale = Math.min(1, QUALITY.scale + .02);
  }
  const remaining = g.s.boosts.slice();
  reset();
  if (g.s.id === 7) {
    g.s.boosts.splice(0, 2, ...remaining);
    S.buffAStart = S.time;
    S.buffAUntil = S.time + remaining[0];
    S.buffSUntil = S.time + remaining[1];
  }
  return {
    cast,
    autoB,
    reset,
    update,
    slideStep,
    effects,
    paintBackground,
    paint,
    body,
    frame,
    setViewport(v) {
      viewport = v;
    },
    marked(m) {
      return links.get(m)?.markUntil > S.time;
    },
    remaining(m) {
      return Math.max(0, (links.get(m)?.markUntil ?? 0) - S.time);
    },
    get combo() {
      return S.comboStage;
    },
    get comboCount() {
      return stageCount(g.s.level);
    },
    get counts() {
      return {
        particles: partCount,
        decals: decalCount,
        fx: S.fx.length,
        events: S.events.length,
        quality: QUALITY.scale
      };
    },
    get fx() {
      return S.fx;
    }
  };
}
