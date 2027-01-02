import { COMBO_RESET_SECONDS } from '../progression/tiers.js';
import { nativeSpell } from '../progression/progression.js';
import { tierOf, comboStepsForTier } from '../progression/tiers.js';
import { mobility } from '../progression/classes.js';
import { sweep, land } from './skill-motion.js';
import { obstructed } from './projectiles.js';
import { displaceMob } from './mob-movement.js';
import { SKILLS as AHPEN_NUMBERS } from '../skill-numbers/ahpen.js';
import { hitY } from '../world/plane.js';
// v52.02: D's cast lock and the V stream clock factors live in the
// numbers file (skill-numbers/ahpen.js) — read them from there only.
const AHPEN_D_LOCK = AHPEN_NUMBERS['5'].CAST_LOCK,
  AHPEN_V_STREAM = AHPEN_NUMBERS['1'].STREAM,
  // v58.08: V's trapezoid widths live in the numbers file too (Ah
  // Nine's trapNear/trapFar at 100%, stage-row indexed like hers).
  AHPEN_V_TRAP_NEAR = AHPEN_NUMBERS['1'].trapNear,
  AHPEN_V_TRAP_FAR = AHPEN_NUMBERS['1'].trapFar;
// v52.03: X/B/D effect lifetimes (rain life, wash tick schedule, barrage
// duration/life) live in the numbers file too (EFFECTS fields).
const AHPEN_X_FX = AHPEN_NUMBERS['0'].EFFECTS,
  AHPEN_B_FX = AHPEN_NUMBERS['2'].EFFECTS,
  AHPEN_D_FX = AHPEN_NUMBERS['5'].EFFECTS;
const Image = globalThis.Image ?? class {},
  TAU = Math.PI * 2,
  artCache = new Map(),
  slots = [6, 0, 1, 2, 3, 4, 5, 7];
const clamp = (n, a, b) => Math.max(a, Math.min(b, n)),
  mix = (a, b, u) => a + (b - a) * u,
  smooth = u => {
    u = clamp(u, 0, 1);
    return u * u * (3 - 2 * u);
  },
  phase = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
const keys = ['z', 'x', 'v', 'b', 'a', 's', 'd', 'c'],
  unlocks = [1, 10, 20, 20, 20, 30, 60, 10];
/* v36.10: no kit body override — Ah Pen renders from the canonical
   characters/bodies/p0.webp like every other PenPen. The old kit copy
   (skills/ahpen/ahpen.webp) had a corrupted bottom strip. PenPen models
   are never to be overridden by skill kits (xxRome's standing rule). */
const bananaSprite = new Image();
bananaSprite.src = new URL('../../assets/skills/ahpen/sacred-banana.png', import.meta.url).href;
const avoSprite = new Image(); // protected repo asset (D's avocado rain item)
avoSprite.src = new URL('../../assets/effects/moves/avo.webp', import.meta.url).href;
// D's family cast (v37.13): Pen Ah's sprite is the canonical p1 body —
// the repo's family-penah.webp copy is undecodable and must not be used.
// The old tropical plantation backdrop is gone (Bedroom Barrage, §9).
const familySprites = [new URL('../../assets/skills/ahpen/family-ahpen.webp', import.meta.url).href, new URL('../../assets/characters/bodies/p1.webp', import.meta.url).href, new URL('../../assets/skills/ahpen/family-kujipen.webp', import.meta.url).href, new URL('../../assets/skills/penah/family-scoopen-p3.webp', import.meta.url).href].map(src => {
  let im = new Image();
  im.src = src;
  return im;
});
/* v37.10 (Ah Pen pack): generated runtime sprites from the approved
   preview — bows per tier, the tier-VII portal, the X cloud ladder and the
   shared FX set. Protected sprites (p0, sacred banana, family) keep loading
   from their repo paths above; nothing here re-encodes them. */
const SPR = {};
for (const [n, u] of Object.entries({
  bow1: new URL('../../assets/skills/ahpen/bow1.webp', import.meta.url).href,
  bow2: new URL('../../assets/skills/ahpen/bow2.webp', import.meta.url).href,
  bow3: new URL('../../assets/skills/ahpen/bow3.webp', import.meta.url).href,
  bow4: new URL('../../assets/skills/ahpen/bow4.webp', import.meta.url).href,
  bow5: new URL('../../assets/skills/ahpen/bow5.webp', import.meta.url).href,
  bow6: new URL('../../assets/skills/ahpen/bow6.webp', import.meta.url).href,
  bow7: new URL('../../assets/skills/ahpen/bow7.webp', import.meta.url).href,
  portal: new URL('../../assets/skills/ahpen/portal.webp', import.meta.url).href,
  cloud1: new URL('../../assets/skills/ahpen/cloud1.webp', import.meta.url).href,
  cloud2: new URL('../../assets/skills/ahpen/cloud2.webp', import.meta.url).href,
  cloud3: new URL('../../assets/skills/ahpen/cloud3.webp', import.meta.url).href,
  cloud4: new URL('../../assets/skills/ahpen/cloud4.webp', import.meta.url).href,
  cloud5: new URL('../../assets/skills/ahpen/cloud5.webp', import.meta.url).href,
  cloud6: new URL('../../assets/skills/ahpen/cloud6.webp', import.meta.url).href,
  cloud7: new URL('../../assets/skills/ahpen/cloud7.webp', import.meta.url).href,
  'fx-streak': new URL('../../assets/skills/ahpen/fx-streak.webp', import.meta.url).href,
  'fx-headglow': new URL('../../assets/skills/ahpen/fx-headglow.webp', import.meta.url).href,
  'fx-burst': new URL('../../assets/skills/ahpen/fx-burst.webp', import.meta.url).href,
  'fx-shard': new URL('../../assets/skills/ahpen/fx-shard.webp', import.meta.url).href,
  'fx-glow': new URL('../../assets/skills/ahpen/fx-glow.webp', import.meta.url).href,
  'fx-mote': new URL('../../assets/skills/ahpen/fx-mote.webp', import.meta.url).href,
  'fx-spark': new URL('../../assets/skills/ahpen/fx-spark.webp', import.meta.url).href,
  'fx-dust': new URL('../../assets/skills/ahpen/fx-dust.webp', import.meta.url).href,
  'fx-wind': new URL('../../assets/skills/ahpen/fx-wind.webp', import.meta.url).href,
  'fx-flash': new URL('../../assets/skills/ahpen/fx-flash.webp', import.meta.url).href,
  'fx-decal': new URL('../../assets/skills/ahpen/fx-decal.webp', import.meta.url).href,
  'fx-swirl': new URL('../../assets/skills/ahpen/fx-swirl.webp', import.meta.url).href,
  'wash-pail': new URL('../../assets/skills/ahpen/wash-pail.webp', import.meta.url).href,
  'wash-small': new URL('../../assets/skills/ahpen/wash-small.webp', import.meta.url).href,
  'wash-small-glass': new URL('../../assets/skills/ahpen/wash-small-glass.webp', import.meta.url).href,
  'wash-big': new URL('../../assets/skills/ahpen/wash-big.webp', import.meta.url).href,
  'wash-big-glass': new URL('../../assets/skills/ahpen/wash-big-glass.webp', import.meta.url).href,
  'wash-ind': new URL('../../assets/skills/ahpen/wash-ind.webp', import.meta.url).href,
  'wash-ind-glass': new URL('../../assets/skills/ahpen/wash-ind-glass.webp', import.meta.url).href,
  'fx-bubble1': new URL('../../assets/skills/ahpen/fx-bubble1.webp', import.meta.url).href,
  'fx-bubble2': new URL('../../assets/skills/ahpen/fx-bubble2.webp', import.meta.url).href,
  'fx-bubble3': new URL('../../assets/skills/ahpen/fx-bubble3.webp', import.meta.url).href,
  'fx-bubble4': new URL('../../assets/skills/ahpen/fx-bubble4.webp', import.meta.url).href,
  'fx-jet': new URL('../../assets/skills/ahpen/fx-jet.webp', import.meta.url).href,
  'fx-drop': new URL('../../assets/skills/ahpen/fx-drop.webp', import.meta.url).href,
  'fx-mist': new URL('../../assets/skills/ahpen/fx-mist.webp', import.meta.url).href,
  'fx-splash': new URL('../../assets/skills/ahpen/fx-splash.webp', import.meta.url).href,
  'fx-suds': new URL('../../assets/skills/ahpen/fx-suds.webp', import.meta.url).href,
  'human-idle': new URL('../../assets/skills/ahpen/human-idle.webp', import.meta.url).href,
  'human-walk': new URL('../../assets/skills/ahpen/human-walk.webp', import.meta.url).href,
  'human-smack': new URL('../../assets/skills/ahpen/human-smack.webp', import.meta.url).href,
  'human-spray': new URL('../../assets/skills/ahpen/human-spray.webp', import.meta.url).href,
  'girl-idle': new URL('../../assets/skills/ahpen/girl-idle.webp', import.meta.url).href,
  'girl-walk': new URL('../../assets/skills/ahpen/girl-walk.webp', import.meta.url).href,
  'girl-smack': new URL('../../assets/skills/ahpen/girl-smack.webp', import.meta.url).href,
  'girl-throw': new URL('../../assets/skills/ahpen/girl-throw.webp', import.meta.url).href,
  'sum-iphone': new URL('../../assets/skills/ahpen/sum-iphone.webp', import.meta.url).href,
  'sum-thinkpad': new URL('../../assets/skills/ahpen/sum-thinkpad.webp', import.meta.url).href,
  'sum-snaredrum': new URL('../../assets/skills/ahpen/sum-snaredrum.webp', import.meta.url).href,
  'sum-drumset': new URL('../../assets/skills/ahpen/sum-drumset.webp', import.meta.url).href,
  'sum-cymbal': new URL('../../assets/skills/ahpen/sum-cymbal.webp', import.meta.url).href,
  'sum-snare': new URL('../../assets/skills/ahpen/sum-snare.webp', import.meta.url).href,
  'sum-hihat': new URL('../../assets/skills/ahpen/sum-hihat.webp', import.meta.url).href,
  'aid-bigplaster': new URL('../../assets/skills/ahpen/aid-bigplaster.webp', import.meta.url).href,
  'aid-bigbandage': new URL('../../assets/skills/ahpen/aid-bigbandage.webp', import.meta.url).href,
  'aid-bigsyringe': new URL('../../assets/skills/ahpen/aid-bigsyringe.webp', import.meta.url).href,
  'aid-monitor': new URL('../../assets/skills/ahpen/aid-monitor.webp', import.meta.url).href,
  'aid-bed': new URL('../../assets/skills/ahpen/aid-bed.webp', import.meta.url).href,
  keycap1: new URL('../../assets/skills/ahpen/keycap1.webp', import.meta.url).href,
  keycap2: new URL('../../assets/skills/ahpen/keycap2.webp', import.meta.url).href,
  keycap3: new URL('../../assets/skills/ahpen/keycap3.webp', import.meta.url).href,
  bedroom: new URL('../../assets/skills/ahpen/bedroom.webp', import.meta.url).href,
  'item-pillow': new URL('../../assets/skills/ahpen/item-pillow.webp', import.meta.url).href,
  'item-slipper': new URL('../../assets/skills/ahpen/item-slipper.webp', import.meta.url).href,
  'item-mug': new URL('../../assets/skills/ahpen/item-mug.webp', import.meta.url).href,
  'item-clock': new URL('../../assets/skills/ahpen/item-clock.webp', import.meta.url).href,
  'item-duck': new URL('../../assets/skills/ahpen/item-duck.webp', import.meta.url).href,
  'decal-dark0': new URL('../../assets/skills/ahpen/decal-dark0.webp', import.meta.url).href,
  'decal-dark1': new URL('../../assets/skills/ahpen/decal-dark1.webp', import.meta.url).href,
  'decal-dark2': new URL('../../assets/skills/ahpen/decal-dark2.webp', import.meta.url).href,
  'decal-dark3': new URL('../../assets/skills/ahpen/decal-dark3.webp', import.meta.url).href,
  'fx-shock': new URL('../../assets/skills/ahpen/fx-shock.webp', import.meta.url).href
})) {
  const im = new Image();
  im.src = u;
  SPR[n] = im;
}
const sprReady = im => im && im.complete && im.naturalWidth > 0;
const easeOut = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
/* X cloud puff bake (preview round 14 port): each puff is the WHOLE cloud
   bank seen through a soft irregular window, all in the same coordinate
   space, so the formed bank reconstructs pixel-exact with no seams; an
   eroded twin per puff drives the dissipation. Baked once per cloud image
   and cached. Headless (node tests) -> null, painter falls back to the
   plain bank sprite. */
let SPECKT = null;
function speckTile() {
  if (SPECKT) return SPECKT;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 128, y = Math.random() * 128, r = 2 + Math.random() * 7,
      rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, 'rgba(0,0,0,.55)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return SPECKT = c;
}
const PUFFCACHE = new Map();
function bakeCloudPuffs(im) {
  if (!sprReady(im) || typeof document === 'undefined') return null;
  if (PUFFCACHE.has(im)) return PUFFCACHE.get(im);
  const N = 8, puffs = [], W = Math.min(im.naturalWidth, 920), H = Math.round(W * im.naturalHeight / im.naturalWidth);
  for (let i = 0; i < N; i++) {
    const fx = (i + .5) / N,
      mask = document.createElement('canvas');
    mask.width = W;
    mask.height = H;
    const mg = mask.getContext('2d'),
      band = mg.createRadialGradient(fx * W, H * .5, W * .05, fx * W, H * .5, W * .30);
    band.addColorStop(0, 'rgba(255,255,255,.62)');
    band.addColorStop(1, 'rgba(255,255,255,0)');
    mg.fillStyle = band;
    mg.fillRect(0, 0, W, H);
    for (let b = 0; b < 4; b++) {
      const bx = fx * W + (Math.random() - .5) * W * .13, by = H * (.32 + Math.random() * .36), br = W * (.13 + Math.random() * .09),
        rg = mg.createRadialGradient(bx, by, br * .2, bx, by, br);
      rg.addColorStop(0, 'rgba(255,255,255,.95)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      mg.fillStyle = rg;
      mg.fillRect(0, 0, W, H);
    }
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    g.drawImage(im, 0, 0, W, H);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(mask, 0, 0);
    g.globalCompositeOperation = 'source-over';
    const e = document.createElement('canvas');
    e.width = W;
    e.height = H;
    const eg = e.getContext('2d');
    eg.filter = 'blur(1px)';
    eg.drawImage(c, 0, 0);
    eg.filter = 'none';
    eg.globalCompositeOperation = 'destination-out';
    eg.globalAlpha = .8;
    eg.fillStyle = eg.createPattern(speckTile(), 'repeat');
    eg.fillRect(0, 0, W, H);
    eg.globalAlpha = 1;
    eg.globalCompositeOperation = 'source-over';
    const centre = Math.abs(i - (N - 1) / 2) / ((N - 1) / 2);
    puffs.push({
      c, e, fx,
      oy: (Math.random() - .5) * .06,
      dx: (i - (N - 1) / 2) * 10 + (Math.random() - .5) * 24,
      dy: -8 - Math.random() * 22,
      rot: (Math.random() - .5) * .16,
      start: centre * .45
    });
  }
  PUFFCACHE.set(im, puffs);
  return puffs;
}
export function ahpenController(g) {
  const p = g.player,
    S = g.s,
    W = g.zone.length,
    G = 0,
    plat = () => g.map.platforms,
    say = x => g.cue(x);
  let ctx,
    H = 758,
    view = {
      left: 0,
      top: -632,
      width: 1348,
      height: 758
    };
  p.recoil = 0;
  const scales = [.75, 1, 1.25, 1.6, 2.1, 2.7, 3.4],
    // v52.01 (xxRome, via Skills Edit chat): the banana size saga is
    // closed — BOTH tier ladders (v50.43 growth, v50.51 shrink) are
    // removed and thrown bananas are back to their pre-v50.43 sizes
    // at every tier, here and in Pen Ah's family volley.
    tier = () => tierOf(level) - 1, // v37.1: shared ladder (was [10,20,30,60,100,150])
    steps = () => comboStepsForTier(4, tierOf(level), 1, 2);
  let level = 150,
    t = 0,
    mobs = [],
    fx = [],
    shots = [],
    events = [],
    particles = [],

    held = new Set(),
    combo = 0,
    comboUntil = 0, comboRecoveryEnd = 0,
    lock = 0,
    cd = Array(8).fill(0),
    channel = null,
    move = null,
    serial = 0,
    delta = 0;
  let stFlow = null,
    stContacts = new Map(),
    confetti = [],
    mobilityBananas = [];
  // Pack §1 bow-visibility rule: the bow is drawn ONLY while a bow cast is
  // active (state set by showBow at cast time) — never idle/walk/C/A/S/B/D.
  let bowState = null,
    portalState = null; // Z tier VII: the single portal at the bow's middle
  let summon = null; // Pack §7: the Kuji Help followers — Xxrome (behind)
  let girl = null; // the girl (front anchor, rounds 35-41)
  let thrown = []; // thrown items + drumset debris (rounds 39-41)
  let penBubble = null; // Ah Pen's own 'kuji??' bubble while A is active
  let scorches = []; // Pack §9: D finale scorch decals (kit-level pool, cap 24, 6s life, crumble ending)
  let winds = [], // v37.36: C Gale Recoil wind streaks (preview S.winds: life .8, len 70)
    dustDecals = []; // v37.36: fx-decal dust decals from X ground strikes (cap 24, 6s life)
  function showBow(dur, scale = 1, angle = 0, kind = 'std') {
    bowState = {
      until: t + dur,
      shownAt: t,
      scale,
      angle,
      kind
    };
  }
  const wind = () => S.boosts[0] > 0,
    quiver = () => S.boosts[1] > 0;
  const stats = () => g.attackStats,
    skill = i => nativeSpell(S, slots[i]);
  const baseRecovery = (i, j = combo) => i === 0 ? [.45, .45, .45, .5625][j] * (skill(0).recovery / skill(0).baseInterval) : skill(i).recovery; // v52.03: Z step bases are the standard press clock, final step x1.25 (were .30/.35/.40/.55) — matches the spell-layer dispatch steps
  function recovery(i, j = combo) {
    // Pack §1/§7: while A is active, recovery x0.85 AND innate delays are
    // divided by the x1.25 attack-speed factor.
    return Math.max(.12, baseRecovery(i, j) * (wind() ? .85 : 1) / (wind() ? 1.25 : 1));
  }
  function rng(seed) {
    let v = seed | 0 || 1;
    return () => {
      v ^= v << 13;
      v ^= v >>> 17;
      v ^= v << 5;
      return (v >>> 0) / 4294967296;
    };
  }
  // Pack §1: a washer-hidden mob (batch 2 sets m.hidden) is excluded from
  // ALL targeting and hit tests — alive() is the shared gate every skill
  // routes through, and sync() rebuilds the mobs list from it.
  const alive = m => m && m.hp > 0 && !m.reserved && !m.hidden && g.enemies.includes(m),
    center = m => ({
      x: m.x,
      y: m.y - m.w * .51
    }),
    // Pack muzzle: (dir*46, -52); at tier VII the shared portal point
    // (dir*158, -72) — used by V's greatbow and C's recoil banana.
    muzzle = (x = p.x, y = p.y, d = p.dir) => tier() >= 6 ? {
      x: x + d * 158,
      y: y - 72,
      portal: true
    } : {
      x: x + d * 46,
      y: y - 52
    };
  // Pack §1 aiming (rounds 25/27/28, settled by xxRome 2026-12-21): ONE
  // shared trapezoid geometry drives Z/V eligibility, aim and hits. Near
  // edge = the model height (72.3px) at the shot origin; far heights are
  // the round-28 table (round-27 x 1.10); the rear box reaches 10px
  // behind the model's back edge with a +-48px same-level band.
  // v50.43 (xxRome, via Skills Edit chat): V's far heights were a
  // true CONE — the same widening slope as Pen Ah's Pew Banana
  // trapezium: far full height = 72.2 + range x 0.2171, ranges
  // 620..780 by tier -> 206.8 / 215.5 / 224.2 / 232.9 / 241.6.
  // vContact gated on it too, so the cone was V's hitbox, not only
  // its aim filter.
  // v58.08 (xxRome, via Edit game mechanics and features chat): V's
  // cone is REPLACED by Ah Nine's trapezoid geometry (her v56.33
  // vTrap/inVTrap model) — full widths from the numbers file
  // (trapNear/trapFar, stage-row indexed like her rank), lengths =
  // her ladder x 0.75 carried by the spell's own range. Two of her
  // rules are deliberately NOT ported (xxRome's rulings): the rear
  // box stays Ah Pen's flat 112 at EVERY tier (her -53.1 rear rule
  // is not adopted, and the old Tier VII rear extension to 224 is
  // superseded) and aim/hit stays closest-first (her boss-first
  // selection is not adopted). Z's table is untouched.
  const TRAP_NEAR = 36.1,
    TRAP_Z_FAR = [153.3, 158.0, 183.4, 188.3, 215.9, 221.7, 252.4];
  function trapHit(i, s, origin, dir, m) {
    const T = tier(), // 0-based (kit convention): tables index [T]
      // Shot origin: the muzzle; tier VII Z uses its own portal mouth
      // (dir*60, -58) while V's VII portal is the shared muzzle (158, -72).
      o = i === 0 && T === 6 ? {x: origin.x + dir * 60, y: origin.y - 58} : muzzle(origin.x, origin.y, dir),
      range = s.range,
      // v58.08: V's widths read from the numbers file by stage row
      // (the cast's rank; tier-1 fallback matches the row ladder).
      vRow = i === 2 ? clamp(s.rank ?? T - 1, 0, AHPEN_V_TRAP_FAR.length - 1) : -1,
      nearHalf = i === 2 ? AHPEN_V_TRAP_NEAR[vRow] / 2 : TRAP_NEAR,
      farHalf = (i === 0 ? TRAP_Z_FAR[T] : AHPEN_V_TRAP_FAR[vRow]) / 2,
      c = {x: m.x, y: hitY(g, m) - m.w * .51}, // v56.34: eligibility centre is plane-flattened in plane25d maps (hitY); identity elsewhere
      dx = (c.x - o.x) * dir,
      dy = c.y - o.y,
      rear = T === 6 && i === 0 ? 126 : 112; // rear reach from the shot origin (spec §1); v58.08: V is flat 112 at every tier, Z's VII 126 stands
    if (dx >= 0) return dx <= range + m.w / 2 && Math.abs(dy) <= nearHalf + Math.min(dx, range) * (farHalf - nearHalf) / range;
    // Rear box: body-reach rule (centre within rear + half the mob's
    // width), same-level band only — platform rows behind never qualify.
    return dx >= -rear - m.w / 2 && Math.abs(dy) <= 48;
  }
  function eligible(i, s, origin = p, dir = p.dir, trap = false) {
    let list = mobs.filter(m => {
      let dx = (m.x - origin.x) * dir,
        dy = hitY(g, m) - origin.y;
      // Pack Z geometry (also X's rain targeting at range 900): forward
      // including body overlap, distance measured to the mob's centre
      // against (origin.y - 52).
      if (i === 0 && !trap) return dx >= -g.hero.width/2 && Math.hypot(m.x - origin.x, (hitY(g, m) - m.w * .51) - (origin.y - 52)) <= s.range + m.w / 2;
      if (i === 0 || i === 2) return trapHit(i, s, origin, dir, m); // §1 trapezoid (Z opt-in via trap, V always)
      return Math.hypot(m.x - origin.x, dy) <= s.range + m.w / 2 && (i === 1 ? dx >= -g.hero.width/2 && Math.abs(dy) <= Math.min(225, 70 + Math.max(0, dx) * .23) : true);
    });
    list.sort((a, b) => Math.hypot(a.x - origin.x, a.y - origin.y) - Math.hypot(b.x - origin.x, b.y - origin.y));
    return list;
  }
  function snapshot(i, stage = 0) {
    let s = skill(i),
      T = tier(),
      q = quiver(),
      zN = i === 0 ? (T >= 2 ? 4 : T >= 1 ? 3 : 2) : 0; // v52.07: Z press count by tier (mirrors the dispatch slice) for the final-press factor below
    let c = {
      id: ++serial,
      i,
      stage,
      rank: s.rank, // v58.08: the spell's stage row — indexes V's trapNear/trapFar in trapHit
      tier: T,
      sc: scales[T],
      size: scales[T] * (q && [0, 1, 2].includes(i) ? 1.25 : 1), // pack §8: gold size applies to Z/V/X only
      gold: q,
      origin: {
        x: p.x,
        y: p.y
      },
      dir: p.dir,
      power: s.power * (i === 0 ? (stage === zN - 1 ? 1.25 : 1) : 1) * (q && [0, 1, 2].includes(i) ? 1.15 : 1), // v52.07: Z stage factors [.85,1,1,1.5] retired — flat budget per press, final press x1.25 (mirrors progression.js); pack §8: gold power applies to Z/V/X only
      cast: g.beginDamageCast(),
      stats: {
        ...g.attackStats
      },
      mult: g.multiplier,
      bossFactor: stats().bossFactor,
      bossBonus: i === 2 ? s.move.boss : 1,
      crit: stats().crit,
      critDamage: stats().critDamage,
      lines: s.lines,
      weights: s.weights,
      weightSum: s.weightSum || s.lines,
      range: i === 0 ? [480, 510, 540, 565, 590, 615, 640][T] : s.range, // pack §2: Z range by tier
      targets: [],
      start: t,
      dur: recovery(i, stage),
      life: 1,
      seed: serial
    };
    return c;
  }
  function lineDamage(c, m, line = 0, fall = 1, part = null) {
    // A washer cast's own captives count as live for its ticks even
    // though alive() excludes hidden mobs for every other purpose.
    const live = alive(m) || !!(c.cast.washer && m.hidden && m.hp > 0);
    if (!live && (!m || m.hp > 0 || !c.cast.landed.has(m))) return;
    // Round 32 (Batch 7): `part` carries the stacked-line split — frac
    // overrides the native-line share (X zone strikes), scale is this
    // line's share of the hit, quiet lines deal damage only (no second
    // burst, no repeated side effects).
    // line < 0 means the hit carries the cast's whole power (Z impacts:
    // the native lines summed, re-split by the §1 table in pierce()).
    const share = part?.frac != null ? c.power * part.frac : c.power * (line < 0 ? c.weightSum : c.weights?.[line] ?? 1) / c.weightSum;
    const amount = share * (part?.scale ?? 1) * fall * (m.boss ? c.bossBonus || 1 : 1);
    g.strike(m, amount, 0, c.mult, false, c.stats, c.cast);
    if (part?.quiet) return;
    // v50.40: hit-stop removed game-wide (xxRome) — hits no longer
    // request any slowdown beat.
    if (!live) return;
    if (c.i === 6 && line === c.lines - 1) m.stun = Math.max(m.stun, (m.boss ? .5 : 1) * 1.8); // D finale stun (line 1 of the split only — quiet lines returned above)
    if (part?.stun) m.stun = Math.max(m.stun || 0, (m.boss ? .5 : 1) * part.stun); // round 31: X strike stun, refresh-never-stack
    const o = center(m);
    if (part?.soap) soapPulse(c, o.x, o.y); // round 34: washer ticks hit with soap, never the burst kit
    else impact(o.x, o.y, c, c.i === 2 ? .43 : c.i === 0 && c.stage === 3 ? 1.2 : .68);
  }
  // Pack §1 round 32: one HIT lands as n stacked damage lines — line 1
  // immediately (the full hit: burst plate + side effects), the rest
  // quiet. Lines 1..n-1 carry 1/n of
  // the hit, the last carries the remainder, so a hit's lines sum to
  // exactly the hit's power — split, never multiply.
  // v50.37 (xxRome Rule 3): the stacked lines now land in the SAME step
  // (one hit event), not staggered at +0.055s steps.
  function splitHit(c, m, line, fall, n, opts = {}) {
    if (n <= 1) {
      lineDamage(c, m, line, fall, Object.keys(opts).length ? opts : null);
      return;
    }
    lineDamage(c, m, line, fall, {
      ...opts,
      scale: 1 / n
    });
    for (let k = 1; k < n; k++) lineDamage(c, m, line, fall, {
      ...opts,
      scale: k === n - 1 ? 1 - (n - 1) / n : 1 / n,
      quiet: true
    });
  }
  // v50.37 (xxRome Rules 1+3): a zone/distributed cast pays a mob its
  // FULL displayed lines in ONE hit event at first contact; later
  // contacts from the same cast are visual only. `cap` bounds how many
  // distinct mobs the cast may pay (the spell's target cap).
  function fullHit(c, m, firstPart = null, cap = Infinity) {
    const paid = c.fullPaid ??= new Set();
    if (paid.has(m) || paid.size >= cap) return false;
    paid.add(m);
    for (let j = 0; j < c.lines; j++) lineDamage(c, m, j, 1, j === 0 ? firstPart : j === c.lines - 1 ? null : {
      quiet: true
    });
    return true;
  }
  // v52.01: segmentHit is back to its pre-v50.43 form — no size pad.
  // The v50.43 emerge guard stays OUT (removed in v50.51): with no
  // pad, emerge contact requires the mob's body to actually overlap
  // the portal mouth point, the behaviour the v50.37 audit verified.
  function segmentHit(x0, y0, x1, y1, m) {
    let z = center(m),
      dx = x1 - x0,
      dy = y1 - y0,
      k = clamp(((z.x - x0) * dx + (z.y - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(z.x - (x0 + k * dx), z.y - (y0 + k * dy)) <= m.w * .51 ? k : null;
  }
  function pierce(c, a, x0, y0, x1, y1, limit, stopFirst) {
    if (c.hitSet.size >= limit) return false;
    // §1 FIRST-CONTACT: hits are decided by the swept body test along the
    // projectile's actual path — every live mob is a candidate (a mob
    // that walked into the lane mid-flight is hit), nearest contact first.
    let list = (c.i === 7 ? c.targets : mobs).filter(m => alive(m) && !c.hitSet.has(m)).map(m => ({
      m,
      u: segmentHit(x0, y0, x1, y1, m)
    })).filter(z => z.u !== null).sort((a, b) => a.u - b.u);
    for (let {
      m
    } of list) {
      if (c.hitSet.size >= limit) break;
      let k = c.hitSet.size;
      c.hitSet.add(m);
      let fall = c.i === 0 && (c.stage === 1 || c.stage === 2) ? Math.pow(.9, k) : 1;
      // Round 32: the impact's total (the native lines summed) lands as
      // the §1 stacked lines — 2 per hit, 3 for Z stage 4.
      splitHit(c, m, -1, fall, c.stage === 3 ? 3 : 2);
      if (stopFirst) return true;
    }
    return false;
  }
  function pay(i) {
    let cost = i === 7 ? 8 : skill(i).mp;
    if (S.mp + 1e-8 < cost) {
      say('Need ' + cost + ' MP');
      return false;
    }
    S.mp = Math.max(0, S.mp - cost);
    return true;
  }
  function cast(i, auto = false) {
    // v57.00: the MT2 auto-cast (auto=true, i===3 only) skips the lock /
    // move / channel gates and the D-active block — B fires alongside
    // whatever Ah Pen is doing and never locks him (autoB restores the
    // kit lock clock afterwards).
    if (!Number.isInteger(i) || i < 0 || i > 7 || level < unlocks[i] || t < cd[i] - 1e-7 || (!auto && (move || channel || t < lock - 1e-7))) {
      return false;
    }
    // Pack §9 (preview castOK): while D is active, X/V/B and D itself are
    // not castable. Z, A, S and C stay available, exactly as the preview's
    // key handlers have them.
    if (!(auto && i === 3) && [1, 2, 3, 6].includes(i) && fx.some(f => f.i === 6)) return false;
    if (i === 2) {
      return startChannel();
    }
    if (!pay(i)) return false;
    if (i === 7) {
      let T = tier(),
        d = +held.has('right') - +held.has('left') || -p.dir,
        dist = [0, 300, 380, 460, 540, 620, 720][T],
        dur = .43 + T * .025;
      let end = clamp(p.x + d * dist, 36, W - 52),
        startX = p.x;
      move = {
        start: t,
        dur,
        dist,
        phaseDone: false,
        x: startX,
        end,
        dir: d,
        wake: [],
        last: t,
        tier: T,
        bananaCarry: 0,
        angle: d === 1 ? 0 : Math.PI,
        airborne: true
      };
      winds.push({x: p.x, y: p.y - 40, dir: d, start: t, life: .8, len: 70}); // v37.36: preview pushes one wind streak per dash
      p.vy = -(540 + T * 25);
      p.grounded=p.ground = false;
      p.jumps = 1;
      lock = t + dur;
      cd[i] = t + 1;
      let c = {
        i,
        tier: T,
        sc: scales[T],
        size: scales[T],
        seed: ++serial,
        start: t,
        dur,
        life: Math.max(dur, 2 * (540 + T * 25) / 1640) + 1,
        origin: {
          x: p.x,
          y: p.y
        },
        dir: -d,
        power: mobility(S).damage,
        cast: g.beginDamageCast(),
        stats: {
          ...g.attackStats
        },
        mult: g.multiplier,
        bossFactor: stats().bossFactor,
        crit: stats().crit,
        critDamage: stats().critDamage,
        lines: 1,
        weightSum: 1,
        weights: [1],
        range: Math.min(700, dist + 180),
        stage: 0,
        targets: []
      };
      c.move = move;
      fx.push(c);
      // Pack §4: the recoil banana leaves from the shared muzzle (facing-
      // based; at tier VII that is the portal point), flying backward
      // along the corridor opposite the dash. Its targets are pre-assigned
      // from the player (preview model), so the hit test is proximity to
      // the banana's position — a segment test would skip targets the
      // portal muzzle starts ahead of.
      let o = muzzle(p.x, p.y, p.dir);
      c.hitSet = new Set();
      c.targets = eligible(0, c, p, -d).slice(0, 3);
      launch(c, o, {
        x: o.x - d * c.range,
        y: o.y
      }, .36, 1.1, {
        sweep: (a, x0, y0, x, y) => {
          for (const m of c.targets) {
            if (c.hitSet.size >= 3) break;
            if (c.hitSet.has(m) || !alive(m)) continue;
            const z = center(m);
            if (Math.hypot(z.x - x, z.y - y) <= m.w * .51 + a.size * .5) {
              c.hitSet.add(m);
              splitHit(c, m, 0, 1, 2); // round 32: C's recoil hit lands as 2 stacked lines (total unchanged)
            }
          }
          return c.hitSet.size >= 3;
        }
      });
      return true;
    }
    if (i === 0 && t > comboUntil) combo = 0;
    let j = combo,
      c = snapshot(i, j);
    lock = t + c.dur;
    cd[i] = t + (i === 0 ? c.dur : skill(i).cooldown || 0);
    fx.push(c);
    if (i === 4 || i === 5) {
      S.boosts[i - 4] = skill(i).duration;
      c.life = 1.2;
      c.targets = [];
      // v37.36 (blocker #6): fx-mote gather motes on buff casts, mirroring
      // the preview's castA mote burst (8 motes rising around the player).
      for (let j = 0; j < 8; j++) particles.push({x: p.x, y: p.y - 46, vx: (Math.random() - .5) * 30, vy: -40 - Math.random() * 60, g: -40, age: 0, life: .5, sz: 3, kind: 3, color: '#ffe5a0'});
      if (i === 4) spawnSummon(); // pack §7: A also summons xxRome
      return true;
    }
    if (i === 0) {
      let n = [1, 2, 5, 1][j],
        limit = [1, 2, 3, 5][j] + (c.gold ? 1 : 0),
        group = eligible(i, c, p, p.dir, true); // §1 trapezoid eligibility (Z)
      c.targets = group.slice(0, limit);
      c.life = c.dur + .75;
      const vii = tier() >= 6;
      // Pack §2: at tier VII every banana of the step emerges from ONE
      // portal at the bow's middle + 16px; below VII the origin is the
      // bow muzzle. The VII bow is drawn x1.4 for Z only.
      let o = vii ? {
          x: c.origin.x + c.dir * 60,
          y: c.origin.y - 58,
          portal: true
        } : muzzle(c.origin.x, c.origin.y, c.dir),
        launchAt = t + c.dur * .18,
        flight = .27 + Math.min(.20, c.range / 2600);
      c.arrowCount = n;
      c.limit = limit;
      c.release = launchAt;
      c.hitSet = new Set();
      g.showCast?.(6,j+1,steps()); combo = (j + 1) % steps();
      comboRecoveryEnd = t + c.dur;
      comboUntil = comboRecoveryEnd + COMBO_RESET_SECONDS;
      showBow(c.dur + .15, vii ? 1.4 : 1, j === 2 ? -.2 : 0, 'std');
      if (vii) portalState = {
        x: o.x,
        y: o.y,
        t0: t,
        until: t + c.dur + 1.6,
        r: 40
      };
      for (let k = 0; k < n; k++) {
        schedule(launchAt - t + k * .025, () => {
          // Aim is re-evaluated at the release moment (pack §2); bananas
          // without an assigned target fan inside the cone.
          const live = eligible(0, c, p, p.dir, true).slice(0, limit),
            aim = live[k % Math.max(1, live.length)];
          let end;
          if (aim && (center(aim).x - o.x) * c.dir < 0) {
            // §1 rear box: the assigned target is behind the muzzle — the
            // banana flies straight to it (point-blank rear shot); the
            // sweep resolves it first, as the shooter's nearest target.
            end = center(aim);
          } else if (aim && (j === 0 || k < live.length)) {
            // Target-locked: stage 1 (non-gold) stops at its single
            // target; the other stages fly THROUGH the aim point to full
            // reach so the sweep can spend the stage's target cap along
            // the lane (the preview chains retargets to the same total).
            if (j === 0 && !c.gold) end = center(aim);else if (Math.abs(aim.y - c.origin.y) < 25) {
              // Same lane: fly flat at muzzle height so the sweep spends
              // the cap along the lane instead of diving at the first
              // target's centre and passing under the rest.
              end = {
                x: o.x + c.dir * c.range * .95,
                y: o.y
              };
            } else {
              const z = center(aim),
                ang = Math.atan2(z.y - o.y, z.x - o.x);
              end = {
                x: o.x + Math.cos(ang) * c.range * .95,
                y: o.y + Math.sin(ang) * c.range * .95
              };
            }
          } else {
            const a = n === 1 ? 0 : (k / (n - 1) - .5) * 2 * (j === 2 ? .24 : .11);
            end = {
              x: o.x + c.dir * Math.cos(a) * c.range * .95,
              y: o.y + Math.sin(a) * c.range * .95
            };
          }
          const dur = flight * clamp(Math.hypot(end.x - o.x, end.y - o.y) / (c.range * .95), .15, 1);
          p.recoil = .07;
          (c.releaseBursts ??= []).push({
            at: t,
            x: o.x,
            y: o.y,
            angle: Math.atan2(end.y - o.y, end.x - o.x),
            seed: c.seed * 101 + k
          });
          const shot = launch(c, o, end, dur, [1, 1.15, 1.3, 3.5][j], {
            arc: j === 1 ? (k ? 1 : -1) * 15 : 0,
            sweep: (a, x0, y0, x1, y1) => pierce(c, a, x0, y0, x1, y1, limit, j === 0 && !c.gold)
          });
          // VII: emerge 0.22s + hang 0.14s at the portal mouth, then fire.
          if (vii) {
            shot.start = t + .36;
            shot.emerge = {
              x: o.x,
              y: o.y
            };
            shot.x = o.x;
            shot.y = o.y;
          }
        });
      }
    } else if (i === 1) {
      // Pack §3 — X BananaRain: golden cloud banana rain (replaces
      // Crescent Tempest). Fresh-press single cast; v52.03: the spell
      // cooldown is 0 (standard MT1) and the kit's recast gate is the
      // rain's own cycle (cd = c.dur below), movement never locked.
      const T = c.tier,
        ratio = skill(1).recovery / skill(1).baseInterval;
      // The cast lock stays the spell recovery (repo clock contract);
      // c.dur is the rain's own lifetime. The cast's power is the
      // carried budget, redistributed over the zone strikes below.
      c.dur = AHPEN_X_FX.rainBase * ratio / (wind() ? 1.25 : 1);
      c.life = c.dur + AHPEN_X_FX.fadeTail; // cloud fully gone by dur + fadeTail
      const fieldW = [0, 590, 640, 690, 740, 790, 840][T],
        fieldX = clamp(c.origin.x + c.dir * (fieldW / 2 - 10 + 30), fieldW / 2 + 36, W - 52 - fieldW / 2),
        // §3 round 26: the whole cloud column lowered 25% — one anchor U
        // drives the bank draw, rain origins, flare and the hitbox top.
        U = c.origin.y - (330 + scales[T] * 14) * .75,
        cols = [0, 4, 5, 6, 7, 8, 9][T],
        ground = [0, 3, 3, 3, 3, 4, 4][T],
        img = SPR['cloud' + (T + 1)];
      c.cloud = {
        cx: fieldX,
        fieldW,
        U,
        t0: t,
        dur: c.dur,
        formT0: t + c.dur * .10,
        formLen: c.dur * .42,
        dispT0: t + c.dur + .05,
        dispLen: .85,
        img,
        puffs: bakeCloudPuffs(img)
      };
      showBow(c.dur * .3, 1.1, -Math.PI / 2, 'std'); // skyward gesture only; stowed while the rain continues
      schedule(c.dur * .09, () => {
        const m = muzzle();
        c.flare = {
          fx: m.x,
          fy: m.y,
          tx: fieldX,
          ty: U - 46,
          start: t,
          dur: .38
        };
      });
      // Round 30/31 REWORK (Batch 7, §3 rewritten): X is a ZONE skill.
      // The homing damage-dive volley is DELETED — it carried 100% of
      // the old X's damage while the falling rain was power-0 (preview
      // measure-r30). Now the falling bananas ARE the damage: strikes
      // rain straight down shuffled columns across the full zone width,
      // each column hitting EVERY mob it crosses (ground + platform
      // rows). Per-strike power = the cast's carried budget / strikes,
      // so the cast total is unchanged (cols x 138 in pack units); a
      // lone target eats only its own column's strikes — the zone
      // shape xxRome approved, not a funnel to "fix".
      const falls = [0, 3, 3, 3, 3, 4, 4][T], // falls per column, tiers I..VII (I unused)
        strikes = cols * falls,
        // Dedicated per-cast seeded RNG: the slot shuffle must not
        // perturb the shared PRNG stream.
        slotRng = rng(c.seed * 131 + 7),
        order = Array.from({
          length: strikes
        }, (_, k) => k);
      for (let k = strikes - 1; k > 0; k--) {
        const j = Math.floor(slotRng() * (k + 1));
        [order[k], order[j]] = [order[j], order[k]];
      }
      const slotW = fieldW / strikes;
      for (let k = 0; k < strikes; k++) {
        const slot = order[k];
        // Strikes span duration x0.52 -> x0.99; nothing spawns after.
        schedule(c.dur * (.52 + .47 * (strikes === 1 ? 0 : k / (strikes - 1))), () => {
          const sx = fieldX - fieldW / 2 + slotW * (slot + .5) + (slotRng() - .5) * slotW * .6;
          launch(c, {
            x: sx,
            y: U
          }, {
            x: sx,
            y: 0
          }, Math.max(.05, (0 - U) / 1500), 1.05, {
            // Straight fall at 1500px/s: from.x == to.x, so the shot's
            // x never changes (the straight-fall invariant). The sweep
            // tests the fall column: every live mob whose body crosses
            // it is struck once by this banana, rows stacked included.
            sweep: (a, x0, y0, x1, y1) => {
              const hitSet = a.hitSet ??= new Set(),
                r = 15 * c.sc,
                segLo = Math.min(y0, y1),
                segHi = Math.max(y0, y1);
              for (const m of g.enemies) {
                // Iterate g.enemies, not the sync-filtered mobs list:
                // a mob this cast already landed on keeps eating the
                // column's strikes as overkill labels after death (the
                // repo's scheduled-lines invariant); a mob killed by
                // anything else is skipped.
                if (hitSet.has(m) || (!alive(m) && !c.cast.landed.has(m))) continue;
                if (Math.abs(m.x - sx) > m.w / 2 + r) continue;
                if (segHi < m.y - m.w * 1.02 || segLo > m.y) continue;
                hitSet.add(m);
                // v50.37 (xxRome Rules 1+3, converted from distributed
                // zone strikes): the first column to reach a mob pays
                // the cast's full displayed lines in one hit event;
                // later columns are visual only for that mob. The old
                // per-column frac (1/strikes of power, split x3) meant a
                // lone mob ate only the columns it stood under.
                fullHit(c, m, {
                  stun: .3
                }, skill(1).targets);
              }
              return false;
            },
            // v37.36: ground strikes leave an fx-decal dust decal
            // (preview: projectile ground impact -> decal r26, 6s).
            onHit: () => {
              dustDecals.push({
                x: sx,
                y: 0,
                start: t,
                life: 6,
                r: 26
              });
              if (dustDecals.length > 24) dustDecals.shift();
            }
          });
        });
      }
    } else if (i === 3) {
      // Pack §6: Laundry Cyclone. Deploy 0.35 -> pull 0.45 -> wash 0.50
      // (3 ticks) -> eject at 1.30 -> exit by 2.65. CD 4.0s from cast
      // start (progression branch); the 0.3s deploy plant is the cast
      // lock the repo clock allows (lock = spell recovery, as with X).
      const T = c.tier;
      c.cast.washer = true; // this cast's token may strike hidden captives
      c.dur = AHPEN_B_FX.life;
      c.life = AHPEN_B_FX.life;
      // v57.00 (MT2 standardisation): the zone is the standard
      // four-direction box CENTRED on Ah Pen — width 2x the standard
      // range, cap = the standard targets, and a vertical band of the
      // standard range through hitY (platforms above/below are captured
      // too; they still arc into the drum via the pull's y-lerp). This
      // supersedes the Round 33 forward-shifted deploy and the v37.32
      // no-vertical-band rule for B.
      const zoneW = 2 * skill(3).range,
        cap = skill(3).targets;
      const fieldX = clamp(c.origin.x, zoneW / 2 + 8, W - zoneW / 2 - 8);
      const inZone = mobs.filter(m => (Math.abs(m.x - fieldX) <= zoneW / 2 || Math.abs(m.x - c.origin.x) <= g.hero.width / 2) && Math.abs(hitY(g, m) - c.origin.y) <= skill(3).range + m.w / 2);
      const boss = inZone.filter(m => m.boss).sort((a, b) => Math.abs(a.x - fieldX) - Math.abs(b.x - fieldX))[0] || null;
      const captives = inZone.filter(m => !m.boss).sort((a, b) => Math.hypot(a.x - c.origin.x, hitY(g, a) - c.origin.y) - Math.hypot(b.x - c.origin.x, hitY(g, b) - c.origin.y)).slice(0, cap).map((m, j) => {
        m.washHeld = true; // patrol freeze from capture until landing
        return {m, j, fromX: m.x, fromY: m.y, travel: clamp(.2 + Math.abs(m.x - fieldX) / 1400, .2, .42), state: 'pull', vx: 0, vy: 0};
      });
      if (boss) boss.washHeld = true;
      c.wash = {
        model: ['pail', 'pail', 'small', 'small', 'big', 'big', 'ind'][T],
        mw: [118, 132, 142, 156, 176, 192, 228][T],
        zoneW, fieldX, groundY: c.origin.y, captives, boss,
        parts: [], bubbleAcc: 0, sprayAcc: 0, landed: false, ejected: false
      };
      // Wash ticks at wash-start (0.80) + 0.07 / +0.24 / +0.41.
      // v50.37 (xxRome Rule 3, converted from 3 wash ticks): the FIRST
      // tick pays each captive the cast's full displayed lines in one
      // hit event (SOAP pulse, never the burst kit); ticks 2-3 keep the
      // wash visuals (suds) but deal no further damage.
      for (let k = 0; k < AHPEN_B_FX.ticks; k++) schedule(AHPEN_B_FX.firstTick + k * AHPEN_B_FX.tickGap, () => {
        if (k === 0) {
          for (const cp of captives) if (cp.state !== 'fly') fullHit(c, cp.m, {
            soap: true
          });
          if (boss) fullHit(c, boss, {
            soap: true
          });
        }
        washSuds(c);
      });
    } else if (i === 6) {
      // Pack §9: Bedroom Barrage. The finale banana is SUMMONED at Ah
      // Pen and THROWN by him at 0.60s — there is no sky bow anywhere.
      const T = tier();
      c.dur = AHPEN_D_FX.dur;
      c.life = AHPEN_D_FX.life;
      lock = t + AHPEN_D_LOCK; // v37.37: xxRome's call (2026-12-21) — D uses the pack's 0.5s plant, not the repo clock's 1.45s floor; X/V/B stay blocked for the whole ulti via the cast() gate regardless. v52.02: the 0.5s value lives in the numbers file (D module CAST_LOCK)
      c.fieldX = c.origin.x; // ulti centring (xxRome 2026-12-26): D's centre is Ah Pen's cast x exactly — no facing offset, no edge clamp shifting it off him
      c.targets = [];
      c.targetCap = skill(6).targets; // v56.41: the numbers-file target cap for the finale payment sweep (was unenforced — lobs paid with cap Infinity)
      // The finale line carries the pack's 260 vs rain-156 ratio (x5/3).
      c.weights = c.weights.map((w, idx) => idx === c.lines - 1 ? w * (260 / 156) : w);
      c.weightSum = c.weights.reduce((a, b) => a + b, 0);
      const comp = DCAST[T - 3],
        n = comp.length,
        backN = n > 8 ? Math.floor(n * .4) : 0,
        frontN = n - backN,
        r = rng(++serial);
      c.actors = comp.map((kind, idx) => {
        const back = idx >= frontN,
          rowN = back ? backN : frontN,
          ri = back ? idx - frontN : idx;
        return {
          kind,
          back,
          x: c.fieldX - 640 + 130 + (1280 - 260) * (rowN === 1 ? .5 : ri / (rowN - 1)) + (r() - .5) * 20,
          scale: (kind === 'xxRome' ? .78 + r() * .18 : .6 + r() * .3) * (back ? .85 : 1),
          phase: r() * TAU,
          toss: 0
        };
      });
      c.ulti = {
        fieldX: c.fieldX,
        tier: T,
        groundY: c.origin.y,
        rained: 0,
        rainAcc: 0,
        lobAcc: 0,
        lobLine: 0,
        rand: rng(++serial * 7919 + 13),
        items: [],
        hefted: false,
        thrown: null,
        thrownGone: false,
        finale: null,
        landed: false
      };
    }
    trim();
    return true;
  }
  function startChannel() {
    if (!pay(2)) return false;
    let c = snapshot(2);
    // Pack §5: open-ended hold-stream (no fixed volley). Range = the
    // spell's numbers-file range (v58.08 ladder); interval = innate
    // 0.045s / attack speed (A's x1.25 included).
    // v50.39 (xxRome, via Skills Edit chat): V rebalanced — half the lines
    // per hit and per-line damage x2.6 (numbers file), fire rate x0.7. The
    // per-shot interval scales x(2/0.7): x2 because a hit now spans half
    // the shots, x(1/0.7) for the rate cut — so a full hit lands every
    // x(1/0.7) of the old cycle: per-hit total x1.3, sustained DPS x~0.91.
    // v50.46 (xxRome, via Skills Edit chat): fire rate -20% more — the
    // interval scales x1.25 again (rate x0.8 exactly), paired with per-line
    // damage x1.25 in the numbers file (1154/18 -> 1443/23), so sustained
    // DPS is unchanged by design and each shot lands chunkier.
    // v52.02: the factors live in the numbers file (V module STREAM:
    // base .045, spanFactor 2, rateDivisor .7, tweakFactor 1.25,
    // helpDivisor 1.25) — same arithmetic, same order.
    // v58.08: the old channel range ladder override ([620..780] by
    // tier) is GONE — c.range stays the spell's range, which is the
    // numbers file's x0.75 length ladder (570/570/600/630/660/690),
    // so ONE range drives eligibility, aim and shot travel.
    c.interval = AHPEN_V_STREAM.base * AHPEN_V_STREAM.spanFactor / AHPEN_V_STREAM.rateDivisor * AHPEN_V_STREAM.tweakFactor * (skill(2).recovery / skill(2).baseInterval) / (wind() ? AHPEN_V_STREAM.helpDivisor : 1);
    c.targets = eligible(2, c).slice(0, 1); // the opening shot's aim; re-evaluated per shot (§1 first-contact — boss-priority removed)
    c.life = c.dur + .35;
    channel = {
      c,
      next: t,
      index: 0
    };
    fx.push(c);
    lock = t + c.dur;
    cd[2] = lock;
    bowState = {
      until: t + 9999,
      shownAt: t,
      scale: 1.8,
      angle: 0,
      kind: 'great'
    };
    fireChannel();
    return true;
  }
  // §1 FIRST-CONTACT for the V stream: the shot flies to its frozen
  // endpoint and the swept body test along its path decides the hit —
  // the first mob touched absorbs the shot (cap 1, no pierce). A lane
  // mob in front of a boss is hit; the boss behind it is not.
  function vContact(c, x0, y0, x1, y1, line, a, origin, dir) {
    let best = null,
      bu = Infinity;
    for (const m of mobs) {
      if (!alive(m)) continue;
      // v50.43: the cone is the hitbox — a mob outside V's trapezoid
      // can no longer absorb a shot aimed into the cone (previously the
      // swept body test alone decided, so an off-cone body crossing
      // the line stole the shot). (v52.01: the banana size pad that
      // also applied here is gone with the ladders.)
      if (!trapHit(2, c, origin, dir, m)) continue;
      if (segmentHit(x0, y0, x1, y1, m) === null) continue;
      // First contact is ordered by the mob's projection along the
      // shot's FULL path (a.from -> a.to), not the per-frame segment's
      // clamped u: a mob beside the muzzle and the aim target can both
      // touch the opening frame's segment and the clamped u ties at 0,
      // paying the wrong mob.
      // v52.08 (xxRome bug report, via Skills Edit chat): the window is
      // the mob's own body radius past either end of the frozen path —
      // the same reach segmentHit's clamped test above vouches for.
      // The old hard [0, 1] gate left a mob that drifted a few px past
      // the endpoint during the shot's flight (walking away, falling)
      // UNPAID even though the banana visibly reached its centre
      // (probe: a mob retreating at 60px/s was paid 0 of 21 shots).
      // Ordering is still by k; segmentHit still decides contact, so
      // nothing beyond body reach of the path ends can absorb.
      const z = center(m),
        pdx = a.to.x - a.from.x,
        pdy = a.to.y - a.from.y,
        pathLen = Math.hypot(pdx, pdy),
        k = ((z.x - a.from.x) * pdx + (z.y - a.from.y) * pdy) / (pathLen * pathLen || 1),
        kw = (m.w * .51) / (pathLen || 1);
      if (k < -kw || k > 1 + kw || k >= bu) continue;
      bu = k;
      best = m;
    }
    if (!best) return false;
    c.targets = [best]; // contact FX anchor follows the mob actually hit
    lineDamage(c, best, line);
    return true;
  }
  function fireChannel() {
    if (!channel) return;
    g.showCast?.(1); let ch = channel,
      c = ch.c,
      i = ch.index++;
    // Aim re-evaluated per shot: the NEAREST eligible target in the §1
    // trapezoid (rear box included), frozen at release — no centre-lock
    // tracking in flight, no boss-priority.
    let m = eligible(2, c)[0] || null,
      dir = m ? Math.sign(m.x - p.x) || p.dir : p.dir,
      o = muzzle(p.x, p.y, dir),
      z = m ? center(m) : {
        x: o.x + dir * c.range,
        y: o.y
      },
      // v52.08: the cone test inside vContact is evaluated at the
      // FIRE-TIME origin (the same snapshot eligible() aimed with),
      // not the live player — a jump/fall/knockback during the shot's
      // <=0.36s flight used to lift the live cone off the frozen
      // segment and silently un-hit shots already on their way
      // (probe: player jump mid-flight, banana through the mob's
      // centre, no damage).
      origin = {
        x: p.x,
        y: p.y
      };
    launch(c, o, z, clamp(Math.hypot(z.x - o.x, z.y - o.y) / 2400, .07, .36), 1.35, {
      sweep: (a, x0, y0, x1, y1) => vContact(c, x0, y0, x1, y1, i % c.lines, a, origin, dir)
    });
    ch.next += c.interval;
    if (ch.next < t - c.interval) ch.next = t; // lag resync: never burst-fire to catch up
    stFlow = {
      start: stFlow && t - stFlow.last < .24 ? stFlow.start : t,
      last: t,
      from: o,
      to: z,
      tier: c.tier,
      sc: c.sc,
      dir
    };
    p.recoil = .07;
  }
  function stopChannel() {
    if (channel) {
      channel = null;
      // Pack §5: the greatbow stows over 0.16s, then it is gone.
      if (bowState && bowState.kind === 'great') bowState.until = Math.min(bowState.until, t + .16);
    }
  }
  function schedule(delay, fn) {
    events.push({
      at: t + Math.max(0, delay),
      fn
    });
    events.sort((a, b) => a.at - b.at);
  }
  function launch(c, o, z, dur, size, opts = {}) {
    const baseSize = Math.min(c.i === 0 && c.stage === 3 ? 305 : c.i === 6 ? 240 : 170, (28 + c.size * 16) * size);
    let a = {
      c,
      start: t,
      life: dur,
      dur,
      x: o.x,
      y: o.y,
      from: {
        ...o
      },
      to: {
        ...z
      },
      size: baseSize,
      arc: opts.arc || 0,
      target: opts.target || null,
      onHit: opts.onHit,
      sweep: opts.sweep,
      dir: c.dir,
      trail: [],
      last: t,
      angle: Math.atan2(z.y - o.y, z.x - o.x)
    };
    shots.push(a);
    if (shots.length > 480) {/* keep live damaging arrows; cosmetic overload is culled by drawing only */}
    return a;
  }
  // v37.32 FIX A: the pack's photorealistic hit plates (fx-burst /
  // fx-flash / fx-shard) shipped in v37.10 and loaded into SPR but were
  // never drawn — impactVisual kept the pre-pack procedural placeholder.
  // Mirror of the preview's hitMob fxSpawn('burst', …): a burst plate per
  // hit (30px light / 46px heavy, 0.22s / 0.32s), painted by
  // impactVisual's plate branch. Capped like the preview (30 alive).
  function burstPlate(x, y, heavy) {
    let alive = 0;
    for (const f of fx) if (f.plate) alive++;
    if (alive >= 30) return;
    fx.push({
      i: 8,
      plate: true,
      x,
      y,
      start: t,
      life: heavy ? .32 : .22,
      size: heavy ? 46 : 30,
      seed: ++serial,
      rot: (rng(serial)() - .5) * .9
    });
  }
  function impact(x, y, c, sz) {
    if (c.i === 2) {
      stContact(x, y, c);
      return;
    }
    if (c.i === 0) {
      fx.push({
        i: 8,
        x,
        y,
        start: t,
        life: .48 + c.stage * .09,
        sc: c.sc * sz,
        seed: ++serial,
        source: 0,
        stage: c.stage,
        dir: c.dir
      });
      burstPlate(x, y, c.stage === 3); // stage 4 = the heavy hit
      return;
    }
    if (c.i === 1) burstPlate(x, y, false);
    let r = rng(++serial + c.seed),
      n = c.i === 2 ? 4 : Math.min(27, 9 + c.tier * 3),
      s = c.sc * sz;
    fx.push({
      i: 8,
      x,
      y,
      start: t,
      life: c.i === 6 ? 1.08 : .58 + c.sc * .065,
      sc: s,
      seed: serial,
      gold: c.gold,
      source: c.i,
      stage: c.stage,
      dir: c.dir
    });
    for (let j = 0; j < n; j++) {
      let a = r() * TAU,
        v = (38 + r() * 190) * Math.min(1.6, .75 + s * .18),
        kind = j % 7 === 0 ? 2 : j % 3 === 0 ? 1 : 0;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 35,
        g: kind === 2 ? 115 : 150,
        age: 0,
        life: .26 + r() * .55,
        sz: 1 + r() * s * 2.1,
        kind,
        color: j % 3 === 0 ? '#a8e4ff' : j % 3 === 1 ? '#ffe5a0' : '#fff9dc'
      });
    }
    if (particles.length > 1000) particles.splice(0, particles.length - 1000);
  }
  function trim() {
    if (fx.length > 280) {
      let impacts = fx.filter(f => f.i === 8);
      while (fx.length > 280 && impacts.length) {
        let f = impacts.shift();
        fx.splice(fx.indexOf(f), 1);
      }
    }
  }
  function gravity(dt) {
    let old = p.y;
    p.vy += 1640 * dt;
    p.y += p.vy * dt;
    p.grounded=p.ground = false;
    for (let pl of [...plat(), {
      x: 0,
      y: G,
      w: W
    }].sort((a, b) => a.y - b.y)) {
      if (p.vy >= 0 && old <= pl.y + .5 && p.y >= pl.y && p.x >= pl.x && p.x <= pl.x + pl.w) {
        p.y = pl.y;
        p.vy = 0;
        p.ground = true;
        land(g, p.x, p.y);
        break;
      }
    }
    if (p.y > G) {
      p.y = G;
      p.vy = 0;
      p.ground = true;
      land(g, p.x, p.y);
    }
  }
  function sync() {
    t = g.time;
    level = S.level;
    mobs = g.enemies.filter(alive);
    if (t > comboUntil) combo = 0;
  }
  function request(slot, input = {}) {
    sync();
    const i = slots.indexOf(slot),
      table = slot === 0 ? g.cooldowns : g.skillCD;
    if (g.status !== 'play' || S.id !== 0 || p.attack > 1e-6 || p.action || p.motion || (slot === 7 ? S.motionCD > 0 : slot < 6 && table[slot] > 0)) return false;
    held = new Set(Object.keys(input).filter(k => input[k]));
    if (!cast(i)) return false;
    g.started = true;
    p.attack = S.attackCD = lock - t;
    if (slot === 7) S.motionCD = .8;else if (slot < 6) table[slot] = skill(i).cooldown; // v52.03: C cooldown is the standard 0.8s (was 1)
    if(slot!==6 && slot!==1)g.showCast?.(slot);
    g.emit(slot === 6 ? 'attack' : slot === 7 ? 'blink' : 'skill', slot);
    g.emit('save');
    return true;
  }
  function before(dt, input) {
    // Recovery remains on the world clock; only the subsequent grace uses real time.
    if (combo && g.time > comboRecoveryEnd && g.time <= comboUntil) {
      const graceFraction = dt > 0 ? Math.min(1, (g.time - comboRecoveryEnd) / dt) : 0;
      comboUntil -= Math.max(0, (g.realDt ?? dt) - dt) * graceFraction;
    }
    sync();
    let m = move;
    if (!m) return false;
    // §1 round 24 movement exemption: the dash profile clock, its
    // displacement and its vertical physics run on REAL time during
    // hit-stop (g.realDt, set by app.js); the world (kit t, skill
    // clocks, the mini-emitter below) stays on the scaled clock.
    const rdt = g.realDt ?? dt;
    m.age = (m.age || 0) + rdt;
    let u = clamp(m.age / m.dur, 0, 1),
      oldX = p.x,
      oldY = p.y;
    // Pack §4 (preview round-16 fix): the dash phase is a FIXED position
    // profile — exactly dist over dur from the cast point, entry momentum
    // discarded, no residual slide. (The old profile stretched travel
    // over the whole airtime and landed short: 418px vs the 720 label.)
    if (!m.phaseDone) {
      const target = clamp(m.x + m.dir * m.dist * u, 36, W - 52);
      p.x = sweep(g, target - p.x).x;
      if (u >= 1) m.phaseDone = true;
    } else {
      // After the dash phase, held input walks him until landing.
      const walk = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (walk) {
        p.x = sweep(g, walk * 240 * rdt).x;
        p.dir = walk;
      }
    }
    p.vx = 0;
    gravity(rdt);
    if (p.vy > 0 && p.y > G - 24 && !p.ground) {
      p.vy = Math.min(p.vy, 180 + Math.max(0, G - p.y) * 8);
    }
    let dx = p.x - oldX,
      dy = p.y - oldY;
    if (Math.hypot(dx, dy) > .01) m.angle = Math.atan2(dy, dx);
    emitMobilityBananas(m, dt, oldX, oldY);
    if (t - m.last >= .016 || p.ground) {
      m.wake.push({
        x: p.x,
        y: p.y - 30,
        t
      });
      m.last = t;
      if (m.wake.length > 96) m.wake.shift();
    }
    if (p.ground) {
      m.landed = t;
      m.airborne = false;
      move = null;
    }
    return true;
  }
  function after(input) {
    const dt = delta;
    p.recoil = Math.max(0, p.recoil - dt);
    while (events.length && events[0].at <= t + 1e-7) {
      events.shift().fn();
    }
    if (channel) {
      // Pack §5: the stream runs while V is held and stops the frame it
      // is released; aim and target are re-chosen on every shot.
      if (input.barrage === false) stopChannel();else if (t >= channel.next - 1e-7) fireChannel();
    }
    for (const f of fx) if (f.wash) updateWash(f, dt);
    for (const f of fx) if (f.i === 6 && f.ulti) updateUlti(f, dt);
    if (scorches.length) scorches = scorches.filter(sc => t < sc.until);
    if (winds.length) winds = winds.filter(w => t - w.start < w.life);
    if (dustDecals.length) dustDecals = dustDecals.filter(d => t - d.start < d.life);
    updateSummon(dt);
    let aliveShots = [];
    for (let a of shots) {
      let u = clamp((t - a.start) / a.dur, 0, 1);
      if (alive(a.target)) a.to = center(a.target);
      let x = mix(a.from.x, a.to.x, u),
        y = mix(a.from.y, a.to.y, u) - a.arc * 4 * u * (1 - u);
      let x0 = a.x,
        y0 = a.y;
      let an = Math.atan2(y - y0, x - x0);
      if (x !== x0 || y !== y0) a.angle = an;
      a.x = x;
      a.y = y;
      if (a.c.i === 0) emitConfetti(a, dt, x0, y0);
      if (obstructed(g.map, x0, y0, x - x0, y - y0)) continue;
      let stopped = a.sweep?.(a, x0, y0, x, y);
      if (t - a.last >= .011) {
        a.trail.push({
          x,
          y,
          t
        });
        a.last = t;
        if (a.trail.length > 32) a.trail.shift();
      }
      if (u >= 1 || stopped) {
        a.onHit?.();
      } else aliveShots.push(a);
    }
    shots = aliveShots;
    updateConfetti(dt);
    updateMobilityBananas(dt);
    fx = fx.filter(f => t - f.start < f.life);
    for (let q of particles) {
      q.age += dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vy += q.g * dt;
      q.vx *= Math.exp(-dt * .9);
    }
    particles = particles.filter(q => q.age < q.life);
    for (let [k, v] of stContacts) if (t - v.last > .45) stContacts.delete(k);
    if (stFlow && t - stFlow.last > .45) stFlow = null;
    trim();
  }
  function ell(c, x, y, rx, ry, col) {
    if (rx <= 0 || ry <= 0) return;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.fillStyle = col;
    c.fill();
  }
  function path(c, fill, fn, stroke = null, width = 1) {
    c.beginPath();
    fn(c);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function grad(c, x, y, X, Y, stops) {
    let g = c.createLinearGradient(x, y, X, Y);
    for (let [p, col] of stops) g.addColorStop(p, col);
    return g;
  }
  function glow(x, y, r, col = '#efc866', a = .35) {
    if (r <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(a, 0, 1);
    let g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, '#00000000');
    ell(ctx, x, y, r, r, g);
    ctx.restore();
  }
  function ring(x, y, r, a = 1, ratio = .25, col = '#ffe2a0', width = 1.5) {
    if (r <= 0 || a <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(a, 0, 1);
    ctx.strokeStyle = col;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.ellipse(x, y, r, Math.max(1, r * ratio), 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  function streak(x, y, x2, y2, width, alpha = 1, col = '#ffe1a0') {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.lineCap = 'round';
    path(ctx, null, c => {
      c.moveTo(x, y);
      c.lineTo(x2, y2);
    }, col, width);
    ctx.restore();
  }
  function bananaArt() {
    return bananaSprite;
  }
  function drawBanana(x, y, a, size, alpha = 1) {
    if(!bananaSprite.naturalWidth)return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.drawImage(bananaArt(), -size * .5, -size * .3118811881, size, size * .6237623762);
    ctx.restore();
  }
  function drawBananaProjectile(x, y, a, size, T, alpha = 1, glow = false, gold = false) {
    if (!bananaSprite.complete || !bananaSprite.naturalWidth) return;
    // v37.36 (blocker #6): fx-headglow blit behind flying bananas, mirroring
    // the preview's drawBanana — 'lighter', size x1.4 (x1.7 gold), alpha
    // .4 (.75 gold). Projectiles only; props/orbit bananas pass glow=false.
    if (glow && sprReady(SPR['fx-headglow'])) {
      const gw = size * (gold ? 1.7 : 1.4);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (gold ? .75 : .4) * alpha;
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.drawImage(SPR['fx-headglow'], -gw / 2, -gw / 2, gw, gw);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(a);
    // §1 round 24: a heading banana flying left (past +-90deg) renders
    // upside-down under pure rotation — flip Y after the rotate so it is
    // mirrored right-side-up. Tumbling draws (orbit bananas) opt out via
    // glow=false AND are not heading projectiles; shots always flip.
    if (glow && Math.cos(a) < 0) ctx.scale(1, -1);
    ctx.drawImage(bananaSprite, -size * .95, -size * bananaSprite.naturalHeight / bananaSprite.naturalWidth / 2, size, size * bananaSprite.naturalHeight / bananaSprite.naturalWidth);
    ctx.restore();
  }
  function dust(x, y, r, u, seed, n) {
    let rr = rng(seed);
    for (let j = 0; j < n; j++) {
      let a = rr() * TAU,
        rad = r * (.3 + rr() * .7) * u;
      let X = x + Math.cos(a) * rad,
        Y = y + Math.sin(a) * rad * .68;
      ell(ctx, X, Y, 1 + rr() * 1.5, 1 + rr(), j % 3 ? '#ffe8b0a0' : '#a1dcf1a0');
    }
  }
  // New v12 artwork: independent skill choreography, cached forged bow and atmospheric materials.
  function bowArt(T) {
    let k = 'new-forged-' + T;
    if (artCache.has(k)) return artCache.get(k);
    let c = document.createElement('canvas');
    c.width = 360;
    c.height = 680;
    let g = c.getContext('2d');
    g.translate(140, 340);
    g.lineJoin = 'round';
    for (let side of [-1, 1]) {
      g.save();
      g.scale(1, side);
      let shape = q => {
        q.moveTo(-13, -24);
        q.bezierCurveTo(16, -75, 77, -129, 55, -190);
        q.quadraticCurveTo(44, -229, 12, -272);
        q.quadraticCurveTo(40, -259, 69, -221);
        q.bezierCurveTo(104, -151, 65, -85, 13, -24);
        q.closePath();
      };
      path(g, grad(g, -15, -100, 80, -100, [[0, '#382719'], [.18, '#966326'], [.35, '#fff2bb'], [.48, '#c99743'], [.72, '#674019'], [.9, '#f4d89a'], [1, '#5b3719']]), shape, '#382619', 3);
      path(g, null, q => {
        q.moveTo(1, -31);
        q.bezierCurveTo(46, -91, 82, -149, 60, -197);
        q.quadraticCurveTo(42, -243, 12, -272);
      }, '#fff5d0', 2.5);
      for (let j = 0; j < 5 + T; j++) {
        let u = (j + 1) / (7 + T),
          x = 17 + 49 * Math.sin(u * Math.PI * .85),
          y = -35 - u * 210;
        g.save();
        g.translate(x, y);
        g.rotate(-.4 + u * .7);
        path(g, grad(g, -8, -12, 8, 12, [[0, '#102b48'], [.4, '#76c4df'], [.55, '#dffaff'], [1, '#173a60']]), q => {
          q.moveTo(0, -12);
          q.lineTo(7, 0);
          q.lineTo(0, 12);
          q.lineTo(-7, 0);
          q.closePath();
        }, '#e4bd72', 1.8);
        g.restore();
      }
      ell(g, 12, -272, 4, 5, '#32241b');
      g.restore();
    }
    path(g, grad(g, -17, 0, 17, 0, [[0, '#1d1614'], [.4, '#956d4d'], [1, '#2a1b15']]), q => q.roundRect(-17, -38, 34, 76, 8), '#d3a25a', 2);
    for (let j = 0; j < 9; j++) path(g, null, q => {
      q.moveTo(-15, -33 + j * 8);
      q.lineTo(15, -27 + j * 8);
    }, '#c6a47a', 2);
    artCache.set(k, c);
    return c;
  }
  function drawBow(x, y, T, h, dir = 1, tension = 0, angle = 0, opacity = 1) {
    // Pack: the bow is the generated bow<tier> sprite (string on the
    // archer's side, convex back toward the target). Tier II's Mongolian
    // recurve was generated facing right and must NOT be mirrored beyond
    // the standard facing flip (preview round-9 regression).
    const im = SPR['bow' + (T + 1)];
    if (!sprReady(im)) return;
    const w = h * im.naturalWidth / im.naturalHeight;
    ctx.save();
    ctx.globalAlpha *= clamp(opacity, 0, 1);
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.rotate(angle);
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  // Tier-VII portal (preview drawPortal port): fiery ring sprite rotating
  // over a soft glow disc; scale 1 -> R = 46px.
  function drawPortal(x, y, scale = 1) {
    const im = SPR.portal;
    if (!sprReady(im)) return;
    const R = 46 * scale;
    ctx.save();
    ctx.translate(x, y);
    if (sprReady(SPR['fx-glow'])) {
      ctx.globalAlpha = .3;
      ctx.drawImage(SPR['fx-glow'], -R * 1.35, -R * 1.35, R * 2.7, R * 2.7);
      ctx.globalAlpha = 1;
    }
    ctx.rotate(t * 2.2);
    ctx.drawImage(im, -R, -R, R * 2, R * 2);
    ctx.restore();
  }
  // The pack's single bow draw: driven by bowState (set at cast time),
  // positioned at the grip with the 0.07s raise/lower dip (motion only,
  // never an alpha fade).
  function drawBowState() {
    if (!bowState) return;
    if (t > bowState.until) {
      bowState = null;
      return;
    }
    const T = tier(),
      im = SPR['bow' + (T + 1)];
    if (!sprReady(im)) return;
    const great = bowState.kind === 'great',
      baseH = great ? (128 + T * 16) * 1.55 : 118 + scales[T] * 22,
      h = baseH * (bowState.scale || 1),
      w = h * im.naturalWidth / im.naturalHeight,
      bx = p.x + p.dir * (great ? 58 : 44),
      by = p.y - 58,
      bk = Math.min(easeOut((t - bowState.shownAt) / .07), clamp((bowState.until - t) / .07, 0, 1));
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(p.dir, 1);
    ctx.translate(0, (1 - bk) * 9);
    ctx.rotate((bowState.angle || 0) + (1 - bk) * .55);
    if (T >= 5 && sprReady(SPR['fx-glow'])) {
      ctx.globalAlpha = .35;
      ctx.drawImage(SPR['fx-glow'], -w * .6, -h * .6, w * 1.2, h * 1.2);
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
    ctx.restore();
    if (T >= 6 && great) {
      const m = muzzle();
      drawPortal(m.x, m.y, 1.25);
    }
  }
  function drawPortalState() {
    if (!portalState) return;
    if (t > portalState.until) {
      portalState = null;
      return;
    }
    const open = clamp((t - portalState.t0) / .18, 0, 1),
      shut = clamp((portalState.until - t) / .25, 0, 1),
      sc = easeOut(Math.min(open, shut)),
      R = portalState.r * (.55 + .45 * sc);
    if (R <= 1.5) return;
    ctx.save();
    ctx.globalAlpha = Math.min(open, shut);
    ctx.translate(portalState.x, portalState.y);
    if (sprReady(SPR['fx-glow'])) {
      ctx.globalAlpha *= .3;
      ctx.drawImage(SPR['fx-glow'], -R * 1.5, -R * 1.5, R * 3, R * 3);
      ctx.globalAlpha = Math.min(open, shut);
    }
    ctx.rotate(t * 1.9);
    if (sprReady(SPR.portal)) ctx.drawImage(SPR.portal, -R, -R, R * 2, R * 2);
    ctx.restore();
  }

  // Solar Piercer exclusive greatbow: cached forged metal, animated arcane assemblies.
  function solarBowArt(T) {
    let k = 'solar-azure-v18-' + T;
    if (artCache.has(k)) return artCache.get(k);
    let c = document.createElement('canvas');
    c.width = 560;
    c.height = 800;
    let g = c.getContext('2d');
    g.translate(220, 400);
    let metal = grad(g, -35, 0, 145, 0, [[0, '#102a56'], [.18, '#285f9e'], [.34, '#eafaff'], [.48, '#69b9ed'], [.65, '#183e78'], [.82, '#b8e7ff'], [1, '#315d9a']]);
    for (let side of [-1, 1]) {
      g.save();
      g.scale(1, side);
      let w = 12 + T * 4;
      path(g, metal, q => {
        q.moveTo(-24, -34);
        q.bezierCurveTo(20, -95, 96 + w, -145, 65, -220);
        q.quadraticCurveTo(42, -282, 12, -320);
        q.quadraticCurveTo(74, -300, 92 + w, -240);
        q.bezierCurveTo(155 + w, -150, 75, -72, 24, -34);
        q.closePath();
      }, '#d9b65c', 4);
      path(g, null, q => {
        q.moveTo(1, -43);
        q.bezierCurveTo(85, -110, 113, -170, 75, -235);
        q.lineTo(12, -320);
      }, '#fff1c1', 3);
      for (let j = 0; j < 2 + T; j++) {
        let u = (j + 1) / (3 + T),
          x = 35 + 65 * Math.sin(u * Math.PI * .85),
          y = -45 - u * 245;
        g.save();
        g.translate(x, y);
        g.rotate(-.6 + u);
        path(g, metal, q => {
          q.moveTo(-12, 14);
          q.quadraticCurveTo(18, -12, 28 + T * 5, -48);
          q.quadraticCurveTo(39 + T * 5, -9, 12, 20);
          q.closePath();
        }, '#e9c65e', 2);
        path(g, grad(g, -12, -15, 12, 15, [[0, '#142f56'], [.35, '#6cccf5'], [.5, '#e8ffff'], [1, '#12335f']]), q => {
          q.moveTo(0, -15);
          q.lineTo(11, 0);
          q.lineTo(0, 15);
          q.lineTo(-11, 0);
          q.closePath();
        }, '#f1d18a', 2);
        g.restore();
      }
      if (T >= 3) {
        path(g, metal, q => {
          q.moveTo(45, -85);
          q.bezierCurveTo(145, -105, 180 + T * 5, -180, 152, -245);
          q.quadraticCurveTo(145, -172, 90, -145);
          q.closePath();
        }, '#e9c65e', 3);
        path(g, null, q => {
          q.moveTo(66, -104);
          q.quadraticCurveTo(151, -155, 152, -245);
        }, '#fff3c4', 2);
      }
      for (let j = 0; j < 2 + T; j++) {
        let u = j / (2 + T),
          xx = 65 + 45 * Math.sin(u * Math.PI),
          yy = -85 - u * 185;
        path(g, grad(g, xx, yy, xx + 65, yy - 45, [[0, '#326ca8'], [.45, '#f5fcff'], [.7, '#bce8ff'], [1, '#ffffff']]), q => {
          q.moveTo(xx, yy + 18);
          q.quadraticCurveTo(xx + 38, yy - 4, xx + 48 + T * 3, yy - 55);
          q.quadraticCurveTo(xx + 65, yy - 12, xx + 12, yy + 24);
          q.closePath();
        }, '#d7b75f', 1.5);
      }
      ell(g, 12, -320, 5, 7, '#3b281c');
      g.restore();
    }
    path(g, metal, q => q.roundRect(-26, -57, 52, 114, 13), '#e9c65e', 3);
    for (let j = 0; j < 10; j++) path(g, null, q => {
      q.moveTo(-21, -46 + j * 9);
      q.lineTo(21, -40 + j * 9);
    }, '#17385e', 4);
    artCache.set(k, c);
    return c;
  }
  function drawSolarBow(x, y, T, h, dir, tension, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.rotate(angle);
    const k = h / 800,
      tx = 12 * k,
      ty = 320 * k,
      pull = -h * (.04 + .22 * clamp(tension, 0, 1));
    const n = 2 + T,
      pulse = .65 + .35 * Math.sin(t * 22);
    // Flowing ribbons trace the limbs, with travelling light moving from nock to grip.
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(1, side);
      glow(h * .10, -h * .23, h * .23, '#42baff', .22 + T * .025);
      for (let j = 0; j < n; j++) {
        const phase = t * 3.8 + j * TAU / n,
          off = Math.sin(phase) * h * .035,
          w = h * (.012 + T * .002);
        const g = grad(ctx, 0, -ty, h * .22, 0, [[0, '#55baff00'], [.25, '#46cfffaa'], [.55, '#e9ffff'], [.8, '#76dfffbb'], [1, '#fff0a000']]);
        path(ctx, g, q => {
          q.moveTo(tx, -ty);
          q.bezierCurveTo(h * .22 + off, -h * .30, h * .28 - off, -h * .16, -h * .02, 0);
          q.bezierCurveTo(h * .28 - off + w, -h * .16, h * .22 + off + w, -h * .30, tx, -ty);
          q.closePath();
        });
      }
      ctx.restore();
    }
    ctx.drawImage(solarBowArt(T), -220 * k, -400 * k, 560 * k, 800 * k);
    path(ctx, null, q => {
      q.moveTo(tx, -ty);
      q.lineTo(pull, 0);
      q.lineTo(tx, ty);
    }, '#23538b', Math.max(2, h * .012));
    ctx.save();
    ctx.shadowColor = '#65dcff';
    ctx.shadowBlur = 5 + T * 2;
    path(ctx, null, q => {
      q.moveTo(tx, -ty);
      q.lineTo(pull, 0);
      q.lineTo(tx, ty);
    }, '#efffff', Math.max(1, h * .0045));
    ctx.restore();
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(1, side);
      for (let j = 0; j < 5 + T * 3; j++) {
        const u = (t * (1.4 + T * .12) + j / (5 + T * 3)) % 1,
          yy = -ty * (1 - u),
          xx = h * (.015 + .17 * Math.sin(u * Math.PI)) + Math.sin(t * 5 + j) * h * .018;
        const alpha = Math.sin(u * Math.PI);
        ctx.globalAlpha = alpha;
        glow(xx, yy, h * .035, j % 4 === 0 ? '#ffe26c' : '#83eaff', .65);
        path(ctx, null, q => {
          q.moveTo(xx, yy);
          q.lineTo(xx - h * .012, yy - h * .045);
        }, j % 4 === 0 ? '#fff0a0' : '#e8ffff', Math.max(1, h * .004));
      }
      ctx.globalAlpha = 1;
      if (T >= 3) {
        for (let j = 0; j < T - 1; j++) {
          const a = t * 2.4 + j * TAU / (T - 1),
            xx = h * (.13 + .12 * Math.cos(a)),
            yy = -h * .23 + h * .10 * Math.sin(a);
          ctx.save();
          ctx.translate(xx, yy);
          ctx.rotate(a);
          ctx.shadowColor = '#70dcff';
          ctx.shadowBlur = 8;
          path(ctx, grad(ctx, -5, -8, 5, 8, [[0, '#ffffff'], [.45, '#8be8ff'], [1, '#2364b1']]), q => {
            q.moveTo(0, -h * .035);
            q.lineTo(h * .016, 0);
            q.lineTo(0, h * .035);
            q.lineTo(-h * .016, 0);
            q.closePath();
          }, '#ffe5a0', 1);
          ctx.restore();
        }
      }
      ctx.restore();
    }
    glow(pull, 0, h * .09, '#b6f4ff', .45 * pulse);
    ctx.restore();
  }

  // Soft tapered air sheets, not projectile attachments. All points stay behind the banana silhouette.
  function airSheet(x, y, angle, len, w, alpha, seed = 0, warm = false) {
    if (len <= 0 || w <= 0 || alpha <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha *= clamp(alpha, 0, 1);
    let g = grad(ctx, -len, 0, 0, 0, [[0, '#ffffff00'], [.28, warm ? '#c69b4c25' : '#84c8df25'], [.75, warm ? '#ffe6b18a' : '#c6f0ff80'], [1, '#ffffff00']]);
    path(ctx, g, q => {
      q.moveTo(0, 0);
      q.bezierCurveTo(-len * .22, -w * .6, -len * .7, -w * (.8 + .15 * Math.sin(seed)), -len, -w * .2);
      q.bezierCurveTo(-len * .65, w * .35, -len * .25, w * .65, 0, 0);
      q.closePath();
    });
    for (let j = 0; j < 3; j++) {
      let k = j - 1;
      path(ctx, null, q => {
        q.moveTo(-len * .04, k * w * .08);
        q.bezierCurveTo(-len * .35, k * w * .42 + Math.sin(seed + j) * w * .2, -len * .7, k * w * .65, -len, k * w * .3);
      }, warm ? '#ffe7b38a' : '#d9f7ff80', Math.max(.6, w * .025));
    }
    ctx.restore();
  }
  function arcBand(x, y, rx, ry, angle, span, alpha, warm = false) {
    if (rx <= 0 || ry <= 0 || alpha <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha *= clamp(alpha, 0, 1);
    let g = grad(ctx, -rx, -ry, rx, ry, [[0, '#ffffff00'], [.45, warm ? '#f5c87399' : '#a5dce999'], [.7, '#fff8e4cc'], [1, '#ffffff00']]);
    path(ctx, g, q => {
      q.ellipse(0, 0, rx, ry, 0, -span, span);
      q.ellipse(0, 0, rx * .82, ry * .72, 0, span, -span, true);
      q.closePath();
    });
    ctx.restore();
  }

  // Solar Piercer: independent condensation and persistent contact field.
  function stContact(x, y, c) {
    burstPlate(x, y, false); // v37.32 FIX A: V stream hits get the burst plate too
    let m = c.targets[0],
      key = m?.id ?? c.id,
      old = stContacts.get(key),
      dir = Math.sign(x - p.x) || c.dir;
    stContacts.set(key, {
      x,
      y,
      m,
      dir,
      sc: c.sc,
      tier: c.tier,
      last: t,
      start: old && t - old.last < .4 ? old.start : t
    });
    let r = rng(++serial + c.seed);
    for (let j = 0; j < 4; j++) {
      let v = 45 + r() * 125,
        side = j % 2 ? 1 : -1;
      particles.push({
        x: x - dir * 8,
        y,
        vx: dir * v * .35,
        vy: side * v,
        g: j === 3 ? 180 : 12,
        age: 0,
        life: .18 + r() * .32,
        sz: 1 + r() * c.sc,
        kind: j === 3 && r() < .18 ? 2 : j % 2 ? 1 : 0,
        color: j === 0 ? '#f8d88d' : '#d3ecf5'
      });
    }
    if (particles.length > 1000) particles.splice(0, particles.length - 1000);
  }
  function stWake(a) {
    let d = Math.hypot(a.x - a.from.x, a.y - a.from.y),
      margin = a.size * .99 + 5,
      len = Math.min(125, d - margin);
    if (len < 2) return;
    let ang = a.angle,
      x = a.x - Math.cos(ang) * margin,
      y = a.y - Math.sin(ang) * margin,
      w = 3 + a.c.sc * 1.8;
    airSheet(x, y, ang, len, w, .58, (t - a.start) * 22, false);
  }
  function stFilament(len, w, side, seed, alpha) {
    let g = grad(ctx, 0, 0, len, 0, [[0, '#cbe9fa00'], [.16, '#cbe9fa88'], [.75, '#edf9ff99'], [1, '#edf9ff00']]);
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = g;
    ctx.lineWidth = .8 + seed * .13;
    ctx.beginPath();
    for (let j = 0; j <= 40; j++) {
      let u = j / 40,
        x = len * u,
        y = side * w * Math.sin(Math.PI * u) * (.7 + .22 * Math.sin(u * 18 - t * 17 + seed)) + Math.sin(u * 32 - t * 23 + seed) * w * .12 * Math.sin(Math.PI * u);
      if (j === 0) ctx.moveTo(x, y);else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
  function drawSTFlow() {
    let f = stFlow;
    if (!f) return;
    let fade = clamp(1 - (t - f.last) / .4, 0, 1),
      build = clamp((t - f.start) / 1.5, 0, 1),
      strength = fade * (.2 + .8 * build),
      a = shots.filter(q => q.c.i === 2);
    if (!a.length) return;
    let lead = a.reduce((x, y) => Math.hypot(x.x - f.from.x, x.y - f.from.y) > Math.hypot(y.x - f.from.x, y.y - f.from.y) ? x : y),
      dx = lead.x - f.from.x,
      dy = lead.y - f.from.y,
      len = Math.hypot(dx, dy) - lead.size * 1.05;
    if (len < 5) return;
    let w = (6 + f.sc * 6) * (.4 + .6 * build);
    ctx.save();
    ctx.translate(f.from.x, f.from.y);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.globalAlpha *= strength;
    let g = grad(ctx, 0, -w, 0, w, [[0, '#b2e2ff00'], [.22, '#b2e2ff18'], [.5, '#eaf8ff36'], [.78, '#b2e2ff18'], [1, '#b2e2ff00']]);
    path(ctx, g, q => {
      q.moveTo(0, 0);
      q.bezierCurveTo(len * .22, -w, len * .65, -w, len, 0);
      q.bezierCurveTo(len * .65, w, len * .22, w, 0, 0);
      q.closePath();
    });
    for (let j = 0; j < 2 + f.tier; j++) stFilament(len, w, j % 2 ? 1 : -1, j, .38 + .25 * build);
    let rr = rng(1234);
    for (let j = 0; j < 12 + f.tier * 4; j++) {
      let u = (rr() + t * (.9 + rr() * .7)) % 1,
        x = u * len,
        y = (rr() - .5) * w * 1.7 * Math.sin(u * Math.PI);
      ell(ctx, x, y, 2 + rr() * 5, .45 + rr() * .65, '#e2f5ff55');
    }
    ctx.restore();
  }
  function drawSTContacts() {
    for (let f of stContacts.values()) {
      let z = alive(f.m) ? center(f.m) : f,
        fade = clamp(1 - (t - f.last) / .42, 0, 1),
        b = clamp((t - f.start) / 1.2, 0, 1),
        w = 10 + f.sc * 8,
        x = z.x - f.dir * 8,
        y = z.y;
      glow(x, y, w * .7, '#fff3cc', fade * .42);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(f.dir, 1);
      for (let j = 0; j < 3 + f.tier; j++) {
        let u = (t * 3 + j / (3 + f.tier)) % 1,
          r = w * (.35 + u * .85);
        arcBand(4 + u * 12, 0, r * .25, r, 0, 1.5, fade * (1 - u) * (.3 + .45 * b), false);
      }
      for (let j of [-1, 1]) {
        let g = grad(ctx, 0, 0, w * 2, j * w, [[0, '#f5faff80'], [1, '#b5e0f000']]);
        path(ctx, g, q => {
          q.moveTo(0, 0);
          q.bezierCurveTo(w * .2, j * w, w, j * w * 1.1, w * 2, j * w * .65);
          q.quadraticCurveTo(w, j * w * .35, 0, 0);
        });
      }
      ctx.restore();
      if (alive(f.m)) {
        let ground = f.m.y;
        for (let j = 0; j < 5; j++) {
          let u = (t * 1.7 + j / 5) % 1;
          ctx.save();
          ctx.globalAlpha = fade * (1 - u) * .22;
          ell(ctx, z.x + f.dir * u * w * 2, ground - 3 - u * 8, 5 + u * w * .55, 2 + u * 4, '#d5c8a6');
          ctx.restore();
        }
      }
    }
  }
  function basicWake(a) {
    const j = a.c.stage || 0,
      age = Math.max(0, t - a.start),
      margin = a.size * 1.02 + 6,
      len = Math.min(Math.hypot(a.x - a.from.x, a.y - a.from.y) - margin, [105, 135, 165, 352][j]);
    if (len <= 1) return;
    const w = [5, 7, 10, 21][j] * Math.min(a.c.sc, 3.4),
      build = clamp(age / .09, 0, 1);
    ctx.save();
    ctx.translate(a.x - Math.cos(a.angle) * margin, a.y - Math.sin(a.angle) * margin);
    ctx.rotate(a.angle);
    // Each point along the wake represents older air: compression, expansion, rolling shear, evaporation.
    for (let side of [-1, 1]) for (let layer = 0; layer < 2 + Math.floor(j / 2); layer++) {
      const n = 20,
        points = [];
      for (let k = 0; k <= n; k++) {
        let u = k / n,
          spread = Math.sin(Math.PI * u) ** .7,
          curl = clamp((u - .25) / .55, 0, 1),
          yy = side * w * spread * (.36 + layer * .27 + .24 * curl * Math.sin(u * 19 - age * 15 + layer * 2));
        points.push([-len * u, yy]);
      }
      let g = grad(ctx, -len, 0, 0, 0, [[0, '#d5edff00'], [.25, '#b8d9e322'], [.6, '#cbeeff70'], [.9, '#f3fbff95'], [1, '#ffffff00']]);
      ctx.globalAlpha = build * (.8 - layer * .13);
      ctx.strokeStyle = g;
      ctx.lineWidth = Math.max(.7, w * .12);
      ctx.beginPath();
      points.forEach(([x, y], k) => k ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.stroke();
    }
    const blob = wakeBlob();
    for (let k = 0; k < 5 + j * 3; k++) {
      let u = (k + .5) / (5 + j * 3),
        phase = age * 8 + u * 15,
        x = -len * u,
        y = Math.sin(phase) * w * Math.sin(Math.PI * u),
        r = Math.max(.7, w * (.10 + .20 * u)),
        alpha = build * Math.sin(Math.PI * u) * .22;
      if (blob) {
        // Pre-baked radial blob (alpha 1 -> 0) with the envelope applied
        // via globalAlpha — replaces a fresh radial gradient + fillRect
        // per mote per frame (same colour/profile, shockBlob pattern).
        ctx.globalAlpha = alpha;
        ctx.drawImage(blob, x - r, y - r, 2 * r, 2 * r);
      } else {
        let g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(220,242,255,${alpha})`);
        g.addColorStop(1, 'rgba(220,242,255,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
    }
    ctx.restore();
  }
  // Lazily baked soft radial blob for basicWake motes (64x64, baked once).
  let WAKE_BLOB = null,
    WAKE_BLOB_TRIED = false;
  function wakeBlob() {
    if (WAKE_BLOB || WAKE_BLOB_TRIED) return WAKE_BLOB;
    WAKE_BLOB_TRIED = true;
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d'),
      gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(220,242,255,1)');
    gr.addColorStop(1, 'rgba(220,242,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return WAKE_BLOB = c;
  }
  // Basic attack: tier and combo scaled world-space confetti.
  function cascadeScale(a) {
    return [.10, .20, .30, .45, .65, .80, 1][a.c.tier || 0] * [.15, .30, .60, 1][a.c.stage || 0];
  }
  function emitConfetti(a, dt, x0, y0) {
    const tier = a.c.tier || 0,
      stage = a.c.stage || 0,
      intensity = cascadeScale(a),
      rr = a.confettiRng || (a.confettiRng = rng((a.c.seed | 0) ^ Math.round(a.start * 100000) ^ 0x71ab52));
    a.confettiDebt = (a.confettiDebt ?? Math.max(1, 3 * intensity)) + dt * 163 * intensity;
    const n = Math.min(24, Math.floor(a.confettiDebt));
    a.confettiDebt -= n;
    const cs = Math.cos(a.angle),
      sn = Math.sin(a.angle),
      speed = Math.hypot(a.x - x0, a.y - y0) / Math.max(dt, .001);
    for (let k = 0; k < n; k++) {
      const rear = rr() < (stage === 3 ? .62 : stage === 2 ? .48 : .35),
        front = !rear && rr() < .55,
        side = rr() < .5 ? -1 : 1;
      const along = rear ? -a.size * (.85 + rr() * (stage === 3 ? 1.35 : .75)) : front ? a.size * (.12 + rr() * .20) : -a.size * (.35 + rr() * .55);
      const lateral = rear ? (rr() - .5) * a.size * .30 : side * a.size * (.30 + rr() * .19),
        u = rr(),
        v = speed * (rear ? .12 : front ? .65 : .30) + rr() * 95,
        cross = rear ? (rr() - .5) * 45 : side * (35 + rr() * 115);
      confetti.push({
        x: mix(x0, a.x, u) + cs * along - sn * lateral,
        y: mix(y0, a.y, u) + sn * along + cs * lateral,
        vx: cs * v - sn * cross,
        vy: sn * v + cs * cross - 25 - rr() * 60,
        age: 0,
        life: (.48 + rr() * .55) * (.65 + .35 * intensity),
        r: (2 + rr() * 3.5) * (.65 + .35 * intensity),
        spin: rr() * TAU,
        omega: (rr() - .5) * 13,
        phase: rr() * TAU,
        petal: tier > 0 && rr() < .56
      });
    }
    if (confetti.length > 700) confetti.splice(0, confetti.length - 700);
  }
  function emitMobilityBananas(m, dt, oldX, oldY = p.y) {
    const T = m.tier + 1, // pack §4 rates use the 1-based tier number
      rate = 12 + T * 7;
    m.bananaCarry += dt * rate;
    while (m.bananaCarry >= 1) {
      m.bananaCarry--;
      const r = Math.random,
        sz = 13 + T * 1.3 + r() * 8;
      mobilityBananas.push({
        x: p.x - m.dir * (55 + r() * 24),
        y: p.y - 25 - r() * 32,
        vx: -m.dir * (45 + r() * 100),
        vy: -25 - r() * 90,
        age: 0,
        life: .48 + T * .055 + r() * .35,
        size: sz,
        angle: r() * TAU,
        spin: (r() - .5) * 12
      });
    }
    if (mobilityBananas.length > 160) mobilityBananas.splice(0, mobilityBananas.length - 160);
  }
  function updateMobilityBananas(dt) {
    for (const q of mobilityBananas) {
      q.age += dt;
      q.vx *= Math.exp(-dt * 1.8);
      q.vy += dt * 380;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.angle += q.spin * dt;
      if (q.y > G - q.size * .25) {
        q.y = G - q.size * .25;
        q.vy = 0;
        q.vx *= Math.exp(-dt * 8);
        q.spin *= Math.exp(-dt * 8);
      }
    }
    mobilityBananas = mobilityBananas.filter(q => q.age < q.life);
  }
  function drawMobilityBananas() {
    if (!bananaSprite.complete || !bananaSprite.naturalWidth) return;
    for (const q of mobilityBananas) {
      ctx.save();
      ctx.translate(q.x, q.y);
      ctx.rotate(q.angle);
      ctx.globalAlpha = Math.min(1, q.age / .035) * Math.min(1, (q.life - q.age) / .25);
      const h = q.size * bananaSprite.naturalHeight / bananaSprite.naturalWidth;
      ctx.drawImage(bananaSprite, -q.size / 2, -h / 2, q.size, h);
      ctx.restore();
    }
  }
  function updateConfetti(dt) {
    for (const q of confetti) {
      q.age += dt;
      q.vx *= Math.exp(-dt * 2.2);
      q.vy += dt * (q.petal ? 115 : 235);
      q.vy *= Math.exp(-dt * .8);
      q.x += (q.vx + Math.sin(q.age * 15 + q.phase) * (q.petal ? 22 : 5)) * dt;
      q.y += q.vy * dt;
      q.spin += q.omega * dt;
    }
    confetti = confetti.filter(q => q.age < q.life);
  }
  // Pre-baked confetti sprites (benchmarked top Z cost: ~200 alive
  // confetti x 1 linear gradient + ~9 path strokes each per frame).
  // Petal/shard are baked once at r = CONFETTI_BAKE_R with the original
  // gradients/paths; stroke widths are pre-scaled by bakeR/avgR so the
  // on-screen widths match. Per frame each confetti is one drawImage
  // under the same rotate/fold/alpha envelope. Headless -> null, and
  // drawConfetti falls back to the original procedural drawing.
  const CONFETTI_BAKE_R = 24;
  let CONFETTI_SPR = null,
    CONFETTI_TRIED = false;
  function confettiSprites() {
    if (CONFETTI_SPR || CONFETTI_TRIED) return CONFETTI_SPR;
    CONFETTI_TRIED = true;
    if (typeof document === 'undefined') return null;
    const S = CONFETTI_BAKE_R,
      lw = S / 3.5; // bake-to-screen stroke-width compensation
    const bake = (w, h, ax, ay, draw) => {
      const c = document.createElement('canvas');
      c.width = Math.ceil(w);
      c.height = Math.ceil(h);
      const g = c.getContext('2d');
      g.translate(ax, ay);
      draw(g);
      return {c, ax, ay, w: c.width, h: c.height};
    };
    const petal = bake(2.4 * S, 3.3 * S, 1.2 * S, 1.65 * S, g => {
      const r = S;
      path(g, grad(g, -r, -r, r, r, [[0, '#fff7bd'], [.25, '#f8d66b'], [.6, '#dba23b'], [1, '#936022']]), c => {
        c.moveTo(0, r * 1.5);
        c.bezierCurveTo(-r * 1.2, r * .1, -r * .8, -r * 1.4, r * .25, -r * 1.65);
        c.bezierCurveTo(r * 1.1, -r * .6, r * .8, r * .7, 0, r * 1.5);
        c.closePath();
      });
      path(g, null, c => {
        c.moveTo(0, r * 1.3);
        c.quadraticCurveTo(-r * .22, 0, r * .25, -r * 1.4);
      }, '#fff0a6aa', .45 * lw);
      for (let j = 0; j < 3; j++) {
        path(g, null, c => {
          c.moveTo(0, r * (.8 - j * .55));
          c.lineTo(-r * .5, r * (.2 - j * .55));
          c.moveTo(0, r * (.8 - j * .55));
          c.lineTo(r * .5, r * (.3 - j * .55));
        }, '#ad77284d', .35 * lw);
      }
    });
    const shard = bake(2.8 * S, 1.6 * S, 1.4 * S, .8 * S, g => {
      const r = S;
      path(g, grad(g, -r, -r, r, r, [[0, '#a36a20'], [.28, '#fff4b3'], [.48, '#f2bd45'], [.7, '#9f671c'], [1, '#ffe8a0']]), c => {
        c.moveTo(-r * 1.4, -r * .3);
        c.lineTo(r * .2, -r * .8);
        c.lineTo(r * 1.2, r * .1);
        c.lineTo(-r * .2, r * .7);
        c.closePath();
      });
      path(g, null, c => {
        c.moveTo(-r * 1.4, -r * .3);
        c.lineTo(r * .2, -r * .8);
        c.lineTo(r * 1.2, r * .1);
      }, '#fff8d4', .55 * lw);
    });
    return CONFETTI_SPR = {petal, shard};
  }
  function drawConfetti() {
    const spr = confettiSprites();
    for (const q of confetti) {
      const u = q.age / q.life,
        r = q.r,
        fold = .28 + .72 * Math.abs(Math.cos(q.age * 9 + q.phase));
      ctx.save();
      ctx.translate(q.x, q.y);
      ctx.rotate(q.spin);
      ctx.scale(fold, 1);
      ctx.globalAlpha = Math.min(1, q.age / .025) * (1 - u) ** .7;
      if (spr) {
        const sp = q.petal ? spr.petal : spr.shard,
          k = r / CONFETTI_BAKE_R;
        ctx.drawImage(sp.c, -sp.ax * k, -sp.ay * k, sp.w * k, sp.h * k);
        ctx.restore();
        continue;
      }
      if (q.petal) {
        const g = grad(ctx, -r, -r, r, r, [[0, '#fff7bd'], [.25, '#f8d66b'], [.6, '#dba23b'], [1, '#936022']]);
        path(ctx, g, c => {
          c.moveTo(0, r * 1.5);
          c.bezierCurveTo(-r * 1.2, r * .1, -r * .8, -r * 1.4, r * .25, -r * 1.65);
          c.bezierCurveTo(r * 1.1, -r * .6, r * .8, r * .7, 0, r * 1.5);
          c.closePath();
        });
        path(ctx, null, c => {
          c.moveTo(0, r * 1.3);
          c.quadraticCurveTo(-r * .22, 0, r * .25, -r * 1.4);
        }, '#fff0a6aa', .45);
        for (let j = 0; j < 3; j++) {
          path(ctx, null, c => {
            c.moveTo(0, r * (.8 - j * .55));
            c.lineTo(-r * .5, r * (.2 - j * .55));
            c.moveTo(0, r * (.8 - j * .55));
            c.lineTo(r * .5, r * (.3 - j * .55));
          }, '#ad77284d', .35);
        }
      } else {
        const g = grad(ctx, -r, -r, r, r, [[0, '#a36a20'], [.28, '#fff4b3'], [.48, '#f2bd45'], [.7, '#9f671c'], [1, '#ffe8a0']]);
        path(ctx, g, c => {
          c.moveTo(-r * 1.4, -r * .3);
          c.lineTo(r * .2, -r * .8);
          c.lineTo(r * 1.2, r * .1);
          c.lineTo(-r * .2, r * .7);
          c.closePath();
        });
        path(ctx, null, c => {
          c.moveTo(-r * 1.4, -r * .3);
          c.lineTo(r * .2, -r * .8);
          c.lineTo(r * 1.2, r * .1);
        }, '#fff8d4', .55);
      }
      ctx.restore();
    }
  }
  function fourthAzure(a) {
    const age = t - a.start,
      tier = a.c.tier || 0,
      intensity = cascadeScale(a),
      size = a.size,
      len = Math.min(352 * (.35 + .65 * intensity), Math.hypot(a.x - a.from.x, a.y - a.from.y));
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);
    ctx.lineCap = 'round';
    /* Gradient cached per shot (v37.23 render fix): its endpoints depend
       only on size + len, and len saturates within the first frames — it
       was rebuilt per ribbon per frame. Rebuild only when the 16px len
       bucket changes; canvas gradients paint in the transform in effect
       at stroke time, so reuse across frames is pixel-identical. */
    const lenB = Math.round(len / 16) * 16,
      azKey = lenB * 4096 + Math.round(size * 16);
    if (a._azKey !== azKey) {
      a._azKey = azKey;
      a._azGrad = grad(ctx, -size - lenB, 0, size * .16, 0, [[0, '#348aff00'], [.3, '#368fff55'], [.75, '#80dcffcc'], [1, '#dffaff00']]);
    }
    const g = a._azGrad;
    for (let j = 0; j < Math.max(1, Math.ceil((3 + Math.floor(tier / 2)) * intensity)); j++) {
      const side = j % 2 ? 1 : -1;
      ctx.beginPath();
      for (let k = 0; k <= 24; k++) {
        const u = k / 24,
          x = size * .16 - (size * 1.15 + len) * u,
          y = side * (size * .32 + Math.sin(u * 17 - age * 14 + j * 2) * size * .09) * Math.sin(Math.PI * u) ** .35;
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.strokeStyle = g;
      ctx.globalAlpha = .24 * intensity;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.globalAlpha = .85 * Math.sqrt(intensity);
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawWake(a) {
    if (a.c.i === 0) {
      basicWake(a);
      return;
    }
    if (a.c.i === 2) {
      stWake(a);
      return;
    }
    let i = a.c.i,
      j = a.c.stage || 0,
      s = a.c.sc,
      age = t - a.start,
      ang = a.angle,
      margin = a.size * 1.02 + 6,
      x = a.x - Math.cos(ang) * margin,
      y = a.y - Math.sin(ang) * margin,
      len = Math.min(Math.hypot(a.x - a.from.x, a.y - a.from.y) - margin, i === 2 ? 160 : i === 0 && j === 3 ? 330 : i === 3 || i === 6 ? 240 : 190);
    if (len <= 0) return;
    let w = i === 2 ? 5 + s * 2 : i === 0 ? [8, 13, 18, 44][j] * s : i === 1 ? 22 * s : i === 7 ? 17 * s : 24 * s;
    airSheet(x, y, ang, len, w, .72, age * 20, i === 0 && j === 3 || i === 6);
    if (i === 0 && j === 3) {
      for (let k = 0; k < 4; k++) {
        let d = len * (k + .3) / 5;
        arcBand(x - Math.cos(ang) * d, y - Math.sin(ang) * d, w * .3, w * .65, ang, 1.4, .55 * (1 - k / 5), true);
      }
    } else if (i === 3 || i === 6) {
      airSheet(x, y, ang, len * .85, w * .4, .8, age * 14, true);
    } else if (i === 1) {
      airSheet(x, y, ang + .12, len * .8, w * .65, .35, age * 12);
      airSheet(x, y, ang - .12, len * .8, w * .65, .35, age * 12);
    }
  }
  // Solar Piercer: deterministic, projectile-local condensation and gold motes.
  function stProjectileParticles(a) {
    const age = Math.max(0, t - a.start),
      sc = a.c.sc,
      tier = a.c.tier;
    const distance = Math.hypot(a.x - a.from.x, a.y - a.from.y),
      length = Math.min(155, distance - a.size - 5);
    if (length <= 0) return;
    const random = rng((a.c.seed | 0) ^ Math.round(a.start * 100000) ^ 0x6a09e667);
    const count = 10 + Math.floor(tier * 3),
      spread = 8 + sc * 5;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);
    for (let j = 0; j < count; j++) {
      const phase = (random() + age * (1.7 + random() * 2.4)) % 1,
        side = j % 2 ? 1 : -1;
      const x = -a.size - 5 - phase * length,
        y = side * (spread * (.35 + phase * .9) + Math.sin(phase * 9 + j * 2) * spread * .28);
      const fade = Math.sin(Math.PI * phase) * Math.min(1, length / 35),
        gold = j % 4 === 0;
      const width = (gold ? 1.1 : .75) + random() * .8,
        streak = (gold ? 5 : 10) + random() * 12 * phase;
      ctx.globalAlpha = fade * (gold ? .85 : .65);
      ctx.strokeStyle = gold ? '#ffe39a' : '#d7f5ff';
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - streak * .45, y + side * 2, x - streak, y + side * 4);
      ctx.stroke();
      if (j % 3 === 0) {
        const r = 2 + phase * 4 + sc * .6;
        ctx.globalAlpha = fade * .35;
        const mist = ctx.createRadialGradient(x, y, 0, x, y, r);
        mist.addColorStop(0, '#e4f8ff');
        mist.addColorStop(1, '#e4f8ff00');
        ctx.fillStyle = mist;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }
    ctx.restore();
  }
  function drawHurricaneAura() {
    const f = stFlow;
    if (!f) return;
    const fade = clamp(1 - (t - f.last) / .4, 0, 1);
    if (!fade) return;
    const build = clamp((t - f.start) / .7, 0, 1),
      tier = f.tier,
      r = 25 + f.sc * 13,
      phase = t * 9;
    ctx.save();
    ctx.translate(f.from.x, f.from.y);
    ctx.rotate(Math.atan2(f.to.y - f.from.y, f.to.x - f.from.x));
    ctx.globalAlpha = fade;
    // Repeating curved magical feathers form a rotating release aperture.
    for (let j = 0; j < 4 + tier; j++) {
      const a = phase + j * TAU / (4 + tier),
        yy = Math.sin(a) * r,
        xx = Math.cos(a) * r * .34;
      ctx.save();
      ctx.translate(xx, yy);
      ctx.rotate(Math.sin(a) * .65);
      const g = grad(ctx, -r * .9, 0, r * .6, 0, [[0, '#327acb00'], [.42, '#65b9ff66'], [.75, '#e3faffdd'], [1, '#fff2c900']]);
      path(ctx, g, q => {
        q.moveTo(-r * .95, 0);
        q.bezierCurveTo(-r * .5, -r * .25, r * .12, -r * .2, r * .55, 0);
        q.quadraticCurveTo(-r * .15, r * .08, -r * .95, 0);
        q.closePath();
      });
      ctx.restore();
    }
    for (let j = 0; j < 2 + Math.floor(tier / 2); j++) {
      const u = (t * 4 + j / (2 + Math.floor(tier / 2))) % 1,
        rr = r * (.4 + u * .7);
      ctx.globalAlpha = fade * (1 - u) * .65;
      ctx.strokeStyle = j % 2 ? '#ffdf91' : '#b9edff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(u * r * .85, 0, rr * .22, rr, 0, phase + j, phase + j + Math.PI * 1.5);
      ctx.stroke();
    }
    ctx.globalAlpha = fade * build;
    for (let j = 0; j < 8 + tier * 3; j++) {
      const u = (t * 3.8 + j * .137) % 1,
        side = j % 2 ? 1 : -1,
        x = -r * .6 + u * r * 2.5,
        y = side * r * (.2 + .65 * Math.sin(u * Math.PI));
      ctx.strokeStyle = j % 4 === 0 ? '#ffe3a0' : '#a9e5ff';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 8 - u * 12, y + side * 3);
      ctx.stroke();
    }
    ctx.restore();
  }
  function hurricaneRibbons(a) {
    const d = Math.hypot(a.x - a.from.x, a.y - a.from.y),
      margin = a.size + 7,
      L = Math.min(190, d - margin);
    if (L < 3) return;
    const w = 7 + a.c.sc * 4,
      age = t - a.start;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);
    ctx.translate(-margin, 0);
    for (let j = 0; j < 2 + Math.floor(a.c.tier / 2); j++) {
      const side = j % 2 ? 1 : -1,
        g = grad(ctx, -L, 0, 0, 0, [[0, '#4587db00'], [.3, '#4587db55'], [.72, '#8ad7ffbb'], [1, '#e9fbff00']]);
      path(ctx, g, q => {
        q.moveTo(-L, 0);
        q.bezierCurveTo(-L * .7, side * w * (1.4 + .2 * Math.sin(age * 22 + j)), -L * .25, -side * w * .35, 0, 0);
        q.bezierCurveTo(-L * .28, side * w * .55, -L * .7, side * w * .65, -L, 0);
        q.closePath();
      });
    }
    ctx.restore();
  }
  // v37.36 (blocker #6): fx-streak ribbon along a shot's recorded trail,
  // mirroring the preview's drawRibbon — the photographed plasma streak
  // textured along the flight history, 'lighter', height and alpha
  // tapering to ~0 at the tail (physical tail taper, no straight cut).
  function drawStreakRibbon(a) {
    const im = SPR['fx-streak'];
    if (!sprReady(im) || !a.trail || a.trail.length < 3) return;
    const pts = a.trail, np = pts.length, cum = [0];
    let total = 0;
    for (let i = 1; i < np; i++) { total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); cum[i] = total; }
    if (total < 6) return;
    const step = shots.length > 16 ? 4 : shots.length > 9 ? 3 : 2,
      iw = im.naturalWidth, ih = im.naturalHeight, hs = clamp(a.size / 160, .5, 1.9);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < np - 1; i += step) {
      const j = Math.min(np - 1, i + step), dx = pts[j].x - pts[i].x, dy = pts[j].y - pts[i].y, seg = Math.hypot(dx, dy);
      if (seg < 1) continue;
      const f0 = cum[i] / total, f1 = cum[j] / total,
        h = (2.5 + 10.5 * hs) * (.03 + .97 * Math.pow(f1, .75));
      ctx.save();
      ctx.globalAlpha = (.02 + .62 * Math.pow(f1, .8)) * (a.c.gold ? 1 : .8);
      ctx.translate((pts[i].x + pts[j].x) / 2, (pts[i].y + pts[j].y) / 2);
      ctx.rotate(Math.atan2(dy, dx));
      ctx.drawImage(im, f0 * iw, 0, Math.max(1, (f1 - f0) * iw), ih, -seg * .68, -h / 2, seg * 1.36, h);
      ctx.restore();
    }
    ctx.restore();
  }
  function drawShot(a) {
    // Tier-VII Z: the banana grows out of the portal mouth (emerge 0.22s)
    // and hangs (0.14s) before its flight starts.
    if (a.emerge && t < a.start) {
      const grow = clamp((t - (a.start - .36)) / .22, 0, 1);
      drawBananaProjectile(a.emerge.x, a.emerge.y, a.angle, a.size * (.3 + .7 * grow), a.c.tier, 1, true, a.c.gold);
      return;
    }
    drawStreakRibbon(a); // preview draws the ribbon for every projectile
    drawWake(a);
    if (a.c.i === 0) fourthAzure(a);
    if (a.c.i === 2) {
      hurricaneRibbons(a);
      stProjectileParticles(a);
    }
    drawBananaProjectile(a.x, a.y, a.angle, a.size, a.c.tier, 1, true, a.c.gold);
  }
  /* Pre-baked basicShock sprites (v37.23 render fix): the shell sequence
     and the wisp/flash/dust blobs are baked once to offscreen canvases —
     the painter then only blits with the original timing/scale/alpha
     envelopes. The bake mirrors the live construction exactly (same
     gradient stops at envelope alpha 1, same wobbled path per u step);
     per-frame globalAlpha re-applies the envelope. Headless -> null, and
     basicShock falls back to the live construction (basicShockLive). */
  const SHOCK_STEPS = 20,
    SHOCK_R = 128,
    SHOCK_C = 336;
  let SHOCK_BAKE = null,
    SHOCK_BAKE_TRIED = false;
  function shockBlob(stops) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d'),
      gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [p, col] of stops) gr.addColorStop(p, col);
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return c;
  }
  function shockBake() {
    if (SHOCK_BAKE || SHOCK_BAKE_TRIED) return SHOCK_BAKE;
    SHOCK_BAKE_TRIED = true;
    if (typeof document === 'undefined') return null;
    const frames = [];
    for (let fi = 0; fi <= SHOCK_STEPS; fi++) {
      const u = fi / SHOCK_STEPS,
        c = document.createElement('canvas');
      c.width = c.height = SHOCK_C;
      const g = c.getContext('2d');
      g.translate(SHOCK_C / 2, SHOCK_C / 2);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, SHOCK_R * 1.15);
      gr.addColorStop(0, 'rgba(220,242,255,0)');
      gr.addColorStop(.60, 'rgba(190,220,240,0)');
      gr.addColorStop(.79, 'rgba(166,205,230,.19)');
      gr.addColorStop(.91, 'rgba(244,252,255,.65)');
      gr.addColorStop(.97, 'rgba(194,226,245,.19)');
      gr.addColorStop(1, 'rgba(190,220,240,0)');
      g.fillStyle = gr;
      g.beginPath();
      for (let n = 0; n <= 96; n++) {
        let th = n / 96 * TAU,
          rr = SHOCK_R * 1.15 * (1 + (.02 + .12 * u * u) * Math.sin(th * 5 + u * 5) + (.015 + .07 * u) * Math.cos(th * 9 - u * 4));
        let xx = Math.cos(th) * rr,
          yy = Math.sin(th) * rr;
        n ? g.lineTo(xx, yy) : g.moveTo(xx, yy);
      }
      g.closePath();
      g.fill();
      frames.push(c);
    }
    return SHOCK_BAKE = {
      frames,
      wisp: shockBlob([[0, 'rgba(222,239,247,.23)'], [1, 'rgba(222,239,247,0)']]),
      flash: shockBlob([[0, 'rgba(255,255,245,1)'], [1, 'rgba(255,245,210,0)']]),
      dust: shockBlob([[0, 'rgba(180,165,143,1)'], [1, 'rgba(180,165,143,0)']])
    };
  }
  function basicShock(f, q, s) {
    const B = shockBake();
    if (!B) return basicShockLive(f, q, s);
    const stage = f.stage || 0,
      dir = f.dir || 1,
      fade = (1 - q) ** 1.65,
      radius = (10 + q * (48 + stage * 24)) * Math.min(s, 3.4) * .3,
      random = rng(f.seed);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(dir, 1);
    // Expanding volumetric compression shell: pre-baked frame per u step,
    // blitted under the original squash/offset with the envelope as alpha.
    for (let k = 0; k < stage + 1; k++) {
      let u = clamp((q - k * .075) / (1 - k * .075), 0, 1);
      if (q < k * .075) continue;
      let R = (9 + u * (48 + stage * 24)) * Math.min(s, 3.4) * .3,
        a = Math.sin(Math.PI * clamp(u / .18, 0, .5)) * (1 - u) ** 1.8 / (1 + k * .45),
        cx = u * R * .27;
      ctx.save();
      ctx.translate(cx, 0);
      ctx.scale(.66 + u * .22, 1);
      ctx.globalAlpha = a;
      const D = SHOCK_C * R / SHOCK_R;
      ctx.drawImage(B.frames[Math.round(u * SHOCK_STEPS)], -D / 2, -D / 2, D, D);
      ctx.restore();
    }
    // Wisps: same seeded positions/sizes, soft blob sprite instead of a
    // fresh radial gradient per wisp.
    const wispA = fade * clamp((q - .12) / .28, 0, 1);
    for (let k = 0; k < 12 + stage * 9; k++) {
      let th = random() * TAU,
        v = .45 + random() * .7,
        rr = radius * v,
        xx = Math.cos(th) * rr * .85 + q * radius * .3,
        yy = Math.sin(th) * rr,
        sz = (3 + random() * 8) * Math.min(s, 2) * .3 * (1 + q);
      ctx.globalAlpha = wispA;
      ctx.drawImage(B.wisp, xx - sz, yy - sz, sz * 2, sz * 2);
    }
    ctx.globalAlpha = 1;
    if (q < .22) {
      let a = (1 - q / .22) * .65,
        R = (9 + stage * 4) * Math.min(s, 3) * .3;
      ctx.globalAlpha = a;
      ctx.drawImage(B.flash, -R, -R, R * 2, R * 2);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // Dust only when the contact is close to a walkable surface.
    let floor = [...plat(), {
      x: 0,
      y: G,
      w: W
    }].filter(pl => f.x >= pl.x && f.x <= pl.x + pl.w && pl.y >= f.y).sort((a, b) => a.y - b.y)[0];
    if (floor && floor.y - f.y < 95) {
      const dustA = fade * clamp((q - .18) / .3, 0, 1);
      ctx.save();
      for (let k = 0; k < 5 + stage * 4; k++) {
        let v = random(),
          xx = f.x + dir * (q * (40 + stage * 20) * v * .3 + (k % 2 ? 1 : -1) * v * 6),
          yy = floor.y - 3 - q * (5 + v * 15) * .3,
          r = (5 + v * 10) * (1 + q) * .3;
        ctx.globalAlpha = dustA;
        ctx.drawImage(B.dust, xx - r, yy - r, r * 2, r * 2);
      }
      ctx.restore();
    }
  }
  function basicShockLive(f, q, s) {
    const stage = f.stage || 0,
      dir = f.dir || 1,
      fade = (1 - q) ** 1.65,
      radius = (10 + q * (48 + stage * 24)) * Math.min(s, 3.4) * .3,
      random = rng(f.seed);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(dir, 1);
    // Expanding volumetric compression shell, with a soft interior and narrow luminous front.
    for (let k = 0; k < stage + 1; k++) {
      let u = clamp((q - k * .075) / (1 - k * .075), 0, 1);
      if (q < k * .075) continue;
      let R = (9 + u * (48 + stage * 24)) * Math.min(s, 3.4) * .3,
        a = Math.sin(Math.PI * clamp(u / .18, 0, .5)) * (1 - u) ** 1.8 / (1 + k * .45),
        cx = u * R * .27;
      ctx.save();
      ctx.translate(cx, 0);
      ctx.scale(.66 + u * .22, 1);
      let g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.15);
      g.addColorStop(0, 'rgba(220,242,255,0)');
      g.addColorStop(.60, 'rgba(190,220,240,0)');
      g.addColorStop(.79, `rgba(166,205,230,${a * .19})`);
      g.addColorStop(.91, `rgba(244,252,255,${a * .65})`);
      g.addColorStop(.97, `rgba(194,226,245,${a * .19})`);
      g.addColorStop(1, 'rgba(190,220,240,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      for (let n = 0; n <= 96; n++) {
        let th = n / 96 * TAU,
          rr = R * 1.15 * (1 + (.02 + .12 * u * u) * Math.sin(th * 5 + u * 5) + (.015 + .07 * u) * Math.cos(th * 9 - u * 4));
        let xx = Math.cos(th) * rr,
          yy = Math.sin(th) * rr;
        n ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Wisps of condensed air and displaced dust, seeded per impact to avoid flicker.
    for (let k = 0; k < 12 + stage * 9; k++) {
      let th = random() * TAU,
        v = .45 + random() * .7,
        rr = radius * v,
        xx = Math.cos(th) * rr * .85 + q * radius * .3,
        yy = Math.sin(th) * rr,
        sz = (3 + random() * 8) * Math.min(s, 2) * .3 * (1 + q);
      let g = ctx.createRadialGradient(xx, yy, 0, xx, yy, sz);
      g.addColorStop(0, `rgba(222,239,247,${fade * .23 * clamp((q - .12) / .28, 0, 1)})`);
      g.addColorStop(1, 'rgba(222,239,247,0)');
      ctx.fillStyle = g;
      ctx.fillRect(xx - sz, yy - sz, sz * 2, sz * 2);
    }
    if (q < .22) {
      let a = (1 - q / .22) * .65,
        R = (9 + stage * 4) * Math.min(s, 3) * .3;
      let g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(0, `rgba(255,255,245,${a})`);
      g.addColorStop(1, 'rgba(255,245,210,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-R, -R, R * 2, R * 2);
    }
    ctx.restore();
    // Dust only when the contact is close to a walkable surface.
    let floor = [...plat(), {
      x: 0,
      y: G,
      w: W
    }].filter(pl => f.x >= pl.x && f.x <= pl.x + pl.w && pl.y >= f.y).sort((a, b) => a.y - b.y)[0];
    if (floor && floor.y - f.y < 95) {
      for (let k = 0; k < 5 + stage * 4; k++) {
        let v = random(),
          xx = f.x + dir * (q * (40 + stage * 20) * v * .3 + (k % 2 ? 1 : -1) * v * 6),
          yy = floor.y - 3 - q * (5 + v * 15) * .3,
          r = (5 + v * 10) * (1 + q) * .3;
        let g = ctx.createRadialGradient(xx, yy, 0, xx, yy, r);
        g.addColorStop(0, `rgba(180,165,143,${fade * .24 * clamp((q - .18) / .3, 0, 1)})`);
        g.addColorStop(1, 'rgba(180,165,143,0)');
        ctx.fillStyle = g;
        ctx.fillRect(xx - r, yy - r, r * 2, r * 2);
      }
    }
  }
  function impactVisual(f) {
    let q = clamp((t - f.start) / f.life, 0, 1),
      s = f.sc,
      r = (12 + q * 70) * s,
      op = 1 - q,
      i = f.source,
      j = f.stage || 0,
      dir = f.dir || 1;
    if (f.plate) {
      // v37.32 FIX A: preview hitMob burst plate — scale/rotation carry
      // the motion (growth + spin), alpha envelope per the preview:
      // ramp in over the first 20%, then (1-u)^1.25 out.
      const im = SPR['fx-burst'];
      if (sprReady(im)) {
        const sc = f.size * (.5 + .8 * (1 - Math.pow(1 - q, 3)));
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot || 0);
        ctx.globalAlpha = q < .2 ? q / .2 : Math.pow(1 - q, 1.25);
        ctx.drawImage(im, -sc, -sc, sc * 2, sc * 2);
        ctx.restore();
      }
      const fl = SPR['fx-flash'];
      if (sprReady(fl) && q < .45) {
        const fq = q / .45,
          L = f.size * .8 * (.7 + .5 * (1 - Math.pow(1 - fq, 3)));
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot || 0);
        ctx.globalAlpha = Math.pow(1 - fq, 1.4);
        ctx.drawImage(fl, -L * .08, -L * .33, L, L * .703);
        ctx.restore();
      }
      const sh = SPR['fx-shard'];
      if (sprReady(sh)) {
        const rr = rng(f.seed);
        for (let k = 0; k < 3; k++) {
          const a = rr() * TAU,
            d = f.size * (.3 + q * 1.1),
            ss = f.size * .34 * (1 - q * .5);
          ctx.save();
          ctx.translate(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d * .7);
          ctx.rotate(a + q * 2.4 * (k % 2 ? 1 : -1));
          ctx.globalAlpha = Math.pow(1 - q, 1.1) * .9;
          ctx.drawImage(sh, -ss, -ss, ss * 2, ss * 2);
          ctx.restore();
        }
      }
      return;
    }
    if (i === 0) {
      basicShock(f, q, s);
      return;
    }
    if (i === 2) {
      glow(f.x, f.y, 16 * s, '#fff0bd', .24 * op);
      for (let k = 0; k < 3; k++) airSheet(f.x, f.y + (k - 1) * 5 * s, dir === 1 ? 0 : Math.PI, 30 * s * q + 5, 4 * s, op * .55, k, true);
      return;
    }
    if (i === 3 || i === 6) {
      let wide = i === 6 ? 2.2 : 1;
      arcBand(f.x, f.y + 12 * s, r * wide, r * .22, -Math.PI / 2, Math.PI * .9, op, true);
      for (let k = 0; k < 5; k++) airSheet(f.x + (k - 2) * r * .24, f.y + 12 * s, -Math.PI / 2, r * .9, 10 * s, op * .5, k, true);
      glow(f.x, f.y, r * .5, '#ffdb8d', op * .25);
      return;
    }
    if (i === 1) {
      // X hits carry no shockwave arcs — the burst plate from
      // impact() -> burstPlate() (a separate fx) is the whole hit read.
      return;
    }
    let heavy = i === 0 && j === 3;
    for (let k = 0; k < (heavy ? 4 : 1 + j); k++) arcBand(f.x + dir * (q * 30 - k * 12) * s, f.y, r * .42, r * (heavy ? 1.1 : .65), dir === 1 ? 0 : Math.PI, 1.4, op * .7, heavy);
    if (heavy) glow(f.x, f.y, r * .55, '#ffdda0', op * .28);
  }
  function quiverArt(x, y, s, op, T) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.globalAlpha *= op;
    let g = grad(ctx, -26, 0, 26, 0, [[0, '#332b22'], [.22, '#9b743c'], [.48, '#f8dc9b'], [.65, '#a17a3e'], [1, '#48321c']]);
    path(ctx, g, q => {
      q.moveTo(-25, -48);
      q.lineTo(25, -48);
      q.lineTo(15, 43);
      q.quadraticCurveTo(0, 55, -15, 43);
      q.closePath();
    }, '#f5d28c', 1.8);
    ell(ctx, 0, -48, 26, 8, '#332a20');
    for (let j = 0; j < 5; j++) drawBanana((j - 2) * 8, -58 - Math.abs(j - 2) * 5, -.8 + j * .3, 30);
    for (let y of [-36, 32]) path(ctx, '#c59b53', q => q.roundRect(-22, y, 44, 7, 2), '#fff0ba', 1);
    path(ctx, '#377a9e', q => {
      q.moveTo(0, -22);
      q.lineTo(12, 0);
      q.lineTo(0, 22);
      q.lineTo(-12, 0);
      q.closePath();
    }, '#ffe6a2', 2);
    ctx.restore();
  }
  // Cached soft, multiscale condensation textures. No outlined geometry.
  const releaseMistCache = [];
  function releaseMist(index) {
    if (releaseMistCache[index]) return releaseMistCache[index];
    let c = document.createElement('canvas');
    c.width = 128;
    c.height = 64;
    let g = c.getContext('2d'),
      r = rng(731 + index * 997);
    for (let k = 0; k < 110; k++) {
      let x = 12 + r() * 104,
        y = 32 + (r() - .5) * 40 * Math.sin(Math.PI * x / 128),
        rx = 4 + r() * 19,
        ry = 2 + r() * 8;
      g.save();
      g.translate(x, y);
      g.scale(rx, ry);
      let a = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      a.addColorStop(0, `rgba(226,243,250,${.025 + r() * .10})`);
      a.addColorStop(.45, 'rgba(205,229,242,.035)');
      a.addColorStop(1, 'rgba(205,229,242,0)');
      g.fillStyle = a;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    }
    return releaseMistCache[index] = c;
  }
  function basicRelease(f) {
    for (let b of f.releaseBursts || []) {
      let j = f.stage,
        life = [.25, .28, .31, .35][j],
        age = t - b.at;
      if (age < 0 || age >= life) continue;
      let u = age / life,
        expand = 1 - Math.exp(-u * 7),
        fade = 1 - smooth(phase(u, .42, 1)),
        size = (.85 + f.tier * .075) * [1, 1.15, 1.35, 1.6][j],
        split = smooth(phase(u, .12, .48)),
        curl = smooth(phase(u, .4, .8));
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      let r = rng(b.seed);
      for (let k = 0; k < 8; k++) {
        let side = k % 2 ? 1 : -1,
          offset = r(),
          w = (9 + expand * (23 + offset * 13)) * size,
          h = (4 + expand * 5 + curl * 3) * size;
        let x = (3 + expand * (14 + offset * 13) - curl * offset * 10) * size,
          y = side * (1 + split * (5 + offset * 9) + curl * 4) * size;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(side * (.06 + split * .38 + curl * .65) * (.7 + offset * .5));
        ctx.globalAlpha *= fade * (.24 + .30 * (1 - u)) * Math.min(1, u * 22 + .18);
        ctx.drawImage(releaseMist(k), -w * .55, -h * .5, w, h);
        ctx.restore();
      }
      for (let k = 0; k < 12 + j * 5; k++) {
        let v = r(),
          side = r() < .5 ? -1 : 1,
          lifeP = .24 + r() * .76;
        if (u >= lifeP) continue;
        let q = u / lifeP,
          xx = (4 + (13 + v * 32) * (1 - Math.exp(-q * 3))) * size,
          yy = side * (2 + v * 12) * split * size + Math.sin(q * 5 + k) * curl * 3;
        ctx.globalAlpha = fade * (1 - q) * (.12 + r() * .24);
        let rr = (.4 + r() * 1.1) * size;
        ell(ctx, xx, yy, rr * (1.5 - q * .5), rr * .6, '#e5f4fa');
      }
      ctx.restore();
    }
  }
  // X cast gather swirl (preview fxSpawn 'swirl' port): fx-swirl sprite
  // rotating in while it shrinks; alpha carries only the final beat.
  function drawSwirlFx(f) {
    const im = SPR['fx-swirl'];
    if (!sprReady(im)) return;
    const u = clamp((t - f.start) / f.life, 0, 1),
      sc = 58 * (1.3 - .78 * u * u);
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.seed + 1.2 * u + 5.5 * u * u);
    ctx.globalAlpha = u < .75 ? .85 : Math.max(0, (1 - u) * 3.4);
    ctx.drawImage(im, -sc, -sc, sc * 2, sc * 2);
    ctx.restore();
  }
  // X cloud bank + seed flare (preview drawCloud port): puffs converge and
  // swell while forming; dissipation erodes per puff, outer first, core
  // last — no whole-bank fade, no split-in-two.
  function drawCloudFx(f) {
    const c = f.cloud;
    if (!c) return;
    // Gather swirl at the player during the opening beat (dur x0.09).
    const swirlLife = Math.max(.16, c.dur * .09);
    if (t - c.t0 < swirlLife) drawSwirlFx({
      start: c.t0,
      life: swirlLife,
      x: f.origin.x,
      y: f.origin.y - 120,
      seed: f.seed
    });
    const form = easeOut((t - c.formT0) / c.formLen),
      disp = clamp((t - c.dispT0) / c.dispLen, 0, 1),
      w = c.fieldW * 1.04 * (.5 + .5 * form),
      h = w * .30,
      cx = c.cx - f.dir * (1 - form) * 36 + Math.sin(t * .6) * 5,
      cy = c.U - h * .28 - (1 - form) * 30;
    ctx.save();
    ctx.globalAlpha = 1; // the cloud's beats are physical (form/erode) — never the drawFX tail fade
    if (sprReady(SPR['fx-glow'])) {
      ctx.globalAlpha = .34 * form * (1 - disp);
      ctx.drawImage(SPR['fx-glow'], cx - w * .36, c.U - 16, w * .72, 52);
      ctx.globalAlpha = 1;
    }
    if (c.puffs) {
      for (const pf of c.puffs) {
        const u = disp <= 0 ? 0 : clamp((disp - pf.start) / (1 - pf.start), 0, 1),
          shrink = (1 - .22 * u) * (.9 + .1 * form),
          sw2 = w * shrink,
          sh2 = h * shrink,
          px = cx + (pf.fx - .5) * w * .35 * (1 - form) + pf.dx * u,
          py = cy + pf.oy * h + pf.dy * u - (1 - form) * 8;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(pf.rot * u);
        if (u <= 0) ctx.drawImage(pf.c, -sw2 / 2, -sh2 / 2, sw2, sh2);else if (u < .5) {
          ctx.globalAlpha = 1 - u * .7;
          ctx.drawImage(pf.c, -sw2 / 2, -sh2 / 2, sw2, sh2);
          ctx.globalAlpha = u * .75;
          ctx.drawImage(pf.e, -sw2 / 2, -sh2 / 2, sw2, sh2);
        } else {
          ctx.globalAlpha = Math.max(0, (1 - u) * 1.7);
          ctx.drawImage(pf.e, -sw2 / 2, -sh2 / 2, sw2, sh2);
        }
        ctx.restore();
      }
    } else if (sprReady(c.img)) ctx.drawImage(c.img, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
    if (f.flare) {
      const fl = f.flare,
        u = clamp((t - fl.start) / fl.dur, 0, 1),
        fx2 = mix(fl.fx, fl.tx, u),
        fy2 = mix(fl.fy, fl.ty, u * u);
      ctx.save();
      if (sprReady(SPR['fx-glow'])) ctx.drawImage(SPR['fx-glow'], fx2 - 17, fy2 - 17, 34, 34);
      if (sprReady(SPR['fx-spark'])) {
        ctx.translate(fx2, fy2);
        ctx.rotate(u * 5);
        ctx.drawImage(SPR['fx-spark'], -8, -8, 16, 16);
      }
      ctx.restore();
      if (u >= 1) f.flare = null;
    }
  }
  /* ---- D Bananana ByeBye — Bedroom Barrage (pack §9). Cast lists and
     item pools are the preview's DCAST/DPOOL tables verbatim (tiers
     IV–VII, index = tier-3). ---- */
  const DCAST = [
    ['ahpen', 'penah', 'kuji', 'xxRome'],
    ['ahpen', 'xxRome', 'penah', 'kuji', 'scoop', 'ahpen', 'xxRome'],
    ['ahpen', 'kuji', 'xxRome', 'penah', 'scoop', 'ahpen', 'penah', 'kuji', 'scoop', 'ahpen', 'xxRome'],
    ['ahpen', 'xxRome', 'penah', 'kuji', 'scoop', 'ahpen', 'penah', 'xxRome', 'kuji', 'scoop', 'ahpen', 'penah', 'xxRome', 'kuji', 'ahpen']
  ];
  const DPOOL = [
    [['banana', 1]],
    [['banana', .7], ['avo', .3]],
    [['banana', .5], ['avo', .2], ['pillow', .1], ['slipper', .1], ['mug', .1]],
    [['banana', .38], ['avo', .17], ['pillow', .11], ['slipper', .11], ['mug', .09], ['clock', .07], ['duck', .07]]
  ];
  const DITEMW = {avo: 27, pillow: 42, slipper: 36, mug: 27, clock: 31, duck: 31}; // draw widths; banana uses 42 + SCALES x 13
  const FINALE_DROP = 660; // v38.08: the finale meteor falls this far above the field's ground line
  // Ulti centring (xxRome 2026-12-26): D's hitbox shares the bedroom
  // backdrop's total height (720) and its 30/70 split — a mob counts
  // only with its ground line 0.70x720 above to 0.30x720 below his.
  const ULTI_BAND_UP = 720 * .7,
    ULTI_BAND_DOWN = 720 * .3;
  const DFAM = {ahpen: 0, penah: 1, kuji: 2, scoop: 3};
  function dPickItem(T, rand) {
    const row = DPOOL[T - 3];
    let x = rand(),
      acc = 0;
    for (const [k, w] of row) {
      acc += w;
      if (x <= acc) return k;
    }
    return 'banana';
  }
  function actorDims(ac) {
    if (ac.kind === 'xxRome') {
      const im = SPR['human-idle'],
        h = 118 * ac.scale;
      return {im, w: sprReady(im) ? h * im.naturalWidth / im.naturalHeight : 40, h};
    }
    const im = familySprites[DFAM[ac.kind]],
      w = 96 * ac.scale;
    return {im, w, h: im && im.naturalWidth ? w * im.naturalHeight / im.naturalWidth : w};
  }
  function actorHand(f, ac) {
    const d = actorDims(ac);
    return {x: ac.x, y: (f.ulti.groundY - (ac.back ? 34 : 0)) - d.h - 4};
  }
  function updateUlti(f, dt) {
    const u = f.ulti,
      age = t - f.start,
      T = f.tier,
      gy = u.groundY,
      inBand = m => m.y - gy >= -ULTI_BAND_UP && m.y - gy <= ULTI_BAND_DOWN; // 30/70 vertical hitbox around the cast line
    for (const ac of f.actors) if (ac.toss > 0) ac.toss -= dt;
    if (age >= .45) u.hefted = true; // the heft beat (preview: player squash — the repo player pose has no squash channel; the throw itself carries the beat)
    if (age >= .60 && !u.thrown && !u.thrownGone) {
      const fin = [185, 230, 275, 320][T - 3],
        bh = fin * bananaSprite.naturalHeight / Math.max(1, bananaSprite.naturalWidth);
      u.thrown = {x: p.x, y: p.y - 34 - bh / 2, vy: -1750, rot: 0, t: 0, w: fin};
    }
    if (u.thrown) {
      const th = u.thrown;
      th.t += dt;
      th.vy += 1400 * dt;
      th.y += th.vy * dt;
      th.x += clamp(u.fieldX - th.x, -200 * dt, 200 * dt); // drifts toward the fall point as it rises
      th.rot += 8.5 * dt;
      if (th.y < view.top - 260) { u.thrown = null; u.thrownGone = true; } // fully off-frame; it returns as the finale meteor
    }
    if (age > 1.35 && age < 3.3) {
      // Visual rain: thrown round-robin from the cast's hands. The
      // count is driven by window progress (not a raw accumulator) so
      // every tier throws exactly its pack count by 3.25s.
      const total = [26, 30, 34, 38][T - 3],
        want = Math.floor(total * clamp((age - 1.35) / 1.9, 0, 1));
      while (u.rained < want) {
        const ac = f.actors[u.rained % f.actors.length];
        u.rained++;
        ac.toss = .3;
        const hand = actorHand(f, ac),
          rx = u.fieldX + (u.rand() - .5) * 1280 * [.7, .8, .9, 1][T - 3] + (u.rand() - .5) * 30,
          item = dPickItem(T, u.rand);
        u.items.push({
          x0: hand.x,
          y0: hand.y,
          x1: rx,
          t: 0,
          dur: clamp(Math.hypot(rx - hand.x, gy - hand.y) / 1250, .5, .85),
          arc: -((gy - hand.y) / 2 + 110 + u.rand() * 60),
          item,
          w: item === 'banana' ? 42 + scales[T] * 13 : DITEMW[item],
          spin: u.rand() * TAU,
          spinV: (u.rand() - .5) * 10,
          landed: 0,
          landT: 0
        });
      }
      // Damage rain: ~7 lobs/s, a banana from a random cast member's
      // hands to a random eligible target within 1200px (flight .48s).
      if (age < 3.25) u.lobAcc += dt * 7;
      while (u.lobAcc >= 1) {
        u.lobAcc--;
        const pool = mobs.filter(m => Math.abs(m.x - u.fieldX) <= f.range && inBand(m)); // centred on the cast field (= his cast x), not his live position; v56.41: numbers range (was hard-coded 1200)
        if (!pool.length) break;
        const tg = pool[Math.floor(u.rand() * pool.length)],
          ac = f.actors[Math.floor(u.rand() * f.actors.length)];
        ac.toss = .3;
        const hand = actorHand(f, ac);
        u.lobLine++; // lob cadence kept for the toss rhythm; damage no longer rotates lines per lob
        // v56.41 (ulti standardisation): lobs are VISUAL ONLY — the whole
        // target set is paid in one event at the finale landing below.
        // (Was v50.37 first-lob-pays, which spread payment across
        // 1.35-3.25s and left never-lobbed mobs unpaid.)
        launch(f, hand, center(tg), .48, 1.35, {target: tg});
      }
    }
    for (const it of u.items) {
      if (!it.landed) {
        it.t += dt;
        if (it.t >= it.dur) { it.landed = 1; it.landT = 0; }
      } else it.landT += dt;
    }
    u.items = u.items.filter(it => !it.landed || it.landT < .8); // settle 0.8s as ground decals, then swept
    // v38.08: the meteor's fall is anchored to Ah Pen's ground line (gy),
    // not a fixed world height — the old fixed -140 start sat BELOW the
    // landing point whenever he cast from a platform (gy < -140), so the
    // finale banana "fell" upwards to reach the field.
    if (age >= 2.5 && !u.finale) u.finale = {t: 0, y: gy - FINALE_DROP, y0: gy - FINALE_DROP};
    if (u.finale && !u.landed) {
      u.finale.t += dt;
      const fu = clamp(u.finale.t / .72, 0, 1),
        fin = [185, 230, 275, 320][T - 3],
        fh = fin * bananaSprite.naturalHeight / Math.max(1, bananaSprite.naturalWidth);
      u.finale.y = mix(u.finale.y0, gy - fh / 2 + 8, fu * fu); // q^2 ease-in; lands 3.22s
      u.finale.w = fin;
      if (fu >= 1) {
        u.landed = true;
        // v50.40: the D finale's direct 0.15s hit-stop is removed with
        // hit-stop game-wide (xxRome) — the finale lands at full speed.
        const blast = [125, 150, 175, 200][T - 3];
        // v56.41 (ulti standardisation, xxRome: all ultis hit all lines
        // at one go, all mobs at the same time): the finale landing pays
        // the WHOLE target set in this one event — every live mob within
        // the numbers range (f.range) and the ulti band, nearest first,
        // up to the numbers target cap (f.targetCap). The blast radius
        // above now only sizes the scorch decal/impact visual.
        const sweep = mobs.filter(m => Math.abs(m.x - u.fieldX) <= f.range && inBand(m))
          .sort((a, b) => Math.abs(a.x - u.fieldX) - Math.abs(b.x - u.fieldX));
        for (const m of sweep) fullHit(f, m, null, f.targetCap); // lineDamage skips washer-hidden mobs via alive()
        if (scorches.length >= 24) scorches.shift();
        scorches.push({x: u.fieldX, y: gy, r: blast * .7, born: t, until: t + 6});
        impact(u.fieldX, gy - 10, f, 1.6);
      }
    }
  }
  function drawUltiScene(f) {
    // Back pass: scorch decals (under everything) + the family cast.
    for (const sc of scorches) {
      const age = t - sc.born,
        stage = Math.min(3, Math.floor(age / 6 * 4)),
        im = SPR['decal-dark' + stage];
      if (!sprReady(im)) continue;
      const shrink = age > 5.4 ? 1 - (age - 5.4) / .6 * .25 : 1; // ends by crumbling away, not a fade
      ctx.save();
      ctx.translate(sc.x, sc.y);
      ctx.drawImage(im, -sc.r * shrink, -sc.r * .36 * shrink, sc.r * 2 * shrink, sc.r * .72 * shrink);
      ctx.restore();
    }
    const u = f.ulti;
    if (!u) return;
    for (const ac of f.actors) {
      const d = actorDims(ac);
      if (!sprReady(d.im)) continue;
      const gy = u.groundY - (ac.back ? 34 : 0),
        bob = Math.sin(t * 1.7 + ac.phase) * 2.5,
        hop = ac.toss > 0 ? Math.sin((0.3 - ac.toss) / .3 * Math.PI) * 9 : 0;
      ctx.save();
      ctx.translate(ac.x, gy - bob - hop);
      ctx.drawImage(d.im, -d.w / 2, -d.h, d.w, d.h);
      ctx.restore();
    }
  }
  function drawUltiFront(f) {
    // Front pass: the thrown giant banana, rain items, the finale meteor
    // and its shock rings. Barrage items fly trail-free (pack §9).
    const u = f.ulti;
    if (!u) return;
    const age = t - f.start,
      gy = u.groundY;
    if (u.thrown && bananaSprite.complete && bananaSprite.naturalWidth) {
      const th = u.thrown,
        bh = th.w * bananaSprite.naturalHeight / bananaSprite.naturalWidth;
      ctx.save();
      ctx.translate(th.x, th.y);
      ctx.rotate(th.rot);
      ctx.drawImage(bananaSprite, -th.w / 2, -bh / 2, th.w, bh);
      ctx.restore();
    }
    for (const it of u.items) {
      const im = it.item === 'banana' ? bananaSprite : it.item === 'avo' ? avoSprite : SPR['item-' + it.item];
      if (!im || !im.complete || !im.naturalWidth) continue;
      const ih = it.w * im.naturalHeight / im.naturalWidth,
        restY = gy - ih / 2 + 2; // items land ON the ground line, never below it
      let x, y, rot;
      if (!it.landed) {
        const q = it.t / it.dur;
        x = mix(it.x0, it.x1, q);
        y = mix(it.y0, restY, q) + Math.sin(q * Math.PI) * it.arc;
        rot = it.spin + it.spinV * it.t;
      } else {
        x = it.x1;
        y = restY;
        rot = it.spin;
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.drawImage(im, -it.w / 2, -ih / 2, it.w, ih);
      ctx.restore();
    }
    if (u.finale && bananaSprite.complete && bananaSprite.naturalWidth) {
      const fin = u.finale,
        fh = (fin.w || 185) * bananaSprite.naturalHeight / bananaSprite.naturalWidth;
      ctx.save();
      ctx.translate(u.fieldX, fin.y);
      ctx.drawImage(bananaSprite, -(fin.w || 185) / 2, -fh / 2, fin.w || 185, fh);
      ctx.restore();
    }
    if (u.landed && age < 5.2) {
      // Shock rings expand until 5.2s (two staggered fx-shock rings).
      const blast = [125, 150, 175, 200][f.tier - 3];
      for (let k = 0; k < 2; k++) {
        const q = (age - 3.22 - k * .35) / 1.6;
        if (q < 0 || q > 1 || !sprReady(SPR['fx-shock'])) continue;
        const s = blast * (0.6 + q * 1.9);
        ctx.save();
        ctx.globalAlpha = (1 - q) * .85;
        // v37.36 (blocker #2, preview parity): the fx-shock plate's bright
        // ring centre sits at .37 of the sprite height (preview measurement),
        // so a box-centre anchor floats the ring ~.109*s above the ground,
        // growing as it expands (~60px at full tier-VII size). Anchor so the
        // RING CENTRE rides gy+3 at every radius: ty = gy + 3 + .109*s.
        ctx.translate(u.fieldX, gy + 3 + s * .109);
        ctx.drawImage(SPR['fx-shock'], -s, -s * .42, s * 2, s * .84);
        ctx.restore();
      }
    }
  }
  /* ---- A Kuji Help (pack §7, rounds 35-41): TWO followers. Xxrome
     (locked chibi model, exactly 2.0x Ah Pen's drawn height) holds the
     -78px behind anchor; the girl (0.90x his height, GIRL_W draw-time
     width factor) holds the +78px FRONT anchor. ANCHOR DISCIPLINE: no
     lunge, no chase — melee fires only at contact reach (~125px + the
     mob's near-half-width allowance); the ~138-250px band is a dead
     zone by design. Both followers carry melee + ranged at every tier:
     honest ballistic throws (swept first contact, else the ground-
     impact hit; one hit per item; no homing), and at tier V Xxrome's
     ranged slot IS the Baygon spray. Preview powers translate at full
     strength (power N = N% of the Z spell power, xxRome's directive).
     v50.45 (xxRome, via Skills Edit chat): every summon-sourced damage
     power x20 at every tier — both throw tables, both melee mults and
     the Baygon tick; durations/cooldowns/behaviour/targeting and the
     A speed buff itself unchanged.
     v58.09 (xxRome, via Edit game mechanics chat): summon damage is
     STANDARDISED on the A module itself (skill-numbers/ahpen.js "3":
     per-line Base 1500 / Rate 7.5, lines 2) — BOTH followers throw for
     exactly the A spell's power (3,000% per throw at Skill Lv 1,
     4,485% at Skill Lv 100), melee pays half a throw, and the Baygon
     tick pays 10% of a throw, all scaling with A's own SP. The throw
     tables below now carry sprite/size/cooldown only — tier changes
     WHAT is thrown, never how much it hurts — and the v50.45
     x20-of-Z-power anchoring is superseded. ---- */
  const xxRome_H = 145;
  const GIRL_H = 130.5, GIRL_W = .748;
  const BUBBLE_LINES = ["Don't bully Ah Pen", 'kuji kuji kuruji', 'Ahpen Penah Penman Pendy Pengu\nPengy Kujipen Pinkypen Scoopen'];
  const GIRL_LINES = ['kuji kuji', 'Shakebubu bing bong bing bong', 'Ah Pen! Pen Ah!'];
  const XX_THROW = {2: {spr: 'sum-iphone', cd: 1.6, w: 28, vr: 9}, 3: {spr: 'sum-thinkpad', cd: 2.0, w: 100, vr: 5}, 5: {spr: 'sum-snaredrum', cd: 2.2, w: 72, vr: 4}, 6: {spr: 'sum-drumset', cd: 2.5, w: 140, vr: 1.5, crash: true}};
  const GIRL_THROW = {2: {spr: 'aid-bigplaster', cd: 1.6, w: 84, vr: 6}, 3: {spr: 'aid-bigbandage', cd: 1.7, w: 72, vr: 6}, 4: {spr: 'aid-bigsyringe', cd: 1.8, w: 88, vr: 6}, 5: {spr: 'aid-monitor', cd: 2.0, w: 52, vr: .6, tip: .7}, 6: {spr: 'aid-bed', cd: 2.2, w: 124, vr: 1.2, tip: .85, thud: true}}; /* v58.09: the per-tier power fields are GONE — throw damage is the A spell's power for both followers at every tier (see the section header); sprite/size/cooldown per tier are unchanged, as are the melee cadences */
  function mkFollower(kind, x) {
    return {kind, x, groundY: p.y, dir: p.dir, pose: 'idle', state: 'follow', stateT: 0, target: null, struck: false, released: false, nextSmack: 0, nextRanged: 0, nextSpray: 0, sprayToken: null, sprayTicks: 0, mistAcc: 0, parts: [], bubbleAt: t + (kind === 'girl' ? 1.6 : 1), bubble: null, lineIdx: 0, leaving: false};
  }
  function spawnSummon() {
    summon = mkFollower('xx', p.x - p.dir * 110); // walks in to the -78 anchor
    girl = mkFollower('girl', p.x + p.dir * 150); // settles to the +78 front anchor
    penBubble = {at: t + 1.2, bubble: null};
  }
  // v58.09: every summon damage figure reads the A spell (slot 3) —
  // its power IS the per-throw total (per-line % x the module's lines).
  // Melee pays half a throw (per-line 750 / Rate 3.75 at the module's
  // 2 lines); the Baygon tick pays 10% of a throw (300% at Skill Lv 1),
  // 1 line. Both followers use the same figures — standardised.
  const aThrowTotal = () => nativeSpell(S, 3).power,
    aMeleeTotal = () => nativeSpell(S, 3).power / 2,
    aSprayTick = () => nativeSpell(S, 3).power * .1;
  function summonStrike(m, pct, token) {
    g.strike(m, pct, 0, g.multiplier, false, {...g.attackStats}, token);
  }
  // Every summon hit except Baygon ticks lands as stacked lines driven
  // by the A module's lines value (2): the first line now, the rest at
  // +0.055s apiece — totals are the full figure, split, never
  // multiplied (round 32).
  function summonHit(m, total, token) {
    const lines = nativeSpell(S, 3).lines || 2,
      per = total / lines,
      stats = {...g.attackStats};
    g.strike(m, per, 0, g.multiplier, false, stats, token);
    for (let i = 1; i < lines; i++) schedule(.055 * i, () => g.strike(m, i === lines - 1 ? total - per * (lines - 1) : per, 0, g.multiplier, false, stats, token));
  }
  function sprayCone(j) {
    return {x: j.x + j.dir * xxRome_H * .36, y: j.groundY - xxRome_H * .60, dir: j.dir, len: 470, slope: .38, base: 20};
  }
  function inSpray(j, m) {
    const c = sprayCone(j),
      rel = (m.x - c.x) * c.dir;
    if (rel < 0 || rel > c.len) return false;
    return Math.abs(center(m).y - c.y) <= c.base / 2 + rel * c.slope / 2 + m.w * .25;
  }
  function smackKeycaps(j, m) {
    const r = rng(++serial);
    for (let k = 0; k < 5; k++) {
      if (j.parts.length >= 40) break;
      j.parts.push({kind: 'cap', x: m.x + (r() - .5) * 22, y: center(m).y + (r() - .5) * 12, vx: (r() - .5) * 190, vy: -(120 + r() * 170), rot: r() * 6, vr: (r() - .5) * 12, spr: 1 + Math.floor(r() * 3), age: 0, state: 'fly'});
    }
  }
  function spawnMist(j) {
    const c = sprayCone(j),
      r = rng(++serial),
      a = (r() - .5) * .38,
      sp = 300 + r() * 220;
    if (j.parts.length >= 60) return;
    j.parts.push({kind: 'mist', x: c.x, y: c.y + (r() - .5) * 14, vx: c.dir * Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: .45 + r() * .3, size: 24 + r() * 22});
  }
  function releaseItem(f) {
    const spec = (f.kind === 'girl' ? GIRL_THROW : XX_THROW)[tier()];
    if (!spec) return;
    const im = SPR[spec.spr],
      h = sprReady(im) ? spec.w * im.naturalHeight / im.naturalWidth : spec.w,
      H = f.kind === 'girl' ? GIRL_H : xxRome_H,
      sx = f.x + f.dir * 20,
      sy = f.groundY - H * .62,
      m = alive(f.target) ? f.target : null,
      txp = m ? m.x : f.x + f.dir * 330,
      typ = m ? m.y : f.groundY,
      dx = txp - sx,
      T = clamp(Math.abs(dx) / 560, .42, .8) * (spec.crash || spec.tip ? 1.15 : 1),
      G = 1500;
    thrown.push({spr: spec.spr, w: spec.w, h, x: sx, y: sy, vx: dx / T, vy: (typ - sy - .5 * G * T * T) / T, rot: 0, vr: spec.vr * (f.dir > 0 ? 1 : -1), power: aThrowTotal(), token: g.beginDamageCast(), gy: typ, phase: 'fly', hitDone: false, bounced: false, age: 0, restFor: spec.tip ?? .6, tip: spec.tip ?? 0, crash: !!spec.crash, thud: !!spec.thud, tipDir: 1}); // v58.09: power is the A spell's per-throw total, snapshotted at release (identical for both followers)
    f.nextRanged = t + spec.cd;
  }
  function landItem(it) {
    if (it.crash) { // the drumset breaks apart: dust + 3 loose pieces, no hits
      burstPlate(it.x, it.gy-8, true);
      const r = rng(++serial);
      for (const [spr, w, vx] of [['sum-cymbal', 46, 190], ['sum-snare', 48, -70], ['sum-hihat', 40, 90]]) {
        const im = SPR[spr];
        thrown.push({spr, w, h: sprReady(im) ? w * im.naturalHeight / im.naturalWidth : w, x: it.x + (r() - .5) * 30, y: it.gy - 16, vx: vx * (r() > .5 ? 1 : -1), vy: -(140 + r() * 130), rot: r() * 3, vr: (r() - .5) * 10, power: 0, token: null, gy: it.gy, phase: 'debris', hitDone: true, bounced: false, age: 0, restFor: 0, tip: 0, crash: false, thud: false, tipDir: 1});
      }
      it.phase = 'gone';
      return;
    }
    if (it.thud) burstPlate(it.x, it.gy-6, true);
    if (it.tip) { it.phase = 'rest'; it.age = 0; it.vx *= .25; return; }
    if (!it.bounced && Math.abs(it.vy) > 260) { it.bounced = true; it.vy = -it.vy * .35; it.vx *= .55; return; }
    it.phase = 'rest';
    it.age = 0;
  }
  function updateThrown(dt) {
    for (const it of thrown) {
      if (it.phase === 'fly' || it.phase === 'debris') {
        it.vy += (it.phase === 'debris' ? 1250 : 1500) * dt;
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        it.rot += it.vr * dt;
        if (it.phase === 'fly' && !it.hitDone) {
          for (const m of mobs) {
            if (m.hidden) continue;
            const c = center(m);
            if (Math.hypot(m.x - it.x, c.y - it.y) <= m.w * .55 + Math.min(it.w, it.h) * .5) {
              it.hitDone = true;
              summonHit(m, it.power, it.token);
              burstPlate(it.x, it.y, false);
              it.vx = 0;
              it.vy = Math.max(it.vy, 60); // momentum killed: the item drops
              break;
            }
          }
        }
        if (it.y + it.h / 2 >= it.gy) {
          it.y = it.gy - it.h / 2;
          if (it.phase === 'debris') {
            if (!it.bounced && Math.abs(it.vy) > 70) { it.bounced = true; it.vy = -it.vy * .42; it.vx *= .6; }
            else { it.phase = 'rest'; it.age = 0; }
          } else {
            if (!it.hitDone) { // ground-impact hit: the ground-row mob in the landing band
              it.hitDone = true;
              let bm = null, bd = 1e9;
              for (const m of mobs) {
                if (m.hidden || Math.abs(m.y - it.gy) > 100) continue;
                const d = Math.abs(m.x - it.x);
                if (d <= it.w / 2 + m.w / 2 && d < bd) { bd = d; bm = m; }
              }
              if (bm) { summonHit(bm, it.power, it.token); burstPlate(it.x, it.gy-6, false); }
            }
            landItem(it);
          }
        }
      } else if (it.phase === 'rest') {
        it.age += dt;
        if (it.tip) { it.x += it.vx * dt; it.vx *= Math.max(0, 1 - dt * 6); } // the bed slides to a stop
        else it.rot += (Math.round(it.rot / (Math.PI * 2)) * Math.PI * 2 - it.rot) * Math.min(1, dt * 10); // spin settles to the nearest full turn
        if (it.age >= (it.tip ? it.restFor : .6)) {
          if (it.tip) { it.phase = 'tip'; it.age = 0; it.tipDir = it.vx >= 0 ? 1 : -1; if (!it.tipDir) it.tipDir = 1; }
          else it.phase = 'gone';
        }
      } else if (it.phase === 'tip') {
        it.age += dt;
        it.rot = it.tipDir * (Math.PI / 2) * (1 - Math.pow(1 - Math.min(1, it.age / .3), 2));
        if (it.age >= .36) it.phase = 'gone';
      }
    }
    thrown = thrown.filter(it => it.phase !== 'gone');
  }
  function followerHitY(f) { return f.groundY - 40; }
  function updateFollower(f, dt) {
    if (!f) return false;
    if (!wind() && !f.leaving) f.leaving = true;
    for (const pt of f.parts) {
      if (pt.kind === 'mist') {
        pt.age += dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 60 * dt; // pack mist gravity
      } else if (pt.state === 'fly') {
        pt.vy += 1250 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.rot += pt.vr * dt;
        if (pt.vy > 0 && pt.y >= f.groundY - 4) {
          pt.y = f.groundY - 4;
          if (Math.abs(pt.vy) > 70) { pt.vy = -pt.vy * .42; pt.vx *= .6; } else { pt.state = 'rest'; pt.age = 0; }
        }
      } else if (pt.state === 'rest') {
        pt.age += dt;
        if (pt.age > .55) { pt.state = 'pop'; pt.age = 0; }
      } else if (pt.state === 'pop') pt.age += dt;
    }
    f.parts = f.parts.filter(pt => pt.kind === 'mist' ? pt.age < pt.life : pt.state !== 'pop' || pt.age < .09);
    if (f.leaving) {
      f.dir = f.x < p.x ? -1 : f.x > p.x ? 1 : -p.dir;
      f.x += f.dir * 430 * dt;
      f.pose = 'walk';
      f.stateT += dt;
      return Math.abs(f.x - p.x) <= 950;
    }
    if (p.grounded) f.groundY = p.y;
    const anchorX = f.kind === 'girl' ? p.x + p.dir * 78 : p.x - p.dir * 78;
    let moving = false;
    if (f.state === 'follow') {
      const gap = anchorX - f.x;
      if (Math.abs(gap) > 900) f.x = p.x + (f.kind === 'girl' ? p.dir : -p.dir) * 760; // re-enter from off-view on the anchor side
      else if (Math.abs(gap) > 2) {
        const sp = Math.abs(gap) > 230 ? 430 : 265;
        f.x += Math.sign(gap) * Math.min(Math.abs(gap), sp * dt);
        f.dir = Math.sign(gap);
        moving = true;
      } else f.dir = p.dir;
      // Decision order: contact smack -> band action (250-480) -> nothing.
      let best = null, bd = 1e9;
      for (const m of mobs) {
        if (m.hidden) continue;
        const d = Math.hypot(m.x - f.x, center(m).y - followerHitY(f));
        if (d <= 125 + m.w * .25 && d < bd) { bd = d; best = m; }
      }
      if (best && t >= f.nextSmack) {
        f.target = best;
        f.state = 'swing';
        f.stateT = 0;
        f.struck = false;
        f.dir = Math.sign(best.x - f.x) || f.dir;
      } else {
        const sprayTier = f.kind === 'xx' && tier() === 4,
          ready = sprayTier ? t >= f.nextSpray : t >= f.nextRanged;
        if (ready) {
          let bb = null, bbd = 1e9;
          for (const m of mobs) {
            if (m.hidden) continue;
            const d = Math.hypot(m.x - f.x, center(m).y - followerHitY(f));
            if (d >= 250 && d <= 480 && d < bbd) { bbd = d; bb = m; }
          }
          if (bb) {
            f.target = bb;
            f.stateT = 0;
            f.dir = Math.sign(bb.x - f.x) || f.dir;
            if (sprayTier) {
              f.state = 'spray';
              f.sprayTicks = 0;
              f.sprayToken = g.beginDamageCast();
            } else {
              f.state = 'throw';
              f.released = false;
            }
          }
        }
      }
    } else if (f.state === 'swing') {
      const dur = f.kind === 'girl' ? .34 : .38,
        strikeAt = f.kind === 'girl' ? .17 : .18;
      if (!f.struck && f.stateT >= strikeAt) {
        f.struck = true;
        f.nextSmack = t + (f.kind === 'girl' ? .9 : .8);
        const m = f.target;
        if (alive(m) && Math.hypot(m.x - f.x, center(m).y - followerHitY(f)) <= 125 + m.w * .25 + 14) {
          if (f.kind === 'girl') summonHit(m, aMeleeTotal(), g.beginDamageCast()); // v58.09: half a throw, same as Xxrome (was x6.6 of Z power)
          else {
            summonHit(m, aMeleeTotal(), g.beginDamageCast()); // v58.09: half a throw, same as the girl (was x8.8 of Z power)
            smackKeycaps(f, m);
            displaceMob(m, m.x + f.dir * 12); // small knockback
          }
        }
      }
      if (f.stateT >= dur) { f.state = 'follow'; f.target = null; }
    } else if (f.state === 'throw') {
      const dur = f.kind === 'girl' ? .34 : .38,
        relAt = f.kind === 'girl' ? .17 : .18;
      if (!f.released && f.stateT >= relAt) { f.released = true; releaseItem(f); }
      if (f.stateT >= dur) { f.state = 'follow'; f.target = null; }
    } else if (f.state === 'spray') {
      while (f.sprayTicks < 3 && f.stateT >= f.sprayTicks * .2) { // ticks at 0 / .2 / .4 of the 0.6s spray
        f.sprayTicks++;
        for (const m of mobs) if (inSpray(f, m)) {
          summonStrike(m, aSprayTick(), f.sprayToken); // v58.09: 10% of a throw per tick (was x2.64 of Z power)
          m.slowUntil = Math.max(m.slowUntil || 0, t + 1.2);
          m.hit = .14; // twitch flinch
        }
      }
      f.mistAcc += dt * 46;
      while (f.mistAcc >= 1) { f.mistAcc -= 1; spawnMist(f); }
      if (f.stateT >= .6) { f.state = 'follow'; f.nextSpray = t + 2.5; }
    }
    f.stateT += dt;
    f.pose = f.state === 'swing' || f.state === 'throw' && f.kind === 'xx' ? 'smack' : f.state === 'throw' ? 'throw' : f.state === 'spray' ? 'spray' : moving ? 'walk' : 'idle';
    const lines = f.kind === 'girl' ? GIRL_LINES : BUBBLE_LINES;
    if (!f.bubble && t >= f.bubbleAt) f.bubble = {idx: f.lineIdx++ % lines.length, until: t + 4.8};
    if (f.bubble && t >= f.bubble.until) { f.bubble = null; f.bubbleAt = t + 1.5 + rng(++serial)() * 1.5; }
    return true;
  }
  function updateSummon(dt) {
    if (summon && !updateFollower(summon, dt)) summon = null;
    if (girl && !updateFollower(girl, dt)) girl = null;
    updateThrown(dt);
    if (!summon) penBubble = null; // Ah Pen's bubble pops with the despawn
    else if (penBubble) {
      if (!penBubble.bubble && t >= penBubble.at) penBubble.bubble = {until: t + 4.8};
      if (penBubble.bubble && t >= penBubble.bubble.until) { penBubble.bubble = null; penBubble.at = t + 1.5 + rng(++serial)() * 1.5; }
    }
  }
  function drawBubble(x, groundY, H, lines, b) {
    const remain = b.until - t,
      scale = remain < .12 ? Math.max(0, remain / .12) : 1; // exits by shrink-pop
    if (scale <= 0) return;
    ctx.save();
    ctx.font = '600 12px system-ui, sans-serif';
    const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 18,
      bh = lines.length * 15 + 13,
      headY = groundY - H;
    let bx = clamp(x - bw / 2, view.left + 6, view.left + view.width - bw - 6);
    const by = headY - bh - 12;
    ctx.translate(bx + bw / 2, by + bh);
    ctx.scale(scale, scale);
    ctx.translate(-bw / 2, -bh);
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.arcTo(bw, 0, bw, bh, 8);
    ctx.arcTo(bw, bh, 0, bh, 8);
    ctx.arcTo(0, bh, 0, 0, 8);
    ctx.arcTo(0, 0, bw, 0, 8);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,35,50,.45)';
    ctx.stroke();
    const tailX = clamp(x - bx, 14, bw - 14);
    ctx.beginPath();
    ctx.moveTo(tailX - 5, bh - 1);
    ctx.lineTo(tailX + 5, bh - 1);
    ctx.lineTo(clamp(x - bx, 6, bw - 6), bh + 10);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.fill();
    ctx.fillStyle = '#23283b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((l, i) => ctx.fillText(l, bw / 2, 13 + i * 15));
    ctx.restore();
  }
  function drawFollower(f) {
    for (const pt of f.parts) {
      if (pt.kind === 'mist') {
        if (!sprReady(SPR['fx-mist'])) continue;
        const s = pt.size * (.7 + pt.age * .8);
        ctx.save();
        ctx.globalAlpha = .55 * (1 - pt.age / pt.life);
        ctx.drawImage(SPR['fx-mist'], pt.x - s / 2, pt.y - s / 2, s, s);
        ctx.restore();
      } else {
        const im = SPR['keycap' + pt.spr];
        if (!sprReady(im)) continue;
        const s = pt.state === 'pop' ? 11 * Math.max(0, 1 - pt.age / .09) : 11;
        if (s <= 0) continue;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.drawImage(im, -s / 2, -s / 2, s, s);
        ctx.restore();
      }
    }
    const pose = SPR[(f.kind === 'girl' ? 'girl-' : 'human-') + f.pose];
    if (sprReady(pose)) {
      const H = f.kind === 'girl' ? GIRL_H : xxRome_H,
        w = H * pose.naturalWidth / pose.naturalHeight * (f.kind === 'girl' ? GIRL_W : 1);
      ctx.save();
      ctx.translate(f.x, f.groundY);
      ctx.scale(f.dir, 1);
      ctx.drawImage(pose, -w / 2, -H, w, H);
      ctx.restore();
    }
    if (f.bubble) {
      const lines = (f.kind === 'girl' ? GIRL_LINES : BUBBLE_LINES)[f.bubble.idx].split('\n');
      drawBubble(f.x, f.groundY, f.kind === 'girl' ? GIRL_H : xxRome_H, lines, f.bubble);
    }
  }
  function drawSummon() {
    if (summon) drawFollower(summon);
    if (girl) drawFollower(girl);
    for (const it of thrown) {
      const im = SPR[it.spr];
      if (!sprReady(im)) continue;
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      ctx.drawImage(im, -it.w / 2, -it.h / 2, it.w, it.h);
      ctx.restore();
    }
    if (penBubble && penBubble.bubble) drawBubble(p.x, p.y, 72.3, ['kuji??'], penBubble.bubble);
  }
  /* ---- B Laundry Cyclone (pack §6): scripted mob movement. Captives
     are driven by the skill (pull arc -> hidden in the drum -> eject
     arc -> exact ground landing); patrol skips them via m.washHeld /
     m.hidden, the renderer skips hidden mobs, and strike() refuses
     non-washer casts against them. ---- */
  const WASH_DOOR = {
    small: {fx: .495, fy: .500, r: .190},
    big: {fx: .500, fy: .505, r: .185},
    ind: {fx: .511, fy: .458, r: .236}
  };
  const mobImgCache = new Map();
  function mobImage(m) {
    if (!m.skin) return null;
    let im = mobImgCache.get(m.skin);
    if (!im) {
      im = new Image();
      im.src = new URL('../../assets/enemies/' + m.skin + '.webp', import.meta.url).href;
      mobImgCache.set(m.skin, im);
    }
    return sprReady(im) ? im : null;
  }
  function washGeom(w) {
    const im = SPR['wash-' + w.model],
      h = sprReady(im) ? w.mw * im.naturalHeight / im.naturalWidth : w.mw;
    return {h, x0: w.fieldX - w.mw / 2, y0: w.groundY - h};
  }
  function washDrum(w) {
    const g = washGeom(w),
      spec = WASH_DOOR[w.model];
    if (!spec) return {x: w.fieldX, y: g.y0 + g.h * .475, r: w.mw * .3, rim: true};
    return {x: g.x0 + w.mw * spec.fx, y: g.y0 + g.h * spec.fy, r: w.mw * spec.r, rim: false};
  }
  function washPart(f, part) {
    if (f.wash.parts.length < 160) f.wash.parts.push(part);
  }
  // Round 34 (Batch 7): the wash tick's hit effect is a SOAP pulse at
  // the hit point — 3 bubbles (fx-bubble1-4, float up and pop) + 2 foam
  // suds (fx-suds) + 2 droplets (fx-drop, arcing down to land as
  // fx-splash). fx-burst / fx-flash / fx-shard are FORBIDDEN on wash
  // ticks; this replaces impact() for tick hits only (skin only —
  // damage, lines, timing unchanged).
  function soapPulse(c, x, y) {
    if (!c.wash) return;
    const r = rng(++serial);
    for (let k = 0; k < 3; k++) washPart(c, {
      kind: 'bubble',
      x: x + (r() - .5) * 26,
      y: y + (r() - .5) * 18,
      vx: (r() - .5) * 18,
      vy: -(26 + r() * 26),
      age: 0,
      life: .8 + r() * .5,
      size: 6 + r() * 6,
      spr: 1 + Math.floor(r() * 4),
      seed: r() * 9
    });
    for (let k = 0; k < 2; k++) washPart(c, {
      kind: 'suds',
      x: x + (r() - .5) * 22,
      y: y - 4 + (r() - .5) * 12,
      vx: (r() - .5) * 22,
      vy: -(20 + r() * 24),
      age: 0,
      life: .5 + r() * .3,
      size: 9 + r() * 6,
      seed: r() * 9
    });
    for (let k = 0; k < 2; k++) washPart(c, {
      kind: 'drop',
      x: x + (r() - .5) * 20,
      y,
      vx: (r() - .5) * 60,
      vy: -(40 + r() * 60),
      age: 0,
      life: 2,
      size: 4.5 + r() * 3,
      seed: r() * 9
    });
  }
  function washSuds(c) {
    if (!c.wash) return;
    const drum = washDrum(c.wash),
      r = rng(c.seed + 500 + c.wash.parts.length);
    for (let k = 0; k < 4; k++) washPart(c, {
      kind: 'suds',
      x: drum.x + (r() - .5) * drum.r * 1.2,
      y: drum.y - drum.r * .6,
      vx: (r() - .5) * 22,
      vy: -(24 + r() * 30),
      age: 0,
      life: .5 + r() * .35,
      size: 10 + r() * 7,
      seed: r() * 9
    });
  }
  function washAmbient(f, dt) {
    const w = f.wash,
      drum = washDrum(w),
      tierN = f.tier + 1,
      r = rng(f.seed + 900 + Math.floor(t * 7));
    w.bubbleAcc += dt * (5 + 1.7 * tierN);
    while (w.bubbleAcc >= 1) {
      w.bubbleAcc -= 1;
      const a = r() * Math.PI * 2;
      washPart(f, {
        kind: 'bubble',
        x: drum.x + Math.cos(a) * drum.r * .92,
        y: drum.y + Math.sin(a) * drum.r * .92,
        vx: Math.cos(a) * 9,
        vy: -(16 + r() * 22),
        age: 0,
        life: 1.1 + r() * 1.1,
        size: 6 + r() * 7,
        spr: 1 + Math.floor(r() * 4),
        seed: r() * 9
      });
    }
    // Seam spray: fixed 0.17s accumulator, 82% per interval (pack-exact,
    // not tier-scaled); only the droplet count scales with tier.
    w.sprayAcc += dt;
    while (w.sprayAcc >= .17) {
      w.sprayAcc -= .17;
      if (r() < .82) {
        const n = Math.round((3 + r() * 3) * (.7 + .12 * tierN));
        for (let k = 0; k < n; k++) washPart(f, {
          kind: 'drop',
          x: drum.x + f.dir * drum.r * .8,
          y: drum.y + drum.r * .45,
          vx: f.dir * (40 + r() * 95),
          vy: -(30 + r() * 75),
          age: 0,
          life: 2,
          size: 5 + r() * 3.5,
          seed: r() * 9
        });
      }
    }
  }
  function washEjectFx(f) {
    const w = f.wash,
      drum = washDrum(w),
      tierN = f.tier + 1,
      r = rng(f.seed + 300);
    const drops = 16 + Math.floor(r() * 6) + tierN; // 23-29 leading droplets
    for (let k = 0; k < drops; k++) washPart(f, {
      kind: 'drop',
      x: drum.x,
      y: drum.y + (r() - .5) * drum.r,
      vx: f.dir * (250 + r() * 280),
      vy: -(30 + r() * 130),
      age: 0,
      life: 2,
      size: 5 + r() * 4,
      seed: r() * 9
    });
    const bubbles = 9 + Math.floor(r() * 4); // 9-12 bubbles ride out
    for (let k = 0; k < bubbles; k++) washPart(f, {
      kind: 'bubble',
      x: drum.x + (r() - .5) * drum.r,
      y: drum.y + (r() - .5) * drum.r,
      vx: f.dir * (120 + r() * 180),
      vy: -(50 + r() * 90),
      age: 0,
      life: .9 + r() * .8,
      size: 6 + r() * 7,
      spr: 1 + Math.floor(r() * 4),
      seed: r() * 9
    });
  }
  function updateWashParts(f, dt) {
    const w = f.wash,
      groundY = w.groundY;
    w.parts = w.parts.filter(pt => {
      pt.age += dt;
      if (pt.age >= pt.life) {
        if (pt.kind === 'bubble') { // bubbles end in a pop shedding droplet minis
          for (let k = 0; k < 2; k++) washPart(f, {
            kind: 'drop',
            x: pt.x,
            y: pt.y,
            vx: (k ? 26 : -26) + pt.vx * .3,
            vy: 12,
            age: 0,
            life: 2,
            size: 3.5,
            seed: pt.seed + k
          });
        }
        return false;
      }
      if (pt.kind === 'bubble' || pt.kind === 'suds') {
        pt.vy = Math.max(pt.vy - 26 * dt, -58);
        pt.x += pt.vx * dt + Math.sin(pt.age * 5 + pt.seed) * 14 * dt;
        pt.y += pt.vy * dt;
      } else if (pt.kind === 'drop') {
        pt.vy += 1250 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.vy > 0 && pt.y >= groundY - 2) { // lands -> transient splash, no decal
          washPart(f, {kind: 'splash', x: pt.x, y: groundY, vx: 0, vy: 0, age: 0, life: .22, size: pt.size * 1.7, seed: pt.seed});
          return false;
        }
      } else if (pt.kind === 'dust') {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= Math.exp(-3 * dt);
      }
      return true;
    });
  }
  function updateWash(f, dt) {
    const w = f.wash,
      u = t - f.start,
      drum = washDrum(w);
    if (u >= .35 && !w.landed) { // deploy landing dust burst
      w.landed = true;
      const r = rng(f.seed + 41);
      for (let k = 0; k < 10; k++) washPart(f, {
        kind: 'dust',
        x: w.fieldX + (r() - .5) * w.mw,
        y: w.groundY - 3,
        vx: (r() - .5) * 130,
        vy: -(12 + r() * 42),
        age: 0,
        life: .34 + r() * .18,
        size: 9 + r() * 9,
        seed: r() * 9
      });
    }
    if (u >= .35 && u < .8) {
      for (const cp of w.captives) {
        if (cp.state !== 'pull') continue;
        const q = clamp((u - .35) / cp.travel, 0, 1),
          e = 1 - (1 - q) * (1 - q);
        cp.m.x = mix(cp.fromX, drum.x, e);
        cp.m.y = mix(cp.fromY, w.groundY, e) - Math.sin(q * Math.PI) * 34;
        if (q >= 1) {
          cp.state = 'drum';
          cp.m.hidden = true;
          cp.m.x = drum.x;
          cp.m.y = w.groundY;
        }
      }
    }
    // v37.32 FIX B1 (preview parity): the boss drag runs from deploy-end
    // until EJECT (u 0.35 → 1.30, ~0.95s at 250px/s ≈ 237px of travel)
    // and the boss is HELD at the door through the wash — previously it
    // dragged only during the 0.45s pull window (~113px) and was
    // released at wash start. Stop point keeps the preview's +8px gap
    // at the door (was a 6px overlap).
    if (w.boss && w.boss.hp > 0 && u >= .35 && u < 1.3) {
      const side = w.boss.x >= w.fieldX ? 1 : -1,
        stopX = w.fieldX + side * (w.mw / 2 + w.boss.w / 2 + 8),
        dx = stopX - w.boss.x;
      if (Math.abs(dx) > 2) w.boss.x += Math.sign(dx) * Math.min(Math.abs(dx), 250 * dt);
    }
    if (u >= 1.3 && w.boss) w.boss.washHeld = false; // released at eject, not at wash start
    if (w.boss && w.boss.hp <= 0) w.boss.washHeld = false; // a boss killed by the ticks never stays held
    for (const cp of w.captives) { // a captive killed inside is released as a corpse at the drum
      if ((cp.state === 'drum' || cp.state === 'pull') && cp.m.hp <= 0) {
        cp.state = 'done';
        cp.m.hidden = false;
        cp.m.washHeld = false;
        cp.m.x = drum.x;
        cp.m.y = w.groundY;
      }
    }
    if (u >= .8 && u < 1.3) washAmbient(f, dt);
    if (u >= 1.3 && !w.ejected) {
      w.ejected = true;
      for (const cp of w.captives) {
        if (cp.state !== 'drum') continue;
        cp.state = 'fly';
        cp.m.hidden = false; // targetable again from the moment it leaves the drum
        cp.vx = f.dir * (150 + cp.j * 52) + (rng(f.seed + cp.j * 13)() - .5) * 40;
        cp.vy = -(330 + ((cp.j * 67) % 3) * 22);
        cp.m.x = drum.x;
        cp.m.y = drum.y;
      }
      washEjectFx(f);
    }
    if (w.ejected) for (const cp of w.captives) {
      if (cp.state !== 'fly') continue;
      cp.vy += 1730 * dt; // world gravity (game.js) — keeps the eject flight inside the pack's <=0.59s disable budget
      cp.m.x = clamp(cp.m.x + cp.vx * dt, 30, W - 30);
      cp.m.y += cp.vy * dt;
      if (cp.vy > 0 && cp.m.y >= w.groundY) { // lands exactly on the ground line
        cp.m.y = w.groundY;
        cp.m.base = w.groundY;
        cp.state = 'done';
        cp.m.washHeld = false;
        cp.m.stun = Math.max(cp.m.stun, .25);
        const r = rng(f.seed + 700 + cp.j);
        for (let k = 0; k < 3; k++) washPart(f, {
          kind: 'drop',
          x: cp.m.x + (r() - .5) * 22,
          y: w.groundY - 4,
          vx: (r() - .5) * 60,
          vy: -(40 + r() * 60),
          age: 0,
          life: 2,
          size: 4.5,
          seed: r() * 9
        });
      }
    }
    updateWashParts(f, dt);
  }
  function drawWasher(f) {
    const w = f.wash;
    if (!w) return;
    const im = SPR['wash-' + w.model];
    if (!sprReady(im)) return;
    ctx.globalAlpha = 1; // the exit is a physical rise-out, never the fx tail fade
    const u = t - f.start,
      g = washGeom(w),
      drum = washDrum(w),
      drop = u < .35 ? (1 - easeOut(u / .35)) * 280 : 0,
      rise = u > 1.95 ? Math.pow((u - 1.95) / .7, 2) * 340 : 0,
      yOff = -drop - rise,
      gy = g.y0 + yOff,
      dy = drum.y + yOff;
    // Door open during the pull: a dark drum mouth.
    if (u >= .35 && u < .8 && !drum.rim) {
      ctx.save();
      ctx.fillStyle = 'rgba(16,20,28,.88)';
      ctx.beginPath();
      ctx.arc(drum.x, dy, drum.r, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.drawImage(im, g.x0, gy, w.mw, g.h);
    // Captives tumbling visibly behind the glass at 0.55 alpha (wash only).
    if (u >= .8 && u < 1.3) {
      const inside = w.captives.filter(cp => cp.state === 'drum');
      if (inside.length) {
        ctx.save();
        if (!drum.rim) {
          ctx.beginPath();
          ctx.arc(drum.x, dy, drum.r, 0, TAU);
          ctx.clip();
        }
        inside.forEach((cp, k) => {
          const mim = mobImage(cp.m);
          if (!mim) return;
          const a = u * 7.5 + k * 2.4,
            rr = drum.rim ? 0 : drum.r * .42,
            ix = drum.x + Math.cos(a) * rr + (drum.rim ? (k - (inside.length - 1) / 2) * w.mw * .17 : 0),
            iy = (drum.rim ? gy + g.h * .475 - 8 : dy) + Math.sin(a * 1.3) * (drum.rim ? 3 : drum.r * .3),
            mw2 = cp.m.w * .8,
            mh2 = mw2 * mim.naturalHeight / mim.naturalWidth;
          ctx.save();
          ctx.translate(ix, iy);
          ctx.rotate(drum.rim ? Math.sin(a) * .3 : a);
          ctx.globalAlpha = .55;
          ctx.drawImage(mim, -mw2 / 2, -mh2 / 2, mw2, mh2);
          ctx.restore();
        });
        ctx.restore();
      }
    }
    const glass = SPR['wash-' + w.model + '-glass'];
    if (!drum.rim && sprReady(glass)) ctx.drawImage(glass, g.x0, gy, w.mw, g.h);
    // Eject water jet from the door (0.3s).
    if (u >= 1.3 && u < 1.6 && sprReady(SPR['fx-jet'])) {
      const ju = (u - 1.3) / .3,
        len = w.mw * 1.15;
      ctx.save();
      ctx.translate(drum.x, dy);
      ctx.scale(f.dir, 1);
      ctx.globalAlpha = Math.sin(ju * Math.PI) * .9;
      ctx.drawImage(SPR['fx-jet'], 0, -w.mw * .26, len, w.mw * .52);
      ctx.restore();
    }
    // Particles: bubbles / drops / splashes / suds / dust.
    for (const pt of w.parts) {
      const q = pt.age / pt.life;
      if (pt.kind === 'bubble') {
        const bim = SPR['fx-bubble' + pt.spr];
        if (!sprReady(bim)) continue;
        const s = pt.size * (.7 + .3 * q);
        ctx.save();
        ctx.globalAlpha = .82;
        ctx.drawImage(bim, pt.x - s / 2, pt.y - s / 2 + yOff * .4, s, s);
        ctx.restore();
      } else if (pt.kind === 'drop') {
        if (!sprReady(SPR['fx-drop'])) continue;
        ctx.drawImage(SPR['fx-drop'], pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      } else if (pt.kind === 'splash') {
        if (!sprReady(SPR['fx-splash'])) continue;
        ctx.save();
        ctx.globalAlpha = .8 * (1 - q);
        ctx.drawImage(SPR['fx-splash'], pt.x - pt.size, w.groundY - pt.size * .5, pt.size * 2, pt.size * .5);
        ctx.restore();
      } else if (pt.kind === 'suds') {
        if (!sprReady(SPR['fx-suds'])) continue;
        ctx.save();
        ctx.globalAlpha = .75 * (1 - q * .4);
        ctx.drawImage(SPR['fx-suds'], pt.x - pt.size / 2, pt.y - pt.size / 2 + yOff * .4, pt.size, pt.size);
        ctx.restore();
      } else if (pt.kind === 'dust') {
        if (!sprReady(SPR['fx-dust'])) continue;
        ctx.save();
        ctx.globalAlpha = .5 * (1 - q);
        ctx.drawImage(SPR['fx-dust'], pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        ctx.restore();
      }
    }
  }
  function drawFX(f) {
    if (f.i === 8) {
      impactVisual(f);
      return;
    }
    if (f.i === 10) {
      drawSwirlFx(f);
      return;
    }
    let a = t - f.start,
      u = clamp(a / f.dur, 0, 1),
      s = f.sc,
      T = f.tier,
      d = f.dir,
      x = f.origin.x,
      y = f.origin.y - 42,
      op = clamp((f.life - a) / .35, 0, 1);
    ctx.save();
    ctx.globalAlpha *= op;
    if (f.i === 0) {
      basicRelease(f);
    } else if (f.i === 1) {
      drawCloudFx(f);
    } else if (f.i === 3) {
      drawWasher(f);
    } else if (f.i === 4 || f.i === 5) {
      // Pack §7/§8: A and S have no cast-flash of their own — the xxRome
      // summon and the persistent S orbit/swirl carry their visuals.
    } else if (f.i === 6) {
      drawUltiScene(f);
    } else if (f.i === 7) {
      let m = f.move;
      for (let j = 1; j < m.wake.length; j++) {
        let A = m.wake[j - 1],
          B = m.wake[j],
          age = t - B.t;
        if (age < .8) {
          let an = Math.atan2(B.y - A.y, B.x - A.x);
          airSheet(B.x, B.y, an, 70 + age * 100, 15 * s * (1 + age), .48 * (1 - age / .8), j + age * 12);
        }
      }
      if (m.airborne && move === m) {
        let strength = p.vy > 0 ? clamp((G - p.y) / 100, .22, 1) : 1;
        airSheet(p.x - Math.cos(m.angle) * 55, p.y - 42 - Math.sin(m.angle) * 30, m.angle, 120 * strength, 25 * s, .7 * strength, a * 10);
      }
    }
    ctx.restore();
  }
  // v57.00: MT2 auto-cast entry (combat.tryMT2). Runs the washer cast
  // with no attack lock: request()'s p.attack assignment is skipped and
  // the kit lock clock is restored, so Ah Pen keeps fighting/moving.
  function autoB() {
    sync();
    if (g.status !== 'play' || S.id !== 0 || (g.skillCD[2] || 0) > 0) return false;
    held = new Set();
    const savedLock = lock;
    if (!cast(3, true)) { lock = savedLock; return false; }
    lock = savedLock;
    g.skillCD[2] = skill(3).cooldown;
    g.started = true;
    g.showCast?.(2);
    g.emit('skill', 2);
    g.emit('save');
    return true;
  }
  return {
    cast: request,
    autoB,
    get effects() {
      return fx;
    },
    get shots() {
      return shots;
    },
    get particles() {
      return particles;
    },
    get winds() {
      return winds;
    },
    get summon() {
      return summon;
    },
    get girl() {
      return girl;
    },
    get thrown() {
      return thrown;
    },
    get penBubble() {
      return penBubble;
    },
    get dustDecals() {
      return dustDecals;
    },
    get combo() {
      return combo;
    },
    get gliding() {
      return !!move;
    },
    get running() {
      return false; // v37.12: the pack's A buff is attack speed + recovery only — Windrunner's move-speed bonus is gone
    },
    restoreBuffs(){ if(wind()){ sync(); spawnSummon(); } },
    release: stopChannel,
    before(dt, input) {
      delta = dt;
      return before(dt, input);
    },
    after,
    reset() {
      // Release any washer captives before state is dropped (no stale
      // hidden/held flags may survive a reset or map change).
      for (const f of fx) if (f.wash) {
        for (const cp of f.wash.captives) { cp.m.hidden = false; cp.m.washHeld = false; }
        if (f.wash.boss) f.wash.boss.washHeld = false;
      }
      lock=combo=comboUntil=comboRecoveryEnd=0;cd.fill(0);fx = [];
      bowState=portalState=null;
      summon=null;
      girl=null;
      thrown=[];
      penBubble=null;
      scorches=[];
      winds=[];
      dustDecals=[];
      shots = [];
      events = [];
      particles = [];
      confetti = [];
      mobilityBananas = [];
      move = channel = stFlow = null;
      stContacts.clear();
      S.boosts.fill(0);
      p.recoil = 0;
    },
    pose(c, h) {
      ctx = c;
      ctx.translate(0, h / 2);
      if (stFlow && t - stFlow.last < .35) {
        let k = clamp(1 - (t - stFlow.last) / .35, 0, 1);
        ctx.rotate(-stFlow.dir * .045 * k);
        ctx.scale(1 + .025 * k, 1 - .035 * k);
      }
      let recoil = p.recoil > 0 ? Math.sin(p.recoil / .07 * Math.PI) * 5 : 0;
      ctx.translate(-p.dir * recoil, 0);
      if (move) ctx.rotate(clamp(p.dir * Math.sin(move.angle) * .12, -.12, .12));else {
        let landing = fx.filter(f => f.i === 7 && f.move.landed !== undefined).at(-1);
        if (landing) {
          let u = clamp((t - landing.move.landed) / .18, 0, 1),
            k = Math.sin(Math.PI * u);
          ctx.scale(1 + .07 * k, 1 - .09 * k);
        }
      }
      ctx.translate(0, -h / 2);
      return true;
    },
    background(c, v) {
      view = v;
      H = v.height;
      ctx = c;
      c.save();
      c.translate(v.left, v.top);
      // Pack §9: while D is active the bedroom photo is the backdrop —
      // drawn 1:1 (1280x720) centred on fieldX (v38.11: anchored to
      // where Ah Pen cast it — ult.groundY — not the world ground line,
      // so from a platform the room sits at his level). Ulti centring
      // (xxRome 2026-12-26): his ground line sits at 70% of the backdrop
      // height (top = groundY - 504 = -0.70 x 720), leaving 30% below
      // him — the old -452 split was 62.8/37.2. It appears and leaves
      // with the ulti; no fade.
      let ult = fx.filter(f => f.i === 6).at(-1);
      if (ult && sprReady(SPR.bedroom)) {
        ctx.drawImage(SPR.bedroom, ult.fieldX - 640 - v.left, ult.ulti.groundY - 504 - v.top, 1280, 720);
      }
      c.restore();
    },
    paint(c, back) {
      ctx = c;
      c.save();
      if (back) {
        // v37.36: fx-decal dust decals lie on the ground, under everything
        // (preview drawDecals envelope: shrink 20%, alpha .6*(1-u^2), 6s).
        for (const d of dustDecals) {
          const u = (t - d.start) / d.life, im = SPR['fx-decal'];
          if (u < 0 || u >= 1 || !sprReady(im)) continue;
          const w = d.r * 2 * (1 - u * .2), h = w * .26;
          ctx.save();
          ctx.globalAlpha = .6 * (1 - u * u);
          ctx.drawImage(im, d.x - w / 2, d.y + 5 - h / 2, w, h);
          ctx.restore();
        }
        for (let f of fx) if (f.i === 3 || f.i === 6 || f.i === 7) drawFX(f);
        drawSTFlow();
        drawHurricaneAura();
        drawMobilityBananas();
        if (quiver() && sprReady(SPR['fx-swirl'])) {
          // Pack §8: rotating swirl disc behind Ah Pen while S is active.
          ctx.save();
          ctx.translate(p.x, p.y - 42);
          ctx.rotate(t * .55);
          ctx.globalAlpha = .5;
          ctx.drawImage(SPR['fx-swirl'], -96, -96, 192, 192);
          ctx.restore();
        }
      } else {
        if (quiver()) {
          // Pack §8: 3 bananas orbit (radius 74, period ~3.14s -> w = 2
          // rad/s) and the tier bow slung behind his shoulder as the
          // quiver prop. (A's old rotating wind bands are deleted.)
          for (let j = 0; j < 3; j++) {
            let a = t * 2 + j * TAU / 3;
            drawBananaProjectile(p.x + Math.cos(a) * 74, p.y - 64 + Math.sin(a) * 18, a + Math.PI / 2, 39, tier(), .85);
          }
          const bow = SPR['bow' + (tier() + 1)];
          if (sprReady(bow)) {
            const h = 74,
              w = h * bow.naturalWidth / bow.naturalHeight;
            ctx.save();
            ctx.translate(p.x - p.dir * 26, p.y - 62);
            ctx.rotate(p.dir * .5);
            ctx.drawImage(bow, -w / 2, -h / 2, w, h);
            ctx.restore();
          }
        }
        for (let f of fx) if (f.i !== 3 && f.i !== 6 && f.i !== 7) drawFX(f);
        // v37.36: C wind streaks (preview: sway + fade, alpha (1-u)*.6).
        for (const w of winds) {
          const age = t - w.start, im = SPR['fx-wind'];
          if (age < 0 || age >= w.life || !sprReady(im)) continue;
          ctx.save();
          ctx.translate(w.x, w.y + Math.sin(age * 20) * 4);
          ctx.rotate(Math.sin(age * 13) * .06);
          if (w.dir > 0) ctx.scale(-1, 1);
          ctx.globalAlpha = (1 - age / w.life) * .6;
          ctx.drawImage(im, 0, -9, w.len, w.len * .28 + 8);
          ctx.restore();
        }
        drawSTContacts();
        drawConfetti();
        drawPortalState();
        drawBowState();
        drawSummon();
        for (let f of fx) if (f.i === 6) drawUltiFront(f);
        for (let si = Math.max(0, shots.length - 480); si < shots.length; si++) drawShot(shots[si]);
        // Particle loop: no per-particle save/restore — globalAlpha is
        // set per particle and reset once after the loop (the sub-painters
        // that need save/restore, drawBanana/streak, still do their own;
        // streak's own alpha multiply composes identically).
        for (let q of particles) {
          let a = clamp(1 - q.age / q.life, 0, 1);
          ctx.globalAlpha = a;
          if (q.kind === 3) { // v37.36: fx-mote glow sprite (preview mote envelope)
            const u = clamp(q.age / q.life, 0, 1), pop = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.12)), .7), sz = q.sz * pop * (1 - u * .55) * 2.7, im = SPR['fx-mote'];
            if (sprReady(im)) ctx.drawImage(im, q.x - sz / 2, q.y - sz / 2, sz, sz);
          } else if (q.kind === 2) drawBanana(q.x, q.y, q.age * 8 + q.vx * .01, Math.max(12, q.sz * 4));else if (q.kind === 1) ell(ctx, q.x, q.y, q.sz * .5, q.sz * .5, q.color);else streak(q.x, q.y, q.x - q.vx * .027, q.y - q.vy * .027, q.sz * .52, a, q.color);
        }
        ctx.globalAlpha = 1;
      }
      c.restore();
    }
  };
}
