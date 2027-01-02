// v55.18 — PenPen FM: the continuous generative lofi soundtrack
// (xxRome, Soundtrack chat, 2026-12-31; spec soundtrack/
// PENPEN_FM_SPEC.md + IMPLEMENTATION_BRIEF.md — the audition build
// in that chat is the reference implementation and this module is a
// faithful port of it: same recipes, same tuning numbers, same
// tables). One engine, parameters only: 70 BPM A-minor lofi that
// starts on the first user gesture and NEVER stops or restarts —
// contexts (grind / shop / home / boss / pause), SG line flavours
// and international regions change parameters only, and every change
// lands under the v56.03 2-FULL-BARS rule: the bar in progress when
// the change is requested finishes, one more full bar plays, and
// the change lands on the following bar line — one rule for SG and
// international alike (this supersedes the v55.18 8-bar phrase
// boundary; the drum phrasing itself is unchanged: 16-bar cycle,
// light fill bar 8 -> mutate -> heavy fill bar 16 -> fresh phrase).
//
// v56.04 — Poolside (Soundtrack chat kit, ported by hand onto this
// post-v56.03 module; xxRome's rulings in soundtrack/
// POOLSIDE_VETTING.md): international regions (MY/JP/KR — anything
// but SG) run the lounge orchestration on this same engine:
// 96 BPM, stereo Rhodes with early-decaying tines, layered lounge
// bass, syncopated loungePad figures, a brighter pluck (filter
// x2.3, gain x0.8 — JP's koto included), modelled toms for fills
// (SG keeps the sampled path), lighter drums (x0.37), an offbeat
// shaker through its own filter path, hat-swing 0.085 instead of
// 0.28, and motif/anticipation thinning while sparsePad. SG keeps
// the v55.18 arrangement verbatim (70 BPM, mono). Poolside changes
// BGM only: it routes through the same MUSIC bus (no private
// volume), the single leveller stands, and ALL switching —
// Poolside's included — obeys the 2-full-bars rule above (the
// kit's next-bar intl switching was ruled MOOT and is not
// shipped). The scheduler reanchor in pump() (a >500 ms lag snaps
// to now instead of bursting a backlog of old notes) came with
// the kit and applies in SG too.
//
// The app owns the AudioContext and the sound switch (same pattern
// as cast-audio.js / hp-alert.js / boss-sounds.js): it hands the
// engine the shared context once, then feeds it resolved context
// facts every frame. ALL engine state lives in the factory closure
// below — session state only, never on the save object (v55.02
// lesson). Music runs through its own bus under the same master
// switch: muting silences the bus while the scheduler keeps time
// (mirrors the hp-alert mute behaviour), so unmuting rejoins the
// stream mid-phrase. Boss sounds and the low-HP Am9 chime are
// untouched — the boss context (drums out + 900 Hz muffle + -3 dB)
// is what keeps the music out of their way.
//
// Shipping defaults as auditioned: sampled toms ON with the modelled
// two-head toms as automatic fallback, melody motifs ON, chord
// voice-leading + anticipation ON. Rain, vinyl crackle, mix glue,
// humanizing and cross-stick were REMOVED by xxRome during the
// auditions — do not reintroduce them. Everything mono and dry
// in SG (v56.04: international Poolside goes stereo, see above).
// The only audio files in the system are the four tom samples
// (assets/audio/toms/*.ogg): Virtuosity Drums, CC0 1.0 public
// domain (https://github.com/sfzinstruments/virtuosity_drums).

// ---- Chord pool (brief data table: bass MIDI, notes MIDI,
// function, root pitch class). Keys use JS-safe spellings; `label`
// carries the display spelling where it differs.
export const CHORDS={
  Am9:{b:33,notes:[57,60,64,67,71],f:'T',r:9},Am7:{b:33,notes:[57,60,64,67],f:'T',r:9},
  AmAdd9:{b:33,notes:[57,64,71,72,76],f:'T',r:9,label:'Am(add9)'},Asus4:{b:33,notes:[57,62,64,69],f:'T',r:9},
  Cmaj9:{b:36,notes:[52,55,59,62,64],f:'T',r:0},C69:{b:36,notes:[52,55,57,62,69],f:'T',r:0,label:'C6/9'},
  Ebmaj9:{b:39,notes:[55,58,62,65,67],f:'T',r:3},
  Fmaj9:{b:41,notes:[53,57,60,64,67],f:'S',r:5},F69:{b:41,notes:[53,57,60,62,67],f:'S',r:5,label:'F6/9'},
  FmajSharp11:{b:41,notes:[53,57,60,64,71],f:'S',r:5,label:'Fmaj7#11'},
  Dm9:{b:38,notes:[53,57,60,64,69],f:'S',r:2},Dm7:{b:38,notes:[53,57,60,65],f:'S',r:2},
  D9:{b:38,notes:[54,57,60,64,69],f:'S',r:2},
  Bm7b5:{b:35,notes:[50,53,57,59],f:'S',r:11},Bm7:{b:35,notes:[50,54,57,59],f:'S',r:11},
  Em7:{b:40,notes:[55,59,62,64,67],f:'S',r:4},Em9:{b:40,notes:[55,59,62,64,66],f:'S',r:4},
  Gm7:{b:43,notes:[55,58,62,65],f:'S',r:7},Bbmaj9:{b:34,notes:[50,53,57,60,62],f:'S',r:10},
  Fm9:{b:41,notes:[56,60,63,67,68],f:'S',r:5},
  Esus4:{b:40,notes:[52,57,59,64],f:'D',r:4},E7:{b:40,notes:[56,59,62,65],f:'D',r:4},
  E9:{b:40,notes:[56,59,62,66],f:'D',r:4},
  G7:{b:43,notes:[55,59,62,65,67],f:'D',r:7},G9:{b:43,notes:[55,59,62,65,69],f:'D',r:7},
  Gmaj9:{b:43,notes:[55,59,62,66,69],f:'D',r:7},
  A7:{b:33,notes:[57,61,64,67],f:'D',r:9},
  Fsdim7:{b:42,notes:[57,60,63,66],f:'P',r:6,label:'F#dim7'},Cdim7:{b:36,notes:[57,60,63,66],f:'P',r:0},
}
export const CHORD_KEYS=Object.keys(CHORDS)
// Harmonic-function flow weights (T/S/D/P), root-interval bonus by
// semitone distance, and explicit resolution bonuses — ported as-is
// from the audition build (spec §Core loop v2).
export const FLOW={T:{T:2,S:5,D:4,P:1},S:{T:3,S:3,D:6,P:2},D:{T:7,S:1,D:2,P:2},P:{T:5,S:3,D:5,P:0}}
export const INTB={0:-5,1:0,2:2,3:1,4:1.5,5:2.5,6:-2,7:3,8:1.5,9:1,10:2,11:0.5}
export const RESOLUTIONS={'Esus4>E7':8,'Esus4>E9':8,'Asus4>Am9':7,'Asus4>Am7':7,'Asus4>AmAdd9':6,
  'Fsdim7>G7':7,'Fsdim7>G9':7,'Cdim7>Dm9':6,'Cdim7>D9':6,'A7>Dm9':8,'A7>Dm7':8,'A7>D9':7}
// Melody scales (MIDI) and chord-pool biases per region; the DTL
// line bias lives in rollNext (SG grind only, like all line rules).
export const REGION_SCALES={SG:[69,72,74,76,79,81,84],MY:[69,71,72,74,76,78,79,81,84],
  JP:[69,70,74,76,77,81,82],KR:[69,72,74,76,78,79,81,84],
  // v57.04 (Taiwan expansion): TW reuses the KR pentatonic scale —
  // a region entry must exist or REGION_SCALES[region] is undefined.
  TW:[69,72,74,76,78,79,81,84],
  // v58.00 (China expansion): CN reuses the KR pentatonic scale too.
  CN:[69,72,74,76,78,79,81,84]}
export const REGION_BIAS={SG:{},MY:{D9:2,Gmaj9:2,Em9:2,G9:1.8},
  JP:{Fmaj9:2,Dm9:2,Bbmaj9:2,Dm7:1.8},KR:{Gmaj9:2,Cmaj9:2,Fmaj9:1.8,E9:1.8},
  TW:{Gmaj9:2,Cmaj9:2,Fmaj9:1.8,E9:1.8},
  CN:{Gmaj9:2,Cmaj9:2,Fmaj9:1.8,E9:1.8}}
export const DTL_BIAS={Dm9:2.2,Fm9:2.2,Bm7b5:2.2,Dm7:2.2}
// Karplus-Strong pluck profiles: Clean Electric (jazz box) is the
// locked melody guitar; Japan switches the same engine to koto.
export const PLUCK_PROFILES={jazz:{smooth:14,damp:0.9985,dur:2.4,lp:1150,g:1},
  koto:{smooth:5,damp:0.9968,dur:2.0,lp:2600,g:0.95}}
export const JAZZ={gain:0.20,shelfFreq:320,shelfGain:5,subGain:0.05,subDur:0.9}
// Two toms only: high 174 Hz, floor 80 Hz; the resonant head at 4/3
// and everything else derives from these two numbers.
export const TOMS={H:{f:174,dur:0.55},L:{f:80,dur:0.68}}
export const RESO_RATIO=4/3
// Sampled tom layers (vl7 soft / vl15 hard, velocity >= 0.8 switches
// layer), playback rates retune them onto 174 / 80 Hz; gain factors
// mid 0.62 / hard 0.50 (the final levelled mix pass).
export const SAMPLE_URL={H:{mid:'assets/audio/toms/lofi_htom_center_vl7.ogg',hard:'assets/audio/toms/lofi_htom_center_vl15.ogg'},
  L:{mid:'assets/audio/toms/lofi_ltom_center_vl7.ogg',hard:'assets/audio/toms/lofi_ltom_center_vl15.ogg'}}
export const SAMPLE_RATE={H:0.961,L:0.708}
// Kick pattern library (16 steps). Velocities: downbeat 1.0,
// syncopated 0.65-0.85, 2nd of a double 0.55, step-15 pickup 0.5.
// Snares fixed on steps 4 & 12; at most one ghost tap per bar.
export const KICK_PATTERNS=['K--K----KK-----K','K------K--K-----','K-----K---K-----',
  'K--K------K--K--','K------KK-------','K-----K------K--','K--K--K---------',
  'K-------K--K--K-','K-----K-------K-','K--K----K--K----','K---------KK---K','K------K--------']
export const GHOST_STEPS=[2,3,7,7,9,11,11,15]
// Fill libraries (16 steps; only steps 8-15 used — the half-bar
// cap) plus the generator's motif cells and per-hit dynamics cycle.
export const LIGHT_FILLS=['--------gS--SSHL','--------g--SS-HL','--------g---S-HL','--------HL-g-SSL','--------gS-H-S-L']
export const HEAVY_FILLS=['--------SSH-LSSL','--------gSS-SSHL','--------S-SSHHLL','--------HS-LgSHL','--------gS-SSHHL']
export const FILL_DYN=[0.55,0.85,0.65,1.0,0.75,1.1]
const CELLS_HEAVY_FIRST=['SSH-','gSS-','S-SS','SSHL','HS-L','gSSH']
const CELLS_FIRST_L=['----','g---','gS--','S---','-g--','H---','----']
const CELLS_END=['SSHL','S-SS','S-HL','--SL','gSSL','-SHL','SS-L']
export const CFG={bpm:70,cut:1100,melDensity:0.16,drums:0.55,bass:0.20,pad:0.17,oneBarWeight:0.7,secondStrike:0.55}
// Music bus levels. v55.18 shipped absolute levels base 0.9 /
// boss 0.64 (-3 dB) / pause 0.57 (-4 dB); v55.20 trimmed the whole
// bus x0.75 (0.675 / 0.48 / 0.4275). v56.03 (xxRome's calibrated
// bus chain, audio/buses.js): FM routes through the shared MUSIC
// bus (0.65), the x0.75 trim is superseded and removed, and the
// context levels are RELATIVE multipliers on that bus preserving
// the shipped proportions: grind 1.0, boss x0.711 (0.48/0.675),
// pause x0.633 (0.4275/0.675); shop/home keep the base proportion.
export const BUS_REL={base:1,boss:0.711,pause:0.633}

export const chordLabel=k=>CHORDS[k].label||k
export const mtof=m=>440*Math.pow(2,(m-69)/12)

// Transition scoring (spec §Core loop v2): function flow + root
// interval + explicit resolutions + a dominant pull home. Same
// chord straight after itself is banned outright.
export function scoreNext(from,to){
  if(from===to)return -999
  const a=CHORDS[from],b=CHORDS[to]
  let s=FLOW[a.f][b.f]+INTB[(b.r-a.r+12)%12]
  const res=RESOLUTIONS[from+'>'+to]
  if(res)s+=res
  if(a.f==='D'&&(b.r===9||b.r===0))s+=2
  return s
}
// Weighted random pick among the good scores, with the region bias
// and (SG grind only) the DTL line bias folded into the weights,
// and the v1 anti-repeat rule: no 4-bar sequence repeats.
export function rollNext(from,{line=null,region='SG',seqHist=[],rng=Math.random}={}){
  let best=null
  for(let tries=0;tries<10;tries++){
    const cand=[],w=[];let tot=0
    for(const k of CHORD_KEYS){
      const s=scoreNext(from,k)
      if(s<=-2)continue
      let weight=Math.pow(2,s)
      if(line==='DTL'&&DTL_BIAS[k])weight*=DTL_BIAS[k]
      const rb=REGION_BIAS[region]?.[k]
      if(rb)weight*=rb
      cand.push(k);w.push(weight);tot+=weight
    }
    let roll=rng()*tot,c=cand[0]
    for(let i=0;i<cand.length;i++){roll-=w[i];if(roll<=0){c=cand[i];break}}
    const seq=seqHist.slice(-3).concat([c]).join('>'),joined=seqHist.join('>')
    best=c
    if(seqHist.length<4||joined.indexOf(seq)===-1)break
  }
  return best
}
// Fill validation (spec §Fills / §Fill generation / §Fill length
// cap): half-bar figures only, built and judged on steps 8-15.
export function fillOK(str,kind){
  let hits=0,rests=0,run=0,maxRun=0,gs=0,hasS=false,hasTom=false
  for(let i=8;i<16;i++){
    const c=str.charAt(i)
    if(c==='-'){rests++;run=0}
    else{hits++;run++;if(run>maxRun)maxRun=run;if(c==='S')hasS=true;if(c==='H'||c==='L')hasTom=true;if(c==='g')gs++}
  }
  if(!hasS)return false
  if(kind==='H'&&!hasTom)return false
  if(kind==='L'&&(hits<3||hits>6))return false
  if(kind==='H'&&(hits<5||hits>7))return false
  if(rests<(kind==='H'?1:2))return false
  if(maxRun>(kind==='H'?6:5))return false
  if(gs>2||str.indexOf('gg')!==-1)return false
  const last=str.charAt(15)
  return last==='S'||last==='L'
}
export function genFillPattern(kind,rng=Math.random){
  const pick=a=>a[Math.floor(rng()*a.length)]
  const lists=kind==='L'?[CELLS_FIRST_L,CELLS_END]:[CELLS_HEAVY_FIRST,CELLS_END]
  for(let attempt=0;attempt<12;attempt++){
    let str='',prev=null
    for(const list of lists){
      let c=pick(list),guard=0
      while(c===prev&&guard<4){c=pick(list);guard++}
      prev=c;str+=c
    }
    str='--------'+str
    if(fillOK(str,kind))return str
  }
  return pick(kind==='L'?LIGHT_FILLS:HEAVY_FILLS)
}
// Region from the map/stage id: SG default, Malaysia 1xxx, Japan
// 2xxx, Korea 3xxx, Taiwan 4xxx (v57.04), China 5xxx (v58.00; brief: region from map).
export function fmRegion(stage){
  return stage>=5000?'CN':stage>=4000?'TW':stage>=3000?'KR':stage>=2000?'JP':stage>=1000?'MY':'SG'
}
// Context resolution from game facts (brief behaviour contract).
// Priority: pause menu > any other open menu (shop treatment) >
// home (Hougang Village, or an international hub/airport — the
// region's home ground) > boss alive > grind. Line flavour is a
// separate output; the engine only applies it for SG grind.
export function resolveFmContext(f){
  const region=fmRegion(f.stage||0)
  let context='grind'
  if(f.menu==='pause')context='pause'
  else if(f.menu)context='shop'
  else if(f.home||(region!=='SG'&&(f.hub||f.safeHub)))context='home'
  else if(f.bossAlive)context='boss'
  const line={CC:'CCL',DT:'DTL',EW:'EWL',NS:'NSL'}[f.line]||'NEL'
  return {context,line,region}
}

// ---- The engine. One instance per page session; state is closure
// state only. Options exist for tests: rng (defaults Math.random),
// timers, and loadSample(url)->Promise<AudioBuffer|null>.
export function createPenPenFm(opts={}){
  const rng=opts.rng||Math.random
  const setInt=opts.setInterval||((f,ms)=>setInterval(f,ms))
  const clearInt=opts.clearInterval||(id=>clearInterval(id))
  const cfg={...CFG}
  // v56.04 Poolside: international = any region but SG; the lounge
  // tempo is 96 BPM against SG's 70 (cfg.bpm).
  const poolside=()=>region!=='SG'
  const tempo=()=>poolside()?96:cfg.bpm
  let actx=null,bus=null,muffle=null,muteGain=null,tomBus=null,timer=null
  let playing=false,nextStepTime=0,step=0,barCount=0,cur=null,seqHist=[],melHist={}
  let phrase=null,phraseNo=0,phraseKind=''
  let prevV=null,pendingChord=null,antiAt14=false,antiVoicing=null
  let curMotif=null,motifLast=null,curIsFill=false
  let curPat=[],curDrums=null
  const USE={motif:true,vl:true,sample:true} // shipping defaults, as auditioned
  let ctxMode='grind',line='NEL',region='SG',pending=null,pendingAtBar=null
  let busLevel=BUS_REL.base // JS-tracked relative bus target (setTargetAtTime never shows in param.value)
  let drumsOn=true,sparsePad=false,lineActive=true,scale=REGION_SCALES.SG
  let muted=false,sampledHits=0,modelledHits=0
  const pluckCache={}
  const sampleBuf={H:{},L:{}}
  let sampleLoaded=0,sampleSettled=0,sampleState='idle'
  const appliedLog=[]
  const pick=a=>a[Math.floor(rng()*a.length)]
  const rnd=(a,b)=>a+rng()*(b-a)
  const clone=o=>JSON.parse(JSON.stringify(o))

  // -- sample loading: fetch + decode the 4 Opus layers; any layer
  // that fails simply never lands in sampleBuf and the modelled tom
  // covers it (per-layer fallback in tomSampled below).
  function defaultLoadSample(url){
    return fetch(url).then(r=>{
      if(!r.ok)throw new Error('sample HTTP '+r.status)
      return r.arrayBuffer()
    }).then(ab=>new Promise((res,rej)=>{
      try{
        const p=actx.decodeAudioData(ab,res,rej)
        if(p&&p.catch)p.catch(rej)
      }catch(e){rej(e)}
    }))
  }
  const loadSample=opts.loadSample||defaultLoadSample
  function loadSamples(){
    if(sampleState==='loading'||sampleState==='ready')return
    sampleState='loading'
    for(const type of ['H','L'])for(const layer of ['mid','hard']){
      Promise.resolve().then(()=>loadSample(SAMPLE_URL[type][layer])).then(buf=>{
        if(buf){sampleBuf[type][layer]=buf;sampleLoaded++}
      }).catch(()=>{}).finally(()=>{
        sampleSettled++
        if(sampleSettled>=4)sampleState=sampleLoaded>=4?'ready':'failed'
      })
    }
  }

  // -- context application: the v56.03 2-FULL-BARS rule. update()
  // stages the request and stamps the bar in progress; the
  // scheduler applies it at the bar line once that bar plus one
  // more full bar have played out (bar >= pendingAtBar + 2) — for
  // every kind of change (context, line flavour, region), SG and
  // international alike.
  function applyPending(bar){
    if(!pending)return
    ctxMode=pending.context;line=pending.line;region=pending.region
    const requestedBar=pendingAtBar
    pending=null;pendingAtBar=null
    scale=REGION_SCALES[region]
    lineActive=(region==='SG'&&ctxMode==='grind')
    drumsOn=(ctxMode==='grind')
    sparsePad=(ctxMode==='shop'||ctxMode==='pause')
    cfg.oneBarWeight=(ctxMode==='shop'||ctxMode==='home'||ctxMode==='pause')?0.9:0.7
    cfg.cut=(lineActive&&line==='DTL')?850:((ctxMode==='home')?1300:1100)
    if(actx&&muffle){
      muffle.frequency.setTargetAtTime(ctxMode==='boss'?900:18000,actx.currentTime,0.4)
      busLevel=ctxMode==='boss'?BUS_REL.boss:(ctxMode==='pause'?BUS_REL.pause:BUS_REL.base)
      bus.gain.setTargetAtTime(busLevel,actx.currentTime,0.4)
    }
    appliedLog.push({bar,requestedBar,context:ctxMode,line,region})
    if(appliedLog.length>64)appliedLog.shift()
  }
  function update(resolved,isMuted){
    if(!resolved)return
    if(resolved.context!==ctxMode||resolved.line!==line||resolved.region!==region){
      // A NEWER request replacing a different staged one restarts
      // its own 2-full-bars count from the bar now in progress;
      // re-staging the SAME request (update runs every frame)
      // keeps the original stamp.
      if(!pending||pending.context!==resolved.context||pending.line!==resolved.line||pending.region!==resolved.region){
        pending={...resolved};pendingAtBar=barCount
      }
    }
    else{pending=null;pendingAtBar=null} // a request reverted before it lands cancels
    if(isMuted!==undefined&&isMuted!==muted){
      muted=isMuted
      if(actx&&muteGain)muteGain.gain.setTargetAtTime(muted?0:1,actx.currentTime,0.03)
    }
  }

  // -- small synth helpers (audition recipes, verbatim numbers)
  function env(g,t,a,peak,dur){
    g.gain.setValueAtTime(0.0001,t)
    g.gain.exponentialRampToValueAtTime(Math.max(peak,0.0002),t+a)
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur)
  }
  function envBloom(g,t,peak,dur){
    g.gain.setValueAtTime(0.0001,t)
    g.gain.exponentialRampToValueAtTime(Math.max(peak*0.65,0.0002),t+0.004)
    g.gain.exponentialRampToValueAtTime(Math.max(peak,0.0002),t+0.022)
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur)
  }
  function noiseBuffer(dur,brown){
    const len=Math.floor(actx.sampleRate*dur),buf=actx.createBuffer(1,len,actx.sampleRate),d=buf.getChannelData(0)
    let last=0
    for(let i=0;i<len;i++){const w=rng()*2-1;if(brown){last=(last+0.02*w)/1.02;d[i]=last*3.2}else d[i]=w}
    return buf
  }
  function makeResoIR(){
    const sr=actx.sampleRate,len=Math.floor(sr*0.45),buf=actx.createBuffer(2,len,sr)
    for(let ch=0;ch<2;ch++){
      const d=buf.getChannelData(ch);let lp=0
      for(let i=0;i<len;i++){
        const w=rng()*2-1;lp+=0.04*(w-lp)
        d[i]=lp*Math.pow(1-i/len,2.6)*3.0
      }
    }
    return buf
  }
  // Poolside Rhodes (v56.04, intl only): four-part electric piano
  // tones panned across the stereo field, one StereoPanner per
  // note; the bell-like tines (upper ratios) decay earlier than
  // the body. Browsers without createStereoPanner fall back to
  // the original mono voice (the dispatch in strike() checks).
  function loungeStrike(ch,t,dur,vol,voicing){
    const notes=voicing||ch.notes
    notes.forEach((n,i)=>{
      const pan=actx.createStereoPanner()
      pan.pan.value=(i/Math.max(1,notes.length-1)-0.5)*1.12
      pan.connect(bus)
      const start=t+i*0.006
      for(const [ratio,level,tail] of [[1,.075,1.35],[2.002,.025,.64],[3.998,.012,.29],[7.01,.006,.12]]){
        const osc=actx.createOscillator(),amp=actx.createGain()
        osc.frequency.value=mtof(n)*ratio
        const end=start+dur*tail
        amp.gain.setValueAtTime(.00001,start)
        amp.gain.exponentialRampToValueAtTime(level*vol,start+.009)
        amp.gain.exponentialRampToValueAtTime(level*vol*.34,start+dur*tail*.52)
        amp.gain.exponentialRampToValueAtTime(.00001,end)
        osc.connect(amp);amp.connect(pan);osc.start(start);osc.stop(end+.01)
      }
    })
  }
  // Poolside bass (v56.04, intl only): layered fundamental + two
  // harmonics instead of SG's single sine.
  function loungeBass(m,t,dur,vol){
    for(const [ratio,level] of [[1,.16],[2,.044],[3,.012]]){
      const o=actx.createOscillator(),g=actx.createGain()
      o.frequency.value=mtof(m)*ratio
      env(g,t,.013,level*vol,dur)
      o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur)
    }
  }
  // Rhodes: sine + triangle pair per note through the context
  // low-pass; NO tremolo anywhere (xxRome's ruling).
  function strike(ch,t,dur,vol,voicing){
    if(poolside()&&actx.createStereoPanner)return loungeStrike(ch,t,dur,vol,voicing)
    const notes=voicing||ch.notes
    for(const n of notes)for(const det of [0,4]){
      const o=actx.createOscillator();o.type=det===0?'sine':'triangle';o.frequency.value=mtof(n);o.detune.value=det-2
      const f=actx.createBiquadFilter();f.type='lowpass';f.frequency.value=cfg.cut
      const g=actx.createGain();env(g,t,0.03,cfg.pad*vol/(det===0?1:2.6),dur)
      o.connect(f);f.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+0.1)
    }
  }
  function bassNote(m,t,dur,vol){
    if(poolside())return loungeBass(m,t,dur,vol)
    const o=actx.createOscillator();o.type='sine';o.frequency.value=mtof(m)
    const g=actx.createGain();env(g,t,0.02,cfg.bass*vol,dur)
    o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur)
  }
  // Chord voice-leading: pick the rotation/offset of the next
  // chord's notes closest to the previous voicing (spec: VL +
  // anticipation stay ON as auditioned).
  function chooseVoicing(notes){
    if(!prevV||prevV.length!==notes.length)return notes.slice()
    const len=notes.length;let best=notes.slice(),bestScore=1e18
    for(let shift=0;shift<len;shift++){
      const raw=[]
      for(let i=0;i<len;i++){const src=notes[(i+shift)%len];raw.push(src+((i+shift)>=len?12:0))}
      raw.sort((a,b)=>a-b)
      for(const off of [-12,0,12]){
        const cand=raw.map(n=>n+off)
        if(cand[0]<48||cand[len-1]>88)continue
        let sc=0;for(let j=0;j<len;j++)sc+=Math.abs(cand[j]-prevV[j])
        if(sc<bestScore){bestScore=sc;best=cand}
      }
    }
    return best
  }
  // Poolside pad (v56.04, intl only): syncopated lounge figures —
  // a long opening strike plus, while grinding, off-beat chord
  // stabs and a busier, syncopated bass; quieter contexts keep the
  // long strike and (unless sparsePad) one soft bass response.
  function loungePad(ch,t,barDur,voicing){
    const beat=barDur/4
    const busy=ctxMode==='grind'
    strike(ch,t,barDur*(busy ? .70 : 1),.92,voicing)
    bassNote(ch.b,t,beat*1.76,1)
    if(busy){
      const off=pick([1.5,1.75,2.5])
      strike(ch,t+off*beat,beat*1.08,.55,voicing.slice(1))
      if(off<2&&rng()<.54)strike(ch,t+3*beat,beat*.72,.38,voicing)
      bassNote(ch.b+pick([0,7,7,12]),t+beat*pick([1.75,2,2.5]),beat*1.28,.78)
      if(rng()<.48)bassNote(ch.b+12,t+beat*3.5,beat*.5,.43)
    }else if(!sparsePad){
      bassNote(ch.b+7,t+beat*2.5,beat*1.4,.52)
    }
  }
  // Per bar the Rhodes randomly varies: 1-bar hold (~70%, 90% in
  // shop/home/pause) or a 2+2 hold with the second strike at 0.55.
  // The bass follows the same split.
  function pad(chord,t,barDur){
    const ch=CHORDS[chord]
    const voicing=USE.vl?chooseVoicing(ch.notes):ch.notes.slice()
    prevV=voicing.slice().sort((a,b)=>a-b)
    if(poolside())return loungePad(ch,t,barDur,voicing)
    if(rng()<cfg.oneBarWeight){
      strike(ch,t,barDur,1,voicing);bassNote(ch.b+12,t,barDur*0.92,1);bassNote(ch.b+19,t+barDur*0.55,barDur*0.35,0.45)
    }else{
      const half=barDur/2
      strike(ch,t,half*0.98,1,voicing);strike(ch,t+half,half*0.98,cfg.secondStrike,voicing)
      bassNote(ch.b+12,t,half*0.92,1);bassNote(ch.b+19,t+half,half*0.92,0.65)
    }
  }
  // Karplus-Strong plucked string, buffer-cached per pitch.
  function pluckBuffer(freq,profName){
    const key=profName+'_'+Math.round(freq*10)
    if(pluckCache[key])return pluckCache[key]
    const p=PLUCK_PROFILES[profName],sr=actx.sampleRate,len=Math.floor(sr*p.dur)
    const buf=actx.createBuffer(1,len,sr),out=buf.getChannelData(0)
    const N=Math.max(2,Math.round(sr/freq)),ring=new Float32Array(N)
    for(let i=0;i<N;i++)ring[i]=rng()*2-1
    for(let pass=0;pass<p.smooth;pass++){let prev=ring[N-1];for(let j=0;j<N;j++){const c2=ring[j];ring[j]=0.5*(prev+c2);prev=c2}}
    let idx=0
    for(let i=0;i<len;i++){const c3=ring[idx],nxt=ring[(idx+1)%N];ring[idx]=p.damp*0.5*(c3+nxt);out[i]=c3;idx=(idx+1)%N}
    const fade=Math.floor(sr*0.08)
    for(let i=0;i<fade;i++)out[len-1-i]*=i/fade
    pluckCache[key]=buf;return buf
  }
  function melNote(m,t,gs=1){
    const freq=mtof(m)
    const profName=(region==='JP')?'koto':'jazz',prof=PLUCK_PROFILES[profName]
    const src=actx.createBufferSource();src.buffer=pluckBuffer(freq,profName)
    const f=actx.createBiquadFilter();f.type='lowpass';f.frequency.value=prof.lp*(poolside()?2.3:1) // v56.04: brighter intl pluck (koto incl.)
    const shelf=actx.createBiquadFilter();shelf.type='lowshelf';shelf.frequency.value=JAZZ.shelfFreq;shelf.gain.value=JAZZ.shelfGain
    const g=actx.createGain();g.gain.value=JAZZ.gain*prof.g*gs*(poolside()?0.8:1)
    src.connect(f);f.connect(shelf);shelf.connect(g);g.connect(bus);src.start(t)
    const sub=actx.createOscillator();sub.type='sine';sub.frequency.value=freq/2
    const sg=actx.createGain();env(sg,t,0.012,JAZZ.subGain*gs,JAZZ.subDur)
    sub.connect(sg);sg.connect(bus);sub.start(t);sub.stop(t+JAZZ.subDur+0.1)
  }
  // KR city-pop sparkle: soft triangle arp two octaves up.
  function sparkleNote(m,t,v){
    const o=actx.createOscillator();o.type='triangle';o.frequency.value=mtof(m)
    const f=actx.createBiquadFilter();f.type='lowpass';f.frequency.value=3200
    const g=actx.createGain();env(g,t,0.004,0.028*v,0.30)
    o.connect(f);f.connect(g);g.connect(bus);o.start(t);o.stop(t+0.4)
    const o2=actx.createOscillator();o2.type='sine';o2.frequency.value=mtof(m)*2
    const g2=actx.createGain();env(g2,t,0.004,0.007*v,0.18)
    o2.connect(g2);g2.connect(bus);o2.start(t);o2.stop(t+0.25)
  }
  // MY seruling: breathy bamboo-flute long note, slow vibrato.
  function fluteNote(m,t){
    const o=actx.createOscillator();o.type='sine';o.frequency.value=mtof(m)
    const o2=actx.createOscillator();o2.type='triangle';o2.frequency.value=mtof(m);o2.detune.value=4
    const g=actx.createGain()
    g.gain.setValueAtTime(0.0001,t)
    g.gain.exponentialRampToValueAtTime(0.040,t+0.18)
    g.gain.setValueAtTime(0.040,t+1.2)
    g.gain.exponentialRampToValueAtTime(0.0001,t+2.4)
    const g2=actx.createGain();g2.gain.value=0.25
    o.connect(g);o2.connect(g2);g2.connect(g);g.connect(bus)
    const lfo=actx.createOscillator();lfo.type='sine';lfo.frequency.value=4.8
    const lg=actx.createGain();lg.gain.setValueAtTime(0,t);lg.gain.setTargetAtTime(7,t+0.5,0.3)
    lfo.connect(lg);lg.connect(o.detune);lg.connect(o2.detune)
    o.start(t);o2.start(t);lfo.start(t);o.stop(t+2.5);o2.stop(t+2.5);lfo.stop(t+2.5)
    const br=actx.createBufferSource();br.buffer=noiseBuffer(0.5,false)
    const bf=actx.createBiquadFilter();bf.type='bandpass';bf.frequency.value=mtof(m);bf.Q.value=9
    const bg2=actx.createGain();env(bg2,t,0.15,0.006,2.2)
    br.connect(bf);bf.connect(bg2);bg2.connect(bus);br.start(t);br.stop(t+2.4)
  }
  // NEL bell sparkle doubling occasional motif notes.
  function bell(m,t){
    const o=actx.createOscillator();o.type='sine';o.frequency.value=mtof(m)
    const g=actx.createGain();env(g,t,0.004,0.045,0.7)
    o.connect(g);g.connect(bus);o.start(t);o.stop(t+0.8)
    const o2=actx.createOscillator();o2.type='sine';o2.frequency.value=mtof(m)*2.76
    const g2=actx.createGain();env(g2,t,0.003,0.013,0.3)
    o2.connect(g2);g2.connect(bus);o2.start(t);o2.stop(t+0.4)
  }
  // EWL shaker 16ths under the hats.
  function shaker(t,v){
    const s=actx.createBufferSource();s.buffer=noiseBuffer(0.05,false)
    const f=actx.createBiquadFilter();f.type='bandpass';f.frequency.value=6200;f.Q.value=0.6
    const g=actx.createGain();env(g,t,0.004,0.034*v,0.045)
    s.connect(f);(poolside()?f:s).connect(g);g.connect(bus);s.start(t);s.stop(t+0.06) // v56.04: intl shaker runs through its filter
  }
  // -- drums (audition recipes, verbatim numbers)
  function kick(t,v){
    const o=actx.createOscillator();o.type='sine'
    o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(36,t+0.16)
    const g=actx.createGain();env(g,t,0.002,0.36*v,0.34)
    o.connect(g);g.connect(bus);o.start(t);o.stop(t+0.4)
    const o2=actx.createOscillator();o2.type='sine';o2.frequency.value=48
    const g2=actx.createGain();env(g2,t,0.004,0.13*v,0.30)
    o2.connect(g2);g2.connect(bus);o2.start(t);o2.stop(t+0.36)
  }
  function snareMain(t,v){ // deep oak snare
    const s=actx.createBufferSource();s.buffer=noiseBuffer(0.2,false)
    const f=actx.createBiquadFilter();f.type='bandpass';f.frequency.value=1400;f.Q.value=0.8
    const g=actx.createGain();env(g,t,0.001,0.16*v,0.15)
    s.connect(f);f.connect(g);g.connect(bus);s.start(t);s.stop(t+0.2)
    const snap=actx.createBufferSource();snap.buffer=noiseBuffer(0.04,false)
    const sf=actx.createBiquadFilter();sf.type='highpass';sf.frequency.value=6000
    const sg=actx.createGain();env(sg,t,0.001,0.045*v,0.03)
    snap.connect(sf);sf.connect(sg);sg.connect(bus);snap.start(t);snap.stop(t+0.05)
    const body=actx.createOscillator();body.type='triangle'
    body.frequency.setValueAtTime(168,t);body.frequency.exponentialRampToValueAtTime(148,t+0.09)
    const bg=actx.createGain();env(bg,t,0.001,0.17*v,0.13)
    body.connect(bg);bg.connect(bus);body.start(t);body.stop(t+0.16)
    const md=actx.createOscillator();md.type='sine';md.frequency.value=222
    const mg2=actx.createGain();env(mg2,t,0.001,0.05*v,0.07)
    md.connect(mg2);mg2.connect(bus);md.start(t);md.stop(t+0.09)
    const knock=actx.createOscillator();knock.type='sine'
    knock.frequency.setValueAtTime(460,t);knock.frequency.exponentialRampToValueAtTime(380,t+0.03)
    const kg=actx.createGain();env(kg,t,0.001,0.055*v,0.035)
    knock.connect(kg);kg.connect(bus);knock.start(t);knock.stop(t+0.05)
  }
  function ghostTap(t,v){ // a very gentle soft tap — no buzz, no rebounds
    const s=actx.createBufferSource();s.buffer=noiseBuffer(0.07,false)
    const f=actx.createBiquadFilter();f.type='bandpass';f.frequency.value=950;f.Q.value=0.7
    const g=actx.createGain();env(g,t,0.001,0.06*v,0.055)
    s.connect(f);s.connect(g);g.connect(bus);s.start(t);s.stop(t+0.08)
    const body=actx.createOscillator();body.type='triangle';body.frequency.value=150
    const bg=actx.createGain();env(bg,t,0.001,0.028*v,0.04)
    body.connect(bg);bg.connect(bus);body.start(t);body.stop(t+0.06)
  }
  function hat(t,v,open){
    const s=actx.createBufferSource();s.buffer=noiseBuffer(0.08,false)
    const f=actx.createBiquadFilter();f.type='highpass';f.frequency.value=7500
    const g=actx.createGain();env(g,t,0.001,0.045*v,open?0.16:0.04)
    s.connect(f);s.connect(g);g.connect(bus);s.start(t);s.stop(t+0.18)
  }
  function tomSampled(t,type,v){
    const layer=v>=0.8?'hard':'mid'
    const buf=sampleBuf[type][layer]||sampleBuf[type].hard||sampleBuf[type].mid
    if(!buf)return false
    const src=actx.createBufferSource();src.buffer=buf
    src.playbackRate.value=SAMPLE_RATE[type]*rnd(0.995,1.005)
    const g=actx.createGain();g.gain.value=Math.min(1,v*(layer==='hard'?0.50:0.62))
    src.connect(g);g.connect(bus);src.start(t)
    return true
  }
  function tomModelled(t,type,v){ // tuned two-head model (spec §Tom realism)
    const spec=TOMS[type],freq=spec.f,dur=spec.dur,out=tomBus||bus
    const BATTER=[[1,0.26,1.0],[1.59,0.16,0.52],[2.14,0.08,0.32],[2.30,0.028,0.24],[2.65,0.036,0.19]]
    BATTER.forEach((p,idx)=>{
      const o=actx.createOscillator();o.type='sine'
      o.frequency.setValueAtTime(freq*p[0]*1.02,t)
      o.frequency.exponentialRampToValueAtTime(freq*p[0],t+0.03)
      const g=actx.createGain()
      if(idx===0)envBloom(g,t,p[1]*v,dur*p[2]);else env(g,t,0.008,p[1]*v,dur*p[2])
      o.connect(g);g.connect(out);o.start(t);o.stop(t+dur*p[2]+0.1)
    })
    const RESO=[[1,0.075,1.12],[1.59,0.03,0.6]],rt=t+0.012,rf=freq*RESO_RATIO
    for(const p of RESO){
      const o=actx.createOscillator();o.type='sine';o.frequency.value=rf*p[0]
      const g=actx.createGain();env(g,rt,0.03,p[1]*v,dur*p[2])
      o.connect(g);g.connect(out);o.start(rt);o.stop(rt+dur*p[2]+0.1)
    }
    const shell=actx.createOscillator();shell.type='sine';shell.frequency.value=freq*0.5
    const shg=actx.createGain();env(shg,t,0.006,0.02*v,dur*0.85)
    shell.connect(shg);shg.connect(out);shell.start(t);shell.stop(t+dur+0.1)
    const s=actx.createBufferSource();s.buffer=noiseBuffer(0.03,false)
    const f=actx.createBiquadFilter();f.type='lowpass';f.frequency.value=900
    const sg=actx.createGain();env(sg,t,0.002,0.008*v,0.02)
    s.connect(f);s.connect(sg);sg.connect(out);s.start(t);s.stop(t+0.04)
    const other=type==='H'?TOMS.L:TOMS.H
    const sym=actx.createOscillator();sym.type='sine';sym.frequency.value=other.f
    const syg=actx.createGain();env(syg,t,0.006,0.032*v,0.32)
    sym.connect(syg);syg.connect(out);sym.start(t);sym.stop(t+0.4)
  }
  function tom(t,type,v){
    // v56.04 (xxRome-confirmed): international fills ALWAYS use the
    // modelled toms, even when the samples loaded; SG keeps the
    // sampled path with the modelled fallback.
    if(!poolside()&&USE.sample&&tomSampled(t,type,v)){sampledHits++;return}
    modelledHits++;tomModelled(t,type,v)
  }

  // -- drum bars, phrases, fills (audition machinery, verbatim)
  function setKick(d,idx){
    d.patIdx=idx;d.kick={}
    const str=KICK_PATTERNS[idx]
    for(let i=0;i<16;i++){
      if(str.charAt(i)!=='K')continue
      let v
      if(i===0)v=1;else if(str.charAt(i-1)==='K')v=0.55;else if(i===15)v=0.5;else v=rnd(0.65,0.85)
      d.kick[i]=v
    }
  }
  function genDrumBar(patIdx){
    const d={kick:{},snare:{4:[1,false],12:[1,false]},hat:{},tom:{},patIdx}
    setKick(d,patIdx)
    const hatBusy=rng()<0.25
    for(let s=0;s<16;s+=2)d.hat[s]=[(s%4===0?0.75:1),false]
    for(let s=1;s<16;s+=2){const p=hatBusy?0.55:0.13;if(rng()<p)d.hat[s]=[rnd(0.3,0.55),false]}
    if(rng()<0.25)d.hat[14]=[0.8,true]
    if(rng()<0.6)d.snare[pick(GHOST_STEPS)]=[rnd(0.55,0.85),true]
    return d
  }
  function genPhrase(){
    const a=Math.floor(rng()*KICK_PATTERNS.length);let b=a
    while(b===a)b=Math.floor(rng()*KICK_PATTERNS.length)
    return [genDrumBar(a),genDrumBar(b)]
  }
  function ghostStepsOf(bar){const out=[];for(const k of Object.keys(bar.snare))if(bar.snare[k][1])out.push(parseInt(k,10));return out}
  function mutatePhrase(p){
    const q=clone(p);let changes=0,tries=0
    while(changes<3&&tries<24){
      tries++
      const bar=q[Math.floor(rng()*2)],kind=Math.floor(rng()*3)
      if(kind===0){
        const ghosts=ghostStepsOf(bar)
        if(ghosts.length===0)bar.snare[pick(GHOST_STEPS)]=[rnd(0.55,0.85),true]
        else if(rng()<0.5)delete bar.snare[ghosts[0]]
        else{
          const oldStep=ghosts[0],nv=[rnd(0.55,0.85),true]
          delete bar.snare[oldStep]
          let ns=pick(GHOST_STEPS);if(ns===oldStep)ns=(oldStep+3)%16
          if(!bar.snare[ns])bar.snare[ns]=nv;else bar.snare[oldStep]=nv
        }
        changes++
      }else if(kind===1){
        let ni=bar.patIdx;while(ni===bar.patIdx)ni=Math.floor(rng()*KICK_PATTERNS.length)
        setKick(bar,ni);changes++
      }else{
        const hs=pick([1,3,5,9,13,15])
        if(bar.hat[hs])delete bar.hat[hs];else bar.hat[hs]=[rnd(0.3,0.55),false]
        changes++
      }
    }
    return q
  }
  function applyFill(d,str){
    let hitIdx=0
    for(let i=0;i<16;i++){
      const c=str.charAt(i)
      if(c==='g')d.snare[i]=[rnd(0.55,0.8),true]
      else if(c==='S')d.snare[i]=[0.82+i*0.01,false]
      else if(c==='H'||c==='L'){d.tom[i]=[c,FILL_DYN[hitIdx%FILL_DYN.length]];hitIdx++}
    }
    return str
  }
  function renderBar(d){
    let out=''
    for(let i=0;i<16;i++){
      let c='-'
      if(d.kick[i]!==undefined)c='K'
      if(d.snare[i])c=d.snare[i][1]?'g':'S'
      if(d.tom&&d.tom[i])c=d.tom[i][0]
      out+=c
    }
    return out
  }
  function clearSecondHalf(d){for(let s=8;s<16;s++){delete d.kick[s];delete d.snare[s];delete d.hat[s];delete d.tom[s]}}
  function lightFill(base){
    const r=rng()
    if(r<0.30){ // ~30%: one beat of S-SS, the rest of the bar stays groove
      const d=clone(base),bs=pick([8,12])
      for(let s=bs;s<bs+4;s++){delete d.kick[s];delete d.snare[s];delete d.hat[s];delete d.tom[s]}
      d.snare[bs]=[0.9,false];d.snare[bs+2]=[0.95,false];d.snare[bs+3]=[1.0,false]
      return {drums:d,pat:renderBar(d)}
    }
    const d2=clone(base);let pat
    clearSecondHalf(d2)
    if(r<0.65)pat=pick(LIGHT_FILLS);else pat=genFillPattern('L',rng)
    applyFill(d2,pat)
    return {drums:d2,pat}
  }
  function heavyFill(base){
    const d=clone(base);let pat
    clearSecondHalf(d)
    if(rng()<0.45)pat=pick(HEAVY_FILLS);else pat=genFillPattern('H',rng)
    applyFill(d,pat)
    return {drums:d,pat}
  }
  // -- melody motifs (spec: motif system, 75% chord tones / 25%
  // scale; statement + variations over each 8-bar block)
  function genMotif(){
    const notes=[];let last=null
    for(let b=0;b<2;b++){
      const pool=[0,2,4,6,8,10,12,14]
      for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1)),tmp=pool[i];pool[i]=pool[j];pool[j]=tmp}
      const cnt=2+Math.floor(rng()*3)
      const steps=pool.slice(0,cnt).sort((a,c)=>a-c)
      for(const s of steps){
        const n={b,s,k:rng()<0.75?0:1,i:Math.floor(rng()*5)}
        notes.push(n)
        if(!last||n.b>last.b||(n.b===last.b&&n.s>last.s))last=n
      }
    }
    motifLast=last
    return notes
  }
  function resolveMotif(blockBar){
    let pair=Math.floor((blockBar-1)/2);const bIdx=(blockBar-1)%2
    if(sparsePad)pair=(pair%2===0)?0:2 // shop/pause: statement + thinned variation only
    const tones=CHORDS[cur].notes.map(n=>n+12).sort((a,b)=>a-b)
    const out=[]
    for(const n of curMotif){
      if(n.b!==bIdx||(poolside()&&sparsePad&&n.s%4!==0))continue // v56.04: Poolside sparsePad thins the motif to downbeats
      if(pair===3&&n.b===1)continue
      if(pair===2&&n.s%4===2)continue
      let idx=n.i
      if(pair===1&&n===motifLast)idx=Math.min(idx+1,6)
      out.push([n.s,n.k===0?tones[idx%tones.length]:scale[idx%scale.length]])
    }
    if(pair===3&&bIdx===1)for(const p of [[8,6],[10,5],[12,4],[14,3]])out.push([p[0],scale[p[1]%scale.length]])
    return out
  }
  function rollChord(){
    return rollNext(cur,{line:lineActive?line:null,region,seqHist,rng})
  }
  // -- the lookahead scheduler (audition shape: 25 ms timer, 0.15 s
  // horizon, swung off-8ths). It never stops once started; context
  // parameters are the only thing that ever change.
  function pump(){
    if(!playing)return
    // v56.04 (Poolside kit, approved for BOTH regions): a sleeping
    // tab must not enqueue a backlog of old notes — if the
    // scheduler fell more than 500 ms behind, reanchor to now.
    if(nextStepTime<actx.currentTime-0.5)nextStepTime=actx.currentTime+0.04
    while(nextStepTime<actx.currentTime+0.15){
      const sInBar=step%16
      // A pending change is applied BEFORE this step's timing is
      // read (the v56.03 2-full-bars rule, unchanged — Poolside's
      // next-bar intl switching was ruled moot): a region change
      // landing on this bar line re-times the new bar (96 BPM
      // Poolside vs 70 BPM SG) from its first step.
      if(sInBar===0&&pending&&barCount+1>=pendingAtBar+2)applyPending(barCount+1)
      const spb=60/tempo(),stepDur=spb/4
      const t=nextStepTime+((sInBar%4===2)?stepDur*(poolside()?0.085:0.28):0) // v56.04: Poolside hat-swing offset
      if(sInBar===0){
        const newBar=barCount+1,blockIdx=Math.floor((newBar-1)/8),blockBar=((newBar-1)%8)+1
        if(barCount>0){
          cur=pendingChord||rollChord()
          seqHist.push(cur);if(seqHist.length>96)seqHist.shift()
          pendingChord=rollChord()
        }
        barCount++
        pad(cur,nextStepTime,spb*4)
        if(region==='MY'&&ctxMode==='grind'&&rng()<0.3){
          fluteNote(pick([CHORDS[cur].b+36,CHORDS[cur].b+31]),nextStepTime+spb*0.5)
        }
        antiAt14=!(poolside()&&sparsePad)&&USE.vl&&rng()<0.3&&!!pendingChord // v56.04: Poolside sparsePad suppresses anticipations
        antiVoicing=antiAt14?(USE.vl?chooseVoicing(CHORDS[pendingChord].notes):CHORDS[pendingChord].notes.slice()):null
        if(blockBar===1){
          if(blockIdx%2===0){phrase=genPhrase();phraseKind=barCount===1?'opening':'fresh'}
          else{phrase=mutatePhrase(phrase);phraseKind='mutated'}
          phraseNo++
          curMotif=genMotif()
        }
        const isHeavy=(blockIdx%2===1&&blockBar===8),isLight=(blockIdx%2===0&&blockBar===8)
        curIsFill=isHeavy||isLight
        if(isHeavy)curDrums=heavyFill(phrase[(blockBar-1)%2]).drums
        else if(isLight)curDrums=lightFill(phrase[(blockBar-1)%2]).drums
        else curDrums=phrase[(blockBar-1)%2]
        if(USE.motif){
          curPat=curIsFill?[]:resolveMotif(blockBar)
        }else{
          let pat=[],key=''
          for(let tries=0;tries<6;tries++){
            pat=[]
            const tones=CHORDS[cur].notes.map(n=>n+12)
            for(let s2=0;s2<16;s2+=2)if(rng()<cfg.melDensity*2)pat.push([s2,rng()<0.75?pick(tones):pick(scale)])
            key=cur+':'+pat.map(p=>p[0]+'-'+p[1]).join(',')
            if(!melHist[key])break
          }
          melHist[key]=1;if(Object.keys(melHist).length>128)melHist={}
          curPat=pat
        }
      }
      if(sInBar===14&&antiAt14&&pendingChord){
        strike(CHORDS[pendingChord],t,stepDur*2.2,0.4,antiVoicing)
      }
      for(const p of curPat){
        if(p[0]===sInBar){
          melNote(p[1],t)
          if(lineActive&&line==='NEL'&&rng()<0.22)bell(p[1]+12,t)
          if(lineActive&&line==='NSL'&&rng()<0.18){
            const tones=CHORDS[cur].notes.map(n=>n+12).sort((a,b)=>a-b)
            let h=null
            for(const tn of tones)if(tn>p[1]){h=tn;break}
            if(h)melNote(h,t,0.5)
          }
        }
      }
      if(region==='KR'&&ctxMode==='grind'&&sInBar%2===0&&rng()<0.55){
        const tones24=CHORDS[cur].notes.map(n=>n+24)
        sparkleNote(tones24[(sInBar/2)%tones24.length],t,(sInBar%4===0)?1:0.7)
      }
      if(curDrums&&drumsOn){
        const dv=poolside()?0.37:cfg.drums,jit=rnd(0.92,1.08) // v56.04: lighter intl drums
        if(curDrums.kick[sInBar]!==undefined)kick(t,dv*curDrums.kick[sInBar]*jit)
        const sn=curDrums.snare[sInBar]
        if(sn){if(sn[1])ghostTap(t,dv*sn[0]*jit*1.8);else snareMain(t,dv*sn[0]*jit)}
        const ht=curDrums.hat[sInBar]
        if(ht){let htT=t;if(lineActive&&line==='CCL'&&sInBar%2===1)htT+=stepDur*0.08;hat(htT,dv*ht[0]*jit,ht[1])}
        const tm=curDrums.tom&&curDrums.tom[sInBar]
        if(tm)tom(t,tm[0],dv*tm[1]*jit*2.4)
        if(poolside()&&sInBar%2===0)shaker(t,sInBar%4===2?0.63:0.22) // v56.04: intl offbeat shaker
        if(lineActive&&line==='EWL')shaker(t,sInBar%4===0?0.9:0.5)
      }
      nextStepTime+=stepDur;step++
    }
  }
  // -- lifecycle. start() is called once, on the app's first audio
  // gesture; there is deliberately no stop for the game to call.
  // `initial` is the context resolved at that first gesture: it is
  // staged as pending with a bar stamp of -1 so it applies at
  // bar 1, and the stream opens in the right context; every later
  // change goes through update() + the 2-full-bars rule. `out` is
  // the app's shared MUSIC bus (audio/buses.js) — v56.03: FM no
  // longer runs its own leveller; the chain is FM bus -> muffle ->
  // mute gain -> MUSIC bus 0.65 -> master 0.9 -> the one leveller.
  // Without an `out` (tests) the chain ends at the destination.
  function start(sharedCtx,initial,out){
    if(playing||!sharedCtx)return false
    actx=sharedCtx
    if(initial&&(initial.context!==ctxMode||initial.line!==line||initial.region!==region)){pending={...initial};pendingAtBar=-1}
    // The muffle is the boss context's low-pass; the mute gain is
    // the game's master sound switch, applied to the music only.
    muffle=actx.createBiquadFilter();muffle.type='lowpass';muffle.frequency.value=18000
    muteGain=actx.createGain();muteGain.gain.value=muted?0:1
    bus=actx.createGain();bus.gain.value=BUS_REL.base
    bus.connect(muffle);muffle.connect(muteGain);muteGain.connect(out||actx.destination)
    // Tom bus: +4 dB low-shelf warmth + the smoothed room-resonance
    // convolver (0.45 s generated IR, wet 0.14 through an 850 Hz
    // low-pass) on the toms only.
    tomBus=actx.createGain();tomBus.gain.value=0.95
    const shelf=actx.createBiquadFilter();shelf.type='lowshelf';shelf.frequency.value=320;shelf.gain.value=4
    tomBus.connect(shelf);shelf.connect(bus)
    const conv=actx.createConvolver();conv.buffer=makeResoIR()
    const wetLp=actx.createBiquadFilter();wetLp.type='lowpass';wetLp.frequency.value=850
    const wet=actx.createGain();wet.gain.value=0.14
    tomBus.connect(conv);conv.connect(wetLp);wetLp.connect(wet);wet.connect(bus)
    loadSamples()
    playing=true;step=0;barCount=0;seqHist=[];melHist={}
    cur=pick(['Am9','Am9','Fmaj9','Cmaj9']);seqHist=[cur];pendingChord=rollChord()
    nextStepTime=actx.currentTime+0.06
    timer=setInt(pump,25)
    pump()
    return true
  }
  function dispose(){ // test/harness teardown only — the game never stops the music
    if(timer!==null)clearInt(timer)
    timer=null;playing=false
  }
  function state(){
    return {
      bpm:tempo(),sparsePad, // v56.04: debug surface (Poolside kit)
      playing,bar:barCount,step,phraseNo,phraseKind,
      blockBar:barCount===0?0:((barCount-1)%8)+1,
      context:ctxMode,line,region,lineActive,drumsOn,muted,busLevel,
      pending:pending?{...pending}:null,pendingAtBar,
      chord:cur,sampleState,sampledHits,modelledHits,
      appliedLog:appliedLog.map(e=>({...e})),
    }
  }
  return {start,update,dispose,state,pump,
    // test-only surface: the tom dispatch the fills use, so tests
    // can prove the sampled/modelled paths without waiting on a fill
    _tom:(t,type,v)=>tom(t,type,v)}
}
