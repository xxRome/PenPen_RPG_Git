import {spell} from '../progression/progression.js'
import {obstructed} from './projectiles.js'
import {slots,names,tierOf,scaleOf,stageCount,slideDistance,slideDuration,slideProgress,tailDuration} from './pengy-config.js'
import {pengyBurst,pengyBackground,paintPengy} from './pengy-art.js'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function pengyController(g){
  let recipe=0,expiry=0,combo=0,comboUntil=0,serial=0,marks=new WeakMap(),slide=null;
  const state={effects:[],particles:[],viewport:{left:0,top:-600,width:1280,height:720},
    get recipe(){return g.time<=expiry?recipe:0},get combo(){return g.time<=comboUntil?combo:0},get comboCount(){return stageCount(g.s.level)},
    get buffA(){return g.s.boosts[0]>0},get buffS(){return g.s.boosts[1]>0},marked:m=>(marks.get(m)||0)>g.time,
    setViewport(v){state.viewport=v;state.viewportReady=true},paintBackground(c){pengyBackground(c,g,state,state.viewport)},paint(c,behind){paintPengy(c,g,state,behind)},
    reset(){recipe=expiry=combo=comboUntil=0;marks=new WeakMap();state.effects=[];state.particles=[];slide=null;g.events=g.events.filter(e=>e.kind!=='pengy');if(g.player.motion?.pengy)g.player.motion=null;g.s.boosts.fill(0)},
    cast(slot,input={}){
      const i=slots.indexOf(slot),p=g.player,s=g.s,t=g.time;
      if(i<0||s.id!==7||g.status!=='play'||p.attack>1e-6||p.motion||p.action)return false;
      if(i===7){
        if(s.level<10||s.motionCD>0||s.mp<8)return false;
        const dir=Number(!!input.right)-Number(!!input.left)||p.dir,nominal=slideDistance(s.level);
        let distance=Math.abs(clamp(p.x+dir*nominal,36,g.zone.length-52)-p.x);
        const dur=Math.max(.18,slideDuration(s.level)*Math.min(1,distance/nominal+.12));
        const f={i,x:p.x,y:p.y,dir,start:t,dur,life:dur+1.05,sc:scaleOf(s.level),tier:tierOf(s.level),seed:++serial,targets:[],lines:1,wake:[{x:p.x,y:p.y,time:t,ground:p.grounded}],headX:p.x,headY:p.y,finished:false};
        slide={f,distance,dir,duration:dur,age:0,stopped:false};p.motion={pengy:true,age:0,duration:dur};p.dir=dir;p.knock=0;p.vx=0;p.attack=dur;s.attackCD=dur;s.motionCD=1;s.mp-=8;g.started=true;
        addFX(f);g.emit('blink');g.emit('save');return true;
      }
      if(t>comboUntil)combo=0;if(t>expiry)recipe=0;
      const step=i===0?combo:0,h=spell(s,slot,step),cd=slot===6?null:slot===0?g.cooldowns:g.skillCD,key=slot===0?s.id:slot;
      if(!h.rank||s.mp<h.mp||cd?.[key]>0)return false;
      if(i===0){combo=(combo+1)%stageCount(s.level);comboUntil=t+h.recovery+.95}
      const dist=m=>Math.hypot(m.x-p.x,m.y-p.y),targets=i===4||i===5?[]:g.enemies.filter(m=>m.hp>0&&!m.reserved&&dist(m)<=h.range+m.w/2&&(i===3||i===6||((m.x-p.x)*p.dir>=-32&&Math.abs(m.y-p.y)<(i===0?100:180)))).sort((a,b)=>(i===2?Number(!!b.boss)-Number(!!a.boss):0)||dist(a)-dist(b)).slice(0,h.targets);
      const spender=i===2||i===6,spend=spender&&targets.length?recipe:0;if(spend){recipe=0;expiry=0}
      const final=i===0&&step===stageCount(s.level)-1,marked=new Set(targets.filter(state.marked));
      const v=state.viewport,sceneWidth=Math.min(v.width,g.zone.length),sceneLeft=clamp(state.viewportReady?v.left:p.x-sceneWidth/2,0,Math.max(0,g.zone.length-sceneWidth));
      const f={i,x:p.x,y:p.y-43,dir:p.dir,start:t,dur:h.recovery,life:h.recovery+tailDuration(i),sc:scaleOf(s.level),tier:tierOf(s.level),step,targets,seed:++serial,spend,range:h.range,lines:h.lines,sceneWidth,sceneLeft,sceneX:sceneLeft+sceneWidth/2,floor:targets[0]?.y??p.y};
      addFX(f);p.attack=h.recovery;s.attackCD=p.attack;p.cast=0;s.mp-=h.mp;if(cd)cd[key]=h.cooldown;g.emit('skill',slot);g.emit('save');
      if(i===4||i===5){s.boosts[i-4]=h.duration;if(i===5&&recipe)expiry=Math.max(expiry,t+15);g.emit('save');return true}
      const cast=g.beginDamageCast(),stats={...g.attackStats},scale=g.multiplier,seen=new Set();let built=false;
      for(let j=0;j<h.lines;j++)g.events.push({kind:'pengy',at:t+h.delay+j*h.tick,fn:()=>{
        if(g.s.id!==7||g.status!=='play')return;
        for(const m of targets){
          const dead=m.hp<=0;if(dead?!cast.landed.has(m):!g.enemies.includes(m)||m.reserved)continue;
          const first=!seen.has(m);
          if(!dead&&first){seen.add(m);if(!built&&[0,1,3].includes(i)){built=true;recipe=Math.min(5,state.recipe+1+(final?1:0)+(state.buffA?1:0));expiry=g.time+(state.buffS?15:10)}if(i===1||i===3||final)marks.set(m,g.time+(state.buffS?9:6));if(spender)marks.delete(m)}
          const amount=h.power*h.weights[j]/h.weightSum*(1+.03*spend)*(spender&&marked.has(m)?1.10:1)*(m.boss&&i===2?(h.move.boss||1.3):1);
          g.strike(m,amount,0,scale,false,stats,cast);
          if(!dead&&(first||j===h.lines-1||j%3===0)){pengyBurst(state,m.x,m.y-m.w*.52,Math.min(2.8,f.sc),i===0&&step<2?'mac':'cake',f.seed+j*31+m.id);g.shake=Math.max(g.shake,i===6?8:i===3?4:i===2?3:1.5)}
        }
      }});
      if(i===0)g.emit('attack');g.cue(names[i]+(i===0?' · '+(step+1)+'/'+stageCount(s.level):'')+(spend?' · '+spend+' layers served':''));return true;
    },
    slideStep(dt){
      if(!slide)return 0;const p=g.player,m=slide,old=m.age;m.age=Math.min(m.duration,old+dt);p.motion.age=m.age;
      let dx=m.dir*m.distance*(slideProgress(m.age/m.duration)-slideProgress(old/m.duration));
      // Sweep three actor-height samples. Bisect to the last noncolliding point.
      const blocked=d=>[-10,-32,-60].some(y=>obstructed(g.map,p.x,p.y+y,d,0));
      if(blocked(dx)){let lo=0,hi=1;for(let j=0;j<12;j++){let a=(lo+hi)/2;if(blocked(dx*a))hi=a;else lo=a}dx*=lo;m.stopped=true}
      if(m.stopped||m.age>=m.duration-1e-8){p.motion=null;m.stopped=true}
      return dx;
    },
    update(dt){
      const t=g.time,p=g.player;if(t>expiry)recipe=0;if(t>comboUntil)combo=0;
      if(slide){const f=slide.f;f.headX=p.x;f.headY=p.y;const last=f.wake.at(-1);if(t-last.time>=.023||slide.stopped){f.wake.push({x:p.x,y:p.y,time:t,ground:p.grounded});if(f.wake.length>48)f.wake.shift()}if(slide.stopped){f.finished=true;f.stop=t;f.stopGround=p.grounded;slide=null}}
      state.effects=state.effects.filter(f=>t-f.start<f.life);state.particles=state.particles.filter(q=>q.age<q.life);for(const q of state.particles){q.age+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt;q.vx*=Math.exp(-dt*.8/1.55);q.rot+=q.spin*dt}
    }
  };
  function addFX(f){state.effects.push(f);if(state.effects.length>32)state.effects.shift()}
  return state;
}
