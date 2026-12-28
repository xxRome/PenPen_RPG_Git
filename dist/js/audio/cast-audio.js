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
export function playCast(ctx,id,slot){
  // Fall back to the first voice for any id without an entry: a missing
  // voice must never throw inside the game loop (an unknown id froze the
  // game on Ah Nine's first cast before this guard).
  const [shape,start,end]=voices[id]??voices[0]
  const basic=slot===6,buff=slot===3||slot===4
  const length=basic?.108:buff?.42:slot===5?.54:.23
  function voice(type,hz,to,delay,len,vol){
    const at=ctx.currentTime+delay,o=ctx.createOscillator(),amp=ctx.createGain()
    o.type=type;o.frequency.setValueAtTime(hz,at)
    o.frequency.exponentialRampToValueAtTime(to,at+len)
    amp.gain.setValueAtTime(.0001,at)
    amp.gain.exponentialRampToValueAtTime(vol,at+.009)
    amp.gain.exponentialRampToValueAtTime(.0001,at+len)
    o.connect(amp);amp.connect(ctx.destination);o.start(at);o.stop(at+len+.01)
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
