import test from 'node:test'
import assert from 'node:assert/strict'
import {Adventure} from '../dist/js/core/game.js'
import {PLAYER_NAME_FONT_SIZE,DAMAGE_FONT_SIZE,REWARD_FONT_SIZE,DAMAGE_STACK_SPACING,combatTextScale,damagePosition,damageLabel,rewardLabel,orderCombatEffects} from '../dist/js/render/renderer.js'

test('name-relative damage fonts and uniform pitch with a readable screen-space minimum',()=>{
  assert.equal(PLAYER_NAME_FONT_SIZE,20)
  assert.deepEqual(DAMAGE_FONT_SIZE,{normal:27,critical:30})
  assert.equal(REWARD_FONT_SIZE,18)
  assert.equal(DAMAGE_STACK_SPACING,23)
  const a={anchor:{x:100,y:50,at:0},index:0},b={...a,index:1}
  for(const scale of [.4,.75,1,1.5,2]){
    assert.ok(Math.abs((damagePosition(a,.2,scale).y-damagePosition(b,.2,scale).y)*scale-23*Math.max(1,scale))<1e-9)
  }
})

test('real mob kill emits smaller independently coloured reward segments with actual gains',()=>{
  const g=new Adventure(null,()=>{},()=>.5),m=g.enemies[0]
  const xp=g.s.xp,tuna=g.s.tuna
  m.hp=1;g.strike(m,100,0,1,false,{...g.attackStats,crit:0})
  const f=g.effects.find(e=>e.kind==='reward')
  assert.ok(f);assert.equal(f.life,.91)
  assert.deepEqual(f.parts,[{text:`+${g.s.xp-xp} EXP`,color:'#63d986'},{text:`+${g.s.tuna-tuna} Tuna`,color:'#58ddeb'}])
  assert.equal(g.effects.filter(e=>e.kind==='reward').length,1)
})

test('reward renderer centres coloured spans and follows nameplate with no upper size cap',()=>{
  const f={x:100,y:50,parts:[{text:'+9 EXP',color:'#63d986'},{text:'+5 Tuna',color:'#58ddeb'}]}
  for(const scale of [.5,1,2]){
    const calls=[],c={save(){},restore(){},measureText(s){return {width:s.length*5}},strokeText(){},fillText(s,x,y){calls.push({s,x,y,color:this.fillStyle})}}
    rewardLabel(c,f,scale)
    assert.equal(c.font,`900 ${18*Math.max(1,1/scale)}px Nunito, sans-serif`)
    assert.deepEqual(calls.map(r=>r.color),f.parts.map(p=>p.color))
    assert.ok(Math.abs((calls[0].x+calls[1].x+35)/2-100)<1e-9)
    assert.ok(calls[1].x>calls[0].x+30)
    assert.ok(18*combatTextScale(scale)*scale>=18)
  }
})

// Exercise the actual direct renderer, not only exported constants.
test('normal and critical labels use the preview font at constant name-relative size',()=>{
  for(const scale of [.4,.75,1,1.5,2])for(const critical of [false,true]){
    const c={save(){},restore(){},strokeText(){},fillText(){}}
    const f={anchor:{x:100,y:100,at:0},index:0,critical,text:'12345',life:.8,max:.8}
    const expected=(critical?30:27)*combatTextScale(scale)
    for(const life of [.8,.48,.24,.01]){
      f.life=life;damageLabel(c,f,.8-life,scale)
      assert.equal(c.font,`italic 900 ${expected}px Arial, sans-serif`)
      assert.ok(Math.abs(c.lineWidth-3*combatTextScale(scale))<1e-9)
      assert.equal(c.fillStyle,critical?'#ffc440':'#fff1aa')
    }
  }
})

test('damage painter order is cast-first then top to bottom within each stack without mutating effects or moving reward slots',()=>{
  const anchor={x:100,y:100,at:0,order:1}
  const bottom={kind:'damage',anchor,index:0},top={...bottom,index:2},middle={...bottom,index:1}
  const other={...bottom,anchor:{x:120,y:90,at:0,order:2}}
  const reward={kind:'reward',parts:[]},spark={kind:'spark'}
  const effects=[bottom,reward,other,top,spark,middle]
  for(const scale of [.4,1,2]){
    const ordered=orderCombatEffects(effects,.2,scale)
    assert.equal(ordered[1],reward);assert.equal(ordered[4],spark)
    const damage=ordered.filter(f=>f.kind==='damage')
    assert.deepEqual(damage,[top,middle,bottom,other])
    const ys=damage.slice(0,3).map(f=>damagePosition(f,.2,scale).y)
    assert.ok(ys.every((y,i)=>i===0||ys[i-1]<=y))
    assert.deepEqual(effects,[bottom,reward,other,top,spark,middle])
  }
})
