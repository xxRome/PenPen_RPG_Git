// v55.20 — event SFX (xxRome, Soundtrack chat, 2026-12-31; brief
// soundtrack/SFX_IMPLEMENTATION_BRIEF.md, design record
// soundtrack/PENPEN_FM_SPEC.md "Event SFX"). Two sounds, both
// WebAudio-synthesised on the game's shared AudioContext.
// v56.03: both route through the app's shared SFX bus (0.60 ->
// master 0.9 -> the ONE master leveller, audio/buses.js) — this
// module's private leveller instance is removed — and each carries
// its measured normalisation trim (HARP_TRIM / FLOURISH_TRIM,
// applied at the source; recipes unchanged):
//
//   kill / merged EXP+Tuna gain — the Cmaj13 HARP LADDER (L3): one
//   Karplus-Strong harp note per kill, stepping C4 G4 B4 D5 E5 F5
//   A5 and wrapping to C4. This REPLACES the legacy kill sound (the
//   old 'clear' two-note blip the kill handler used to emit); the
//   EXP and Tuna a kill pays are part of the same event, so they
//   share the one note. The ladder position is SESSION state only
//   (this factory's closure) — never on the save object (v55.02
//   lesson) — and never resets on map change or death.
//
//   level up — the GUITAR FLOURISH: the PenPen FM Clean Electric
//   voice (Karplus-Strong, 14-pass smoothed excitation) playing an
//   ascending A-minor pentatonic flourish A E A C E, ~55 ms apart.
//
// THROTTLE: at most one harp note per 200 ms (xxRome's number).
// Kills inside the window still advance the ladder; their notes
// queue at 200 ms spacing so an AoE clear ripples up the stack
// instead of stacking chords. The queue of not-yet-sounded notes is
// capped at the ladder length (7) — kills beyond that still advance
// the ladder but their notes are dropped, never queued runaway.
// Mute mirrors hp-alert: the app gates only the audible play on the
// sound switch; kill() advances the ladder and the schedule either
// way, so the ladder keeps time silently while muted.
//
// X6 Splash Drop is deliberately NOT here: it was the L2 layering
// option and xxRome chose the harp-only L3 — do not wire it to
// kills.

// ---- harp ladder (L3) ----
export const HARP_LADDER=[60,67,71,74,76,77,81] // C4 G4 B4 D5 E5 F5 A5 (Cmaj13 stack)
export const HARP_THROTTLE=.2 // s — at most one note per 200 ms
export const HARP_QUEUE_CAP=HARP_LADDER.length // queued notes cap = the ladder length
export const HARP_GAIN=.085 // per-note gain
export const HARP_PEAK_GAIN=.10 // the A5 step is the peak (the L3 in the name)
export const HARP_HALO_GAIN=.009 // halo sine peak on every note
export const HARP_PEAK_HALO_GAIN=.02 // halo peak on A5
export const HARP_HALO_ATTACK=.07 // s, slow bloom
export const HARP_HALO_DECAY=1.0 // s
export const HARP_PEAK_HALO_DECAY=1.5 // s, on A5
export const HARP_LP=2400 // Hz low-pass on the harp voice
export const HARP_SMOOTH=5 // excitation smoothing passes
export const HARP_DAMP=.9995 // Karplus-Strong feedback damp
export const HARP_DUR=3.2 // s of buffer rendered per note
export const HARP_PLAY=1.7 // s actually played before the release

// ---- level-up flourish (Clean Electric guitar voice, as in
// penpen-fm.js PLUCK_PROFILES.jazz / JAZZ — same numbers) ----
export const FLOURISH_NOTES=[57,64,69,72,76] // A3 E4 A4 C5 E5 — A-minor pentatonic, ascending
export const FLOURISH_STAGGER=.055 // s between flourish notes (~55 ms)
export const GUITAR={smooth:14,damp:.9985,dur:2.4,lp:1150,shelfFreq:320,shelfGain:5,gain:.20,subGain:.05,subDur:.9}

// ---- v56.03 normalisation trims (measured offline from the real
// recipes: trim = min(0.14 / loudest-100ms RMS, 0.85 / peak); the
// harp trim comes from the C4 note and applies to every ladder
// note incl. the A5 peak variant — see tests/volume-v56.03) ----
export const HARP_TRIM=7.817
export const FLOURISH_TRIM=1.719

// v56.11: xxRome — mob kill sound −30%. KILL_VOLUME is a deliberate
// offset applied ON TOP of the measured v56.03 harp trim, at the
// harp trim stage only, so the whole ladder (regular notes, the A5
// peak step and the halo) scales together proportionally. HARP_TRIM
// itself stays at its measured 7.817 — it documents the v56.03
// normalisation measurement. The level-up flourish is a different
// sound and is NOT scaled by this.
export const KILL_VOLUME=.70

export const mtof=m=>440*Math.pow(2,(m-69)/12)

// The output a note plays into: the app's SFX bus when the caller
// passes one, else the context destination (tests / standalone).
function sfxOut(ctx,out){return out||ctx.destination}
// One trim gain per note into the shared out.
function trimInto(ctx,trim,out){
  const t=ctx.createGain();t.gain.value=trim;t.connect(out);return t
}

// Karplus-Strong plucked string, buffer-cached per voice+pitch (the
// penpen-fm.js recipe): noise excitation smoothed `smooth` passes,
// feedback damp per sample, short fade at the buffer tail.
const ksCache=new Map()
function ksBuffer(ctx,freq,prof,rng){
  const key=(prof===GUITAR?'gtr':'harp')+'_'+Math.round(freq*10)
  let buf=ksCache.get(key)
  if(buf)return buf
  const sr=ctx.sampleRate,len=Math.floor(sr*prof.dur)
  buf=ctx.createBuffer(1,len,sr)
  const out=buf.getChannelData(0)
  const N=Math.max(2,Math.round(sr/freq)),ring=new Float32Array(N)
  for(let i=0;i<N;i++)ring[i]=rng()*2-1
  for(let pass=0;pass<prof.smooth;pass++){let prev=ring[N-1];for(let j=0;j<N;j++){const c2=ring[j];ring[j]=.5*(prev+c2);prev=c2}}
  let idx=0
  for(let i=0;i<len;i++){const c3=ring[idx],nxt=ring[(idx+1)%N];ring[idx]=prof.damp*.5*(c3+nxt);out[i]=c3;idx=(idx+1)%N}
  const fade=Math.floor(sr*.08)
  for(let i=0;i<fade;i++)out[len-1-i]*=i/fade
  ksCache.set(key,buf)
  return buf
}
const HARP_PROF={smooth:HARP_SMOOTH,damp:HARP_DAMP,dur:HARP_DUR}

// One harp note at time `at` (the caller's audio clock). The string
// rings in a 3.2 s buffer but is played ~1.7 s, with a short release
// ramp over the last 150 ms so the stop never clicks. The halo is a
// sine at 2x the note frequency blooming slowly underneath; on the
// A5 peak step both the note and the halo step up.
export function playHarpNote(ctx,midi,at=ctx.currentTime,peak=false,rng=Math.random,out){
  const dst=trimInto(ctx,HARP_TRIM*KILL_VOLUME,sfxOut(ctx,out)),freq=mtof(midi)
  const src=ctx.createBufferSource();src.buffer=ksBuffer(ctx,freq,HARP_PROF,rng)
  const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=HARP_LP
  const g=ctx.createGain(),vol=peak?HARP_PEAK_GAIN:HARP_GAIN
  g.gain.setValueAtTime(vol,at)
  g.gain.setValueAtTime(vol,at+HARP_PLAY-.15)
  g.gain.exponentialRampToValueAtTime(.0001,at+HARP_PLAY)
  src.connect(f);f.connect(g);g.connect(dst)
  src.start(at);src.stop(at+HARP_PLAY+.05)
  const halo=ctx.createOscillator();halo.type='sine';halo.frequency.value=freq*2
  const hg=ctx.createGain(),hv=peak?HARP_PEAK_HALO_GAIN:HARP_HALO_GAIN,hd=peak?HARP_PEAK_HALO_DECAY:HARP_HALO_DECAY
  hg.gain.setValueAtTime(.0001,at)
  hg.gain.exponentialRampToValueAtTime(hv,at+HARP_HALO_ATTACK)
  hg.gain.exponentialRampToValueAtTime(.0001,at+hd)
  halo.connect(hg);hg.connect(dst)
  halo.start(at);halo.stop(at+hd+.05)
}

// One Clean Electric guitar note (the flourish voice): KS string
// through a 1150 Hz low-pass and a +5 dB / 320 Hz low-shelf, plus
// the sub-octave sine layer — the penpen-fm.js melNote recipe.
function guitarNote(ctx,midi,t,rng,out){
  const dst=trimInto(ctx,FLOURISH_TRIM,sfxOut(ctx,out)),freq=mtof(midi)
  const src=ctx.createBufferSource();src.buffer=ksBuffer(ctx,freq,GUITAR,rng)
  const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=GUITAR.lp
  const shelf=ctx.createBiquadFilter();shelf.type='lowshelf';shelf.frequency.value=GUITAR.shelfFreq;shelf.gain.value=GUITAR.shelfGain
  const g=ctx.createGain();g.gain.value=GUITAR.gain
  src.connect(f);f.connect(shelf);shelf.connect(g);g.connect(dst);src.start(t)
  const sub=ctx.createOscillator();sub.type='sine';sub.frequency.value=freq/2
  const sg=ctx.createGain()
  sg.gain.setValueAtTime(.0001,t)
  sg.gain.exponentialRampToValueAtTime(GUITAR.subGain,t+.012)
  sg.gain.exponentialRampToValueAtTime(.0001,t+GUITAR.subDur)
  sub.connect(sg);sg.connect(dst);sub.start(t);sub.stop(t+GUITAR.subDur+.1)
}

// The level-up flourish: five guitar notes ascending A E A C E,
// staggered ~55 ms, ~1.4 s of total ring.
export function playFlourish(ctx,at=ctx.currentTime,rng=Math.random,out){
  FLOURISH_NOTES.forEach((m,i)=>guitarNote(ctx,m,at+i*FLOURISH_STAGGER,rng,out))
}

// The ladder + throttle state. One instance per page session (the
// app owns it); all state is closure state, never the save object.
// kill(now) advances the ladder by one step and returns the note to
// play — {midi, step, peak, at} with `at` on the caller's clock —
// or null when the queue is full and this kill's note is dropped
// (the ladder still advanced). `now` is seconds on any monotonic
// clock the caller uses consistently (the app passes the shared
// AudioContext's currentTime).
export function createEventSfx(){
  let ladder=0,lastAt=-Infinity
  let times=[] // scheduled note times not yet sounded, ascending
  const log=[]
  function kill(now){
    const step=ladder%HARP_LADDER.length
    const note={midi:HARP_LADDER[step],step,peak:step===HARP_LADDER.length-1}
    ladder++
    times=times.filter(t=>t>now)
    if(times.length>=HARP_QUEUE_CAP){
      log.push({...note,at:null,dropped:true})
      if(log.length>64)log.shift()
      return null
    }
    const at=Math.max(now,lastAt+HARP_THROTTLE)
    lastAt=at;times.push(at)
    const played={...note,at}
    log.push(played)
    if(log.length>64)log.shift()
    return played
  }
  return {
    kill,
    state:()=>({ladderIndex:ladder,nextStep:ladder%HARP_LADDER.length,queued:times.length,log:log.map(e=>({...e}))}),
  }
}
