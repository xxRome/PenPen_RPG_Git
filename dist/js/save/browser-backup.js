// Browser-only recovery copy. One transaction stores game and preferences together.
export function openBackup(factory,name){
  return new Promise((resolve,reject)=>{
    const request=factory.open(name,1)
    const timeout=setTimeout(()=>reject(new Error('Browser backup timed out')),5000)
    request.onupgradeneeded=()=>request.result.createObjectStore('saves')
    request.onerror=()=>{clearTimeout(timeout);reject(request.error)}
    request.onsuccess=()=>{
      clearTimeout(timeout)
      const db=request.result
      db.onversionchange=()=>db.close()
      resolve(db)
    }
  })
}
export function backupTransaction(db,snapshot){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('saves',snapshot?'readwrite':'readonly')
    const store=tx.objectStore('saves')
    const request=snapshot?store.put(snapshot,'latest'):store.get('latest')
    tx.oncomplete=()=>resolve(request.result)
    tx.onabort=()=>reject(tx.error||new Error('Backup interrupted'))
  })
}
