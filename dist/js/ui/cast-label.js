const types=['MT1','ST','MT2','Buff 1','Buff 2','Ultimate','Basic Attack','Mobility']
const blue='#96dcff',pink='#ffadcf',grey='#e2e5e9',violet='#b18cff'
// One entry per hero id (fork: violet = Ah Nine, id 9, matching her accent).
const colors=[blue,pink,blue,blue,grey,pink,blue,pink,pink,violet]

export function updateCastLabel(el,g){
  const cast=g.castLabel
  if(!cast||cast.until<=g.time||g.status!=='play'){
    if(!el.hidden)el.hidden=true
    return
  }
  const {slot,step,total}=cast
  const text=types[slot]+(total>1?' '+step+'/'+total:'')
  if(el.textContent!==text)el.textContent=text
  if(el.dataset.hero!==String(g.s.id)){
    el.dataset.hero=g.s.id
    el.style.color=colors[g.s.id]
  }
  if(el.hidden)el.hidden=false
}
