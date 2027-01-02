import { DIRECT_AIM_PROFILES, penAhModelTier, penAhDirectStats } from '../progression/penah.js';
import { SKILLS as PENAH_MODULES } from '../skill-numbers/penah.js';
import { hitY } from '../world/plane.js';
import { COMBO_RESET_SECONDS } from '../progression/tiers.js';
import { spell, nativeSpell } from '../progression/progression.js';
import { tierOf, comboStepsForTier } from '../progression/tiers.js';
const cache = new Map();
function spriteFile(file) {
  if (!file || typeof Image === 'undefined') return {};
  if (!cache.has(file)) {
    const img = new Image();
    img.src = new URL('../../assets/skills/penah/' + file, import.meta.url).href;
    cache.set(file, img);
  }
  return cache.get(file);
}
// Approved Pen Ah preview. All simulation coordinates are in preview pixels.
export function penahController(g) {
  const scale = g.hero.width / 114;
  let ctx,
    current,
    view = {
      left: 0,
      top: -620 * scale,
      width: 1280 * scale,
      height: 720 * scale
    };
  const right = () => (g.zone.length - 52) / scale;
  const setMsg = m => {
    S.msg = m;
  };
  const W = 1280,
    H = 720,
    GROUND = 620,
    STEP = 1 / 240;
  /* Alignment anchors: player.y = sprite base (feet) on ground/platform;
     GRIP = weapon grip point at Pen Ah's front flipper, relative to base;
     weapon art origin = grip, recoil rotates about it, muzzle = GRIP+len. */
  const GRIP = {
    x: 38,
    y: -38
  };
  const MUZZLE_DY = {
    pistol: -5,
    smg: -3,
    ar: 0,
    rocket: 0,
    shotgun: 0,
    precision: 0,
    rail: 0
  };
  /* Real-life weapon scale (xxRome 2026-12-18): XM8 838mm = its existing
     215px display width (base, unchanged); every Z sprite width =
     real length mm x PX_PER_MM. Heights keep sprite aspect; grip fractions
     unchanged; muzzle len/dy recomputed by the *_MUZZLE formulas below. */
  const XM8_BASE_W = 215,
    XM8_LEN_MM = 838,
    PX_PER_MM = XM8_BASE_W / XM8_LEN_MM;
  const realW = mm => +(mm * PX_PER_MM).toFixed(2);
  /* SMG muzzle per skill tier (UZI/MP5/MP7/P90/Kriss Vector): len = barrel-tip x from grip, dy = barrel centreline. */
  /* Generated ultra-realistic SMG raster sprites, pink+white+yellow colour scheme (refs searched 2D side profiles ->
     generated -> black keyed to alpha, trimmed, 640px WebP). gx/gy = grip anchor
     fraction (at flipper), my = muzzle centreline fraction; muzzle x = right edge. */
  const SMG_SPRITES = [{
    mm: 640,
    w: realW(640),
    h: realW(640) * 361 / 640,
    gx: 0.365,
    gy: 0.34,
    my: 0.21,
    src: 'smg-uzi.webp'
  }, {
    mm: 680,
    w: realW(680),
    h: realW(680) * 242 / 640,
    gx: 0.43,
    gy: 0.48,
    my: 0.25,
    src: 'smg-mp5.webp'
  }, {
    mm: 638,
    w: realW(638),
    h: realW(638) * 307 / 640,
    gx: 0.549,
    gy: 0.458,
    my: 0.314,
    src: 'smg-mp7.webp'
  }, {
    mm: 500,
    w: realW(500),
    h: realW(500) * 331 / 640,
    gx: 0.5,
    gy: 0.58,
    my: 0.47,
    src: 'smg-p90.webp'
  }, {
    mm: 711,
    w: realW(711),
    h: realW(711) * 330 / 640,
    gx: 0.368,
    gy: 0.351,
    my: 0.293,
    src: 'smg-kriss-vector.webp'
  }];
  const SMG_MUZZLE = SMG_SPRITES.map(s => ({
    len: (1 - s.gx) * s.w,
    dy: (s.my - s.gy) * s.h
  }));
  const SMG_IMGS = SMG_SPRITES.map(s => {
    const im = spriteFile(s.src);
    return im;
  });
  /* Generated ultra-realistic handgun raster sprites, pink+white+yellow (refs searched
     2D side profiles -> generated facing left -> flipped to face right, black keyed to
     alpha, trimmed, 512px WebP). gx/gy = grip anchor fraction (at flipper),
     my = muzzle centreline fraction, ex/ey = ejection-port fraction; muzzle x = right edge. */
  const PISTOL_SPRITES = [{
    mm: 165,
    w: realW(165),
    h: realW(165) * 305 / 512,
    gx: 0.2,
    gy: 0.4,
    my: 0.18,
    ex: 0.3,
    ey: 0.24,
    src: 'pistol-taurus-m85.webp'
  }, {
    mm: 202,
    w: realW(202),
    h: realW(202) * 354 / 512,
    gx: 0.22,
    gy: 0.45,
    my: 0.1,
    ex: 0.34,
    ey: 0.16,
    src: 'pistol-glock17.webp'
  }, {
    mm: 216,
    w: realW(216),
    h: realW(216) * 350 / 512,
    gx: 0.21,
    gy: 0.45,
    my: 0.12,
    ex: 0.33,
    ey: 0.18,
    src: 'pistol-sig1911.webp'
  }, {
    mm: 260,
    w: realW(260),
    h: realW(260) * 328 / 512,
    gx: 0.23,
    gy: 0.48,
    my: 0.16,
    ex: 0.36,
    ey: 0.22,
    src: 'pistol-desert-eagle.webp'
  }, {
    mm: 248,
    w: realW(248),
    h: realW(248) * 366 / 512,
    gx: 0.217,
    gy: 0.45,
    my: 0.113,
    ex: 0.349,
    ey: 0.156,
    src: 'pistol-laugo-alien.webp'
  }];
  const PISTOL_MUZZLE = PISTOL_SPRITES.map(s => ({
    len: (1 - s.gx) * s.w,
    dy: (s.my - s.gy) * s.h,
    ejectLen: (s.ex - s.gx) * s.w,
    ejectDy: (s.ey - s.gy) * s.h
  }));
  const PISTOL_IMGS = PISTOL_SPRITES.map(s => {
    const im = spriteFile(s.src);
    return im;
  });
  /* Generated ultra-realistic rifle raster sprites, pink+white+yellow, facing right,
     black keyed to alpha, trimmed, 720px WebP. Index = skillTier-1 (no T1 rifle):
     T2 M2 Carbine, T3 M16, T4 SCAR-L, T5 XM8. gx/gy = grip/wrist anchor at flipper,
     my = muzzle centreline, ex/ey = ejection port; muzzle x = right edge. */
  const RIFLE_SPRITES = [{
    mm: 904,
    w: realW(904),
    h: realW(904) * 142 / 720,
    gx: 0.31,
    gy: 0.6,
    my: 0.3,
    ex: 0.36,
    ey: 0.35,
    src: 'rifle-m2-carbine.webp'
  }, {
    mm: 1006,
    w: realW(1006),
    h: realW(1006) * 189 / 720,
    gx: 0.27,
    gy: 0.62,
    my: 0.38,
    ex: 0.34,
    ey: 0.42,
    src: 'rifle-m16.webp'
  }, {
    mm: 889,
    w: realW(889),
    h: realW(889) * 352 / 720,
    gx: 0.3,
    gy: 0.68,
    my: 0.42,
    ex: 0.38,
    ey: 0.45,
    src: 'rifle-scar-l.webp'
  }, {
    mm: 838,
    w: realW(838),
    h: realW(838) * 222 / 720,
    gx: 0.28,
    gy: 0.66,
    my: 0.48,
    ex: 0.38,
    ey: 0.5,
    src: 'rifle-xm8.webp'
  }];
  const RIFLE_MUZZLE = RIFLE_SPRITES.map(s => ({
    len: (1 - s.gx) * s.w,
    dy: (s.my - s.gy) * s.h,
    ejectLen: (s.ex - s.gx) * s.w,
    ejectDy: (s.ey - s.gy) * s.h
  }));
  const RIFLE_IMGS = RIFLE_SPRITES.map(s => {
    const im = spriteFile(s.src);
    return im;
  });
  const rifleIdx = () => Math.max(0, Math.min(3, skillTier() - 1));
  /* Generated ultra-realistic rocket-launcher raster sprites, pink+white+yellow,
     facing right, black keyed to alpha, trimmed, 720px WebP. Index = skillTier-1
     (Z stage 4, Lv40+): T2 Panzerfaust, T3 RPG-7, T4 AT4, T5 Javelin.
     gx/gy = shoulder grip anchor under tube at flipper; my = tube/warhead centreline;
     muzzle x = right edge (warhead tip Panzerfaust/RPG-7, tube front AT4/Javelin). */
  const ROCKET_SPRITES = [{
    mm: 1045,
    w: realW(1045),
    h: realW(1045) * 216 / 720,
    gx: 0.42,
    gy: 0.62,
    my: 0.52,
    src: 'rocket-panzerfaust.webp'
  }, {
    mm: 950,
    w: realW(950),
    h: realW(950) * 174 / 720,
    gx: 0.52,
    gy: 0.6,
    my: 0.46,
    src: 'rocket-rpg7.webp'
  }, {
    mm: 1020,
    w: realW(1020),
    h: realW(1020) * 210 / 720,
    gx: 0.48,
    gy: 0.62,
    my: 0.48,
    src: 'rocket-at4.webp'
  }, {
    mm: 1100,
    w: realW(1100),
    h: realW(1100) * 231 / 720,
    gx: 0.44,
    gy: 0.7,
    my: 0.3,
    src: 'rocket-javelin.webp'
  }];
  const ROCKET_MUZZLE = ROCKET_SPRITES.map(s => ({
    len: (1 - s.gx) * s.w,
    dy: (s.my - s.gy) * s.h,
    rear: s.gx * s.w
  }));
  const ROCKET_IMGS = ROCKET_SPRITES.map(s => {
    const im = spriteFile(s.src);
    return im;
  });
  const rocketIdx = () => Math.max(0, Math.min(3, skillTier() - 1));
  /* X MT1 Pew Heli (xxRome approved 2026-12-18): 2-combo all tiers,
     stage 1 shotgun -> stage 2 heli strafe. T5 3rd stage recorded only.
     Shotgun sprites: generated ultra-realistic pink+white+yellow, facing
     right, black keyed to alpha, trimmed, 720px WebP; real lengths scaled
     from XM8 base like Z. gx/gy = grip anchor at flipper, my = barrel
     centreline, ex/ey = ejection port; muzzle x = right edge. */
  const SHOTGUN_SPRITES = [{
    mm: 998,
    w: realW(998),
    h: realW(998) * 139 / 720,
    gx: 0.27,
    gy: 0.38,
    my: 0.09,
    ex: 0.38,
    ey: 0.18,
    src: 'shotgun-winchester1897.webp'
  }, {
    mm: 946,
    w: realW(946),
    h: realW(946) * 157 / 720,
    gx: 0.21,
    gy: 0.48,
    my: 0.05,
    ex: 0.34,
    ey: 0.16,
    src: 'shotgun-ithaca37.webp'
  }, {
    mm: 1060,
    w: realW(1060),
    h: realW(1060) * 111 / 720,
    gx: 0.24,
    gy: 0.5,
    my: 0.08,
    ex: 0.38,
    ey: 0.2,
    src: 'shotgun-remington870.webp'
  }, {
    mm: 889,
    w: realW(889),
    h: realW(889) * 133 / 720,
    gx: 0.29,
    gy: 0.68,
    my: 0.27,
    ex: 0.42,
    ey: 0.34,
    src: 'shotgun-benelli-m4.webp'
  }, {
    mm: 991,
    w: realW(991),
    h: realW(991) * 293 / 720,
    gx: 0.53,
    gy: 0.72,
    my: 0.36,
    ex: 0.56,
    ey: 0.44,
    src: 'shotgun-aa12.webp'
  }];
  const SHOTGUN_MUZZLE = SHOTGUN_SPRITES.map(s => ({
    len: (1 - s.gx) * s.w,
    dy: (s.my - s.gy) * s.h,
    ejectLen: (s.ex - s.gx) * s.w,
    ejectDy: (s.ey - s.gy) * s.h
  }));
  const SHOTGUN_IMGS = SHOTGUN_SPRITES.map(s => {
    const im = spriteFile(s.src);
    return im;
  });
  /* Heli/vehicle sprites: generated REALISTIC-ANIME style (xxRome
     2026-12-18: vehicles realistic-anime, guns ultra-realistic),
     pink+white+bit yellow, side view facing right, rotor in frame,
     900px WebP. Display width = rotor span, growing by tier 340->420px.
     gunx/guny = gun muzzle fraction, hubx/huby = rotor hub (blur overlay).
     Loadout escalates by tier (xxRome): T1 LMG only; T2 minigun + 2 light
     rockets; T3 chain-gun + 4 Hydra; T4 20mm + 4 Hydra + 1 Hellfire;
     T5 autocannon + 6 Hydra salvo + 2 Hellfire + 2 Stinger. */
  const HELI_SPRITES = [{
    w: 340,
    h: 340 * 260 / 900,
    gunx: 0.76,
    guny: 0.72,
    hubx: 0.59,
    huby: 0.07,
    src: 'heli-uh1-huey.webp'
  }, {
    w: 360,
    h: 360 * 279 / 900,
    gunx: 0.86,
    guny: 0.85,
    hubx: 0.58,
    huby: 0.16,
    src: 'heli-ah1-cobra.webp'
  }, {
    w: 380,
    h: 380 * 256 / 900,
    gunx: 0.84,
    guny: 0.81,
    hubx: 0.61,
    huby: 0.09,
    src: 'heli-ah64-apache.webp'
  }, {
    w: 400,
    h: 400 * 348 / 900,
    gunx: 0.91,
    guny: 0.8,
    hubx: 0.55,
    huby: 0.12,
    src: 'heli-ah1z-viper.webp'
  }, {
    w: 420,
    h: 420 * 283 / 900,
    gunx: 0.93,
    guny: 0.71,
    hubx: 0.54,
    huby: 0.05,
    src: 'heli-rah66-comanche.webp'
  }];
  const HELI_IMGS = HELI_SPRITES.map(s => {
    const im = spriteFile(s.src);
    return im;
  });
  /* V ST Pew Banana (xxRome approved 2026-12-18, unlock Lv20 = T2+):
     sniper/railgun sprites generated ultra-realistic pink+white+yellow,
     facing right, black keyed, 900px WebP; real lengths at XM8 scale
     (railgun ~1300mm prototype estimate). Index = skillTier-1:
     T2 Lee-Enfield, T3 Kar98k, T4 Barrett M82, T5 railgun prototype. */
  const SNIPER_SPRITES = [{
    mm: 1130,
    w: realW(1130),
    h: realW(1130) * 201 / 900,
    gx: 0.28,
    gy: 0.50,
    my: 0.29,
    ex: 0.34,
    ey: 0.42,
    src: 'sniper-lee-enfield.webp'
  }, {
    mm: 1110,
    w: realW(1110),
    h: realW(1110) * 179 / 900,
    gx: 0.27,
    gy: 0.52,
    my: 0.31,
    ex: 0.33,
    ey: 0.44,
    src: 'sniper-kar98k.webp'
  }, {
    mm: 1448,
    w: realW(1448),
    h: realW(1448) * 198 / 900,
    gx: 0.24,
    gy: 0.70,
    my: 0.43,
    ex: 0.32,
    ey: 0.58,
    src: 'sniper-barrett-m82.webp'
  }, {
    mm: 1300,
    w: realW(1300),
    h: realW(1300) * 321 / 900,
    gx: 0.33,
    gy: 0.66,
    my: 0.50,
    ex: 0.40,
    ey: 0.55,
    src: 'sniper-railgun.webp'
  }];
  const SNIPER_MUZZLE = SNIPER_SPRITES.map(s => ({
    len: (1 - s.gx) * s.w,
    dy: (s.my - s.gy) * s.h,
    ejectLen: (s.ex - s.gx) * s.w,
    ejectDy: (s.ey - s.gy) * s.h
  }));
  const SNIPER_IMGS = SNIPER_SPRITES.map(s => {
    const im = spriteFile(s.src);
    return im;
  });
  const sniperIdx = () => Math.max(0, Math.min(3, skillTier() - 1));
  const SNIPERS = ['Lee-Enfield', 'Kar98k', 'Barrett M82', 'Railgun prototype'];
  const sniperName = () => SNIPERS[sniperIdx()];
  /* Family = EXACT in-game body sprites (repo dist/assets/characters/
     bodies: p0 Ah Pen, p2 Kujipen, p3 Scoopen), embedded byte-identical,
     display-resize only. Banana = exact banana cropped from Ah Pen's
     head in p0 (colour segmentation, no head pixels). Speaker =
     generated realistic-anime huge speaker stack, cones facing right. */
  const FAMILY_SPRITES = {
    ahpen: {
      name: 'Ah Pen',
      w: 116,
      h: 116 * 413 / 640,
      src: 'family-ahpen-p0.webp'
    },
    kujipen: {
      name: 'Kujipen',
      w: 82,
      h: 82 * 430 / 519,
      src: 'family-kujipen-p2.webp'
    },
    scoopen: {
      name: 'Scoopen',
      w: 92,
      h: 92 * 640 / 562,
      src: 'family-scoopen-p3.webp'
    }
  };
  const FAMILY_IMGS = {};
  for (const k in FAMILY_SPRITES) {
    const im = spriteFile(FAMILY_SPRITES[k].src);
    FAMILY_IMGS[k] = im;
  }
  const BANANA_SPRITE = {
    w: 46,
    h: 46 * 384 / 621,
    src: 'banana-exact-head.webp'
  };
  /* v52.01 (xxRome, via Skills Edit chat): the v50.43 thrown-banana
     size ladder is REMOVED — the family volley's bananas (Ah Pen's
     and Kujipen's throws in V) are back to their original size at
     every tier (the volley banana's hit is its locked target, not a
     point test, so this was always visual only). */
  const BANANA_IMG = spriteFile(BANANA_SPRITE.src);
  const SPEAKER_SPRITE = {
    w: 118,
    h: 118 * 1124 / 700,
    src: 'speaker-huge.webp'
  };
  const SPEAKER_IMG = spriteFile(SPEAKER_SPRITE.src);
  /* V shots/family per tier (T2..T5): shots = sniper shots (T5 also
     1 railgun beam first); bananas = Ah Pen (+Kujipen from T3) throws;
     speaker = Scoopen huge-speaker blasts (T4 1, T5 2 bigger). */
  const V_STATS = [{
    shots: 1,
    beam: 0,
    bananas: 1,
    speaker: 0
  }, {
    shots: 2,
    beam: 0,
    bananas: 2,
    speaker: 0
  }, {
    shots: 3,
    beam: 0,
    bananas: 2,
    speaker: 1
  }, {
    shots: 2,
    beam: 1,
    bananas: 2,
    speaker: 2
  }];
  const vStats = tier => V_STATS[Math.max(0, Math.min(3, (tier == null ? skillTier() : tier) - 1))];
  /* A Buff1 Ah Pen Help (xxRome 2026-12-18: Ah Pen lasts longer,
     throwing bananas around; unlock Lv20 = T2+; moved from S to A in
     the 2026-12-22 A/S standardisation swap, stats unchanged): exact in-game Ah Pen
     (p0) hovers beside/behind Pen Ah for the whole buff, spring-follow,
     periodically throws exact head bananas at the first target in front
     (else nearest pack). Recast refreshes duration. Index = tier-1. */
  const A_STATS = [{
    dur: 20,
    interval: 1.62,
    per: 1,
    label: '1 banana / 1.62s'
  }, {
    dur: 25,
    interval: 1.38,
    per: 1,
    doubleEvery: 3,
    label: '1 banana / 1.38s, double every 3rd'
  }, {
    dur: 30,
    interval: 1.14,
    per: 2,
    label: '2 bananas / 1.14s'
  }, {
    dur: 40,
    interval: 0.89,
    per: 3,
    bigEvery: 5,
    label: '3-banana spread / 0.89s, big banana every 5th'
  }]; /* intervals tightened x1/1.233 in the Rebalanced 35pct pass (2026-12-23) to hit the Assist A factor; damage per banana is unchanged */
  const aStats = tier => A_STATS[Math.max(0, Math.min(3, (tier == null ? skillTier() : tier) - 1))];
  /* S Buff2 Hehe Boxes (xxRome chose 2026-12-18, originally Buff1;
     moved from A to S in the 2026-12-22 A/S standardisation swap,
     stats unchanged; unlock Lv30 = T2+): periodic supply crate parachutes down near Pen Ah,
     lands, opens (heal/MP + ammo sparkle) and lobs a grenade into the
     front pack. Crate sprites generated REALISTIC-ANIME sheet
     (pink+white+bit yellow, black bg) -> component-cropped, alpha keyed,
     embedded ~1.5x display WebP q78. Index = tier-1. */
  const SUPPLY_SPRITES = [{
    name: 'Wooden Crate',
    w: 72,
    h: 54.7,
    src: 'supply-wooden-crate.webp'
  }, {
    name: 'Metal Ammo Crate',
    w: 84,
    h: 65.3,
    src: 'supply-metal-ammo-crate.webp'
  }, {
    name: 'Armored Supply Pod',
    w: 98,
    h: 79.3,
    src: 'supply-armored-pod.webp'
  }, {
    name: 'Dropship Pod',
    w: 114,
    h: 96.0,
    src: 'supply-dropship-pod.webp'
  }];
  const SUPPLY_IMGS = SUPPLY_SPRITES.map(sp => {
    const im = spriteFile(sp.src);
    return im;
  });
  const S_STATS = [{
    dur: 25,
    interval: 8,
    radius: 60,
    heal: 180,
    mp: 90,
    label: 'crate / 8s \u00b7 grenade 60px AoE'
  }, {
    dur: 30,
    interval: 7,
    radius: 75,
    heal: 260,
    mp: 130,
    label: 'crate / 7s \u00b7 grenade 75px AoE'
  }, {
    dur: 35,
    interval: 6,
    radius: 90,
    heal: 380,
    mp: 190,
    label: 'pod / 6s \u00b7 grenade 90px AoE'
  }, {
    dur: 45,
    interval: 5,
    radius: 110,
    heal: 560,
    mp: 280,
    label: 'dropship pod / 5s \u00b7 grenade 110px AoE'
  }];
  const sStats = tier => S_STATS[Math.max(0, Math.min(3, (tier == null ? skillTier() : tier) - 1))];
  const supplyCrateName = tier => SUPPLY_SPRITES[Math.max(0, Math.min(3, (tier == null ? skillTier() : tier) - 1))].name;
  /* V keydown cycle (xxRome 2026-12-18): hold V to keep volleying;
     start-to-start delay by tier (bolt tiers slower, Barrett fastest,
     railgun charges each cycle). Tap = one volley. */
  /* B MT2 Hehe BoomBoom (design 2026-12-18, xxRome: "your call", unlock Lv20
     = T2+): Pen Ah radios in an airstrike, marker smoke flares on the
     front pack, aircraft flies across dropping/firing. Aircraft sprites
     generated REALISTIC-ANIME (vehicles rule), pink+white+bit yellow,
     side view facing right, black keyed, 900px WebP. Index = skillTier-1:
     T2 Sopwith Camel, T3 P-51 Mustang, T4 A-10 Thunderbolt II,
     T5 B-2 Spirit. Display widths 255/288/315/348px (~33% smaller, xxRome 2026-12-18). */
  const PLANE_SPRITES = [{
    w: 255,
    h: 255 * 438 / 900,
    propx: 0.98,
    propy: 0.46,
    gunx: 0.9,
    guny: 0.4,
    bombx: 0.58,
    bomby: 0.63,
    exx: 0.08,
    exy: 0.55,
    src: 'plane-sopwith-camel.webp'
  }, {
    w: 288,
    h: 288 * 287 / 900,
    propx: 0.95,
    propy: 0.5,
    gunx: 0.72,
    guny: 0.61,
    bombx: 0.47,
    bomby: 0.87,
    exx: 0.1,
    exy: 0.5,
    src: 'plane-p51-mustang.webp'
  }, {
    w: 315,
    h: 315 * 172 / 900,
    propx: 0,
    propy: 0,
    gunx: 0.99,
    guny: 0.82,
    bombx: 0.52,
    bomby: 0.97,
    exx: 0.19,
    exy: 0.43,
    src: 'plane-a10.webp'
  }, {
    w: 348,
    h: 348 * 151 / 900,
    propx: 0,
    propy: 0,
    gunx: 0.9,
    guny: 0.5,
    bombx: 0.6,
    bomby: 0.98,
    exx: 0.14,
    exy: 0.4,
    src: 'plane-b2-spirit.webp'
  }];
  const PLANE_IMGS = PLANE_SPRITES.map(s => {
    const im = spriteFile(s.src);
    return im;
  });
  const planeIdx = () => Math.max(0, Math.min(3, skillTier() - 1));
  const PLANES = ['Sopwith Camel', 'P-51 Mustang', 'A-10 Thunderbolt II', 'B-2 Spirit'];
  const planeName = () => PLANES[planeIdx()];
  /* D Ultimate Boom Everything (design 2026-12-18, unlock Lv60 = T3+):
     cinematic sunset-sea backdrop (existing scenery asset, downscaled
     1280px q78 for lag) fades in behind actors, fleet sails in the
     background layer (slightly translucent for depth), barrage hits the
     front pack, backdrop fades out. Ships/jet generated REALISTIC-ANIME
     (vehicles rule; xxRome: slightly lower definition to avoid lag —
     720px WebP q78 sprites, reused across tiers), pink+white+bit yellow,
     side view facing right, black keyed. Anchors: gunx/guny turret
     muzzle, msx/msy missile launcher, water = waterline fraction. */
  const SHIP_SPRITES = {
    frigate: {
      w: 460,
      h: 460 * 222 / 720,
      gunx: 0.81,
      guny: 0.59,
      msx: 0.505,
      msy: 0.575,
      water: 0.90,
      src: 'ship-frigate.webp'
    },
    carrier: {
      w: 620,
      h: 620 * 239 / 720,
      gunx: 0.70,
      guny: 0.61,
      msx: 0.70,
      msy: 0.61,
      water: 0.93,
      src: 'ship-carrier.webp'
    },
    destroyer: {
      w: 480,
      h: 480 * 256 / 720,
      gunx: 0.86,
      guny: 0.615,
      msx: 0.345,
      msy: 0.60,
      water: 0.94,
      src: 'ship-destroyer.webp'
    }
  };
  const SHIP_IMGS = {};
  for (const k in SHIP_SPRITES) {
    const im = spriteFile(SHIP_SPRITES[k].src);
    SHIP_IMGS[k] = im;
  }
  const JET_SPRITE = {
    w: 300,
    h: 300 * 166 / 720,
    gunx: 0.99,
    guny: 0.79,
    bombx: 0.42,
    bomby: 0.95,
    exx: 0.03,
    exy: 0.66,
    src: 'jet-fa18.webp'
  };
  const JET_IMG = spriteFile(JET_SPRITE.src);
  /* Horizon-band background PenPens: the other 8 PenPens (Pen Ah is the
     foreground player, so no duplicate) as EXACT in-game body sprites
     p0 Ah Pen, p2 Kujipen, p3 Scoopen, p4 Penman, p5 Pendy, p6 Pengu,
     p7 Pengy, p8 Pinkypen (heroes order in repo data.js), resized to
     ~1.5x display width, WebP q78. */
  const FLEET_BAND = {
    x0: 64,
    x1: 1216,
    y0: 108,
    y1: 612,
    water: 552,
    pier: 365
  }; /* dimensions + internal offsets only (1152x504; water +444, pier +257 from band top): the band's position is cast-anchored, see drawFleetScenery (ulti centring, xxRome 2026-12-26) */
  const FLEET_PENPENS = [{
    name: 'Ah Pen',
    w: 92,
    h: 59.4,
    src: 'fleet-ahpen.webp'
  }, {
    name: 'Kujipen',
    w: 85,
    h: 70.4,
    src: 'fleet-kujipen.webp'
  }, {
    name: 'Scoopen',
    w: 90,
    h: 102.5,
    src: 'fleet-scoopen.webp'
  }, {
    name: 'Penman',
    w: 95,
    h: 59.9,
    src: 'fleet-penman.webp'
  }, {
    name: 'Pendy',
    w: 88,
    h: 63.3,
    src: 'fleet-pendy.webp'
  }, {
    name: 'Pengu',
    w: 100,
    h: 80.0,
    src: 'fleet-pengu.webp'
  }, {
    name: 'Pengy',
    w: 100,
    h: 80.0,
    src: 'fleet-pengy.webp'
  }, {
    name: 'Pinkypen',
    w: 85,
    h: 89.9,
    src: 'fleet-pinkypen.webp'
  }];
  const FLEET_PENPEN_IMGS = FLEET_PENPENS.map(sp => {
    const im = spriteFile(sp.src);
    return im;
  });
  /* C Mobility Rocket Hop (unlock Lv10, tiers I-V, not a combo):
     thruster-pack sprites generated REALISTIC-ANIME (vehicles rule),
     pink+white+bit yellow, one consistent sheet -> component-cropped,
     black keyed to alpha, embedded ~1.5x display WebP q78.
     ox/oy = pack top-left offset from Pen Ah base (facing right, pack
     behind her; boots at her feet), nozzles = exhaust fractions. */
  const HOP_SPRITES = [{
    w: 86,
    h: 65.3,
    ox: -50,
    oy: 2,
    nozzles: [[0.08, 0.88]],
    src: 'hop-rocket-boots.webp'
  }, {
    w: 44,
    h: 92.5,
    ox: -64,
    oy: 4,
    nozzles: [[0.18, 0.96]],
    src: 'hop-jetpack.webp'
  }, {
    w: 54,
    h: 95.1,
    ox: -76,
    oy: 4,
    nozzles: [[0.2, 0.95], [0.38, 0.98]],
    src: 'hop-twin-thruster.webp'
  }, {
    w: 88,
    h: 101.2,
    ox: -104,
    oy: 4,
    nozzles: [[0.3, 0.97]],
    src: 'hop-vtol-pack.webp'
  }, {
    w: 140,
    h: 108.6,
    ox: -150,
    oy: 4,
    nozzles: [[0.7, 0.95], [0.79, 0.98]],
    src: 'hop-exo-wings.webp'
  }];
  const HOP_IMGS = HOP_SPRITES.map(sp => {
    const im = spriteFile(sp.src);
    return im;
  });
  const HOP_MODELS = ['Rocket Boots', 'Jetpack', 'Twin-Thruster Jetpack', 'VTOL Flight Pack', 'Exo Thruster Wings'];
  const hopModel = tier => HOP_MODELS[tier == null ? skillTier() : tier];
  /* dist/height px, flight s, cooldown s (from cast), flame px.
     T3+ air-steer during flight; T4+ refreshes one air jump;
     T5 hover-glide tail after the arc. */
  const C_STATS = [{
    dist: 260,
    height: 150,
    flight: 0.55,
    cd: 0.8,
    flame: 44,
    steer: 0,
    refresh: 0,
    glide: 0
  }, {
    dist: 340,
    height: 185,
    flight: 0.62,
    cd: 0.8,
    flame: 56,
    steer: 0,
    refresh: 0,
    glide: 0
  }, {
    dist: 430,
    height: 220,
    flight: 0.68,
    cd: 0.8,
    flame: 66,
    steer: 90,
    refresh: 0,
    glide: 0
  }, {
    dist: 520,
    height: 255,
    flight: 0.74,
    cd: 0.8,
    flame: 78,
    steer: 110,
    refresh: 1,
    glide: 0
  }, {
    dist: 620,
    height: 290,
    flight: 0.82,
    cd: 0.8,
    flame: 90,
    steer: 130,
    refresh: 1,
    glide: 0.45
  }];
  const cStats = tier => C_STATS[tier == null ? skillTier() : tier];
  const cBusy = tier => 0.14 + cStats(tier).flight + cStats(tier).glide + 0.10;
  function hopNozzles(h, px, py) {
    const sp = HOP_SPRITES[h.tier];
    return sp.nozzles.map(n => ({
      x: px + h.face * (sp.ox + n[0] * sp.w),
      y: py + sp.oy - (1 - n[1]) * sp.h
    }));
  }

  const D_STATS = [{
    shells: 6,
    shellR: 90,
    heliTier: 2,
    heliBullets: 8,
    heliPen: 2,
    jets: 0,
    bombs: 0,
    guided: 0,
    label: 'Frigate salvo 6 shells \u00b7 90px AoE + AH-64 strafe 8 \u00d7 pen 2'
  }, {
    shells: 0,
    shellR: 0,
    heliTier: -1,
    heliBullets: 0,
    heliPen: 0,
    jets: 2,
    bombs: 6,
    guided: 4,
    label: 'Carrier + 2 F/A-18 \u00b7 6 bombs \u00b7 100px AoE + 4 guided missiles'
  }, {
    shells: 10,
    shellR: 100,
    heliTier: 4,
    heliBullets: 12,
    heliPen: 4,
    jets: 3,
    bombs: 8,
    guided: 6,
    label: 'Flagship Fleet \u00b7 10 shells + 8 carpet bombs + 6 guided + Comanche'
  }];
  const dStats = tier => D_STATS[Math.max(0, Math.min(2, (tier == null ? skillTier() : tier) - 2))];
  const D_FX = {
    shell: {
      flash: 1.0,
      tracerW: 3.2,
      tracerLen: 1,
      glow: 1.05,
      particles: 22,
      spark: 1.45,
      casing: 0,
      smoke: 1.45,
      recoil: 0,
      impact: 1.45,
      trailSize: 6
    },
    guided: {
      flash: 0.7,
      tracerW: 4,
      tracerLen: 1,
      glow: 1.1,
      particles: 24,
      spark: 1.9,
      casing: 0,
      smoke: 1.5,
      recoil: 0,
      impact: 1.9,
      trailRate: 0.85,
      trailSize: 7.5,
      trailLife: 1.0
    }
  };
  const D_BUSY = [3.9, 4.3, 4.6]; /* v52.04 (ulti band): the lock matches the fleet show per tier again (= FLEET_DUR); the standard D spell cast is the top-tier 4.6 (v52.03's flat 1.5 superseded for D by the band ruling) */
  const dBusy = tier => D_BUSY[Math.max(0, Math.min(2, (tier == null ? skillTier() : tier) - 2))];
  const FLEET_DUR = [3.9, 4.3, 4.6]; /* the fleet session's own cinematic life (sail-in, salvos, barrage, sail-out) — NOT a cast lock. It was previously read off dBusy, which coupled the session life to the lock; v52.03 decouples them: the session keeps its full course while the player lock is the standard 1.50s. */
  const fleetDur = tier => FLEET_DUR[Math.max(0, Math.min(2, (tier == null ? skillTier() : tier) - 2))];
  function fleetAlpha(rt) {
    const f = S.fleet;
    if (!f) return 0;
    const u = rt - f.t0;
    return clamp(easeOutCubic(u / 0.6) * (1 - easeInCubic((u - (f.dur - 0.8)) / 0.8)), 0, 1);
  }
  function shipPos(sh, rt) {
    const f = S.fleet,
      u = rt - f.t0;
    const inn = easeOutCubic(U(u / 1.5));
    const x = lerp(sh.cx0, sh.cx, inn); /* no forward drift: ships settle exactly on their centred layout x (ulti centring) */
    return {
      x,
      y: sh.baseY + Math.sin(rt * 0.9 + sh.phase) * 2.5,
      alpha: fleetAlpha(rt) * sh.alpha
    };
  }

  /* B loadout per tier: bombs (AoE radius), rockets (unguided), gun
     bullets x pen, guided missiles (homing). */
  const B_STATS = [{
    bombs: 3,
    bombR: 80,
    rockets: 0,
    gun: 0,
    pen: 0,
    guided: 0,
    label: '3 bombs · 80px AoE'
  }, {
    bombs: 0,
    bombR: 0,
    rockets: 4,
    gun: 6,
    pen: 2,
    guided: 0,
    label: '4 rockets + MG strafe 6 bullets \u00d7 pen 2'
  }, {
    bombs: 0,
    bombR: 0,
    rockets: 4,
    gun: 12,
    pen: 3,
    guided: 0,
    label: 'GAU-8 strafe 12 bullets \u00d7 pen 3 + 4 rockets'
  }, {
    bombs: 8,
    bombR: 110,
    rockets: 0,
    gun: 0,
    pen: 0,
    guided: 2,
    label: 'carpet bomb 8 \u00b7 110px AoE + 2 guided missiles'
  }];
  const bStats = tier => B_STATS[Math.max(0, Math.min(3, (tier == null ? skillTier() : tier) - 1))];
  const B_FX = {
    bomb: {
      flash: 0.8,
      tracerW: 3,
      tracerLen: 1,
      glow: 1.0,
      particles: 20,
      spark: 1.35,
      casing: 0,
      smoke: 1.35,
      recoil: 0,
      impact: 1.35,
      trailSize: 5.5
    },
    carpet: {
      flash: 1.0,
      tracerW: 3.4,
      tracerLen: 1,
      glow: 1.15,
      particles: 26,
      spark: 1.6,
      casing: 0,
      smoke: 1.6,
      recoil: 0,
      impact: 1.6,
      trailSize: 6.5
    },
    mg: {
      flash: 0.55,
      tracerW: 2.6,
      tracerLen: 1.0,
      glow: 0.7,
      particles: 5,
      spark: 0.55,
      casing: 0.7,
      smoke: 0.55,
      recoil: 0,
      impact: 0.55
    },
    gau: {
      flash: 0.95,
      tracerW: 4.4,
      tracerLen: 1.65,
      glow: 1.25,
      particles: 12,
      spark: 1.15,
      casing: 1.5,
      smoke: 1.15,
      recoil: 0,
      impact: 1.15
    },
    guided: {
      flash: 0.7,
      tracerW: 4,
      tracerLen: 1,
      glow: 1.1,
      particles: 26,
      spark: 2.0,
      casing: 0,
      smoke: 1.5,
      recoil: 0,
      impact: 2.0,
      trailRate: 0.9,
      trailSize: 8,
      trailLife: 1.1
    }
  };
  const B_BUSY = [1, 1, 1, 1]; /* v52.03: cast lock converges to the standard MT2 cast 1.00s (was the 3.3-3.8 flyby recast lock); v52.04: the flyby session itself now plays at B_RATE x3.8 so the pass fits the slot; the 4s spell cooldown gates recast */
  const bBusy = tier => B_BUSY[Math.max(0, Math.min(3, (tier == null ? skillTier() : tier) - 1))];
  const V_CYCLE = [.8, .8, .8, .8]; /* v52.03: flat standard ST cast 0.80s (was the non-monotonic 1.20/1.15/0.95/1.10 ladder); also the held-V repeat cycle */
  const vCycle = tier => V_CYCLE[Math.max(0, Math.min(3, (tier == null ? skillTier() : tier) - 1))];
  const V_FX = [{
    flash: 1.05,
    tracerW: 3.4,
    tracerLen: 1.25,
    glow: 1.0,
    particles: 9,
    spark: 1.0,
    casing: 1.35,
    smoke: 0.9,
    recoil: 16,
    impact: 1.0
  }, {
    flash: 1.1,
    tracerW: 3.5,
    tracerLen: 1.3,
    glow: 1.05,
    particles: 10,
    spark: 1.05,
    casing: 1.4,
    smoke: 0.95,
    recoil: 17,
    impact: 1.05
  }, {
    flash: 1.7,
    tracerW: 4.6,
    tracerLen: 1.55,
    glow: 1.35,
    particles: 15,
    spark: 1.5,
    casing: 1.9,
    smoke: 1.5,
    recoil: 27,
    impact: 1.6
  }, {
    flash: 1.2,
    tracerW: 4.0,
    tracerLen: 1.4,
    glow: 1.2,
    particles: 12,
    spark: 1.25,
    casing: 0,
    smoke: 0.5,
    recoil: 19,
    impact: 1.25
  }];
  const vFx = tier => V_FX[Math.max(0, Math.min(3, (tier == null ? skillTier() : tier) - 1))];
  const vSizeLabel = () => {
    const sp = SNIPER_SPRITES[sniperIdx()];
    return ' (' + sp.mm + 'mm · ' + sp.w + 'px)';
  };
  const SHOTGUNS = ['Winchester 1897', 'Ithaca 37', 'Remington 870', 'Benelli M4', 'AA-12'];
  const HELIS = ['UH-1 Huey', 'AH-1 Cobra', 'AH-64 Apache', 'AH-1Z Viper', 'RAH-66 Comanche'];
  const SHOTGUN_ACTION = ['pump', 'pump', 'pump', 'semi', 'auto'];
  /* X pellets/bullets x penetration per skill tier (xxRome approved). */
  const xStats = (stage, tier) => { const a=penAhDirectStats(0,stage,S.level,tier ?? skillTier()); return {b:a.projectileCount,pen:a.penetration}; };
  const shotgunName = () => SHOTGUNS[skillTier()];
  const heliName = () => HELIS[skillTier()];
  const HELI_LOADOUT = [{
    gun: 'LMG',
    label: 'LMG only',
    width: 3.2,
    power: 0.65,
    speed: 2100,
    flash: 0.62,
    span: 1.45,
    tracerLen: 1.25,
    glow: 0.75,
    particles: 6,
    spark: 0.60,
    smoke: 0.65,
    casing: 0.85,
    color: '#ffb36b',
    rockets: 0,
    hellfire: 0,
    stinger: 0
  }, {
    gun: 'Minigun',
    label: 'Minigun + 2 rockets',
    width: 2.2,
    power: 0.42,
    speed: 2800,
    flash: 0.48,
    span: 1.18,
    tracerLen: 0.80,
    glow: 0.55,
    particles: 4,
    spark: 0.42,
    smoke: 0.45,
    casing: 0.60,
    color: '#ffc98a',
    rockets: 2,
    hellfire: 0,
    stinger: 0
  }, {
    gun: 'Chain-gun',
    label: 'Chain-gun + 4 Hydra',
    width: 3.6,
    power: 0.85,
    speed: 2600,
    flash: 0.8,
    span: 1.18,
    tracerLen: 1.35,
    glow: 1.0,
    particles: 9,
    spark: 0.85,
    smoke: 0.90,
    casing: 1.15,
    color: '#ffab5e',
    rockets: 4,
    hellfire: 0,
    stinger: 0
  }, {
    gun: '20mm autocannon',
    label: '20mm + 4 Hydra + Hellfire',
    width: 4.0,
    power: 0.95,
    speed: 2700,
    flash: 0.9,
    span: 1.18,
    tracerLen: 1.50,
    glow: 1.10,
    particles: 10,
    spark: 0.95,
    smoke: 1.0,
    casing: 1.30,
    color: '#ff9d4d',
    rockets: 4,
    hellfire: 1,
    stinger: 0
  }, {
    gun: 'Autocannon',
    label: 'Autocannon + 6 Hydra + 2 Hellfire + 2 Stinger',
    width: 4.2,
    power: 1.05,
    speed: 2900,
    flash: 0.95,
    span: 1.18,
    tracerLen: 1.60,
    glow: 1.20,
    particles: 11,
    spark: 1.05,
    smoke: 1.10,
    casing: 1.40,
    color: '#ff9440',
    rockets: 6,
    hellfire: 2,
    stinger: 2
  }];
  const heliLoadout = tier => HELI_LOADOUT[tier == null ? skillTier() : tier];
  /* X realistic effect scales (same standards as Z): size matches the
     projectile, no circles/lines/cartoon. fx shape matches zFx(). */
  const X_FX = {
    pellet: {
      flash: 1.45,
      tracerW: 1.15,
      tracerLen: 0.38,
      glow: 0.28,
      particles: 3,
      spark: 0.35,
      casing: 1.5,
      smoke: 0.55,
      recoil: 17,
      impact: 0.30
    },
    hydra: {
      flash: 0.50,
      tracerW: 3,
      tracerLen: 1,
      glow: 0.85,
      particles: 14,
      spark: 1.10,
      casing: 0,
      smoke: 1.15,
      recoil: 0,
      impact: 1.10,
      trailRate: 0.95,
      trailSize: 6.5,
      trailLife: 0.85
    },
    hellfire: {
      flash: 0.65,
      tracerW: 4,
      tracerLen: 1,
      glow: 1.05,
      particles: 24,
      spark: 1.90,
      casing: 0,
      smoke: 1.45,
      recoil: 0,
      impact: 1.90,
      trailRate: 0.85,
      trailSize: 8,
      trailLife: 1.05
    },
    stinger: {
      flash: 0.45,
      tracerW: 2.4,
      tracerLen: 1,
      glow: 0.70,
      particles: 10,
      spark: 0.80,
      casing: 0,
      smoke: 0.80,
      recoil: 0,
      impact: 0.80,
      trailRate: 0.70,
      trailSize: 4.5,
      trailLife: 0.70
    }
  };
  const heliFx = tier => {
    const l = heliLoadout(tier);
    return {
      flash: l.flash,
      tracerW: l.width,
      tracerLen: l.tracerLen,
      glow: l.glow,
      particles: l.particles,
      spark: l.spark,
      casing: l.casing,
      smoke: l.smoke,
      recoil: 0,
      impact: l.power
    };
  };
  const xWeaponSizes = tier => {
    const t = tier == null ? skillTier() : tier,
      sg = SHOTGUN_SPRITES[t],
      he = HELI_SPRITES[t];
    return {
      shotgun: {
        mm: sg.mm,
        w: sg.w,
        h: +sg.h.toFixed(2)
      },
      heli: {
        w: he.w,
        h: +he.h.toFixed(2)
      }
    };
  };
  const xSizeLabel = tier => {
    const z = xWeaponSizes(tier);
    return ' (' + z.shotgun.mm + 'mm · ' + z.shotgun.w + 'px)';
  };
  const LEVELS = [1, 10, 20, 30, 40, 60, 80, 100, 150];
  const SKILLS = [{
    key: 'Z',
    name: 'Pew PewPew',
    type: 'Basic Attack',
    unlock: 1
  }, {
    key: 'X',
    name: 'Pew Heli',
    type: 'MT1',
    unlock: 10
  }, {
    key: 'V',
    name: 'Pew Banana',
    type: 'ST · boss priority · HOLD',
    unlock: 20
  }, {
    key: 'B',
    name: 'Hehe BoomBoom',
    type: 'MT2',
    unlock: 20
  }, {
    key: 'A',
    name: 'Ah Pen Help',
    type: 'Buff 1 · 20-40s',
    unlock: 20
  }, {
    key: 'S',
    name: 'Hehe Boxes',
    type: 'Buff 2 · 25-45s',
    unlock: 30
  }, {
    key: 'D',
    name: 'Boom Everything',
    type: 'Ulti · CD 30s',
    unlock: 60
  }, {
    key: 'C',
    name: 'Rocket Hop',
    type: 'Mobility · CD 2.0-1.2s',
    unlock: 10
  }];
  /* Naming rule (xxRome 2026-12-18): each skill has ONE name, displayed with
     its current skill tier in Roman numerals (T1=I..T5=V), e.g.
     "Pew Heli III". Weapon/heli model names are equipment labels,
     shown separately. Locked skills show name + unlock level (no Roman). */
  const TIER_ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const tierRoman = lv => TIER_ROMAN[tierOf(lv)-1];
  const skillDisplayName = (k, lv) => {
    const sk = typeof k === 'string' ? SKILLS.find(x => x.key === k) : k;
    const level = lv == null ? S.level : lv;
    return level < sk.unlock ? sk.name : sk.name + ' ' + tierRoman(level);
  };
  const PISTOLS = ['Taurus M85', 'Glock 17', 'SIG Sauer 1911', 'Desert Eagle', 'Laugo Alien'];
  const SMGS = ['UZI', 'MP5', 'MP7', 'P90', 'Kriss Vector'];
  const RIFLES = [null, 'M2 Carbine', 'M16', 'SCAR-L', 'XM8'];
  const ROCKETS = [null, 'Panzerfaust', 'RPG-7', 'AT4', 'Javelin'];
  /* real-life lengths (mm) + display px at XM8 base scale, for labels */
  const zWeaponSize = (stage, tier) => {
    const t = tier == null ? skillTier() : tier;
    const sp = stage === 0 ? PISTOL_SPRITES[t] : stage === 1 ? SMG_SPRITES[t] : stage === 2 ? RIFLE_SPRITES[Math.max(0, Math.min(3, t - 1))] : ROCKET_SPRITES[Math.max(0, Math.min(3, t - 1))];
    return sp ? {
      mm: sp.mm,
      w: sp.w,
      h: +sp.h.toFixed(2)
    } : null;
  };
  const zSizeLabel = (stage, tier) => {
    const z = zWeaponSize(stage, tier);
    return z ? ' (' + z.mm + 'mm · ' + z.w + 'px)' : '';
  };
  const Z_TIMES = [.45, .45, .45, .5625]; /* v52.03: standard Z press clock 0.45s, final stage x1.25 (were .34/.46/.52/.55) */
  /* Z bullets x penetration per skill tier (xxRome 2026-12-18: T1 handgun hits
     2 mobs, SMG 3, scale up). Rocket: 1 rocket, explosion radius px. */
  const zStats = (stage, tier) => { const a=penAhDirectStats(6,stage,S.level,tier ?? skillTier()); return stage===3?{r:Math.round(a.blastRadius*114/120)}:{b:a.projectileCount,pen:a.penetration}; };
  const Z_FIRE = [[.09], [.08, .125, .17, .215, .26], [.09, .16, .23], [.15]];
  const Z_LABEL = ['PISTOL', 'SMG', 'RIFLE', 'ROCKET'];
  /* Z effect scale by weapon size (xxRome: realistic, smaller arms = smaller
     flashes/hits, bigger weapons = larger effects), growing slightly per tier.
     flash/tracerW/tracerLen/glow/particles/spark/casing/smoke/recoil/impact. */
  const Z_FX = [{
    flash: .52,
    tracerW: 2.1,
    tracerLen: .72,
    glow: .55,
    particles: 4,
    spark: .5,
    casing: .72,
    smoke: .55,
    recoil: 6,
    impact: .42
  }, /* handgun */
  {
    flash: .68,
    tracerW: 2.4,
    tracerLen: .85,
    glow: .7,
    particles: 5,
    spark: .68,
    casing: .85,
    smoke: .7,
    recoil: 3.6,
    impact: .55
  }, /* SMG */
  {
    flash: 1.18,
    tracerW: 3.7,
    tracerLen: 1.18,
    glow: 1.15,
    particles: 11,
    spark: 1.18,
    casing: 1.3,
    smoke: 1.25,
    recoil: 11.5,
    impact: 1.05
  }, /* rifle */
  {
    flash: 2.3,
    tracerW: 6,
    tracerLen: 1.95,
    glow: 2.05,
    particles: 26,
    spark: 2.1,
    casing: 0,
    smoke: 2.6,
    recoil: 24,
    impact: 2.2
  }]; /* rocket */
  function zFx(stage, tier) {
    const t = tier == null ? skillTier() : tier,
      base = Z_FX[stage],
      m = 1 + t * 0.06,
      out = {
        stage,
        tier: t
      };
    for (const k in base) out[k] = k === 'particles' ? Math.round(base[k] * m) : +(base[k] * m).toFixed(3);
    if (stage === 0 && t === 0) out.smoke = +(out.smoke * 1.2).toFixed(3); /* M85 revolver: more smoke, no casing */
    if (stage === 3) {
      /* Panzerfaust smallest -> Javelin biggest */
      const rm = [.66, .72, .88, 1.02, 1.22][t];
      for (const k in base) out[k] = k === 'particles' ? Math.round(base[k] * rm) : +(base[k] * rm).toFixed(3);
    }
    return out;
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v,
    U = v => clamp(v, 0, 1),
    lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = t => 1 - Math.pow(1 - U(t), 3),
    easeInCubic = t => {
      t = U(t);
      return t * t * t;
    };
  const easeInOut = t => {
    t = U(t);
    return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const easeOutQuad = t => 1 - (1 - U(t)) * (1 - U(t));
  const easeOutBack = (t, s) => {
    t = U(t);
    s = s == null ? 1.9 : s;
    return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  };
  const easeInOutSine = t => -(Math.cos(Math.PI * U(t)) - 1) / 2;
  const recoilSpring = (u, amp) => u < 0 ? 0 : amp * (1 - Math.exp(-70 * u)) * Math.exp(-10.5 * u) * Math.cos(27 * u);
  const flinchSpring = (u, amp) => u < 0 ? 0 : amp * Math.exp(-8.5 * u) * Math.sin(24 * u);
  const settleSpring = (u, amp) => u < 0 ? 0 : amp * Math.exp(-7 * u) * Math.sin(18 * u);
  function mulberry(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  let S = null;
  function freshState(level) {
    return {
      time: 0,
      level: level || 150,
      speed: 1,
      hits: 0,
      seed: 7,
      player: {
        x: 210,
        y: GROUND,
        px: 210,
        py: GROUND,
        vx: 0,
        vy: 0,
        face: 1,
        grounded: true,
        jumps: 2,
        landT: -9,
        hop: null,
        crouch: 0
      },
      dummies: [],
      nextId: 1,
      selected: null,
      busyUntil: 0,
      activeKey: '',
      comboStage: -1,
      chains: {
        Z: 0,
        X: 0
      },
      lastCast: {
        Z: -99,
        X: -99
      },
      comboUntil: {
        Z: -99,
        X: -99
      },
      zQueued: false,
      xQueued: false,
      jumpQueued: false,
      held: new Set(),
      events: [],
      casts: [],
      weapons: [],
      shots: [],
      projs: [],
      parts: [],
      shells: [],
      nums: [],
      rings: [],
      flashes: [],
      telegraphs: [],
      aircraft: [],
      family: [],
      assist: null,
      supply: null,
      crates: [],
      msg: '',
      vHold: null,
      bRadioUntil: 0,
      bAutoPack: null, // v57.00: MT2 auto-cast target set (dummies) while castB runs
      bAutoSrc: null, // v57.00: MT2 auto-cast snapshot pinned for weapon creation/payment
      fleet: null,
      dRadioUntil: 0,
      dCooldownUntil: 0,
      cCooldownUntil: 0
    };
  }
  const q = () => [0, 0, 1, 2, 2, 2, 3][tierOf(S.level) - 1];
  /* SKILL TIERS (separate from combo count): T1 Lv1-19, T2 Lv20-49, T3 Lv50-99,
     T4 Lv100-149, T5 Lv150+. Gun models upgrade by skill tier:
     Handgun M85/Glock 17/SIG 1911/Desert Eagle/Laugo Alien;
     SMG UZI/MP5/MP7/P90/Kriss Vector; Rifle (Z stage 3, Lv10+) M2 Carbine/M16/SCAR-L/XM8 at T2-T5;
     Rocket (Z stage 4, Lv20+) Panzerfaust/RPG-7/AT4/Javelin at T2-T5.
     Combo count zMax() is independent. */
  // v37.0: the shared 7-rung ladder mapped onto Pen Ah's 5 model/stat
  // rungs (repeats at tiers II and V), so every ladder array below keeps
  // its existing indexing; model/stat upgrades land at 20/50/100/150.
  const skillTier = (lv = S.level) => penAhModelTier(lv);
  const pistolName = () => PISTOLS[skillTier()];
  const smgName = () => SMGS[skillTier()];
  const rifleName = () => RIFLES[Math.max(1, skillTier())];
  const rocketName = () => zMax() >= 4 ? ROCKETS[Math.max(1, skillTier())] : null;
  const zMax = () => comboStepsForTier(4, tierOf(S.level), 1, 2);
  const COMBO_WINDOW = COMBO_RESET_SECONDS; /* s of inactivity after a combo cast finishes before chain resets to stage 1 */
  const X_STAGE1_LOCKOUT = PENAH_MODULES['0'].CHAIN.stage1Lockout; /* s from X stage 1 (shotgun) cast start until stage 2 (heli) can trigger (xxRome 2026-12-18: ~400ms delay; v50.31: x1.25 -> 0.50s); X pressed during it is buffered. COMBO_WINDOW (1200ms inactivity) still runs after the cast finishes. v52.02: the value lives in the numbers file (X module CHAIN). */
  /* v50.28 (xxRome, via skill-names chat): X stage 2 is a lot faster and
     FIRE-AND-FORGET — the cast lock is a short 0.30s call-in (was 2.2s);
     the heli then finishes its strafe independently (scheduled events and
     projectiles carry their own cast source, like Skyfall's flyby), so
     Pen Ah can cast other skills while it is still firing. Compressed
     stage-2 timeline: laser 0.85 -> 0.30s, first fire 0.68 -> 0.30s,
     tick span 1.18-1.45 -> 0.60s, heli duration 2.7 -> 1.4s.
     v50.31 (xxRome, via skill-names chat): MT1 balance pass — ALL X
     lock/delay timings x1.25 (damage unchanged): stage-1 lockout
     0.40 -> 0.50s, stage-2 call-in lock 0.30 -> 0.375s, laser delay
     0.30 -> 0.375s, first-fire delay 0.30 -> 0.375s, firing span
     0.60 -> 0.75s. Heli duration (1.4s) and the ordnance launch times
     were NOT in the pack's enumerated list and are unchanged; every
     launch and tick still lands inside the 1.4s pass. */
  // v52.02: the stage-2 timeline values live in the numbers file
  // (X module CHAIN) — same values, read from there only.
  const X_STAGE2_LOCKOUT = PENAH_MODULES['0'].CHAIN.stage2Lockout,
    X_STAGE2_LASER = PENAH_MODULES['0'].CHAIN.stage2Laser,
    X_STAGE2_FIRST_FIRE = PENAH_MODULES['0'].CHAIN.stage2FirstFire,
    X_STAGE2_SPAN = PENAH_MODULES['0'].CHAIN.stage2Span,
    X_STAGE2_HELI_DUR = PENAH_MODULES['0'].CHAIN.stage2HeliDuration;
  /* Double jump, exact game values (dist/js/core/game.js): grounded jumps=2,
     1st vy=-900, air vy=-825 (91.7%), gravity 1730, ring r=42 '#fffada'.
     v42.33: jump strengthened (-824/-755 -> -900/-825) with the
     platform-layout pilot; apexes ~234px / ~197px, combined ~431px. */
  const JUMP_VY = -900,
    AIR_JUMP_VY = -825,
    PLAYER_GRAVITY = 1730;
  function schedule(delay, fn) {
    S.events.push({
      t: S.time + delay,
      fn,
      source: current
    });
    S.events.sort((a, b) => a.t - b.t);
  }
  function targetsAhead(range) {
    const p = S.player;
    return contacts().filter(d => (d.x - p.x) * p.face >= -g.hero.width/(2*scale)-1e-8 && Math.abs(d.x - p.x) < (range || 1000)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
  }
  function pickTarget(list, i) {
    return list.length ? list[i % list.length] : null;
  }
  /* xxRome targeting: always the FIRST target right in front (nearest mob in
     facing direction); penetration continues through mobs behind it. */
  // Keep cosmetic overkill lines for enemies already hit by this cast.
  function contacts() {
    if (!current || current.slot === 3 || current.slot === 4) return S.dummies;
    const gone = current.group.filter(d => current.cast.landed.has(d.mob) && d.mob.hp <= 0 && !S.dummies.includes(d));
    return gone?.length ? S.dummies.concat(gone) : S.dummies;
  }
  function targetsInFront(range) {
    const p = S.player;
    return contacts().filter(d => (d.x - p.x) * p.face >= -g.hero.width/(2*scale)-1e-8 && Math.abs(d.x - p.x) < (range || 980)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
  }
  /* Ulti centring (xxRome 2026-12-26): D's pack is a centred AoE — both
     directions symmetric around Pen Ah, and vertically her centre line
     divides the fleet band's total height (504) 30/70: a target counts
     from 0.70x504 above her centre to 0.30x504 below it. */
  function targetsAround(range) {
    const p = S.player,
      centreY = p.y - (g.hero.height || g.hero.width) / scale / 2;
    return contacts().filter(d => Math.abs(d.x - p.x) < (range || 980) && (GROUND + hitY(g, d.mob) / scale - d.h / 2) - centreY >= -504 * .7 && (GROUND + hitY(g, d.mob) / scale - d.h / 2) - centreY <= 504 * .3).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
  }
  const firstTarget = range => targetsInFront(range)[0] || null;
  // Ground-relative trapezoids; dimensions are in preview coordinates.
  function directTargets(profile, face) {
    const p = S.player;
    const rear = g.hero.width / (2 * scale);
    const height = (g.hero.height || g.hero.width) / scale;
    const centerY = p.y - height / 2;
    const eligible = (range, halfHeightAt) => contacts().filter(d => {
      const dx = (d.x - p.x) * face;
      if (dx < -rear - 1e-8 || dx > range) return false;
      const t = Math.max(0, dx) / range;
      return Math.abs(GROUND + hitY(g, d.mob) / scale - d.h / 2 - centerY) <= halfHeightAt(t) + 1e-8;
    }).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
    // v58.03 (xxRome, via Bug Fixes 1): profile 5 (V) ONLY is tier-aware —
    // its row is now a per-tier [range, near, far] table carrying Ah
    // Nine's V full widths at Pen Ah's unchanged 1050 length; the half
    // height interpolates the FULL widths around the same centre line.
    // Profiles 0-4 keep the original height-factor formula, byte-identical.
    if (profile === 5) {
      const [range, near, far] = DIRECT_AIM_PROFILES[5][tierOf(S.level) - 1];
      return eligible(range, t => (near + (far - near) * t) / 2);
    }
    const [range, farHeight] = DIRECT_AIM_PROFILES[profile];
    return eligible(range, t => height * (1 + (farHeight - 1) * t) / 2);
  }
  function dummyPoint(d) {
    return d ? {
      x: d.x,
      y: d.y - d.h / 2
    } : {
      x: S.player.x + S.player.face * 620,
      y: GROUND - 46
    };
  }
  const CAP = {
    parts: 420,
    shells: 60,
    nums: 40,
    rings: 60,
    flashes: 40,
    projs: 90
  };
  function spawnPart(p) {
    if (S.parts.length >= CAP.parts) S.parts.splice(0, S.parts.length - CAP.parts + 1);
    p.px = p.x;
    p.py = p.y;
    p.age = 0;
    S.parts.push(p);
  }
  function burst(x, y, n, opt) {
    const o = opt || {},
      rnd = mulberry(S.seed += 131),
      cols = o.colors || ['#ffd34c', '#fff3d6', '#f3a9c7'];
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2,
        sp = (o.speed || 160) * (0.35 + rnd() * 0.9);
      spawnPart({
        x,
        y,
        vx: Math.cos(a) * sp + (o.vx || 0),
        vy: Math.sin(a) * sp - (o.up || 40),
        g: o.g != null ? o.g : 620,
        drag: o.drag != null ? o.drag : 1.6,
        life: (o.life || 0.55) * (0.6 + rnd() * 0.8),
        size: (o.size || 3) * (0.6 + rnd()),
        color: cols[i % cols.length],
        shape: o.shape || 'spark',
        rot: rnd() * 6.28,
        vr: (rnd() - 0.5) * 18,
        grow: o.grow || 0
      });
    }
  }
  function smoke(x, y, n, opt) {
    const o = opt || {},
      rnd = mulberry(S.seed += 57);
    for (let i = 0; i < n; i++) spawnPart({
      x: x + (rnd() - 0.5) * 10,
      y: y + (rnd() - 0.5) * 8,
      vx: (rnd() - 0.5) * 46 + (o.vx || 0),
      vy: -26 - rnd() * 44 + (o.vy || 0),
      g: -36,
      drag: 1.1,
      life: (o.life || 0.9) * (0.7 + rnd() * 0.7),
      size: (o.size || 9) * (0.7 + rnd() * 0.8),
      color: o.color || 'rgba(196,188,196,',
      shape: 'smoke',
      rot: rnd() * 6.28,
      vr: (rnd() - 0.5) * 2,
      grow: o.grow || 26
    });
  }
  function ring(x, y, r0, r1, life, color, width, soft) {
    if (S.rings.length >= CAP.rings) S.rings.shift();
    S.rings.push({
      x,
      y,
      r0,
      r1,
      t0: S.time,
      life,
      color,
      width: width || 3,
      soft: !!soft
    });
  }
  /* Realistic muzzle flash: brief forward flame jet along the barrel only —
     no cartoon star/petals, nothing pointing down. kind: muzzle|backblast|
     impact|fireball|beam. Direction stored for tests: dirX/dirY = forward. */
  function flash(x, y, angle, scale, color, kind) {
    if (scale != null && scale <= 0) return;
    if (S.flashes.length >= CAP.flashes) S.flashes.shift();
    const k = kind || 'muzzle',
      sc = scale || 1;
    const life = k === 'muzzle' ? clamp(0.038 + 0.014 * sc, 0.04, 0.07) : k === 'backblast' ? 0.10 : k === 'fireball' ? 0.17 : k === 'beam' ? 0.09 : 0.055;
    S.flashes.push({
      x,
      y,
      angle,
      t0: S.time,
      scale: sc,
      color: color || '#ffd34c',
      kind: k,
      life,
      dirX: Math.cos(angle),
      dirY: Math.sin(angle),
      seed: (S.seed += 13) % 997
    });
  }
  function shellCasing(x, y, face, big, kind, drop) {
    /* big: true=large, number=size scale; kind:'shotgun' red hull; drop: heli brass falls */
    if (S.shells.length >= CAP.shells) S.shells.shift();
    const rnd = mulberry(S.seed += 31);
    S.shells.push({
      x,
      y,
      px: x,
      py: y,
      vx: drop ? -face * (15 + rnd() * 35) : -face * (60 + rnd() * 90),
      vy: drop ? -(10 + rnd() * 40) : -(150 + rnd() * 130),
      rot: rnd() * 6.28,
      vr: (rnd() - 0.5) * 30,
      age: 0,
      life: drop ? 1.6 : 1.15,
      kind: kind || 'brass',
      size: typeof big === 'number' ? 5 * big : big ? 7 : 5
    });
  }
  function impactFX(x, y, power, color, fx) {
    /* Realistic bullet impact, sized to the bullet: brief flash point +
       tiny spark dots + small dust puff. No rings/circles, no streak lines,
       no candy colours. s = bullet scale (Z_FX impact for Z weapons;
       power for other skills: pellet/heli ~0.43, precision 1.15, rail 2.2). */
    const p = power || 1,
      f = fx || null,
      s = f ? f.impact : p;
    const sparks = f ? Math.max(3, Math.round(f.particles * 0.75)) : Math.max(2, Math.round(2 + 5 * s));
    const sparkSize = 1.4 + 2.4 * s;
    flash(x, y, 0, 0.30 * s, '#fff3d6', 'impact');
    burst(x, y, sparks, {
      speed: 90 + 160 * s,
      life: 0.25 + 0.18 * s,
      size: sparkSize,
      shape: 'dot',
      colors: ['#fff6dc', '#ffd34c', '#ffb04c']
    });
    const debris = Math.round(2 * s);
    if (debris > 0) burst(x, y, debris, {
      speed: 70 + 90 * s,
      life: 0.55,
      size: 1.5 + 1.5 * s,
      shape: 'debris',
      g: 780,
      colors: ['#8a7f8c', '#5d5266']
    });
    smoke(x, y, s < 0.6 ? 1 : s < 1.4 ? 2 : 4, {
      size: 4 + 7 * s,
      life: 0.5,
      grow: 14
    });
    S.lastImpact = {
      x,
      y,
      scale: s,
      flashScale: +(0.30 * s).toFixed(3),
      sparks,
      sparkSize: +sparkSize.toFixed(2),
      ring: false,
      t: S.time
    };
  }
  function explosionFX(x, y, power, radius, fx) {
    const p = power || 1,
      R = radius || 120 * p,
      f = fx || null,
      fs = f ? f.spark / 2.1 : 1;
    /* soft dust shockwave expands to exactly the blast radius (no hard circle) */
    ring(x, y, 10, R, 0.5, 'rgba(214,196,178,', 5, true);
    flash(x, y, 0, Math.max(1.5 * p, R / 72), '#ffb04c', 'fireball'); /* fireball */
    burst(x, y, Math.round((f ? f.particles : 16 * p) + R / 9), {
      speed: (300 * p + R) * (0.7 + 0.3 * fs),
      life: 0.65,
      size: 2.6 + 2 * fs,
      up: 90,
      colors: ['#ffd34c', '#ffb04c', '#ff7a59', '#fff3d6']
    });
    burst(x, y, Math.round((f ? f.particles * 0.55 : 9 * p) + R / 14), {
      speed: 210 * p * fs,
      life: 1.0,
      size: 3.5 + 3 * fs,
      shape: 'debris',
      g: 820,
      up: 120,
      colors: ['#6b5a52', '#8a7f8c', '#3c3430']
    });
    smoke(x, y - 8, Math.round((f ? f.smoke * 5 : 9) + R / 22), {
      size: 11 * p + 6 * fs,
      life: 1.4 + 0.5 * fs,
      grow: 26 + 14 * fs
    }); /* lingering smoke */
  }
  function registerBlastRadius(x, y, radius, power, target, fx, src) {
    let n = 0;
    for (const d of contacts()) {
      const c = dummyPoint(d);
      if (Math.hypot(c.x - x, c.y - y) <= radius) {
        markHit(d, 1.4, true, src);
        d.flinchDir = x < d.x ? 1 : -1;
        n++;
      }
    }
    S.lastBlast = {
      x,
      y,
      radius,
      t: S.time,
      targetId: target ? target.id : null,
      hits: n
    };
    explosionFX(x, y, power, radius, fx);
    return n;
  }
  function markHit(d, power, big, src) {
    const cur = src || current;
    if (!d?.mob || !cur || !g.enemies.includes(d.mob) && !cur.cast.landed.has(d.mob)) return;
    // v56.41 (ulti standardisation): a D cast holds payment until its
    // single payment moment (castD's sweep) — weapon arrivals before it
    // are visual only. D casts carry holdPay; v57.00: B auto-casts carry
    // it too (their set is paid at the first-bomb moment, in autoB).
    if (cur.holdPay) return;
    // v50.37 (xxRome Rules 1-3): for the damaging slots, the FIRST hit
    // registration on a mob pays the cast's full displayed lines in one
    // hit event; later registrations from the same cast are ignored.
    // This converts the over-time identities (X stage-2 heli ticks, V
    // barrage stream, B banana rain, D missile rain, Z burst) to
    // first-contact delivery — totals per mob are unchanged wherever
    // the old delivery already reached the mob with every line, and
    // mobs the old delivery short-changed now receive the full count.
    if (cur.lines > 1) {
      const paid = cur.paid ??= new Set();
      if (paid.has(d.mob)) return;
      paid.add(d.mob);
      for (let q = 0; q < cur.lines; q++) {
        S.hits++;
        g.strike(d.mob, cur.amount, 0, cur.mult, false, cur.stats, cur.cast);
      }
      return;
    }
    S.hits++;
    g.strike(d.mob, cur.amount, 0, cur.mult, false, cur.stats, cur.cast);
  }
  function registerHit(dummy, x, y, power, big, fx, src) {
    if (dummy && (S.dummies.includes(dummy) || (src || current)?.cast.landed.has(dummy.mob))) markHit(dummy, power, big, src);
    const point = dummy ? dummyPoint(dummy) : {
      x,
      y
    };
    impactFX(point.x, point.y, power, null, fx);
  }
  function registerBlast(dummy, x, y, power, src) {
    let any = false;
    for (const d of contacts()) {
      if (d === dummy || Math.hypot(d.x - x, d.y - 44 - y) < 95) {
        markHit(d, 1.4, true, src);
        d.flinchDir = x < d.x ? 1 : -1;
        any = true;
      }
    }
    explosionFX(x, y, power);
    return any;
  }
  /* ---------- projectiles ---------- */
  /* kinds: bullet (analytic, tapered tracer), rocket/missile (homing, limited
     turn rate), banana (analytic eased arc, spinning), bomb (ballistic,
     inherits launcher velocity), shell (ballistic artillery), beam handled
     as telegraph+flash. All carry a fading ribbon trail. */
  function addProj(p) {
    if (S.projs.length >= CAP.projs) S.projs.shift();
    p.source = current;
    p.t0 = S.time;
    p.x = p.x0;
    p.y = p.y0;
    p.px = p.x;
    p.py = p.y;
    p.trail = [];
    p.dead = false;
    if (p.kind === 'bullet' || p.kind === 'banana') {
      const dist = Math.hypot(p.x1 - p.x0, p.y1 - p.y0);
      p.dur = p.dur || clamp(dist / (p.speed || 2600), 0.07, 0.6);
    }
    S.projs.push(p);
    return p;
  }
  function projPosAt(p, rt) {
    const u = U((rt - p.t0) / p.dur);
    const e = p.kind === 'banana' ? easeInOutSine(u) : u; /* bananas ease in/out of arc */
    const x = lerp(p.x0, p.x1, e),
      y = lerp(p.y0, p.y1, e) - (p.arc || 0) * 4 * e * (1 - e);
    const e2 = Math.min(1, e + 0.01);
    const x2 = lerp(p.x0, p.x1, e2),
      y2 = lerp(p.y0, p.y1, e2) - (p.arc || 0) * 4 * e2 * (1 - e2);
    return {
      x,
      y,
      ang: Math.atan2(y2 - y, x2 - x),
      u
    };
  }
  function fireBullet(x0, y0, target, opt) {
    const o = opt || {},
      tp = dummyPoint(target);
    const spread = o.spread || 0;
    const y1 = target ? tp.y + (o.yOff || 0) : y0,
      x1 = target ? tp.x + (o.xOff || 0) : x0 + (o.face || S.player.face) * 980;
    const ang = Math.atan2(y1 - y0, x1 - x0);
    flash(x0, y0, ang, o.flash != null ? o.flash : 1, o.flashColor, 'muzzle');
    const fx = o.fx || null;
    if (!o.noSmoke) smoke(x0 + Math.cos(ang) * 14, y0 + Math.sin(ang) * 14 - 2, fx ? Math.max(1, Math.round(fx.smoke * 2)) : 1, {
      size: fx ? 5 + 5 * fx.smoke : 6,
      life: 0.55 + 0.35 * (fx ? fx.smoke : 1),
      vy: -34
    });
    S.shots.push({
      t: S.time,
      amp: o.recoil ?? 7
    });
    if (o.shell !== false) shellCasing(o.shellX != null ? o.shellX : x0 - 10 * S.player.face, o.shellY != null ? o.shellY : y0 - 4, S.player.face, o.bigShell, o.shellKind, o.shellDrop);
    const p = addProj({
      kind: 'bullet',
      x0,
      y0,
      x1,
      y1,
      arc: o.arc || 0,
      speed: o.speed || 2700,
      color: o.color || '#ffe9a8',
      width: o.width || 3,
      target,
      power: o.power || 0.7,
      big: o.big,
      fx,
      sub: o.sub || null
    });
    if (o.penTargets && o.penTargets.length) {
      /* penetration: hit each mob along the line as the tracer reaches it */
      const total = Math.hypot(x1 - x0, y1 - y0) || 1;
      for (const d of o.penTargets) {
        const c = dummyPoint(d),
          frac = clamp(Math.hypot(c.x - x0, c.y - y0) / total, 0.05, 1);
        schedule(p.dur * frac, () => {
          if (contacts().includes(d)) registerHit(d, c.x, c.y + (o.yOff || 0) * 0.4, o.power || 0.7, o.big, fx, p.source);
        });
      }
      schedule(p.dur, () => {
        p.dead = true;
      });
    } else schedule(p.dur, () => {
      if (!p.dead) {
        p.dead = true;
        registerHit(target, x1, y1, o.power || 0.7, o.big, fx, p.source);
      }
    });
    return p;
  }
  function fireRocket(x0, y0, target, opt) {
    const o = opt || {},
      tp = dummyPoint(target);
    const ang = o.angle != null ? o.angle : Math.atan2(tp.y - y0, tp.x - x0),
      fx = o.fx || null;
    flash(x0, y0, ang, o.flashScale != null ? o.flashScale : fx ? 0.42 : 0.65, '#ffb04c', 'muzzle'); /* soft launch: small front flash */
    smoke(x0, y0, fx ? Math.round(fx.smoke * 4) : 5, {
      size: fx ? 8 + 6 * fx.smoke : 11,
      life: 1.0
    });
    S.shots.push({
      t: S.time,
      amp: o.recoil ?? 16
    });
    const sp = o.speed || 620;
    const p = addProj({
      kind: 'rocket',
      x0,
      y0,
      x1: o.tx != null ? o.tx : tp.x,
      y1: o.ty != null ? o.ty : tp.y,
      vx: Math.cos(ang) * sp,
      vy: Math.sin(ang) * sp,
      speed: sp,
      turn: o.turn || 3.4,
      target,
      power: o.power || 1.5,
      scale: o.scale || 1,
      color: o.color || '#f3a9c7',
      life: o.life || 2.6,
      age: 0,
      accel: o.accel || 520,
      fx,
      unguided: !!o.unguided,
      blastRadius: o.blastRadius || null,
      sub: o.sub || null,
      maxSpeed: o.maxSpeed || null
    });
    return p;
  }
  /* Javelin top-attack (real-life): soft launch a bit forward horizontally,
     motor ignites, climbs into a high arc, then dives speeding down onto the
     locked intended target and explodes on it. */
  function fireJavelin(x0, y0, target, radius, fx) {
    const face = S.player.face,
      tp = target ? dummyPoint(target) : {
        x: x0 + face * 880,
        y: GROUND - 46
      };
    flash(x0, y0, face > 0 ? 0 : Math.PI, 0.34, '#ffb04c', 'muzzle'); /* Javelin soft launch */
    smoke(x0, y0, fx ? Math.round(fx.smoke * 4) : 6, {
      size: fx ? 8 + 6 * fx.smoke : 11,
      life: 1.1
    });
    S.shots.push({
      t: S.time,
      amp: fx ? fx.recoil : 20
    });
    const soft = {
      x: x0 + face * 80,
      y: y0 + 4
    };
    /* High arc up and down: apex roughly midway horizontally, apex height
       ~80% of the horizontal distance to target (capped by canvas top). */
    const dist = Math.abs(tp.x - x0);
    const apexH = Math.max(330, 0.80 * dist);
    const apex = {
      x: (x0 + tp.x) / 2,
      y: Math.max(54 + altitude(), Math.min(y0, tp.y) - apexH)
    };
    /* Quadratic-Bezier control so the curve actually passes through apex. */
    const ctrl = {
      x: 2 * apex.x - (soft.x + tp.x) / 2,
      y: 2 * apex.y - (soft.y + tp.y) / 2
    };
    const p = addProj({
      kind: 'javelin',
      x0,
      y0,
      x1: tp.x,
      y1: tp.y,
      soft,
      apex,
      ctrl,
      apexH,
      target,
      blastRadius: radius,
      power: 2.4,
      scale: 1.2,
      age: 0,
      dur: 1.45,
      phase: 'soft',
      fx: fx || null,
      color: '#f3a9c7',
      life: 2.2
    });
    return p;
  }
  function javelinPos(p) {
    const u = U(p.age / p.dur);
    if (u < 0.16) {
      p.phase = 'soft';
      const e = easeOutQuad(u / 0.16); /* brief slow horizontal soft launch */
      return {
        x: lerp(p.x0, p.soft.x, e),
        y: lerp(p.y0, p.soft.y, e)
      };
    }
    /* One smooth parabola-like arc soft -> apex -> target. Exponential
       parameter easing: motor climb, then ever-steeper accelerating dive. */
    const v = (u - 0.16) / 0.84,
      k = 1.25,
      e = (Math.exp(k * v) - 1) / (Math.exp(k) - 1);
    p.phase = e < 0.5 ? 'climb' : 'dive';
    const a = (1 - e) * (1 - e),
      b = 2 * e * (1 - e),
      c = e * e;
    return {
      x: a * p.soft.x + b * p.ctrl.x + c * p.x1,
      y: a * p.soft.y + b * p.ctrl.y + c * p.y1
    };
  }
  function dropBomb(x0, y0, vx0, vy0, target, opt) {
    const o = opt || {},
      tp = o.tx != null ? {
        x: o.tx,
        y: o.ty
      } : dummyPoint(target);
    let vx = vx0,
      vy = vy0;
    if (o.solve !== false) {
      const T = o.flight || clamp(Math.abs(tp.x - x0) / 420, 0.55, 1.25);
      const svx = (tp.x - x0) / T,
        svy = (tp.y - y0 - 0.5 * 980 * T * T) / T;
      const inherit = o.sub === 'grenade' ? 0 : o.inherit != null ? o.inherit : 0.45;
      vx = lerp(svx, vx0, inherit);
      vy = lerp(svy, vy0, inherit);
    }
    return addProj({
      kind: o.kind || 'bomb',
      x0,
      y0,
      x1: tp.x,
      y1: tp.y,
      vx,
      vy,
      g: 980,
      target,
      power: o.power || 1.3,
      scale: o.scale || 1,
      age: 0,
      life: 3.2,
      rot: 0,
      blastRadius: o.blastRadius || null,
      fx: o.fx || null,
      sub: o.sub || null
    });
  }
  /* ---------- weapon presence (draw-in / holster-out, never pop) ---------- */
  function showWeapon(kind, tier, dur, opt) {
    const o = opt || {};
    const w = {
      kind,
      tier: tier || 0,
      t0: S.time + (o.delay || 0),
      t1: S.time + (o.delay || 0) + dur,
      dy: o.dy || 0,
      angle: o.angle || 0,
      scale: o.scale || 1
    };
    S.weapons.push(w);
    return w;
  }
  function weaponEnvelope(w, rt) {
    const inn = easeOutCubic((rt - w.t0) / 0.11); /* 110 ms draw-in */
    const out = 1 - easeInCubic((rt - (w.t1 - 0.13)) / 0.13); /* 130 ms holster-out */
    return clamp(Math.min(inn, out), 0, 1);
  }
  function recoilNow(rt) {
    let r = 0;
    for (const s of S.shots) {
      const u = rt - s.t;
      if (u >= 0 && u < 0.7) r += recoilSpring(u, s.amp);
    }
    return r;
  }
  function muzzlePoint(kind, face, px, py, rt) {
    const len = {
      pistol: PISTOL_MUZZLE[skillTier()].len,
      smg: SMG_MUZZLE[skillTier()].len,
      ar: RIFLE_MUZZLE[rifleIdx()].len,
      launcher: ROCKET_MUZZLE[rocketIdx()].len,
      rocket: 126,
      shotgun: SHOTGUN_MUZZLE[skillTier()].len,
      sniper: SNIPER_MUZZLE[sniperIdx()].len,
      precision: [161, 169, 180][Math.min(q(), 2)],
      rail: 193
    }[kind] || 90;
    const rec = recoilNow(rt);
    const dy = kind === 'smg' ? SMG_MUZZLE[skillTier()].dy : kind === 'pistol' ? PISTOL_MUZZLE[skillTier()].dy : kind === 'ar' ? RIFLE_MUZZLE[rifleIdx()].dy : kind === 'launcher' ? ROCKET_MUZZLE[rocketIdx()].dy : kind === 'shotgun' ? SHOTGUN_MUZZLE[skillTier()].dy : kind === 'sniper' ? SNIPER_MUZZLE[sniperIdx()].dy : MUZZLE_DY[kind] || 0;
    return {
      x: px + face * (GRIP.x + len - rec),
      y: py + GRIP.y + dy,
      kick: rec
    };
  }
  /* ---------- cast dispatch ---------- */
  function cast(key) {
    key = String(key).toUpperCase();
    const sk = SKILLS.find(s => s.key === key);
    if (!sk) return false;
    if (S.level < sk.unlock) {
      setMsg(sk.name + ' unlocks at Lv ' + sk.unlock);
      return false;
    }
    if (key === 'D' && S.time < S.dCooldownUntil - 1e-9) {
      setMsg(skillDisplayName('D') + ' on cooldown · ' + Math.ceil(S.dCooldownUntil - S.time) + 's (Reset cooldowns to clear)');
      return false;
    }
    if (key === 'C' && S.time < S.cCooldownUntil - 1e-9) {
      setMsg(skillDisplayName('C') + ' on cooldown · ' + Math.max(0.1, S.cCooldownUntil - S.time).toFixed(1) + 's');
      return false;
    }
    if (S.time < S.busyUntil - 1e-9) {
      if (key === 'Z' && S.activeKey === 'Z') {
        S.zQueued = true;
        return true;
      }
      if (key === 'X' && S.activeKey === 'X' && S.comboStage === 0) {
        S.xQueued = true;
        return true;
      } /* buffer stage 2 during stage 1 lockout */
      return false;
    }
    if (key === 'X') S.xQueued = false;
    let stage = 0;
    if (key === 'Z' || key === 'X') {
      if (S.time > S.comboUntil[key] + 1e-9) S.chains[key] = 0; /* inactivity window expired: back to stage 1 */
      stage = S.chains[key];
      S.chains[key] = (stage + 1) % (key === 'Z' ? zMax() : 2);
      S.lastCast[key] = S.time;
    }
    S.comboStage = stage;
    S.activeKey = key;
    const busy = {
      Z: Z_TIMES[stage],
      X: stage === 0 ? X_STAGE1_LOCKOUT : X_STAGE2_LOCKOUT,
      V: vCycle(),
      B: bBusy(),
      A: 0.4,
      S: 0.4,
      D: dBusy(),
      C: cBusy()
    }[key];
    S.busyUntil = S.time + busy;
    if (key === 'Z' || key === 'X') S.comboUntil[key] = S.busyUntil + COMBO_WINDOW;
    if (key !== 'C') commit('XVBASDZ'.indexOf(key), stage);
    S.casts.push({
      key,
      stage,
      t0: S.time,
      face: S.player.face,
      x: S.player.x,
      y: S.player.y
    });
    if (S.casts.length > 8) S.casts.shift();
    ({
      Z: castZ,
      X: castX,
      V: castV,
      B: castB,
      A: castA,
      S: castS,
      D: castD,
      C: castC
    })[key](stage);
    return true;
  }
  function castZ(stage) {
    const face = S.player.face,
      kinds = ['pistol', 'smg', 'ar', 'launcher'],
      tier = skillTier();
    const st = zStats(stage, tier);
    showWeapon(kinds[stage], tier, Z_TIMES[stage] + 0.16);
    const label = (stage === 0 ? pistolName() : stage === 1 ? smgName() : stage === 2 ? rifleName() : rocketName()) + zSizeLabel(stage, tier);
    setMsg(skillDisplayName('Z') + ' · Combo ' + (stage + 1) + ' / ' + zMax() + ' · ' + label + (stage === 3 ? ' · blast ' + st.r + 'px' : ' · ' + st.b + ' bullets × pen ' + st.pen));
    if (stage === 3) {
      schedule(0.15, () => {
        const p = S.player,
          m = muzzlePoint('launcher', face, p.x, p.y, S.time);
        const target = directTargets(3, face)[0] || null;
        S.lastTargetId = target ? target.id : null;
        const fx = zFx(3, tier);
        if (tier === 4) {
          /* Javelin top-attack */
          fireJavelin(m.x, m.y, target, st.r, fx);
        } else {
          /* direct flight, explode on intended first target */
          const tp = target ? dummyPoint(target) : {
            x: m.x + face * 900,
            y: GROUND - 46
          };
          const pr = fireRocket(m.x, m.y, target, {
            angle: Math.atan2(tp.y - m.y, tp.x - m.x),
            fx,
            recoil: fx.recoil,
            power: [0, 1.5, 1.8, 2.0][tier],
            scale: 1.05 + tier * 0.07,
            speed: 720,
            turn: 6,
            accel: 700
          });
          pr.blastRadius = st.r;
          pr.x1 = tp.x;
          pr.y1 = tp.y;
        }
        const rm = ROCKET_MUZZLE[rocketIdx()],
          rx = p.x + face * (GRIP.x - rm.rear),
          ry = p.y + GRIP.y + rm.dy;
        smoke(rx, ry, Math.round(fx.smoke * 6), {
          size: 9 + 7 * fx.smoke,
          life: 1.0 + 0.25 * fx.smoke,
          vx: -face * (90 + 50 * fx.smoke)
        }); /* huge backblast cloud */
        burst(rx, ry, Math.round(fx.particles * 0.7), {
          speed: 150 + 90 * fx.spark,
          life: 0.45,
          size: 2.5 + 1.8 * fx.spark,
          vx: -face * (120 + 70 * fx.spark),
          colors: ['#ffb04c', '#ffd34c', '#fff3d6']
        });
        flash(rx, ry, face > 0 ? Math.PI : 0, fx.flash * 0.85, '#ffb04c', 'backblast');
      });
      return;
    }
    const interval = [0.10, 0.04, 0.055][stage],
      startT = [0.09, 0.08, 0.09][stage];
    for (let i = 0; i < st.b; i++) {
      schedule(startT + i * interval, () => {
        const p = S.player,
          m = muzzlePoint(kinds[stage], face, p.x, p.y, S.time);
        const line = directTargets(stage, face),
          target = line[0] || null;
        S.lastTargetId = target ? target.id : null;
        const penTargets = line.slice(0, st.pen);
        const tp = target ? dummyPoint(target) : {
          x: m.x + face * 980,
          y: m.y
        };
        const dirx = tp.x - m.x,
          diry = tp.y - m.y,
          dl = Math.hypot(dirx, diry) || 1;
        const last = penTargets.length ? dummyPoint(penTargets[penTargets.length - 1]) : tp;
        const end = penTargets.length ? {
          x: last.x + dirx / dl * 75,
          y: last.y + diry / dl * 75
        } : {
          x: m.x + face * 980,
          y: m.y
        };
        const spreadAmp = [2, 10, 4][stage]; /* SMG slight spread, rifle tight, handgun crisp */
        const yOff = st.b === 1 ? 0 : (i / (st.b - 1) - 0.5) * 2 * spreadAmp;
        const ej = stage === 0 ? PISTOL_MUZZLE[tier] : stage === 2 ? RIFLE_MUZZLE[rifleIdx()] : null;
        fireBullet(m.x, m.y, target, {
          face,
          xOff: end.x - tp.x,
          yOff: end.y - tp.y + yOff,
          penTargets,
          shell: !(stage === 0 && tier === 0),
          /* no casings from M85 revolver */
          shellX: ej ? p.x + face * (GRIP.x + ej.ejectLen) : undefined,
          shellY: ej ? p.y + GRIP.y + ej.ejectDy : undefined,
          power: zFx(stage, tier).impact,
          width: zFx(stage, tier).tracerW,
          fx: zFx(stage, tier),
          speed: [3000, 2600, 3400][stage],
          recoil: zFx(stage, tier).recoil,
          flash: zFx(stage, tier).flash,
          bigShell: zFx(stage, tier).casing,
          color: stage === 1 ? '#ffc2da' : '#ffe9a8'
        });
      });
    }
  }
  function castX(stage) {
    const face = S.player.face,
      tier = skillTier(),
      st = xStats(stage, tier);
    if (stage === 0) {
      showWeapon('shotgun', tier, X_STAGE1_LOCKOUT + 0.16);
      setMsg(skillDisplayName('X') + ' · Combo 1 / 2 · ' + shotgunName() + xSizeLabel(tier) + ' · ' + st.b + ' pellets × pen ' + st.pen);
      const action = SHOTGUN_ACTION[tier];
      /* AA-12 auto: 3 quick volleys; pump/semi: one volley */
      const volleys = action === 'auto' ? 3 : 1,
        per = Math.ceil(st.b / volleys);
      for (let v = 0; v < volleys; v++) {
        schedule(0.16 + v * 0.08, () => {
          const p = S.player,
            m = muzzlePoint('shotgun', face, p.x, p.y, S.time);
          const line = directTargets(4, face),
            target = line[0] || null;
          S.lastTargetId = target ? target.id : null;
          const penTargets = line.slice(0, st.pen);
          const tp = target ? dummyPoint(target) : {
            x: m.x + face * 900,
            y: GROUND - 46
          };
          const dirx = tp.x - m.x,
            diry = tp.y - m.y,
            dl = Math.hypot(dirx, diry) || 1;
          const last = penTargets.length ? dummyPoint(penTargets[penTargets.length - 1]) : tp;
          const end = penTargets.length ? {
            x: last.x + dirx / dl * 70,
            y: last.y + diry / dl * 70
          } : {
            x: m.x + face * 900,
            y: m.y
          };
          /* v50.43 (xxRome, via Skills Edit chat): the pellets FAN in a
             cone from the muzzle — each pellet flies its own ray, spread
             across the stage-1 trapezium's slope angle (DIRECT_AIM_
             PROFILES[4]: half-height grows 57 -> 125.4 over its 588
             range, slope 0.1163, half-angle ~6.64 deg), so the drawn fan
             and the profile-4 hitbox are one geometry. Replaces the old
             parallel +-52px end-offset spread. penTargets (the
             trapezium's first `pen` mobs) and delivery are unchanged;
             with no target, a fan-centre anchor keeps the fan visible. */
          const sgProfile = DIRECT_AIM_PROFILES[4],
            sgHeight = (g.hero.height || g.hero.width) / scale,
            fanHalf = Math.atan((sgHeight * (sgProfile[1] - 1) / 2) / sgProfile[0]),
            baseAng = Math.atan2(end.y - m.y, end.x - m.x),
            fanLen = Math.hypot(end.x - m.x, end.y - m.y) || 1;
          const n = Math.min(per, st.b - v * per);
          for (let i = 0; i < n; i++) {
            const frac = n === 1 ? 0 : (i / (n - 1) - 0.5) * 2,
              ang = baseAng + frac * fanHalf,
              ex = m.x + Math.cos(ang) * fanLen,
              ey = m.y + Math.sin(ang) * fanLen;
            fireBullet(m.x, m.y, target || {x: ex, y: ey + 46, h: 92}, {
              face,
              xOff: target ? ex - tp.x : 0,
              yOff: target ? ey - tp.y : 0,
              penTargets,
              shell: false,
              power: X_FX.pellet.impact,
              width: X_FX.pellet.tracerW,
              speed: 2650,
              fx: X_FX.pellet,
              sub: 'pellet',
              noSmoke: true,
              recoil: i === 0 ? action === 'auto' ? 11 : 17 : 0,
              flash: i === 0 ? action === 'auto' ? 1.05 : 1.45 : 0,
              color: '#e8d9b8'
            });
          }
          smoke(m.x + face * 16, m.y - 2, action === 'auto' ? 3 : 5, {
            size: 9,
            life: 0.85,
            vy: -30,
            vx: face * 36
          }); /* one wad+smoke puff per volley */
          burst(m.x + face * 20, m.y, 3, {
            speed: 150,
            life: 0.42,
            size: 2.6,
            shape: 'debris',
            g: 520,
            vx: face * 210,
            up: 26,
            colors: ['#e8e2d4', '#cfc6b4', '#9a8f7c']
          });
          if (action === 'semi') {
            /* Benelli semi: eject right away */
            const ej = SHOTGUN_MUZZLE[tier];
            shellCasing(p.x + face * (GRIP.x + ej.ejectLen), p.y + GRIP.y + ej.ejectDy, face, 1.5, 'shotgun');
          }
        });
      }
      if (action === 'pump') {
        /* pump cycle after the shot, shell ejects then */
        schedule(0.36, () => {
          const p = S.player,
            ej = SHOTGUN_MUZZLE[tier];
          shellCasing(p.x + face * (GRIP.x + ej.ejectLen), p.y + GRIP.y + ej.ejectDy, face, 1.5, 'shotgun');
        });
      }
      if (action === 'auto') {
        /* AA-12: shells rain during burst */
        for (let v = 0; v < 3; v++) schedule(0.19 + v * 0.08, () => {
          const p = S.player,
            ej = SHOTGUN_MUZZLE[tier];
          shellCasing(p.x + face * (GRIP.x + ej.ejectLen), p.y + GRIP.y + ej.ejectDy, face, 1.5, 'shotgun');
        });
      }
    } else {
      const load = heliLoadout(tier);
      setMsg(skillDisplayName('X') + ' · Combo 2 / 2 · ' + heliName() + ' · ' + load.label + ' · ' + st.b + ' bullets × pen ' + st.pen);
      const originX = S.player.x,
        line0 = targetsInFront(1050),
        target = line0[0] || null;
      S.lastTargetId = target ? target.id : null;
      const tp = dummyPoint(target);
      /* brief laser lock on first target in front while heli arrives */
      S.telegraphs.push({
        kind: 'laser',
        t0: S.time,
        life: X_STAGE2_LASER,
        x1: tp.x,
        y1: tp.y,
        target
      });
      const heli = {
        kind: 'xheli',
        tier,
        t0: S.time,
        dur: X_STAGE2_HELI_DUR,
        face,
        x0: S.player.x - face * 620,
        offset: altitude(),
        y0: 104,
        x1: originX + face * 30,
        y1: 168,
        trail: []
      };
      S.aircraft.push(heli);
      /* v50.28 (xxRome, via skill-names chat): ZONE delivery — the strafe's
         gun damage lands as area ticks over the front pack captured at
         cast time (line0) instead of per-bullet penetration. Tick i hits
         exactly the target set bullet i's pen slice would have hit (same
         primary sweep, same cap = st.pen, same per-hit amount), so the
         stage-2 gun budget is unchanged — only the delivery (simultaneous
         zone ticks on the compressed timeline) changed. One tracer is
         still fired per tick, aimed at the tick's primary, as a pure
         visual: its aim dummy is not a real target, so its endpoint
         impact registers no hit. */
      const interval = X_STAGE2_SPAN / st.b;
      const src = current; // v57.00: heli ticks pay the X snapshot even if an MT2 auto-cast commits meanwhile
      for (let i = 0; i < st.b; i++) {
        schedule(X_STAGE2_FIRST_FIRE + i * interval, () => {
          const hp = aircraftPos(heli, S.time),
            sp = HELI_SPRITES[tier];
          const gx = hp.x + face * (sp.gunx - 0.5) * sp.w,
            gy = hp.y + (sp.guny - 0.5) * sp.h;
          /* Target pack captured at cast time: Pen Ah moving/turning during
             stage 2 must not disturb heli targeting/strafe. */
          const line = line0.filter(d => contacts().includes(d));
          const primary = line.length ? line[i % line.length] : null; /* sweep across front pack */
          const tickTargets = primary ? line.slice(line.indexOf(primary), line.indexOf(primary) + st.pen) : [];
          const fx2 = heliFx(tier);
          for (const d of tickTargets) {
            const c = dummyPoint(d);
            registerHit(d, c.x, c.y, load.power, false, fx2, src);
          }
          const aim = primary ? {
            x: primary.x,
            y: primary.y,
            h: primary.h,
            mob: null
          } : {
            x: gx + face * 900,
            y: GROUND,
            h: 92,
            mob: null
          };
          fireBullet(gx, gy, aim, {
            xOff: 0,
            yOff: Math.sin(i * 2.3) * 9,
            shell: tier === 0 ? i % 2 === 0 : tier === 1 ? i % 3 === 0 : true,
            shellX: gx - face * 14,
            shellY: gy + 10,
            bigShell: load.casing,
            shellDrop: true,
            sub: 'heligun',
            power: load.power,
            width: load.width,
            recoil: 0,
            flash: load.flash,
            color: load.color,
            speed: load.speed,
            fx: fx2
          });
        });
      }
      /* Tier ordnance (xxRome): unguided rockets to front-pack ground points,
         Hellfire/Stinger homing to captured pack targets. Launch from stub
         wing / rail position on the heli; target pack captured at cast time,
         so free movement during stage 2 does not disturb it.
         v50.28: launch times compressed with the strafe (rockets
         0.95+i*0.22/0.14 -> 0.50+i*0.12/0.07, Hellfire 1.28+i*0.38 ->
         0.66+i*0.20, Stinger 1.08+i*0.24 -> 0.56+i*0.12) so every launch
         happens inside the 1.4s heli pass; counts, powers and blast radii
         unchanged. */
      const wingPos = () => {
        const hp = aircraftPos(heli, S.time),
          sp = HELI_SPRITES[tier];
        return {
          x: hp.x + face * sp.w * 0.16,
          y: hp.y + sp.h * 0.20
        };
      };
      const pack = line0.slice();
      const groundPt = i => pack.length ? {
        x: pack[i % pack.length].x,
        y: pack[i % pack.length].y - 10
      } : {
        x: originX + face * (520 + i * 110),
        y: GROUND - 10
      };
      for (let i = 0; i < load.rockets; i++) {
        schedule(0.50 + i * (tier === 4 ? 0.07 : 0.12), () => {
          const w = wingPos(),
            gp = groundPt(i);
          fireRocket(w.x, w.y, null, {
            angle: Math.atan2(gp.y - w.y, gp.x - w.x),
            unguided: true,
            tx: gp.x,
            ty: gp.y,
            blastRadius: tier === 1 ? 70 : 82,
            power: tier === 1 ? 1.1 : 1.3,
            scale: 0.72,
            speed: 560,
            accel: 760,
            maxSpeed: 980,
            recoil: 0,
            sub: 'hydra',
            life: 2.2,
            fx: X_FX.hydra,
            flashScale: X_FX.hydra.flash
          });
        });
      }
      for (let i = 0; i < load.hellfire; i++) {
        schedule(0.66 + i * 0.20, () => {
          const w = wingPos(),
            tgt = pack.length ? pack[Math.min(i * 2, pack.length - 1)] : null;
          const tp2 = tgt ? dummyPoint(tgt) : {
            x: originX + face * 760,
            y: GROUND - 46
          };
          fireRocket(w.x, w.y, tgt, {
            angle: Math.atan2(tp2.y - w.y, tp2.x - w.x),
            blastRadius: 135,
            power: 2.0,
            scale: 1.22,
            speed: 500,
            accel: 680,
            maxSpeed: 920,
            turn: 4.6,
            recoil: 0,
            sub: 'hellfire',
            life: 2.6,
            fx: X_FX.hellfire,
            flashScale: X_FX.hellfire.flash
          });
        });
      }
      for (let i = 0; i < load.stinger; i++) {
        schedule(0.56 + i * 0.12, () => {
          const w = wingPos(),
            tgt = pack.length ? pack[(i + 1) % pack.length] : null;
          const tp2 = tgt ? dummyPoint(tgt) : {
            x: originX + face * 820,
            y: GROUND - 46
          };
          fireRocket(w.x, w.y - 14, tgt, {
            angle: Math.atan2(tp2.y - (w.y - 14), tp2.x - w.x),
            blastRadius: 62,
            power: 1.25,
            scale: 0.74,
            speed: 880,
            accel: 900,
            maxSpeed: 1250,
            turn: 6.2,
            recoil: 0,
            sub: 'stinger',
            life: 2.2,
            fx: X_FX.stinger,
            flashScale: X_FX.stinger.flash
          });
        });
      }
    }
  }
  function castV() {
    const face = S.player.face,
      tier = skillTier(),
      px0 = S.player.x,
      py0 = S.player.y;
    /* Family pop in beside/behind Pen Ah ONCE (exact in-game sprites)
       and stay for the whole hold; weapon stays out between volleys. */
    const famPos = {
      ahpen: {
        x: px0 - face * 102,
        y: py0
      },
      kujipen: {
        x: Math.max(48, Math.min(right(), px0 - face * 190)),
        y: py0
      },
      scoopen: {
        x: px0 - face * 118,
        y: py0 - 148
      }
    };
    const members = tier === 1 ? ['ahpen'] : tier === 2 ? ['ahpen', 'kujipen'] : ['ahpen', 'kujipen', 'scoopen'];
    const fam = members.map((kind, i) => {
      const fp = famPos[kind];
      const f = {
        kind,
        t0: S.time + i * 0.08,
        life: vCycle(tier) + 0.55,
        x: fp.x,
        y: fp.y,
        face,
        phase: i * 2.1,
        speaker: kind === 'scoopen' ? {
          x: fp.x + face * 92,
          y: fp.y
        } : null
      };
      S.family.push(f);
      return f;
    });
    S.vHold = {
      active: true,
      volleys: 0,
      cycle: vCycle(tier),
      face,
      famPos,
      family: fam,
      weapon: showWeapon('sniper', tier, vCycle(tier) + 0.45),
      impactTimes: [],
      lastSpread: null,
      impactEndAt: 0,
      chargeFrom: -9,
      chargeTo: -9
    };
    vFireVolley(true);
    /* tap / button click: one volley */
  }
  /* One synced volley: supporting PenPens attack about the same time as
     Pen Ah and ALL impacts land within an 80ms cluster. Launch times are
     back-timed from a common impact moment by each projectile's travel
     time (banana 0.44s arc, speaker blast 0.30s, bullet dist/3400,
     beam instant). Retargets every volley (boss / first in front). */
  function vFireVolley(first) {
    const sess = S.vHold;
    if (!sess) return;
    const face = S.player.face,
      tier = skillTier(),
      idx = sniperIdx(),
      st = vStats(tier),
      fx = vFx(tier);
    sess.face = face;
    sess.volleys++;
    /* v50.43 (xxRome, via Skills Edit chat): Pew Banana's eligibility is
       a TRAPEZIUM — narrow at Pen Ah (body height), widening to x3 at
       the 1050 range (V_AIM_PROFILE, DIRECT_AIM_PROFILES row 5) —
       replacing the old lane pick (targetsInFront had NO vertical
       limit). Every volley projectile (sniper tracers, family bananas,
       speaker blasts, railgun beam) converges on the locked target
       inside the cone, so the drawn fire fills the hit area. Boss
       priority and the single-target lock are unchanged. */
    const front = directTargets(5, face);
    const target = front.find(d => d.boss) || front[0] || null,
      tp = dummyPoint(target);
    S.lastTargetId = target ? target.id : null;
    const famLabel = tier === 1 ? 'Ah Pen' : tier === 2 ? 'Ah Pen + Kujipen' : 'Ah Pen + Kujipen + Scoopen speaker';
    setMsg(skillDisplayName('V') + ' · HOLD V · volley ' + sess.volleys + ' · ' + sniperName() + vSizeLabel() + ' · ' + (st.beam ? 'railgun beam + ' : '') + st.shots + ' shot' + (st.shots > 1 ? 's' : '') + ' · ' + famLabel + ' · ' + (target && target.boss ? 'boss locked' : 'single target locked'));
    S.telegraphs.push({
      kind: 'laser',
      t0: S.time,
      life: sess.cycle,
      x1: tp.x,
      y1: tp.y,
      target
    });
    /* keep weapon out + family present through the next cycle */
    if (sess.weapon) sess.weapon.t1 = S.busyUntil + 0.35;
    for (const f of sess.family) f.life = S.busyUntil + 0.55 - f.t0;
    const base = idx === 3 ? first ? 1.02 : 0.80 : first ? 0.74 : 0.48; /* common impact moment */
    const impacts = [];
    const noteImpact = off => {
      impacts.push(S.time + base + off);
    };
    const w = sess.weapon;
    const fireShot = () => {
      const p = S.player,
        m = muzzlePoint('sniper', face, p.x, p.y, S.time);
      const ej = SNIPER_MUZZLE[idx];
      fireBullet(m.x, m.y, target, {
        power: fx.impact,
        width: fx.tracerW,
        fx,
        sub: 'sniper',
        recoil: fx.recoil,
        flash: fx.flash,
        bigShell: fx.casing || undefined,
        shell: idx !== 3,
        shellX: p.x + face * (GRIP.x + ej.ejectLen),
        shellY: p.y + GRIP.y + ej.ejectDy,
        big: true,
        speed: 3400,
        color: '#fff3d6'
      });
      if (idx === 2) {
        /* Barrett muzzle-brake side blast + ground dust */
        for (const d of [-1, 1]) flash(m.x - face * 14, m.y, Math.atan2(d * 0.85, face * 0.55), 0.85, '#ffb04c', 'muzzle');
        smoke(m.x, m.y, 7, {
          size: 12,
          life: 1.0,
          vx: face * 40
        });
        burst(m.x - face * 20, GROUND - 4, 8, {
          speed: 190,
          life: 0.7,
          size: 5,
          shape: 'smoke',
          g: -20,
          colors: ['rgba(196,178,158,']
        });
      }
    };
    const boltCycle = at => {
      /* bolt work happens in the delay between volleys */
      if (w) (w.boltAt = w.boltAt || []).push(S.time + at);
      schedule(at + 0.14, () => {
        const p = S.player,
          ej = SNIPER_MUZZLE[idx];
        shellCasing(p.x + face * (GRIP.x + ej.ejectLen), p.y + GRIP.y + ej.ejectDy, face, 1.4);
      });
    };
    /* Pen Ah shots: back-timed so tracers land in the impact cluster */
    const m0 = muzzlePoint('sniper', face, S.player.x, S.player.y, S.time);
    const travel = clamp(Math.hypot(tp.x - m0.x, tp.y - m0.y) / 3400, 0.07, 0.6);
    for (let i = 0; i < st.shots; i++) {
      const off = (st.beam ? 0.04 : 0) + i * 0.04;
      noteImpact(off);
      schedule(Math.max(0.02, base + off - travel), fireShot);
    }
    if (idx === 0) boltCycle(base + 0.20);else if (idx === 1) {
      boltCycle(base + 0.18);
      boltCycle(base + 0.42);
    }
    if (st.beam) {
      /* railgun charges every cycle, beam lands at base */
      sess.chargeFrom = S.time + Math.max(0, base - 0.85);
      sess.chargeTo = S.time + base;
      for (let i = 0; i < 14; i++) schedule(Math.max(0, base - 0.85) + i * 0.055, () => {
        const p = S.player,
          m = muzzlePoint('sniper', face, p.x, p.y, S.time);
        const a = i * 2.4,
          r = 54 - i * 2.6;
        spawnPart({
          x: m.x + Math.cos(a) * r,
          y: m.y + Math.sin(a) * r * 0.7,
          vx: -Math.cos(a) * r * 2.2,
          vy: -Math.sin(a) * r * 1.6,
          g: 0,
          drag: 0.4,
          life: 0.42,
          size: 3.2,
          color: '#caff84',
          shape: 'dot',
          rot: 0,
          vr: 0,
          grow: 0
        });
      });
      noteImpact(0);
      const src = current; // v57.00: the beam pays the V snapshot even if an MT2 auto-cast commits meanwhile
      schedule(base, () => {
        const p = S.player,
          m = muzzlePoint('sniper', face, p.x, p.y, S.time);
        if (target) Object.assign(tp, dummyPoint(target));
        S.telegraphs.push({
          kind: 'beam',
          t0: S.time,
          life: 0.5,
          x0: m.x,
          y0: m.y,
          x1: tp.x,
          y1: tp.y
        });
        S.shots.push({
          t: S.time,
          amp: 30
        });
        flash(m.x, m.y, face > 0 ? 0 : Math.PI, 1.7, '#caff84', 'beam');
        smoke(m.x, m.y, 5, {
          size: 10,
          life: 0.9,
          vx: face * 30
        });
        registerHit(target, tp.x, tp.y, 2.2, true, {
          impact: 2.2,
          particles: 22,
          spark: 2.0
        }, src);
      });
    }
    /* family bananas: thrown earlier (0.44s arc), land in the cluster */
    const throwBanana = (kind, off) => {
      noteImpact(off);
      schedule(Math.max(0.02, base + off - 0.44), () => {
        const fp = sess.famPos[kind],
          sp = FAMILY_SPRITES[kind];
        const x0 = fp.x + face * sp.w * 0.32,
          y0 = fp.y - sp.h * 0.92;
        const p = addProj({
          kind: 'banana',
          sub: 'exactbanana',
          x0,
          y0,
          x1: tp.x,
          y1: tp.y,
          arc: 130,
          dur: 0.44,
          target,
          power: 0.5,
          scale: 1,
          spin: 10
        });
        schedule(p.dur, () => {
          if (!p.dead) {
            p.dead = true;
            registerHit(target, tp.x, tp.y, 0.5, false, {
              impact: 0.45,
              particles: 4,
              spark: 0.45
            }, p.source);
          }
        });
      });
    };
    throwBanana('ahpen', 0.02);
    if (tier >= 2) throwBanana('kujipen', 0.06);
    /* Scoopen speaker blast(s): 0.30s pressure travel, land in cluster */
    if (tier >= 3) {
      const blast = (off, big) => {
        const src = current; // v57.00: snapshot-pinned payment (see markHit)
        noteImpact(off);
        schedule(Math.max(0.02, base + off - 0.30), () => {
          const fp = sess.famPos.scoopen,
            sx = fp.x + face * 92,
            sy = fp.y;
          const ox = sx + face * SPEAKER_SPRITE.w * 0.38,
            oy = sy - SPEAKER_SPRITE.h * 0.62;
          S.telegraphs.push({
            kind: 'speakerBlast',
            t0: S.time,
            life: 0.62,
            x0: ox,
            y0: oy,
            x1: tp.x,
            y1: tp.y,
            scale: big ? 1.35 : 1,
            face
          });
          const ang = Math.atan2(tp.y - oy, tp.x - ox),
            rnd = mulberry(S.seed += 41);
          for (let i = 0; i < (big ? 30 : 20); i++) {
            const a = ang + (rnd() - 0.5) * 0.34,
              sp2 = 520 + rnd() * 620;
            spawnPart({
              x: ox,
              y: oy + (rnd() - 0.5) * 54,
              vx: Math.cos(a) * sp2,
              vy: Math.sin(a) * sp2,
              g: 60,
              drag: 1.5,
              life: 0.55 + rnd() * 0.4,
              size: (big ? 13 : 10) * (0.7 + rnd() * 0.8),
              color: 'rgba(214,196,210,',
              shape: 'smoke',
              rot: rnd() * 6.28,
              vr: 0,
              grow: 44
            });
          }
          schedule(0.30, () => registerHit(target, tp.x, tp.y, big ? 1.6 : 1.2, big, {
            impact: big ? 1.5 : 1.1,
            particles: big ? 18 : 12,
            spark: big ? 1.4 : 1.0
          }, src));
        });
      };
      if (tier === 3) blast(0.04, false);else {
        blast(0.04, true);
        blast(0.08, true);
      }
    }
    sess.impactTimes = impacts;
    sess.lastSpread = impacts.length ? Math.max(...impacts) - Math.min(...impacts) : 0;
    sess.impactEndAt = Math.max(...impacts);
  }
  /* Release V: finish the current volley, then holster + family pop out.
     Re-holding before the cycle ends resumes volleying seamlessly. */
  function vRelease() {
    const sess = S.vHold;
    if (!sess || !sess.active) return;
    const end = Math.max(S.time + 0.18, Math.min(S.busyUntil, sess.impactEndAt + 0.24));
    S.busyUntil = end;
    if (sess.weapon) sess.weapon.t1 = end + 0.20;
    for (const f of sess.family) f.life = end + 0.35 - f.t0;
  }
  function castB() {
    const face = S.player.face,
      tier = skillTier(),
      idx = planeIdx(),
      st = bStats(tier);
    /* v52.04 (xxRome ruling): the flyby runs at a flat B_RATE playback
       speed-up so the whole pass fits the 1.00s MT2 slot (the authored
       session was ~3.8s, x3.80 over). Every session-relative time below
       is divided by B_RATE and every projectile speed/accel/turn is
       multiplied by it; damage powers are untouched. Shared helpers
       (dropBomb/fireRocket/fireBullet) keep their own clocks — only the
       B call-site arguments are scaled. */
    const BR = 3.8;
    /* v57.00: on the auto path, weapon CREATION callbacks run with the
       B snapshot restored, so addProj stamps the right source even if
       another cast committed in between (see markHit's src). */
    const sched = S.bAutoSrc ? (at, fn) => schedule(at, () => { const prev = current; current = S.bAutoSrc; fn(); current = prev; }) : schedule;
    const px0 = S.player.x;
    /* target zone captured at cast: mobs in front pack.
       v57.00: the auto-cast passes its standard four-direction target
       set instead (S.bAutoPack) — the airstrike then services mobs in
       every direction, above and below included. */
    const pack = S.bAutoPack || targetsInFront(1050);
    S.lastTargetId = pack.length ? pack[0].id : null;
    setMsg(skillDisplayName('B') + ' · ' + planeName() + ' · ' + st.label + ' · airstrike inbound');
    /* radio call: handset prop at flipper, ~0.5s lock, then free move */
    S.bRadioUntil = S.bAutoPack ? S.time : S.time + 0.5; /* the radio movement gate stays at its designed ~0.5s for press casts (a gameplay lock inside the 1.00s cast, not flyby playback — v52.04 scales the pass only); v57.00: the auto-cast sets NO gate — nothing locks */
    S.telegraphs.push({
      kind: 'radio',
      t0: S.time,
      life: 0.85,
      x1: px0 + face * 44,
      y1: S.player.y - 64,
      face
    });
    /* marker smoke flares on the front pack (realistic smoke, no circles) */
    const flarePts = pack.length ? pack.slice(0, 8).map(d => ({
      x: d.x,
      y: d.y
    })) : [0, 1, 2].map(i => ({
      x: px0 + face * (480 + i * 150),
      y: GROUND
    }));
    flarePts.forEach((fp, i) => {
      sched((0.10 + i * 0.07) / BR, () => {
        S.telegraphs.push({
          kind: 'flare',
          t0: S.time,
          life: 2.4 / BR,
          x1: fp.x,
          y1: fp.y,
          face
        });
        smoke(fp.x, fp.y - 6, 7, {
          size: 8,
          life: 1.6 / BR,
          vy: -52,
          vx: face * 8,
          color: 'rgba(255,110,140,'
        });
      });
    });
    /* aircraft flies in from behind/above, exits forward */
    const plane = {
      kind: 'skyfall',
      tier: idx,
      t0: S.time + 0.35 / BR,
      dur: 2.9 / BR,
      face,
      trail: [],
      x0: px0 - face * 760,
      offset: altitude(),
      y0: idx === 3 ? 128 : 168,
      x1: px0 + face * 1420,
      y1: idx === 3 ? 112 : 150
    };
    S.aircraft.push(plane);
    const sp = PLANE_SPRITES[idx];
    const anchor = (fx, fy) => {
      const pp = aircraftPos(plane, S.time);
      return {
        x: pp.x + face * (fx - 0.5) * sp.w,
        y: pp.y + (fy - 0.5) * sp.h
      };
    };
    const packPt = i => pack.length ? {
      x: pack[i % pack.length].x,
      y: pack[i % pack.length].y - 12
    } : {
      x: px0 + face * (500 + i * 130),
      y: GROUND - 12
    };
    /* bombs: ballistic, gravity, explode at impact with AoE radius */
    const bombFx = idx === 3 ? B_FX.carpet : B_FX.bomb;
    for (let i = 0; i < st.bombs; i++) {
      const at = (idx === 3 ? 0.95 + i * 0.17 : 1.05 + i * 0.30) / BR;
      sched(at, () => {
        const bp = anchor(sp.bombx, sp.bomby),
          gp = packPt(i);
        dropBomb(bp.x, bp.y, face * (idx === 3 ? 430 : 300) * BR, 18, null, {
          kind: 'bomb',
          sub: 'bomb',
          tx: gp.x,
          ty: gp.y,
          blastRadius: st.bombR,
          power: idx === 3 ? 1.9 : 1.5,
          scale: idx === 3 ? 1.15 : 0.95,
          flight: (idx === 3 ? 0.72 : 0.80) / BR,
          inherit: 0, /* v52.04: pure solved trajectory — at the compressed flight time the old .30 velocity inherit overshoots the target entirely (the solver's arc is exact only at inherit 0) */
          fx: bombFx
        });
      });
    }
    /* unguided rockets to front-pack ground points */
    for (let i = 0; i < st.rockets; i++) {
      sched((1.02 + i * 0.20) / BR, () => {
        const wp = anchor(sp.bombx, sp.bomby),
          gp = packPt(i + 1);
        fireRocket(wp.x, wp.y, null, {
          angle: Math.atan2(gp.y - wp.y, gp.x - wp.x),
          unguided: true,
          tx: gp.x,
          ty: gp.y,
          blastRadius: idx === 1 ? 75 : 82,
          power: 1.3,
          scale: 0.74,
          speed: 580 * BR,
          accel: 780 * BR,
          maxSpeed: 1000 * BR,
          recoil: 0,
          sub: 'hydra',
          life: 2.2 / BR,
          fx: X_FX.hydra,
          flashScale: X_FX.hydra.flash
        });
      });
    }
    /* gun strafe: MG (P-51) / GAU-8 cannon (A-10), sweep + penetration */
    if (st.gun) {
      const gfx = idx === 2 ? B_FX.gau : B_FX.mg;
      const interval = (idx === 2 ? 0.075 : 0.11) / BR;
      for (let i = 0; i < st.gun; i++) {
        sched(0.82 + i * interval, () => {
          const gp2 = anchor(sp.gunx, sp.guny);
          const line = pack.filter(d => contacts().includes(d));
          const primary = line.length ? line[i % line.length] : null;
          const penTargets = primary ? line.slice(line.indexOf(primary), line.indexOf(primary) + st.pen) : [];
          const ptp = primary ? dummyPoint(primary) : {
            x: gp2.x + face * 900,
            y: GROUND - 46
          };
          const dirx = ptp.x - gp2.x,
            diry = ptp.y - gp2.y,
            dl = Math.hypot(dirx, diry) || 1;
          const last = penTargets.length ? dummyPoint(penTargets[penTargets.length - 1]) : ptp;
          const end = penTargets.length ? {
            x: last.x + dirx / dl * 65,
            y: last.y + diry / dl * 65
          } : {
            x: gp2.x + face * 900,
            y: GROUND - 46
          };
          fireBullet(gp2.x, gp2.y, primary, {
            xOff: end.x - ptp.x,
            yOff: end.y - ptp.y + Math.sin(i * 2.1) * 8,
            penTargets,
            shell: true,
            shellX: gp2.x - face * 20,
            shellY: gp2.y + 12,
            bigShell: gfx.casing,
            shellDrop: true,
            sub: idx === 2 ? 'gau' : 'mg',
            power: gfx.impact,
            width: gfx.tracerW,
            recoil: 0,
            flash: gfx.flash,
            color: idx === 2 ? '#ff9440' : '#ffc98a',
            speed: 2800 * BR,
            fx: gfx
          });
        });
      }
    }
    /* B-2 guided missiles: homing, explode on intended target */
    for (let i = 0; i < st.guided; i++) {
      sched((1.30 + i * 0.42) / BR, () => {
        const bp = anchor(sp.bombx, sp.bomby);
        const tgt = pack.length ? pack[Math.min(i * 2, pack.length - 1)] : null;
        const tp2 = tgt ? dummyPoint(tgt) : {
          x: px0 + face * 800,
          y: GROUND - 46
        };
        fireRocket(bp.x, bp.y, tgt, {
          angle: Math.atan2(tp2.y - bp.y, tp2.x - bp.x),
          blastRadius: 120,
          power: 2.1,
          scale: 1.25,
          speed: 520 * BR,
          accel: 700 * BR,
          maxSpeed: 940 * BR,
          turn: 4.8 * BR,
          recoil: 0,
          sub: 'guided',
          life: 2.8 / BR,
          fx: B_FX.guided,
          flashScale: B_FX.guided.flash
        });
      });
    }
  }
  function castS() {
    const face = S.player.face,
      tier = skillTier(),
      st = sStats(tier),
      p = S.player;
    /* brief radio cast 0.4s, then free movement whole buff */
    S.telegraphs.push({
      kind: 'radio',
      t0: S.time,
      life: 0.7,
      x1: p.x + face * 44,
      y1: p.y - 64,
      face
    });
    if (S.supply && S.time < S.supply.until) {
      const a = S.supply;
      a.tier = tier;
      a.dur = st.dur;
      a.interval = st.interval;
      a.until = S.time + st.dur;
      a.refreshes++;
      if (a.nextDrop > S.time + st.interval) a.nextDrop = S.time + Math.min(st.interval, 1.0);
      setMsg(skillDisplayName('S') + ' refreshed · ' + st.dur + 's · ' + st.label);
      return;
    }
    S.supply = {
      tier,
      dur: st.dur,
      interval: st.interval,
      t0: S.time,
      until: S.time + st.dur,
      nextDrop: S.time + 1.0,
      drops: 0,
      landed: 0,
      heals: 0,
      grenades: 0,
      grenadeHits: 0,
      refreshes: 0
    };
    setMsg(skillDisplayName('S') + ' · ' + supplyCrateName(tier) + ' · ' + st.dur + 's · ' + st.label + ' · recast refreshes');
  }
  function supplyDropCrate() {
    const a = S.supply;
    if (!a) return;
    const tier = a.tier,
      sp = SUPPLY_SPRITES[Math.max(0, Math.min(3, tier - 1))];
    const face = S.player.face;
    const tx = clamp(S.player.x + face * 118, 36 / scale, right());
    const floor = floorAt(tx, S.player.y);
    S.crates.push({
      floor,
      source: {
        ...current,
        cast: g.beginDamageCast()
      },
      tier,
      x: tx - face * 36,
      y: floor - 536,
      px: tx,
      py: floor - 536,
      tx,
      vy: tier >= 4 ? 172 : 205,
      phase: Math.random() * 6.28,
      t0: S.time,
      landed: false,
      openT: -9,
      face
    });
    a.drops++;
  }
  function supplyOpen(crate) {
    const st = sStats(crate.tier),
      p = S.player;
    crate.openT = S.time;
    if (S.supply) S.supply.heals++;
    const old = g.s.mp;
    g.heal(current.hp);
    g.s.mp = Math.min(g.maxMP, old + current.mp);
    if (g.s.mp > old) g.float(g.player.x, g.player.y - 136, '+' + (g.s.mp - old) + ' MP', '#79c0ff');
    burst(crate.x, crate.floor - 34, 14, {
      speed: 130,
      life: 0.6,
      size: 2.6,
      colors: ['#ffd34c', '#fff3d6', '#f3a9c7']
    });
    smoke(crate.x, crate.floor - 8, 5, {
      size: 9,
      life: 0.8,
      vy: -20
    });
    /* grenade lobbed into front pack, explodes AoE on intended point */
    schedule(0.28, () => {
      const pack = crate.source.pack;
      const tp = pack.length ? {
        x: pack[0].x,
        y: pack[0].y - 12
      } : crate.source.fallback;
      if (S.supply) S.supply.grenades++;
      dropBomb(crate.x, crate.floor - 42, S.player.face * 180, -260, null, {
        kind: 'bomb',
        sub: 'grenade',
        tx: tp.x,
        ty: tp.y,
        blastRadius: st.radius,
        power: 0.9 + crate.tier * 0.12,
        scale: 0.62 + crate.tier * 0.06,
        flight: 0.58,
        inherit: 0.15,
        fx: {
          flash: 0.5,
          tracerW: 2.4,
          tracerLen: 1,
          glow: 0.8,
          particles: 14,
          spark: 0.9,
          casing: 0,
          smoke: 0.9,
          recoil: 0,
          impact: 0.9,
          trailSize: 4
        }
      });
    });
  }
  function updateSupply(dt) {
    const a = S.supply;
    if (a && S.time < a.until && S.time >= a.nextDrop) {
      supplyDropCrate();
      a.nextDrop += a.interval;
      if (a.nextDrop < S.time) a.nextDrop = S.time + a.interval;
    }
    for (const c of S.crates) {
      current = c.source;
      c.px = c.x;
      c.py = c.y;
      if (!c.landed) {
        const sp = SUPPLY_SPRITES[Math.max(0, Math.min(3, c.tier - 1))];
        const nearGround = c.floor - c.y < 190;
        /* V dropship pod thrusters brake the descent near ground */
        const targetVy = c.tier >= 4 ? nearGround ? 78 : 168 : 205;
        c.vy += (targetVy - c.vy) * Math.min(1, dt * 2.2);
        c.y += c.vy * dt;
        c.x += (c.tx - c.x) * Math.min(1, dt * 1.4) + Math.sin(S.time * 1.7 + c.phase) * 14 * dt;
        if (c.tier >= 4 && nearGround && Math.random() < 0.8 * dt * 60) spawnPart({
          x: c.x + (Math.random() < 0.5 ? -sp.w * 0.34 : sp.w * 0.30),
          y: c.y + 4,
          vx: (Math.random() - 0.5) * 30,
          vy: 150,
          g: 60,
          drag: 1.4,
          life: 0.34,
          size: 6,
          shape: 'smoke',
          color: 'rgba(255,180,110,',
          rot: 0,
          vr: 0,
          grow: 12
        });
        if (c.y >= c.floor) {
          c.y = c.floor;
          c.landed = true;
          c.landT = S.time;
          if (S.supply) S.supply.landed++;
          smoke(c.x, c.floor - 4, 8, {
            size: 10,
            life: 0.9,
            vy: -16,
            vx: (Math.random() - 0.5) * 40
          });
          burst(c.x, c.floor - 6, 8, {
            speed: 120,
            life: 0.5,
            size: 2.4,
            shape: 'debris',
            g: 700,
            colors: ['#8a7f8c', '#cbb8a8']
          });
          schedule(0.32, () => {
            if (S.crates.indexOf(c) >= 0 && c.openT < 0) supplyOpen(c);
          });
        }
      }
    }
    S.crates = S.crates.filter(c => !(c.landed && S.time - c.landT > 2.6));
    if (a && S.time > a.until + 0.55 && !S.crates.length) S.supply = null;
  }
  function castA() {
    const face = S.player.face,
      tier = skillTier(),
      st = aStats(tier),
      p = S.player;
    /* brief wave/radio 0.4s cast lock, then free movement whole buff */
    S.telegraphs.push({
      kind: 'radio',
      t0: S.time,
      life: 0.7,
      x1: p.x + face * 44,
      y1: p.y - 64,
      face
    });
    if (S.assist && S.time < S.assist.until) {
      /* recast refreshes: keep Ah Pen + throw rhythm, reset timer/tier */
      const a = S.assist;
      a.tier = tier;
      a.dur = st.dur;
      a.interval = st.interval;
      a.until = S.time + st.dur;
      a.refreshes++;
      if (a.nextThrow > S.time + st.interval) a.nextThrow = S.time + Math.min(st.interval, 0.9);
      setMsg(skillDisplayName('A') + ' refreshed · Ah Pen stays ' + st.dur + 's · ' + st.label);
      burst(a.x, a.y - 40, 8, {
        speed: 110,
        life: 0.45,
        colors: ['#ffd34c', '#fff3d6', '#f3a9c7']
      });
      return;
    }
    const ax = clamp(p.x - face * 112, 36 / scale, right()),
      ay = p.y - 98;
    S.assist = {
      tier,
      dur: st.dur,
      interval: st.interval,
      t0: S.time,
      until: S.time + st.dur,
      x: ax,
      y: ay,
      px: ax,
      py: ay,
      vx: 0,
      vy: 0,
      face,
      nextThrow: S.time + 0.55,
      volleys: 0,
      bananas: 0,
      bigBananas: 0,
      refreshes: 0,
      throwT: -9,
      phase: Math.random() * 6.28
    };
    setMsg(skillDisplayName('A') + ' · Ah Pen assist ' + st.dur + 's · ' + st.label + ' · recast refreshes');
    burst(ax, ay - 38, 10, {
      speed: 120,
      life: 0.5,
      colors: ['#ffd34c', '#fff3d6', '#a8d8f0']
    });
  }
  function assistTargets() {
    // Keep cast targets across turns. Reacquire when the original pack is gone.
    const locked = S.assist?.source?.targets.filter(d => S.dummies.includes(d));
    if (locked?.length) return locked;
    const front = targetsInFront(1050);
    if (front.length) return front;
    return S.dummies.slice().sort((a, b) => Math.abs(a.x - S.player.x) - Math.abs(b.x - S.player.x));
  }
  function assistThrow() {
    const a = S.assist;
    if (!a) return;
    current = {
      ...a.source,
      cast: g.beginDamageCast()
    };
    const st = aStats(a.tier);
    a.volleys++;
    a.throwT = S.time;
    let count = st.per;
    if (st.doubleEvery && a.volleys % st.doubleEvery === 0) count = 2;
    const bigVolley = !!(st.bigEvery && a.volleys % st.bigEvery === 0);
    const list = assistTargets();
    for (let i = 0; i < count; i++) {
      const target = list.length ? list[i % list.length] : null;
      const big = bigVolley && i === 0;
      schedule(i * 0.11, () => {
        if (!S.assist) return;
        const aa = S.assist,
          tp = target && S.dummies.indexOf(target) >= 0 ? dummyPoint(target) : {
            x: clamp(S.player.x + S.player.face * (520 + i * 90), 36 / scale, right()),
            y: GROUND - 10
          };
        const x0 = aa.x + aa.face * 44,
          y0 = aa.y - 52;
        const dist = Math.hypot(tp.x - x0, tp.y - y0);
        const dur = clamp(0.40 + dist / 2600, 0.42, 0.64);
        const pr = addProj({
          kind: 'banana',
          sub: big ? 'bigbanana' : 'assistbanana',
          x0,
          y0,
          x1: tp.x,
          y1: tp.y,
          arc: 105 + dist * 0.07 + (count > 1 ? (i - (count - 1) / 2) * 34 : 0),
          dur,
          target: target && S.dummies.indexOf(target) >= 0 ? target : null,
          power: big ? 1.25 : 0.55,
          scale: big ? 1.85 : 0.92,
          spin: big ? 7.5 : 11
        });
        aa.bananas++;
        if (big) aa.bigBananas++;
        schedule(pr.dur, () => {
          if (pr.dead) return;
          pr.dead = true;
          if (pr.target) registerHit(pr.target, tp.x, tp.y, pr.power, big, {
            impact: big ? 0.95 : 0.45,
            particles: big ? 12 : 5,
            spark: big ? 0.95 : 0.45
          }, pr.source);else {
            impactFX(tp.x, tp.y, 0.4);
            smoke(tp.x, tp.y - 4, 3, {
              size: 7,
              life: 0.6
            });
          }
        });
      });
    }
  }
  function updateAssist(dt) {
    const a = S.assist;
    if (!a) return;
    a.px = a.x;
    a.py = a.y;
    const p = S.player;
    const list = assistTargets();
    a.face = list.length ? list[0].x >= a.x ? 1 : -1 : p.face;
    const bob = Math.sin(S.time * 2.6 + a.phase) * 7;
    const ax = clamp(p.x - p.face * 112, 36 / scale, right()),
      ay = p.y - 98 + bob;
    const k = 34,
      c = 9.2; /* spring follow with lag, companion-soft */
    a.vx += (k * (ax - a.x) - c * a.vx) * dt;
    a.vy += (k * (ay - a.y) - c * a.vy) * dt;
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    if (S.time < a.until && S.time >= a.nextThrow) {
      assistThrow();
      a.nextThrow += a.interval;
      if (a.nextThrow < S.time) a.nextThrow = S.time + a.interval; /* no catch-up burst */
    }
    if (S.time > a.until + 0.55) S.assist = null; /* expiry cleanup after pop-out */
  }
  function castD() {
    const face = S.player.face,
      tier = skillTier(),
      idx = tier - 2,
      st = dStats(tier),
      px0 = S.player.x,
      py0 = S.player.y;
    /* barrage zone captured at cast: centred AoE pack, both directions
       symmetric around her (ulti centring, xxRome 2026-12-26) */
    const pack = targetsAround(1150);
    S.lastTargetId = pack.length ? pack[0].id : null;
    /* v56.41 (ulti standardisation, xxRome: all ultis hit all lines at
       one go, all mobs at the same time): the five weapon systems are
       VISUAL ONLY for damage. The whole target set — the pack capped at
       the numbers target count, nearest first (pack is pre-sorted) — is
       paid in ONE event at the first naval-shell impact moment
       (1.0s salvo + 0.92s shell flight = 1.92s). markHit is held for
       this cast until the sweep fires, and the sweep also pays pack
       members no weapon ever touched (previously paid zero). */
    const cur = current;
    cur.holdPay = true;
    const paySet = pack.slice(0, spell(g.s, 5).targets);
    schedule(1.92, () => {
      // v57.00: pay with THIS cast's snapshot, restored for the sweep —
      // an MT2 auto-cast may have committed since the D cast.
      const prev = current; current = cur; cur.holdPay = false;
      for (const d of paySet) markHit(d);
      current = prev;
    });
    const D_CD = spell(g.s, 5).cooldown;
    S.dCooldownUntil = S.time + D_CD;
    /* salute / radio call: ~0.8s cast lock, then free movement */
    S.dRadioUntil = S.time + 0.8;
    S.telegraphs.push({
      kind: 'radio',
      t0: S.time,
      life: 1.0,
      x1: px0 + face * 44,
      y1: S.player.y - 64,
      face
    });
    setMsg(skillDisplayName('D') + ' · ' + st.label + ' · CD ' + D_CD + 's');
    /* fleet sails in the background layer (translucent = depth).
       Ulti centring (xxRome 2026-12-26): the fleet band (1152x504, the
       FLEET_BAND dimensions) is centred on her cast position — band
       centre x = her screen x, and her line divides its height 30/70
       (band top = py0 - 0.70x504). Ships keep their old offsets within
       the band (shipY) but their layout is symmetric around her x:
       single ships on her x, the top tier's destroyers at +/-440.
       No clamp may shift a centre off her. */
    const fleetBandY0 = py0 - 504 * .7,
      shipY = y => fleetBandY0 + (y - FLEET_BAND.y0);
    const ship = (kind, cx, baseY, alpha, w) => ({
      kind,
      face,
      cx: (cx * scale - view.left) * W / view.width,
      cx0: (cx * scale - view.left) * W / view.width - face * 560,
      baseY,
      alpha,
      w: w || SHIP_SPRITES[kind].w,
      phase: mulberry(S.seed += 23)() * 6.28
    });
    const ships = idx === 0 ? [ship('frigate', px0, shipY(574), 0.92)] : idx === 1 ? [ship('carrier', px0, shipY(574), 0.90)] : [ship('carrier', px0, shipY(574), 0.78), ship('destroyer', px0 - 440, shipY(569), 0.92, 440), ship('destroyer', px0 + 440, shipY(570), 0.95, 480)];
    S.fleet = {
      t0: S.time,
      dur: fleetDur(tier) + 0.35,
      tier,
      face,
      cx: (px0 * scale - view.left) * W / view.width, /* her cast x in backdrop space: the band/ships/sun centre */
      cy: py0, /* her cast line in backdrop space: the band's 30/70 split line */
      ships
    };
    const anchor = (sh, fx, fy) => {
      const sp = SHIP_SPRITES[sh.kind],
        pp = shipPos(sh, S.time);
      const w = sh.w,
        h = w * sp.h / sp.w * bandRatio();
      return {
        x: (view.left + (pp.x + face * (fx - 0.5) * w) * view.width / W) / scale,
        y: GROUND + (view.top + (pp.y - (1 - fy) * h) * view.height / H) / scale
      };
    };
    const packPt = i => pack.length ? {
      x: pack[i % pack.length].x,
      y: pack[i % pack.length].y - 12
    } : {
      /* no pack: barrage points spread symmetric around her cast x */
      x: px0 + (i === 0 ? 0 : (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 150),
      y: py0 - 12
    };
    /* naval gun salvo: ballistic shells, smoke trails, AoE on impact */
    const gunShips = ships.filter(sh => sh.kind !== 'carrier');
    for (let i = 0; i < st.shells; i++) {
      schedule(1.0 + i * (idx === 2 ? 0.18 : 0.26), () => {
        const sh = gunShips[i % gunShips.length],
          sp = SHIP_SPRITES[sh.kind];
        const gp = anchor(sh, sp.gunx, sp.guny),
          tp = packPt(i);
        flash(gp.x, gp.y, face > 0 ? -0.5 : Math.PI + 0.5, 1.25, '#ffb04c', 'muzzle');
        smoke(gp.x, gp.y, 8, {
          size: 13,
          life: 1.3,
          vx: face * 30,
          vy: -26
        });
        dropBomb(gp.x, gp.y, face * 320, -160, null, {
          kind: 'shell',
          sub: 'navalshell',
          tx: tp.x,
          ty: tp.y,
          blastRadius: st.shellR,
          power: 1.7,
          scale: 1.25,
          flight: 0.92,
          inherit: 0.12,
          fx: D_FX.shell
        });
      });
    }
    /* heli strafe (AH-64 III / Comanche V, sprite + loadout reused) */
    if (st.heliTier >= 0) {
      const ht = st.heliTier,
        load = heliLoadout(ht);
      const heli = {
        kind: 'xheli',
        tier: ht,
        t0: S.time + 0.55,
        dur: 3.5,
        face,
        trail: [],
        x0: px0 - face * 620,
        offset: altitude(),
        y0: 104,
        x1: px0, /* hover point is her cast x, not +face*60 forward (ulti centring) */
        y1: 168
      };
      S.aircraft.push(heli);
      const interval = load.span / Math.max(1, st.heliBullets);
      for (let i = 0; i < st.heliBullets; i++) {
        schedule(1.30 + i * interval, () => {
          const hp = aircraftPos(heli, S.time),
            sp = HELI_SPRITES[ht];
          const gx = hp.x + face * (sp.gunx - 0.5) * sp.w,
            gy = hp.y + (sp.guny - 0.5) * sp.h;
          const line = pack.filter(d => contacts().includes(d));
          const primary = line.length ? line[i % line.length] : null;
          const penTargets = primary ? line.slice(line.indexOf(primary), line.indexOf(primary) + st.heliPen) : [];
          const ptp = primary ? dummyPoint(primary) : {
            x: px0,
            y: py0 - 46
          };
          const dirx = ptp.x - gx,
            diry = ptp.y - gy,
            dl = Math.hypot(dirx, diry) || 1;
          const last = penTargets.length ? dummyPoint(penTargets[penTargets.length - 1]) : ptp;
          const end = penTargets.length ? {
            x: last.x + dirx / dl * 65,
            y: last.y + diry / dl * 65
          } : {
            x: gx + face * 900,
            y: GROUND - 46
          };
          fireBullet(gx, gy, primary, {
            xOff: end.x - ptp.x,
            yOff: end.y - ptp.y + Math.sin(i * 2.3) * 9,
            penTargets,
            shell: i % 2 === 0,
            shellX: gx - face * 14,
            shellY: gy + 10,
            bigShell: load.casing,
            shellDrop: true,
            sub: 'heligun',
            power: load.power,
            width: load.width,
            recoil: 0,
            flash: load.flash,
            color: load.color,
            speed: load.speed,
            fx: heliFx(ht)
          });
        });
      }
      if (idx === 2) {
        /* Comanche ordnance, trimmed for readability */
        const wingPos = () => {
          const hp = aircraftPos(heli, S.time),
            sp = HELI_SPRITES[ht];
          return {
            x: hp.x + face * sp.w * 0.16,
            y: hp.y + sp.h * 0.20
          };
        };
        for (let i = 0; i < 4; i++) schedule(1.55 + i * 0.16, () => {
          const w = wingPos(),
            gp = packPt(i + 2);
          fireRocket(w.x, w.y, null, {
            angle: Math.atan2(gp.y - w.y, gp.x - w.x),
            unguided: true,
            tx: gp.x,
            ty: gp.y,
            blastRadius: 82,
            power: 1.3,
            scale: 0.72,
            speed: 560,
            accel: 760,
            maxSpeed: 980,
            recoil: 0,
            sub: 'hydra',
            life: 2.2,
            fx: X_FX.hydra,
            flashScale: X_FX.hydra.flash
          });
        });
        schedule(2.15, () => {
          const w = wingPos(),
            tgt = pack.length ? pack[Math.min(2, pack.length - 1)] : null;
          const tp2 = tgt ? dummyPoint(tgt) : {
            x: px0,
            y: py0 - 46
          };
          fireRocket(w.x, w.y, tgt, {
            angle: Math.atan2(tp2.y - w.y, tp2.x - w.x),
            blastRadius: 135,
            power: 2.0,
            scale: 1.22,
            speed: 500,
            accel: 680,
            maxSpeed: 920,
            turn: 4.6,
            recoil: 0,
            sub: 'hellfire',
            life: 2.6,
            fx: X_FX.hellfire,
            flashScale: X_FX.hellfire.flash
          });
        });
      }
    }
    /* F/A-18 bombing runs (carrier air wing) */
    for (let j = 0; j < st.jets; j++) {
      const jet = {
        kind: 'fleetjet',
        tier: idx,
        t0: S.time + 0.70 + j * 0.55,
        dur: 2.7,
        face,
        trail: [],
        x0: px0 - face * (1080 + j * 70), /* flyby span recentred on her cast x, same total span as the old -780..+1380 path */
        offset: altitude(),
        y0: 126 - j * 36,
        x1: px0 + face * (1080 + j * 70),
        y1: 100 - j * 28
      };
      S.aircraft.push(jet);
      const perJet = Math.ceil(st.bombs / st.jets);
      for (let k = 0; k < perJet; k++) {
        const bi = j * perJet + k;
        if (bi >= st.bombs) break;
        schedule(1.45 + j * 0.55 + k * 0.24, () => {
          const pp = aircraftPos(jet, S.time);
          const bx = pp.x + face * (JET_SPRITE.bombx - 0.5) * JET_SPRITE.w;
          const by = pp.y + (JET_SPRITE.bomby - 0.5) * JET_SPRITE.h;
          const gp = packPt(bi);
          dropBomb(bx, by, face * 430, 18, null, {
            kind: 'bomb',
            sub: 'bomb',
            tx: gp.x,
            ty: gp.y,
            blastRadius: 100,
            power: 1.8,
            scale: 1.1,
            flight: 0.74,
            inherit: 0.30,
            fx: B_FX.carpet
          });
        });
      }
    }
    /* guided missiles from ship launchers, homing to pack targets */
    for (let i = 0; i < st.guided; i++) {
      schedule(1.50 + i * (idx === 2 ? 0.26 : 0.34), () => {
        const sh = ships[i % ships.length],
          sp = SHIP_SPRITES[sh.kind];
        const lp = anchor(sh, sp.msx, sp.msy);
        const tgt = pack.length ? pack[i * 2 % pack.length] : null;
        const tp2 = tgt ? dummyPoint(tgt) : {
          x: px0,
          y: py0 - 46
        };
        smoke(lp.x, lp.y, 7, {
          size: 12,
          life: 1.2,
          vy: -30
        });
        fireRocket(lp.x, lp.y, tgt, {
          angle: face > 0 ? -0.85 : Math.PI + 0.85,
          blastRadius: idx === 2 ? 120 : 110,
          power: 2.0,
          scale: 1.2,
          speed: 520,
          accel: 720,
          maxSpeed: 960,
          turn: 4.8,
          recoil: 0,
          sub: 'guided',
          life: 2.8,
          fx: D_FX.guided,
          flashScale: D_FX.guided.flash
        });
      });
    }
  }
  function castC() {
    const p = S.player,
      tier = skillTier(),
      st = cStats(tier);
    const move = (S.held.has('ArrowRight') ? 1 : 0) - (S.held.has('ArrowLeft') ? 1 : 0);
    const face = move || p.face;
    p.face = face;
    const airborne = !p.grounded;
    S.cCooldownUntil = S.time + st.cd;
    setMsg(skillDisplayName('C') + ' · ' + hopModel(tier) + ' · ' + st.dist + 'px · CD ' + st.cd.toFixed(1) + 's');
    p.hop = {
      t0: S.time,
      tier,
      fromX: p.x,
      fromY: p.y,
      toX: clamp(p.x + face * st.dist, 36 / scale, right()),
      toY: p.y - (st.glide && !airborne ? 64 : 0),
      face,
      /* T5 arc ends elevated so glide can descend */
      crouch: airborne ? 0.06 : 0.14,
      flight: st.flight,
      height: st.height,
      steer: st.steer,
      steerX: 0,
      dist0: st.dist / st.flight,
      glide: st.glide,
      airborne,
      landed: false
    };
    if (st.refresh && airborne) p.jumps = Math.max(p.jumps, 1); /* T4+ air-jump refresh */
    p.grounded = false;
    p.vy = 0;
    const hLaunchY = p.y;
    schedule(p.hop.crouch, () => {
      /* launch blast damage: every enemy within 175px of the launch point takes
         the C module's ROCKET_HOP.damage % (skill-numbers/penah.js) — mirrors the
         motion.js mobility blast for this skill. */
      const blastCast = g.beginDamageCast();
      for (const e of g.enemies) if (e.hp > 0 && Math.hypot(e.x / scale - p.hop.fromX, GROUND + hitY(g, e) / scale - p.hop.fromY) < 175 / scale) g.strike(e, PENAH_MODULES['7'].ROCKET_HOP.damage, 0, g.multiplier, false, g.attackStats, blastCast);
      /* launch: exhaust blast + ground dust, no rings */
      for (const nz of hopNozzles(p.hop, p.x, p.y)) {
        smoke(nz.x, nz.y, 5 + tier * 2, {
          size: 9 + tier * 2,
          life: 0.9,
          vx: -face * 70,
          vy: 60
        });
        burst(nz.x, nz.y, 5 + tier * 2, {
          speed: 200 + tier * 30,
          life: 0.35,
          up: -60,
          colors: ['#ffb04c', '#ffd34c', '#fff3d6']
        });
      }
      if (!airborne) {
        smoke(p.x - face * 24, hLaunchY - 6, 7, {
          size: 11,
          life: 1.0,
          vx: -face * 110,
          vy: 10
        });
        smoke(p.x + face * 18, hLaunchY - 6, 5, {
          size: 10,
          life: 0.9,
          vx: face * 80,
          vy: 10
        });
      }
    });
  }
  function aircraftPos(a, rt) {
    const u = U((rt - a.t0) / a.dur);
    if (a.kind === 'skyfall' || a.kind === 'fleetjet') {
      /* fast flyby: linear crossing, slight dive through the strike zone
         (B-2 stays high/level), alpha fade at the edges */
      const x = lerp(a.x0, a.x1, u);
      const dive = a.kind === 'skyfall' && a.tier === 3 ? 0 : Math.sin(U(u) * Math.PI) * (a.kind === 'fleetjet' ? 26 : 46);
      const y = lerp(a.y0, a.y1, u) + dive + Math.sin(rt * 2.3 + a.t0) * 3;
      return {
        x,
        y: y + (a.offset || 0),
        u,
        bank: a.face * (a.kind === 'skyfall' && a.tier === 3 ? 0 : 0.05 * Math.cos(U(u) * Math.PI)),
        alpha: U(u / 0.05) * (1 - U((u - 0.96) / 0.04))
      };
    }
    if (a.kind === 'heli' || a.kind === 'xheli') {
      /* ease-out arrival, hover bob, ease-in departure in last 22% */
      const inn = easeOutCubic(U(u / 0.30)),
        out = easeInCubic(U((u - 0.78) / 0.22));
      const x = lerp(a.x0, a.x1, inn) + a.face * 430 * out;
      const y = lerp(a.y0, a.y1, inn) + Math.sin(rt * 2.1 + a.t0) * 7 - 120 * out;
      return {
        x,
        y: y + (a.offset || 0),
        u,
        bank: 0.05 * a.face * (1 - inn) - 0.10 * a.face * out,
        alpha: U(u / 0.06) * (1 - U((u - 0.97) / 0.03))
      };
    }
    const e = easeInOutSine(u);
    const x = lerp(a.x0, a.x1, e),
      y = lerp(a.y0, a.y1, e) + Math.sin(rt * 1.7 + a.t0 * 3) * 5;
    return {
      x,
      y: y + (a.offset || 0),
      u,
      bank: -0.035 * a.face,
      alpha: U(u / 0.05) * (1 - U((u - 0.96) / 0.04))
    };
  }
  function bez(p0, p1, p2, p3, t) {
    const m = 1 - t;
    return {
      x: m * m * m * p0.x + 3 * m * m * t * p1.x + 3 * m * t * t * p2.x + t * t * t * p3.x,
      y: m * m * m * p0.y + 3 * m * m * t * p1.y + 3 * m * t * t * p2.y + t * t * t * p3.y
    };
  }
  function landHop(p, h, floor = GROUND) {
    p.crouch = 0;
    p.y = floor;
    p.vy = 0;
    p.vx = 0;
    p.grounded = true;
    p.jumps = 2;
    p.landT = S.time;
    smoke(p.x - 30, floor - 7, 6, {
      size: 11,
      life: 1.0,
      vx: -95,
      vy: 8
    });
    smoke(p.x + 30, floor - 7, 6, {
      size: 11,
      life: 1.0,
      vx: 95,
      vy: 8
    });
    burst(p.x, floor - 4, 8 + h.tier * 2, {
      speed: 170,
      life: 0.5,
      up: 14,
      shape: 'debris',
      colors: ['#c9b9c6', '#8a7f8c', '#ffd9e9']
    });
  }
  /* ---------- fixed-timestep simulation ---------- */
  function stepSim(dt) {
    S.time += dt;
    for (const k of ['Z', 'X']) if (S.chains[k] && S.time > S.comboUntil[k] + 1e-9 && S.time >= S.busyUntil) S.chains[k] = 0;
    /* scheduled choreography events (contact-synced) */
    while (S.events.length && S.events[0].t <= S.time) {
      const e = S.events.shift();
      current = e.source;
      e.fn();
    }
    const p = S.player;
    p.px = p.x;
    p.py = p.y;
    if (p.hop) {
      const h = p.hop,
        u = S.time - h.t0;
      if (u < h.crouch) {
        p.crouch = easeInOut(u / h.crouch);
        p.x = h.fromX;
        p.y = h.fromY;
      } else if (u < h.crouch + h.flight) {
        const fu = (u - h.crouch) / h.flight,
          e = easeInOutSine(fu);
        p.crouch = 1 - easeOutCubic(fu * 3);
        if (h.steer) {
          const mv = (S.held.has('ArrowRight') ? 1 : 0) - (S.held.has('ArrowLeft') ? 1 : 0);
          if (mv) {
            h.steerX = clamp(h.steerX + mv * 260 * dt, -h.steer, h.steer);
            p.face = mv;
          }
        }
        p.x = clamp(lerp(h.fromX, h.toX, e) + h.steerX * e, 36 / scale, right());
        const peak = h.height;
        p.y = lerp(h.fromY, h.toY, e) - peak * 4 * fu * (1 - fu);
        p.vx = h.face * h.dist0 || 0;
        /* exhaust smoke + sparks from the actual nozzle(s) */
        for (const nz of hopNozzles(h, p.x, p.y)) {
          if (Math.random() < 0.8 * dt * 60) spawnPart({
            x: nz.x,
            y: nz.y,
            vx: -h.face * (50 + Math.random() * 40),
            vy: 110 + Math.random() * 70,
            g: -24,
            drag: 1.4,
            life: 0.7,
            size: 8 + h.tier * 1.6,
            shape: 'smoke',
            color: 'rgba(210,196,200,',
            rot: 0,
            vr: 0,
            grow: 28
          });
          if (Math.random() < 0.65 * dt * 60) spawnPart({
            x: nz.x,
            y: nz.y,
            vx: -h.face * (90 + Math.random() * 90),
            vy: 170 + Math.random() * 90,
            g: 0,
            drag: 2.0,
            life: 0.26,
            size: 3.4,
            shape: 'spark',
            color: Math.random() < 0.5 ? '#ffb04c' : '#ffd34c',
            rot: 0,
            vr: 0,
            grow: 0
          });
        }
      } else if (h.glide && u < h.crouch + h.flight + h.glide) {
        /* T5 hover-glide: wings out, slow descent, forward drift */
        const gu = (u - h.crouch - h.flight) / h.glide;
        p.x = clamp(p.x + h.face * 240 * dt, 36 / scale, right());
        p.y = Math.min(GROUND, p.y + lerp(30, 110, gu) * dt);
        p.vx = h.face * 240;
        p.vy = lerp(30, 110, gu);
        if (p.y >= GROUND) {
          p.hop = null;
          landHop(p, h);
        }
      } else {
        p.hop = null;
        if (p.y < floorAt(p.x, p.y) - .01) {
          p.vy = 40;
          p.grounded = false; /* gravity resumes, jumps preserved/refreshed */
        } else landHop(p, h, floorAt(p.x, p.y));
      }
      if (p.y >= p.py && u >= h.crouch + h.flight / 2) {
        const floor = floorAt(p.x, p.py);
        if (p.y >= floor) {
          p.hop = null;
          landHop(p, h, floor);
        }
      }
    }
    /* held V: next Pew Banana cycle, weapon/family stay out;
       released: session ends after current volley (movement locked while firing) */
    if (S.time >= S.busyUntil - 1e-9 && S.activeKey === 'V') {
      if (S.held.has('V') && S.vHold && S.vHold.active && commit(1, 0)) {
        S.busyUntil = S.time + S.vHold.cycle;
        vFireVolley(false);
      } else {
        S.activeKey = '';
        if (S.vHold) S.vHold = null;
      }
    } else /* buffered X stage 2 fires the moment stage 1 lockout ends */
      if (S.time >= S.busyUntil - 1e-9 && S.activeKey === 'X' && S.xQueued) {
        S.xQueued = false;
        S.activeKey = '';
        request(0);
      } else if (S.time >= S.busyUntil - 1e-9 && S.activeKey === 'Z' && (S.zQueued || S.held.has('Z'))) {
        /* held Z chains the combo */
        S.zQueued = false;
        S.activeKey = '';
        request(6);
      } else if (S.time >= S.busyUntil - 1e-9 && S.activeKey) {
        S.activeKey = '';
      }
    /* projectiles */
    for (const pr of S.projs) {
      if (pr.dead) continue;
      current = pr.source;
      pr.px = pr.x;
      pr.py = pr.y;
      if (pr.kind === 'bullet' || pr.kind === 'banana') {
        if (pr.target && (pr.kind === 'banana' || pr.sub === 'sniper')) {
          const point = dummyPoint(pr.target);
          pr.x1 = point.x;
          pr.y1 = point.y;
        }
        const pos = projPosAt(pr, S.time);
        pr.x = pos.x;
        pr.y = pos.y;
        pr.ang = pos.ang;
        if (pos.u >= 1) pr.dead = true; /* impact event already scheduled */
      } else if (pr.kind === 'rocket') {
        pr.age += dt;
        const tgt = pr.target && S.dummies.indexOf(pr.target) >= 0 ? dummyPoint(pr.target) : {
          x: pr.x1,
          y: pr.y1
        };
        const want = Math.atan2(tgt.y - pr.y, tgt.x - pr.x);
        let cur = Math.atan2(pr.vy, pr.vx),
          diff = want - cur;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        // Tighten the final turn on close targets so ship missiles cannot orbit
        // the target or hit the ground on the wrong side of a platform.
        const separation = Math.hypot(tgt.x - pr.x, tgt.y - pr.y);
        const maxTurn = Math.max(pr.turn || 3.4, pr.target ? 3 * pr.speed / Math.max(34, separation) : 0) * dt; /* limited turn rate: no snapping */
        if (!pr.unguided) cur += clamp(diff, -maxTurn, maxTurn); /* Hydra: unguided, flies straight */
        pr.speed = Math.min(pr.maxSpeed || 1050, pr.speed + (pr.accel || 520) * dt);
        pr.vx = Math.cos(cur) * pr.speed;
        pr.vy = Math.sin(cur) * pr.speed;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.ang = cur;
        const rfx = pr.fx;
        if (Math.random() < (rfx && rfx.trailRate ? rfx.trailRate : 0.9) * dt * 60) spawnPart({
          x: pr.x - Math.cos(cur) * 16,
          y: pr.y - Math.sin(cur) * 16,
          vx: -pr.vx * 0.12 + (Math.random() - 0.5) * 24,
          vy: -pr.vy * 0.12 - 14,
          g: -24,
          drag: 1.5,
          life: rfx && rfx.trailLife ? rfx.trailLife : 0.55 + 0.25 * (rfx ? rfx.smoke : 1),
          size: (rfx && rfx.trailSize ? rfx.trailSize : rfx ? 4 + 5 * rfx.smoke : 7) * (pr.scale || 1),
          shape: 'smoke',
          color: 'rgba(200,190,196,',
          rot: 0,
          vr: 0,
          grow: 18 + 12 * (rfx ? rfx.smoke : 1)
        });
        const d = Math.hypot(tgt.x - pr.x, tgt.y - pr.y);
        if (d < 34 || pr.age > (pr.life || 2.6) || !pr.target && pr.y >= GROUND - 4) {
          pr.dead = true;
          if (pr.blastRadius) {
            /* explode ON intended target centre */
            const ex = !pr.unguided || d < 170 ? tgt.x : pr.x,
              ey = !pr.unguided || d < 170 ? tgt.y : Math.min(pr.y, GROUND - 10);
            registerBlastRadius(ex, ey, pr.blastRadius, pr.power, pr.target, pr.fx, pr.source);
          } else if (d < 130) registerBlast(pr.target, pr.x, Math.min(pr.y, GROUND - 10), pr.power, pr.source);else explosionFX(pr.x, Math.min(pr.y, GROUND - 10), pr.power);
        }
      } else if (pr.kind === 'javelin') {
        pr.age += dt;
        if (pr.target) {
          const tp = dummyPoint(pr.target);
          pr.x1 = tp.x;
          pr.y1 = tp.y;
        }
        const prev = {
            x: pr.x,
            y: pr.y
          },
          pos = javelinPos(pr);
        pr.x = pos.x;
        pr.y = pos.y;
        pr.ang = Math.atan2(pr.y - prev.y, pr.x - prev.x);
        const jfx = pr.fx; /* Javelin: thickest trail */
        if (pr.phase !== 'soft' && Math.random() < 0.98 * dt * 60) spawnPart({
          x: pr.x - Math.cos(pr.ang) * 16,
          y: pr.y - Math.sin(pr.ang) * 16,
          vx: -Math.cos(pr.ang) * 60,
          vy: -Math.sin(pr.ang) * 60 - 12,
          g: -24,
          drag: 1.5,
          life: 0.9,
          size: jfx ? 4 + 6 * jfx.smoke : 8,
          shape: 'smoke',
          color: 'rgba(200,190,196,',
          rot: 0,
          vr: 0,
          grow: 20 + 14 * (jfx ? jfx.smoke : 1)
        });
        if (pr.age >= pr.dur) {
          pr.dead = true;
          pr.phase = 'impact';
          registerBlastRadius(pr.x1, pr.y1, pr.blastRadius, pr.power, pr.target, pr.fx, pr.source);
        }
      } else {
        /* bomb / shell / bananaBomb: ballistic */
        pr.age += dt;
        pr.vy += (pr.g || 980) * dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        pr.ang = Math.atan2(pr.vy, pr.vx);
        pr.rot = (pr.rot || 0) + dt * 7;
        if (pr.kind === 'shell' && Math.random() < 0.6 * dt * 60) spawnPart({
          x: pr.x,
          y: pr.y,
          vx: -pr.vx * 0.08,
          vy: -16,
          g: -20,
          drag: 1.6,
          life: 0.5,
          size: 6,
          shape: 'smoke',
          color: 'rgba(200,190,196,',
          rot: 0,
          vr: 0,
          grow: 20
        });
        if (pr.sub === 'bomb' && Math.random() < 0.85 * dt * 60) spawnPart({
          x: pr.x,
          y: pr.y - 8,
          vx: -pr.vx * 0.06,
          vy: -22,
          g: -16,
          drag: 1.7,
          life: 0.55,
          size: pr.fx ? pr.fx.trailSize : 5.5,
          shape: 'smoke',
          color: 'rgba(206,196,200,',
          rot: 0,
          vr: 0,
          grow: 16
        }); /* whistle dust trail */
        const tgt = pr.target && S.dummies.indexOf(pr.target) >= 0 ? dummyPoint(pr.target) : null;
        const near = tgt && Math.hypot(tgt.x - pr.x, tgt.y - pr.y) < 34;
        if (near || pr.vy >= 0 && pr.y >= pr.y1 + 6 || pr.age > (pr.life || 3.2)) {
          pr.dead = true;
          if (pr.blastRadius) {
            const bn = registerBlastRadius(pr.x, Math.min(pr.y, GROUND - 12), pr.blastRadius, pr.power, pr.target, pr.fx, pr.source);
            if (pr.sub === 'grenade' && S.supply) S.supply.grenadeHits += bn;
          } else registerBlast(pr.target, pr.x, Math.min(pr.y, GROUND - 12), pr.power, pr.source);
        }
      }
      /* ribbon trail sampling */
      pr.trail.push({
        x: pr.x,
        y: pr.y,
        t: S.time
      });
      while (pr.trail.length > 24 || pr.trail.length && S.time - pr.trail[0].t > 0.30) pr.trail.shift();
    }
    S.projs = S.projs.filter(pr => !pr.dead || S.time - pr.t0 < 0.001);
    /* particles: gravity, drag, spin, bounce-free fade */
    for (const pt of S.parts) {
      pt.px = pt.x;
      pt.py = pt.y;
      pt.age += dt;
      const dr = Math.exp(-(pt.drag || 0) * dt);
      pt.vx *= dr;
      pt.vy = pt.vy * dr + (pt.g || 0) * dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += (pt.vr || 0) * dt;
      if (pt.y > GROUND - 2 && pt.shape !== 'smoke') {
        pt.y = GROUND - 2;
        pt.vy *= -0.38;
        pt.vx *= 0.72;
      }
    }
    S.parts = S.parts.filter(pt => pt.age < pt.life);
    /* shell casings: gravity, spin, ground bounce, fade */
    for (const sh of S.shells) {
      sh.px = sh.x;
      sh.py = sh.y;
      sh.age += dt;
      sh.vy += 980 * dt;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.rot += sh.vr * dt;
      if (sh.y > GROUND - 3) {
        sh.y = GROUND - 3;
        sh.vy *= -0.42;
        sh.vx *= 0.68;
        sh.vr *= 0.55;
        if (Math.abs(sh.vy) < 46) sh.vy = 0;
      }
    }
    S.shells = S.shells.filter(sh => sh.age < sh.life);
    current = S.assist?.source;
    updateAssist(dt); /* Ah Pen Help hover follow + banana throws */
    current = S.supply?.source;
    updateSupply(dt); /* Hehe Boxes crates parachute/open/grenade */
    /* aircraft contrails */
    for (const a of S.aircraft) {
      const pos = aircraftPos(a, S.time);
      if (a.kind !== 'heli' && a.kind !== 'xheli' && a.kind !== 'skyfall' && pos.u > 0 && pos.u < 1) {
        a.trail.push({
          x: pos.x - a.face * 86 * (a.scale || 1),
          y: pos.y + 8,
          t: S.time
        });
        while (a.trail.length > 46 || a.trail.length && S.time - a.trail[0].t > 1.5) a.trail.shift();
      }
    }
    for (const a of S.aircraft) {
      /* jet exhaust puffs (A-10/B-2), subtle */
      if (a.kind === 'skyfall' && a.tier >= 2 || a.kind === 'fleetjet') {
        const pos = aircraftPos(a, S.time),
          sp = a.kind === 'fleetjet' ? JET_SPRITE : PLANE_SPRITES[a.tier];
        if (pos.u > 0 && pos.u < 1 && Math.random() < 0.75 * dt * 60) spawnPart({
          x: pos.x + a.face * (sp.exx - 0.5) * sp.w,
          y: pos.y + (sp.exy - 0.5) * sp.h,
          vx: -a.face * 120,
          vy: 6,
          g: -14,
          drag: 1.6,
          life: 0.7,
          size: 7,
          shape: 'smoke',
          color: 'rgba(196,188,196,',
          rot: 0,
          vr: 0,
          grow: 22
        });
      }
    }
    S.aircraft = S.aircraft.filter(a => S.time - a.t0 < a.dur + 1.6);
    S.family = S.family.filter(f => S.time - f.t0 < f.life);
    if (S.fleet && S.time - S.fleet.t0 > S.fleet.dur + 0.2) {
      S.fleet = null;
      sea = null;
    } /* backdrop cleanup */
    /* bounded lifetimes: everything fades and is culled */
    S.weapons = S.weapons.filter(w => S.time < w.t1 + 0.05);
    S.shots = S.shots.filter(s => S.time - s.t < 0.8);
    S.rings = S.rings.filter(r => S.time - r.t0 < r.life);
    S.flashes = S.flashes.filter(f => S.time - f.t0 < (f.life || 0.07) + 0.02);
    S.nums = S.nums.filter(n => S.time - n.t0 < 0.95);
    S.telegraphs = S.telegraphs.filter(t => S.time - t.t0 < t.life);
    S.casts = S.casts.filter(c => S.time - c.t0 < 6.4);
  }
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function ell(x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
  }
  function gradY(y0, y1, stops) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    return g;
  }
  function poly(pts, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  }
  function line(x0, y0, x1, y1, color, w) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.strokeStyle = color;
    ctx.lineWidth = w || 2;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  /* ===== EXACT ASSETS from xxRome's penah_skills_preview_polished.html =====
     Raster data URIs below are copied byte-for-byte from the source file.
     Procedural art functions (SRC_*) are copied from the source with only
     namespace/time/level variable adaptation; geometry and colours unchanged. */
  const SRC_ASSETS = ["base-ahpen.webp", "base-penah.webp", "base-family-2.webp", "base-family-3.webp", "", "base-sunset-scenery.webp"];
  const SRC_IMGS = SRC_ASSETS.map(src => {
    const im = spriteFile(src);
    return im;
  });
  let SRC_T = 0,
    SRC_Q = 3,
    SRC_L = 6,
    SRC_LVL = 150,
    SRC_TIER = 4;
  const SRC_pink = '#ff82b1',
    SRC_rose = '#b73871',
    SRC_white = '#fff7fb',
    SRC_gold = '#ffda62',
    SRC_ink = '#291e41',
    SRC_mint = '#beff64';
  const SRC_cl = x => Math.max(0, Math.min(1, x)),
    SRC_ease = x => 1 - (1 - SRC_cl(x)) ** 3;
  function SRC_sync(rt) {
    SRC_T = rt;
    SRC_Q = q();
    SRC_TIER = skillTier();
    SRC_LVL = S.level;
    SRC_L = tierOf(S.level) >= 4 ? 4 : 0;
  }
  function SRC_sprite(i, x, y, w) {
    const im = SRC_IMGS[i];
    if (!im || !im.naturalWidth) {
      ctx.fillStyle = '#888';
      ctx.fillRect(x - 28, y - 55, 56, 55);
      return;
    }
    const h = w * im.naturalHeight / im.naturalWidth;
    ctx.drawImage(im, x - w / 2, y - h, w, h);
  }
  function SRC_at(x, y, r, s, fn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    ctx.scale(s, s);
    fn();
    ctx.restore();
  }
  function SRC_grad(y, h, ...colors) {
    let g = ctx.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function SRC_path(points, f, w = 0, b = SRC_ink) {
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    if (f) {
      ctx.closePath();
      ctx.fillStyle = f;
      ctx.fill();
    }
    if (w) {
      ctx.lineWidth = w;
      ctx.strokeStyle = b;
      ctx.stroke();
    }
  }
  function SRC_line(p, b, w = 2) {
    SRC_path(p, null, w, b);
  }
  function SRC_box(x, y, w, h, f, r = 2) {
    ctx.fillStyle = f;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }
  function SRC_oval(x, y, w, h, f) {
    ctx.fillStyle = f;
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, 7);
    ctx.fill();
  }
  function SRC_ring(x, y, r, f, w = 2, h = r) {
    ctx.strokeStyle = f;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.ellipse(x, y, r, h, 0, 0, 7);
    ctx.stroke();
  }
  function SRC_glow(x, y, r, f) {
    let g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, f);
    g.addColorStop(1, f.slice(0, 7) + '00');
    SRC_oval(x, y, r, r, g);
  }
  function SRC_shell(x, y, a, s, type) {
    SRC_at(x, y, a, s, () => {
      if (type === 'banana') {
        SRC_path([-18, -9, -4, 0, 9, 0, 18, -9, 14, 4, 5, 10, -7, 9, -15, 3], SRC_gold, 2);
        SRC_line([-13, -2, 0, 5, 12, 1], SRC_white);
        return;
      }
      if (type === 'rocket') {
        SRC_path([-8, -6, -24, -14, -20, 0, -24, 14, -8, 6], SRC_pink, 2);
        SRC_box(-20, -6, 20, 12, SRC_white);
        SRC_line([-20, 0, -42 - 6 * Math.sin(SRC_T * 88), 0], SRC_gold, 6);
      }
      SRC_path([-14, -8, -6, -11, 8, -7, 18, 0, 8, 7, -6, 11, -14, 8, -17, 0], SRC_grad(-11, 22, SRC_white, SRC_mint, '#3fa955'), 2, '#205742');
      SRC_oval(-5, 0, 7, 7, '#974522');
      SRC_oval(-7, -2, 3, 2, SRC_gold);
    });
  }
  function SRC_burst(x, y, u, s) {
    if (u < 0 || u > 1.35) return;
    SRC_at(x, y, 0, s, () => {
      let a = SRC_cl(u / 1.35),
        r = SRC_ease(u * 4);
      for (let i = 0; i < 24; i++) {
        let h = i * 2.399,
          d = (12 + i % 7 * 8) * r,
          xx = Math.cos(h) * d + u * 18,
          yy = Math.sin(h) * d * .65 - u * (35 + i % 5 * 12),
          rr = (12 + i % 6 * 4) * (0.25 + r);
        let g = ctx.createRadialGradient(xx, yy, 0, xx, yy, rr);
        g.addColorStop(0, `rgba(87,78,78,${.32 * (1 - a)})`);
        g.addColorStop(.55, `rgba(55,49,53,${.24 * (1 - a)})`);
        g.addColorStop(1, 'rgba(25,23,25,0)');
        SRC_oval(xx, yy, rr, rr, g);
      }
      if (u < .48) {
        let f = 1 - u / .48;
        for (let i = 0; i < 15; i++) {
          let h = i * 2.399,
            d = (8 + i % 5 * 7) * r;
          SRC_glow(Math.cos(h) * d, Math.sin(h) * d * .7, (16 + i % 4 * 7) * f, i % 3 ? '#ff9b48' : '#fff0b4');
        }
        SRC_glow(0, 0, 45 * f, '#fff6dc');
      }
      for (let i = 0; i < 25; i++) {
        let h = i * 2.399,
          v = 55 + i % 9 * 15,
          xx = Math.cos(h) * v * u,
          yy = Math.sin(h) * v * u + 95 * u * u;
        ctx.globalAlpha = 1 - a;
        SRC_line([xx, yy, xx - Math.cos(h) * v * .045, yy - Math.sin(h) * v * .045], i % 4 ? '#e8a66b' : '#fff0b8', 1.5);
      }
      ctx.globalAlpha = 1;
    });
  }
  function SRC_armor(p, y, h) {
    SRC_path(p, SRC_grad(y, h, '#fff1e9', '#dca6b4', '#b46f86', '#633e50', '#2b2931'), 1, '#24242b');
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.closePath();
    ctx.clip();
    let xs = p.filter((_, i) => i % 2 === 0),
      a = Math.min(...xs),
      b = Math.max(...xs);
    for (let x = a + 9; x < b; x += 23) {
      SRC_line([x, y + 2, x - 4, y + h - 2], '#392c3a66', .8);
      SRC_oval(x + 3, y + 4, 1.2, 1.2, '#e8d9d1');
    }
    SRC_line([a, y + 2, b, y + 2], '#fff5e7aa', 1);
    ctx.restore();
  }
  // Ultra-realistic side-profile handguns (M85 / Glock 17 / SIG 1911 / Desert Eagle).
  // Shared anchors: grip origin (0,0) = top of grip at Pen Ah's flipper,
  // muzzle tip x=57 (scaled per tier), barrel centreline y~-6.
  function SRC_pistolArt(tier) {
    const edge = '#17181d';
    const steel = SRC_grad(-20, 42, '#f2f4f7', '#b9bec8', '#6d7480', '#33373f', '#8b919c', '#22252b');
    const steelDark = SRC_grad(-20, 42, '#c9ccd2', '#767c87', '#3a3f47', '#1e2127', '#565c66');
    const polymer = SRC_grad(-16, 54, '#5a5e66', '#33363d', '#1b1d22', '#2c2f36');
    const rubber = SRC_grad(0, 40, '#4a4d54', '#26282e', '#141519', '#33363d');
    const wood = SRC_grad(0, 40, '#a9743f', '#7c4f27', '#54331a', '#8a5a30');
    const pink = SRC_grad(-18, 30, '#ffe6f0', '#f3a9c7', '#c06a8f', '#7c3f5c');
    const P = (pts, f, w) => SRC_path(pts, f, w == null ? .9 : w, edge);
    const R = (x, y, w, h, f, r) => SRC_box(x, y, w, h, f, r == null ? 1.5 : r);
    const L = (pts, c, w) => SRC_line(pts, c, w || 1);
    const O = (x, y, rx, ry, f) => SRC_oval(x, y, rx, ry, f);
    const T = (txt, x, y, size, c) => {
      ctx.save();
      ctx.fillStyle = c || 'rgba(230,235,242,.75)';
      ctx.font = '700 ' + size + 'px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(txt, x, y);
      ctx.restore();
    };
    const screw = (x, y, r) => {
      O(x, y, r, r, steel);
      L([x - r * .7, y, x + r * .7, y], edge, .8);
    };
    const serr = (x0, y0, n, dx, dy, c) => {
      for (let i = 0; i < n; i++) L([x0 + i * dx, y0, x0 + i * dx - 2, y0 + dy], c || 'rgba(10,10,14,.65)', 1.6);
    };
    const stipple = (x0, y0, w, h) => {
      for (let j = 0; j < h; j += 2.4) for (let i = 0; i < w; i += 2.4) O(x0 + i - j / 2.4 % 2 * 1.2, y0 + j, .55, .55, (i + j) % 5 ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.16)');
    };
    const guard = (x, y, w, h) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w, y - 1, x + w, y + h * .45);
      ctx.quadraticCurveTo(x + w, y + h, x - 2, y + h);
      ctx.strokeStyle = edge;
      ctx.lineWidth = 4.6;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };
    const trigger = (x, y) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 3, y + 6, x, y + 11);
      ctx.strokeStyle = '#101116';
      ctx.lineWidth = 3;
      ctx.stroke();
    };
    if (tier === 0) {
      /* Taurus M85 snub revolver — smallest, blued steel, rubber boot grip */
      P([-8, 4, 10, 6, 8, 20, 2, 36, -11, 37, -17, 30, -15, 14], rubber); // grip
      P([-9, 10, 6, 12, 3, 31, -9, 32, -13, 27], SRC_grad(8, 26, '#55585f', '#2a2c32', '#17181c'));
      stipple(-11, 15, 13, 15);
      L([-14, 34, 3, 36], 'rgba(255,255,255,.25)', 1.4);
      P([-14, -4, -6, -8, -2, -2, -8, 4, -14, 2], steelDark); // hammer spur
      L([-13, -6, -6, -3], 'rgba(255,255,255,.5)', 1);
      P([-12, -9, 4, -11, 6, -2, -6, 4, -13, 0], steelDark); // frame top
      guard(10, 6, 16, 13);
      trigger(15, 7);
      R(2, -15, 24, 23, steel, 6); // cylinder
      R(4, -13, 20, 19, SRC_grad(-13, 19, '#eef0f4', '#a7adb8', '#59606b', '#2e323a'), 5);
      for (let j = 0; j < 3; j++) {
        R(7, -10 + j * 6.4, 14, 3.6, SRC_grad(-10 + j * 6.4, 4, '#454b55', '#14161b', '#6a707b'), 1.6);
        L([8, -9 + j * 6.4, 20, -9 + j * 6.4], 'rgba(255,255,255,.55)', .7);
      } // flutes
      O(14, -3.5, 2.6, 2.6, steelDark);
      O(14, -3.5, 1.1, 1.1, edge); // ratchet
      R(-3, -6, 6, 5, steelDark, 1.5); // cylinder release
      P([24, -14, 57, -13, 57, -3, 26, -2], steel); // short barrel
      L([26, -12.4, 56, -11.6], 'rgba(255,255,255,.75)', 1.4);
      P([26, -2, 52, -2, 49, 3, 28, 3], steelDark); // underlug
      R(30, 0, 20, 2.6, steelDark, 1);
      O(52, 1.3, 1.8, 1.8, steel); // ejector rod
      P([49, -17, 54, -17, 55, -13, 50, -13], steelDark); // front sight
      R(55, -12, 2, 9, '#101116', .5); // muzzle face
      T('M85', 31, -5, 5.5, 'rgba(20,22,28,.8)');
      T('.38 SPL', 40, -5, 4, 'rgba(20,22,28,.65)');
      screw(-6, 16, 1.8);
      L([-12, -9, 2, -10], 'rgba(255,255,255,.5)', 1);
    } else if (tier === 1) {
      /* Glock 17 — squared polymer frame, matte slide */
      P([-11, 1, 15, 3, 10, 13, 3, 36, -14, 34, -13, 12], polymer); // grip
      stipple(-10, 13, 15, 17);
      L([-13, 33, 4, 35], 'rgba(255,255,255,.22)', 1.6);
      R(-15, 33, 21, 4, polymer, 1); // mag baseplate
      P([-13, -2, 34, -2, 34, 5, 16, 8, -11, 6], polymer); // frame
      for (let i = 0; i < 4; i++) L([22 + i * 3.4, 0, 22 + i * 3.4, 5], 'rgba(0,0,0,.55)', 1.4); // rail slots
      guard(13, 5, 19, 14);
      trigger(19, 6);
      L([19, 8, 19, 14], '#0c0d10', 1.4); // trigger safety
      P([-14, -16, 54, -16, 57, -12, 57, -2, -14, -2], steelDark); // slide
      L([-13, -14.6, 53, -14.6], 'rgba(255,255,255,.65)', 1.3);
      serr(-10, -14, 6, 3, 10);
      serr(40, -14, 5, 3, 10); // slide serrations
      R(14, -13, 17, 7, '#14161b', 1);
      R(16, -12, 12, 5, steel, 1); // ejection port/barrel hood
      T('9x19', 19, -7.5, 4.6, 'rgba(20,22,28,.85)');
      T('GLOCK 17', -6, -7, 5.2, 'rgba(235,238,244,.8)');
      P([48, -19, 52, -19, 52, -16, 48, -16], steelDark);
      O(50, -17.6, 1, 1, '#fff'); // front sight
      R(-15, -19, 7, 4, steelDark, 1); // rear sight
      R(55, -11, 2, 8, '#0e0f13', .5); // muzzle
      L([-12, -1, 30, -1], 'rgba(243,169,199,.85)', 1.6); // pink accent line
      screw(-5, 9, 1.6);
    } else if (tier === 2) {
      /* SIG Sauer 1911 — steel, beavertail, wood grip panels */
      P([-12, 1, 14, 3, 11, 14, 6, 37, -13, 35, -13, 11], steelDark); // grip frame
      P([-9, 9, 9, 11, 5, 32, -10, 31], wood); // wood panel
      for (let j = 0; j < 7; j++) L([-8 + j * 1.2, 13 + j * 2.6, 6 - j * .4, 12 + j * 2.6], 'rgba(40,20,8,.45)', .8);
      screw(-3, 15, 1.9);
      screw(-2, 27, 1.9);
      R(-14, 34, 22, 3.6, steelDark, 1); // mag base
      P([-13, -3, -21, -6, -19, -11, -10, -8], steel); // beavertail
      P([-11, -9, -17, -18, -12, -20, -6, -11], steelDark); // cocked hammer
      serr(-15, -17, 3, 2.4, 4, 'rgba(255,255,255,.4)');
      P([-14, -2, 36, -2, 36, 6, 15, 8, -12, 6], steel); // frame
      guard(13, 5, 18, 14);
      trigger(18, 6);
      R(-2, -5, 9, 4, steelDark, 1.4); // thumb safety
      O(8, 1, 2, 2, steelDark); // slide stop pin
      P([-15, -16, 52, -16, 57, -11, 57, -2, -15, -2], steel); // slide
      L([-14, -14.6, 51, -14.6], 'rgba(255,255,255,.8)', 1.4);
      serr(-11, -14, 6, 3, 10);
      serr(38, -14, 6, 3, 10);
      R(13, -13, 18, 7, '#14161b', 1);
      R(15, -12, 13, 5, steelDark, 1);
      T('.45 ACP', 17, -7.5, 4.4, 'rgba(235,238,244,.85)');
      T('SIG 1911', -7, -7, 5.2, 'rgba(25,27,34,.85)');
      P([48, -19, 52, -19, 52, -16, 48, -16], steelDark);
      O(50, -17.6, 1, 1, '#fff');
      R(-16, -19, 7, 4, steelDark, 1);
      R(55, -11, 2, 8, '#0e0f13', .5);
      L([-13, -1, 32, -1], 'rgba(243,169,199,.8)', 1.4);
    } else {
      /* Desert Eagle — massive triangular slide/barrel, .50 AE */
      P([-15, 1, 18, 3, 13, 15, 8, 40, -15, 38, -15, 11], steelDark); // large grip
      P([-11, 9, 11, 11, 7, 35, -12, 34], rubber);
      stipple(-9, 14, 15, 16);
      screw(-2, 17, 2);
      screw(-1, 29, 2);
      R(-16, 37, 25, 4, steelDark, 1);
      P([-14, -4, -21, -7, -19, -12, -9, -8], steel); // beavertail
      P([-12, -10, -18, -19, -13, -21, -6, -12], steelDark); // hammer
      P([-15, -2, 38, -2, 38, 7, 16, 9, -13, 6], steel); // frame
      P([13, 5, 34, 5, 36, 12, 31, 19, 15, 19, 12, 12], steelDark); // squared guard
      trigger(20, 6);
      R(-3, -6, 10, 4.4, steelDark, 1.4);
      O(9, 1.5, 2.2, 2.2, steelDark);
      P([-17, -19, 30, -19, 57, -12, 57, 1, 40, 4, -17, 3], steel); // massive slide
      P([28, -19, 57, -12, 57, -4, 34, -8], SRC_grad(-19, 15, '#f4f6f9', '#aeb4bf', '#565d68', '#2c3038')); // triangular barrel
      L([-16, -17.4, 29, -17.4], 'rgba(255,255,255,.85)', 1.5);
      L([31, -17, 55, -11], 'rgba(255,255,255,.7)', 1.3);
      serr(-13, -16, 7, 3.2, 13); // cocking serrations
      R(8, -15, 20, 8, '#14161b', 1);
      R(10, -14, 15, 6, steelDark, 1); // ejection port
      T('.50 AE', 13, -8.6, 5, 'rgba(235,238,244,.9)');
      T('DESERT EAGLE', -12, -5, 5.4, 'rgba(25,27,34,.9)');
      for (let i = 0; i < 3; i++) R(44 + i * 4.4, -13.5 + i * 1.1, 2.6, 5, '#14161b', .8); // muzzle brake ports
      P([49, -21, 54, -21, 54, -17, 49, -16], steelDark);
      O(51.5, -19, 1.1, 1.1, '#fff');
      R(-18, -22, 8, 4.4, steelDark, 1); // rear sight
      R(55, -11, 2.4, 11, '#0c0d11', .5);
      O(56, -5.5, 1.6, 2.6, '#000'); // muzzle bore
      L([-14, 0, 34, 0], 'rgba(243,169,199,.85)', 1.6);
    }
  }
  const SRC_pistolScale = () => [.289, .355, .377, .441, .416][SRC_TIER] ?? .35; /* fallback scaled to real-life sprite widths */
  /* Ultra-realistic SMGs, same standard as handguns. Origin = grip top at
     flipper; per-tier scale/muzzle: UZI 64x0.82, MP5 88x0.86, P90 80x0.88. */
  const SRC_smgTier = () => SRC_TIER; /* skill tier: UZI/MP5/MP7/P90/Kriss Vector */
  const SRC_smgNames = ["UZI", "MP5", "MP7", "P90", "Kriss Vector"];
  const SRC_smgScale = () => [0.898, 0.811, 0.833, 0.664, 0.912][SRC_smgTier()]; /* fallback scaled to real-life sprite widths */
  const SRC_smgMuzzle = () => [64, 88, 78, 80, 92][SRC_smgTier()] * SRC_smgScale();
  function SRC_smgArt() {
    const edge = '#14151a';
    const steel = SRC_grad(-22, 44, '#f2f4f7', '#b9bec8', '#6d7480', '#33373f', '#8b919c', '#22252b');
    const steelDark = SRC_grad(-22, 44, '#c9ccd2', '#767c87', '#3a3f47', '#1e2127', '#565c66');
    const blued = SRC_grad(-20, 40, '#8d97a8', '#4c5566', '#272d3a', '#171c26', '#3d4657'); /* worn blued */
    const matte = SRC_grad(-20, 42, '#6d7076', '#3a3d43', '#1d1f24', '#2b2e34'); /* matte black */
    const polymer = SRC_grad(-18, 56, '#5a5e66', '#33363d', '#1b1d22', '#2c2f36');
    const rubber = SRC_grad(0, 44, '#4a4d54', '#26282e', '#141519', '#33363d');
    const brass = SRC_grad(-26, 10, '#f4d98a', '#c49a3f', '#7c5a1e');
    const P = (pts, f, w) => SRC_path(pts, f, w == null ? .9 : w, edge);
    const R = (x, y, w, h, f, r) => SRC_box(x, y, w, h, f, r == null ? 1.5 : r);
    const L = (pts, c, w) => SRC_line(pts, c, w || 1);
    const O = (x, y, rx, ry, f) => SRC_oval(x, y, rx, ry, f);
    const T = (txt, x, y, size, c) => {
      ctx.save();
      ctx.fillStyle = c || 'rgba(230,235,242,.75)';
      ctx.font = '700 ' + size + 'px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(txt, x, y);
      ctx.restore();
    };
    const screw = (x, y, r) => {
      O(x, y, r, r, steel);
      L([x - r * .7, y, x + r * .7, y], edge, .8);
    };
    const stipple = (x0, y0, w, h) => {
      for (let j = 0; j < h; j += 2.4) for (let i = 0; i < w; i += 2.4) O(x0 + i - j / 2.4 % 2 * 1.2, y0 + j, .55, .55, (i + j) % 5 ? 'rgba(0,0,0,.5)' : 'rgba(255,255,255,.16)');
    };
    const guard = (x, y, w, h) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w, y - 1, x + w, y + h * .45);
      ctx.quadraticCurveTo(x + w, y + h, x - 2, y + h);
      ctx.strokeStyle = edge;
      ctx.lineWidth = 4.4;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.3)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    };
    const trigger = (x, y) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 3, y + 6, x, y + 11);
      ctx.strokeStyle = '#101116';
      ctx.lineWidth = 3;
      ctx.stroke();
    };
    const ring = (x, y, r, c, w) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 7);
      ctx.strokeStyle = c;
      ctx.lineWidth = w || 2.4;
      ctx.stroke();
    };
    const wear = (x0, y0, n, dx) => {
      for (let i = 0; i < n; i++) L([x0 + i * dx, y0 + i * 7 % 9, x0 + i * dx + 5, y0 + i * 7 % 9 - 1], 'rgba(220,228,240,.35)', .7);
    };
    if (SRC_smgTier() === 0) {
      /* UZI — boxy stamped receiver, mag through grip, folding stock extended */
      L([-34, -11, -57, -14], steelDark, 4.6);
      L([-34, 0, -57, 4], steelDark, 4.2); // stock struts
      L([-34, -12.4, -57, -15.2], 'rgba(255,255,255,.45)', 1.1);
      P([-62, -17, -56, -17, -55, 9, -61, 9], polymer);
      stipple(-60, -13, 4, 18); // butt plate
      O(-34, -6, 3.4, 3.4, steelDark);
      screw(-34, -6, 1.6); // stock hinge
      P([-7, 0, 11, 0, 9, 27, -5, 27], rubber);
      stipple(-4, 8, 11, 16); // grip
      P([-8, 2, -4, 2, -4, 20, -8, 18], steelDark); // grip safety
      R(-3, 25, 9, 19, steelDark, 1); // magazine through grip
      for (let i = 0; i < 4; i++) L([-2, 29 + i * 4, 5, 29 + i * 4], 'rgba(0,0,0,.55)', 1.2);
      R(-4, 43, 11, 3.4, polymer, 1); // mag baseplate
      guard(11, 3, 17, 14);
      trigger(17, 4);
      P([16, 2, 40, 2, 38, 14, 19, 14], polymer); // front handguard
      for (let i = 0; i < 5; i++) L([21 + i * 4, 4, 21 + i * 4, 12], 'rgba(0,0,0,.5)', 1.5);
      P([-37, -16, 40, -16, 42, -12, 42, 3, -37, 3], blued); // receiver
      R(-35, -19, 74, 4, steelDark, 1.4); // top cover
      L([-35, -17.6, 38, -17.6], 'rgba(255,255,255,.55)', 1.1);
      for (let i = 0; i < 7; i++) L([-30 + i * 9, -14, -30 + i * 9, 0], 'rgba(10,12,18,.4)', 1.6); // receiver ribs
      wear(-32, -13, 6, 11); // worn bluing
      R(-4, -12.5, 19, 7.5, '#10131a', 1);
      R(-1, -11.5, 12, 5, steelDark, 1); // ejection port/bolt
      R(4, -24, 17, 5, steelDark, 2);
      O(12, -21.5, 3.6, 2.6, rubber); // top cocking handle
      P([-33, -25, -27, -25, -27, -19, -33, -19], steelDark);
      O(-30, -22, 1.6, 1.6, '#0c0e13'); // rear aperture
      P([31, -24, 36, -24, 36, -18, 31, -18], steelDark);
      L([33.5, -23, 33.5, -19], '#dfe5ee', 1.6); // front post+ears
      R(40, -13.5, 11, 9.5, steelDark, 1.4); // barrel nut
      for (let i = 0; i < 4; i++) L([42 + i * 2.6, -13, 42 + i * 2.6, -4.5], 'rgba(0,0,0,.6)', 1.3); // knurling
      R(51, -12, 11, 6, steel, .8);
      L([51, -11, 62, -11], 'rgba(255,255,255,.7)', 1); // short barrel
      R(62, -12, 2, 6, '#0c0d11', .4);
      O(63, -9, 1, 1.9, '#000'); // muzzle/bore
      P([-12, -4, -2, -5, -1, -1, -11, 0], steelDark); // selector lever
      T('A R S', -15, 9, 4, 'rgba(235,238,244,.7)');
      T('UZI 9mm', 14, -5, 5.4, 'rgba(232,237,246,.85)');
      screw(-24, -6, 1.7);
      screw(24, 8, 1.5);
      L([-35, 1.6, 38, 1.6], 'rgba(243,169,199,.8)', 1.4); // pink accent
    } else if (SRC_smgTier() <= 2) {
      /* MP5 art; MP7 fallback until sprite loads */
      /* MP5 — tubular receiver, curved mag, diopter drum, fixed stock */
      P([-63, -14, -34, -12, -29, -1, -37, 9, -57, 13, -63, 7], polymer); // fixed stock
      L([-60, -11, -38, -9], 'rgba(255,255,255,.3)', 1.2);
      P([-67, -15, -63, -15, -62, 12, -66, 12], rubber);
      stipple(-65, -11, 3, 19); // butt pad
      R(-52, -4, 12, 3.4, '#101116', 1.6); // sling slot
      P([-9, 2, 11, 3, 5, 29, -11, 27], polymer);
      stipple(-7, 11, 12, 14); // grip
      R(-15, -3, 32, 9, matte, 2); // trigger group housing
      P([-8, 0, 3, -3, 5, 0, -6, 3], steelDark); // selector lever
      O(-11, 1, 1.1, 1.1, '#e8e8ec');
      O(-6, -1.4, 1.1, 1.1, '#e0455a');
      O(-1, -2.6, 1.1, 1.1, '#e0455a'); // pictograms
      guard(12, 5, 15, 13);
      trigger(17, 6);
      P([20, 3, 33, 3, 39, 19, 43, 37, 33, 40, 27, 22, 22, 14], steelDark); // curved 30rd mag
      for (let i = 0; i < 4; i++) L([25 + i * 2.2, 10 + i * 7, 35 + i * 2.2, 9 + i * 7], 'rgba(0,0,0,.55)', 1.4);
      L([24, 6, 30, 24, 34, 37], 'rgba(255,255,255,.4)', 1.1);
      P([32, 38, 44, 35, 45, 40, 34, 43], polymer); // mag baseplate
      R(-37, -17, 74, 13, matte, 6); // tubular receiver
      L([-34, -15.4, 34, -15.4], 'rgba(255,255,255,.5)', 1.3);
      L([-34, -6, 34, -6], 'rgba(0,0,0,.45)', 1.2);
      R(28, -19.5, 38, 5, steelDark, 2.4); // cocking tube
      L([30, -18.2, 64, -18.2], 'rgba(255,255,255,.45)', 1);
      O(60, -19, 3.2, 3.2, rubber); // cocking handle knob
      R(-2, -14, 18, 6.5, '#101216', 1);
      R(1, -13, 11, 4.5, steelDark, 1); // ejection port/bolt
      P([33, -12, 70, -11, 72, -2, 68, 5, 36, 5, 32, -3], polymer); // slimline handguard
      for (let i = 0; i < 7; i++) L([39 + i * 4.6, -9, 38 + i * 4.6, 3], 'rgba(0,0,0,.55)', 1.7); // handguard ribs
      L([36, -10.4, 68, -9.6], 'rgba(255,255,255,.35)', 1);
      R(70, -13, 15, 6, steel, .8);
      L([70, -11.8, 85, -11.8], 'rgba(255,255,255,.65)', 1); // barrel
      R(84, -14, 4, 8, steelDark, .8);
      L([86, -14, 86, -6], 'rgba(0,0,0,.6)', 1.2); // tri-lug muzzle
      O(87, -10, 1, 2, '#000'); // bore
      O(-27, -21, 6, 6, steelDark);
      O(-27, -21, 2.6, 2.6, '#0c0e13'); // diopter drum
      for (let i = 0; i < 4; i++) O(-27 + Math.cos(i * 1.57) * 4.4, -21 + Math.sin(i * 1.57) * 4.4, .9, .9, '#dfe5ee');
      ring(65, -20, 6.4, steelDark, 2.6);
      L([65, -25, 65, -14], '#dfe5ee', 1.7); // hooded front post
      T('MP5 9x19', -32, -8, 5.2, 'rgba(235,238,244,.85)');
      screw(-18, -10, 1.6);
      screw(14, -10, 1.5);
      O(30, 1, 1.8, 1.8, steelDark); // pins
      L([-35, -4.6, 30, -4.6], 'rgba(243,169,199,.75)', 1.3); // pink accent
    } else {
      /* P90 — bullpup polymer shell, top translucent mag, reflex sight */
      P([-57, -13, 42, -15, 61, -8, 63, 6, 52, 16, 29, 18, 21, 31, 3, 31, -5, 18, -43, 18, -56, 9], polymer); // shell
      L([-52, -10.5, 44, -12.5], 'rgba(255,255,255,.4)', 1.4);
      P([-59, -12, -55, -13, -54, 12, -58, 10], rubber);
      stipple(-57, -8, 3, 15); // butt pad
      L([-44, -4, -44, 14], 'rgba(0,0,0,.45)', 1.6);
      L([24, -8, 24, 14], 'rgba(0,0,0,.4)', 1.4); // panel seams
      O(4, 13, 10.5, 7, '#000');
      ring(4, 13, 8.6, 'rgba(255,255,255,.22)', 1.1); // rear thumbhole
      P([33, 13, 49, 13, 47, 33, 37, 33], polymer);
      stipple(38, 20, 8, 10); // front grip
      O(41, 21, 5.6, 6.4, '#000'); // front thumbhole
      guard(14, 8, 15, 12);
      trigger(19, 9);
      O(10, 4, 3, 3, steelDark);
      L([10, 4, 13, 2], '#e8e8ec', 1.4); // selector dial
      R(4, 16.5, 15, 4, '#0e0f13', 1.4); // downward ejection port
      R(-41, -26, 90, 10.5, 'rgba(168,208,224,.34)', 3); // translucent top magazine
      for (let i = 0; i < 11; i++) {
        const x = -35 + i * 7.6; // visible rounds
        P([x, -17.5, x + 4.6, -17.5, x + 6, -21, x + 1.4, -21], brass, .4);
        O(x + 3.4, -22.6, 1.5, 1.6, brass);
      }
      for (let i = 0; i < 12; i++) L([-38 + i * 7.6, -25.4, -38 + i * 7.6, -16.2], 'rgba(230,244,250,.4)', 1); // mag ribs
      L([-40, -24.8, 48, -24.8], 'rgba(255,255,255,.65)', 1.2);
      P([40, -27, 50, -27, 52, -20, 44, -16, 40, -19], steelDark); // feed tower
      P([14, -35, 38, -35, 43, -26, 18, -26], matte); // reflex sight housing
      R(36, -33.4, 5, 6, 'rgba(140,230,240,.85)', 1); // lens
      O(24, -30, 3, 3, steelDark);
      screw(24, -30, 1.4); // adjustment knob
      T('REFLEX', 16, -28, 3.8, 'rgba(235,238,244,.65)');
      R(60, -11, 15, 6, steel, .8);
      L([60, -9.8, 75, -9.8], 'rgba(255,255,255,.6)', 1); // short barrel
      R(73, -13, 7, 10, steelDark, 1); // flash hider
      for (let i = 0; i < 3; i++) R(74.6 + i * 2.2, -12, 1.3, 8, '#0c0d11', .5); // hider slots
      O(79, -8, 1, 2, '#000'); // bore
      P([50, -14, 58, -14, 58, -8, 50, -8], steelDark); // charging handle
      T('P90 5.7x28', -38, -6, 5.4, 'rgba(235,238,244,.88)');
      screw(-48, 2, 1.7);
      screw(-16, 10, 1.6);
      screw(30, -2, 1.5);
      L([-50, 15.4, 26, 15.4], 'rgba(243,169,199,.85)', 1.5); // pink accent
    }
  }
  function SRC_gun(x, y, id, recoil, angle = 0) {
    if (id === 1) {
      const t = SRC_smgTier(),
        sp = SMG_SPRITES[t],
        im = SMG_IMGS[t];
      if (im && im.complete && im.naturalWidth) SRC_at(x - recoil, y, angle, 1, () => ctx.drawImage(im, -sp.gx * sp.w, -sp.gy * sp.h, sp.w, sp.h));else SRC_at(x - recoil, y, angle, SRC_smgScale(), SRC_smgArt); /* procedural fallback until sprite loads */
      return x + SMG_MUZZLE[t].len - recoil;
    }
    if (id === 0) {
      const sp = PISTOL_SPRITES[SRC_TIER],
        im = PISTOL_IMGS[SRC_TIER];
      if (im && im.complete && im.naturalWidth) SRC_at(x - recoil, y, angle, 1, () => ctx.drawImage(im, -sp.gx * sp.w, -sp.gy * sp.h, sp.w, sp.h));else SRC_at(x - recoil, y, angle, SRC_pistolScale(), () => SRC_pistolArt(Math.min(SRC_TIER, 3))); /* procedural fallback (Alien->Deagle art) until sprite loads */
      return x + PISTOL_MUZZLE[SRC_TIER].len - recoil;
    }
    if (id === 2) {
      const ri = Math.max(0, Math.min(3, SRC_TIER - 1)),
        sp = RIFLE_SPRITES[ri],
        im = RIFLE_IMGS[ri];
      if (im && im.complete && im.naturalWidth) {
        SRC_at(x - recoil, y, angle, 1, () => ctx.drawImage(im, -sp.gx * sp.w, -sp.gy * sp.h, sp.w, sp.h));
        return x + RIFLE_MUZZLE[ri].len - recoil;
      }
      /* procedural AR fallback until sprite loads (falls through) */
    }
    if (id === 9) {
      const ri = Math.max(0, Math.min(3, SRC_TIER - 1)),
        sp = ROCKET_SPRITES[ri],
        im = ROCKET_IMGS[ri];
      if (im && im.complete && im.naturalWidth) {
        SRC_at(x - recoil, y, angle, 1, () => ctx.drawImage(im, -sp.gx * sp.w, -sp.gy * sp.h, sp.w, sp.h));
        return x + ROCKET_MUZZLE[ri].len - recoil;
      }
      id = 3; /* procedural rocket fallback until sprite loads */
    }
    let len = [57, 83, 116, 126, 122, 161, 169, 180, 193][id];
    SRC_at(x - recoil, y, angle, 1, () => {
      if (id > 0) SRC_armor([-39, -9, -7, -5, 3, 6, -22, 10, -39, 20], -9, 29);
      SRC_path([0, 0, 17, 2, 8, 29, -7, 27], SRC_ink);
      SRC_line([2, 9, 0, 23], SRC_pink, 6);
      if (id === 1 || id === 2 || id > 4) SRC_armor([29, 0, 46, 0, 53, 30, 36, 33], 0, 32);
      SRC_box(20, -6, len - 20, 12, SRC_ink);
      SRC_box(len - 20, -9, 20, 18, SRC_rose);
      SRC_box(len - 18, -6, 16, 4, SRC_white);
      let m = id === 0 ? 53 : id === 1 ? 64 : len * .68;
      SRC_armor([-8, -11, m - 9, -11, m, -5, m - 6, 9, -8, 9], -11, 20);
      SRC_box(0, -7, 20, 11, SRC_white);
      SRC_box(3, -5, 10, 7, SRC_gold);
      for (let j = 28; j < m - 7; j += 8) SRC_line([j, -6, j - 3, 3], SRC_ink, 3);
      if (id === 4) {
        SRC_box(49, 6, 49, 11, SRC_Q ? SRC_ink : '#96512e');
        SRC_box(55, 7, 36, 4, SRC_gold);
      }
      if (id >= 5 || id === 2) {
        SRC_box(10, -26, 48, 13, SRC_ink);
        SRC_box(16, -24, 32, 7, SRC_pink);
        SRC_box(53, -27, 7, 15, SRC_mint);
      }
      if (id === 3 || id === 7) {
        SRC_box(-34, -18, len + 28, 36, SRC_ink, 6);
        SRC_box(-29, -16, len + 18, 30, SRC_grad(-16, 30, SRC_white, SRC_pink, SRC_rose));
        for (let v of [-23, 4, len - 24]) SRC_box(v, -17, 9, 34, SRC_white);
        SRC_shell(57, 0, 0, .77);
      }
      if (id === 8 || id === 4 && SRC_Q >= 2) for (let d of [-1, 1]) {
        SRC_armor([53, d * 6, 77, d * 22, len, d * 14, len - 9, d * 6], -18, 36);
        SRC_line([78, d * 12, len - 9, d * 10], SRC_mint, 4);
      }
      if (SRC_L > 3) SRC_line([5, -10, m - 11, -10], SRC_gold, 3);
    });
    return x + len - recoil;
  }
  function SRC_aircraft(x, y, id, s = 1, tilt = 0) {
    SRC_at(x, y, tilt, s, () => {
      let heli = id < 3;
      if (id === 7) {
        SRC_armor([-126, 10, -120, -30, -100, -31, -69, -6, 32, -10, 57, -21, 84, -8, 134, 2, 68, 12], -31, 43);
        SRC_path([40, -10, 58, -19, 80, -9], SRC_ink);
        SRC_armor([-86, 36, -15, 0, 53, 0, -47, 36], 0, 36);
        SRC_line([-103, 2, -150, 2], SRC_gold, 7);
        SRC_glow(-132, 2, 19, SRC_gold);
        return;
      }
      if (id === 6) {
        SRC_armor([-147, -53, 114, 0, -147, 53, -106, 23, -121, 15, -80, 0, -121, -15, -106, -23], -53, 106);
        for (let d of [-1, 1]) {
          SRC_line([-113, d * 40, 76, 0, -48, d * 7], SRC_white, 3);
          SRC_line([-78, d * 14, 16, d * 6], SRC_ink, 7);
          SRC_glow(-80, d * 14, 20, SRC_gold);
        }
        SRC_path([12, 0, 40, -6, 63, 0, 40, 6], SRC_ink);
        return;
      }
      if (!heli) for (let d of [-1, 1]) {
        SRC_armor([45, 0, -35, d * 69, -63, d * 67, -20, 0], -68, 136);
        SRC_line([-43, d * 59, 7, d * 7], SRC_white, 4);
        if (id === 5) for (let i = 1; i <= 2; i++) {
          SRC_box(-i * 15, d * i * 25 - 6, 38, 12, SRC_pink);
          SRC_oval(38 - i * 15, d * i * 25, 2, 12 + 8 * Math.abs(Math.sin(SRC_T * 52)), SRC_white);
        }
      }
      SRC_armor([-30, -9, -126, -23, -143, -49, -153, -46, -145, -6, -38, 12], -36, 48);
      SRC_line([-130, -21, -64, -11], SRC_gold, 4);
      SRC_armor([-71, 0, -45, -23, 26, -26, 65, -17, 90, 4, 77, 18, 12, 26, -48, 19], -26, 52);
      SRC_path([25, -23, 59, -16, 81, 1, 28, -2], SRC_grad(-23, 25, '#8df5ff', '#343361', SRC_ink), 2);
      SRC_line([48, -19, 57, 0], SRC_white, 3);
      SRC_line([-53, 12, 70, 8], SRC_white, 4);
      for (let i = -38; i < 15; i += 13) SRC_box(i, -12, 9, 11, SRC_ink);
      SRC_shell(3, 12, 0, .56);
      if (heli) {
        SRC_line([0, -21, 0, -45], SRC_ink, 7);
        SRC_box(-31, -36, 56, 13, SRC_rose);
        SRC_oval(0, -46, 153, 8, '#ffffff46');
        SRC_line([-153 * Math.sin(SRC_T * 42), -46, 153 * Math.sin(SRC_T * 42), -46], SRC_white, 3);
        SRC_at(-143, -27, SRC_T * 39, 1, () => {
          SRC_line([-22, 0, 22, 0], SRC_white, 4);
          SRC_line([0, -22, 0, 22], SRC_gold, 4);
        });
        SRC_line([-27, 21, -34, 36, 61, 36, 74, 30], SRC_ink, 4);
        SRC_line([41, 21, 48, 36], SRC_ink, 4);
        if (id > 0) {
          SRC_armor([-27, 2, 23, 6, -4, 33, -55, 28], 2, 30);
          SRC_box(-49, 26, 62, 15, SRC_ink);
          for (let i = 0; i < 3; i++) SRC_oval(-33 + i * 15, 33, 5, 5, SRC_gold);
        }
        if (id === 2) {
          SRC_oval(75, 17, 12, 12, SRC_ink);
          SRC_oval(80, 17, 6, 6, SRC_mint);
          SRC_box(-9, -50, 18, 10, SRC_ink);
          SRC_oval(0, -56, 22, 7, SRC_pink);
          SRC_line([53, 24, 90, 39], SRC_ink, 7);
        }
      } else if (id === 3) SRC_oval(90, 0, 4, 48 * Math.abs(Math.cos(SRC_T * 35)), SRC_white);
      if (id === 4) {
        SRC_oval(70, 18, 10, 10, SRC_ink);
        SRC_oval(74, 18, 4, 4, SRC_mint);
        SRC_shell(-14, 32, 0, .8, 'rocket');
      }
      SRC_glow(-144, -35, 10, SRC_gold);
    });
  }
  function SRC_fleet() {
    let a = SRC_cl(SRC_T * 1.7) * SRC_cl((6 - SRC_T) * 1.5);
    ctx.save();
    ctx.globalAlpha = a;
    SRC_box(0, 0, 1200, 330, SRC_grad(0, 330, '#282653', '#995487', '#ffbb93'));
    SRC_glow(870, 186, 183, '#ffdd98');
    SRC_oval(870, 186, 62, 62, '#fff0cc');
    SRC_box(0, 280, 1200, 158, SRC_grad(280, 158, '#845884', '#1d2d53'));
    for (let i = 0; i < 220; i++) SRC_box((i * 79 + SRC_T * 26) % 1200, 281 + i * 47 % 142, 8 + i % 44, 2, i % 3 ? '#ffd9bc4a' : '#f59abf77');
    SRC_at(480, 276, 0, [.72, .96, 1.1, 1.18][SRC_Q], () => {
      SRC_armor([-384, -59, 390, -59, 316, 0, -348, 0], -59, 59);
      SRC_line([-359, -16, 326, -16], SRC_white, 6);
      for (let i = -310; i < 310; i += 27) SRC_oval(i, -40, 5, 4, SRC_ink);
      SRC_armor([-110, -60, -79, -119, 12, -119, 43, -60], -119, 59);
      SRC_box(-91, -109, 103, 16, SRC_ink);
      SRC_line([-57, -116, -57, -201], SRC_ink, 6);
      for (let i = 0; i < 3; i++) SRC_box(-100 + i * 8, -134 - 21 * i, 86 - i * 16, 6, SRC_white);
      SRC_oval(-57, -200, 12, 9, SRC_gold);
      if (SRC_Q < 2) for (let i = 0; i < (SRC_Q ? 4 : 2); i++) {
        let x = [103, 236, -185, -283][i];
        SRC_armor([x - 48, -60, x - 30, -92, x + 27, -92, x + 46, -60], -92, 32);
        for (let j = 0; j <= SRC_Q + 1; j++) SRC_line([x, -80 + j * 5, x + 93, -142 + j * 6], SRC_white, 5);
        let u = SRC_T - 1 - i * .28;
        if (u > 0 && u < .35) {
          SRC_glow(x + 93, -140, 89, SRC_gold);
          SRC_shell(x + 93 + u * 430, -140 - u * 575, -.9, 1.2);
        }
      } else {
        SRC_box(-405, -67, 833, 12, SRC_white);
        for (let i = 0; i < 4; i++) SRC_aircraft(56 + i * 88, -82, 7, .32);
      }
    });
    if (SRC_Q >= 2) for (let i = 0; i < 3; i++) {
      let u = SRC_T - .55 - i * 1.05;
      if (u > 0) SRC_aircraft(520 + u * 310, 180 - 116 * SRC_ease(u), 7, .56, -.16);
    }
    ctx.restore();
  }

  /* ---------- PenPen loaves (idle unchanged; weapons only while attacking) ---------- */
  function drawLoaf(kind, scale, bank) {
    /* Exact source sprites: 0=Ah Pen, 1=Pen Ah, 2=family, 3=family. */
    ctx.save();
    ctx.rotate(bank || 0);
    const conf = {
      penah: [1, 114 / 1.06],
      ahpen: [0, 95 / 1.02],
      fam2: [2, 73 / 0.78],
      fam3: [3, 95 / 0.95]
    }[kind] || [1, 108];
    if (kind === 'penah') ctx.scale(-1, 1); /* source sprite() flips Pen Ah */
    SRC_sprite(conf[0], 0, kind === 'penah' ? 0 : 42 * scale, conf[1] * scale); /* penah base on ground */
    ctx.restore();
  }
  /* ---------- detailed side-profile weapons, shared muzzle anchor ---------- */
  function steel(y0, y1) {
    return gradY(y0, y1, ['#e8eaef', '#9aa0ab', '#565d69', '#2c3038']);
  }
  function pinkMetal(y0, y1) {
    return gradY(y0, y1, ['#ffe3ee', '#f3a9c7', '#c06a8f', '#7c3f5c']);
  }
  function drawWeaponArt(kind, tier, w, rt) {
    if (kind === 'sniper') {
      /* generated sprite anchored at grip/flipper */
      const sp = SNIPER_SPRITES[tier - 1],
        im = SNIPER_IMGS[tier - 1];
      if (im && im.complete && im.naturalWidth) {
        let bolt = 0; /* bolt-action cycle nudge (Enfield/Kar98k) */
        if (w && w.boltAt) for (const bt of w.boltAt) {
          const u = (rt - bt) / 0.34;
          if (u > 0 && u < 1) bolt = -Math.sin(u * Math.PI) * 8;
        }
        ctx.drawImage(im, bolt - sp.gx * sp.w, -sp.gy * sp.h, sp.w, sp.h);
        return;
      }
    }
    if (kind === 'shotgun') {
      /* generated sprite anchored at grip/flipper */
      const sp = SHOTGUN_SPRITES[tier],
        im = SHOTGUN_IMGS[tier];
      if (im && im.complete && im.naturalWidth) {
        /* pump cycle: weapon nudges back then forward ~0.42-0.72s after cast */
        let pump = 0;
        if (w && SHOTGUN_ACTION[tier] === 'pump') {
          const u = (rt - w.t0 - 0.42) / 0.30;
          if (u > 0 && u < 1) pump = -Math.sin(u * Math.PI) * 7;
        }
        ctx.drawImage(im, pump - sp.gx * sp.w, -sp.gy * sp.h, sp.w, sp.h);
        return;
      }
    }
    /* Exact source gun() ids: 0 pistol,1 SMG,2 AR,3 rocket (C hop),9 launcher sprite (Z stage 4),4 shotgun,
       5-7 precision tiers, 8 railgun. */
    const id = {
      pistol: 0,
      smg: 1,
      ar: 2,
      rocket: 3,
      launcher: 9,
      shotgun: 4,
      precision: 5 + Math.min(tier, 2),
      rail: 8
    }[kind];
    SRC_TIER = tier;
    SRC_gun(0, 0, id == null ? 2 : id, 0, 0);
  }
  /* ---------- aircraft ---------- */
  function drawAircraft(a, rt) {
    const pos = aircraftPos(a, rt);
    if (pos.alpha <= 0) return;
    if (a.kind === 'skyfall') {
      /* generated realistic-anime aircraft sprite */
      const sp = PLANE_SPRITES[a.tier],
        im = PLANE_IMGS[a.tier];
      ctx.save();
      ctx.globalAlpha = pos.alpha;
      ctx.translate(pos.x, pos.y);
      ctx.scale(a.face, 1);
      ctx.rotate(pos.bank * a.face);
      if (a.tier >= 2) {
        /* subtle jet exhaust heat cone behind engines */
        const ex = (sp.exx - 0.5) * sp.w,
          ey = (sp.exy - 0.5) * sp.h;
        const fl = 46 + Math.sin(rt * 43) * 9;
        const g = ctx.createRadialGradient(ex, ey, 2, ex - fl, ey, fl + 10);
        g.addColorStop(0, 'rgba(255,220,180,.55)');
        g.addColorStop(0.45, 'rgba(255,160,90,.22)');
        g.addColorStop(1, 'rgba(255,140,80,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(ex, ey - 7);
        ctx.quadraticCurveTo(ex - fl, ey, ex, ey + 7);
        ctx.closePath();
        ctx.fill();
      }
      if (im && im.complete && im.naturalWidth) ctx.drawImage(im, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
      if (a.tier < 2) {
        /* propeller blur disc + blade sweep (Camel/P-51) */
        const hx = (sp.propx - 0.5) * sp.w,
          hy = (sp.propy - 0.5) * sp.h,
          pr2 = sp.h * 0.52;
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.beginPath();
        ctx.ellipse(hx, hy, 5, pr2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,243,248,0.5)';
        ctx.lineWidth = 2.6;
        const sweep = Math.sin(rt * 52) * pr2;
        ctx.beginPath();
        ctx.moveTo(hx, hy - sweep);
        ctx.lineTo(hx, hy + sweep);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if (a.kind === 'fleetjet') {
      /* generated F/A-18 sprite, exhaust cone */
      const sp = JET_SPRITE;
      ctx.save();
      ctx.globalAlpha = pos.alpha;
      ctx.translate(pos.x, pos.y);
      ctx.scale(a.face, 1);
      ctx.rotate(pos.bank * a.face);
      const ex = (sp.exx - 0.5) * sp.w,
        ey = (sp.exy - 0.5) * sp.h,
        fl = 52 + Math.sin(rt * 43) * 10;
      const g = ctx.createRadialGradient(ex, ey, 2, ex - fl, ey, fl + 10);
      g.addColorStop(0, 'rgba(255,220,180,.55)');
      g.addColorStop(0.45, 'rgba(255,160,90,.22)');
      g.addColorStop(1, 'rgba(255,140,80,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(ex, ey - 6);
      ctx.quadraticCurveTo(ex - fl, ey, ex, ey + 6);
      ctx.closePath();
      ctx.fill();
      if (JET_IMG.complete && JET_IMG.naturalWidth) ctx.drawImage(JET_IMG, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
      ctx.restore();
      return;
    }
    if (a.kind === 'xheli') {
      /* generated heli sprite, rotor blur overlay */
      const sp = HELI_SPRITES[a.tier],
        im = HELI_IMGS[a.tier];
      ctx.save();
      ctx.globalAlpha = pos.alpha;
      ctx.translate(pos.x, pos.y);
      ctx.scale(a.face, 1);
      ctx.rotate(pos.bank * a.face);
      if (im && im.complete && im.naturalWidth) ctx.drawImage(im, -sp.w / 2, -sp.h / 2, sp.w, sp.h);
      /* animated main-rotor blur disc + blade sweep at hub */
      const hx = (sp.hubx - 0.5) * sp.w,
        hy = (sp.huby - 0.5) * sp.h;
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath();
      ctx.ellipse(hx, hy, sp.w * 0.49, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,243,248,0.55)';
      ctx.lineWidth = 2.4;
      const sweep = Math.sin(rt * 46) * sp.w * 0.49;
      ctx.beginPath();
      ctx.moveTo(hx - sweep, hy);
      ctx.lineTo(hx + sweep, hy);
      ctx.stroke();
      ctx.restore();
      return;
    }
    SRC_sync(rt);
    const id = a.kind === 'heli' ? Math.min(a.tier, 2) : a.kind === 'prop' ? 3 : Math.min(4 + a.tier, 7);
    ctx.save();
    ctx.globalAlpha = pos.alpha;
    ctx.translate(pos.x, pos.y);
    ctx.scale(a.face * (a.scale || 1) * 0.78, (a.scale || 1) * 0.78);
    ctx.rotate(pos.bank * a.face);
    SRC_aircraft(0, 0, id, 1, 0);
    ctx.restore();
  }
  function drawSupply(rt, alpha) {
    for (const c of S.crates) {
      const idx = Math.max(0, Math.min(3, c.tier - 1)),
        sp = SUPPLY_SPRITES[idx],
        im = SUPPLY_IMGS[idx];
      const x = lerp(c.px, c.x, alpha == null ? 1 : alpha),
        y = lerp(c.py, c.y, alpha == null ? 1 : alpha);
      const fade = c.landed ? clamp(1 - (rt - c.landT - 1.9) / 0.7, 0, 1) : 1;
      if (fade <= 0) continue;
      ctx.save();
      ctx.globalAlpha = fade;
      ell(x, c.floor + 3, sp.w * 0.46, 6, 'rgba(255,255,255,.10)');
      if (!c.landed) {
        /* parachute canopy + rigging (procedural, pink/white) */
        const sway = Math.sin(rt * 1.7 + c.phase) * 0.06,
          cw = sp.w * 1.55,
          cy = y - sp.h - 58;
        ctx.save();
        ctx.translate(x, cy);
        ctx.rotate(sway);
        ctx.beginPath();
        ctx.moveTo(-cw / 2, 10);
        ctx.quadraticCurveTo(-cw * 0.28, -34, 0, -38);
        ctx.quadraticCurveTo(cw * 0.28, -34, cw / 2, 10);
        ctx.quadraticCurveTo(cw * 0.25, -2, 0, 4);
        ctx.quadraticCurveTo(-cw * 0.25, -2, -cw / 2, 10);
        ctx.closePath();
        ctx.fillStyle = '#f3a9c7';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-cw * 0.18, 2);
        ctx.quadraticCurveTo(0, -38, cw * 0.18, 2);
        ctx.quadraticCurveTo(0, -8, -cw * 0.18, 2);
        ctx.closePath();
        ctx.fillStyle = '#fff7fb';
        ctx.fill();
        ctx.restore();
        line(x - cw / 2 + 4, cy + 8, x - sp.w * 0.36, y - sp.h + 8, 'rgba(255,243,248,.75)', 1.6);
        line(x + cw / 2 - 4, cy + 8, x + sp.w * 0.36, y - sp.h + 8, 'rgba(255,243,248,.75)', 1.6);
        line(x, cy + 2, x, y - sp.h + 4, 'rgba(255,243,248,.55)', 1.4);
        if (c.tier >= 4 && c.floor - y < 190) {
          /* thruster flames */
          for (const ox of [-sp.w * 0.34, sp.w * 0.30]) {
            const fl = 26 + Math.sin(rt * 44 + ox) * 7;
            const g = ctx.createLinearGradient(x + ox, y, x + ox, y + fl);
            g.addColorStop(0, 'rgba(255,243,214,.95)');
            g.addColorStop(0.45, 'rgba(255,176,76,.75)');
            g.addColorStop(1, 'rgba(255,122,89,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(x + ox - 7, y - 2);
            ctx.lineTo(x + ox + 7, y - 2);
            ctx.lineTo(x + ox, y + fl);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
      const tilt = c.landed ? 0 : Math.sin(rt * 1.7 + c.phase) * 0.05;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      if (im && im.complete && im.naturalWidth) ctx.drawImage(im, -sp.w / 2, -sp.h, sp.w, sp.h);
      if (c.openT > 0 && rt - c.openT < 0.8) {
        /* lid pop sparkle */
        const u = (rt - c.openT) / 0.8;
        ctx.globalAlpha = fade * (1 - u);
        ctx.fillStyle = '#ffd34c';
        ctx.fillRect(-sp.w * 0.34, -sp.h - 6 - u * 16, sp.w * 0.68, 5);
      }
      ctx.restore();
      ctx.restore();
    }
    /* buff timer label + bar above Pen Ah */
    const a = S.supply;
    if (a && rt < a.until) {
      const remain = Math.max(0, a.until - rt),
        frac = clamp(remain / a.dur, 0, 1);
      const x = S.player.x,
        y = S.player.y - 128;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '800 14px system-ui';
      ctx.fillStyle = '#7ee787';
      ctx.fillText(skillDisplayName('S') + ' · ' + remain.toFixed(1) + 's', x, y);
      const bw = 104;
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.fillRect(x - bw / 2, y + 6, bw, 5);
      ctx.fillStyle = frac > 0.25 ? '#7ee787' : '#ff82b1';
      ctx.fillRect(x - bw / 2, y + 6, bw * frac, 5);
      ctx.restore();
    }
  }
  /* ---------- render (interpolated) ---------- */
  // Maintain sprite aspect on narrow screens while the horizon fills the inset.
  function bandRatio() {
    return Math.min(1.12, view.width * H / (view.height * W));
  }
  let sea;
  function drawFleetScenery(rt) {
    /* Horizon band (not full screen): sunset-sea strip with soft
       feathered edges into the black arena, ships on the band
       waterline, sun reflection on the water, and the other 8 PenPens
       (bigger) lined up on an elevated pier above the ship hulls,
       watching. Ulti centring (xxRome 2026-12-26): the band keeps the
       FLEET_BAND dimensions (1152x504) and internal offsets, but is
       centred on Pen Ah's cast position — centre x = fleet.cx, and her
       line (fleet.cy) divides its height 30/70 (top = cy - 0.70x504,
       bottom = cy + 0.30x504) instead of the old fixed screen rect. */
    const a = fleetAlpha(rt);
    if (a <= 0) return;
    const f0 = S.fleet;
    if (!f0) return;
    const B = {
        x0: f0.cx - (FLEET_BAND.x1 - FLEET_BAND.x0) / 2,
        x1: f0.cx + (FLEET_BAND.x1 - FLEET_BAND.x0) / 2,
        y0: f0.cy - (FLEET_BAND.y1 - FLEET_BAND.y0) * .7,
        y1: f0.cy + (FLEET_BAND.y1 - FLEET_BAND.y0) * .3,
        water: f0.cy - (FLEET_BAND.y1 - FLEET_BAND.y0) * .7 + (FLEET_BAND.water - FLEET_BAND.y0),
        pier: f0.cy - (FLEET_BAND.y1 - FLEET_BAND.y0) * .7 + (FLEET_BAND.pier - FLEET_BAND.y0)
      },
      bh = B.y1 - B.y0,
      bw = B.x1 - B.x0;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.rect(B.x0, B.y0, bw, bh);
    ctx.clip();
    const im = SRC_IMGS[5];
    if (im && im.naturalWidth) {
      const sc = Math.max(bw / im.naturalWidth, bh / im.naturalHeight);
      ctx.drawImage(im, B.x0 + (bw - im.naturalWidth * sc) / 2, B.y0 + (bh - im.naturalHeight * sc) / 2, im.naturalWidth * sc, im.naturalHeight * sc);
    } else {
      /* gradient sea/sky fallback inside the band */
      ctx.fillStyle = gradY(B.y0, B.water, ['#2b1b4d', '#7c2d5e', '#e86a5e', '#f7b267']);
      ctx.fillRect(B.x0, B.y0, bw, B.water - B.y0);
      ctx.fillStyle = gradY(B.water, B.y1, ['#b3546e', '#4a2b5e', '#1d1838']);
      ctx.fillRect(B.x0, B.water, bw, B.y1 - B.water);
    }
    /* sunset tint + sun glow/reflection column on the water */
    ctx.fillStyle = 'rgba(255,130,90,.10)';
    ctx.fillRect(B.x0, B.y0, bw, bh);
    const sunX = B.x0 + bw / 2; /* sun/reflection column on the band centre = her cast x (was fixed W*0.68) */
    const sg = ctx.createRadialGradient(sunX, B.water - 26, 6, sunX, B.water - 26, 170);
    sg.addColorStop(0, 'rgba(255,236,190,.80)');
    sg.addColorStop(0.3, 'rgba(255,180,110,.38)');
    sg.addColorStop(1, 'rgba(255,150,90,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(sunX - 190, B.y0, 380, bh);
    for (let i = 0; i < 12; i++) {
      /* reflection shimmer under the sun */
      const yy = B.water + 8 + i * 8.5,
        ww = 26 + i * 9 + i * 37 % 22;
      const xx = sunX + Math.sin(rt * 1.4 + i * 1.9) * 14;
      ell(xx, yy, ww, 2, 'rgba(255,205,160,' + (0.20 - 0.011 * i + 0.04 * Math.sin(rt * 1.6 + i)).toFixed(3) + ')');
    }
    for (let i = 0; i < 10; i++) {
      /* general sea shimmer, capped */
      const yy = B.water + 10 + i * 10,
        xx = B.x0 + (i * 173 + Math.sin(rt * 0.7 + i * 1.7) * 36) % bw;
      ell(xx, yy, 44 + i * 37 % 50, 2, 'rgba(255,205,160,' + (0.08 + 0.04 * Math.sin(rt * 1.3 + i)).toFixed(3) + ')');
    }
    /* elevated pier silhouette the PenPens stand on, above ship hulls */
    ctx.fillStyle = 'rgba(24,16,34,.88)';
    ctx.fillRect(B.x0, B.pier, bw, 9);
    for (let x = B.x0 + 26; x < B.x1; x += 86) ctx.fillRect(x, B.pier + 9, 7, B.water + 34 - B.pier);
    /* all other PenPens in the background: exact in-game sprites,
       small, slightly translucent/darker for depth, gentle bob */
    FLEET_PENPENS.forEach((sp, i) => {
      const img = FLEET_PENPEN_IMGS[i];
      if (!img || !img.complete || !img.naturalWidth) return;
      const x = B.x0 + 80 + i * ((bw - 160) / (FLEET_PENPENS.length - 1));
      const bob = Math.sin(rt * 1.7 + i * 1.35) * 1.8;
      ctx.save();
      ctx.globalAlpha = a * 0.86;
      const h = sp.h * bandRatio();
      ctx.drawImage(img, x - sp.w / 2, B.pier - h + bob, sp.w, h);
      ctx.restore();
    });
    ctx.restore();
    // Feather into the actual map on an isolated layer.
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    let fg = ctx.createLinearGradient(0, B.y0, 0, B.y0 + 64);
    fg.addColorStop(0, 'rgba(0,0,0,1)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(B.x0, B.y0, bw, 64);
    fg = ctx.createLinearGradient(0, B.y1 - 58, 0, B.y1);
    fg.addColorStop(0, 'rgba(0,0,0,0)');
    fg.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = fg;
    ctx.fillRect(B.x0, B.y1 - 58, bw, 58);
    fg = ctx.createLinearGradient(B.x0, 0, B.x0 + 56, 0);
    fg.addColorStop(0, 'rgba(0,0,0,1)');
    fg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fg;
    ctx.fillRect(B.x0, B.y0, 56, bh);
    fg = ctx.createLinearGradient(B.x1 - 56, 0, B.x1, 0);
    fg.addColorStop(0, 'rgba(0,0,0,0)');
    fg.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = fg;
    ctx.fillRect(B.x1 - 56, B.y0, 56, bh);
    ctx.restore();
  }
  function drawFleetShips(rt) {
    /* Fleet in background layer: translucent for depth, wake foam at
       waterline, slight bob. Ships sail in then drift forward. */
    const f = S.fleet;
    if (!f) return;
    for (const sh of f.ships) {
      const sp = SHIP_SPRITES[sh.kind],
        im = SHIP_IMGS[sh.kind],
        pp = shipPos(sh, rt);
      if (pp.alpha <= 0.01) continue;
      const w = sh.w,
        h = w * sp.h / sp.w * bandRatio();
      ctx.save();
      ctx.globalAlpha = pp.alpha;
      ctx.translate(pp.x, pp.y);
      ctx.scale(sh.face, 1);
      ell(0, -(1 - sp.water) * h + 4, w * 0.47, 7, 'rgba(255,235,225,.16)'); /* wake foam */
      ell(-w * 0.30, -(1 - sp.water) * h + 9, w * 0.20, 4.5, 'rgba(255,235,225,.10)');
      if (im && im.complete && im.naturalWidth) ctx.drawImage(im, -w / 2, -h, w, h);
      ctx.restore();
    }
  }
  function drawTelegraphs(rt) {
    for (const t of S.telegraphs) {
      const u = rt - t.t0;
      if (u < 0) continue;
      const fadeIn = easeOutCubic(u / 0.22),
        fadeOut = 1 - easeInCubic((u - (t.life - 0.35)) / 0.35);
      const a = clamp(Math.min(fadeIn, fadeOut), 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      if (t.kind === 'laser') {
        /* realistic designator: hair-thin faint beam + dot, no circle/cross */
        if (t.target) Object.assign(t, {
          x1: t.target.x,
          y1: dummyPoint(t.target).y
        });
        const p = S.player,
          pulse = 0.55 + 0.45 * Math.sin(rt * 26);
        line(p.x + p.face * GRIP.x, p.y + GRIP.y, t.x1, t.y1, 'rgba(255,70,90,' + (0.16 + 0.14 * pulse).toFixed(3) + ')', 1.1);
        ell(t.x1, t.y1, 2.6, 2.6, 'rgba(255,90,110,' + (0.55 + 0.4 * pulse).toFixed(3) + ')');
        ell(t.x1, t.y1, 6.5, 6.5, 'rgba(255,90,110,.16)');
      } else if (t.kind === 'reticle') {
        const conv = lerp(96, 46, easeOutCubic(u / 0.55)); /* brackets converge */
        const rot = rt * 1.6;
        ctx.save();
        ctx.translate(t.x1, t.y1);
        ctx.rotate(rot);
        ctx.strokeStyle = '#ffd34c';
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.rotate(i * Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(conv, -16);
          ctx.lineTo(conv + 14, -16);
          ctx.lineTo(conv + 14, 16);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        ell(t.x1, t.y1, 3.4, 3.4, '#ffd34c');
      } else if (t.kind === 'marker') {
        const pulse = 1 + Math.sin(rt * 9 + t.x1) * 0.10;
        ctx.strokeStyle = '#ffb04c';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(t.x1, t.y1 - 2, 46 * pulse, 13 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(t.x1, t.y1 - 2, 26 * pulse, 7.5 * pulse, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,176,76,.55)';
        ctx.stroke();
        line(t.x1, t.y1 - 64, t.x1, t.y1 - 16, 'rgba(255,176,76,.65)', 2);
        poly([t.x1 - 7, t.y1 - 66, t.x1 + 7, t.y1 - 66, t.x1, t.y1 - 52], '#ffb04c');
      } else if (t.kind === 'flare') {
        /* marker smoke flare: canister on the ground, pink smoke column,
           flickering glow — no circles/lines */
        const flick = 0.75 + 0.25 * Math.sin(rt * 31 + t.x1);
        const g = ctx.createRadialGradient(t.x1, t.y1 - 8, 2, t.x1, t.y1 - 8, 44 * flick);
        g.addColorStop(0, 'rgba(255,120,150,' + 0.55 * a + ')');
        g.addColorStop(1, 'rgba(255,120,150,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(t.x1, t.y1 - 8, 44 * flick, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(t.x1, t.y1);
        ctx.rotate(0.5);
        ctx.fillStyle = '#4a4048';
        ctx.fillRect(-3, -16, 6, 16);
        ctx.fillStyle = '#ff5f8a';
        ctx.fillRect(-3, -16, 6, 5);
        ctx.restore();
        ell(t.x1, t.y1 - 18, 3.2 * flick, 5 * flick, 'rgba(255,214,228,' + 0.9 * a + ')');
      } else if (t.kind === 'radio') {
        /* radio handset prop at Pen Ah's flipper + faint signal arcs */
        const face = t.face || 1;
        for (let i = 0; i < 3; i++) {
          const rr2 = (u * 40 + i * 14) % 42;
          ctx.strokeStyle = 'rgba(255,211,76,' + (0.5 * (1 - rr2 / 42) * a).toFixed(3) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(t.x1 + face * 6, t.y1 - 34, 8 + rr2, face > 0 ? -1.1 : Math.PI - 1.1, face > 0 ? 1.1 : Math.PI + 1.1);
          ctx.stroke();
        }
        ctx.save();
        ctx.translate(t.x1, t.y1);
        ctx.scale(face, 1);
        ctx.rotate(-0.18);
        ctx.fillStyle = '#33262e';
        rr(-9, -26, 18, 40, 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,178,203,.7)';
        ctx.lineWidth = 1.4;
        rr(-9, -26, 18, 40, 4);
        ctx.stroke();
        ctx.fillStyle = '#ff82b1';
        ctx.fillRect(-9, -26, 18, 7);
        ctx.fillStyle = '#9eec68';
        ell(4, -14, 2.2, 2.2, '#9eec68');
        ctx.strokeStyle = '#241a20';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-5, -26);
        ctx.lineTo(-11, -58);
        ctx.stroke();
        ctx.fillStyle = '#ffd34c';
        ell(-11, -58, 2.4, 2.4, '#ffd34c');
        ctx.restore();
      } else if (t.kind === 'speakerBlast') {
        /* directional pressure wave: faint expanding arc fronts + dust,
           travelling from speaker cone to target (no cartoon circles) */
        const bu = U(u / t.life),
          ang = Math.atan2(t.y1 - t.y0, t.x1 - t.x0);
        const dist = Math.hypot(t.x1 - t.x0, t.y1 - t.y0);
        for (let i = 0; i < 4; i++) {
          const f = U(bu * 1.25 - i * 0.16);
          if (f <= 0) continue;
          const cx = lerp(t.x0, t.x1, f),
            cy = lerp(t.y0, t.y1, f);
          const rr2 = (26 + f * 120) * (t.scale || 1);
          ctx.strokeStyle = 'rgba(255,214,232,' + ((1 - f) * 0.34 * a).toFixed(3) + ')';
          ctx.lineWidth = 5 * (t.scale || 1) * (1 - f * 0.5);
          ctx.beginPath();
          ctx.arc(cx, cy, rr2, ang - 0.62, ang + 0.62);
          ctx.stroke();
        }
        const g2 = ctx.createRadialGradient(t.x0, t.y0, 2, t.x0, t.y0, 90 * (t.scale || 1));
        g2.addColorStop(0, 'rgba(255,214,232,' + (0.30 * a * (1 - bu)).toFixed(3) + ')');
        g2.addColorStop(1, 'rgba(255,214,232,0)');
        ctx.fillStyle = g2;
        ctx.beginPath();
        ctx.arc(t.x0, t.y0, 90 * (t.scale || 1), 0, Math.PI * 2);
        ctx.fill();
      } else if (t.kind === 'beam') {
        const bu = U(u / t.life),
          w = lerp(46, 4, easeOutCubic(bu));
        ctx.globalAlpha = a * (1 - bu * 0.55);
        line(t.x0, t.y0, t.x1, t.y1, 'rgba(202,255,132,.40)', w);
        line(t.x0, t.y0, t.x1, t.y1, 'rgba(255,255,255,.95)', Math.max(2, w * 0.22));
      }
      ctx.restore();
    }
    /* railgun charge glow */
    const vc = S.vHold && S.vHold.active && skillTier() === 4 && rt >= S.vHold.chargeFrom && rt < S.vHold.chargeTo ? S.vHold : null;
    if (vc) {
      const u = (rt - vc.chargeFrom) / Math.max(0.01, vc.chargeTo - vc.chargeFrom) * 0.98,
        p = S.player,
        m = muzzlePoint('sniper', p.face, p.x, p.y, rt);
      const g = ctx.createRadialGradient(m.x, m.y, 2, m.x, m.y, 80 * easeOutCubic(u / 0.98) + 6);
      g.addColorStop(0, 'rgba(255,255,255,.9)');
      g.addColorStop(0.4, 'rgba(202,255,132,.55)');
      g.addColorStop(1, 'rgba(202,255,132,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 86, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function drawPlayer(rt, alpha, back = false) {
    const p = S.player;
    const x = lerp(p.px, p.x, alpha),
      y = lerp(p.py, p.y, alpha);
    const rec = recoilNow(rt);
    const land = settleSpring(rt - p.landT, 1);
    const crouch = p.crouch || 0;
    const squashY = 1 - crouch * 0.20 - Math.abs(land) * 0.10 + Math.abs(rec) * 0.004;
    const squashX = 1 + crouch * 0.13 + Math.abs(land) * 0.07;
    let hopTilt = 0;
    if (p.hop) {
      const hu = rt - p.hop.t0;
      if (hu > p.hop.crouch && hu < p.hop.crouch + p.hop.flight) {
        const fu = (hu - p.hop.crouch) / p.hop.flight;
        hopTilt = lerp(-0.20, 0.16, fu);
      } else if (p.hop.glide && hu >= p.hop.crouch + p.hop.flight) hopTilt = 0.10;
    }
    const lean = -p.face * rec * 0.006 + clamp(p.vx * 0.00022, -0.06, 0.06) + hopTilt;
    const floorY = p.grounded ? y : GROUND,
      airH = clamp((floorY - y) / 260, 0, 1);
    if (back) {
      /* thruster pack behind Pen Ah (only during hop; idle unchanged) +
         exhaust flame cone down-back from each nozzle, flickering */
      if (p.hop) {
        const h = p.hop,
          hu = rt - h.t0,
          total = h.crouch + h.flight + h.glide;
        const env = clamp(Math.min(easeOutCubic(hu / 0.12), 1 - easeInCubic((hu - (total - 0.14)) / 0.14)), 0, 1);
        if (env > 0.01) {
          const sp = HOP_SPRITES[h.tier],
            im = HOP_IMGS[h.tier];
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(p.face, 1);
          ctx.rotate(hopTilt);
          ctx.globalAlpha = env;
          if (im && im.complete && im.naturalWidth) ctx.drawImage(im, sp.ox, sp.oy - sp.h, sp.w, sp.h);
          ctx.restore();
          if (hu > h.crouch && hu < h.crouch + h.flight + h.glide * 0.7) {
            const flick = 0.8 + 0.3 * Math.sin(rt * 61) + 0.12 * Math.sin(rt * 97);
            const glideFade = hu > h.crouch + h.flight ? 0.45 : 1;
            for (const nz of hopNozzles(h, x, y)) {
              const len = cStats(h.tier).flame * flick * glideFade,
                wid = (9 + h.tier * 2.2) * flick;
              const dx = -h.face * 0.52,
                dy = 1,
                dl = Math.hypot(dx, dy),
                ux = dx / dl,
                uy = dy / dl;
              const px2 = -uy,
                py2 = ux;
              const g = ctx.createRadialGradient(nz.x, nz.y, 1, nz.x + ux * len, nz.y + uy * len, len);
              g.addColorStop(0, 'rgba(255,255,255,.95)');
              g.addColorStop(0.32, 'rgba(255,211,76,.9)');
              g.addColorStop(0.68, 'rgba(255,140,66,.55)');
              g.addColorStop(1, 'rgba(255,122,89,0)');
              ctx.save();
              ctx.globalAlpha = env;
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.moveTo(nz.x + px2 * wid * 0.5, nz.y + py2 * wid * 0.5);
              ctx.quadraticCurveTo(nz.x + ux * len * 0.55 + px2 * wid * 0.32, nz.y + uy * len * 0.55 + py2 * wid * 0.32, nz.x + ux * len, nz.y + uy * len);
              ctx.quadraticCurveTo(nz.x + ux * len * 0.55 - px2 * wid * 0.32, nz.y + uy * len * 0.55 - py2 * wid * 0.32, nz.x - px2 * wid * 0.5, nz.y - py2 * wid * 0.5);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
          }
        }
      }
      return;
    }
    /* weapons: draw-in / holster-out envelope + recoil spring kick & rotate */
    for (const w of S.weapons) {
      const env = weaponEnvelope(w, rt);
      if (env <= 0.01) continue;
      const draw = 1 - env;
      const wx = x + p.face * (GRIP.x - rec - draw * 26),
        wy = y + GRIP.y + (w.dy || 0) + draw * 30;
      SRC_sync(rt);
      ctx.save();
      ctx.translate(wx, wy);
      ctx.scale(p.face * (0.68 + 0.32 * env) * (w.scale || 1), (0.68 + 0.32 * env) * (w.scale || 1));
      ctx.rotate((w.angle || 0) * env + draw * 0.85 - rec * 0.011);
      ctx.globalAlpha = env;
      drawWeaponArt(w.kind, w.tier, w, rt);
      ctx.restore();
    }
    return {
      x,
      y
    };
  }
  function drawFamily(rt) {
    for (const f of S.family) {
      const u = rt - f.t0;
      if (u < 0) continue;
      const inn = easeOutBack(u / 0.45),
        out = 1 - easeInCubic((u - (f.life - 0.5)) / 0.5);
      const s = clamp(Math.min(inn, out), 0, 1.12);
      if (s <= 0.01) continue;
      const alpha = clamp(Math.min(easeOutCubic(u / 0.28), out + 0.2), 0, 1);
      if (f.kind && FAMILY_SPRITES[f.kind]) {
        /* exact in-game sprite, pop in beside/behind, base at f.y */
        const sp = FAMILY_SPRITES[f.kind],
          im = FAMILY_IMGS[f.kind];
        if (f.speaker && SPEAKER_IMG.complete && SPEAKER_IMG.naturalWidth) {
          /* HUGE speaker beside Scoopen; cone vibrates during blast */
          const blast = S.telegraphs.find(t => t.kind === 'speakerBlast' && rt - t.t0 >= 0 && rt - t.t0 < 0.62);
          const vib = blast ? 1 + Math.sin(rt * 72) * 0.035 * (blast.scale || 1) : 1;
          ctx.save();
          ctx.translate(f.speaker.x, f.speaker.y);
          ctx.scale(f.face * s * vib, s);
          ctx.globalAlpha = alpha;
          ell(0, 3, SPEAKER_SPRITE.w * 0.55, 9, 'rgba(255,255,255,.12)');
          ctx.drawImage(SPEAKER_IMG, -SPEAKER_SPRITE.w / 2, -SPEAKER_SPRITE.h, SPEAKER_SPRITE.w, SPEAKER_SPRITE.h);
          ctx.restore();
        }
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.scale(f.face * s, s);
        ctx.globalAlpha = alpha;
        ell(0, 3, sp.w * 0.52, 8, 'rgba(255,255,255,.12)');
        if (im && im.complete && im.naturalWidth) ctx.drawImage(im, -sp.w / 2, -sp.h, sp.w, sp.h);
        ctx.restore();
        continue;
      }
      /* legacy family entries (none in current kit) */
      const bobY = Math.sin(rt * 2.4 + f.phase) * 7;
      ctx.save();
      ctx.translate(f.x, f.y + bobY);
      ctx.scale(f.face * s, s);
      ctx.globalAlpha = alpha;
      drawLoaf(f.id === 2 ? 'fam2' : f.id === 3 ? 'fam3' : 'ahpen', f.id === 2 ? 0.78 : 0.95, Math.sin(rt * 2.4 + f.phase) * 0.05);
      ctx.restore();
    }
  }
  function drawAhpen(rt, alpha) {
    const a = S.assist;
    if (!a) return;
    const sp = FAMILY_SPRITES.ahpen,
      im = FAMILY_IMGS.ahpen;
    const inn = easeOutBack((rt - a.t0) / 0.45);
    const out = 1 - easeInCubic((rt - a.until) / 0.5); /* pop/rise out on expiry */
    const s = clamp(Math.min(inn, out), 0, 1.12);
    if (s <= 0.01) return;
    const fade = clamp(Math.min(easeOutCubic((rt - a.t0) / 0.28), out + 0.25), 0, 1);
    const x = lerp(a.px, a.x, alpha == null ? 1 : alpha);
    let y = lerp(a.py, a.y, alpha == null ? 1 : alpha);
    if (rt > a.until) y -= (rt - a.until) * 70; /* floats up as he leaves */
    const throwU = rt - a.throwT;
    const recoil = throwU >= 0 && throwU < 0.32 ? Math.sin(throwU / 0.32 * Math.PI) : 0;
    const wave = rt - a.t0 < 0.45 ? Math.sin((rt - a.t0) * 16) * 0.10 : 0;
    const tilt = a.face * (recoil * 0.16 + wave) + clamp(a.vx * 0.00035, -0.12, 0.12);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(a.face * s, s);
    ctx.rotate(tilt);
    ctx.globalAlpha = fade;
    ell(0, 5, sp.w * 0.46, 7, 'rgba(255,255,255,.10)'); /* soft hover shadow */
    if (im && im.complete && im.naturalWidth) ctx.drawImage(im, -sp.w / 2, -sp.h, sp.w, sp.h); /* exact in-game Ah Pen p0 */
    /* wind-up: exact banana raised at flipper just before a throw */
    const wind = a.nextThrow - rt;
    if (rt < a.until && wind > 0 && wind < 0.24 && BANANA_IMG.complete && BANANA_IMG.naturalWidth) {
      const lift = easeOutCubic(1 - wind / 0.24);
      ctx.save();
      ctx.translate(sp.w * 0.34, -sp.h * 0.72 - lift * 16);
      ctx.rotate(-0.5 + lift * 0.9);
      ctx.drawImage(BANANA_IMG, -BANANA_SPRITE.w * 0.42, -BANANA_SPRITE.h * 0.42, BANANA_SPRITE.w * 0.84, BANANA_SPRITE.h * 0.84);
      ctx.restore();
    }
    ctx.restore();
    /* buff timer label + bar above Ah Pen (no circles) */
    if (rt < a.until) {
      const remain = Math.max(0, a.until - rt),
        frac = clamp(remain / a.dur, 0, 1);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.textAlign = 'center';
      ctx.font = '800 14px system-ui';
      ctx.fillStyle = '#ffd34c';
      ctx.fillText(skillDisplayName('A') + ' · ' + remain.toFixed(1) + 's', x, y - sp.h - 26);
      const bw = 104;
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.fillRect(x - bw / 2, y - sp.h - 20, bw, 5);
      ctx.fillStyle = frac > 0.25 ? '#ffd34c' : '#ff82b1';
      ctx.fillRect(x - bw / 2, y - sp.h - 20, bw * frac, 5);
      ctx.restore();
    }
  }
  function drawProjectiles(rt, alpha) {
    for (const pr of S.projs) {
      if (pr.dead) continue;
      let x, y, ang;
      if (pr.kind === 'bullet' || pr.kind === 'banana') {
        const pos = projPosAt(pr, rt);
        x = pos.x;
        y = pos.y;
        ang = pos.ang;
        if (pos.u >= 1) continue;
      } else {
        x = lerp(pr.px, pr.x, alpha);
        y = lerp(pr.py, pr.y, alpha);
        ang = pr.ang || 0;
      }
      /* trail: X ordnance = dissipating soft smoke puffs (no ribbon line);
        other projectiles keep the fading ribbon */
      if (pr.trail.length > 1 && pr.kind !== 'bullet') {
        if (pr.sub === 'hydra' || pr.sub === 'hellfire' || pr.sub === 'stinger' || pr.sub === 'guided' || pr.sub === 'bomb') {
          for (let i = 1; i < pr.trail.length; i += 2) {
            const b = pr.trail[i],
              f = i / pr.trail.length,
              age = rt - b.t;
            const ageFade = clamp(1 - age / 0.85, 0, 1);
            if (ageFade <= 0) continue;
            const rr2 = (3 + 11 * f * (pr.scale || 1)) * (0.55 + age * 1.5);
            const g = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, rr2);
            g.addColorStop(0, 'rgba(202,194,198,' + (0.20 * f * ageFade).toFixed(3) + ')');
            g.addColorStop(1, 'rgba(202,194,198,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(b.x, b.y, rr2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (pr.kind === 'banana') {
          for (let i = 1; i < pr.trail.length; i += 2) {
            const b = pr.trail[i],
              f = i / pr.trail.length,
              ageFade = clamp(1 - (rt - b.t) / 0.30, 0, 1);
            if (ageFade <= 0) continue;
            ctx.fillStyle = 'rgba(255,224,130,' + (0.20 * f * ageFade).toFixed(3) + ')';
            ctx.beginPath();
            ctx.arc(b.x, b.y, 2 + 5 * f, 0, Math.PI * 2);
            ctx.fill();
          }
        } else for (let i = 1; i < pr.trail.length; i++) {
          const a = pr.trail[i - 1],
            b = pr.trail[i],
            f = i / pr.trail.length;
          const ageFade = clamp(1 - (rt - b.t) / 0.30, 0, 1);
          line(a.x, a.y, b.x, b.y, pr.kind === 'bananaBomb' ? 'rgba(255,211,76,' + (0.34 * f * ageFade).toFixed(3) + ')' : 'rgba(220,208,214,' + (0.30 * f * ageFade).toFixed(3) + ')', (1 + 7 * f * (pr.scale || 1)) * (pr.fx ? pr.fx.smoke / 2.2 : 1));
        }
      }
      ctx.save();
      ctx.translate(x, y);
      if (pr.kind === 'bullet') {
        /* tapered gradient tracer + motion-blur ghosts */
        ctx.rotate(ang);
        const tfx = pr.fx,
          tlen = tfx ? tfx.tracerLen : 1,
          tglow = tfx ? tfx.glow : 1;
        for (let gi = pr.sub === 'pellet' ? 1 : 2; gi >= 0; gi--) {
          const back = gi * 17 * tlen,
            ga = (gi === 0 ? 1 : 0.30 - gi * 0.09) * Math.min(1, 0.55 + 0.45 * tglow),
            len = (54 - gi * 11) * tlen;
          const g = ctx.createLinearGradient(-len - back, 0, 8 - back, 0);
          g.addColorStop(0, 'rgba(255,180,90,0)');
          g.addColorStop(0.55, pr.color);
          g.addColorStop(1, '#ffffff');
          ctx.globalAlpha = ga;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(-len - back, 0);
          ctx.lineTo(2 - back, -(pr.width || 3) * 0.62);
          ctx.lineTo(10 - back, 0);
          ctx.lineTo(2 - back, (pr.width || 3) * 0.62);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (pr.sub) {
          /* tiny metallic projectile head, sized to the round */
          const hw = pr.sub === 'pellet' ? 3.2 : 4.5 + (pr.width || 3) * 1.1,
            hh = Math.max(1.1, (pr.width || 3) * 0.55);
          const hg = ctx.createLinearGradient(0, -hh, 0, hh);
          hg.addColorStop(0, '#f4e3c2');
          hg.addColorStop(0.5, '#c9963c');
          hg.addColorStop(1, '#7a5518');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.ellipse(6, 0, hw, hh, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          SRC_sync(rt);
          SRC_shell(8, 0, 0, 0.32, 'round');
        }
      } else if (pr.kind === 'rocket' || pr.kind === 'javelin') {
        ctx.rotate(ang);
        ctx.scale(pr.scale || 1, pr.scale || 1);
        const fl = (15 + Math.sin(rt * 57 + x) * 5) * (pr.fx ? pr.fx.glow : 1); /* Javelin motor flame biggest */
        const g = ctx.createRadialGradient(-16, 0, 2, -16 - fl, 0, fl + 8);
        g.addColorStop(0, 'rgba(255,255,255,.95)');
        g.addColorStop(0.4, 'rgba(255,176,76,.85)');
        g.addColorStop(1, 'rgba(255,122,89,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(-15, -6);
        ctx.quadraticCurveTo(-16 - fl, 0, -15, 6);
        ctx.closePath();
        ctx.fill();
        if (pr.sub === 'hydra' || pr.sub === 'hellfire' || pr.sub === 'stinger' || pr.sub === 'guided') {
          /* realistic missile/rocket body: grey tube, nose cone, fins, pink band */
          const L2 = pr.sub === 'hellfire' || pr.sub === 'guided' ? 46 : pr.sub === 'stinger' ? 40 : 34,
            R2 = pr.sub === 'hellfire' || pr.sub === 'guided' ? 6.5 : pr.sub === 'stinger' ? 4.6 : 5.2;
          const bg = ctx.createLinearGradient(0, -R2, 0, R2);
          bg.addColorStop(0, '#e8e6ea');
          bg.addColorStop(0.45, '#a9a7b2');
          bg.addColorStop(1, '#55545e');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.moveTo(-L2 / 2, -R2);
          ctx.lineTo(L2 / 2 - 9, -R2);
          ctx.quadraticCurveTo(L2 / 2 + 3, 0, L2 / 2 - 9, R2);
          ctx.lineTo(-L2 / 2, R2);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#3c3b44';
          ctx.fillRect(-L2 / 2, -R2, 4, R2 * 2); /* nozzle */
          ctx.fillStyle = '#d96b96';
          ctx.fillRect(L2 / 2 - 16, -R2, 4.5, R2 * 2); /* pink band */
          ctx.fillStyle = '#6d6c78'; /* fins */
          ctx.beginPath();
          ctx.moveTo(-L2 / 2 + 2, -R2);
          ctx.lineTo(-L2 / 2 - 6, -R2 - 7);
          ctx.lineTo(-L2 / 2 + 9, -R2);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-L2 / 2 + 2, R2);
          ctx.lineTo(-L2 / 2 - 6, R2 + 7);
          ctx.lineTo(-L2 / 2 + 9, R2);
          ctx.closePath();
          ctx.fill();
          if (pr.sub !== 'hydra') {
            ctx.fillStyle = '#2e2d36';
            ctx.beginPath();
            ctx.ellipse(L2 / 2 - 4, 0, 3.4, R2 * 0.62, 0, 0, Math.PI * 2);
            ctx.fill();
          } /* seeker */
        } else {
          SRC_sync(rt);
          SRC_shell(0, 0, 0, 1, 'rocket');
        } /* exact source rocket */
      } else if (pr.kind === 'banana' || pr.kind === 'bananaBomb') {
        ctx.rotate((rt - pr.t0) * (pr.spin || 9));
        ctx.scale(pr.scale || 1, pr.scale || 1);
        if (pr.kind === 'banana' && BANANA_IMG.complete && BANANA_IMG.naturalWidth) {
          /* exact banana from Ah Pen's head, spinning in flight */
          ctx.drawImage(BANANA_IMG, -BANANA_SPRITE.w / 2, -BANANA_SPRITE.h / 2, BANANA_SPRITE.w, BANANA_SPRITE.h);
        } else {
          SRC_sync(rt);
          SRC_shell(0, 0, 0, 1, 'banana');
        }
        if (pr.kind === 'bananaBomb') {
          ell(14, -8, 3.4, 3.4, '#ff7a59');
          const sp = 0.5 + 0.5 * Math.sin(rt * 40);
          ell(14, -8, 6 + sp * 3, 6 + sp * 3, 'rgba(255,176,76,.35)');
        }
      } else if (pr.sub === 'bomb') {
        /* realistic aerial bomb: dark body, fins, pink band */
        ctx.rotate(ang);
        ctx.scale(pr.scale || 1, pr.scale || 1);
        const bg = ctx.createLinearGradient(0, -8, 0, 8);
        bg.addColorStop(0, '#7d7a84');
        bg.addColorStop(0.45, '#45434c');
        bg.addColorStop(1, '#232228');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.moveTo(-20, -7);
        ctx.lineTo(10, -7);
        ctx.quadraticCurveTo(24, 0, 10, 7);
        ctx.lineTo(-20, 7);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#d96b96';
        ctx.fillRect(2, -7, 4.5, 14); /* pink band */
        ctx.fillStyle = '#55535e'; /* tail fins */
        ctx.beginPath();
        ctx.moveTo(-18, -6);
        ctx.lineTo(-28, -14);
        ctx.lineTo(-24, -2);
        ctx.lineTo(-28, 2);
        ctx.lineTo(-24, 6);
        ctx.lineTo(-28, 14);
        ctx.lineTo(-18, 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.fillRect(-14, -6, 20, 2.4); /* highlight */
      } else {
        /* shell */
        ctx.rotate(ang);
        ctx.scale(pr.scale || 1, pr.scale || 1);
        SRC_sync(rt);
        SRC_shell(0, 0, 0, 1, 'round'); /* exact source avocado shell */
      }
      ctx.restore();
    }
  }
  function drawParticles(rt, alpha) {
    for (const pt of S.parts) {
      const x = lerp(pt.px, pt.x, alpha),
        y = lerp(pt.py, pt.y, alpha);
      const f = U(pt.age / pt.life),
        a = (1 - f) * (f < 0.12 ? f / 0.12 : 1);
      if (pt.shape === 'smoke') {
        const r = pt.size + (pt.grow || 0) * pt.age;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r);
        g.addColorStop(0, pt.color + (0.34 * a).toFixed(3) + ')');
        g.addColorStop(1, pt.color + '0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.shape === 'debris') {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = a;
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.size / 2, -pt.size / 3, pt.size, pt.size * 0.66);
        ctx.restore();
      } else {
        /* spark/dot: small glowing point, no streak lines */
        const r = Math.max(0.6, pt.size * 0.5 * (1 - f * 0.55));
        ctx.globalAlpha = a;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = a * 0.35;
        ctx.beginPath();
        ctx.arc(x, y, r * 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    for (const sh of S.shells) {
      const x = lerp(sh.px, sh.x, alpha),
        y = lerp(sh.py, sh.y, alpha);
      const a = clamp((sh.life - sh.age) / 0.3, 0, 1);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(sh.rot);
      ctx.globalAlpha = a;
      if (sh.kind === 'shotgun') {
        /* red hull + brass base */
        ctx.fillStyle = gradY(-3, 3, ['#e0655f', '#b83a34', '#7c211c']);
        ctx.fillRect(-sh.size / 2, -2.6, sh.size, 5.2);
        ctx.fillStyle = gradY(-3, 3, ['#ffe9a8', '#d8a83c', '#8a6414']);
        ctx.fillRect(-sh.size / 2, -2.6, sh.size * 0.30, 5.2);
      } else {
        ctx.fillStyle = gradY(-3, 3, ['#ffe9a8', '#d8a83c', '#8a6414']);
        ctx.fillRect(-sh.size / 2, -2.2, sh.size, 4.4);
        ctx.fillStyle = '#8a5a33';
        ctx.fillRect(sh.size / 2 - 2, -2.2, 2, 4.4);
      }
      ctx.restore();
    }
  }
  function drawFlashesRingsNums(rt) {
    for (const r of S.rings) {
      const u = U((rt - r.t0) / r.life);
      if (u <= 0) continue;
      const rad = lerp(r.r0, r.r1, easeOutCubic(u));
      if (r.soft) {
        /* explosion dust shockwave: soft puffs, no hard circle line */
        const n = 26,
          pr = 10 + rad * 0.16;
        for (let i = 0; i < n; i++) {
          const a = i / n * Math.PI * 2 + i * 37 % 10 * 0.012;
          const px = r.x + Math.cos(a) * rad,
            py = r.y + Math.sin(a) * rad * 0.82;
          const g = ctx.createRadialGradient(px, py, 1, px, py, pr);
          g.addColorStop(0, r.color + ((1 - u) * 0.30).toFixed(3) + ')');
          g.addColorStop(1, r.color + '0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }
        continue;
      }
      ctx.globalAlpha = (1 - u) * 0.9;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = Math.max(0.8, r.width * (1 - u));
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, rad, rad * 0.82, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (const f of S.flashes) {
      const life = f.life || 0.06,
        u = (rt - f.t0) / life;
      if (u < 0 || u > 1) continue;
      /* Realistic flash: white-yellow core + elongated forward flame cone +
         translucent orange glow, gone in ~40-70ms. No petals/star, no
         downward spike; only a slight upward gas vent on larger flashes. */
      const grow = 0.55 + 0.45 * easeOutCubic(U(u * 3)),
        fade = 1 - easeInCubic(U((u - 0.15) / 0.85));
      const flick = 0.88 + 0.24 * Math.abs(Math.sin(f.seed * 12.9898 + u * 22));
      ctx.save();
      ctx.translate(f.x, f.y);
      if (f.kind === 'impact' || f.kind === 'fireball') {
        /* radial glow only (hit / explosion), no directional shape */
        const R = (f.kind === 'fireball' ? 54 : 30) * f.scale * grow;
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, R);
        g.addColorStop(0, 'rgba(255,255,255,' + 0.92 * fade + ')');
        g.addColorStop(0.35, 'rgba(255,211,76,' + 0.55 * fade + ')');
        g.addColorStop(1, 'rgba(255,140,60,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }
      ctx.rotate(f.angle);
      const L = (f.kind === 'backblast' ? 74 : f.kind === 'beam' ? 86 : 56) * f.scale * grow * flick;
      const Wd = (f.kind === 'backblast' ? 17 : 9.5) * f.scale * (0.8 + 0.2 * grow);
      const up = Math.cos(f.angle) >= 0 ? -1 : 1; /* local sign that is world-up */
      ctx.globalCompositeOperation = 'lighter';
      /* outer translucent orange glow, stretched forward */
      let g = ctx.createRadialGradient(L * 0.32, 0, 1, L * 0.32, 0, L * 0.85);
      g.addColorStop(0, 'rgba(255,190,90,' + 0.50 * fade + ')');
      g.addColorStop(0.55, 'rgba(255,130,50,' + 0.22 * fade + ')');
      g.addColorStop(1, 'rgba(255,110,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(L * 0.34, 0, L * 0.72, Wd * 1.9, 0, 0, Math.PI * 2);
      ctx.fill();
      /* main flame cone: narrow at muzzle, tip forward, slightly bulged */
      const cone = (len, wid, fill) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(-2, -wid * 0.42);
        ctx.quadraticCurveTo(len * 0.38, -wid, len, 0);
        ctx.quadraticCurveTo(len * 0.38, wid, -2, wid * 0.42);
        ctx.quadraticCurveTo(len * 0.10, 0, -2, -wid * 0.42);
        ctx.fill();
      };
      cone(L, Wd, 'rgba(255,150,55,' + 0.62 * fade + ')');
      cone(L * 0.72, Wd * 0.62, 'rgba(255,205,90,' + 0.82 * fade + ')');
      cone(L * 0.44, Wd * 0.36, 'rgba(255,246,214,' + 0.95 * fade + ')');
      /* bright core right at the muzzle */
      ctx.fillStyle = 'rgba(255,255,255,' + 0.95 * fade + ')';
      ctx.beginPath();
      ctx.ellipse(1, 0, Math.max(2.2, 5.5 * f.scale), Math.max(1.4, 3 * f.scale), 0, 0, Math.PI * 2);
      ctx.fill();
      /* slight upward gas venting (rifle/rocket scale only), never downward */
      if (f.scale >= 0.9 && f.kind === 'muzzle') {
        ctx.save();
        ctx.translate(L * 0.16, up * Wd * 0.35);
        ctx.rotate(up * -0.42);
        cone(L * 0.34, Wd * 0.30, 'rgba(255,190,100,' + 0.38 * fade + ')');
        ctx.restore();
      }
      /* a few forward sparks inside a narrow cone */
      ctx.strokeStyle = 'rgba(255,220,150,' + 0.75 * fade + ')';
      ctx.lineWidth = Math.max(0.7, 1.1 * f.scale);
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = f.seed * (i + 3) % 100 / 100 - 0.5,
          sa = a * 0.42; /* +-12 degrees */
        const d0 = L * (0.55 + 0.1 * i),
          d1 = d0 + L * 0.28;
        ctx.moveTo(Math.cos(sa) * d0, Math.sin(sa) * d0);
        ctx.lineTo(Math.cos(sa) * d1, Math.sin(sa) * d1);
      }
      ctx.stroke();
      ctx.restore();
    }
    for (const n of S.nums) {
      const u = rt - n.t0;
      if (u < 0) continue;
      const pop = easeOutBack(u / 0.20, 2.4); /* scale overshoot */
      const rise = easeOutCubic(u / 0.95) * 64;
      const a = 1 - easeInCubic((u - 0.55) / 0.4);
      ctx.save();
      ctx.translate(n.x, n.y - rise);
      ctx.scale(pop, pop);
      ctx.globalAlpha = clamp(a, 0, 1);
      ctx.font = '800 ' + (n.big ? 27 : 21) + 'px system-ui';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(60,26,8,.85)';
      ctx.strokeText(typeof n.val === 'string' ? n.val : n.val + '!', 0, 0);
      ctx.fillStyle = n.color || (n.big ? '#ffd34c' : '#fff3d6');
      ctx.fillText(typeof n.val === 'string' ? n.val : n.val + '!', 0, 0);
      ctx.restore();
    }
  }
  function layers(rt, alpha, back) {
    if (back) {
      drawTelegraphs(rt);
      for (const a of S.aircraft) {
        /* contrails behind aircraft */
        if (a.trail && a.trail.length > 1) {
          for (let i = 1; i < a.trail.length; i++) {
            const p0 = a.trail[i - 1],
              p1 = a.trail[i],
              f = i / a.trail.length;
            const ageFade = clamp(1 - (rt - p1.t) / 1.5, 0, 1);
            line(p0.x, p0.y, p1.x, p1.y, 'rgba(255,240,246,' + (0.30 * f * ageFade).toFixed(3) + ')', 2 + 9 * f);
          }
        }
      }
      for (const a of S.aircraft) drawAircraft(a, rt);
      drawFamily(rt);
      drawAhpen(rt, alpha);
      drawPlayer(rt, alpha, true);
      return;
    }
    const pp = drawPlayer(rt, alpha);
    drawSupply(rt, alpha);
    drawProjectiles(rt, alpha);
    drawParticles(rt, alpha);
    drawFlashesRingsNums(rt);
    // Keep the recovery bar. The shared HUD owns all cast text.
    const comboKey = ['Z', 'X'].find(k => S.activeKey === k)
      || ['Z', 'X'].find(k => S.chains[k] && rt <= S.comboUntil[k] && !S.activeKey);
    if (comboKey) {
      /* combo inactivity timer bar: drains over COMBO_WINDOW after cast ends */
      const remain = clamp((S.comboUntil[comboKey] - rt) / COMBO_WINDOW, 0, 1);
      const bw = 120,
        bx = pp.x - bw / 2,
        by = pp.y - 104;
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.fillRect(bx, by, bw, 5);
      ctx.fillStyle = remain > 0.35 ? '#f3a9c7' : '#ffd34c';
      ctx.fillRect(bx, by, bw * remain, 5);
      ctx.globalAlpha = 1;
    }
  }
  const slots = 'XVBASDZC';
  let carry = 0,
    links = new WeakMap();
  function altitude() {
    return Math.max(S.player.y - GROUND, GROUND + view.top / scale - 42);
  }
  function floorAt(x, y) {
    let floor = GROUND;
    for (const a of g.map.platforms) {
      const top = GROUND + a.y / scale;
      if (x * scale >= a.x - 5 && x * scale <= a.x + a.w + 5 && y <= top + .001) floor = Math.min(top, floor);
    }
    return floor;
  }
  function sync() {
    const p = g.player;
    if (!S.player.hop) Object.assign(S.player, {
      x: p.x / scale,
      y: GROUND + p.y / scale,
      face: p.dir,
      vx: p.vx / scale,
      vy: p.vy / scale,
      grounded: p.grounded,
      jumps: p.jumps
    });
    if (!S.activeKey) S.level = g.s.level;
    S.dummies = g.enemies.filter(m => m.hp > 0).map(m => {
      let d = links.get(m);
      if (!d) {
        d = {
          mob: m
        };
        links.set(m, d);
      }
      return Object.assign(d, {
        x: m.x / scale,
        y: GROUND + m.y / scale,
        h: (m.renderHeight || m.w) / scale,
        boss: m.boss,
        id: m.id
      });
    });
  }
  function commit(slot, stage, restoring = false) {
    const s = g.s,
      h = spell(s, slot, stage);
    if (!restoring) {
      if (s.mp < h.mp) return false;
      s.mp -= h.mp;
    }
    const basic = slot === 3 || slot === 4 ? nativeSpell(s, 6) : null;
    current = {
      group: S.dummies.slice(),
      slot,
      // v50.37: damaging slots carry their displayed line count into
      // markHit's first-contact conversion; A/S/C keep single strikes.
      lines: [6, 0, 1, 2, 5].includes(slot) ? Math.max(1, h.lines || 1) : 1,
      amount: basic ? basic.power * (1 + h.bonus) : h.percent,
      stats: {
        ...g.attackStats
      },
      mult: g.multiplier,
      cast: g.beginDamageCast()
    };
    if (slot === 4) {
      current.fallback = {
        x: clamp(S.player.x + S.player.face * 560, 36 / scale, right()),
        y: S.player.y - 12
      };
      current.hp = Math.round(g.maxHP * h.value / 100);
      current.mp = Math.round(g.maxMP * h.value / 100);
      current.pack = targetsInFront(1050).map(d => ({
        x: d.x,
        y: d.y
      }));
    }
    if (restoring) return true;
    if (basic) s.boosts[slot - 3] = h.duration;
    if (slot > 1 && slot < 6) g.skillCD[slot] = h.cooldown;
    g.started = true;
    g.showCast?.(slot,stage+1,slot===6?zMax():slot===0?2:1); g.emit(slot === 6 ? 'attack' : 'skill', slot);
    g.emit('save');
    return true;
  }
  function keys(input) {
    for (const [k, v] of [['ArrowLeft', input.left], ['ArrowRight', input.right], ['V', input.barrage], ['Z', input.attack]]) v ? S.held.add(k) : S.held.delete(k);
  }
  // v57.00: MT2 auto-cast entry (combat.tryMT2). Commits the B snapshot
  // and runs the airstrike at the standard four-direction target set —
  // with NO busy lock, NO radio movement gate and NO attack lock: she
  // keeps fighting while the pass flies. Payment is held (holdPay) until
  // the first-bomb impact moment, when the WHOLE set is paid its full
  // lines in one event with an explosion at each target; every weapon
  // arrival before or after is visual only.
  function autoB() {
    if (g.status !== 'play' || g.s.id !== 1 || (g.skillCD[2] || 0) > 0) return false;
    sync();
    const h = spell(g.s, 2);
    if (!h.rank || g.s.mp < h.mp) return false;
    const p = g.player;
    const mobs = g.enemies.filter(m => m.hp > 0 && !m.reserved && Math.abs(m.x - p.x) <= h.range + m.w / 2 && Math.abs(hitY(g, m) - p.y) <= h.range + m.w / 2)
      .sort((a, b) => Math.hypot(a.x - p.x, hitY(g, a) - p.y) - Math.hypot(b.x - p.x, hitY(g, b) - p.y)).slice(0, h.targets);
    if (!mobs.length) return false;
    const targets = mobs.map(m => S.dummies.find(d => d.mob === m)).filter(Boolean);
    if (!targets.length) return false;
    S.level = g.s.level;
    if (!commit(2, 0)) return false;
    const cur = current;
    cur.holdPay = true;
    S.bAutoPack = targets;
    S.bAutoSrc = cur;
    castB();
    S.bAutoPack = null;
    const idx = planeIdx(),
      payAt = ((idx === 3 ? 0.95 : 1.05) + (idx === 3 ? 0.72 : 0.80)) / 3.8; // first bomb: drop time + solved flight time, at castB's B_RATE
    schedule(payAt, () => {
      const prev = current;
      current = cur;
      cur.holdPay = false;
      for (const d of targets) {
        const before = cur.paid?.size || 0;
        markHit(d);
        if ((cur.paid?.size || 0) > before) {
          const pt = dummyPoint(d);
          explosionFX(pt.x, pt.y, 1.5);
        }
      }
      cur.holdPay = true; // late weapon arrivals stay visual only
      current = prev;
    });
    schedule(0.8, () => {
      if (S.bAutoSrc === cur) S.bAutoSrc = null;
    });
    return true;
  }
  function request(slot, input) {
    if (g.status !== 'play' || g.s.id !== 1 || g.player.action || g.player.motion) return false;
    if (slot === 2) return false; // v57.00: B is auto-cast only (combat.special already blocks the press; defence in depth)
    if (input) keys(input);
    sync();
    const key = slots[slot];
    const descriptor = SKILLS.find(s => s.key === key);
    if (!descriptor || g.s.level < descriptor.unlock) return false;
    if (S.time < S.busyUntil - 1e-9) return cast(key);
    if (g.player.attack > 1e-6 && !S.casts.length) return false;
    if (slot === 7 ? g.s.motionCD > 1e-6 || g.s.mp < 8 : (g.skillCD[slot] > 1e-6 && !(slot === 3 && S.assist) && !(slot === 4 && S.supply)) || g.s.mp < spell(g.s, slot).mp) return false; // v52.03: A/S carry the standard 30s cooldown for a fresh cast; recasting while the session is live is her documented refresh (the arsenal note 'Recast to refresh') and bypasses the gate, as it did when her buff spells read cooldown 0
    S.level = g.s.level;
    if (!cast(key)) return false;
    if (slot === 4) S.supply.source = current;
    if (slot === 3) {
      const front = targetsInFront(1050);
      current.targets = front.length ? front : S.dummies.slice().sort((a, b) => Math.abs(a.x - S.player.x) - Math.abs(b.x - S.player.x));
      S.assist.source = current;
    }
    if (slot === 7) {
      g.s.motionCD = cStats().cd;
      g.s.mp -= 8;
      g.player.dir = S.player.face;
      g.started = true;
      g.showCast?.(7); g.emit('blink');
      g.emit('save');
    }
    g.player.attack = g.s.attackCD = S.busyUntil - S.time;
    return true;
  }
  function locked() {
    if (S.player.hop) return true;
    if (S.time >= S.busyUntil - 1e-9) return false;
    switch (S.activeKey) {
      case 'Z':
        return false;
      case 'X':
        return S.comboStage === 0;
      case 'B':
        return S.time < S.bRadioUntil;
      case 'D':
        return S.time < S.dRadioUntil;
      default:
        return true;
    }
  }
  function before(dt, input) {
    keys(input);
    sync();
    const hopping = !!S.player.hop;
    if (S.activeKey === 'V' && !input.barrage && S.vHold && !S.vHold.released) release();
    carry += dt;
    while (carry >= STEP - 1e-10) {
      stepSim(STEP);
      carry -= STEP;
    }
    const p = g.player,
      q = S.player;
    if (S.activeKey) p.attack = Math.max(0, S.busyUntil - S.time);
    if (hopping) {
      Object.assign(p, {
        x: q.x * scale,
        y: (q.y - GROUND) * scale,
        vx: q.vx * scale,
        vy: q.vy * scale,
        dir: q.face,
        grounded: q.grounded,
        jumps: q.jumps
      });
      if (q.grounded) {
        // Snap back to the exact map coordinate before the one-way platform check.
        const ledge = g.map.platforms.find(a => Math.abs(a.y - p.y) < 1e-6 && p.x >= a.x - 5 && p.x <= a.x + a.w + 5);
        if (ledge) p.y = ledge.y;
        g.s.x = Math.round(p.x);
        g.s.y = Math.round(p.y);
        p.airMove = false;
      }
      return true;
    }
    if (locked()) {
      p.vx = 0;
      return 'locked';
    }
    return false;
  }
  function release() {
    S.held.delete('V');
    if (S.vHold && !S.vHold.released) {
      vRelease();
      S.vHold.released = true;
    }
  }
  function reset() {
    sea = null;
    S = freshState(g.s.level);
    current = null;
    links = new WeakMap();
    carry = 0;
  }
  reset();
  return {
    reset,
    release,
    before,
    after() {},
    restoreBuffs() {
      sync();
      for (const slot of [3, 4]) {
        const remaining = g.s.boosts[slot - 3];
        if (!(remaining > 0)) continue;
        commit(slot, 0, true);
        if (slot === 3) {
          castA();
          current.targets = targetsInFront(1050);
        } else castS();
        const buff = slot === 3 ? S.assist : S.supply;
        buff.source = current;
        buff.until = S.time + remaining;
      }
    },
    cast: request,
    autoB,
    get state() {
      return S;
    },
    get movementLocked() {
      return locked();
    },
    get counter() {
      return (S.chains.Z+1) + '/' + zMax();
    },
    get xCounter() {
      return (S.chains.X+1) + '/2';
    },
    pose(c) {
      const h = S.player.hop,
        rec = recoilNow(S.time);
      if (!h && !rec) return false;
      const t = h ? clamp((S.time - h.t0 - h.crouch) / h.flight, 0, 1) : 0;
      c.rotate(g.player.dir * ((h ? lerp(-.2, .16, t) : 0) - rec * .006));
      c.scale(1 + S.player.crouch * .13, 1 - S.player.crouch * .20);
      return true;
    },
    background(c, v) {
      view = v;
      if (!S.fleet) return;
      if (!sea) {
        sea = document.createElement('canvas');
        sea.width = W;
        sea.height = H;
      }
      ctx = sea.getContext('2d');
      ctx.clearRect(0, 0, W, H);
      drawFleetScenery(S.time);
      drawFleetShips(S.time);
      c.drawImage(sea, v.left, v.top, v.width, v.height);
      ctx = c;
    },
    paint(c, back) {
      ctx = c;
      if (!S.player.hop) {
        S.player.x = g.player.x / scale;
        S.player.y = GROUND + g.player.y / scale;
      }
      c.save();
      c.scale(scale, scale);
      c.translate(0, -GROUND);
      layers(S.time, 1, back);
      c.restore();
    }
  };
}
