import { COMBO_RESET_SECONDS } from '../progression/tiers.js';
import { nativeSpell } from '../progression/progression.js';
import { mobility } from '../progression/classes.js';
import { sweep, land } from './skill-motion.js';
const Image = globalThis.Image ?? class {};
import { clamp } from '../core/data.js';
import { hitY } from '../world/plane.js';
import { displaceMob } from './mob-movement.js';
import { comboSpec, splitPhases, slots, unlocks, count, getTier } from './revised-config.js';
import { tierOf, tsOf, Z_DUR, zChainAt, Z_LINES, Z_EXTRA_W, Z_PUSH, zCap, REAR, X_DUR, X_CHAIN, xLines, XRANGE_T, XHEAD_W, XCREST_H, XSIGMA, XDAMP, XSPRAY, X_CAP, X_PUSH, X_WINDUP, V_SEQ, V_DUR, V_LINES, VZONE_T, V_STRIKES0, vStage2Scales, V_PUSH, B_DUR, B_LAND, B_RANGE, B_CAP, B_PUSH, B_STUN, B_STUN_EMP, B_SWEEP_V, B_TABLE, bFreezePhase, BFORM, A_TABLE, S_TABLE, A_CAST, S_CAST, SFORM, CRACK_SEAL, C_TIP, C_POP, C_DUR_MAX, C_CD, C_PUSH, C_STUN, C_MELT, C_BUDGET, C_ICE_H, C_ICE_LEAD, C_ICE_FORM, C_ICE_REAR, D_DUR, D_BREACH, D_SLAM, D_WAVE_SPAN, D_SETTLE, D_PUSH, D_STUN, D_STUN_EMP, D_SLAM_R, D_TABLE, D_RAIN_FROM, D_RAIN_FALL } from './pengu-config.js';
import { createWater, poke as waterPoke, patchMaxY, SURF_DX, hash1 } from './pengu-physics.js';
// Original iteration 6 atlases and water materials shared between encounters.
const PI = Math.PI,
  TAU = 2 * PI,
  lerp = (a, b, t) => a + (b - a) * t,
  sat = t => clamp(t, 0, 1),
  ease = t => {
    t = sat(t);
    return t * t * (3 - 2 * t);
  },
  out = t => 1 - (1 - sat(t)) ** 3,
  rnd = (i, s = 1) => {
    let n = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
    return n - Math.floor(n);
  },
  rom = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const WATER_ART = {
  "wave": {
    "w": 512,
    "h": 400,
    "n": 12,
    "cols": 4,
    "src": new URL('../../assets/skills/pengu/materials/wave.webp', import.meta.url).href
  },
  "geyser": {
    "w": 384,
    "h": 320,
    "n": 8,
    "cols": 4,
    "src": new URL('../../assets/skills/pengu/materials/geyser.webp', import.meta.url).href
  },
  "flipper": {
    "w": 384,
    "h": 320,
    "n": 8,
    "cols": 4,
    "src": new URL('../../assets/skills/pengu/materials/flipper.webp', import.meta.url).href
  },
  "wake": {
    "w": 384,
    "h": 320,
    "n": 8,
    "cols": 4,
    "src": new URL('../../assets/skills/pengu/materials/wake.webp', import.meta.url).href
  },
  "crown": {
    "w": 384,
    "h": 320,
    "n": 8,
    "cols": 4,
    "src": new URL('../../assets/skills/pengu/materials/crown.webp', import.meta.url).href
  },
  "impact": {
    "w": 384,
    "h": 320,
    "n": 8,
    "cols": 4,
    "src": new URL('../../assets/skills/pengu/materials/impact.webp', import.meta.url).href
  }
};
Object.assign(WATER_ART, {
  "slap": {
    "w": 448,
    "h": 256,
    "n": 8,
    "cols": 4,
    "src": new URL('../../assets/skills/pengu/materials/slap.webp', import.meta.url).href
  },
  "sweep": {
    "w": 448,
    "h": 256,
    "n": 8,
    "cols": 4,
    "src": new URL('../../assets/skills/pengu/materials/sweep.webp', import.meta.url).href
  },
  "cone": {
    "w": 512,
    "h": 320,
    "n": 8,
    "cols": 4,
    "src": new URL('../../assets/skills/pengu/materials/cone.webp', import.meta.url).href
  }
});
for (const a of Object.values(WATER_ART)) {
  a.img = new Image();
  a.img.src = a.src;
  delete a.src;
}
const front = new Image();
front.src = new URL('../../assets/characters/portraits/pengu-front.webp', import.meta.url).href;
// v38.27 (Glacier Brawler pack): pack sprites under assets/skills/pengu/glacier/.
// The canonical player model (characters/bodies/p6.webp) is never referenced here.
const GLACIER = {};
for (const file of ['cone.webp', 'impact.webp', 'smearTex.webp', 'foam.webp', 'wakeTex.webp', 'waterCol.webp', 'dropTex.webp', 'mistTex.webp', 'glintTex.webp', 'shadowSoft.webp', 'snowTrailTex.webp', 'frostrim.webp', 'auroraBand.webp', 'snow.webp', 'flipper.webp', 'crown.webp', 'ringTex.webp', 'sheet.webp', 'sheet2.webp', 'sheetBand.webp', 'crackLine.webp', 'crackWeb.webp', 'geyser.webp', 'geyserSlush.webp', 'spikes.webp', 'pillarCarved.webp', 'spirePressure.webp', 'ridgeGlacier.webp', 'shardS.webp', 'shardM.webp', 'shardL.webp', 'frostField.webp', 'moteTex.webp', 'moteAur.webp', 'berg.webp', 'wallLashed.webp', 'wallCarved.webp', 'wallPressure.webp', 'wallRampart.webp', 'wallVein.webp', 'crackSeal.webp', 'crackA.webp', 'sheetFoamT.webp', 'foodNigiri.webp', 'foodMaki.webp', 'foodBoat.webp', 'foodFeast.webp', 'domeTex.webp', 'auroraSky.webp', 'crackTex.webp', 'chunk.webp', 'chunkCarved.webp', 'spear.webp', 'sheetLashed.webp', 'sheetSpirit.webp']) {
  const im = new Image();
  im.src = new URL('../../assets/skills/pengu/glacier/' + file, import.meta.url).href;
  GLACIER[file.replace('.webp', '')] = im;
}
const SPR = {cone: [560, 289], impact: [270, 235], smearTex: [256, 59], foam: [540, 109], wakeTex: [768, 192], waterCol: [256, 503], dropTex: [49, 160], mistTex: [84, 83], glintTex: [384, 20], shadowSoft: [256, 128], snowTrailTex: [256, 64], frostrim: [216, 294], auroraBand: [1024, 126], snow: [512, 472], flipper: [270, 263], crown: [459, 202], ringTex: [576, 236], sheet: [560, 133], sheet2: [560, 133], sheetBand: [560, 72], crackLine: [744, 135], crackWeb: [156, 294], geyser: [186, 348], geyserSlush: [200, 375], spikes: [351, 349], pillarCarved: [200, 515], spirePressure: [165, 470], ridgeGlacier: [344, 138], shardS: [44, 40], shardM: [68, 72], shardL: [98, 108], frostField: [440, 164], moteTex: [93, 96], moteAur: [89, 96], berg: [420, 258], wallLashed: [560, 234], wallCarved: [560, 246], wallPressure: [560, 385], wallRampart: [560, 350], wallVein: [480, 300], crackSeal: [192, 185], crackA: [432, 207], sheetFoamT: [315, 68], foodNigiri: [828, 421], foodMaki: [900, 309], foodBoat: [960, 358], foodFeast: [960, 354], domeTex: [1024, 128], auroraSky: [1344, 417], crackTex: [384, 384], chunk: [270, 64], chunkCarved: [256, 198], spear: [47, 280], sheetLashed: [560, 147], sheetSpirit: [560, 144]};
const blendCanvas = new Map();
export function penguController(g) {
  const s = g.s,
    player = g.player,
    G = 0,
    WORLD = g.zone.length,
    plats = () => g.map.platforms;
  let level = s.level,
    t = g.time,
    cam = 0,
    W = 1348,
    H = 758,
    top = -621,
    ctx,
    action = null;
  let combo = Array.from({
      length: 3
    }, () => ({
      stage: 0,
      expires: -1
    })),
    momentum = 0,
    lastMom = -Infinity,
    spirit = 0,
    fx = [],
    particles = [],
    seed = 0,
    serial = 0;
  const cue = str => g.cue(str);
  const water = createWater({wakeTex: GLACIER.wakeTex, dropTex: GLACIER.dropTex, mistTex: GLACIER.mistTex});
  let wetFeedAt = -1;
  const eligible = m => m.hp > 0 && !m.reserved;
  function native(i) {
    return i === 7 ? mobility(s) : nativeSpell(s, slots[i]);
  }
  const SURF_MAX = 5,
    SURF_WAKE = .55;
  // v38.30: Pengu Slide speed follows the pack budget ladder — budget x
  // (460/252) game units/s (548-639 by tier, ~2x walk), not the generic
  // mobility distance.
  const surfSpeed = q => C_BUDGET[tierOf(level)] * (460 / 252);
  function endSurf(f, reason) {
    if (!f || f.i !== 7 || f.ended != null) return;
    f.ended = t;
    f.dur = Math.max(.001, t - f.start);
    f.life = f.dur + SURF_WAKE;
    f.dest = player.x;
    f.endY = player.y;
    f.endDir = player.dir;
    // v38.30: slide end — the wake takes its final pokes and drains through
    // the springs, and the ice patch converts to ONE world-anchored remnant
    // that sink-melts over C_MELT. The 1s cooldown starts at slide end.
    if (f.wakePatch) {
      const p = f.wakePatch;
      p.drives = null;
      for (const u of [.25, .5, .75]) waterPoke(p, lerp(p.x0, p.x1, u), 10, 46);
      for (let j = 0; j < 10; j++) water.spawnDrop(player.x + (rnd(j, f.seed) - .5) * 120, player.y - 10, player.y, (rnd(j, 3) - .5) * 160, -60 - rnd(j, 5) * 110, 1.5 + rnd(j, 7) * 1.5);
      if (cWakePatch === p) cWakePatch = null;
    }
    const lead = C_ICE_LEAD * out(f.formP || 0), ra = player.x - f.dir * C_ICE_REAR, rb = player.x + f.dir * (150 + lead);
    cRemnant = {x0: Math.min(ra, rb), x1: Math.max(ra, rb), y: player.y, dir: f.dir, at: t};
    action = null;
    s.motionCD = f.cooldown;
    g.emit('save');
  }
  function activeBuff(j) {
    return s.boosts[j] > 0;
  }
  // v38.30: A/S/C visual + reactive state. Spirit ticks only on the first
  // landed hit of a Z/X/V builder cast (pack rule) — B and C gain Momentum
  // through gain(n, false) and never tick the counter.
  let aBuffStart = -Infinity, aExpireAt = -Infinity, aCrust = 0, aChips = [], spiritMotes = [], aMotes = [], shedFx = [], guardFx = [], prevBoosts = [0, 0];
  let sExpireAt = -Infinity, sCracks = [], sChips = [], sVeinFlashAt = -Infinity, sShudderAt = -Infinity;
  let cRemnant = null, cWakePatch = null;
  const flipperAnchors = () => [{x: player.x - player.dir * 58 * tsOf(level), y: player.y - 52}, {x: player.x + player.dir * 58 * tsOf(level), y: player.y - 52}];
  function gain(n, spiritTick = true) {
    momentum = Math.min(5, momentum + n);
    lastMom = t;
    if (spiritTick && activeBuff(0) && ++spirit === 3) {
      momentum = Math.min(5, momentum + 1);
      spirit = 0;
      const a = flipperAnchors()[1];
      spiritMotes.push({x0: a.x, y0: a.y, x1: player.x, y1: player.y - 150, at: t});
    }
  }
  function hitTargets(i, q) {
    let a = g.enemies.filter(eligible).filter(m => Math.hypot(m.x - player.x, hitY(g, m) - player.y) <= q.range && (i > 2 || (m.x - player.x) * player.dir >= -g.hero.width/2));
    a.sort((a, b) => (i === 2 ? Number(!!b.boss) - Number(!!a.boss) : 0) || Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y) || a.id - b.id);
    return a.slice(0, q.targets);
  }
  function schedule(at, fn) {
    g.events.push({
      kind: 'pengu',
      at,
      fn: () => {
        t = g.time;
        fn();
      }
    });
  }
  function push(m, amount, dir) {
    if (m.hp > 0 && !m.boss) displaceMob(m, m.x + amount * dir);
  }
  function stun(m, d, bossRatio = .5) {
    if (m.hp <= 0 || m.tidalResist > t) return;
    m.stun = Math.max(m.stun || 0, d * (m.boss ? bossRatio : 1));
    m.tidalResist = t + m.stun + (m.boss ? 2.4 : 1);
  }
  function impact(m, f, power, line) {
    const live = eligible(m) && g.enemies.includes(m);
    if (!live && (m.hp > 0 || !f.cast.landed.has(m))) return;
    g.strike(m, power, 0, f.scale, false, f.stats, f.cast);
    if (!live) return;
    if (f.i === 0) {
      f.contacts.push({
        x: m.x,
        y: m.y - m.w * .45,
        floor: m.y,
        at: t,
        line
      });
      if (!f.soundLines.has(line)) {
        f.soundLines.add(line);
        g.shake = Math.max(g.shake, [.75, 1.45, 2.7, 3.8][f.stage]);
        f.contactAt = t;
      }
    }
    burst(m.x, m.y - m.w * .45, f.dir, Math.min(1.6, .7 + f.tier * .12 + (f.emp ? .3 : 0)), f.id * 97 + line * 17 + m.id, f.i === 0 ? [15, 22, 30, 38][f.stage] : 28, f);
    if (!f.landed) {
      f.landed = true;
      if (!f.emp && f.i !== 6) gain(f.i === 3 ? 2 : 1, f.i === 0 || f.i === 1 || f.i === 2);
    }
    if (f.i === 7) {
      push(m, 115, f.dir);
      stun(m, .35, .38);
    }
  }
  // ---- v38.27: Glacier Z (Slap RollRoll) — preview port, spec tables ----
  const ivHit = (m, x0, x1) => m.x + m.w / 2 >= Math.min(x0, x1) && m.x - m.w / 2 <= Math.max(x0, x1);
  function zTargets(f, x0, x1, hitSet) {
    return g.enemies.filter(eligible).filter(m => !hitSet.has(m) && Math.abs(hitY(g, m) - f.gy) <= 60 && ivHit(m, x0, x1))
      .sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x) || a.id - b.id).slice(0, zCap(level));
  }
  function strikeZ(m, f, share, line) {
    g.strike(m, f.total * share, 0, f.scale, false, f.stats, f.cast);
    f.contactAt = t;
    burst(m.x, m.y - m.w * .45, f.dir, .8 + f.tierN * .07, f.id * 131 + line * 17 + m.id, 16, f);
    if (!f.momDone) { f.momDone = true; gain(1); }
  }
  function castZ(f, spec) {
    const tier = tierOf(level), ts = tsOf(level), k = spec.baseInterval > 0 ? spec.recovery / spec.baseInterval : 1;
    Object.assign(f, {kind: 'z', tierN: tier, ts, k, dur: Z_DUR[f.stage] * k, gy: player.y, total: spec.power, momDone: false, ended: false, diss: false, hit2: new Set(), lineSets: [new Set(), new Set(), new Set()]});
    f.life = f.dur + .5;
    s.attackCD = player.attack = f.dur;
    combo[0].expires = t + f.dur + COMBO_RESET_SECONDS; // Rev 3: the 1,200ms window runs from the actual cast end, not the headline recovery
    action = f;
    water.windSet();
    const d = f.dir, px = f.x, gy = f.gy;
    const shares = f.stage === 0 ? (tier >= 7 ? [1 / 1.5, .5 / 1.5] : [1]) : f.stage === 1 ? (tier >= 4 ? [1 / 1.6, .6 / 1.6] : [1]) : f.stage === 3 ? (tier >= 6 ? [1 / 2.8, 1 / 2.8, .8 / 2.8] : [.5, .5]) : [1];
    f.shares = shares;
    if (f.stage === 1) {
      const a = px + d * 30, b = px + d * (104 + 235 * ts + 70);
      f.patch = water.newPatch(Math.min(a, b), Math.max(a, b), gy, 2.4);
      water.addWet(Math.min(a, b), Math.max(a, b), gy);
    } else if (f.stage === 2) {
      const a = Math.min(px, px + d * 380) - 200, b = Math.max(px, px + d * 380) + 40;
      f.patch = water.newPatch(a, b, gy, 2.4);
      water.addWet(a, b, gy);
    } else if (f.stage === 3) {
      const cx = px + d * 228;
      f.cx = cx; f.cx2 = cx + d * 62;
      f.patch = water.newPatch(cx - 190 * ts, cx + 250 * ts, gy, 2.4);
      water.addWet(cx - 190 * ts, cx + 250 * ts, gy);
      // v50.37 (xxRome Rules 1-3): the first pulse to reach a mob pays
      // ALL the stage's shares in one hit event; later pulses pass it
      // by (previously each pulse paid only its own share, so a mob's
      // total depended on how many pulse intervals covered it).
      f.zPaid = new Set();
      const pulse = (centre, r, line) => {
        for (const m of zTargets(f, player.x - d * REAR, centre + d * r, f.lineSets[line])) { f.lineSets[line].add(m); if (f.zPaid.has(m)) continue; f.zPaid.add(m); shares.forEach((sh, q) => strikeZ(m, f, sh, q)); push(m, Z_PUSH[3], d); }
      };
      schedule(t + .33 * k, () => { waterPoke(f.patch, f.cx, 30, 62); pulse(f.cx, 118 * ts, 0); });
      schedule(t + .66 * k, () => { waterPoke(f.patch, f.cx2, 48, 74); if (tier >= 4) waterPoke(f.patch, f.cx2, 26, 70); pulse(f.cx2, 140 * ts, 1); });
      if (tier >= 6) schedule(t + .80 * k, () => { waterPoke(f.patch, f.cx2, 55, 80); pulse(f.cx2, 150 * ts, 2); });
    } else if (f.stage === 0) {
      // Stage-1 lines are a fixed volley: targets are captured at cast so
      // the water shock still pays its line on a target the first line
      // killed (repo overkill rule).
      const lineTargets = zTargets(f, px - d * REAR, px + d * (96 + 168 * ts), f.hit);
      for (const m of lineTargets) f.hit.add(m);
      schedule(t + .25 * k, () => {
        for (const m of lineTargets) { strikeZ(m, f, shares[0], 0); push(m, Z_PUSH[0], d); }
        for (let j = 0; j < 16; j++) water.spawnDrop(px + d * (60 + rnd(j, f.seed) * 140), gy - 30 - rnd(j, 7) * 60, gy, d * (60 + rnd(j, 3) * 160), -40 - rnd(j, 5) * 120, 1.6 + rnd(j, 9) * 1.8);
      });
      if (tier >= 7) {
        const sx = px + d * (96 + 84 * ts);
        const shockTargets = zTargets(f, sx - 70 * ts, sx + 70 * ts, f.lineSets[1]);
        for (const m of shockTargets) f.lineSets[1].add(m);
        schedule(t + .43 * k, () => {
          const p = water.newPatch(sx - 80 * ts, sx + 80 * ts, gy, 1.5);
          waterPoke(p, sx, 44, 52);
          // v50.37 (xxRome Rule 2): the shock share lands on EVERY
          // volley target, not only the ones inside the shock interval
          // (a point-blank/near mob previously missed share 2 of 2).
          for (const m of [...new Set([...lineTargets, ...shockTargets])]) strikeZ(m, f, shares[1], 1);
          for (let j = 0; j < 16; j++) water.spawnDrop(sx + (rnd(j, 11) - .5) * 90, gy - 20, gy, (rnd(j, 13) - .5) * 120, -160 - rnd(j, 17) * 160, 1.8 + rnd(j, 19) * 1.6);
        });
      }
    }
    return true;
  }
  function zTick() {
    for (const f of fx) {
      if (f.kind !== 'z' || f.ended) continue;
      const age = t - f.start, k = f.k, d = f.dir, ts = f.ts;
      if (f.stage === 1) {
        const edge = out(sat((age - .2 * k) / (.3 * k))) * 235 * ts;
        if (edge > 4 && age < .56 * k && f.patch) waterPoke(f.patch, player.x + d * (104 + edge), 12 + 20 * Math.sin(PI * sat((age - .2 * k) / (.3 * k))), 44);
        // v50.37 (xxRome Rule 2): edge 1 pays BOTH shares at first
        // contact — edge 2's interval is a subset of edge 1's, so a mob
        // in the outer band previously never received share 2. Edge 2
        // still pays share 2 first to mobs it reaches earlier.
        for (const m of zTargets(f, player.x - d * REAR, player.x + d * (104 + edge), f.hit)) { f.hit.add(m); strikeZ(m, f, f.shares[0], 0); if (f.tierN >= 4 && !f.hit2.has(m)) { f.hit2.add(m); strikeZ(m, f, f.shares[1], 1); } push(m, Z_PUSH[1], d); }
        if (f.tierN >= 4) {
          const e2 = out(sat((age - .33 * k) / (.3 * k))) * 235 * ts * .7;
          if (e2 > 0) for (const m of zTargets(f, player.x - d * REAR, player.x + d * (104 + e2), f.hit2)) { f.hit2.add(m); strikeZ(m, f, f.shares[1], 1); push(m, Z_PUSH[1], d); }
        }
        if (age > .2 * k && age < .56 * k && Math.random() < .85) { // combo-2 jet: continuous particle splash at the travelling head (the 'sweep' sprite form is retired)
          const hx = player.x + d * (104 + edge), hy = f.gy - 82 * ts;
          water.spawnDrop(hx, hy, f.gy, d * (170 + Math.random() * 200), -60 - Math.random() * 120, 2 + Math.random() * 2);
          water.spawnDrop(hx, f.gy - 6, f.gy, d * (40 + Math.random() * 90), -140 - Math.random() * 130, 2.4 + Math.random() * 2);
          if (Math.random() < .5) water.spawnDrop(hx, hy + 10, f.gy, d * (90 + Math.random() * 120), -20 - Math.random() * 60, 4 + Math.random() * 2);
        }
        if (!f.diss && age >= .56 * k) {
          f.diss = true;
          const n = f.tierN >= 5 ? 16 : f.tierN >= 3 ? 13 : 11;
          for (let j = 0; j < n; j++) water.spawnDrop(player.x + d * (104 + rnd(j, f.seed) * 200 * ts), f.gy - 40 - rnd(j, 3) * 50, f.gy, d * (40 + rnd(j, 5) * 120), -30 - rnd(j, 7) * 90, 1.5 + rnd(j, 9) * 1.7);
        }
      } else if (f.stage === 2) {
        const p = sat((age - .11 * k) / (.7 * k));
        if (p > 0 && p < 1) {
          const th = 2 * PI * ease(p < .5 ? 2 * p * p : 1 - ((-2 * p + 2) ** 2) / 2), ext = (Math.abs(300 * Math.cos(th)) + Math.abs(131.25 * Math.sin(th))) / 2;
          f.ext = ext;
          if (f.patch) waterPoke(f.patch, player.x - d * ext * .55, 14, 36);
          for (const m of zTargets(f, player.x - d * (ext + 10), player.x + d * (ext + 4), f.hit)) { f.hit.add(m); strikeZ(m, f, 1, 0); push(m, Z_PUSH[2], d); }
          if (Math.random() < .5) water.spawnDrop(player.x - d * ext * .6, f.gy - 24, f.gy, -d * (30 + Math.random() * 70), -50 - Math.random() * 70, 1.4 + Math.random() * 1.4);
        }
        if (!f.landedFx && age >= .81 * k) {
          f.landedFx = true;
          if (f.tierN >= 5 && f.patch) waterPoke(f.patch, player.x + d * 40, 34, 66);
        }
      } else if (f.stage === 3 && f.patch) {
        const H = 200 * ts; let zwX, zwH, zwS;
        if (age < .33 * k) { const u = age / (.33 * k); zwH = H * out(u); zwX = f.cx - d * 10 * ts; zwS = 47 * ts; }
        else if (age < .56 * k) { zwH = H; zwX = f.cx + d * 38 * ts * ((age - .33 * k) / (.23 * k)); zwS = 47 * ts; }
        else if (age < .80 * k) { const u = sat((age - .56 * k) / (.24 * k)), ck = u * u * u * (u * (u * 6 - 15) + 10); zwH = H * (1 - .55 * ck); zwX = f.cx + d * (38 + 24 * ck) * ts; zwS = 47 * ts * (1 + .30 * ck); }
        else if (age < .89 * k) { zwH = H * .45 * (1 - (age - .80 * k) / (.09 * k)); zwX = f.cx2; zwS = 47 * ts * 1.3; }
        if (zwH > 1) f.patch.drives = [{x: zwX, h: zwH, sigma: zwS, f: d, asym: [.70, 1.38], rough: zwH * 1.2}];
        else if (age >= .89 * k) f.patch.drives = null;
        if (age > .1 * k && age < .85 * k && Math.random() < .6) water.spawnDrop(zwX + d * zwS * .85, f.gy - Math.max(24, zwH) * .92, f.gy, d * (50 + Math.random() * 110), -40 - Math.random() * 80, 1.5 + Math.random() * 1.6);
      }
    }
  }
  // ---- v38.28: Glacier X (Splash Splash) — 4-stage wave combo, spring-chain surface ----
  // v50.31 (xxRome, via skill-names chat): MT1 balance pass — X hitbox
  // extension. BEFORE (measured): vertical window |m.y - gy| <= 60;
  // rear coverage reached the kit rear line (centre - 135) only through
  // the first-line bleed gate (lines with lineDist < head width), i.e.
  // only in the opening moment of each cast. AFTER: vertical window is
  // 150 up / 90 down (down +30 as directed; up +90, inside the crest
  // visual envelope — XCREST_H x ts is 112..580 tall), and the rear
  // strip [ox - dir*REAR, origin] is part of the box on EVERY line for
  // the whole cast. The surf patch span extends to the rear line too,
  // so the water visual covers the full box. (The flat 150 up value is
  // superseded in v50.33 — see the note at X_HIT_DOWN below.)
  // v50.33 (xxRome, via Skills Edit chat): "the reach should roughly
  // match the tier's effects" — the flat v50.31 up value (150) is
  // replaced by a per-cast reach equal to the stage's PEAK crest
  // height at the cast tier, XCREST_H[stage] x ts (the crest lifecycle
  // factor peaks at 1.0 and pop peaks at 1.0, so this is the tallest
  // the drawn wave gets): the hit window grows exactly as the visible
  // water grows and never extends beyond it. The per-cast value lands
  // on f.hitUp in castX. Down stays 90.
  const X_HIT_DOWN = 90;
  let lastSurf = null;
  const XPOSE = [ // [windup, wuSx, wuSy, wuRot, pushSx, pushSy, pushRot, peak, release] (seconds at k=1)
    [.15, .96, 1.03, -.06, 1.06, .95, .09, .24, .40],
    [.17, .95, 1.04, -.08, 1.08, .94, .11, .26, .44],
    [.20, .93, 1.06, -.10, 1.11, .92, .14, .30, .52],
    [.23, .90, 1.10, -.13, 1.15, .89, .19, .34, .64]];
  const waveStageHs = fr => { // crest lifecycle RISE/PEAK/CRASH/SUBSIDE, crossfade in each stage's last 30%
    const E = [.30, .62, .88], H = [.86, 1, .94, .60];
    let i = 0; while (i < 3 && fr > E[i]) i++;
    const x0 = i === 0 ? 0 : E[i - 1], x1 = i === 3 ? 1 : E[i], u = sat((fr - x0) / Math.max(1e-6, x1 - x0));
    return u > .7 && i < 3 ? lerp(H[i], H[i + 1], (u - .7) / .3) : H[i];
  };
  function strikeX(m, f, line) {
    g.strike(m, f.total / f.lines, 0, f.scale, false, f.stats, f.cast);
    f.contactAt = t;
    burst(m.x, m.y - m.w * .45, f.dir, .8 + f.tierN * .07, f.id * 137 + line * 17 + m.id, 16, f);
    if (!f.momDone) { f.momDone = true; gain(1); }
  }
  function castX(f, spec) {
    const tier = tierOf(level), ts = tsOf(level), k = spec.baseInterval > 0 ? spec.recovery / spec.baseInterval : 1;
    const stage = f.stage, lines = xLines(stage, tier), range = XRANGE_T[tier], hw = XHEAD_W[stage] * ts;
    Object.assign(f, {kind: 'x', tierN: tier, ts, k, dur: X_DUR[stage] * k, gy: player.y, ox: player.x, origin: player.x + f.dir * 110, total: spec.power, lines, fired: 0, targetsHit: new Set(), momDone: false, spent: false, spendAt: 0, ended: false, waveDist: 0, hitUp: XCREST_H[stage] * ts}); // v50.33: hitUp = peak crest height for this stage/tier
    f.life = f.dur + .5;
    s.attackCD = player.attack = f.dur;
    combo[1].expires = t + f.dur + COMBO_RESET_SECONDS; // 1,200ms window from the actual cast end
    const x0 = Math.min(f.origin, f.origin + f.dir * (range + hw + 30), f.ox - f.dir * REAR), x1 = Math.max(f.origin, f.origin + f.dir * (range + hw + 30), f.ox - f.dir * REAR); // v50.31: span includes the rear strip (see the X hitbox notes above)
    let surf = null;
    if (lastSurf && water.patches.includes(lastSurf.patch) && lastSurf.gy === f.gy && lastSurf.dir === f.dir && lastSurf.tier === tier && Math.abs(lastSurf.ox - f.ox) <= 1 && lastSurf.patch.x0 <= x0 + 1 && lastSurf.patch.x1 >= x1 - 1) surf = lastSurf.patch; // xSurfAdopt: chained cast reuses the live surface
    if (!surf) { surf = water.newPatch(x0, x1, f.gy, f.dur + 2.6, SURF_DX); surf.surf = true; }
    surf.damp = XDAMP[stage];
    surf.max = Math.max(surf.max, (water.time - surf.birth) + f.dur + 2.6);
    if (tier >= 7) surf.stops = [[0, 'rgba(198,240,255,0.95)'], [.55, 'rgba(112,192,240,0.88)'], [1, 'rgba(38,102,168,0.92)']];
    f.surf = surf;
    lastSurf = {patch: surf, ox: f.ox, dir: f.dir, gy: f.gy, tier};
    // pose carry: a chain-started cast blends its first 130ms from the previous stage's end pose
    const prev = fx[fx.length - 2];
    if (prev && prev.kind === 'x' && prev.poseNow && t - prev.start - prev.dur < .1) f.carryPose = prev.poseNow;
    action = f;
    water.windSet();
    return true;
  }
  function xTick() {
    for (const f of fx) {
      if (f.kind !== 'x' || f.ended) continue;
      const age = t - f.start, k = f.k, d = f.dir, ts = f.ts, stage = f.stage;
      const range = XRANGE_T[f.tierN], hw = XHEAD_W[stage] * ts;
      const p = sat((age - X_WINDUP * k) / ((X_DUR[stage] - .3) * k));
      const dist = (1 - (1 - p) ** 1.5) * range; // xPace: rendered front == hit front
      f.waveDist = dist;
      const front = f.origin + d * dist;
      while (f.fired < f.lines && dist >= range * (f.fired + .5) / f.lines) {
        const line = f.fired++;
        // Lines test at their logical fire point (the travel threshold),
        // not the frame-overshot front — the bleed gate (threshold < head
        // width) must not depend on the step rate.
        const lineDist = range * (line + .5) / f.lines, lineFront = f.origin + d * lineDist;
        // v50.32 (xxRome report via skill-names chat: "pengu's MT1 seem to
        // do lesser lines when the mob is nearer?"): measured on v50.31, a
        // lone mob landed as few as 5/12 (tier V stage 1, far) and 17/24
        // (tier VII stage 4, point-blank). Root cause: each line tested
        // only the window [lineFront, lineFront + hw] at its fire point, so
        // a mob collected a line only while that sliding window overlapped
        // it — and the +85 push exceeds the x4-era front spacing (39-78px),
        // shoving near mobs ahead of the following windows in a sawtooth.
        // Fix: a line tests the SWEPT interval [origin, lineFront + hw] —
        // everything the wave has covered up to this line's pulse — so once
        // the wave reaches a mob, every later line lands on it; and the
        // push is clamped at this line's leading edge (push is flavour, the
        // mob rides the crest instead of outrunning it). Lines whose pulses
        // fired before the wave reached a far mob still cannot land — those
        // would put damage numbers ahead of the visible front.
        // v52.05 (xxRome ruling, option B, via Skills Edit chat): FULL
        // damage on first contact — the first line whose swept interval
        // (or the rear strip) touches a mob pays the cast's FULL line
        // count at once, even lines whose crests have not visibly
        // arrived. Per-stage/per-cast totals are now position-
        // independent (this closes the last v50.37 delivery exemption);
        // the wave visual and the per-line push are unchanged — later
        // lines still push a paid mob, they just never strike it again.
        const targets = g.enemies.filter(eligible).filter(m => f.gy - hitY(g, m) <= f.hitUp && hitY(g, m) - f.gy <= X_HIT_DOWN && (ivHit(m, f.origin, lineFront + d * hw) || ivHit(m, f.ox - d * REAR, f.origin)))
          .sort((a, b) => Math.abs(a.x - front) - Math.abs(b.x - front) || a.id - b.id);
        for (const m of targets) {
          if (!f.targetsHit.has(m) && f.targetsHit.size >= X_CAP) continue;
          const firstContact = !f.targetsHit.has(m);
          f.targetsHit.add(m);
          if (firstContact) for (let q = 0; q < f.lines; q++) strikeX(m, f, q);
          const edge = lineFront + d * hw, room = d > 0 ? edge - (m.x + m.w / 2) : (m.x - m.w / 2) - edge;
          push(m, Math.min(X_PUSH, Math.max(0, room)), d);
        }
        if (f.fired === f.lines && !f.spent) { // doBreak: the wave is spent, bursting at the front
          f.spent = true; f.spendAt = t; f.breakFx = {x: front, at: t};
          const n = stage === 3 ? 20 : 12;
          for (let j = 0; j < n; j++) water.spawnDrop(front + d * rnd(j, f.seed) * hw * .5, f.gy - 20 - rnd(j, 3) * 60, f.gy, d * (30 + rnd(j, 5) * 130), -60 - rnd(j, 7) * 130, 1.6 + rnd(j, 9) * 1.9);
        }
      }
      if (f.surf && !water.patches.includes(f.surf)) { // settled out from under the cast — rebuild at rest
        const x0 = Math.min(f.origin, f.origin + d * (range + hw + 30), f.ox - d * REAR), x1 = Math.max(f.origin, f.origin + d * (range + hw + 30), f.ox - d * REAR); // v50.31: span includes the rear strip
        f.surf = water.newPatch(x0, x1, f.gy, f.dur + 2.6, SURF_DX); f.surf.surf = true; f.surf.damp = XDAMP[stage];
      }
      if (f.surf) {
        const fr = range > 0 ? dist / range : 0;
        const pop = .55 + .45 * out(sat((age - X_WINDUP * k) / (.14 * k)));
        let hh = XCREST_H[stage] * ts * waveStageHs(fr) * pop, sg = XSIGMA[stage] * ts;
        if (f.spent) { const sk = sat((t - f.spendAt) / .13); hh *= 1 - .52 * sk; sg *= 1 + .28 * sk; }
        f.surf.drives = [{x: front, h: hh, sigma: sg, f: d, asym: [.80, 1.28], rough: hh * 1.35}];
        f.crestH = hh;
        if (!f.spent && age > X_WINDUP * k && Math.random() < XSPRAY[stage]) water.spawnDrop(front + d * hw * .3, f.gy - hh * .85, f.gy, d * (40 + Math.random() * 90), -30 - Math.random() * 70, 1.4 + Math.random() * 1.6);
        if (age >= f.dur) f.surf.drives = null;
      }
    }
  }
  // ---- v38.29: Glacier V (Plop Plop) — lock-on ST chain ----
  let vmark = null; // {target, pulse, gy} — the foam water mark on the locked target
  function disperseVMark() {
    if (!vmark) return;
    for (let j = 0; j < 6; j++) water.spawnDrop(vmark.target.x + (rnd(j, 31) - .5) * vmark.target.w, vmark.gy - 14, vmark.gy, (rnd(j, 37) - .5) * 320, -120 - rnd(j, 41) * 160, 1.5 + rnd(j, 43) * 1.4, .34);
    vmark = null;
  }
  function vZoneScan(tier) {
    const range = VZONE_T[tier], d = player.dir, px = player.x;
    const lo = d > 0 ? px - REAR : px - range, hi = d > 0 ? px + range : px + REAR;
    return g.enemies.filter(eligible).filter(m => Math.abs(hitY(g, m) - player.y) <= 216 && ivHit(m, lo, hi))
      .sort((a, b) => Number(!!b.boss) - Number(!!a.boss) || Math.abs(a.x - px) - Math.abs(b.x - px) || a.id - b.id)[0] ?? null;
  }
  function vLockValid(m, tier) {
    if (!m || !g.enemies.includes(m) || !eligible(m)) return false;
    const d = player.dir;
    const behind = d > 0 ? m.x + m.w / 2 < player.x - REAR : m.x - m.w / 2 > player.x + REAR;
    return !behind && Math.abs(m.x - player.x) <= VZONE_T[tier] + 100;
  }
  function castV(f, spec) {
    const tier = tierOf(level), ts = tsOf(level), k = spec.baseInterval > 0 ? spec.recovery / spec.baseInterval : 1;
    const seq = V_SEQ(tier);
    // NB: the generic combo advance wraps the final stage to 0 and nulls
    // combo[2].target before castV runs — the locked target survives on
    // f.group, which the preamble filled with the locked target.
    let pvStage = seq[f.stage], target = combo[2].target ?? f.group[0] ?? null;
    if (f.stage === 0 || !vLockValid(target, tier)) {
      target = vZoneScan(tier);
      if (target && f.stage !== 0) { // lock lost at a stage boundary: the chain resets and this press is a stage-0 cast
        pvStage = 0;
        combo[2].stage = 1 % seq.length;
        if (f.emp) { momentum = 5; f.emp = false; lastMom = t; } // the Judgment cast never happened — refund the empowerment
      }
      if (target) combo[2].target = target;
    }
    if (!target) { // no cast (preview rule): refund the generic preamble and say why
      s.mp += native(2).mp; g.skillCD[1] = 0; player.attack = 0; s.attackCD = 0;
      fx.splice(fx.indexOf(f), 1);
      combo[2].stage = 0; combo[2].target = null; combo[2].expires = -1;
      disperseVMark();
      cue('Plop Plop — no target within lock range.');
      return true;
    }
    Object.assign(f, {kind: 'v', pvStage, tierN: tier, ts, k, dur: V_DUR[pvStage] * k, target, lines: spec.lines, total: spec.power * (f.emp && pvStage === 2 ? 1.2 : 1), momDone: !!(f.emp && pvStage === 2), gy: target.y});
    f.life = f.dur + .6;
    s.attackCD = player.attack = f.dur;
    combo[2].expires = t + f.dur + COMBO_RESET_SECONDS;
    action = f;
    vmark = {target, pulse: 0, gy: target.y};
    const lines = V_LINES(pvStage, tier);
    const strikeV = (line, share, pushAmt) => {
      const m = target;
      // Repo overkill rule (impact() semantics): a line still pays on a
      // target this cast already landed on, even if it has since died and
      // been removed; a target removed before any line landed aborts the
      // stage cleanly (preview rule).
      const live = g.enemies.includes(m) && eligible(m);
      if (!live && (m.hp > 0 || !f.cast.landed.has(m))) return;
      g.strike(m, f.total * share, 0, f.scale, false, f.stats, f.cast);
      if (!live) return;
      f.contactAt = t;
      burst(m.x, m.y - m.w * .45, f.dir, .8 + tier * .07, f.id * 139 + line * 17 + m.id, 14, f);
      if (pushAmt) push(m, pushAmt, f.dir);
      if (!f.momDone) { f.momDone = true; gain(1); }
      if (vmark && vmark.target === m) vmark.pulse = .3;
    };
    // v50.37 (xxRome Rule 3): the stage's strikes land together in one
    // hit event at first contact — the scheduled beats keep their
    // flip/burst visuals but only the first pays (the stage's push is
    // applied once, with the payment, instead of once per line).
    const payAllV = () => {
      if (f.vPaid) return;
      f.vPaid = true;
      if (pvStage === 2) {
        const scales = vStage2Scales(tier), sum = scales.reduce((a, b) => a + b, 0);
        scales.forEach((sc, q) => strikeV(q, sc / sum, q === scales.length - 1 ? V_PUSH[2] : 0));
      } else for (let q = 0; q < lines; q++) strikeV(q, 1 / lines, q === 0 ? V_PUSH[pvStage] : 0);
    };
    if (pvStage === 0) {
      V_STRIKES0.forEach((at, j) => schedule(t + at * k, () => {
        payAllV();
        f.flipFx = {side: j === 0 ? 1 : -1, at: t, scale: 1};
        for (let n = 0; n < 5; n++) water.spawnDrop(target.x + (rnd(n, f.seed) - .5) * target.w, target.y - 30, target.y, (rnd(n, 3) - .5) * 160, -60 - rnd(n, 5) * 120, 1.5 + rnd(n, 7) * 1.5);
      }));
    } else if (pvStage === 1) {
      for (let j = 0; j < lines; j++) schedule(t + (.3 + .11 * j) * k, () => {
        payAllV();
        f.flipFx = {side: j % 2 ? -1 : 1, at: t, scale: .58};
        for (let n = 0; n < 2; n++) water.spawnDrop(target.x + (rnd(n, f.seed + j) - .5) * target.w, target.y - 30, target.y, (rnd(n, 3) - .5) * 140, -50 - rnd(n, 5) * 100, 1.3 + rnd(n, 7) * 1.3);
      });
    } else {
      schedule(t + .14 * k, () => payAllV());
      if (tier >= 6) schedule(t + .7 * k, () => {});
      schedule(t + (tier >= 6 ? 1.15 : .9) * k, () => {
        f.burstFx = {x: target.x, gy: target.y, at: t, w: (f.emp ? 320 : 240) * ts, ringR: 150 * ts * (f.emp ? 1.2 : 1), aurora: f.emp || tier >= 7};
        for (let n = 0; n < 6; n++) water.spawnDrop(target.x + (rnd(n, f.seed) - .5) * 60, target.y - 24, target.y, (n % 2 ? 1 : -1) * (120 + rnd(n, 3) * 160), -80 - rnd(n, 5) * 90, 1.6 + rnd(n, 7) * 1.5, .42);
        vmark = null; // the burst consumes the mark silently
      });
    }
    return true;
  }
  // ---- v38.29: Glacier B (Big Splash) — leap-slam + one-by-one eruption sweep ----
  // v57.00 (MT2 standardisation): B auto-casts — the leap is REMOVED. He
  // stays exactly where he stands; the ice row is centred on him, the
  // standard range extending each way (rowLen = 2x range), and the target
  // set is the standard four-direction box, paid in ONE event when the
  // first column's ice spikes come out. The water spikes/pillar that used
  // to precede the ice are removed (bTick + paint): columns erupt as ice
  // directly. The leap path below survives only for the retired press
  // cast (combat.special blocks B presses; auto is the live path).
  function castB(f, spec, auto = false) {
    const tier = tierOf(level), ts = tsOf(level), k = spec.baseInterval > 0 ? spec.recovery / spec.baseInterval : 1;
    const table = B_TABLE(tier), d = f.dir, px = player.x;
    const lo = d > 0 ? px - 10 : px - B_RANGE * ts, hi = d > 0 ? px + B_RANGE * ts : px + 10;
    const cands = g.enemies.filter(eligible).filter(m => Math.abs(hitY(g, m) - player.y) <= 60 && ivHit(m, lo, hi) && (m.x - px) * d > -10)
      .sort((a, b) => (a.x - px) * d - (b.x - px) * d || a.id - b.id);
    let landX = cands.length ? cands[0].x : px + d * 220;
    if (Math.abs(landX - px) < 120) landX = px + d * 120;
    landX = clamp(landX, 110, g.zone.length - 110);
    const rowLen = B_RANGE * ts, colW = rowLen / table.cols;
    Object.assign(f, {kind: 'b', tierN: tier, ts, k, dur: B_DUR * k, gy: player.y, leapFrom: px, landX, rowLen, colW, cols: table.cols, linesN: table.lines, lines: table.lines, phases: table.phases, total: spec.power * (f.emp ? 1.15 : 1), momDone: !!f.emp, targetsHit: new Set(), paidB: new Set(), lineHit: new Map(), virtX: new Map(), geysers: [], shards: [], webs: [], landedFx: false, ridgeShattered: 0, colDone: new Set()});
    if (auto) {
      const range = spec.range;
      f.auto = true;
      f.rowX = px - range;
      f.rowLen = 2 * range;
      f.colW = f.rowLen / table.cols;
      f.landX = px; f.leapFrom = px;
      f.landedFx = true; // no landing beat — he never leaves the ground
      f.bGroup = g.enemies.filter(eligible).filter(m => Math.abs(m.x - px) <= range + m.w / 2 && Math.abs(hitY(g, m) - player.y) <= range + m.w / 2)
        .sort((a, b) => Math.hypot(a.x - px, hitY(g, a) - player.y) - Math.hypot(b.x - px, hitY(g, b) - player.y)).slice(0, spec.targets);
      f.paidAll = false;
    }
    f.life = f.dur + 2.4;
    if (!auto) {
      s.attackCD = player.attack = f.dur;
      action = f;
    }
    water.windSet();
    return true;
  }
  const bLineOfCol = (f, ci) => { for (let j = 0; j < f.linesN; j++) if (ci >= Math.floor(j * f.cols / f.linesN) && ci < Math.floor((j + 1) * f.cols / f.linesN)) return j; return f.linesN - 1; };
  const bPhaseOf = (f, line) => Math.min(f.phases - 1, Math.floor(line * f.phases / f.linesN));
  function bTick() {
    for (const f of fx) {
      if (f.kind !== 'b') continue;
      const age = t - f.start, k = f.k, d = f.dir, ts = f.ts, form = BFORM[f.tierN];
      if (!f.landedFx && age >= B_LAND * k) { // landing beat: crown splash + rim spray + shard burst
        f.landedFx = true;
        f.crownFx = {at: t};
        for (let j = 0; j < 3; j++) f.shards.push({x: f.landX + (rnd(j, f.seed) - .5) * 90, y: f.gy - 12, vx: d * (30 + rnd(j, 3) * 90), vy: -120 - rnd(j, 5) * 110, at: t, art: ['shardS', 'shardM', 'shardS'][j], rot: rnd(j, 7) * 3});
      }
      for (let ci = 0; ci < f.cols; ci++) {
        if (f.colDone.has(ci)) continue;
        const spawnT = (B_LAND + (ci + .5) * f.colW / (B_SWEEP_V * 1000)) * k;
        if (age < spawnT) continue;
        f.colDone.add(ci);
        const cx = f.auto ? f.rowX + (ci + .5) * f.colW : f.landX + d * (ci + .5) * f.colW, line = bLineOfCol(f, ci), phase = bPhaseOf(f, line);
        const freeze = f.auto || f.emp || phase >= bFreezePhase(f.tierN); // v57.00: on the auto path every column freezes — the ice spikes come out directly, no water phase
        const isRidge = f.tierN >= 7 && phase === f.phases - 1 && freeze;
        // hit: this column's band at its eruption moment; column 0 also tests the landing interval + bleed
        const band = [f.landX + d * ci * f.colW, f.landX + d * (ci + 1) * f.colW];
        const landLo = f.landX - 120 - (d > 0 ? 10 : 0), landHi = f.landX + 120 + (d < 0 ? 10 : 0);
        if (f.auto && !f.paidAll) {
          // v57.00 anchor: when the FIRST ice spikes come out, the whole
          // target set is paid its full lines in this one event; every
          // later column is visual only. Push/stun fire once, here,
          // directed away from Pengu's centre.
          f.paidAll = true;
          for (const m of f.bGroup) {
            if (!g.enemies.includes(m) || (m.hp <= 0 && !f.cast.landed.has(m))) continue;
            if (f.paidB.has(m)) continue;
            f.paidB.add(m); f.targetsHit.add(m);
            for (let q = 0; q < f.linesN; q++) g.strike(m, f.total / f.linesN, 0, f.scale, false, f.stats, f.cast);
            if (m.hp > 0) {
              const away = Math.sign(m.x - f.x) || d;
              f.contactAt = t;
              burst(m.x, m.y - m.w * .45, away, .9 + f.tierN * .07, f.id * 141 + m.id, 15, f);
              push(m, B_PUSH, away);
              stun(m, f.emp ? B_STUN_EMP : B_STUN);
            }
          }
          if (!f.momDone) { f.momDone = true; momentum = Math.min(5, momentum + 2); lastMom = t; }
        }
        const seen = f.lineHit.get(line) ?? new Set(); f.lineHit.set(line, seen);
        const inBand = m => Math.abs(hitY(g, m) - f.gy) <= 60 && (ivHit(m, band[0], band[1]) || (ci === 0 && m.x - m.w / 2 <= landHi && m.x + m.w / 2 >= landLo));
        const targets = g.enemies.filter(eligible).filter(inBand);
        // Repo overkill rule: a later line still pays on a target this cast
        // already landed on, even if it has since died and been removed
        // (cast.landed is a WeakSet — f.targetsHit is the iterable record).
        // Membership is tested at the target's virtual position: where this
        // cast's own pushes have carried it (a corpse is not pushed, but the
        // durable trace reaches the next band only via that push).
        // v50.37 (xxRome Rules 1-3, converted from per-column shares):
        // the first column to reach a mob pays the cast's full lines in
        // one hit event; later columns are visual only for it (the
        // overkill trace below likewise stops — the mob already holds
        // its full lines). Push/stun/momentum fire once, at payment.
        for (const m of (f.auto ? [] : [...f.targetsHit])) {
          if (seen.has(m) || f.paidB.has(m) || (g.enemies.includes(m) && eligible(m))) continue;
          const vx = f.virtX.get(m);
          if (!inBand(vx === undefined ? m : {...m, x: vx})) continue;
          seen.add(m);
          g.strike(m, f.total / f.linesN, 0, f.scale, false, f.stats, f.cast);
          f.virtX.set(m, (vx ?? m.x) + d * B_PUSH);
        }
        for (const m of (f.auto ? [] : targets)) {
          if (seen.has(m)) continue;
          if (f.paidB.has(m)) { seen.add(m); continue; }
          if (!f.targetsHit.has(m) && f.targetsHit.size >= B_CAP) continue;
          seen.add(m); f.targetsHit.add(m); f.paidB.add(m);
          for (let q = 0; q < f.linesN; q++) g.strike(m, f.total / f.linesN, 0, f.scale, false, f.stats, f.cast);
          f.contactAt = t;
          burst(m.x, m.y - m.w * .45, d, .9 + f.tierN * .07, f.id * 141 + line * 17 + m.id, 15, f);
          push(m, B_PUSH, d);
          // Virtual position for overkill band tests: a live mob's real
          // (clamped) position; a mob killed by this hit keeps the position
          // the push WOULD have carried it to (push() skips corpses, but
          // the durable trace reaches the next band only via that push).
          f.virtX.set(m, m.hp > 0 ? m.x : (f.virtX.get(m) ?? m.x) + (m.boss ? 0 : d * B_PUSH));
          stun(m, f.emp ? B_STUN_EMP : B_STUN);
          if (!f.momDone) { f.momDone = true; momentum = Math.min(5, momentum + 2); lastMom = t; } // +2 Momentum, no Spirit tick from B (pack rule)
        }
        // breakthrough: shard ejecta (+ fracture web at VI+).
        // v57.00 (xxRome exception): the water spring patch + verlet
        // droplets that used to precede each ice column are REMOVED —
        // no water spikes/pillar before the ice spikes.
        for (let j = 0; j < 2; j++) f.shards.push({x: cx, y: f.gy - 10, vx: (rnd(j, ci + 3) - .5) * 160, vy: -110 - rnd(j, ci + 5) * 90, at: t, art: j ? 'shardM' : 'shardS', rot: rnd(j, ci + 7) * 3});
        if (f.tierN >= 6) f.webs.push({cx, at: t});
        f.geysers.push({ci, cx, born: t, freeze, ridge: isRidge, line, phase, shattered: false});
      }
      // Tier VII ridge group: once every final-phase slice stands and 150ms
      // has passed since the last spawn, all slices shatter in one tick.
      if (f.tierN >= 7 && !f.ridgeShattered) {
        const ridge = f.geysers.filter(gz => gz.ridge);
        const expected = f.cols - Math.floor(Math.ceil((f.phases - 1) * f.linesN / f.phases) * f.cols / f.linesN);
        if (ridge.length >= expected && ridge.every(gz => t - gz.born >= .43)) {
          f.ridgeShattered = t;
          for (const gz of ridge) for (let j = 0; j < 3; j++) f.shards.push({x: gz.cx + (rnd(j, gz.ci) - .5) * f.colW, y: f.gy - 90 - rnd(j, 3) * 80, vx: (rnd(j, 5) - .5) * 200, vy: -60 - rnd(j, 7) * 120, at: t, art: ['shardM', 'shardL', 'shardM'][j], rot: rnd(j, 11) * 3});
        }
      }
      for (const gz of f.geysers) { // form shatter beats (non-ridge)
        if (!gz.freeze || gz.ridge || gz.shattered || t - gz.born < .6) continue;
        gz.shattered = true;
        const arts = form.form === 'spikes' ? ['shardS', 'shardM', 'shardS'] : ['shardS', 'shardM', 'shardL'];
        for (let j = 0; j < arts.length; j++) f.shards.push({x: gz.cx + (rnd(j, gz.ci) - .5) * 50, y: f.gy - form.fh * .5, vx: (rnd(j, 3) - .5) * 180, vy: -80 - rnd(j, 5) * 110, at: t, art: arts[j], rot: rnd(j, 7) * 3});
      }
    }
  }
  // ---- v38.30: Glacier A (Cold Cold) + S (Hehe Cold) — pack buff casts ----
  function onBuffExpire(j) {
    const ts = tsOf(level);
    if (j === 0) { // A expiry: crack-apart chips off each flipper anchor + ring contraction (aExpireAt)
      aExpireAt = t;
      for (const a of flipperAnchors()) for (let n = 0; n < 6; n++) aChips.push({x: a.x, y: a.y, vx: (rnd(n, seed * 7 + 1) - .5) * 220, vy: -50 - rnd(n, 3) * 120, at: t, art: n % 3 ? 'shardS' : 'shardM', rot: rnd(n, 5) * 3});
    } else { // S expiry: chips + per-strip powder (painted off sExpireAt); cracks die with the wall
      sExpireAt = t;
      sCracks = [];
      const sw = Math.min(300 * ts, 420);
      for (let n = 0; n < 6; n++) sChips.push({x: player.x + (rnd(n, 7) - .5) * sw, y: player.y - 30 - rnd(n, 3) * 60, vx: (rnd(n, 11) - .5) * 180, vy: -40 - rnd(n, 13) * 100, at: t, art: n % 3 ? 'shardS' : 'shardM', rot: rnd(n, 17) * 3});
    }
  }
  function castBuff(f, spec) {
    const tier = tierOf(level), ts = tsOf(level), k = spec.baseInterval > 0 ? spec.recovery / spec.baseInterval : 1;
    const isA = f.i === 4, table = isA ? A_TABLE[tier] : S_TABLE[tier];
    Object.assign(f, {kind: isA ? 'a' : 's', tierN: tier, ts, k, dur: (isA ? A_CAST : S_CAST) * k, gy: player.y, table, breathDone: false, rimDone: false, activated: false});
    f.life = f.dur + 1;
    s.attackCD = player.attack = f.dur;
    action = f;
    water.windSet();
    schedule(t + f.dur, () => { // the buff timer starts at cast END (pack rule); cooldown already runs from cast start
      if (f.activated) return;
      f.activated = true;
      s.boosts[f.i - 4] = native(f.i).duration;
      prevBoosts[f.i - 4] = s.boosts[f.i - 4];
      if (f.i === 4) { // cast-end crystalline ting: 3 shardS chips off each flipper anchor
        spirit = 0;
        aBuffStart = t;
        for (const a of flipperAnchors()) for (let j = 0; j < 3; j++) aChips.push({x: a.x, y: a.y, vx: (rnd(j, f.seed) - .5) * 150, vy: -50 - rnd(j, 3) * 80, at: t, art: 'shardS', rot: rnd(j, 5) * 3});
      }
    });
    return true;
  }
  // S reactive armour, wired to the repo damage intake: game.js calls
  // kit.hit() right after a hit lands (hurtDir already set). The preview's
  // DR/KB math already lives in game.js (buffValue guard + KB x0.25); this
  // hook carries the visuals: shell crack decal (+ V+ fork), the guard
  // front objects as previewed (snow puff at +facing*118, impact at
  // +facing*104), VI+ chip ejecta toward the attacker, VII vein flash.
  function hit() {
    t = g.time;
    if (!activeBuff(1)) return;
    const tier = tierOf(level), ts = tsOf(level);
    const crack = {fx: .15 + rnd(sCracks.length + 1, seed * 31 + 7) * .7, fy: .30 + rnd(sCracks.length + 1, seed * 41 + 13) * .55, at: t, sev: 1, fork: false, forkAt: 0};
    if (tier >= 5) for (const o of sCracks) if (!o.fork && Math.abs(o.fx - crack.fx) < .22 && Math.abs(o.fy - crack.fy) < .28) { o.fork = true; o.forkAt = t; break; }
    sCracks.push(crack);
    if (sCracks.length > 5) sCracks.shift(); // crack cap 5, oldest dropped
    sVeinFlashAt = t;
    sShudderAt = t;
    guardFx.push({at: t, dir: player.dir, x: player.x, gy: player.y, ts});
    if (tier >= 6) {
      const hd = player.hurtDir || player.dir;
      for (let j = 0; j < 4; j++) sChips.push({x: player.x + hd * 90, y: player.y - 60, vx: hd * (80 + rnd(j, 3) * 110), vy: -30 - rnd(j, 5) * 80, at: t, art: 'shardS', rot: rnd(j, 7) * 3});
    }
  }
  // ---- v38.31: D Seafood ByeBye — pack ult (centred slam, wash pulses, food ladder) ----
  function dFoodRot(asec) {
    if (asec < D_BREACH) return -1.2;
    if (asec < 1.4) return lerp(-1.2, -.5, out(sat((asec - D_BREACH) / .55)));
    if (asec < 1.5) { const q = sat((asec - 1.4) / .1), e = q < .5 ? 2 * q * q : 1 - ((-2 * q + 2) ** 2) / 2; return lerp(-.5, .35, e); }
    if (asec < D_SLAM) return lerp(.35, .95, (sat((asec - 1.5) / .45)) ** 2);
    return lerp(.95, 1.35, sat((asec - D_SLAM) / .7));
  }
  function castD(f, spec) {
    const tier = tierOf(level), ts = tsOf(level), k = spec.baseInterval > 0 ? spec.recovery / spec.baseInterval : 1;
    const table = D_TABLE(tier);
    if (!table) return false;
    // Ulti centring (xxRome, 2026-12-26): slamX is already the player's x;
    // cenY is the slam/pulse area's geometric centre — total height 432
    // (the ±216 test) with the player line dividing it Bottom 30% / Top
    // 70%, so cenY = player.y − .20·432 = player.y − 86.4.
    Object.assign(f, {kind: 'd', tierN: tier, ts, k, dur: D_DUR * k, gy: player.y, slamX: player.x, cenY: player.y - 86.4, linesN: table.lines, lines: table.lines, table,
      rangeD: spec.range, capD: spec.targets, // v56.41: range/target cap read per tier from the numbers file via the spell (was hard-coded D_RANGE 1066 / D_CAP 22)
      total: spec.power * (f.emp ? 1.15 : 1), targetsHit: new Set(), hitSet: new Set(), mobIds: new Map(), fired: new Set(),
      breached: false, slammed: false, chunks: [], shards: [], spikesFx: [], surges: null, lastFront: 0, lastShed: t});
    f.life = (D_DUR + .8) * k;
    s.attackCD = player.attack = f.dur;
    action = f;
    f.geysers = [];
    for (const side of [-1, 1]) for (let idx = 0; idx < table.geys; idx++) {
      const frac = table.geys === 1 ? .15 : .15 + .77 * idx / (table.geys - 1);
      f.geysers.push({x: f.slamX + side * frac * f.rangeD, frac, freeze: tier >= 7 || (tier >= 6 && frac >= .45), born: null, frozen: false, shattered: false, lastPulse: 0});
    }
    water.windSet();
    return true;
  }
  function strikeD(m, f, j) {
    if (!f.mobIds.has(m)) f.mobIds.set(m, f.mobIds.size + 1);
    // v50.37 (xxRome Rule 3, NAMED conversion — Pengu D wash pulses):
    // the first pulse/slam contact pays the cast's full lines in one
    // hit event (push + stun once); later pulses are visual only for
    // that mob. Before, a mob's lines grew with how long it stood in
    // the wash (11/9/6/3 by position in the audit probe).
    if (f.targetsHit.has(m)) return;
    if (f.targetsHit.size >= f.capD) return; // v56.41: the numbers-file target cap per cast (was flat 22)
    f.targetsHit.add(m);
    for (let q = 0; q < f.linesN; q++) {
      f.hitSet.add(q * 1000 + f.mobIds.get(m));
      impact(m, f, f.total / f.linesN, q);
    }
    if (m.hp > 0) { // pack: push 100 away from the slam point + stun (was refresh-per-hit; now applied once at full payment)
      push(m, D_PUSH, Math.sign(m.x - f.slamX) || f.dir);
      m.stun = Math.max(m.stun || 0, f.emp ? D_STUN_EMP : D_STUN);
    }
  }
  function dTick() {
    for (const f of fx) {
      if (f.kind !== 'd') continue;
      const age = t - f.start, k = f.k, ts = f.ts, asec = age / k;
      if (!f.breached && asec >= D_BREACH) { // breach: verlet geysers off the bare ground line, shard burst, snow puff, 3 floe chunks
        f.breached = true;
        f.breachFx = {at: t};
        for (let j = 0; j < 14; j++) water.spawnDrop(f.slamX + (rnd(j, f.seed) - .5) * 300 * ts, f.gy - 8, f.gy, (rnd(j, 3) - .5) * 160, -180 - rnd(j, 5) * 260, 2 + rnd(j, 7) * 2);
        for (let j = 0; j < 6; j++) water.spawnDrop(f.slamX + (rnd(j, f.seed + 31) - .5) * 120 * ts, f.gy - 8, f.gy, (rnd(j, 3) - .5) * 120, -240 - rnd(j, 5) * 260, 2 + rnd(j, 7) * 2);
        burst(f.slamX, f.gy - 30, f.dir, 1, f.seed + 7, f.tierN >= 6 ? 8 : 5, f);
        for (let j = 0; j < 3; j++) f.chunks.push({x: f.slamX + (j - 1) * 60 * ts, y: f.gy - 10, vx: (j - 1) * (90 + rnd(j, 3) * 60), vy: -260 - rnd(j, 5) * 140, at: t, art: f.table.chunk, rot: rnd(j, 7) * 3});
      }
      if (!f.slammed && asec >= D_SLAM) { // slam: line 0 in the slam radius, wash surges spawn poked at the slam point
        f.slammed = true;
        f.slamFx = {at: t};
        for (let j = 0; j < 22; j++) water.spawnDrop(f.slamX + (rnd(j, f.seed + 51) - .5) * 200 * ts, f.gy - 6, f.gy, (rnd(j, 3) - .5) * 420, -160 - rnd(j, 5) * 300, 2.2 + rnd(j, 7) * 2.4);
        burst(f.slamX, f.gy - 20, f.dir, 1.4, f.seed + 13, 18, f);
        f.surges = [water.newPatch(f.slamX - f.rangeD, f.slamX, f.gy, (D_DUR + .8) * k), water.newPatch(f.slamX, f.slamX + f.rangeD, f.gy, (D_DUR + .8) * k)];
        for (const p of f.surges) waterPoke(p, f.slamX, 34, 70);
        // v56.41 (ulti standardisation, xxRome: all ultis hit all lines
        // at one go, all mobs at the same time): the slam moment pays
        // the WHOLE target set in this one event — every eligible mob
        // in the ±216 band within the numbers range, nearest first,
        // capped by strikeD at the numbers target cap. (Was: slam paid
        // only the D_SLAM_R radius and wash pulses then paid by
        // distance over ~1.1s; the pulses/front below are visual only
        // now — no payment rides them.)
        const sweep = g.enemies.filter(m => eligible(m) && Math.abs(m.y - f.cenY) <= 216 && Math.abs(m.x - f.slamX) <= f.rangeD)
          .sort((a, b) => Math.abs(a.x - f.slamX) - Math.abs(b.x - f.slamX));
        for (const m of sweep) strikeD(m, f, 0);
      }
      if (f.slammed) {
        const span = sat((asec - D_SLAM) / D_WAVE_SPAN), F = f.rangeD * out(span);
        if (f.surges) for (let pi = 0; pi < 2; pi++) f.surges[pi].drives = [{x: f.slamX + (pi === 0 ? -F : F), h: 15 + 13 * ts, sigma: 64}];
        if (F - f.lastFront >= 30) { // the front sheds verlet spray every 30px of travel
          f.lastFront = F;
          for (const sgn of [-1, 1]) for (let j = 0; j < 2; j++) water.spawnDrop(f.slamX + sgn * F + (rnd(j, f.seed) - .5) * 30, f.gy - 14, f.gy, sgn * (40 + rnd(j, 3) * 90), -60 - rnd(j, 5) * 120, 1.8 + rnd(j, 7) * 1.8);
        }
        for (const gz of f.geysers) { // geyser columns erupt as the front passes; droplet fountains + freeze beats
          if (gz.born == null && F >= Math.abs(gz.x - f.slamX)) { gz.born = t; gz.lastPulse = t; }
          if (gz.born == null) continue;
          const gl = t - gz.born;
          if (!gz.frozen && gl < .64 && t - gz.lastPulse >= .064) {
            gz.lastPulse = t;
            const env = gl < .17 ? gl / .17 : gl > .47 ? Math.max(0, 1 - (gl - .47) / .17) : 1;
            for (let j = 0; j < 3; j++) water.spawnDrop(gz.x + (rnd(j, f.seed + 71) - .5) * 26, f.gy - 6, f.gy, (rnd(j, 3) - .5) * 60, -(300 + rnd(j, 5) * 220) * env, 1.8 + rnd(j, 7) * 1.6);
          }
          if (gz.freeze && !gz.frozen && gl >= .43) { gz.frozen = true; f.spikesFx.push({x: gz.x, at: t}); }
          if (gz.freeze && gz.frozen && !gz.shattered && gl >= .6) {
            gz.shattered = true;
            const arts = ['shardS', 'shardM', 'shardL'];
            for (let j = 0; j < 3; j++) f.shards.push({x: gz.x + (rnd(j, f.seed) - .5) * 50, y: f.gy - 75 * ts, vx: (rnd(j, 3) - .5) * 180, vy: -80 - rnd(j, 5) * 110, at: t, art: arts[j], rot: rnd(j, 7) * 3});
          }
        }
        if (span >= 1 && f.surges) { for (const p of f.surges) p.drives = null; f.surges = null; }
      }
      if (asec >= 1.5 && asec < D_SLAM && t - (f.lastShed || 0) >= .046) { // the food sheds droplets off its rear while riding down
        f.lastShed = t;
        water.spawnDrop(f.slamX - f.dir * 100 * ts, f.gy - 150 * ts, f.gy, -f.dir * 60, -40, 1.6 + rnd(1, f.seed) * 1.4);
      }
    }
  }
  function cast(slot, input = {}, auto = false) {
    level = s.level;
    t = g.time;
    const i = slots.indexOf(slot),
      cd = slot === 0 ? g.cooldowns : g.skillCD,
      key = slot || 6;
    // v57.00: the MT2 auto-cast (auto=true, slot 2 only) skips the attack/
    // motion/action gates — B fires alongside whatever he is doing.
    if (i < 0 || g.status !== 'play' || s.id !== 6 || s.hp <= 0 || level < unlocks[i] || (!auto && (player.attack > 1e-6 || player.motion || player.action || action))) return false;
    const q = native(i),
      cost = i === 7 ? q.cost : q.mp;
    if (s.mp < cost || (i === 7 ? !player.grounded || s.motionCD > 0 : slot < 6 && cd[key] > 0)) return false;
    if ((i === 4 && activeBuff(0)) || (i === 5 && activeBuff(1))) return false; // v38.30: a buff press while that buff is active does nothing (pack rule)
    if (i === 7) player.dir = Number(!!input.right) - Number(!!input.left) || player.dir;
    let stage = 0,
      group = [],
      spec = q,
      comb = i < 3 ? combo[i] : null;
    if (comb) {
      if (t > comb.expires) {
        comb.stage = 0;
        comb.target = null;
      }
      stage = comb.stage;
      if (i === 2 && stage > 0) {
        let locked = g.enemies.filter(eligible).find(m => m === comb.target);
        if (!locked || Math.hypot(locked.x - player.x, locked.y - player.y) > q.range) {
          comb.stage = 0;
          comb.target = null;
          stage = 0;
        } else group = [locked];
      }
      spec = {
        ...q,
        ...comboSpec(i, stage, q, level)
      };
    }
    if (i !== 7 && i !== 4 && i !== 5 && !group.length) group = hitTargets(i, q);
    if (i === 2 && stage === 0) comb.target = group[0] ?? null;
    const emp = momentum === 5 && (i === 3 || i === 6 || (i === 2 && V_SEQ(tierOf(level))[stage] === 2)); // v38.29: V empowers on its Judgment stage, which is chain position 1 below Tier IV
    if (emp) {
      momentum = 0;
      lastMom = t;
    }
    s.mp -= cost;
    g.started = true;
    let duration = i === 7 ? SURF_MAX : spec.recovery;
    // Cinematic/slam clocks intentionally longer than the native recovery to allow physical descent;
    // fixed cooldowns and per-cast damage budgets remain native.
    if (i === 3) duration = Math.max(duration, 1.08);
    if (i === 6) duration = Math.max(duration, 1.65);
    const f = {
      id: ++serial,
      i,
      stage,
      tier: getTier(i, level),
      start: t,
      dur: duration,
      life: duration + (i === 6 ? 1.55 : i === 3 ? .9 : i === 1 ? .32 : i === 7 ? .47 : .22),
      x: player.x,
      y: player.y,
      dir: player.dir,
      range: i === 7 ? q.distance : q.range,
      group,
      emp,
      landed: false,
      cast: g.beginDamageCast(),
      stats: {
        ...g.attackStats
      },
      scale: g.multiplier,
      dest: player.x,
      hit: new Set(),
      seed: ++seed
    };
    fx.push(f);
    if (!auto) s.attackCD = player.attack = i === 7 ? 0 : duration; // v57.00: the auto-cast sets NO attack lock
    if (slot < 6) cd[key] = q.cooldown;
    if (i === 0) g.emit('attack');else if (i === 7) g.emit('blink');else g.emit('skill', slot);
    g.emit('save');
    if (comb) {
      comb.stage = (stage + 1) % count(i, level);
      comb.expires = t + duration + COMBO_RESET_SECONDS;
      if (!comb.stage) comb.target = null;
    }
    g.showCast?.(slot,stage+1,comb?count(i,level):1);
    if (i === 4 || i === 5) return castBuff(f, spec);
    if (i === 7) {
      f.power = q.damage;
      f.speed = surfSpeed(q);
      f.cooldown = C_CD;
      f.tierN = tierOf(level);
      f.ts = tsOf(level);
      f.k = 1;
      f.formP = 0;
      f.slideDir = player.dir;
      f.releaseQueued = false;
      f.puffs = [];
      f.glows = [];
      f.lastBow = f.lastSpeck = f.lastRear = f.lastGlow = t;
      f.wakePatch = water.newPatch(player.x - 230, player.x + 230, player.y, SURF_MAX + C_TIP + 1.2);
      cWakePatch = f.wakePatch;
      f.wake = [{
        x: player.x,
        y: player.y,
        at: t,
        dir: player.dir
      }];
      f.lastWake = t;
      f.lastSpray = t;
      f.ended = null;
      f.life = SURF_MAX + C_TIP + SURF_WAKE + .2;
      f.dur = SURF_MAX + C_TIP;
      f.dest = player.x;
      action = f;
      return true;
    }
    if (i === 0) return castZ(f, spec);
    if (i === 1) return castX(f, spec);
    if (i === 2) return castV(f, spec);
    if (i === 3) return castB(f, spec, auto);
    if (i === 6) return castD(f, spec);
    if (i === 0) {
      f.dest = clamp(f.x + f.dir * BASIC_MOTION[stage].end, 36, WORLD - 52);
      f.contacts = [];
      f.soundLines = new Set();
      action = f;
    }
    if (i === 3 || i === 6) {
      f.dest = clamp(i === 6 ? group[0]?.x ?? f.x + f.dir * 154 : f.x, 36, WORLD - 52);
      action = f;
      f.dest = sweep(g, f.dest - f.x).x;
      f.floor = landingFloor(f.dest, f.y);
    }
    let lines = spec.lines,
      plan = [];
    if (i === 3) {
      lines = 4 + getTier(i, level);
      plan = splitPhases(lines, [.4, .2, .15, .25], [.43, .58, .72, .87]);
    } else if (i === 6) {
      lines = [5, 7, 9, 12][getTier(i, level)];
      plan = splitPhases(lines, [.10, .15, .45, .20, .10], [.26, .36, .57, .73, .88]);
    } else {
      let weights = Array(lines).fill(1);
      if (i === 2 && stage === 2) weights[lines - 1] = 2;
      const sum = weights.reduce((a, b) => a + b);
      for (let n = 0; n < lines; n++) plan.push({
        u: lines === 1 ? .43 : lerp(i === 1 ? .30 : .29, .84, n / (lines - 1)),
        w: weights[n] / sum
      });
    }
    f.plan = plan;
    f.total = spec.power * (emp ? i === 2 ? 1.2 : 1.15 : 1);
    f.lines = plan.length;
    // Wave arrival offsets are bounded by the cast clock. Target identity is captured at cast start.
    for (let j = 0; j < plan.length; j++) {
      let h = plan[j];
      for (const m of group) {
        let arrival = i === 1 ? clamp(.13 + .87 * Math.max(0, Math.abs(m.x - f.x) - 100) / Math.max(1, f.range - 20), .16, .86) : 0;
        let hitU = i === 1 ? lerp(arrival, Math.min(.96, arrival + .20), j / Math.max(1, plan.length - 1)) : h.u;
        schedule(t + duration * hitU, () => {
          if ((!g.enemies.includes(m) || m.reserved) && !f.cast.landed.has(m)) return;
          impact(m, f, f.total * h.w, j);
          if (j === plan.length - 1) {
            if (i === 0) push(m, [12, 20, 34, 55][stage], f.dir);
            if (i === 1) push(m, 85, f.dir);
            if (i === 2) push(m, 8, f.dir);
            if (i === 3 || i === 6) {
              push(m, i === 3 ? 54 : 100, Math.sign(m.x - f.dest) || f.dir);
              stun(m, (i === 3 ? 1.3 : 1.6) + (emp ? i === 3 ? .4 : .5 : 0));
            }
          }
        });
      }
    }
    if (i === 3 || i === 6) schedule(t + duration * (i === 3 ? .43 : .57), () => {
      g.shake = Math.max(g.shake, i === 3 ? 7 : 13);
      groundBurst(f.dest, f.floor, f.tier, f.seed, f);
    });
    return true;
  }
  function landingFloor(x, y) {
    let floors = [G, ...plats().filter(p => x >= p.x && x <= p.x + p.w && p.y >= y - 4).map(p => p.y)];
    return Math.min(...floors);
  }
  function before(dt, input) {
    t = g.time;
    level = s.level;
    if (!activeBuff(0)) spirit = 0;
    if (momentum && t - lastMom >= 6) {
      let n = 1 + Math.floor((t - lastMom - 6) / 2);
      momentum = Math.max(0, momentum - n);
      lastMom += n * 2;
    }
    const a = action;
    if (!a) return false;
    const u = sat((t - a.start) / a.dur);
    player.vx = 0;
    if (a.i === 7) {
      // v38.30 Pengu Slide phases: TIP (280ms, in place) -> SLIDE (<=5s,
      // pack speed) -> POP (180ms pose via endSurf). Releasing during the
      // tip queues the pop: the tip always completes, no half-cancelled
      // states. The slide clock (and its 5s cap) starts at slide start.
      const elapsed = t - a.start;
      a.old = player.x;
      if (!input.mobility) {
        if (elapsed < C_TIP) { a.releaseQueued = true; return 'gravity'; }
        endSurf(a);
        return false;
      }
      if (a.releaseQueued && elapsed >= C_TIP) { endSurf(a); return false; }
      if (elapsed < C_TIP) return 'gravity';
      const slideElapsed = elapsed - C_TIP,
        step = Math.min(dt, Math.max(0, C_DUR_MAX - slideElapsed + dt));
      const newDir = Number(!!input.right) - Number(!!input.left) || player.dir;
      if (newDir !== a.slideDir) { // steering reversal: skid burst + the ice front re-crystallises at 0.35
        a.slideDir = newDir;
        a.formP = .35;
        burst(player.x, player.y - 10, -newDir, .9, a.seed + Math.floor(t * 10), 6, a);
        for (let j = 0; j < 2; j++) aChips.push({x: player.x, y: player.y - 14, vx: -newDir * (50 + rnd(j, 3) * 70), vy: -60 - rnd(j, 5) * 60, at: t, art: 'shardS', rot: rnd(j, 7) * 3});
      }
      player.dir = newDir;
      a.dir = player.dir;
      a.formP = Math.min(1, (a.formP || 0) + dt / C_ICE_FORM);
      const advance = a.dir * a.speed * lerp(.46, 1, out(slideElapsed / .38)) * step;
      a.dest = player.x = sweep(g, advance).x;
      a.stop = Math.abs(player.x - a.old) + 1e-6 < Math.abs(advance);
      return 'gravity';
    }
    if (a.kind === 'a' || a.kind === 's') { // buff casts: movement locked for the cast only
      if (t - a.start >= a.dur - 1e-8) action = null;
      return 'gravity';
    }
    if (a.kind === 'd') { // Seafood ByeBye: movement locked for the whole 3.4s cast (centred on Pengu)
      if (t - a.start >= a.dur - 1e-8) action = null;
      return 'gravity';
    }
    if (a.kind === 'v') { // Plop Plop: movement is FREE — the stage completes on its locked target
      if (t - a.start >= a.dur - 1e-8) action = null;
      return false;
    }
    if (a.kind === 'b') { // Big Splash: free during anticipation and after landing; the leap itself is the somersault
      const age = t - a.start, k = a.k;
      if (age >= .35 * k && age < .9 * k) {
        const p = sat((age - .35 * k) / (.55 * k)), e = p < .5 ? 2 * p * p : 1 - ((-2 * p + 2) ** 2) / 2;
        player.x = sweep(g, a.leapFrom + (a.landX - a.leapFrom) * e - player.x).x;
        player.y = a.gy - Math.sin(p * PI) * 150 * a.ts;
        player.grounded = false; player.vy = 0;
        return true;
      }
      if (age >= .9 * k && !a.landed) { a.landed = true; player.x = sweep(g, a.landX - player.x).x; player.y = a.gy; player.grounded = true; }
      if (age >= a.dur - 1e-8) action = null;
      return false;
    }
    if (a.kind === 'x') { // Splash Splash: movement is FREE for the whole cast — origin/facing/surface were captured at cast
      const age = t - a.start;
      if (!a.ended && age >= X_CHAIN[a.stage] * a.k && input.heldSlot === 0) {
        a.ended = true;
        player.attack = 0;
        combo[1].expires = t + COMBO_RESET_SECONDS;
        if (a.surf) a.surf.drives = null;
        action = null;
      } else if (age >= a.dur - 1e-8) { if (a.surf) a.surf.drives = null; action = null; }
      return false;
    }
    player.dir = a.dir;
    if (a.kind === 'z') {
      const age = t - a.start, k = a.k;
      if (a.stage === 0 && age < .2 * k) player.x = sweep(g, a.x + a.dir * 24 * out(Math.min(1, age / (.16 * k))) - player.x).x;
      if (a.stage === 2) {
        const p = sat((age - .11 * k) / (.7 * k)), e = p < .5 ? 2 * p * p : 1 - ((-2 * p + 2) ** 2) / 2;
        if (age >= .81 * k) player.x = sweep(g, a.x + a.dir * 300 - player.x).x;
        else if (p > 0) player.x = sweep(g, a.x + a.dir * 300 * e - player.x).x;
      }
      if (!a.ended && age >= zChainAt(a.stage, a.tierN) * k && (input.attack || input.heldSlot === 6)) {
        a.ended = true;
        player.attack = 0;
        combo[0].expires = t + COMBO_RESET_SECONDS;
        if (a.patch && a.stage === 3) a.patch.drives = null;
        action = null;
      } else if (age >= a.dur - 1e-8) action = null;
      return 'gravity';
    }
    if (a.i === 0) {
      player.x = sweep(g, a.x + a.dir * basicOffset(a.stage, u) - player.x).x;
      return 'gravity';
    }
    const v = sat(u / (a.i === 3 ? .43 : .57));
    if (v === 1) land(g, a.dest, a.floor);else {
      player.x = lerp(a.x, a.dest, ease(v));
      player.y = lerp(a.y, a.floor, v) - Math.sin(v * PI) * (a.i === 3 ? 135 : 220);
      player.grounded = false;
      player.vy = 0;
    }
    if (u >= 1 - 1e-8) action = null;
    return true;
  }
  function after() {
    const a = action;
    if (!a) return;
    const elapsed = t - a.start,
      old = a.old;
    if (a.i === 0) {
      if (elapsed >= a.dur * .2) a.releaseY ??= player.y;
      if (elapsed >= a.dur - 1e-8) action = null;
    } else if (a.i === 7) {
      // v38.30: hits are contact-timed against cGeom — the body interval
      // (rear -160 / nose +180 around the centre, facing-relative) at both
      // the frame's start and end positions; once per target per activation
      // across tip, slide and reversals (a.hit). Tip-phase contact counts.
      if (elapsed >= C_TIP) {
        for (const m of g.enemies.filter(eligible)) if (!a.hit.has(m) && Math.abs(hitY(g, m) - player.y) <= 112 && (ivHit(m, old - a.dir * 160, old + a.dir * 180) || ivHit(m, player.x - a.dir * 160, player.x + a.dir * 180))) {
          a.hit.add(m);
          impact(m, a, a.power, 0);
        }
        // Spring-patch wake: three positional servos (rear contact / belly
        // / tail); sliding out of a segment or changing surface hands off
        // to a fresh segment while the old one rings down behind him.
        if (a.wakePatch) {
          const rear = player.x - a.dir * 138;
          if (rear < a.wakePatch.x0 + 26 || rear > a.wakePatch.x1 - 26 || a.wakePatch.gy !== player.y) {
            a.wakePatch.drives = null;
            a.wakePatch = water.newPatch(player.x - 230, player.x + 230, player.y, Math.max(.5, C_DUR_MAX + C_TIP - elapsed + 1));
            cWakePatch = a.wakePatch;
            a.formP = Math.min(a.formP || 0, .30); // landing on a new surface re-opens formation at 0.30
          }
          a.wakePatch.drives = [{x: player.x - a.dir * 138, h: 17, sigma: 40}, {x: player.x - a.dir * 40, h: 12, sigma: 46}, {x: player.x - a.dir * 195, h: 14, sigma: 44}];
          water.addWet(player.x - 165, player.x + 195, player.y);
        }
        if (t - a.lastBow >= .052) { // bow spray: 2 verlet droplets off the nose + occasional snow puff
          a.lastBow = t;
          const d = a.dir;
          water.spawnDrop(player.x + d * (142 + rnd(1, a.seed) * 20), player.y - 14, player.y, d * (70 + rnd(2, a.seed) * 130), -(26 + rnd(3, a.seed) * 58), 2.6 + rnd(4, a.seed) * 2.6);
          water.spawnDrop(player.x + d * 138, player.y - 10, player.y, -d * (26 + rnd(5, a.seed) * 40), -(20 + rnd(6, a.seed) * 40), 2.2 + rnd(7, a.seed) * 2.2);
          if (Math.random() < .5) a.puffs.push({x: player.x + d * 150, y: player.y - 16, at: t, size: 52 * a.ts});
        }
        if (t - a.lastSpeck >= .046) { // freezing-front crystal specks at the crystallising lead
          a.lastSpeck = t;
          water.spawnDrop(player.x + a.dir * (144 + C_ICE_LEAD * out(a.formP || 0) + rnd(2, a.seed + 9) * 22), player.y - 6, player.y, a.dir * 20, -30, 1.1, .3);
        }
        if (a.tierN >= 6 && t - a.lastRear >= .044) { // VI+ rear droplet spray
          a.lastRear = t;
          for (let j = 0; j < 2; j++) water.spawnDrop(player.x - a.dir * (146 - j * 6), player.y - 30, player.y, -a.dir * ((j ? 80 : 120) + rnd(j, a.seed + 13) * (j ? 80 : 120)), -20 - rnd(j, a.seed + 15) * 40, 1.6 + rnd(j, a.seed + 17) * 1.4);
        }
        if (a.tierN >= 7 && t - a.lastGlow >= .7) { // VII aurora afterglow strip over the trail
          a.lastGlow = t;
          a.glows.push({x0: player.x - a.dir * 440, x1: player.x - a.dir * 165, at: t});
        }
      }
      if (a.stop || elapsed - C_TIP >= C_DUR_MAX - 1e-8) endSurf(a);
    }
  }
  function path(g, fn, fill, stroke, width = 1) {
    g.beginPath();
    fn(g);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = width;
      g.stroke();
    }
  }
  function ellipse(g, x, y, rx, ry, fill, stroke, width = 1, rot = 0) {
    if (rx <= 0 || ry <= 0) return;
    path(g, p => p.ellipse(x, y, rx, ry, rot, 0, TAU), fill, stroke, width);
  }
  function grad(g, x, y, r, stops) {
    let z = g.createRadialGradient(x, y, 0, x, y, Math.max(.1, r));
    stops.forEach(([a, b]) => z.addColorStop(a, b));
    return z;
  }
  function linear(g, x, y, x2, y2, stops) {
    let z = g.createLinearGradient(x, y, x2, y2);
    stops.forEach(([a, b]) => z.addColorStop(a, b));
    return z;
  }
  function line(g, pts, color, width = 1) {
    path(g, p => {
      p.moveTo(...pts[0]);
      for (let v of pts.slice(1)) p.lineTo(...v);
    }, null, color, width);
  }
  function rgba(r, g, b, a) {
    return `rgba(${r},${g},${b},${sat(a)})`;
  }
  function burst(x, y, dir, size, s, n, owner = null) {
    for (let j = 0; j < n; j++) {
      let a = rnd(j, s) * 1.7 - .85,
        v = 60 + rnd(j + 34, s) * 420;
      particles.push({
        x,
        y,
        vx: dir * Math.cos(a) * v * (.7 + size * .2),
        vy: Math.sin(a) * v - 60 - rnd(j + 71, s) * 110,
        r: (1.5 + rnd(j + 5, s) * 6) * size,
        start: t,
        life: .22 + rnd(j + 3, s) * .45,
        seed: s + j,
        kind: j % 8 === 0 ? 'gold' : 'water',
        owner
      });
    }
    if (particles.length > 950) particles.splice(0, particles.length - 950);
    // v38.30: Cold Cold hit-material shed — while A is active, landed
    // hits shed by tier (35% chance): III snow puff, IV 2 shardS chips,
    // V 3 droplets, VI 3 shardS chips, VII a short spiritmote.
    if (owner && owner.i !== 4 && activeBuff(0) && Math.random() >= .65) {
      const tier = tierOf(level);
      if (tier === 3) shedFx.push({x, y, at: t, size: 90 * tsOf(level)});
      else if (tier === 4) for (let j = 0; j < 2; j++) aChips.push({x, y, vx: (rnd(j, s) - .5) * 160, vy: -40 - rnd(j, 3) * 70, at: t, art: 'shardS', rot: rnd(j, 5) * 3});
      else if (tier === 5) for (let j = 0; j < 3; j++) water.spawnDrop(x + (rnd(j, s) - .5) * 30, y - 6, owner.gy ?? player.y, (rnd(j, 3) - .5) * 120, -50 - rnd(j, 5) * 80, 1.4 + rnd(j, 7) * 1.3);
      else if (tier === 6) for (let j = 0; j < 3; j++) aChips.push({x, y, vx: (rnd(j, s) - .5) * 180, vy: -40 - rnd(j, 3) * 80, at: t, art: 'shardS', rot: rnd(j, 5) * 3});
      else if (tier >= 7) spiritMotes.push({x0: x, y0: y, x1: player.x, y1: player.y - 120, at: t});
    }
  }
  function groundBurst(x, y, tier, s, owner = null) {
    for (let j = 0; j < 62 + tier * 12; j++) {
      let a = rnd(j, s) * PI,
        v = 90 + rnd(j + 8, s) * 510;
      particles.push({
        x: x + (rnd(j + 2, s) - .5) * 120,
        y: y - 6,
        vx: Math.cos(a) * v,
        vy: -Math.sin(a) * v,
        r: 2 + rnd(j + 5, s) * (j % 3 === 0 ? 19 : 6),
        start: t,
        life: .5 + rnd(j + 3, s) * .65,
        seed: s + j,
        kind: j % 3 === 0 ? 'rock' : 'water',
        owner
      });
    }
    if (particles.length > 950) particles.splice(0, particles.length - 950);
  }
  function drawParticles() {
    for (const p of particles) {
      if (p.kind === 'water') continue;
      let a = t - p.start,
        u = a / p.life,
        xx = p.x + p.vx * a,
        yy = p.y + p.vy * a + (p.kind === 'rock' ? 430 : 360) * a * a,
        r = p.r * (1 - u * .45);
      if (yy > G + 25) continue;
      ctx.save();
      ctx.globalAlpha = (1 - u) ** .8;
      if (p.kind === 'rock') {
        ctx.translate(xx, yy);
        ctx.rotate(a * (p.seed % 5 - 2));
        let gr = linear(ctx, -r, -r, r, r, [[0, '#c3b8a5'], [.45, '#72695d'], [1, '#272e33']]);
        path(ctx, g => {
          for (let k = 0; k < 6; k++) {
            let an = k * TAU / 6,
              rad = r * (.65 + rnd(k, p.seed) * .55);
            g[k ? 'lineTo' : 'moveTo'](Math.cos(an) * rad, Math.sin(an) * rad);
          }
          g.closePath();
        }, gr, '#8c9da1', .7);
        line(ctx, [[-r * .45, -r * .3], [r * .18, r * .16], [r * .6, -r * .1]], '#453f38', .7);
      } else {
        let ang = Math.atan2(p.vy + 720 * a, p.vx),
          rr = Math.max(.6, r * .46),
          stretch = 1.3 + Math.min(2, Math.hypot(p.vx, p.vy + 720 * a) / 290);
        ctx.globalAlpha *= p.kind === 'gold' ? .60 : .84;
        ellipse(ctx, xx, yy, rr * stretch, rr * .48, linear(ctx, xx - rr, yy - rr, xx + rr, yy + rr, [[0, '#f3fffa'], [.35, '#c9ebe7'], [.68, '#609ea9'], [1, '#1f546b25']]), null, 1, ang);
      }
      ctx.restore();
    }
  }
  function ring(x, y, rx, ry, a, gold = false) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ellipse(ctx, x, y, rx, ry, null, gold ? '#e9c780' : '#80e8ec', 2.4);
    ellipse(ctx, x, y, rx * .94, ry * .92, null, gold ? '#ad854a' : '#1e94b8', 6);
    ellipse(ctx, x, y, rx * .96, ry * .92, null, gold ? '#fff0be' : '#d9fffb', .8);
    ctx.restore();
  }
  function crack(x, y, r, u, seed) {
    ctx.save();
    ctx.globalAlpha = (1 - u) ** .8;
    for (let j = 0; j < 9; j++) {
      let a = j / 9 * TAU;
      let pts = [[x, y]];
      for (let k = 1; k < 6; k++) {
        let d = r * k / 5 * (.7 + rnd(j, seed) * .45),
          off = (rnd(k + j * 11, seed) - .5) * 25;
        pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d * .14 + off * .2]);
      }
      line(ctx, pts, '#11171b', 5);
      line(ctx, pts, '#826f52', 1.4);
      if (j % 2 === 0) {
        let p = pts[3];
        line(ctx, [p, [p[0] + Math.cos(a + .65) * r * .22, p[1] + Math.sin(a + .65) * r * .05]], '#867963', 1.5);
      }
    }
    ctx.restore();
  }
  const BASIC_MOTION = [{
    back: 2.5,
    peak: 12,
    end: 10
  }, {
    back: 4,
    peak: 20,
    end: 16
  }, {
    back: 6,
    peak: 34,
    end: 28
  }, {
    back: 7,
    peak: 30,
    end: 22
  }];
  function basicOffset(stage, u) {
    const m = BASIC_MOTION[stage];
    if (u < .18) return -m.back * ease(u / .18);
    if (u < .43) return lerp(-m.back, m.peak, out((u - .18) / .25));
    if (u < .54) return m.peak;
    return lerp(m.peak, m.end, ease((u - .54) / .46));
  }
  function basicPose(f, u) {
    let k = f.stage,
      wind = Math.sin(sat(u / .23) * PI),
      drive = Math.sin(sat((u - .17) / .56) * PI),
      recoil = Math.sin(sat((u - .49) / .51) * PI),
      contact = f.contactAt == null ? 0 : 1 - sat((t - f.contactAt) / [.035, .045, .060, .075][k]);
    let sx = 1 - [.06, .09, .13, .15][k] * wind + [.13, .18, .25, .30][k] * drive + [.025, .045, .08, .10][k] * contact - .055 * recoil;
    let sy = 1 + [.06, .09, .12, .14][k] * wind - [.08, .12, .19, .22][k] * drive - .06 * contact + .035 * recoil;
    let rot = [.07, .13, .10, .13][k] * wind - [.075, .16, .115, .11][k] * drive + .06 * recoil;
    return {
      sx,
      sy,
      rot
    };
  }
  function basicWaterGeometry(f, u) {
    const d = f.dir,
      amp = 1 + f.tier * .055,
      reach = Math.min(f.range, 180),
      p = sat((u - .16) / .79),
      a = ease(p / .15) * (1 - ease((p - .64) / .36)),
      x = f.x + d * basicOffset(f.stage, .43),
      y = f.releaseY ?? f.y;
    const lens = [86, 218, 236, 215],
      heights = [75, 96, 133, 127],
      w = lens[f.stage] * amp * (.65 + .35 * out(p)),
      h = heights[f.stage] * amp * (.70 + .30 * out(p));
    const front = x + d * (42 + w * .67 + out(p) * [8, 22, 34, 55][f.stage]);
    return {
      p,
      a,
      d,
      amp,
      x,
      y,
      front,
      reach,
      w,
      h
    };
  }
  function drawBasicWater(f, u, tail) {
    const b = basicWaterGeometry(f, u),
      {
        p,
        a,
        d,
        amp,
        x,
        y,
        front,
        reach,
        w,
        h
      } = b;
    let alpha = a * tail,
      phase = p * .94 + f.seed * .031;
    if (u > .16 && u < .95) {
      if (f.stage === 0) {
        waterSprite('slap', x + d * (50 + w * .30 + out(p) * 10), y - 55, w, h, phase, alpha, d, d * lerp(-.28, .17, p));
      } else if (f.stage === 1) {
        let angle = d * lerp(.16, -.15, ease(p));
        waterSprite('sweep', x + d * (39 + w * .49 + out(p) * 22), y - 59, w, h, phase, alpha, d, angle);
      } else if (f.stage === 2) {
        waterSprite('cone', x + d * (46 + w * .49 + out(p) * 30), y - 62, w, h, phase, alpha, d, d * lerp(-.035, .045, p));
        waterWash(x + d * (w * .48 + 45), y, w * .8, 9 * amp, p, alpha * .44, d);
      } else if (u > .23) {
        let q = sat((u - .23) / .72);
        wave(x + d * (60 + q * (reach + 30)), y, d, 215 * amp, 127 * amp, q, alpha, f.seed, f.tier);
      }
    }
    // Contact-localized compressed splash and spreading wash, synchronized to actual hit callbacks.
    for (const c of f.contacts ?? []) {
      let elapsed = t - c.at,
        q = elapsed / [.20, .24, .28, .32][f.stage];
      if (q < 0 || q >= 1) continue;
      let fade = (1 - ease(q)) * tail,
        z = [43, 59, 81, 105][f.stage] * amp;
      waterSprite('impact', c.x + d * 5, c.y, z * (.65 + .58 * out(q)), z * (.72 + .32 * out(q)), q * .8 + phase, fade * .85, d);
      if (f.stage >= 2) waterWash(c.x, c.floor, z * (.8 + q * .6), z * .10, q, fade * .65, d);
    }
  }
  // Optional synthesized audio; no network assets and no effect on simulation timing.
  function drawFX(f) {
    if (f.kind) return; // v38.27+: pack-port casts draw in paintPack()
    let a = t - f.start,
      u = a / f.dur,
      v = sat(u),
      tail = 1 - ease((a - f.dur) / (f.life - f.dur)),
      k = f.tier,
      dir = f.dir,
      x = f.x,
      y = f.y,
      amp = 1 + k * .13 + (f.emp ? .25 : 0);
    if (f.i === 0) {
      drawBasicWater(f, u, tail);
    } else if (f.i === 2) {
      let target = f.group[0],
        tx = target?.x ?? x + dir * Math.min(f.range, 180),
        ty = target ? target.y - target.w * .6 : y - 62;
      let q = f.plan?.length ?? 1;
      for (let j = 0; j < q; j++) {
        let hit = f.plan[j].u,
          p = (u - hit + .23) / .40;
        if (p <= 0 || p >= 1) continue;
        let alpha = Math.sin(p * PI) * tail;
        let xx = lerp(x + dir * 45, tx, Math.min(1, p * 1.7)),
          yy = lerp(y - 65, ty, Math.min(1, p * 1.7));
        let ang = dir === 1 ? 0 : PI;
        ang += (f.stage === 1 ? j % 2 ? -.26 : .27 : f.stage === 0 ? -.15 : .08) * dir;
        let length = (f.i === 2 ? 125 + f.stage * 44 : 92 + f.stage * 28) * amp;
        flipper(xx, yy, ang, length, 55 * amp, alpha * (k === 0 ? .54 : .91), f.seed + j);
        if (p > .5) {
          let contact = sat((p - .5) * 2);
          waterSprite("impact", tx, ty, (72 + contact * 112) * amp, (55 + contact * 83) * amp, contact, alpha * .75 * (1 - contact));
          ring(tx, ty, 20 + 85 * out(contact) * amp, 10 + 18 * out(contact) * amp, alpha * .40, f.emp);
        }
      }
    } else if (f.i === 1) {
      let n = [1, 2, 1, 3][f.stage];
      for (let j = 0; j < n; j++) {
        let p = (u - .13 - j * (f.stage === 3 ? .105 : .13)) / (.87 - j * .08);
        if (p <= 0 || p > 1.35) continue;
        let alpha = Math.min(1, p * 5) * tail * (1 - ease((p - .88) / .47));
        let xx = x + dir * (55 + sat(p) * (f.range - 20));
        let size = [130, 148, 210, 300][f.stage] * amp * (f.stage === 3 ? 1 - j * .20 : 1);
        let height = [110, 110, 164, 245][f.stage] * amp * (.55 + .45 * out(p * 2)) * (f.stage === 3 ? 1 - j * .27 : 1);
        wave(xx, y, dir, size, height, p, alpha, f.seed + j, k);
        if (f.stage === 3 && p > .32) {
          let r = sat((p - .32) / .85);
          ring(xx - dir * size * .30, y, size * (.25 + r * .55), 9 + r * 11, alpha * .36 * (1 - r));
        }
      }
    } else if (f.i === 3) {
      let p = u - .43;
      if (p >= 0) {
        let q = sat(p / .83);
        crack(f.dest, f.floor, Math.min(f.range, 400) * out(q * 2), q, f.seed);
        crownImpact(f.dest, f.floor, 360 * amp, 155 * amp, q, tail * .92);
        for (let j = 0; j < 3; j++) ring(f.dest, f.floor, 35 + q * (200 + j * 85) * amp, 6 + q * 25, tail * (1 - q) * .7);
        for (let j = 0; j < 7 + k * 2; j++) {
          let v = j - (6 + k * 2) / 2,
            xx = f.dest + v * (45 + k * 5),
            delay = .47 + Math.abs(v) * .035;
          let progress = (u - delay) / .78;
          let floor = plats().find(p => xx >= p.x && xx <= p.x + p.w && Math.abs(p.y - f.floor) < f.range)?.y ?? landingFloor(xx, f.floor);
          geyser(xx, floor, (120 + Math.abs(v) * 9 + rnd(j, f.seed) * 80) * amp, 22 + 5 * k, progress, tail * .85, f.seed + j);
        }
      }
    } else if ((f.i === 4 || f.i === 5) && f.kind !== 'a' && f.kind !== 's') {
      let q = sat(u);
      let alpha = tail * Math.sin(Math.min(1, u / 1.3) * PI);
      if (f.i === 4) {
        ceremony(x, y, (100 + q * 62) * amp, 17 + q * 13, alpha * .96, t);
        for (let j = 0; j < 4; j++) ring(x, y, 60 + (j * 23 + q * 125) * amp, 12 + j * 5, alpha * (1 - j * .15), true);
        if (k >= 2 && front.complete && front.naturalWidth) {
          ctx.save();
          ctx.globalAlpha = alpha * .22;
          ctx.drawImage(front, x - 155 * amp, y - 300 * amp, 310 * amp, 268 * amp);
          ctx.restore();
        }
      } else {
        for (let j of [-1, 1]) wave(x + j * 75, y, j, 120 * amp, 130 * amp, q, alpha * .9, f.seed + j, k);
      }
    } else if (f.i === 7) {
      if (f.ended == null && action === f) {
        let xx = player.x,
          yy = player.y,
          d = player.dir;
        wave(xx + d * 73, yy, d, 150 * amp, (82 + Math.sin(t * 7) * 8) * amp, t * .86 % 1, .87, f.seed, k);
        for (let j = 0; j < 2; j++) wave(xx - d * (68 + j * 48), yy, -d, (88 + j * 18) * amp, (39 - j * 11) * amp, (t * .7 + j * .3) % 1, .35 - j * .09, f.seed + j + 7, k);
      } else if (f.ended != null) {
        let age = t - f.ended,
          p = sat(age / .8);
        if (p < 1) {
          wave(f.dest + f.endDir * (65 + p * 35), f.endY, f.endDir, 160 * amp, 86 * amp * (1 - p), p, (1 - p) * .72, f.seed + 4, k);
          ring(f.dest, f.endY, 40 + 160 * p, 9 + 15 * p, (1 - p) * .5);
        }
      }
    }
  }
  function waterReady(kind) {
    const a = WATER_ART[kind];
    return a.img.complete && a.img.naturalWidth > 0;
  }
  function waterSprite(kind, x, y, w, h, phase, alpha = 1, dir = 1, angle = 0, shape = 0) {
    return smoothWaterSprite(kind, x, y, w, h, phase, alpha, dir, angle, shape);
  }
  function waterWash(x, y, w, h, p, a, dir = 1) {
    waterSprite('wake', x, y - h * .12, w, h * 3.45, p, a, dir);
  }
  function realisticWave(x, y, dir, w, h, u, a, seed, k = 0) {
    if (a <= .002 || h < 1) return;
    let p = sat(u),
      form = ease(p / .26),
      collapse = ease((u - .71) / .61),
      roll = u * .71 + seed * .037,
      height = h * (.28 + .72 * form) * (1 - .83 * collapse),
      width = w * (.72 + .28 * form) * (1 + .58 * collapse);
    waterWash(x - dir * width * .27, y, width * 1.55, Math.max(7, height * .125 + h * .035), roll, a * .83, dir);
    waterSprite('wave', x, y - height * .48, width * 1.36, height * 1.35, roll, a * (1 - collapse * .39), dir, 0, form * .5 + collapse * .85);
    if (u > .53) {
      let q = ease((u - .53) / .54);
      waterWash(x + dir * width * .21, y, width * (1.05 + q * .76), h * .09 + height * .07, roll + .33, a * q * .75, dir);
    }
  }
  function realisticFlipper(x, y, angle, len, w, a, seed) {
    waterSprite('flipper', x, y, len * 1.34, w * 2.5, t * 1.65 + seed * .071, a, 1, angle);
  }
  function realisticGeyser(x, y, h, w, u, a, seed) {
    if (u < 0 || u > 1 || a <= 0) return;
    let rise = out(u / .26),
      fall = 1 - ease((u - .57) / .43),
      hh = h * rise * fall;
    if (hh < 1) return;
    let fan = ease((u - .32) / .65);
    waterWash(x, y, w * (4.4 + fan * 3.2), w * .55, rise + u, a * .68);
    waterSprite('geyser', x + Math.sin(u * 8 + seed) * w * .10, y - hh * .47, w * (3.4 + fan * 1.5), hh * 1.17, u * .96 + seed * .042, a * (.72 + .28 * rise), 1, 0, Math.sin(u * PI) * .38);
    if (u > .23) waterSprite('crown', x, y - w * .64, w * 4.7, w * 1.9, sat((u - .23) / .77), a * .64 * (1 - ease((u - .73) / .27)));
  }
  function realisticWake(f) {
    const pts = f.wake || [],
      amp = 1 + f.tier * .13;
    let runs = [],
      run = [];
    for (const p of pts) {
      let prev = run.at(-1);
      if (prev && (Math.abs(p.y - prev.y) > 25 || Math.abs(p.x - prev.x) > 80 || p.dir !== prev.dir)) {
        if (run.length > 1) runs.push(run);
        run = [];
      }
      run.push(p);
    }
    if (run.length > 1) runs.push(run);
    const ageAlpha = p => f.ended == null ? 1 : 1 - ease((t - f.ended) / SURF_WAKE);
    for (const r of runs) {
      const a = r[0],
        b = r.at(-1),
        span = b.x - a.x;
      if (Math.abs(span) < 1) continue;
      let length = Math.abs(span),
        n = Math.ceil(length / 116);
      for (let i = 0; i < n; i++) {
        const p = (i + .5) / n,
          j = Math.min(r.length - 1, Math.round(p * (r.length - 1))),
          pt = r[j],
          opacity = ageAlpha(pt);
        if (opacity <= .005) continue;
        let xx = lerp(a.x, b.x, p),
          yy = pt.y;
        let h = (27 + f.tier * 5) * (.84 + .16 * opacity);
        waterWash(xx, yy - 3, length / n + 25, h, t * .62 + xx * .003, opacity * .80, pt.dir);
      }
    }
    if (f.ended == null && action === f) {
      const x = player.x,
        y = player.y,
        h = 28 + f.tier * 5;
      waterWash(x, y - 7, 225 * amp, h, t * .95, .99, player.dir);
      waterSprite('wake', x + player.dir * 12, y - h * .73, 195 * amp, h * 2.2, t * .95 + .22, .7, player.dir);
    }
  }
  function realisticAura(gold = false, def = false) {
    let x = player.x,
      y = player.y;
    if (def) {
      const pulse = Math.max(0, player.flash - 1) * 4;
      const amp = 1 + getTier(5, level) * .13 + .18 * pulse;
      if (pulse) crownImpact(x, y, 185 * amp, 86 * amp, 1 - pulse, pulse);
      for (let j of [-1, 1]) {
        waterSprite('wave', x + j * 65, y - 39, 116 * amp, 122 * amp, t * .70 + (j + 1) * .25, .46, j);
        waterWash(x, y - 3, 213 * amp, 19, t * .8, .52, j);
      }
      return;
    }
    if (gold) {
      const a = .52 + .12 * Math.sin(t * 2);
      ceremony(x, y, 112, 18, a, t);
      return;
    }
    if (momentum) waterWash(x, y - 1, 125 + momentum * 17, 8 + momentum * 2, t * .6, .15 + momentum * .065, player.dir);
  }
  function ceremony(x, y, rx, ry, a, phase) {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha *= sat(a);
    ellipse(ctx, x, y, rx, ry, '#46391d55', null);
    for (let j = 0; j < Math.ceil(rx * 1.0); j++) {
      let p = j / Math.ceil(rx) * TAU,
        xx = x + Math.cos(p) * rx,
        yy = y + Math.sin(p) * ry;
      ctx.save();
      ctx.translate(xx, yy);
      ctx.rotate(Math.atan2(Math.cos(p) * ry, -Math.sin(p) * rx));
      let g = linear(ctx, 0, -5, 0, 5, [[0, '#f3d99b'], [.35, '#b18b46'], [.66, '#6b4d26'], [1, '#211b14']]);
      ellipse(ctx, 0, 0, 5, 4, g);
      for (let k = -3; k <= 3; k += 2) line(ctx, [[k - 2, -3], [k + 2, 2]], '#ead5a36d', .65);
      ctx.restore();
    }
    for (let i = 0; i < 18; i++) {
      let p = i / 18 * TAU + phase * .2,
        xx = x + Math.cos(p) * rx * .85,
        yy = y + Math.sin(p) * ry * .8 - 6 - (phase * .7 + i * .23) % 1 * 19;
      ellipse(ctx, xx, yy, 1.2, 1.2, '#ffe5a9');
    }
    ctx.restore();
  }
  function crownImpact(x, y, r, h, p, a) {
    if (p < 0 || p > 1 || a <= 0) return;
    let rise = out(p / .18),
      fall = 1 - ease((p - .38) / .62);
    waterSprite('crown', x, y - h * .47 * rise, r * (.55 + .65 * rise), h * rise * fall * 1.3, p * .9, a * fall);
    waterWash(x, y, r * (.6 + p * .7), h * .1, p, a * (1 - p) * .8);
  }
  // Material lighting enhancement of cached original scene and tuna paintings.
  function wave(...args) {
    if (waterReady("wave")) return realisticWave(...args);
  }
  function flipper(...args) {
    if (waterReady("flipper")) return realisticFlipper(...args);
  }
  function geyser(...args) {
    if (waterReady("geyser")) return realisticGeyser(...args);
  }
  function drawSurfWake(...args) {
    if (waterReady("wake")) return realisticWake(...args);
  }
  function aura(...args) {
    if (waterReady("wave")) return realisticAura(...args);
  }

  // Iteration 4: visual-only fluid transport. All positions are world-space;
  // never call combat, collision damage, resource or recovery functions here.
  const FLUID_STEP = .045,
    WATER_LINGER = .85,
    CELL = 48,
    MAX_DROPS = 420;
  let fluidOwner = null;
  const waterEnd = o => o ? o.start + o.life : Infinity;
  function fluidFade(o, at) {
    const remaining = o ? waterEnd(o) - t : at + WATER_LINGER - t;
    return ease(sat(remaining / (o?.i === 7 ? SURF_WAKE : .22)));
  }
  let fluidClock = -1e9,
    waterCells = new Map(),
    waterTracks = new Map(),
    waterDrops = [];
  function clearFluid() {
    fluidClock = -1e9;
    waterCells.clear();
    waterTracks.clear();
    waterDrops.length = 0;
  }
  function groundAt(x, y) {
    let floor = G;
    for (const p of plats()) if (x >= p.x && x <= p.x + p.w && p.y >= y - .5) floor = Math.min(floor, p.y);
    return floor;
  }
  function depositWater(x, y, r, strength, dir = 1, owner = fluidOwner) {
    if (owner && waterEnd(owner) <= t) return;
    if (x < 0 || x > WORLD || strength <= 0) return;
    const surface = y === G ? {
      x: 0,
      w: WORLD
    } : plats().find(p => p.y === y && x >= p.x && x <= p.x + p.w);
    if (!surface) return;
    const lo = Math.max(surface.x, x - r),
      hi = Math.min(surface.x + surface.w, x + r);
    for (let n = Math.floor(lo / CELL); n <= Math.floor(hi / CELL); n++) {
      const left = Math.max(n * CELL, surface.x),
        right = Math.min((n + 1) * CELL, surface.x + surface.w);
      if (right <= left) continue;
      let center = (left + right) / 2,
        weight = Math.max(.12, 1 - Math.abs(center - x) / (r + CELL * .6)),
        key = (owner?.id ?? 'ambient') + ':' + y + ':' + n,
        old = waterCells.get(key),
        amount = strength * weight;
      if (old) {
        old.mass = Math.min(1.6, Math.max(old.mass * .91, amount) + amount * .16);
        old.at = t;
        old.dir = dir;
      } else waterCells.set(key, {
        x: center,
        y,
        left,
        right,
        mass: Math.min(1.6, amount),
        at: t,
        dir,
        owner,
        seed: n * 19 + y
      });
    }
  }
  function dropWater(x, y, vx, vy, w, seed, life = 2.4, owner = fluidOwner) {
    if (owner && waterEnd(owner) <= t) return;
    if (x < 0 || x > WORLD || y > G + .1 || w <= 0) return;
    if (waterDrops.length >= MAX_DROPS) waterDrops.shift();
    waterDrops.push({
      x,
      y,
      vx,
      vy,
      w,
      seed,
      born: t,
      life,
      owner,
      history: [[x, y]],
      next: t + .025
    });
  }
  function traceWater(key, x, y, w, dir, strength) {
    let tr = waterTracks.get(key);
    if (!tr) {
      tr = {
        points: [],
        at: t,
        w,
        dir,
        owner: fluidOwner
      };
      waterTracks.set(key, tr);
    }
    let prev = tr.points.at(-1);
    if (prev && Math.hypot(x - prev.x, y - prev.y) > 330) tr.points = [];
    tr.points.push({
      x,
      y,
      at: t,
      w,
      strength
    });
    tr.at = t;
    tr.dir = dir;
    if (tr.points.length > 20) tr.points.shift();
  }
  function shed(key, x, y, base, w, h, dir, strength, seed, falling = false) {
    if (strength < .05 || h < 2) return;
    let floor = groundAt(x, Math.min(base, G));
    let top = Math.min(y, G - 1);
    traceWater(key, x, top, Math.min(33, Math.max(4, w * .085)), dir, strength);
    // Advect falling water from the moving crest. A drop survives its emitter.
    let r = rnd(Math.floor(t * 23), seed),
      r2 = rnd(Math.floor(t * 23) + 16, seed);
    let dx = dir * (30 + r * 130) * (falling ? .38 : 1),
      dy = falling ? 60 + r2 * 170 : -35 - r2 * 100;
    dropWater(clamp(x + (r - .5) * w * .35, 0, WORLD), top, dx, dy, Math.min(19, Math.max(3, w * .045)) * (.65 + r2 * .7) * Math.sqrt(strength), seed);
    if (h > 130 && r > .38) dropWater(clamp(x - dir * w * .12, 0, WORLD), Math.min(G - 1, top + h * .20), dx * .55, dy + 95, Math.min(15, w * .028), seed + 19);
    if (Math.abs(floor - base) < 4) depositWater(x - dir * w * .12, floor, w * .43, Math.min(.92, strength * .85), dir);else if (r > .48) dropWater(x, Math.min(base - 3, G - 1), dir * 45, 65, Math.min(17, w * .05), seed + 81);
  }
  function sampleWave(f, j, x, y, dir, w, h, p, a) {
    let form = ease(p / .26),
      collapse = ease((p - .71) / .61);
    let ht = h * (.28 + .72 * form) * (1 - .83 * collapse);
    shed(f.id + ':w' + j, x + dir * w * .17, y - ht * .74, y, w, ht, dir, a, f.seed + j, p > .66);
  }
  function sampleGeyser(f, j, x, y, h, w, p, a) {
    if (p <= 0 || p >= 1) return;
    let rise = out(p / .26),
      fall = 1 - ease((p - .57) / .43),
      hh = h * rise * fall;
    let sway = Math.sin(p * 8 + j) * w * .18;
    shed(f.id + ':g' + j, x + sway, y - hh * .83, y, w * 2.1, hh, Math.sin(j * 18) > 0 ? 1 : -1, a, f.seed + j + 71, p > .25);
    if (p > .30 && p < .86) {
      let d = j % 2 ? 1 : -1;
      dropWater(x + d * w * .6, y - hh * .7, d * (25 + w * .7), 35 + 80 * p, Math.min(17, w * .24), f.seed + j + 89);
    }
  }
  function sampleFluidSources() {
    for (const f of fx) {
      fluidOwner = f;
      if (f.kind === 'd') continue; // v38.31: the pack D wash is spring-patch water, not the legacy fluid sampler
      if (t >= waterEnd(f)) continue;
      let u = (t - f.start) / f.dur,
        k = f.tier,
        amp = 1 + k * .13 + (f.emp ? .25 : 0),
        x = f.x,
        y = f.y,
        d = f.dir;
      if (u < 0) continue;
      if (f.i === 0) {
        let b = basicWaterGeometry(f, u);
        if (u > .16 && u < .95) {
          if (f.stage === 3) {
            if (u > .23) {
              let q = sat((u - .23) / .72);
              sampleWave(f, 0, b.x + d * (60 + q * (b.reach + 30)), b.y, d, 215 * b.amp, 127 * b.amp, q, b.a);
            }
          } else {
            shed(f.id + ':z', b.front, b.y - 58 - b.h * .14, b.y, b.w, b.h * .62, d, b.a * .8, f.seed, b.p > .49);
            if (f.stage >= 2 && b.p > .3) depositWater(b.front, b.y, b.w * .32, b.a * .52, d);
          }
        }
      } else if (f.i === 2) {
        let m = f.group[0],
          tx = m?.x ?? x + d * Math.min(f.range, 180),
          ty = m ? m.y - m.w * .6 : y - 62;
        for (let j = 0; j < (f.plan?.length ?? 0); j++) {
          let p = (u - f.plan[j].u + .23) / .40;
          if (p <= 0 || p >= 1) continue;
          let a = Math.sin(p * PI),
            xx = lerp(x + d * 45, tx, Math.min(1, p * 1.7)),
            yy = lerp(y - 65, ty, Math.min(1, p * 1.7)),
            len = (f.i === 2 ? 125 + f.stage * 44 : 92 + f.stage * 28) * amp;
          shed(f.id + ':f' + j, xx, yy, yy, len, 45 * amp, d, a * .7, f.seed + j, p > .45);
        }
      } else if (f.i === 1) {
        for (let j = 0; j < [1, 2, 1, 3][f.stage]; j++) {
          let p = (u - .13 - j * (f.stage === 3 ? .105 : .13)) / (.87 - j * .08);
          if (p <= 0 || p > 1.35) continue;
          let a = Math.min(1, p * 5) * (1 - ease((p - .88) / .47)),
            xx = x + d * (55 + sat(p) * (f.range - 20)),
            w = [130, 148, 210, 300][f.stage] * amp * (f.stage === 3 ? 1 - j * .20 : 1),
            h = [110, 110, 164, 245][f.stage] * amp * (.55 + .45 * out(p * 2)) * (f.stage === 3 ? 1 - j * .27 : 1);
          sampleWave(f, j, xx, y, d, w, h, p, a);
        }
      } else if (f.i === 3) {
        if (u > .43 && u < 1.4) {
          let a = 1 - ease((u - 1) / .4),
            p = sat((u - .43) / .83);
          depositWater(f.dest, f.floor, Math.min(f.range, 260) * out(p * 2) + 45, a * .8, d);
          for (let j = 0; j < 7 + k * 2; j++) {
            let v = j - (6 + k * 2) / 2,
              xx = f.dest + v * (45 + k * 5),
              floor = plats().find(p => xx >= p.x && xx <= p.x + p.w && Math.abs(p.y - f.floor) < f.range)?.y ?? landingFloor(xx, f.floor);
            sampleGeyser(f, j, xx, floor, (120 + Math.abs(v) * 9 + rnd(j, f.seed) * 80) * amp, 22 + 5 * k, (u - .47 - Math.abs(v) * .035) / .78, a);
          }
        }
      } else if (f.i === 5 && u < 1.3) {
        for (let j of [-1, 1]) sampleWave(f, j, x + j * 75, y, j, 120 * amp, 130 * amp, sat(u), Math.sin(Math.min(1, u / 1.3) * PI));
      } else if (f.i === 6) {
        let dx = f.dest,
          dy = f.floor;
        if (u < 1.12) for (let j of [-1, 1]) {
          let p = sat(u / .57),
            a = u < .57 ? Math.min(1, u * 6) : 1 - ease((u - .57) / .55);
          sampleWave(f, j, dx + j * lerp(600, 80, ease(p)), dy, -j, 300 * amp, 220 * amp * (.5 + .5 * p), u, a);
        }
        if (u > .15 && u < .70) {
          let p = (u - .15) / .42,
            yy = p < .55 ? lerp(dy - 95, Math.max(Math.min(top + 160, dy - 100), dy - 285 * amp), out(p / .55)) : lerp(Math.max(Math.min(top + 160, dy - 100), dy - 285 * amp), dy - 70, sat((p - .55) / .45) ** 1.8),
            xx = dx - d * (1 - sat(u / .57)) * 150;
          for (let j = 0; j < 5; j++) {
            let xx2 = xx + (j - 2) * (54 + 15 * k);
            dropWater(xx2, yy + 25 + Math.abs(j - 2) * 14, (j - 2) * 40, 80, 9 + amp * 3, f.seed + j + 800);
            traceWater(f.id + ':fish' + j, xx2, yy + 25, 12, d, .65);
          }
        }
        if (u > .57 && u < 1.62) {
          let p = sat((u - .57) / 1.05);
          depositWater(dx, dy, Math.min(370, 160 + 420 * p) * amp, (1 - p) * .9, d);
          for (let j of [-1, 1]) sampleWave(f, 10 + j, dx + j * p * 650 * amp, dy, j, 380 * amp, 230 * amp * (1 - p * .5), p, 1 - p);
          for (let j = 0; j < 9; j++) sampleGeyser(f, j, dx + (j - 4) * 90 * amp, dy, (170 + rnd(j, f.seed) * 220) * amp, 40 * amp, (u - .57 - Math.abs(j - 4) * .02) / .9, .78);
        }
      } else if (f.i === 7 && f.ended == null && action === f) {
        let px = player.x,
          py = player.y,
          dir = player.dir;
        sampleWave(f, 0, px + dir * 73, py, dir, 150 * amp, 82 * amp, .45, .88);
        if (player.grounded) depositWater(px, py, 100 * amp, .95, dir);else dropWater(px, py - 10, -dir * 90, 20, 11, f.seed);
      }
    }
    fluidOwner = null;
  }
  function floorSeed(j) {
    return Math.floor(t * 22) * 17 + j;
  }
  function updateFluid(dt) {
    if (t - fluidClock >= FLUID_STEP - 1e-7) {
      fluidClock = t;
      sampleFluidSources();
      for (const c of waterCells.values()) {
        if (c.y === G || fluidFade(c.owner, c.at) <= 0 || t - c.at > 1.5 || c.mass < .3) continue;
        const p = plats().find(p => p.y === c.y && c.x >= p.x && c.x <= p.x + p.w);
        if (!p) continue;
        let d = c.dir,
          edge = d > 0 ? p.x + p.w : p.x;
        if (Math.abs(c.x - edge) < CELL && rnd(Math.floor(t * 22), c.seed) > .66) dropWater(edge + d * 2, c.y + 2, d * 20, 35, 3 + c.mass * 4, c.seed + 13, 2.4, c.owner);
      }
    }
    // Import existing contact spray once, preserving the old combat particle logic.
    for (const p of particles) {
      if (p.kind !== 'water' || p.fluidSeen) continue;
      p.fluidSeen = true;
      if (p.seed % 3 !== 0) continue;
      dropWater(p.x, p.y, p.vx * .7, p.vy * .86, Math.max(2, Math.min(8, p.r * .8)), p.seed, 2.4, p.owner);
    }
    let survivors = [];
    for (const p of waterDrops) {
      if (fluidFade(p.owner, p.born) <= 0) continue;
      let ox = p.x,
        oy = p.y;
      p.vx *= Math.exp(-dt * .72);
      p.vy += 880 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      let floor = groundAt(p.x, oy);
      if (p.vy >= 0 && oy <= floor + .5 && p.y >= floor) {
        let q = sat((floor - oy) / Math.max(.01, p.y - oy)),
          xx = lerp(ox, p.x, q);
        depositWater(xx, floor, 15 + p.w * 2.2, .19 + p.w * .043, Math.sign(p.vx) || 1, p.owner);
        continue;
      }
      if (p.x < 0 || p.x > WORLD || p.y > G + 5 || t - p.born > p.life) continue;
      if (t >= p.next) {
        p.history.push([p.x, p.y]);
        p.next = t + .026;
        if (p.history.length > 5) p.history.shift();
      }
      survivors.push(p);
    }
    waterDrops = survivors;
    for (const [key, c] of waterCells) if (fluidFade(c.owner, c.at) <= 0 || c.y !== G && !plats().some(p => p.y === c.y && c.x >= p.x && c.x <= p.x + p.w)) waterCells.delete(key);
    for (const [key, tr] of waterTracks) {
      tr.points = tr.points.filter(p => t - p.at < .53 && fluidFade(tr.owner, p.at) > 0);
      if (!tr.points.length) waterTracks.delete(key);
    }
  }
  // Frame interpolation uses a single reusable premultiplied-alpha scratch surface
  // for each material. The small mesh bends the texture without discontinuous cuts.
  function smoothWaterSprite(kind, x, y, w, h, phase, alpha = 1, dir = 1, angle = 0, shape = 0) {
    if (alpha <= .003 || w < 1 || h < 1 || !waterReady(kind) || x + w < cam || x - w > cam + W) return;
    const a = WATER_ART[kind],
      p = (phase % 1 + 1) % 1 * a.n,
      k = Math.floor(p),
      n = (k + 1) % a.n,
      m = p - k;
    let entry = blendCanvas.get(kind);
    if (!entry) {
      let c = document.createElement('canvas');
      c.width = a.w;
      c.height = a.h;
      entry = {
        c,
        g: c.getContext('2d'),
        key: -1
      };
      blendCanvas.set(kind, entry);
    }
    let {
      c,
      g
    } = entry;
    const frac = Math.round(m * 8) / 8,
      cacheKey = k * 9 + Math.round(m * 8);
    if (entry.key !== cacheKey) {
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      g.clearRect(0, 0, a.w, a.h);
      g.globalAlpha = 1 - frac;
      g.drawImage(a.img, k % a.cols * a.w, Math.floor(k / a.cols) * a.h, a.w, a.h, 0, 0, a.w, a.h);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = frac;
      g.drawImage(a.img, n % a.cols * a.w, Math.floor(n / a.cols) * a.h, a.w, a.h, 0, 0, a.w, a.h);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      if (kind === 'wake') {
        g.globalCompositeOperation = 'destination-in';
        let mask = g.createLinearGradient(0, 0, a.w, 0);
        mask.addColorStop(0, 'transparent');
        mask.addColorStop(.12, 'white');
        mask.addColorStop(.88, 'white');
        mask.addColorStop(1, 'transparent');
        g.fillStyle = mask;
        g.fillRect(0, 0, a.w, a.h);
        g.globalCompositeOperation = 'source-over';
      }
      entry.key = cacheKey;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(dir, 1);
    ctx.globalAlpha *= sat(alpha);
    if (kind === 'wave' || kind === 'geyser' || kind === 'flipper' || kind === 'crown') {
      if (!entry.mesh) {
        entry.mesh = document.createElement('canvas');
        entry.mesh.width = a.w + Math.ceil(a.w * .5);
        entry.mesh.height = a.h;
        entry.mg = entry.mesh.getContext('2d');
      }
      const mesh = entry.mesh,
        mg = entry.mg,
        rows = 32,
        phaseQ = Math.round(phase * 96) / 96,
        shapeQ = Math.round(shape * 24) / 24,
        meshKey = cacheKey + ':' + phaseQ + ':' + shapeQ;
      if (entry.meshKey !== meshKey) {
        mg.clearRect(0, 0, mesh.width, mesh.height);
        for (let j = 0; j < rows; j++) {
          let sy = Math.floor(j * a.h / rows),
            ey = Math.floor((j + 1) * a.h / rows),
            q = (sy + ey) / 2 / a.h,
            top = 1 - q;
          let bend = Math.sin(phaseQ * TAU + q * 5) * a.w * .018 * top + shapeQ * a.w * .13 * top * top,
            spread = 1 + Math.sin(phaseQ * TAU * 1.2 + q * 7) * .045 * top + shapeQ * .10 * top;
          mg.drawImage(c, 0, sy, a.w, ey - sy, (mesh.width - a.w * spread) / 2 + bend, sy, a.w * spread, ey - sy);
        }
        entry.meshKey = meshKey;
      }
      ctx.drawImage(mesh, -w * mesh.width / a.w / 2, -h / 2, w * mesh.width / a.w, h);
    } else ctx.drawImage(c, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  function drawGroundWater() {
    let surfaces = new Map();
    for (const c of waterCells.values()) {
      if (c.right < cam - 60 || c.left > cam + W + 60) continue;
      const key = (c.owner?.id ?? "ambient") + ":" + c.y;
      if (!surfaces.has(key)) surfaces.set(key, []);
      surfaces.get(key).push(c);
    }
    for (const [, cells] of surfaces) {
      const y = cells[0].y;
      cells.sort((a, b) => a.left - b.left);
      let runs = [],
        run = [];
      for (const c of cells) {
        if (run.length && c.left > run.at(-1).right + 1) {
          runs.push(run);
          run = [];
        }
        run.push(c);
      }
      if (run.length) runs.push(run);
      for (const r of runs) {
        let l = r[0].left,
          rr = r.at(-1).right,
          span = rr - l;
        if (span < 1) continue;
        ctx.save();
        ctx.beginPath();
        const surface = y === G ? {
          x: 0,
          w: WORLD
        } : plats().find(p => p.y === y && l >= p.x - .5 && rr <= p.x + p.w + .5);
        if (!surface) {
          ctx.restore();
          continue;
        }
        ctx.rect(surface.x, y - 58, surface.w, 61);
        ctx.clip();
        for (let j = 0; j < r.length; j += 3) {
          const chunk = r.slice(j, j + 3),
            a = chunk[0],
            b = chunk.at(-1),
            xx = (a.left + b.right) / 2,
            w = b.right - a.left,
            age = Math.max(0, t - Math.max(...chunk.map(c => c.at))),
            mass = chunk.reduce((n, c) => n + c.mass, 0) / chunk.length,
            opacity = fluidFade(a.owner, Math.max(...chunk.map(c => c.at))) * Math.min(.88, .22 + mass * .6),
            height = (8 + mass * 23) * (.38 + .62 * fluidFade(a.owner, Math.max(...chunk.map(c => c.at))));
          if (opacity < .01) continue;
          smoothWaterSprite('wake', xx, y - height * .22, w + 90, height * 3.3, t * .45 + xx * .002, opacity, a.dir); // diffuse thin water skin with moving specular ridges
          ctx.save();
          ctx.globalAlpha = opacity * .16;
          const gradY = linear(ctx, 0, y - height, 0, y + 2, [[0, '#1b7d8900'], [.6, '#4e9caa'], [1, '#194c59']]);
          path(ctx, g => {
            g.moveTo(a.left - 12, y);
            g.quadraticCurveTo(xx, y - height, b.right + 12, y);
            g.closePath();
          }, gradY);
          ctx.restore();
        }
        ctx.restore();
      }
    }
  }
  function drawFluidTrails() {
    for (const tr of waterTracks.values()) {
      let pts = tr.points;
      if (pts.length < 2 || pts.every(p => p.x < cam - 100 || p.x > cam + W + 100)) continue;
      for (let j = 1; j < pts.length; j++) {
        let a = pts[j - 1],
          b = pts[j],
          age = t - b.at,
          old = t - a.at,
          opacity = (1 - ease(age / .53)) * b.strength * .46 * fluidFade(tr.owner, b.at),
          ww = b.w * (1 - .70 * sat(age / .53)),
          ax = a.x,
          ay = a.y + old * old * 340,
          bx = b.x,
          by = b.y + age * age * 340,
          dx = bx - ax,
          dy = by - ay,
          length = Math.hypot(dx, dy);
        if (length < 2 || Math.max(ay, by) > G) continue;
        let midX = (ax + bx) / 2,
          midY = (ay + by) / 2; // A fragmented, falling water sheet: no rigid neon tube along the flight path.
        smoothWaterSprite('wake', midX, midY, length + ww * .9, Math.max(5, ww * 2.8), t * .67 + j * .13, opacity, 1, Math.atan2(dy, dx));
        if (j % 2 === 0 && opacity > .05) {
          ctx.save();
          ctx.globalAlpha = opacity * .5;
          ellipse(ctx, midX + ww * .18, midY + ww * .45, Math.max(.7, ww * .07), Math.max(1, ww * .18), '#ccece9', null, 1, Math.atan2(dy, dx));
          ctx.restore();
        }
      }
    }
  }
  function drawFallingWater() {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const p of waterDrops) {
      if (p.x < cam - 70 || p.x > cam + W + 70) continue;
      let pts = [...p.history, [p.x, p.y]],
        age = t - p.born,
        fade = Math.min(1, age / .045) * (1 - ease((age - p.life + .3) / .3)) * fluidFade(p.owner, p.born),
        w = p.w * (.75 + .18 * Math.sin(p.seed + t * 9));
      if (pts.length < 2) continue;
      let first = pts[0],
        last = pts.at(-1);
      if (Math.hypot(last[0] - first[0], last[1] - first[1]) < 1) continue;
      let left = [],
        right = [];
      for (let j = 0; j < pts.length; j++) {
        let a = pts[Math.max(0, j - 1)],
          b = pts[Math.min(pts.length - 1, j + 1)],
          d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          q = j / (pts.length - 1),
          r = w * .48 * (.12 + .88 * q ** .75) * (1 + .13 * Math.sin(p.seed + j * 2.1)),
          nx = -(b[1] - a[1]) / d,
          ny = (b[0] - a[0]) / d;
        left.push([pts[j][0] + nx * r, pts[j][1] + ny * r]);
        right.push([pts[j][0] - nx * r, pts[j][1] - ny * r]);
      }
      const gr = linear(ctx, first[0], first[1], last[0], last[1], [[0, '#2b849600'], [.32, '#397f8c77'], [.7, '#76bdc3c0'], [1, '#c6e8e5e8']]);
      ctx.globalAlpha = fade * .86;
      path(ctx, g => {
        g.moveTo(...left[0]);
        for (let j = 1; j < left.length; j++) g.lineTo(...left[j]);
        for (let j = right.length - 1; j >= 0; j--) g.lineTo(...right[j]);
        g.closePath();
      }, gr);
      ctx.globalAlpha = fade * .48;
      path(ctx, g => {
        g.moveTo(...pts[0]);
        for (let j = 1; j < pts.length - 1; j++) {
          let a = pts[j],
            b = pts[j + 1];
          g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        }
        g.lineTo(...last);
      }, null, '#e0f8f3', Math.max(.45, w * .15));
      // Fine droplets break away from large sheets without the previous glossy outline.
      if (w > 5) {
        ctx.globalAlpha = fade * .45;
        ellipse(ctx, p.x + w * .65 * Math.sin(p.seed), p.y - 4, w * .12, w * .22, '#d0f0ea', null, 1, Math.atan2(p.vy, p.vx) - PI / 2);
      }
    }
    ctx.restore();
  }
  function drawSwing(f) {
    const age = t - f.start, k = f.k, d = f.dir, ts = f.ts, gy = f.gy, root = player.x;
    const isS1 = f.stage === 0, t0 = (isS1 ? .15 : .2) * k, t1 = Math.min(age, (isS1 ? .5 : .56) * k);
    if (age < t0 || t1 <= t0) return;
    const fadeDur = f.ended ? .3 : .135, fade = 1 - sat((age - (isS1 ? .5 : .56) * k) / (fadeDur * k));
    if (fade <= 0) return;
    const tip = tt => {
      if (isS1) {
        const p = sat((tt - .15 * k) / (.17 * k)), q = 1 - p;
        return {x: root + d * (q * q * 36 + 2 * q * p * (150 + 60 * ts) + p * p * (150 + 88 * ts)), y: gy + (q * q * -140 + 2 * q * p * -(178 + 13 * ts) + p * p * -70), u: p};
      }
      const p = sat((tt - .2 * k) / (.3 * k)), e = out(p) * 235 * ts;
      return {x: root + d * (104 + e), y: gy - 82 * ts + 9 * ts * Math.sin(PI * p), u: p};
    };
    const band = isS1 ? (8 + (96 + 168 * ts) * .055) * 1.6 : (10 + (104 + 235 * ts) * .048) * 1.25 * 1.5;
    const pts = [];
    for (let tt = t0; tt <= t1; tt += .008) pts.push(tip(tt));
    if (!pts.length) return;
    const L = [], R = [];
    pts.forEach((P, i) => {
      const Q = pts[Math.min(pts.length - 1, i + 1)], Pm = pts[Math.max(0, i - 1)];
      let tx = Q.x - Pm.x, ty = Q.y - Pm.y; const len = Math.hypot(tx, ty) || 1; tx /= len; ty /= len;
      const wdt = band * Math.pow(Math.sin(PI * clamp(P.u, .02, .98)), .6) / 2;
      L.push([P.x - ty * wdt, P.y + tx * wdt]); R.push([P.x + ty * wdt, P.y - tx * wdt]);
    });
    ctx.save();
    ctx.globalAlpha = fade * .95;
    const gr = ctx.createLinearGradient(root, gy - 190 * ts, root, gy);
    gr.addColorStop(0, 'rgba(245,252,255,.97)'); gr.addColorStop(.28, 'rgba(127,205,255,.90)'); gr.addColorStop(.7, 'rgba(64,150,225,.58)'); gr.addColorStop(1, 'rgba(43,110,190,0)');
    ctx.fillStyle = gr; ctx.shadowColor = 'rgba(120,200,255,.85)'; ctx.shadowBlur = 13 + f.tierN * 2;
    ctx.beginPath();
    L.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    R.reverse().forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.clip();
    const tex = GLACIER[isS1 ? 'smearTex' : 'foam'];
    if (tex.naturalWidth) { ctx.globalAlpha = fade * (isS1 ? .22 : .68); const tw = isS1 ? 170 : 250; for (let x = Math.min(root, pts.at(-1).x) - 20; x < Math.max(root, pts.at(-1).x) + 20; x += tw) ctx.drawImage(tex, x, gy - 200 * ts, tw, tw * (isS1 ? 59 / 256 : 109 / 540)); }
    ctx.restore();
    const hd = pts.at(-1);
    if (GLACIER.glintTex.naturalWidth) { ctx.save(); ctx.globalAlpha = fade * .9; ctx.translate(hd.x, hd.y); ctx.rotate(d * .2); ctx.drawImage(GLACIER.glintTex, -23 * ts, -3, 46 * ts, 6); ctx.restore(); }
  }
  // ---- v38.30 buff/slide paint helpers (A ring+field, S shell, C ice) ----
  function drawSWall(x, gy, tier, ts, riseFn, sink = 0) {
    const form = SFORM[tier];
    if (!form) return null;
    const art = GLACIER[form];
    if (!art || !art.naturalWidth) return null;
    const sw = Math.min(300 * ts, 420), sh = sw * art.naturalHeight / art.naturalWidth, plates = S_TABLE[tier].plates;
    const stripW = sw / plates, srcW = art.naturalWidth / plates;
    const jx = t - sShudderAt < .11 ? Math.sin(t * 95) * 2.2 * (1 - (t - sShudderAt) / .11) : 0;
    for (let p = 0; p < plates; p++) {
      const rise = riseFn(p), sx = x - sw / 2 + p * stripW + jx;
      ctx.save(); ctx.beginPath(); ctx.rect(sx, gy - sh, stripW + 1, sh); ctx.clip();
      ctx.drawImage(art, p * srcW, 0, srcW, art.naturalHeight, sx, gy - sh * rise + sink, stripW + 1, sh);
      ctx.restore();
    }
    return {sw, sh};
  }
  function drawSRim(x, gy, ts, rimA, tier) {
    if (!GLACIER.crackA.naturalWidth || rimA <= 0) return;
    const w = 190 * ts, h = 95 * ts * Math.max(.35, rimA);
    ctx.save(); ctx.globalAlpha = tier >= 7 ? .95 : .7;
    ctx.drawImage(GLACIER.crackA, x - w / 2, gy - h, w, h);
    ctx.restore();
  }
  function drawBuffBack() {
    const ts = tsOf(level), tier = tierOf(level);
    // A: ground ring (cast-in / buffed / expiry contraction), VII frost field, VI frost stubs
    const castA = fx.find(f => f.kind === 'a');
    let ringK = 0, ringX = player.x, ringGy = player.y;
    if (activeBuff(0)) ringK = Math.max(aCrust, .25);
    else if (castA) { ringK = sat((t - castA.start) / castA.dur); ringX = castA.x; ringGy = castA.gy; }
    else if (t - aExpireAt < .2) ringK = 1 - (t - aExpireAt) / .2;
    if (ringK > 0 && GLACIER.ringTex.naturalWidth) {
      const rr = 150 * ts * (1 + .03 * Math.sin(t * 2.6)) * Math.max(.06, ringK);
      ctx.save(); ctx.globalAlpha = .8;
      ctx.drawImage(GLACIER.ringTex, ringX - rr, ringGy - 2 - .6 * rr, rr * 2, .6 * rr);
      ctx.restore();
      if (tier >= 7 && activeBuff(0) && GLACIER.frostField.naturalWidth) {
        const spread = out(sat((t - aBuffStart) / .6)), fr = 150 * ts * spread, fh = fr * 2 * (164 / 440) * .78;
        ctx.save(); ctx.globalAlpha = .88;
        ctx.drawImage(GLACIER.frostField, ringX - fr, ringGy - fh, fr * 2, fh);
        ctx.restore();
      }
      if (tier >= 6 && activeBuff(0) && GLACIER.spikes.naturalWidth) {
        ctx.save(); ctx.globalAlpha = .7 * aCrust;
        for (const o of [-.62, 0, .62]) ctx.drawImage(GLACIER.spikes, ringX + o * 150 * ts - 27 * ts, ringGy - 40 * ts, 54 * ts, 40 * ts);
        ctx.restore();
      }
    }
    // S: shell wall — cast strips rising, buffed wall (+ rim, cracks, VII vein/sentries), expiry sink
    const castS = fx.find(f => f.kind === 's');
    if (castS) {
      const age = t - castS.start, k = castS.k;
      drawSWall(castS.x, castS.gy, castS.tierN, castS.ts, p => out(sat((age / k - .15 - p * .09) / .41)));
      drawSRim(castS.x, castS.gy, castS.ts, sat((age / k - .5) / .3), castS.tierN);
      if (castS.rimFx && t - castS.rimFx.at < .3 && GLACIER.snow.naturalWidth) {
        const u = (t - castS.rimFx.at) / .3, w = 190 * castS.ts;
        ctx.save(); ctx.globalAlpha = .5 * (1 - u);
        ctx.drawImage(GLACIER.snow, castS.x - w / 2, castS.gy - 34, w, 30);
        ctx.restore();
      }
    } else if (activeBuff(1)) {
      const box = drawSWall(player.x, player.y, tier, ts, () => 1);
      drawSRim(player.x, player.y, ts, 1, tier);
      if (box) {
        if (tier >= 7 && GLACIER.wallVein.naturalWidth) {
          const flash = t - sVeinFlashAt < .7 ? .38 * (1 - (t - sVeinFlashAt) / .7) : 0;
          ctx.save(); ctx.globalAlpha = clamp(.34 + .22 * Math.sin(t * TAU / 3) + flash, 0, 1);
          ctx.drawImage(GLACIER.wallVein, player.x - box.sw / 2, player.y - box.sh, box.sw, box.sh);
          ctx.restore();
        }
        const seal = CRACK_SEAL(tier);
        for (const c of sCracks) { // shell crack decals with the seal-over lifecycle (contract + vein, no alpha fade)
          const age = t - c.at, sk = age < seal.delay ? 0 : sat((age - seal.delay) / seal.dur);
          const w = 58 * ts * c.sev * (1 - .8 * sk), h = 40 * ts * c.sev * (1 - .8 * sk);
          const cx = player.x - box.sw / 2 + c.fx * box.sw, cy = player.y - c.fy * box.sh;
          if (GLACIER.crackA.naturalWidth) { ctx.save(); ctx.globalAlpha = .92; ctx.drawImage(GLACIER.crackA, cx - w / 2, cy - h / 2, w, h); ctx.restore(); }
          if (sk > 0 && GLACIER.crackSeal.naturalWidth) {
            const s2 = .35 + .65 * sk;
            ctx.save(); ctx.globalAlpha = .9;
            ctx.drawImage(GLACIER.crackSeal, cx - w * s2 / 2, cy - h * s2 / 2, w * s2, h * s2);
            ctx.restore();
          }
          if (c.fork && GLACIER.crackA.naturalWidth) { // V+ fork: second smaller crack, rotated, grows in over 120ms
            const fu = sat((t - c.forkAt) / .12), fw = w * .55 * fu, fh = h * .55 * fu;
            ctx.save(); ctx.translate(cx + .06 * box.sw, cy - .05 * box.sh); ctx.rotate(.6); ctx.globalAlpha = .85;
            ctx.drawImage(GLACIER.crackA, -fw / 2, -fh / 2, fw, fh);
            ctx.restore();
          }
        }
        if (tier >= 7 && GLACIER.shardM.naturalWidth) { // VII sentries: two shardM hovering at the rampart shoulders (visual only)
          for (let j = 0; j < 2; j++) {
            const sx = player.x + (j ? 1 : -1) * (box.sw / 2 - 16), sy = player.y - box.sh + 26 + Math.sin(t * 1.7 + j * 2.1) * 6;
            ctx.save(); ctx.globalAlpha = .95;
            ctx.drawImage(GLACIER.shardM, sx - 17 * ts, sy - 17 * ts, 34 * ts, 36 * ts);
            ctx.restore();
          }
        }
      }
    } else if (t - sExpireAt < .25) { // expiry: strips sink at full presence over 250ms
      const form = SFORM[tier], art = GLACIER[form];
      if (form && art && art.naturalWidth) {
        const sw = Math.min(300 * ts, 420), sh = sw * art.naturalHeight / art.naturalWidth;
        drawSWall(player.x, player.y, tier, ts, () => 1, (t - sExpireAt) / .25 * sh * .9);
      }
    }
  }
  function drawChips(list) {
    for (const c of list) {
      const age = t - c.at;
      if (age < 0 || age > .55) continue;
      const art = GLACIER[c.art];
      if (!art || !art.naturalWidth) continue;
      const x = c.x + c.vx * age, y = c.y + c.vy * age + 620 * age * age;
      ctx.save(); ctx.globalAlpha = 1 - age / .55; ctx.translate(x, y); ctx.rotate(c.rot + age * 4);
      ctx.drawImage(art, -14, -13, 28, 26);
      ctx.restore();
    }
  }
  function drawBuffFront() {
    for (const f of fx) {
      if (f.kind === 'a') {
        const age = t - f.start, k = f.k;
        if (f.breathFx && t - f.breathFx.at < .52 && GLACIER.snow.naturalWidth) { // frosty exhale plume
          const u = (t - f.breathFx.at) / .52, w = (120 + 190 * out(Math.min(1, u / .3))) * f.ts;
          ctx.save(); ctx.globalAlpha = .55 * (1 - u);
          ctx.drawImage(GLACIER.snow, f.x + f.dir * 130 - w / 2, f.gy - 52 * f.ts - w * .4, w, w * .9);
          ctx.restore();
        }
        if (age / k >= .25 && age / k <= .65 && GLACIER.shardS.naturalWidth) { // frost gathering: shardS spiralling into both flipper anchors
          const stepIdx = Math.min(3, Math.floor((age / k - .25) / .1));
          flipperAnchors().forEach((a, ai) => {
            const ang = stepIdx * 1.7 + ai * 2.4, r = 66 * (1 - stepIdx * .18);
            ctx.save(); ctx.globalAlpha = .9;
            ctx.drawImage(GLACIER.shardS, a.x + Math.cos(ang) * r - 10, a.y + Math.sin(ang) * r * .5 - 9, 20, 18);
            ctx.restore();
          });
        }
      }
      if (f.i === 7 && f.ended == null) {
        for (const gl of f.glows || []) { // VII aurora afterglow strips over the trail
          const u = (t - gl.at) / .8;
          if (u < 0 || u > 1 || !GLACIER.auroraBand.naturalWidth) continue;
          ctx.save(); ctx.globalAlpha = .3 * (1 - u);
          ctx.drawImage(GLACIER.auroraBand, Math.min(gl.x0, gl.x1), f.gy - 46, Math.abs(gl.x1 - gl.x0), 40);
          ctx.restore();
        }
        if (t - f.start >= C_TIP && GLACIER.sheetFoamT.naturalWidth) { // the crystallising ice patch (sheetFoamT source rows 6..46 of 101)
          const d = f.dir, formP = f.formP || 0, lead = C_ICE_LEAD * out(formP);
          const rear = player.x - d * C_ICE_REAR, front = player.x + d * (150 + lead);
          const x0 = Math.min(rear, front), x1 = Math.max(rear, front), img = GLACIER.sheetFoamT;
          const sy = img.naturalHeight * 6 / 101, sh2 = img.naturalHeight * 40 / 101, sliceW = 16;
          for (let x = x0; x < x1; x += sliceW) {
            const cx = x + sliceW / 2, distFront = (front - cx) * d, distRear = (cx - rear) * d;
            let hf = 1;
            if (distFront < 64) hf = [.16, .32, .52, .74][clamp(Math.floor(Math.max(0, distFront) / 16), 0, 3)];
            if (distRear < 34) hf = Math.min(hf, .62);
            const hh = C_ICE_H * hf * (.88 + .24 * hash1(Math.floor(cx / 16) * 3.7));
            const srcX = (x - x0) / (x1 - x0) * img.naturalWidth;
            ctx.drawImage(img, srcX, sy, img.naturalWidth * sliceW / (x1 - x0), sh2, x, player.y - hh, Math.min(sliceW, x1 - x) + .6, hh);
          }
        }
        for (const p of f.puffs || []) {
          const u = (t - p.at) / .34;
          if (u < 0 || u > 1 || !GLACIER.snow.naturalWidth) continue;
          ctx.save(); ctx.globalAlpha = .45 * (1 - u);
          const w = p.size * (.7 + .5 * u);
          ctx.drawImage(GLACIER.snow, p.x - w / 2, p.y - w * .4, w, w * .8);
          ctx.restore();
        }
      }
    }
    if (cRemnant && t - cRemnant.at < C_MELT && GLACIER.sheetFoamT.naturalWidth) { // slide remnant: sink-melt in 3 slices + foam sheen
      const mp = (t - cRemnant.at) / C_MELT, img = GLACIER.sheetFoamT;
      const sy = img.naturalHeight * 6 / 101, sh2 = img.naturalHeight * 40 / 101;
      for (let i = 0; i < 3; i++) {
        const sx0 = lerp(cRemnant.x0, cRemnant.x1, i / 3), sx1 = lerp(cRemnant.x0, cRemnant.x1, (i + 1) / 3);
        const centre = (sx0 + sx1) / 2, frontness = cRemnant.dir > 0 ? (centre - cRemnant.x0) / (cRemnant.x1 - cRemnant.x0) : 1 - (centre - cRemnant.x0) / (cRemnant.x1 - cRemnant.x0);
        const h = C_ICE_H * (1 - .62 * mp) * (1 - .45 * frontness);
        ctx.drawImage(img, (sx0 - cRemnant.x0) / (cRemnant.x1 - cRemnant.x0) * img.naturalWidth, sy, img.naturalWidth / 3, sh2, sx0, cRemnant.y - h, sx1 - sx0 + .6, h);
      }
      if (GLACIER.foam.naturalWidth) {
        const fw = 200 * (.5 + .5 * mp);
        ctx.save(); ctx.globalAlpha = .55;
        ctx.drawImage(GLACIER.foam, (cRemnant.x0 + cRemnant.x1) / 2 - fw / 2, cRemnant.y - 8, fw, 10);
        ctx.restore();
      }
    }
    drawChips(aChips);
    drawChips(sChips);
    for (const m of spiritMotes) { // Spirit grant mote: quadratic bezier flight to above Pengu
      const u = (t - m.at) / .48;
      if (u < 0 || u > 1 || !GLACIER.moteTex.naturalWidth) continue;
      const cx = (m.x0 + m.x1) / 2, cy = Math.min(m.y0, m.y1) - 60;
      const x = (1 - u) * (1 - u) * m.x0 + 2 * (1 - u) * u * cx + u * u * m.x1;
      const y = (1 - u) * (1 - u) * m.y0 + 2 * (1 - u) * u * cy + u * u * m.y1;
      ctx.save(); ctx.globalAlpha = .95 * (1 - u);
      ctx.drawImage(GLACIER.moteTex, x - 13, y - 13, 26, 27);
      ctx.restore();
    }
    for (const m of aMotes) { // idle buff motes (VII aurora motes rise ~16px)
      const u = (t - m.at) / 1.2, art = m.aur ? GLACIER.moteAur : GLACIER.moteTex;
      if (u < 0 || u > 1 || !art.naturalWidth) continue;
      ctx.save(); ctx.globalAlpha = .8 * (1 - u);
      ctx.drawImage(art, m.x + Math.sin(t * 3 + m.x) * 2 - 9, m.y - 16 * u - 9, 18, 19);
      ctx.restore();
    }
    for (const o of shedFx) { // III hit-material snow puffs
      const u = (t - o.at) / .34;
      if (u < 0 || u > 1 || !GLACIER.snow.naturalWidth) continue;
      const w = o.size * (.7 + .5 * u);
      ctx.save(); ctx.globalAlpha = .5 * (1 - u);
      ctx.drawImage(GLACIER.snow, o.x - w / 2, o.y - 10 - w * .4, w, w * .8);
      ctx.restore();
    }
    for (const o of guardFx) { // S guard-contact front objects, as previewed
      const age = t - o.at;
      if (GLACIER.snow.naturalWidth && age < .3) {
        const u = age / .3, w = 130 * o.ts * (.7 + .3 * u);
        ctx.save(); ctx.globalAlpha = .6 * (1 - u);
        ctx.drawImage(GLACIER.snow, o.x + o.dir * 118 - w / 2, o.gy - 64 - w * .4, w, w * .8);
        ctx.restore();
      }
      if (GLACIER.impact.naturalWidth && age < .25) {
        ctx.save(); ctx.globalAlpha = .8 * (1 - age / .25);
        ctx.drawImage(GLACIER.impact, o.x + o.dir * 104 - 60 * o.ts, o.gy - 92 - 52 * o.ts, 120 * o.ts, 104 * o.ts);
        ctx.restore();
      }
    }
  }
  // ---- v38.31: D paint (sheet + dome + food ladder + rain) ----
  function drawDSheet(f) {
    const age = t - f.start, k = f.k, ts = f.ts, asec = age / k;
    const art = GLACIER[f.table.sheet];
    if (!art || !art.naturalWidth) return;
    const segW = 340 * ts, x0 = f.slamX - f.rangeD, x1 = f.slamX + f.rangeD;
    const sinkU = asec > D_SETTLE ? sat((asec - D_SETTLE) / (D_DUR - D_SETTLE)) : 0;
    const domeEnv = asec >= .3 && asec <= 1 ? (asec < D_BREACH ? sat((asec - .3) / .55) : 1 - sat((asec - D_BREACH) / .15)) : 0;
    ctx.save();
    ctx.globalAlpha = .96;
    for (let x = x0, i = 0; x < x1; x += segW * .95, i++) {
      const cx = x + segW / 2, dx = cx - f.slamX;
      const heave = domeEnv > 0 && Math.abs(dx) < 260 * ts ? 56 * ts * domeEnv * (Math.cos(dx / (260 * ts) * PI / 2) ** 2) : 0;
      const sink = sinkU * (4 + 2 * hash1(i + f.seed)), shy = 1 - .35 * sinkU;
      ctx.save(); ctx.translate(cx, f.gy - heave + sink); if (hash1(i * 3 + f.seed) > .5) ctx.scale(-1, 1);
      ctx.drawImage(art, -segW / 2, -46 * shy, segW, 46 * shy * (0.94 + hash1(i + f.seed) * .12));
      ctx.restore();
      if (f.slammed && GLACIER.crackTex.naturalWidth) { // post-slam heavy-crack overlays REMAIN (xxRome's call), alpha 0.5, D-only consumer
        ctx.save(); ctx.globalAlpha = .5;
        ctx.drawImage(GLACIER.crackTex, 0, 110, 384, 150, cx - segW * .46, f.gy - segW * .21 + sink, segW * .92, segW * .42);
        ctx.restore();
      }
    }
    ctx.restore();
    if (f.tierN >= 7 && f.slammed && asec < D_SLAM + D_WAVE_SPAN + .3 && GLACIER.auroraBand.naturalWidth) { // VII wash-front afterglow segments
      const span = sat((asec - D_SLAM) / D_WAVE_SPAN), F = f.rangeD * out(span);
      ctx.save(); ctx.globalAlpha = .3 * (1 - span * .5);
      for (const sgn of [-1, 1]) ctx.drawImage(GLACIER.auroraBand, f.slamX + sgn * F - 105 * ts, f.gy - 150, 210 * ts, 90);
      ctx.restore();
    }
  }
  function drawDFront(f) {
    const age = t - f.start, k = f.k, ts = f.ts, asec = age / k, gy = f.gy;
    const food = GLACIER[f.table.food];
    if (asec >= .3 && asec <= 1 && GLACIER.domeTex.naturalWidth) { // pressure dome over a CLEAN sheet (opening crack plates removed)
      const env = asec < D_BREACH ? sat((asec - .3) / .55) : 1 - sat((asec - D_BREACH) / .15);
      const r = 260 * ts, hh = 56 * ts * env * (1 + .05 * Math.sin(asec * 20));
      if (hh > 2) {
        ctx.save();
        ctx.beginPath(); ctx.ellipse(f.slamX, gy, r, Math.max(2, hh), 0, PI, 0); ctx.clip();
        ctx.globalAlpha = .8;
        ctx.drawImage(GLACIER.domeTex, f.slamX - r, gy - hh, r * 2, hh);
        if (food && food.naturalWidth && asec >= .5) { // the tier food's silhouette rises inside the dome
          const su = sat((asec - .5) / .35), sw2 = 250 * ts, sh2 = sw2 * f.table.ar;
          ctx.globalAlpha = .3 * su;
          ctx.drawImage(food, f.slamX - sw2 / 2, gy - sh2 * su, sw2, sh2);
        }
        ctx.restore();
        ctx.save(); ctx.globalAlpha = .35 * env; ctx.beginPath(); ctx.ellipse(f.slamX, gy, r, Math.max(2, hh), 0, PI, 0); ctx.strokeStyle = 'rgba(220,245,255,.8)'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
      }
    }
    if (food && food.naturalWidth && asec >= D_BREACH) { // breach rise -> apex arc -> ride-down -> slam sink, ground-clipped
      const fw = 480 * ts, fh = fw * f.table.ar, rot = dFoodRot(asec);
      let bottomY, alpha = 1;
      if (asec < 1.4) { const u = out(sat((asec - D_BREACH) / .55)); bottomY = gy - 96 * ts * u + fh * (1 - u); }
      else if (asec < 1.5) bottomY = gy - 96 * ts;
      else if (asec < D_SLAM) bottomY = gy - 96 * ts * (1 - (sat((asec - 1.5) / .45)) ** 2);
      else { bottomY = gy + fh * sat((asec - D_SLAM) / .7); alpha = 1 - sat((asec - 2.2) / .45); }
      if (alpha > 0) {
        ctx.save();
        ctx.beginPath(); ctx.rect(f.slamX - fw, gy - 2400, fw * 2, 2400); ctx.clip();
        ctx.globalAlpha = alpha;
        ctx.translate(f.slamX, bottomY - fh / 2); ctx.rotate(f.dir * rot);
        ctx.drawImage(food, -fw / 2, -fh / 2, fw, fh);
        ctx.restore();
      }
    }
    if (f.breachFx && t - f.breachFx.at < .4 && GLACIER.snow.naturalWidth) {
      const u = (t - f.breachFx.at) / .4, w = 260 * ts * (.6 + .5 * u);
      ctx.save(); ctx.globalAlpha = .55 * (1 - u); ctx.drawImage(GLACIER.snow, f.slamX - w / 2, gy - 30 - w * .3, w, w * .8); ctx.restore();
    }
    if (f.slamFx && t - f.slamFx.at < .45) {
      const u = (t - f.slamFx.at) / .45;
      if (GLACIER.impact.naturalWidth) { const w = 360 * ts, ih = w * (SPR.impact[1] / SPR.impact[0]); ctx.save(); ctx.globalAlpha = .85 * (1 - u); ctx.drawImage(GLACIER.impact, f.slamX - w / 2, gy - ih * .7, w, ih); ctx.restore(); }
      if (GLACIER.snow.naturalWidth) { const w = 380 * ts * (.6 + .5 * u); ctx.save(); ctx.globalAlpha = .5 * (1 - u); ctx.drawImage(GLACIER.snow, f.slamX - w / 2, gy - 34 - w * .3, w, w * .8); ctx.restore(); }
    }
    for (const c of f.chunks) { // breach floe chunks (carved forms drawn at 0.62x)
      const age2 = t - c.at;
      if (age2 < 0 || age2 > .9) continue;
      const art = GLACIER[c.art];
      if (!art || !art.naturalWidth) continue;
      const w = c.art === 'chunkCarved' ? 150 * ts * .62 : 150 * ts, h = w * art.naturalHeight / art.naturalWidth;
      const x = c.x + c.vx * age2, y = c.y + c.vy * age2 + 620 * age2 * age2;
      ctx.save(); ctx.globalAlpha = 1 - sat((age2 - .6) / .3); ctx.translate(x, y); ctx.rotate(c.rot + age2 * 3);
      ctx.drawImage(art, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
    for (const sp of f.spikesFx) { // geyser freeze spikes (165*TS x 150*TS, max 540ms)
      const age2 = t - sp.at;
      if (age2 < 0 || age2 > .54 || !GLACIER.spikes.naturalWidth) continue;
      ctx.save(); ctx.globalAlpha = .95 * (1 - sat((age2 - .4) / .14));
      ctx.drawImage(GLACIER.spikes, sp.x - 82 * ts, gy - 150 * ts, 165 * ts, 150 * ts);
      ctx.restore();
    }
    for (const sh of f.shards) {
      const age2 = t - sh.at;
      if (age2 < 0 || age2 > .55) continue;
      const art = GLACIER[sh.art];
      if (!art || !art.naturalWidth) continue;
      const x = sh.x + sh.vx * age2, y = sh.y + sh.vy * age2 + 620 * age2 * age2;
      ctx.save(); ctx.globalAlpha = 1 - age2 / .55; ctx.translate(x, y); ctx.rotate(sh.rot + age2 * 4);
      ctx.drawImage(art, -15, -14, 30, 28);
      ctx.restore();
    }
    if (f.tierN >= 7 && GLACIER.spear.naturalWidth) { // VII sky-ice rain: lines 9-12 carried by falling spears (provisional in spec, as previewed)
      for (let j = D_RAIN_FROM; j < f.linesN; j++) {
        const fireT = (D_SLAM + D_WAVE_SPAN * j / f.linesN) * k, spawnT = fireT - D_RAIN_FALL * k;
        if (t < f.start + spawnT || t > f.start + fireT + .45 * k) continue;
        const u = sat((age - spawnT) / (D_RAIN_FALL * k)), fall = u * u;
        for (let idx = 0; idx < 16; idx++) {
          const sx = f.slamX + (hash1(j * 31 + idx * 7 + f.seed) * 2 - 1) * f.rangeD;
          const settle = age > fireT ? 1 - .4 * sat((age - fireT) / (.3 * k)) : 1;
          const hh = 120 * ts * settle, tipY = gy - (1 - fall) * 700;
          ctx.save(); ctx.globalAlpha = .9 * (age > fireT ? 1 - sat((age - fireT) / (.45 * k)) : 1);
          ctx.drawImage(GLACIER.spear, sx - 10 * ts, tipY - hh, 20 * ts, hh);
          ctx.restore();
        }
      }
    }
  }
  function paintPack(back) {
    if (back) {
      for (const f of fx) { // B: the ice sheet (anticipation segment, then the row) and the racing crackLine
        if (f.kind !== 'b') continue;
        const age = t - f.start, k = f.k, d = f.dir, ts = f.ts, form = BFORM[f.tierN], sheetArt = GLACIER[form.sheet];
        if (sheetArt.naturalWidth && age < (B_DUR + 1) * k) {
          const segW = 340 * ts, fadeOut = 1 - sat((age / k - B_DUR) / 1);
          ctx.save();
          if (age < .35 * k) { // anticipation segment fades in under Pengu
            ctx.globalAlpha = .09 + .91 * sat(age / (.16 * k));
            ctx.drawImage(sheetArt, f.leapFrom - segW / 2, f.gy - 8, segW, 46);
          } else {
            ctx.globalAlpha = sat((age - .35 * k) / (.12 * k)) * fadeOut;
            const x0 = f.auto ? f.rowX : Math.min(f.leapFrom, f.landX), x1 = f.auto ? f.rowX + f.rowLen : Math.max(f.leapFrom, f.landX) + f.rowLen; // v57.00: the auto row is centred on him
            for (let x = x0, i = 0; x < x1; x += segW * .95, i++) {
              ctx.save(); ctx.translate(x + segW / 2, f.gy - 8); if ((d < 0) !== (i % 2 === 0)) ctx.scale(-1, 1);
              ctx.drawImage(sheetArt, -segW / 2, 0, segW, 46 * (0.94 + hash1(i + f.seed) * .12)); ctx.restore();
            }
            if (form.sheet === 'sheet' && age >= B_LAND * k && GLACIER.sheet2.naturalWidth) { // landing texture crossfade (band tiers never swap)
              ctx.globalAlpha = sat((age - B_LAND * k) / (.2 * k)) * fadeOut;
              for (let x = x0, i = 0; x < x1; x += segW * .95, i++) {
                ctx.save(); ctx.translate(x + segW / 2, f.gy - 8); if ((d < 0) !== (i % 2 === 0)) ctx.scale(-1, 1);
                ctx.drawImage(GLACIER.sheet2, -segW / 2, 0, segW, 46 * (0.94 + hash1(i + f.seed) * .12)); ctx.restore();
              }
            }
          }
          ctx.restore();
        }
        if (age >= B_LAND * k && age / k < 2.6 && GLACIER.crackLine.naturalWidth) { // linear crack plate racing the sweep, world-anchored 470px segments
          const pk = age / k, len = clamp((pk - B_LAND) * B_SWEEP_V * 1000, 0, f.rowLen);
          const st = sat((pk - 1.9) / .5), sink = 2 * st + 3 * sat((pk - 2.1) / .5), alpha = .85 - .63 * sat((pk - 2.1) / .3);
          const drawn = len * (1 - .06 * st) * (1 - .08 * sat((pk - 2.1) / .5));
          const crackX = f.auto ? f.rowX : f.landX, crackD = f.auto ? 1 : d; // v57.00: the auto crack races left->right across the centred row
          ctx.save();
          ctx.globalAlpha = Math.max(.22, alpha);
          ctx.beginPath();
          if (crackD > 0) ctx.rect(crackX, f.gy - 60, drawn, 70); else ctx.rect(crackX - drawn, f.gy - 60, drawn, 70);
          ctx.clip();
          for (let i = 0; i * 470 < f.rowLen + 470; i++) {
            const vv = hash1(i + 29 + f.seed), segH = 470 * (SPR.crackLine[1] / SPR.crackLine[0]) * (.9 + .2 * vv);
            ctx.save(); ctx.translate(crackX + crackD * i * 470 + crackD * 235, f.gy - segH + 8 + sink + vv * 3 - 1.5); if ((d < 0) !== (i % 2 === 0)) ctx.scale(-1, 1);
            ctx.drawImage(GLACIER.crackLine, -245, 0, 490, segH); ctx.restore();
          }
          ctx.restore();
        }
      }
      for (const f of fx) if (f.kind === 'd') drawDSheet(f);
      drawBuffBack();
      water.drawWet(ctx);
      // Tier VII: aurora band behind a tall live X surface (never behind the settling wake)
      const live = fx.find(f => f.kind === 'x' && !f.ended && f.surf && water.patches.includes(f.surf));
      if (live && live.tierN >= 7 && patchMaxY(live.surf) > 170 && GLACIER.auroraBand.naturalWidth) {
        ctx.save(); ctx.globalAlpha = .15;
        ctx.drawImage(GLACIER.auroraBand, live.surf.x0, live.gy - patchMaxY(live.surf) - 60, live.surf.x1 - live.surf.x0, 126);
        ctx.restore();
      }
      for (const p of water.patches) water.drawPatch(ctx, p, p.surf ? .97 : .95, p.stops);
      water.drawRipples(ctx);
      return;
    }
    for (const f of fx) if (f.kind === 'd') drawDFront(f);
    drawBuffFront();
    // V: water mark on the locked target (hidden while the Judgment column is up)
    if (vmark && vmark.target && g.enemies.includes(vmark.target) && GLACIER.foam.naturalWidth) {
      const colUp = fx.some(f => f.kind === 'v' && f.pvStage === 2 && t - f.start < (f.tierN >= 6 ? 1.15 : .9) * f.k);
      if (!colUp) {
        const m = vmark.target, w = (m.w + 46) * (1 + .18 * (vmark.pulse / .3));
        ctx.save(); ctx.globalAlpha = .92; ctx.drawImage(GLACIER.foam, m.x - w / 2, vmark.gy - 13, w, 20); ctx.restore();
      }
    }
    for (const f of fx) {
      if (f.kind === 'v') {
        const age = t - f.start, k = f.k, ts = f.ts, m = f.target;
        if (f.flipFx && t - f.flipFx.at < .18 && GLACIER.flipper.naturalWidth && g.enemies.includes(m)) { // flipper strike + impact accent
          const u = (t - f.flipFx.at) / .18, s = 118 * f.flipFx.scale * (0.7 + 0.3 * ts);
          ctx.save(); ctx.globalAlpha = .95 * (1 - u * .4); ctx.translate(m.x + f.flipFx.side * (m.w / 2 + 16), f.gy - 64); ctx.scale(f.flipFx.side, 1); ctx.rotate(-.5 + u * .9);
          ctx.drawImage(GLACIER.flipper, -s / 2, -s * .49, s, s * (SPR.flipper[1] / SPR.flipper[0])); ctx.restore();
          if (t - f.flipFx.at < .12 && GLACIER.impact.naturalWidth) { ctx.save(); ctx.globalAlpha = .8 * (1 - (t - f.flipFx.at) / .12); ctx.drawImage(GLACIER.impact, m.x - 45 * ts, f.gy - 96 * ts, 90 * ts, 78 * ts); ctx.restore(); }
        }
        if (f.pvStage === 2 && g.enemies.includes(m)) { // the living water column
          const shatterAt = (f.tierN >= 6 ? 1.15 : .9) * k;
          if (age < shatterAt && GLACIER.waterCol.naturalWidth) {
            const surge = out(sat(age / (.14 * k))), sc = (f.emp ? 1.25 : 1) * (.72 + .28 * surge);
            let ew = (m.w + 46) * sc, eh = (m.w * 1.1 + 32) * sc * (.35 + .65 * surge);
            if (f.tierN >= 6) { const pk = sat(((age / k) - .5) / .65); ew *= 1 + .05 * pk; eh *= 1 - .07 * pk; }
            const img = GLACIER.waterCol, SEG = 14;
            for (let layer = 0; layer < 2; layer++) {
              ctx.save(); ctx.globalAlpha = layer ? .42 : .96;
              for (let i = 0; i < SEG; i++) {
                const v = i / SEG, prof = .86 + .16 * Math.sin(v * PI * .85) + (v < .10 ? (0.10 - v) * 2.6 * .14 : 0) + (v > .90 ? (v - .90) * 2.2 * .14 : 0);
                const rip = .045 * Math.sin(v * 23 + (layer ? 3 : 0) + t * 4) * ew * .1;
                const sw = ew * prof * (layer ? 1.02 : 1.30), sh = eh / SEG + 1;
                const sy = (1 - v - 1 / SEG) * img.naturalHeight + (layer ? (t * 60) % (img.naturalHeight * .16) : (t * 100) % (img.naturalHeight * .16));
                ctx.drawImage(img, 0, clamp(sy, 0, img.naturalHeight - img.naturalHeight / SEG), img.naturalWidth, img.naturalHeight / SEG, m.x - sw / 2 + rip, f.gy - eh + v * eh, sw, sh);
              }
              ctx.restore();
            }
            for (let j = 0; j < 6; j++) { // crown droplets on individual ballistic cycles
              const cyc = ((t * 1000 + j * 173) % 640) / 640, dx = Math.sin(j * 2.4) * ew * .3, dy = -cyc * 46 + cyc * cyc * 60;
              if (GLACIER.dropTex.naturalWidth) { ctx.save(); ctx.globalAlpha = .8 * (1 - cyc * .5); ctx.drawImage(GLACIER.dropTex, m.x + dx - 5, f.gy - eh + dy, 10, 30); ctx.restore(); }
            }
          }
        }
        if (f.burstFx && t - f.burstFx.at < .52) { // burst: crown splash + expanding ring (ringTex plate)
          const u = (t - f.burstFx.at) / .52, bw = f.burstFx.w;
          if (GLACIER.crown.naturalWidth) { ctx.save(); ctx.globalAlpha = .95 * (1 - u); ctx.drawImage(GLACIER.crown, f.burstFx.x - bw / 2, f.burstFx.gy - bw * (SPR.crown[1] / SPR.crown[0]) * (0.4 + 0.6 * u), bw, bw * (SPR.crown[1] / SPR.crown[0])); ctx.restore(); }
          if (t - f.burstFx.at < .45 && GLACIER.ringTex.naturalWidth) {
            const ru = (t - f.burstFx.at) / .45, rr = f.burstFx.ringR * (1 - (1 - ru) ** 3);
            ctx.save(); ctx.globalAlpha = .85 * (1 - ru); if (f.burstFx.aurora) ctx.globalCompositeOperation = 'lighter';
            ctx.drawImage(GLACIER.ringTex, f.burstFx.x - rr, f.burstFx.gy - Math.min(rr * .30 + 10, 210) - 8, rr * 2, Math.min(rr * .30 + 10, 210) * (SPR.ringTex[1] / SPR.ringTex[0]) + 16); ctx.restore();
          }
        }
        continue;
      }
      if (f.kind === 'b') {
        const age = t - f.start, k = f.k, d = f.dir, ts = f.ts, form = BFORM[f.tierN];
        // pre-cues: each column's form tip breaks the surface 135ms before it erupts
        for (let ci = 0; ci < f.cols; ci++) {
          if (f.colDone.has(ci)) continue;
          const spawnT = (B_LAND + (ci + .5) * f.colW / (B_SWEEP_V * 1000)) * k, cueAge = age - (spawnT - .135 * k);
          if (cueAge < 0 || cueAge > .135 * k) continue;
          const art = GLACIER[form.form]; if (!art.naturalWidth) continue;
          const cx = f.auto ? f.rowX + (ci + .5) * f.colW : f.landX + d * (ci + .5) * f.colW, q = out(cueAge / (.135 * k)), tremble = Math.sin(cueAge * 850) * 1.1 * q;
          ctx.save(); ctx.beginPath(); ctx.rect(cx - form.fw / 2 - 4, f.gy - form.fh * .16 * q - 2, form.fw + 8, form.fh * .16 * q + 4); ctx.clip();
          ctx.drawImage(art, 0, 0, art.naturalWidth, art.naturalHeight * .3, cx - form.fw / 2 + tremble, f.gy - form.fh, form.fw, form.fh);
          ctx.restore();
        }
        if (f.crownFx && t - f.crownFx.at < .56 && GLACIER.crown.naturalWidth) { // landing crown splash
          const u = (t - f.crownFx.at) / .56, w = 250 * ts * out(Math.min(1, (t - f.crownFx.at) / .15));
          ctx.save(); ctx.globalAlpha = .95 * (1 - u); ctx.drawImage(GLACIER.crown, f.landX - w / 2, f.gy - w * (SPR.crown[1] / SPR.crown[0]), w, w * (SPR.crown[1] / SPR.crown[0])); ctx.restore();
          if (GLACIER.snow.naturalWidth) { const sw2 = (f.tierN >= 4 ? 300 : 210) * ts; ctx.save(); ctx.globalAlpha = .6 * (1 - u); ctx.drawImage(GLACIER.snow, f.landX - sw2 / 2, f.gy - 40, sw2, 36); ctx.restore(); }
        }
        for (const wfx of f.webs) if (t - wfx.at < .18 && GLACIER.crackWeb.naturalWidth) { // Tier VI+ fracture webs strike in
          const u = (t - wfx.at) / .18;
          ctx.save(); ctx.globalAlpha = .27 + .48 * u; ctx.translate(wfx.cx, f.gy); ctx.scale(.94 + .06 * u, .94 + .06 * u);
          ctx.drawImage(GLACIER.crackWeb, -(f.colW + 36) / 2, -196, f.colW + 36, 196); ctx.restore();
        }
        for (const gz of f.geysers) { // eruption bodies, freeze crawls, standing forms, ridge slices
          const life = t - gz.born, body = GLACIER[form.body];
          const finalSpan = f.tierN >= 7 ? {from: Math.floor(Math.ceil((f.phases - 1) * f.linesN / f.phases) * f.cols / f.linesN)} : null;
          if (gz.ridge) {
            if (!f.ridgeShattered && GLACIER.ridgeGlacier.naturalWidth) {
              const n = f.cols - finalSpan.from, img = GLACIER.ridgeGlacier;
              ctx.drawImage(img, (gz.ci - finalSpan.from) / n * img.naturalWidth, 0, img.naturalWidth / n, img.naturalHeight, gz.cx - f.colW / 2, f.gy - 185, f.colW + 1, 185);
            }
            continue;
          }
          if (!f.auto && life < .62 && body.naturalWidth) { // clip-rise emergence, then slump/drain — v57.00: skipped on the auto path (the water jet before the ice is removed)
            const rise = life < .125 ? 1 + 2.70158 * ((life / .125) ** 1.3 - 1) ** 3 + 1.70158 * ((life / .125) ** 1.3 - 1) ** 2 : 1;
            let sinkK = 0;
            if (gz.freeze && life >= .43) sinkK = sat((life - .43) / .09);
            else if (!gz.freeze && life >= .47) sinkK = sat((life - .47) / .15);
            ctx.save(); ctx.beginPath(); ctx.rect(gz.cx - form.bw / 2, f.gy - form.bh, form.bw, form.bh); ctx.clip();
            ctx.globalAlpha = gz.freeze && life >= .43 ? 1 - sinkK : 1;
            ctx.drawImage(body, gz.cx - form.bw / 2, f.gy - form.bh + (1 - Math.max(0, rise)) * form.bh + sinkK * form.bh * .55, form.bw, form.bh);
            ctx.restore();
          }
          if (gz.freeze && !gz.shattered) { // freeze crawl reveals the form base->tip inside the column, then it stands
            const art = GLACIER[form.form];
            if (art.naturalWidth && (f.auto ? life >= 0 : life >= .23)) {
              const frz = f.auto ? sat(life / .2) : sat((life - .23) / .2); // v57.00: on the auto path the ice form reveals from the eruption moment — no water phase precedes it
              ctx.save(); ctx.beginPath(); ctx.rect(gz.cx - form.fw / 2, f.gy - form.fh * frz, form.fw, form.fh * frz); ctx.clip();
              ctx.drawImage(art, gz.cx - form.fw / 2, f.gy - form.fh, form.fw, form.fh); ctx.restore();
              if (frz < 1 && GLACIER.glintTex.naturalWidth) { ctx.save(); ctx.globalAlpha = .9 * (1 - frz); ctx.drawImage(GLACIER.glintTex, gz.cx - form.fw / 2, f.gy - form.fh * frz - 3, form.fw, 6); ctx.restore(); }
            }
          }
          if (f.tierN === 4 && life >= .47 && life < 1.47 && GLACIER.snow.naturalWidth) { // Tier IV slush pile decal
            ctx.save(); ctx.globalAlpha = .8 * Math.min(1, (life - .47) / .15) * (life > 1.2 ? 1 - (life - 1.2) / .27 : 1);
            ctx.drawImage(GLACIER.snow, gz.cx - 95 * ts / 2, f.gy - 16, 95 * ts, 18); ctx.restore();
          }
        }
        if (f.ridgeShattered && t - f.ridgeShattered < 1.7) { // embedded shard field + aurora afterglow along the row
          const u = (t - f.ridgeShattered) / 1.7, from = Math.floor(Math.ceil((f.phases - 1) * f.linesN / f.phases) * f.cols / f.linesN);
          ctx.save(); ctx.globalAlpha = .9 * Math.min(1, (t - f.ridgeShattered) / .12) * (1 - u * .5);
          for (let ci = from; ci < f.cols; ci++) { const art = GLACIER[ci % 2 ? 'shardL' : 'shardM']; if (art.naturalWidth) ctx.drawImage(art, (f.auto ? f.rowX + (ci + .5) * f.colW : f.landX + d * (ci + .5) * f.colW) - 24, f.gy - 26 - hash1(ci * 3) * 14, 48, 44); }
          ctx.restore();
          if (t - f.ridgeShattered < 1.3 && GLACIER.auroraBand.naturalWidth) { ctx.save(); ctx.globalAlpha = .3 * (1 - (t - f.ridgeShattered) / 1.3); ctx.drawImage(GLACIER.auroraBand, Math.min(f.landX, f.landX + d * f.rowLen), f.gy - 150, f.rowLen, 90); ctx.restore(); }
        }
        for (const sh of f.shards) { // ballistic shard ejecta
          const age2 = t - sh.at; if (age2 < 0 || age2 > .55) continue;
          const art = GLACIER[sh.art]; if (!art.naturalWidth) continue;
          const x = sh.x + sh.vx * age2, y = sh.y + sh.vy * age2 + 620 * age2 * age2;
          ctx.save(); ctx.globalAlpha = 1 - age2 / .55; ctx.translate(x, y); ctx.rotate(sh.rot + age2 * 4);
          ctx.drawImage(art, -14, -13, 28, 26); ctx.restore();
        }
        continue;
      }
      if (f.kind === 'x' && f.breakFx && t - f.breakFx.at < .3 && GLACIER.snow.naturalWidth) { // doBreak white spray puff
        const u = (t - f.breakFx.at) / .3;
        ctx.save(); ctx.globalAlpha = .55 * (1 - u); ctx.translate(f.breakFx.x, f.gy - 26);
        ctx.drawImage(GLACIER.snow, -46 - 20 * u, -40 - 14 * u, 92 + 40 * u, 84 + 28 * u); ctx.restore();
      }
      if (f.kind !== 'z') continue;
      const age = t - f.start, k = f.k, d = f.dir, ts = f.ts;
      if (f.stage <= 1) drawSwing(f);
      else if (f.stage === 2) {
        if (GLACIER.snowTrailTex.naturalWidth && age > .11 * k && age < 1.1 * k) {
          ctx.save(); ctx.globalAlpha = .30 * (1 - sat((age - .11 * k) / k));
          const x0 = Math.min(f.x, player.x), x1 = Math.max(f.x, player.x);
          if (x1 - x0 > 8) ctx.drawImage(GLACIER.snowTrailTex, x0, f.gy - 12, x1 - x0, 12);
          ctx.restore();
        }
        if (age >= .81 * k && age < .81 * k + .3 && GLACIER.cone.naturalWidth) {
          const u = (age - .81 * k) / .3, lx = f.x + d * 300;
          ctx.save(); ctx.globalAlpha = (1 - u) * .9; ctx.translate(lx + d * 150, f.gy); ctx.scale(d, 1);
          ctx.drawImage(GLACIER.cone, -130 * ts, -126 * ts, 260 * ts, 134 * ts); ctx.restore();
        }
      } else if (f.stage === 3 && f.tierN >= 4 && age > .56 * k && age < .95 * k && GLACIER.frostrim.naturalWidth) {
        const u = sat((age - .56 * k) / (.39 * k));
        ctx.save(); ctx.globalAlpha = .5 * (1 - u * .35); ctx.translate(f.cx2, f.gy + 5); ctx.scale(d, 1);
        ctx.drawImage(GLACIER.frostrim, -54 * ts, -42 * ts, 108 * ts, 42 * ts); ctx.restore();
      }
    }
    water.drawDrops(ctx);
  }
  function pose(c, h) {
    const popF = fx.findLast(a => a.i === 7 && a.ended != null && t - a.ended < C_POP); // v38.30: slide POP (180ms hop + squash) after endSurf
    if (popF) {
      const u = (t - popF.ended) / C_POP, s = Math.sin(u * PI);
      c.translate(0, h / 2 - s * 10);
      c.scale(1 + .1 * s, 1 - .08 * s);
      c.translate(0, -h / 2);
      return true;
    }
    let f = fx.findLast(a => a.start <= t && t - a.start < a.dur),
      u = f ? sat((t - f.start) / f.dur) : 0,
      scaleX = 1,
      scaleY = 1,
      rot = 0;
    if (f) {
      let pulse = Math.sin(u * PI);
      if (f.kind === 'z' && f.stage === 2) {
        const age = t - f.start, k = f.k, p = sat((age - .11 * k) / (.7 * k)), e = p < .5 ? 2 * p * p : 1 - ((-2 * p + 2) ** 2) / 2;
        if (age < .11 * k) { const q = age / (.11 * k); scaleY = 1 - .08 * q; scaleX = 1 + .08 * q; }
        else if (age < .81 * k) rot = f.dir * 2 * PI * e;
        else if (age < 1.01 * k) { const q = out((age - .81 * k) / (.2 * k)); scaleY = .86 + .14 * q; scaleX = 1.12 - .12 * q; }
        c.translate(0, h / 2 - (age >= .11 * k && age < .81 * k ? Math.abs(Math.sin(2 * PI * e)) * h * .16 : 0));
        c.scale(scaleX, scaleY); c.rotate(rot); c.translate(0, -h / 2);
        return true;
      }
      if (f.kind === 'x') { // xPoseAt: windup -> push -> peak -> release, easeInOut ramps; chain carry blends the first 130ms
        const age = t - f.start, k = f.k, P = XPOSE[f.stage], eio = q => q < .5 ? 2 * q * q : 1 - ((-2 * q + 2) ** 2) / 2;
        let sx, sy, rt;
        if (age < P[0] * k) { const q = eio(sat(age / (P[0] * k))); sx = lerp(1, P[1], q); sy = lerp(1, P[2], q); rt = lerp(0, P[3], q); }
        else if (age < P[7] * k) { const q = eio(sat((age - P[0] * k) / ((P[7] - P[0]) * k))); sx = lerp(P[1], P[4], q); sy = lerp(P[2], P[5], q); rt = lerp(P[3], P[6], q); }
        else { const q = eio(sat((age - P[7] * k) / ((P[8] - P[7]) * k))); sx = lerp(P[4], 1, q); sy = lerp(P[5], 1, q); rt = lerp(P[6], 0, q) + .02 * Math.sin((age - P[7] * k) * 9) * (1 - q); }
        if (f.carryPose && age < .13) { const q = age / .13; sx = lerp(f.carryPose.sx, sx, q); sy = lerp(f.carryPose.sy, sy, q); rt = lerp(f.carryPose.rt, rt, q); }
        f.poseNow = {sx, sy, rt};
        c.translate(0, h / 2); c.scale(sx, sy); c.rotate(f.dir * rt); c.translate(0, -h / 2);
        return true;
      }
      if (f.kind === 'v') { // strike poses peak on each contact; Tier VI+ Judgment adds the lean-in press
        const age = t - f.start, k = f.k;
        let ox = 0;
        if (f.pvStage === 2 && f.tierN >= 6) { const pk = sat(((age / k) - .5) / .36) * (age / k > .86 ? 1 - sat(((age / k) - .86) / .12) : 1); ox = f.dir * 12 * pk; }
        const contacts = f.pvStage === 0 ? V_STRIKES0 : f.pvStage === 1 ? Array.from({length: V_LINES(1, f.tierN)}, (_, j) => .3 + .11 * j) : [.14];
        let pulse = 0; for (const ct of contacts) pulse = Math.max(pulse, Math.max(0, 1 - Math.abs(age / k - ct) / .09));
        c.translate(ox, h / 2); c.scale(1 + .07 * pulse, 1 - .05 * pulse); c.translate(0, -h / 2);
        return true;
      }
      if (f.kind === 'a') { // Cold Cold cast: rear-back anticipation, then the exhale lean eases out
        const age = t - f.start, k = f.k;
        let rt = 0, sy = 1;
        if (age < .18 * k) { const q = sat(age / (.18 * k)); rt = -.07 * q; sy = 1 + .03 * q; }
        else if (age < .48 * k) { const q = (age - .18 * k) / (.3 * k); rt = -.07 * (1 - q); sy = 1 + .03 * (1 - q); }
        c.translate(0, h / 2); c.scale(2 - sy, sy); c.rotate(f.dir * rt); c.translate(0, -h / 2);
        return true;
      }
      if (f.kind === 's') { // Hehe Cold cast: crouch-and-rise as the plates rear up behind him
        const age = t - f.start, k = f.k, q = sat(age / (.5 * k));
        c.translate(0, h / 2); c.scale(1 + .06 * q, 1 - .05 * q); c.translate(0, -h / 2);
        return true;
      }
      if (f.kind === 'd') { // Seafood ByeBye: leap to the meeting height, hang, ride the food down, settle squash
        const age = t - f.start, k = f.k, ts = f.ts, asec = age / k;
        let lift = 0, rt = 0, sx = 1, sy = 1;
        if (asec < .5) lift = 120 * ts * out(asec / .5);
        else if (asec < 1.5) lift = 120 * ts + Math.sin(t * 3.1) * 4;
        else if (asec < D_SLAM) lift = 120 * ts * (1 - (sat((asec - 1.5) / .45)) ** 2);
        if (asec >= D_BREACH && asec < D_SLAM) rt = dFoodRot(asec) * .5;
        else if (asec < D_BREACH) rt = -.1 * sat(asec / D_BREACH);
        if (asec >= D_SLAM && asec < D_SETTLE) { const q = Math.sin(sat((asec - D_SLAM) / (D_SETTLE - D_SLAM)) * PI); sx = 1 + .12 * q; sy = 1 - .18 * q; }
        if (asec >= D_SETTLE) return false;
        c.translate(0, -lift);
        c.translate(0, h / 2); c.scale(sx, sy); c.rotate(f.dir * rt); c.translate(0, -h / 2);
        return true;
      }
      if (f.kind === 'b') { // anticipation crouch -> somersault (rotation locked to leap progress) -> settle squash
        const age = t - f.start, k = f.k;
        if (age < .35 * k) { const q = sat(age / (.35 * k)); c.translate(0, h / 2); c.scale(1 + .08 * q, 1 - .12 * q); c.translate(0, -h / 2); return true; }
        if (age < .9 * k) { const p = sat((age - .35 * k) / (.55 * k)), e = p < .5 ? 2 * p * p : 1 - ((-2 * p + 2) ** 2) / 2; c.translate(0, h / 2); c.rotate(f.dir * B_TABLE(f.tierN).rolls * 2 * PI * e); c.translate(0, -h / 2); return true; }
        if (age < 1.1 * k) { const q = sat((age - .9 * k) / (.2 * k)); c.translate(0, h / 2); c.scale(1 + .18 * (1 - q), .82 + .18 * q); c.translate(0, -h / 2); return true; }
        return false;
      }
      if (f.i === 0) {
        let pose = basicPose(f, u);
        scaleX = pose.sx;
        scaleY = pose.sy;
        rot = pose.rot;
      } else if (f.i === 2 || f.i === 1) {
        let anticipate = Math.sin(Math.min(1, u / .28) * PI),
          release = Math.sin(sat((u - .19) / .66) * PI);
        scaleX = 1 - .10 * anticipate + .19 * release;
        scaleY = 1 + .07 * anticipate - .13 * release;
        rot = player.dir * (.065 * anticipate - .095 * release);
      }
      if (f.i === 7) {
        // v38.30 Pengu Slide pose: TIP pitches nose-down -0.20 -> +0.02 rad
        // (easeInOut, belly settling onto the forming patch); SLIDE holds
        // +0.02 with a gentle bob.
        const age = t - f.start;
        if (age < C_TIP) {
          const q = sat(age / C_TIP), e = q < .5 ? 2 * q * q : 1 - ((-2 * q + 2) ** 2) / 2;
          rot = lerp(-.20, .02, e);
          scaleX = 1;
          scaleY = 1;
        } else {
          rot = .02 + .01 * Math.sin(t * 9);
          scaleX = 1.02;
          scaleY = .99;
        }
      }
      if (f.i === 3 || f.i === 6) {
        let hit = f.i === 3 ? .43 : .57;
        let k = Math.max(0, 1 - Math.abs(u - hit) * 11);
        scaleY = 1 - .21 * k;
        scaleX = 1 + .17 * k;
      }
    }
    if (!f) return false;
    c.translate(0, h / 2 - (f.i === 7 ? 19 + f.tier * 4 + Math.sin(t * 9) * 2 : 0));
    c.scale(scaleX, scaleY);
    c.rotate(rot * player.dir);
    c.translate(0, -h / 2);
    return true;
  }
  return {
    cast,
    autoB: () => cast(2, {}, true),
    before,
    after,
    pose,
    hit,
    get effects() {
      return fx;
    },
    get momentum() {
      return momentum;
    },
    get guardCracks() {
      return sCracks;
    },
    comboStage(slot) {
      const i = slots.indexOf(slot),
        c = i >= 0 && i < 3 ? combo[i] : null;
      return c ? (g.time > c.expires ? 1 : c.stage + 1) : 0;
    },
    get surfing() {
      return action?.i === 7;
    },
    get slamming() {
      return action?.i === 3 || action?.i === 6;
    },
    get waterCount() {
      return waterCells.size + waterTracks.size + waterDrops.length;
    },
    release() {
      t = g.time;
      endSurf(action);
    },
    update(dt) {
      t = g.time;
      updateFluid(dt);
      water.step(dt);
      zTick();
      xTick();
      bTick();
      dTick();
      // v38.30 buff/slide bookkeeping: cast beats, expiry transitions, crust, idle motes, transient cleanup
      for (const f of fx) {
        if (f.kind === 'a' && !f.breathDone && t - f.start >= .18 * f.k) { // frosty exhale beat (180-480ms window)
          f.breathDone = true;
          f.breathFx = {at: t};
          for (let j = 0; j < 10; j++) water.spawnDrop(player.x + f.dir * (80 + rnd(j, f.seed) * 130), player.y - 46, player.y, f.dir * (10 + rnd(j, 3) * 30), -6 - rnd(j, 5) * 26, 1.2 + rnd(j, 7) * 1.2, .95 + rnd(j, 11) * .35);
          if (f.tierN >= 5) for (let j = 0; j < 3; j++) aChips.push({x: player.x + f.dir * 120, y: player.y - 50, vx: f.dir * (40 + rnd(j, 3) * 60), vy: -40 - rnd(j, 5) * 50, at: t, art: 'shardS', rot: rnd(j, 7) * 3});
        }
        if (f.kind === 's' && !f.rimDone && t - f.start >= .5 * f.k) { f.rimDone = true; f.rimFx = {at: t}; }
      }
      for (let j = 0; j < 2; j++) { if (prevBoosts[j] > 0 && s.boosts[j] <= 0) onBuffExpire(j); prevBoosts[j] = s.boosts[j]; }
      aCrust += ((activeBuff(0) ? 1 : 0) - aCrust) * Math.min(1, dt * 5);
      if (Math.abs(aCrust - (activeBuff(0) ? 1 : 0)) < .02) aCrust = activeBuff(0) ? 1 : 0;
      if (activeBuff(0) && Math.random() < dt * 6 && aMotes.length < 10) aMotes.push({x: player.x + (Math.random() - .5) * 260 * tsOf(level), y: player.y - 8 - Math.random() * 26, at: t, aur: tierOf(level) >= 7});
      aMotes = aMotes.filter(m => t - m.at < 1.2);
      aChips = aChips.filter(c => t - c.at < .6);
      sChips = sChips.filter(c => t - c.at < .6);
      spiritMotes = spiritMotes.filter(m => t - m.at < .48);
      guardFx = guardFx.filter(o => t - o.at < .32);
      shedFx = shedFx.filter(o => t - o.at < .36);
      { const seal = CRACK_SEAL(tierOf(level)); sCracks = sCracks.filter(c => t - c.at < seal.delay + seal.dur); }
      if (cRemnant && t - cRemnant.at >= C_MELT) cRemnant = null;
      if (vmark) { // the water mark disperses when the chain window lapses with no V cast live
        vmark.pulse = Math.max(0, vmark.pulse - dt);
        if (!fx.some(f => f.kind === 'v') && t > combo[2].expires) disperseVMark();
      }
      if (t - wetFeedAt > .12) { wetFeedAt = t; for (const p of water.patches) water.addWet(p.x0, p.x1, p.gy); }
      fx = fx.filter(f => t - f.start < f.life);
      particles = particles.filter(p => t - p.start < p.life);
    },
    background(c, v) {
      ctx = c;
      cam = v.left;
      top = v.top;
      W = 1348;
      H = 758;
      // v38.31: the D scenery plates are retired — Tier VII draws the
      // auroraSky plate anchored to the slam point (sky above the cast
      // ground line), with a sin envelope over the cast.
      const f = fx.findLast(x => x.kind === 'd');
      if (f && f.tierN >= 7 && GLACIER.auroraSky.naturalWidth) {
        const age = g.time - f.start, u = clamp(age / ((D_DUR + .3) * f.k), 0, 1);
        const w2 = 2 * f.rangeD * f.ts, h2 = w2 * (SPR.auroraSky[1] / SPR.auroraSky[0]);
        c.save();
        c.globalAlpha = .88 * Math.sin(PI * u);
        // Ulti centring (xxRome, 2026-12-26): the plate's player line
        // (f.gy) sits at 70% from its top / 30% from its bottom.
        c.translate(f.slamX - w2 / 2 + Math.sin(age * .1) * 12, f.gy - h2 * .7);
        c.drawImage(GLACIER.auroraSky, 0, 0, w2, h2);
        c.restore();
      }
      W = v.width;
      H = v.height;
    },
    paint(c, back) {
      ctx = c;
      c.save();
      if (back) {
        drawGroundWater();
        drawFluidTrails();
        paintPack(true);
        if (momentum) aura();
        // v38.30: the generic gold/guard auras are retired for Pengu — the
        // pack A ring/field and S shell render in paintPack instead.
      } else {
        for (const f of fx) drawFX(f);
        paintPack(false);
        drawParticles();
        drawFallingWater();
      }
      c.restore();
    },
    reset() {
      combo = Array.from({
        length: 3
      }, () => ({
        stage: 0,
        expires: -1
      }));
      action = null;
      fx = [];
      particles = [];
      momentum = spirit = 0;
      vmark = null;
      lastSurf = null;
      aBuffStart = aExpireAt = sExpireAt = sVeinFlashAt = sShudderAt = -Infinity;
      aCrust = 0;
      aChips = [];
      spiritMotes = [];
      aMotes = [];
      shedFx = [];
      guardFx = [];
      sCracks = [];
      sChips = [];
      prevBoosts = [0, 0];
      cRemnant = null;
      cWakePatch = null;
      water.clear();
      clearFluid();
      g.events = g.events.filter(e => e.kind !== 'pengu');
      s.boosts.fill(0);
      for (const m of g.enemies) delete m.tidalResist;
    }
  };
}
