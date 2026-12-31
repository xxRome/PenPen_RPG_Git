// Short synthetic envelopes. The app owns the sound switch and AudioContext.
// Voice limits apply to sound only, never to damage events.
import {PACK_CLASSES} from '../classes/packs.js'
const voices=[
  ['sine',1240,660],['sawtooth',211,49],['triangle',1480,312],
  ['sine',330,659],['sine',784,1175],['triangle',525,990],
  ['triangle',193,49],['sine',1661,659],['sine',130,493],
  // v54: pack-class voices are DERIVED from their manifests (castVoice).
  ...PACK_CLASSES.map(c=>c.castVoice)
]
// v56.03: measured normalisation trims per voice id x slot
// category (trim = min(0.14 / loudest-100ms RMS, 0.85 / peak) of
// the raw recipe; tests/volume-v56.03), applied at the source via
// one trim gain per cast, and routing through the app's shared
// SFX bus (audio/buses.js) when one is passed. Categories:
// s0 = slot 0 (id 3's slot 0 is its own special), buff = slots
// 3/4, ulti = slot 5, basic = slot 6, def = slots 1/2.
export const CAST_TRIMS={
  0:{s0:7.02,buff:6.7,ulti:4.781,basic:12.959,def:7.02},
  1:{s0:9.885,buff:6.658,ulti:4.77,basic:27.271,def:9.885},
  2:{s0:7.851,buff:6.736,ulti:4.764,basic:15.875,def:7.851},
  3:{s0:3.053,buff:6.685,ulti:4.774,basic:12.984,def:7.041},
  4:{s0:7.03,buff:6.747,ulti:4.775,basic:12.948,def:7.03},
  5:{s0:7.863,buff:6.734,ulti:4.776,basic:15.874,def:7.863},
  6:{s0:8.292,buff:6.894,ulti:4.773,basic:15.678,def:8.292},
  7:{s0:7.024,buff:6.721,ulti:4.778,basic:12.959,def:7.024},
  8:{s0:6.966,buff:6.759,ulti:4.765,basic:12.718,def:6.966},
  9:{s0:7.024,buff:6.723,ulti:4.77,basic:12.959,def:7.024},
}
export function castTrimFor(id,slot){
  const cat=slot===0?'s0':slot===6?'basic':(slot===3||slot===4)?'buff':slot===5?'ulti':'def'
  return (CAST_TRIMS[id]??CAST_TRIMS[0])[cat]
}
// v56.30: xxRome — skill cast/hit sound effect volumes −40%.
// SKILL_VOLUME is a deliberate offset applied ON TOP of the measured
// v56.03 cast trims, at the cast trim stage only, so every class
// voice and slot category scales together proportionally. CAST_TRIMS
// itself stays at its measured values — they document the v56.03
// normalisation measurement. app.js play() applies this same
// constant to the skill one-shot types (the shared hit, slap, slam,
// rain, blink and Scoopen's note cadence); nothing else routes
// through it — BGM, the kill harp, boss sounds, UI/coin and the
// jingles keep their own levels. (Same pattern as KILL_VOLUME in
// event-sfx.js, v56.11.)
export const SKILL_VOLUME=.6
export function playCast(ctx,id,slot,out){
  // Fall back to the first voice for any id without an entry: a missing
  // voice must never throw inside the game loop (an unknown id froze the
  // game on Ah Nine's first cast before this guard).
  const [shape,start,end]=voices[id]??voices[0]
  const basic=slot===6,buff=slot===3||slot===4
  const length=basic?.108:buff?.42:slot===5?.54:.23
  const trim=ctx.createGain();trim.gain.value=castTrimFor(id,slot)*SKILL_VOLUME;trim.connect(out||ctx.destination)
  function voice(type,hz,to,delay,len,vol){
    const at=ctx.currentTime+delay,o=ctx.createOscillator(),amp=ctx.createGain()
    o.type=type;o.frequency.setValueAtTime(hz,at)
    o.frequency.exponentialRampToValueAtTime(to,at+len)
    amp.gain.setValueAtTime(.0001,at)
    amp.gain.exponentialRampToValueAtTime(vol,at+.009)
    amp.gain.exponentialRampToValueAtTime(.0001,at+len)
    o.connect(amp);amp.connect(trim);o.start(at);o.stop(at+len+.01)
  }
  if(id===3&&slot===0){
    voice('sine',153,49,0,.16,.127)
    voice('sine',136,40,.114,.22,.17)
    return
  }
  if(buff){
    for(let i=0;i<3;i++)voice('sine',start*(1+i*.25),start*(1+i*.25),i*.08,length,.041)
    return
  }
  voice(shape,start,end,0,length,id===1?.033:.052)
  if(!basic)voice('sine',end,end*.51,.084,length*.76,.056)
  if(slot===5)voice('triangle',158,41,.26,.6,.08)
}
