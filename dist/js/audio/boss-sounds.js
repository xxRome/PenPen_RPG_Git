// v55.12 — boss attack sounds (xxRome, Bosses & mechanics chat,
// 2026-12-31; recipes locked in boss-mechanics/
// BOSS_ATTACKS_STANDARD.md after in-chat auditions). Every standard
// attack has TWO sounds, identical for every boss: a warning cue at
// warning start and an execution sound at the fire/strike moment —
// Ball HG3-L2 handgun loading + W3 Compact Howitzer, Platform
// R3 Rolling Rumble + H1-L1 huge stone crack, Vertical C1-L1 orbital
// cannon charge + F-L3 orbital beam. All WebAudio-synthesised, no
// audio assets (same pattern as app.js sfx / cast-audio.js /
// hp-alert.js): the app owns the AudioContext and the sound switch
// and only calls playBossSound for 'boss' events from the game.
// Warning cues are soft; execution sounds a step louder, never above
// the player's own skill sounds.

// v56.03 — normalisation trims (measured offline from the real
// recipes: trim = min(0.14 / loudest-100ms RMS, 0.85 / peak);
// tests/volume-v56.03) and the shared SFX bus routing: every layer
// plays through one trim gain into the caller's `out` (the app's
// SFX bus, audio/buses.js) or the destination when none is passed.
export const BOSS_TRIMS={ballwarn:6.604,ballfire:2.028,platwarn:7.616,platfire:2.145,vertwarn:3.744,vertfire:1.805}
function route(ctx,amp,out,trim){
  const tg=ctx.createGain();tg.gain.value=trim??1
  amp.connect(tg);tg.connect(out||ctx.destination)
}

// One noise source per layer: white, or brown (integrated, leaky)
// for the rumble tails. Buffer length covers the layer's duration.
function noiseSource(ctx,dur,brown=false){
  const len=Math.max(1,Math.ceil(ctx.sampleRate*dur))
  const buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0)
  let last=0
  for(let i=0;i<len;i++){
    const w=Math.random()*2-1
    if(brown){last=(last+.02*w)/1.02;d[i]=last*3.5}else d[i]=w
  }
  const src=ctx.createBufferSource();src.buffer=buf
  return src
}
function tone(ctx,{type='sine',from,to,at,dur,vol,out,trim}){
  const o=ctx.createOscillator(),amp=ctx.createGain()
  o.type=type;o.frequency.setValueAtTime(from,at)
  if(to&&to!==from)o.frequency.exponentialRampToValueAtTime(to,at+dur)
  amp.gain.setValueAtTime(.0001,at)
  amp.gain.exponentialRampToValueAtTime(vol,at+.012)
  amp.gain.exponentialRampToValueAtTime(.0001,at+dur)
  o.connect(amp);route(ctx,amp,out,trim);o.start(at);o.stop(at+dur+.05)
}
function noise(ctx,{at,dur,vol,type='lowpass',from,to,q,brown=false,tremolo=null,out,trim}){
  const src=noiseSource(ctx,dur+.05,brown),f=ctx.createBiquadFilter(),amp=ctx.createGain()
  f.type=type;if(q)f.Q.value=q
  f.frequency.setValueAtTime(from,at)
  if(to&&to!==from)f.frequency.exponentialRampToValueAtTime(to,at+dur)
  amp.gain.setValueAtTime(.0001,at)
  amp.gain.exponentialRampToValueAtTime(vol,at+.015)
  amp.gain.exponentialRampToValueAtTime(.0001,at+dur)
  src.connect(f);f.connect(amp);route(ctx,amp,out,trim)
  if(tremolo){
    const lfo=ctx.createOscillator(),lg=ctx.createGain()
    lfo.type='sine';lfo.frequency.value=tremolo.rate;lg.gain.value=vol*tremolo.depth*.5
    lfo.connect(lg);lg.connect(amp.gain);lfo.start(at);lfo.stop(at+dur+.05)
  }
  src.start(at);src.stop(at+dur+.05)
}

// Ball warning — HG3-L2 handgun loading, all inside the wind-up:
// magazine slapped in at ~0.03-0.13 s (low thump + metallic
// clicks), slide scrape 0.26-0.39 s, slide-slam at ~0.40 s, then
// loaded silence with one final faint click at ~0.86 s. v55.14: the
// whole timeline scales by the boss's warning duration (identical
// at the 1.0 s default), so on DTL's 0.8 s floor warning the final
// click lands at 0.86 x 0.8 = 0.688 s — still inside the warning,
// ahead of the shot — instead of 0.06 s after it.
export function playBallWarning(ctx,at=ctx.currentTime,dur=1,out){
  const trim=BOSS_TRIMS.ballwarn
  const t=off=>at+off*dur
  tone(ctx,{out,trim,from:225,to:150,at:t(.03),dur:.1*dur,vol:.11}) // mag thump
  noise(ctx,{out,trim,at:t(.03),dur:.1*dur,vol:.09,from:800}) // lowpassed slap body
  noise(ctx,{out,trim,at:t(.05),dur:.03*dur,vol:.05,type:'bandpass',from:2650,q:6}) // metallic clicks
  noise(ctx,{out,trim,at:t(.09),dur:.03*dur,vol:.045,type:'bandpass',from:2900,q:6})
  noise(ctx,{out,trim,at:t(.26),dur:.13*dur,vol:.06,type:'bandpass',from:1550,to:2150,q:2}) // slide scrape
  noise(ctx,{out,trim,at:t(.40),dur:.025*dur,vol:.06,type:'bandpass',from:2750,q:6}) // slide-slam clicks
  noise(ctx,{out,trim,at:t(.415),dur:.025*dur,vol:.05,type:'bandpass',from:2350,q:6})
  tone(ctx,{out,trim,from:180,to:120,at:t(.40),dur:.08*dur,vol:.09}) // slam thump
  noise(ctx,{out,trim,at:t(.86),dur:.02*dur,vol:.025,type:'bandpass',from:2500,q:6}) // final faint click
}
// Ball execution — W3 Compact Howitzer: muzzle crack, concussive
// boom, blast wash, compact rumble tail (air clear before the next
// reload begins).
export function playBallShot(ctx,at=ctx.currentTime,out){
  const trim=BOSS_TRIMS.ballfire
  noise(ctx,{out,trim,at,dur:.07,vol:.16,from:5600}) // muzzle crack
  tone(ctx,{out,trim,from:140,to:34,at,dur:.55,vol:.15}) // concussive boom
  tone(ctx,{out,trim,type:'triangle',from:280,to:68,at,dur:.4,vol:.05}) // soft harmonic
  noise(ctx,{out,trim,at,dur:.26,vol:.1,from:3600,to:300}) // blast wash
  noise(ctx,{out,trim,at,dur:.6,vol:.08,from:280,to:100,brown:true,tremolo:{rate:8,depth:.5}}) // rumble tail
}
// Platform warning — R3 Rolling Rumble, spanning the warning:
// layer 1 lowpass 500->180 with ~16 Hz tremolo, layer 2 enters at
// +0.45 s (420->140, ~13 Hz, slightly louder), plus a faint triangle
// harmonic slide so small speakers reproduce the rumble.
export function playPlatformWarning(ctx,at=ctx.currentTime,dur=1,out){
  const trim=BOSS_TRIMS.platwarn
  noise(ctx,{out,trim,at,dur,vol:.1,from:500,to:180,brown:true,tremolo:{rate:16,depth:.7}})
  noise(ctx,{out,trim,at:at+.45,dur:Math.max(.1,dur-.45),vol:.12,from:420,to:140,brown:true,tremolo:{rate:13,depth:.6}})
  tone(ctx,{out,trim,type:'triangle',from:320,to:150,at,dur,vol:.025})
}
// Platform execution — H1-L1 huge stone crack: one huge single
// break (band-passed bursts at 640/420 Hz, each with a faint
// high-pass trace layer for small speakers), sub-thud, ~7 slow chunk
// tumbles, short low rumble tail.
export function playPlatformStrike(ctx,at=ctx.currentTime,out){
  const trim=BOSS_TRIMS.platfire
  noise(ctx,{out,trim,at,dur:.16,vol:.16,type:'bandpass',from:640,q:1.2})
  noise(ctx,{out,trim,at,dur:.16,vol:.026,type:'highpass',from:3000}) // trace layer ~16%
  noise(ctx,{out,trim,at:at+.02,dur:.13,vol:.13,type:'bandpass',from:420,q:1.2})
  noise(ctx,{out,trim,at:at+.02,dur:.13,vol:.021,type:'highpass',from:3000})
  tone(ctx,{out,trim,from:84,to:24,at,dur:.55,vol:.15}) // sub-thud
  tone(ctx,{out,trim,type:'triangle',from:168,to:48,at,dur:.4,vol:.05})
  const chunks=[[620,.05],[480,.13],[390,.22],[330,.30],[280,.39],[245,.47],[220,.54]]
  for(const [hz,off] of chunks)noise(ctx,{out,trim,at:at+off,dur:.05,vol:.05,type:'bandpass',from:hz,q:2})
  noise(ctx,{out,trim,at,dur:.55,vol:.07,from:190,to:75}) // rumble tail
}
// Vertical warning — C1-L1 orbital cannon charge: clean rising sine
// whine 150->1200 Hz over the warning with a soft harmonic, and
// energy pulses quickening as it climbs (150 x 2^(i/2) at 0 / 0.24 /
// 0.44 / 0.60 / 0.72 / 0.82 / 0.90 s), peaking at the strike — the
// pitch rise mirrors the indicator's rising fill.
export function playVerticalWarning(ctx,at=ctx.currentTime,dur=1,out){
  const trim=BOSS_TRIMS.vertwarn
  tone(ctx,{out,trim,from:150,to:1200,at,dur,vol:.06})
  tone(ctx,{out,trim,from:300,to:2400,at,dur,vol:.02})
  const times=[0,.24,.44,.60,.72,.82,.90]
  times.forEach((off,i)=>tone(ctx,{out,trim,from:150*2**(i/2),at:at+off*dur,dur:.05,vol:.05}))
}
// Vertical execution — F-L3 orbital beam firing: beam zap over a
// sine zap, concussive boom, blast wash, tamed sizzle, rumble tail.
export function playVerticalStrike(ctx,at=ctx.currentTime,out){
  const trim=BOSS_TRIMS.vertfire
  tone(ctx,{out,trim,type:'sawtooth',from:820,to:80,at,dur:.34,vol:.1}) // beam zap
  tone(ctx,{out,trim,from:640,to:100,at,dur:.34,vol:.08}) // sine zap under it
  tone(ctx,{out,trim,from:84,to:22,at,dur:.65,vol:.15}) // concussive boom
  noise(ctx,{out,trim,at,dur:.3,vol:.09,from:2200,to:220}) // blast wash
  noise(ctx,{out,trim,at,dur:.5,vol:.03,type:'highpass',from:2400}) // tamed sizzle
  noise(ctx,{out,trim,at,dur:.75,vol:.07,from:220,to:65,brown:true}) // rumble tail
}

export const BOSS_SOUND_RECIPES={
  ballwarn:playBallWarning,ballfire:playBallShot,
  platwarn:playPlatformWarning,platfire:playPlatformStrike,
  vertwarn:playVerticalWarning,vertfire:playVerticalStrike,
}
// v55.13: the two SPANNING warning recipes (Platform rumble, Vertical
// charge) take the boss's actual warning duration — 1.0 s on NEL,
// 0.9 s on CCL — so the rumble spans the warning and the charge
// peaks at the strike on every line. v55.14: the Ball loading recipe
// scales by the same duration (its last click lands at 0.86 x dur,
// inside even DTL's 0.8 s floor warning). `dur` defaults to 1.
export function playBossSound(ctx,name,dur,out){
  if(name==='ballwarn')return playBallWarning(ctx,ctx.currentTime,dur??1,out)
  if(name==='platwarn')return playPlatformWarning(ctx,ctx.currentTime,dur??1,out)
  if(name==='vertwarn')return playVerticalWarning(ctx,ctx.currentTime,dur??1,out)
  BOSS_SOUND_RECIPES[name]?.(ctx,ctx.currentTime,out)
}
