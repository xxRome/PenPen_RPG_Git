// Optional loopback save server. Hosted/static builds keep browser storage.
const endpoint='./__penpen_save'
const headers={'X-PenPen-Local':'1'}
export async function openDiskSave(){
  if(location.protocol!=='http:'||!['localhost','127.0.0.1'].includes(location.hostname))return null
  const response=await fetch(endpoint,{headers,cache:'no-store'})
  if(response.headers.get('X-PenPen-Save')!=='1'){
    if([404,405,501].includes(response.status))return null
    // A static SPA may return HTML for an unknown path.
    if(response.ok)return null
    throw new Error('Local save server could not be reached ('+response.status+')')
  }
  const data=await response.json()
  if(!response.ok)throw new Error(data.error||'Cannot read the local save file')
  if(typeof data.session!=='string'||!Object.hasOwn(data,'save'))throw new Error('Invalid local save response')
  let sequence=0
  return {
    stored:data.save,
    async write(save,confirm=false,importBackup=false){
      const body=JSON.stringify({session:data.session,sequence:++sequence,save,...(importBackup?{importBackup:true}:{})})
      // Small writes can finish after a page is closed; larger ones use
      // normal requests. The server rejects stale/out-of-order snapshots.
      const controller=confirm?new AbortController():null
      const timeout=controller?setTimeout(()=>controller.abort(),15000):null
      try{
        const response=await fetch(endpoint,{method:'POST',headers:{...headers,'Content-Type':'application/json'},
          body,keepalive:new TextEncoder().encode(body).length<=60000,cache:'no-store',signal:controller?.signal})
        const result=await response.json().catch(()=>({}))
        if(!response.ok||response.headers.get('X-PenPen-Save')!=='1'||result.ok!==true)
          throw new Error(result.error||'Save not confirmed ('+response.status+')')
        if(confirm&&result.ignored)throw new Error('Save was superseded; try again.')
      }finally{if(timeout!==null)clearTimeout(timeout)}
    }
  }
}
