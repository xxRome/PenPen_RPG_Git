// Manual saves are exclusive: no new autosave or gameplay mutation during
// the confirmation, and no more writes after a successful Save & Quit.
export class SaveActions {
  constructor(write){
    this.write=write
    this.busy=false
    this.quit=false
  }
  get blocked(){return this.busy||this.quit}
  auto(){return this.blocked?Promise.resolve(false):this.write(false)}
  async manual(quit=false){
    if(this.blocked)return false
    this.busy=true
    try{
      const ok=await this.write(true)
      if(ok===true&&quit)this.quit=true
      return ok===true
    }catch{return false}finally{this.busy=false}
  }
}
