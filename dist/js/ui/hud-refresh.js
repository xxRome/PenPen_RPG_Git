// Text, meters and cooldown counters need not update at the render rate.
// Keep spatial hints outside this gate and force updates on direct UI actions.
export const HUD_INTERVAL_MS=50

export class HudRefresh {
  constructor(interval=HUD_INTERVAL_MS){
    this.interval=interval
    this.next=-Infinity
    this.last=-Infinity
  }
  due(now,s,force=false){
    const changed=this.id!==s.id||this.stage!==s.stage||this.level!==s.level||this.line!==s.line
    const reset=force||changed||now<this.last||!Number.isFinite(this.next)
    this.last=now
    if(!reset&&now+1e-6<this.next)return false
    // Advance the deadline, not the last frame timestamp, to avoid drift at
    // 60/90/120 Hz. Skip missed intervals after long frames or inactive tabs.
    this.next=reset?now+this.interval:
      this.next+(Math.floor(Math.max(0,now-this.next)/this.interval)+1)*this.interval
    this.id=s.id;this.stage=s.stage;this.level=s.level;this.line=s.line
    return true
  }
}
