const types=['MT1','ST','MT2','Buff 1','Buff 2','Ultimate','Basic Attack','Mobility']
const blue='#96dcff',pink='#ffadcf',grey='#e2e5e9'
const colors=[blue,pink,blue,blue,grey,pink,blue,pink,pink]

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
