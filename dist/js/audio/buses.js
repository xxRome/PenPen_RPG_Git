// v56.03 — the shared bus chain (xxRome, Soundtrack chat,
// 2026-12-31; brief soundtrack/VOLUME_IMPLEMENTATION_BRIEF.md).
// xxRome calibrated the balance in the preview widget as:
//   BGM sources -> MUSIC bus 0.65 -> master 0.9 -> leveller
//   SFX sources -> SFX bus 0.60 -> master 0.9 -> leveller
// with every SFX first normalised to a common measured loudness
// (the per-effect trims live in each SFX module / app.js). This
// module builds exactly that chain, once, on the game's shared
// AudioContext; the app owns the instance. There is ONE leveller
// in the whole game now — the master's (PenPen FM's and event
// SFX's private leveller instances were removed in v56.03).
// International region variants of PenPen FM (MY/JP/KR) share the
// FM module, so they route through this same MUSIC bus by
// construction.
export const BUS_GAINS = { music: 0.65, sfx: 0.60, master: 0.9 }
export const LEVELLER = { threshold: -18, knee: 20, ratio: 3.5, attack: .012, release: .30 }

export function createAudioBuses(ctx) {
  const comp = ctx.createDynamicsCompressor()
  comp.threshold.value = LEVELLER.threshold; comp.knee.value = LEVELLER.knee
  comp.ratio.value = LEVELLER.ratio; comp.attack.value = LEVELLER.attack; comp.release.value = LEVELLER.release
  const master = ctx.createGain(); master.gain.value = BUS_GAINS.master
  const music = ctx.createGain(); music.gain.value = BUS_GAINS.music
  const sfx = ctx.createGain(); sfx.gain.value = BUS_GAINS.sfx
  music.connect(master); sfx.connect(master)
  master.connect(comp); comp.connect(ctx.destination)
  return { music, sfx, master, comp }
}
