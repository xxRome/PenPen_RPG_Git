// Approved pastry sprites and baked materials shared between maps and practice previews.
const TAU = Math.PI * 2;
const SRC = {
  "blueberry": "blueberry.webp",
  "stand": "dessert-stand.webp",
  "layerMid": "entremet-layer-mid.webp",
  "layerNarrow": "entremet-layer-narrow.webp",
  "layerWide": "entremet-layer-wide.webp",
  "tart": "fruit-tart.webp",
  "macaronLemon": "macaron-lemon.webp",
  "macaron": "macaron-pink.webp",
  "macaronPistachio": "macaron-pistachio.webp",
  "sprite": "pengy-sprite.webp",
  "scenery": "penthouse-scenery.webp",
  "petit": "petit-four.webp",
  "raspberry": "raspberry.webp",
  "royalCake": "royal-cake.webp",
  "sponge": "sponge-slice.webp",
  "strawberry": "strawberry.webp",
  "whisk": "whisk.webp",
  "gate": "gate.webp",
  "clockCarousel": "clockCarousel.webp",
  "sugarCrystal": "sugar-crystal.webp",
  "crystalCluster": "crystal-cluster.webp",
  "cloche": "glass-cloche.webp",
  "clockArm": "clockwork-arm.webp",
  "eyesSprig": "eyes-sprig.webp",
  "canopy": "canopy.webp",
  "vine": "vine.webp",
  "spiritRing": "crystal-ring.webp",
  "goldRing": "gold-ring.webp",
  "creamSeg": "cream-segment.webp",
  "icingSwirl": "icing-swirl.webp",
  "pearl": "pearl.webp",
  "crown": "icing-crown.webp",
  "gear": "brass-gear.webp",
  "sugarHalo": "sugar-halo-ring.webp",
  "venue4": "venue4-gen.webp",
  "venue5": "venue5-gen.webp",
  "venue6": "venue6-gen.webp",
  "venue7": "venue7-gen.webp"
};
let cached;
export function materials() {
  if (cached && (cached.SPR.pink || typeof document === "undefined")) return cached;
  const IMG = {};
  for (const [key, file] of Object.entries(SRC)) {
    const img = typeof Image === 'undefined' ? {} : new Image();
    img.src = new URL('../../assets/skills/pengy/atelier/' + file, import.meta.url).href;
    IMG[key] = img;
  }
  function bake(w, h, draw) {
    if (typeof document === "undefined") return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    return c;
  }
  function softSprite(r, g, b) {
    return bake(96, 96, c => {
      const gr = c.createRadialGradient(48, 48, 2, 48, 48, 47);
      gr.addColorStop(0, `rgba(${r},${g},${b},.85)`);
      gr.addColorStop(.55, `rgba(${r},${g},${b},.35)`);
      gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      c.fillStyle = gr;
      c.fillRect(0, 0, 96, 96);
    });
  }
  const SPR = {
    pink: softSprite(244, 175, 209),
    cream: softSprite(255, 243, 223),
    gold: softSprite(255, 215, 106),
    berry: softSprite(199, 62, 110),
    shadow: bake(128, 32, c => {
      const gr = c.createRadialGradient(64, 16, 2, 64, 16, 62);
      gr.addColorStop(0, 'rgba(0,0,0,.55)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gr;
      c.save();
      c.translate(64, 16);
      c.scale(1, .25);
      c.translate(-64, -16);
      c.beginPath();
      c.arc(64, 16, 62, 0, TAU);
      c.fill();
      c.restore();
    })
  };
  const MAC_COLS = [['#f6b8d0', '#e58bb0'], ['#bfe3c8', '#7fb98e'], ['#f9e2ae', '#e3b95c'], ['#d9c7f2', '#a586d6'], ['#f7c9a8', '#dd8f5c']];
  /* ---- baked pastry-splat decals: irregular blob + satellite droplets +
     drip tendrils, drawn once per material; loop only blits ---- */
  function splatSprite(base, seedN) {
    let sd = seedN;
    const sr = () => {
      sd = sd * 1664525 + 1013904223 >>> 0;
      return sd / 4294967296;
    };
    return bake(176, 176, c => {
      c.translate(88, 72);
      c.fillStyle = base;
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * TAU + sr() * .5,
          r = 26 + sr() * 30;
        c.beginPath();
        c.ellipse(Math.cos(a) * r * .72, Math.sin(a) * r * .58, r * .52, r * .40, a, 0, TAU);
        c.fill();
      }
      c.beginPath();
      c.ellipse(0, 0, 46, 38, 0, 0, TAU);
      c.fill();
      for (let i = 0; i < 11; i++) {
        const a = sr() * TAU,
          d = 52 + sr() * 30;
        c.beginPath();
        c.ellipse(Math.cos(a) * d, Math.sin(a) * d * .78, 3 + sr() * 7, 2.4 + sr() * 5, a, 0, TAU);
        c.fill();
      }
      for (let i = 0; i < 4; i++) {
        const x = -34 + i * 22 + sr() * 10,
          len = 34 + sr() * 46; /* drips run down */
        c.beginPath();
        c.ellipse(x, 30 + len / 2, 4.6 + sr() * 2.4, len / 2, 0, 0, TAU);
        c.fill();
        c.beginPath();
        c.arc(x, 32 + len, 6 + sr() * 3, 0, TAU);
        c.fill();
      }
      c.fillStyle = '#ffffff';
      c.globalAlpha = .55; /* glossy highlight */
      c.beginPath();
      c.ellipse(-16, -16, 22, 9, -.55, 0, TAU);
      c.fill();
      c.globalAlpha = .32;
      c.beginPath();
      c.ellipse(14, 8, 13, 6, -.4, 0, TAU);
      c.fill();
      c.globalAlpha = 1;
    });
  }
  const SPLAT_MATS = {
    cream: {
      cols: ['#fff3df', '#ffe3c2', '#f6b8d0'],
      frag: 'crumb',
      berry: 0
    },
    glaze: {
      cols: ['#f3a9c7', '#e58bb0', '#fff3df'],
      frag: 'crumb',
      berry: 3
    },
    macaron: {
      cols: ['#f6b8d0', '#bfe3c8', '#f9e2ae', '#8a5a34'],
      frag: 'shard',
      berry: 0
    },
    tart: {
      cols: ['#f7d98b', '#c73e6e', '#e8b06a'],
      frag: 'crumb',
      berry: 3
    },
    petit: {
      cols: ['#f3a9c7', '#fff3df', '#c73e6e'],
      frag: 'crumb',
      berry: 2
    },
    sponge: {
      cols: ['#fff3df', '#f7d9a8', '#e5484d'],
      frag: 'crumb',
      berry: 2
    },
    parade: {
      cols: ['#f3a9c7', '#f7d98b', '#bfe3c8', '#fff3df'],
      frag: 'shard',
      berry: 2
    }
  };
  const SPLATS = {};
  for (const k in SPLAT_MATS) SPLATS[k] = [splatSprite(SPLAT_MATS[k].cols[0], 1234 + k.length * 777), splatSprite(SPLAT_MATS[k].cols[1] || SPLAT_MATS[k].cols[0], 9876 + k.length * 331)];
  /* ---- baked chantilly (whipped cream) dollops: soft piped peaks/swirls ---- */
  function dollopSprite(seedN) {
    let sd = seedN;
    const sr = () => {
      sd = sd * 1664525 + 1013904223 >>> 0;
      return sd / 4294967296;
    };
    return bake(144, 112, c => {
      c.translate(72, 104);
      c.fillStyle = 'rgba(238,214,190,.95)'; /* soft shadowed base */
      c.beginPath();
      c.ellipse(0, -8, 62, 20, 0, 0, TAU);
      c.fill();
      const tiers = [[0, -16, 58, 24], [-4, -34, 46, 21], [3, -50, 34, 17], [-2, -64, 23, 13]];
      for (const [x, y, rx, ry] of tiers) {
        /* stacked piped swirls, cream-white */
        c.fillStyle = '#fffaf1';
        c.beginPath();
        c.ellipse(x, y, rx, ry, 0, 0, TAU);
        c.fill();
        c.strokeStyle = 'rgba(233,203,176,.9)';
        c.lineWidth = 3.4; /* swirl ridge */
        c.beginPath();
        c.ellipse(x, y + ry * .34, rx * .82, ry * .62, 0, .15 * Math.PI, .88 * Math.PI);
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.95)';
        c.lineWidth = 2.6;
        c.beginPath();
        c.ellipse(x - rx * .18, y - ry * .30, rx * .55, ry * .42, 0, 1.05 * Math.PI, 1.72 * Math.PI);
        c.stroke();
      }
      c.fillStyle = '#fffdf8'; /* curled peak tip */
      c.beginPath();
      c.moveTo(-13, -70);
      c.quadraticCurveTo(2, -102, 20 + sr() * 8, -96);
      c.quadraticCurveTo(8, -84, 12, -68);
      c.quadraticCurveTo(0, -60, -13, -70);
      c.fill();
      c.strokeStyle = 'rgba(233,203,176,.85)';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(-6, -72);
      c.quadraticCurveTo(4, -90, 16, -94);
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; /* glossy highlight */
      c.beginPath();
      c.ellipse(-24, -38, 17, 6, -.5, 0, TAU);
      c.fill();
    });
  }
  const DOLLOPS = [dollopSprite(4242), dollopSprite(777)];
  /* baked particle shapes, cached per colour: loop blits, never builds paths.
     Droplet points +x so velocity stretch reads along travel. */
  const PART_SPR = {};
  function partSprite(kind, col) {
    const key = kind + col;
    let s = PART_SPR[key];
    if (s) return s;
    s = bake(56, 40, c => {
      c.translate(28, 20);
      c.fillStyle = col;
      if (kind === 'drop') {
        c.beginPath();
        c.moveTo(21, 0);
        c.quadraticCurveTo(2, -14, -24, 0);
        c.quadraticCurveTo(2, 14, 21, 0);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.75)';
        c.beginPath();
        c.arc(5, -4, 4, 0, TAU);
        c.fill();
      } else if (kind === 'shard') {
        c.beginPath();
        c.moveTo(-16, 0);
        c.quadraticCurveTo(0, -18, 16, 0);
        c.quadraticCurveTo(0, 9, -16, 0);
        c.fill();
      } else {
        c.fillRect(-15, -10, 30, 20);
      }
    });
    PART_SPR[key] = s;
    return s;
  }
  const SHEEN = bake(128, 128, c => {
    const g = c.createLinearGradient(0, 0, 128, 128);
    g.addColorStop(0, 'rgba(255,243,223,.42)');
    g.addColorStop(.5, 'rgba(246,184,208,.30)');
    g.addColorStop(1, 'rgba(229,139,176,.42)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  /* real pastry sprites (generated, keyed to alpha); blit-only in the loop */
  const MACARONS = [IMG.macaron, IMG.macaronPistachio, IMG.macaronLemon];
  const BERRIES = [IMG.strawberry, IMG.raspberry, IMG.blueberry];
  const LAYER_IMGS = [IMG.layerWide, IMG.layerMid, IMG.layerNarrow, IMG.layerNarrow, IMG.layerNarrow, IMG.layerNarrow, IMG.layerNarrow, IMG.layerNarrow, IMG.layerNarrow]; /* narrow repeats for V/D layers 4+ (pack §18) */
  const band = () => {
    if (!IMG.scenery.naturalWidth) return null;
    return cached.bandImage ??= bake(1280, 720, c => {
      const w = 1280 * .94,
        h = 430,
        x = (1280 - w) / 2,
        y = 64,
        im = IMG.scenery;
      const scale = Math.max(w / im.naturalWidth, h / im.naturalHeight);
      const iw = im.naturalWidth * scale,
        ih = im.naturalHeight * scale;
      c.beginPath();
      c.rect(x, y, w, h);
      c.clip();
      c.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
      c.fillStyle = 'rgba(31,12,37,.20)';
      c.fillRect(x, y, w, h);
      const fade = c.createLinearGradient(0, y, 0, y + h);
      for (const [stop, alpha] of [[0, 0], [.14, 1], [.86, 1], [1, 0]]) fade.addColorStop(stop, 'rgba(0,0,0,' + alpha + ')');
      c.globalCompositeOperation = 'destination-in';
      c.fillStyle = fade;
      c.fillRect(x, y, w, h);
    });
  };
  return cached = {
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
  };
}
