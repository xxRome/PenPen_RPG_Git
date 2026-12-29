# Ah Nine asset provenance (v55.02 regression for audit defect #4).
#
# v55.01 shipped 8 V-fleet assets converted from the RETIRED PIL masters
# (*-master-pil.png) that the implementation pack banned, instead of the
# AI crops — pixel diffs vs the shipped WebPs were <=1.3 against the PIL
# files and 39-79 against the correct sources, and the whole battery was
# green because nothing ever compared a shipped asset to its source.
#
# This test re-derives every one of the 45 pack assets from its fx-raw
# source (same keying/resize recipe as the conversion script) and
# asserts the shipped WebP matches it (mean RGBA diff over visible
# pixels < 26; calibrated: correct conversions score <= ~21, the PIL
# mix-ups scored 34-119). For the 8 defect-4 assets it additionally
# asserts the shipped file is FARTHER from the banned PIL master than
# from the AI crop. Skips cleanly when the fx-raw sources are absent
# (they live outside the repo, next to the model art).
import unittest
from pathlib import Path

from PIL import Image, ImageChops

REPO = Path(__file__).resolve().parents[1]
FX_RAW = REPO.parent / 'ah-nine-model' / 'fx-raw'
SHIPPED = REPO / 'dist' / 'assets' / 'skills' / 'ah-nine'

# game name -> (fx-raw source file, target width or None for native)
ASSETS = {
    'fx-craft-warship': ('fx-craft-warship-crop.png', 160),
    'fx-craft-gunship': ('fx-craft-gunship-crop.png', 160),
    'fx-craft-fighter': ('fx-craft-fighter-crop.png', 160),
    'fx-beamtex': ('fx-beamtex-crop.png', 384),
    'fx-beamhot': ('fx-beamhot-crop.png', 384),
    'fx-missiletrail': ('fx-missiletrail-crop.png', 512),
    'fx-smoketrail': ('fx-smoketrail-crop.png', 512),
    'fx-cannonblast': ('fx-cannonblast-crop.png', 160),
    'fx-laserstart': ('fx-laserstart-crop.png', 192),
    'fx-laserhit': ('fx-laserhit-crop.png', 192),
    'fx-dome25d': ('fx-dome25d-master.png', 1024),
    'fx-hexshock': ('fx-hexshock-master.png', 1024),
    'fx-uiring': ('fx-uiring-master.png', 1024),
    'fx-holoshards': ('fx-holoshards-master.png', 512),
    'fx-tractor': ('fx-tractor-master.png', 512),
    'fx-scansweep': ('fx-scansweep-master.png', 1024),
    'fx-disc-base': ('fx-disc-base-master.png', 1024),
    'fx-disc-ring1': ('fx-disc-ring1-master.png', 1024),
    'fx-disc-ring2': ('fx-disc-ring2-master.png', 1024),
    'fx-cone': ('fx-cone-master.png', 768),
    'fx-fireball2': ('fx-fireball2-crop.png', None),
    'fx-smokecloud': ('fx-smokecloud-crop.png', None),
    'fx-fireball': ('fx-fireball-master.png', 512),
    'fx-xburst2': ('fx-xburst2-crop.png', 512),
    'fx-xauraburst': ('fx-xauraburst-master.png', 512),
    'fx-xsparkburst': ('fx-xsparkburst-crop.png', 320),
    'fx-xsparkcone': ('fx-xsparkcone-crop.png', 512),
    'fx-mainhit': ('fx-mainhit-crop.png', 512),
    'fx-railgun-beam': ('fx-mainbeam-crop.png', None),
    'fx-carrot-pen': ('fx-carrot-pen-master.png', 512),
    'fx-wep-dagger': ('fx-wep-dagger-master.png', 256),
    'fx-wep-throwknife': ('fx-wep-throwknife-master.png', 256),
    'fx-wep-kunai': ('fx-wep-kunai-master.png', 256),
    'fx-wep-shuriken': ('fx-wep-shuriken-master.png', 256),
    'fx-wep-scalpel': ('fx-wep-scalpel-master.png', 256),
    'fx-wep-spike': ('fx-wep-spike-master.png', 256),
    'fx-wep-sai': ('fx-wep-sai-master.png', 256),
    'fx-wep-chakram': ('fx-wep-chakram-master.png', 256),
    'fx-frag-rock': ('fx-frag-rock-master.png', 128),
    'fx-frag-metal': ('fx-frag-metal-master.png', 128),
    'fx-frag-glass': ('fx-frag-glass-master.png', 128),
    'fx-frag-crystal': ('fx-frag-crystal-master.png', 128),
    'fx-frag-plate': ('fx-frag-plate-master.png', 128),
    'fx-trail-streak': ('fx-trail-streak-master.png', 512),
}
DEFECT4 = ['fx-craft-warship', 'fx-craft-gunship', 'fx-craft-fighter',
           'fx-beamtex', 'fx-beamhot', 'fx-missiletrail', 'fx-smoketrail',
           'fx-cannonblast']
# Pack §2 #6: the missile trail's bright head sits at texture-right, so
# the shipped WebP is the source flipped horizontally.
FLIPPED = {'fx-missiletrail'}


def derive(src_path, target_w, flip=False):
    im = Image.open(src_path)
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] < 250:
        out = im.convert('RGBA')
    else:
        rgb = im.convert('RGB')
        r, g, b = rgb.split()
        alpha = ImageChops.lighter(ImageChops.lighter(r, g), b)
        out = rgb.convert('RGBA')
        out.putalpha(alpha)
    if target_w and out.width > target_w:
        out = out.resize((target_w, round(out.height * target_w / out.width)),
                         Image.LANCZOS)
    return out


def mean_visible_diff(a, b):
    """Mean per-channel abs diff over pixels visible in either image."""
    if a.size != b.size:
        b = b.resize(a.size, Image.LANCZOS)
    pa, pb = a.load(), b.load()
    total, count = 0.0, 0
    w, h = a.size
    step = 1 if w * h <= 600_000 else 2
    for y in range(0, h, step):
        for x in range(0, w, step):
            ca, cb = pa[x, y], pb[x, y]
            if ca[3] > 8 or cb[3] > 8:
                total += sum(abs(ca[i] - cb[i]) for i in range(4)) / 4
                count += 1
    return total / count if count else 0.0


@unittest.skipUnless(FX_RAW.is_dir(), 'fx-raw asset sources not present')
class TestAhNineAssetProvenance(unittest.TestCase):
    def test_all_45_assets_trace_to_their_fx_raw_source(self):
        for name, (srcf, tw) in ASSETS.items():
            with self.subTest(asset=name):
                shipped = Image.open(SHIPPED / (name + '.webp')).convert('RGBA')
                expect = derive(FX_RAW / srcf, tw, flip=name in FLIPPED)
                diff = mean_visible_diff(expect, shipped)
                self.assertLess(diff, 26,
                                f'{name}: shipped WebP does not match {srcf} '
                                f'(mean visible diff {diff:.1f})')
        # 45th asset: the D backdrop is a byte copy of its WebP master.
        shipped = Image.open(SHIPPED / 'fx-d-backdrop-orbital.webp').convert('RGBA')
        master = Image.open(FX_RAW / 'fx-d-backdrop-orbital.webp').convert('RGBA')
        self.assertLess(mean_visible_diff(master, shipped), 2,
                        'fx-d-backdrop-orbital: shipped copy drifted from its master')

    def test_defect4_assets_are_not_the_banned_pil_masters(self):
        for name in DEFECT4:
            pil = FX_RAW / (name + '-master-pil.png')
            if not pil.exists():
                continue
            with self.subTest(asset=name):
                srcf, tw = ASSETS[name]
                shipped = Image.open(SHIPPED / (name + '.webp')).convert('RGBA')
                src_diff = mean_visible_diff(
                    derive(FX_RAW / srcf, tw, flip=name in FLIPPED), shipped)
                pil_diff = mean_visible_diff(derive(pil, tw), shipped)
                self.assertLess(src_diff + 10, pil_diff,
                                f'{name}: shipped WebP is closer to the banned '
                                f'PIL master (diff {pil_diff:.1f}) than to the '
                                f'AI crop (diff {src_diff:.1f})')


if __name__ == '__main__':
    unittest.main()
