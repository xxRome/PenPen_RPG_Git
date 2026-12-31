// v55.10: low-HP alert (xxRome, Bosses & mechanics chat — spec
// boss-mechanics/HP_ALERT.md). State-based, not trigger-based: the
// alert is ON while player HP is <= 30% of max HP and OFF as soon as
// HP is above 30%. The sound is the auditioned A2 Am9 sine chime,
// synthesised with WebAudio exactly as the approved preview played it
// — no audio asset, so the shipped sound matches note-for-note.
// The app owns the AudioContext and the sound switch (same pattern as
// cast-audio.js); this module only schedules oscillators on the
// context it is handed and never touches a sounding chord again.
export const LOW_HP_NOTES=[220,261.63,329.63,392,493.88] // A3 C4 E4 G4 B4 — Am9
export const LOW_HP_STAGGER=.018 // s between successive note starts (~18ms bloom)
export const LOW_HP_ATTACK=.04 // s attack to peak per note
export const LOW_HP_DECAY=1.9 // s exponential decay per note
export const LOW_HP_INTERVAL=1.6 // s between chimes while low
export const LOW_HP_ROOT_VOL=.07 // root-note peak gain; each higher note a step softer
export const LOW_HP_VOL_STEP=.007
// v56.03: measured normalisation trim (trim = min(0.14 /
// loudest-100ms RMS, 0.85 / peak) of the raw chime; tests/
// volume-v56.03) applied at the source, and routing through the
// app's shared SFX bus (audio/buses.js) when one is passed.
export const CHIME_TRIM=1.937

// Death (hp 0) is NOT the low state: the death flow takes over there,
// so the alert stops. The boundary is cross-multiplied (hp*100 <=
// max*30) so exactly-30% is exact, with no float division drift.
export function isLowHp(hp,maxHp){
  return maxHp>0&&hp>0&&hp*100<=maxHp*30
}

// One chime: five sine notes blooming in ~18ms apart, ~40ms attack,
// ~1.9s exponential decay (the decay slightly overlaps the 1.6s repeat
// interval, as auditioned). Once scheduled, every note always plays
// out its full envelope — healing never hard-cuts a sounding chord.
export function playLowHpChime(ctx,at=ctx.currentTime,out){
  const trim=ctx.createGain();trim.gain.value=CHIME_TRIM;trim.connect(out||ctx.destination)
  LOW_HP_NOTES.forEach((hz,i)=>{
    const start=at+i*LOW_HP_STAGGER,o=ctx.createOscillator(),amp=ctx.createGain()
    o.type='sine';o.frequency.value=hz
    amp.gain.setValueAtTime(.0001,start)
    amp.gain.exponentialRampToValueAtTime(LOW_HP_ROOT_VOL-i*LOW_HP_VOL_STEP,start+LOW_HP_ATTACK)
    amp.gain.exponentialRampToValueAtTime(.0001,start+LOW_HP_DECAY)
    o.connect(amp);amp.connect(trim);o.start(start);o.stop(start+LOW_HP_DECAY+.05)
  })
}

// Repeat scheduler. The first chime fires the moment HP enters the
// low state, then one every LOW_HP_INTERVAL while it stays low.
// Leaving the state (heal above 30%, or death) schedules nothing new
// and resets, so dropping back below 30% chimes immediately again.
// `now` is seconds on any monotonic clock; emit() runs at most once
// per update, and a long stall (hidden tab, long pause) collapses to
// a single chime instead of a catch-up burst.
export function createLowHpAlert(){
  let active=false,nextAt=0
  return {
    get active(){return active},
    update(hp,maxHp,now,emit){
      if(!isLowHp(hp,maxHp)){active=false;return false}
      if(!active){active=true;nextAt=now}
      if(now>=nextAt){
        emit()
        nextAt+=LOW_HP_INTERVAL
        if(nextAt<=now)nextAt=now+LOW_HP_INTERVAL
      }
      return true
    }
  }
}
