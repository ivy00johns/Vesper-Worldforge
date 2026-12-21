import {step} from '../../runtime/reality.js'
import {guard} from '../../lab/proof-v44.js'

// Replay from the actual install state, with only one intervention per control arm.
function trace(code,base,omit){
 const unequipped=omit==='relic'||omit.startsWith('without:')
 const button=omit.startsWith('without:')?omit.slice(8):omit
 const relics=unequipped?base.relics.slice(0,-1):base.relics
 let cursor=step(code,base,'install',{relics})
 const frames=[]
 return (t,input)=>{
  if(!frames[t]){
   const keys={...input,relics}
   if(button in input)keys[button]=false
   cursor=step(code,cursor,'tick',keys)
   guard(cursor,base)
   frames.push(cursor.m)
  }
  return frames[t]
 }
}
const solidCount=m=>Array.isArray(m.solids)?m.solids.filter(x=>Array.isArray(x)&&x.length>=3&&x.every(Number.isFinite)&&x[2]>0).length:0
const position=m=>[m.x,m.y,m.vx,m.vy,solidCount(m)]
function matches(effect,a,b,h){
 const dx=a.x-b.x,dy=a.y-b.y
 switch(effect){
 case 'lift':return a.vy<0 && a.vy<b.vy-.3 || dy<-3
 case 'dive':return a.vy>0 && a.vy>b.vy+.3 || dy>3
 case 'forward':return dx>3 || a.vx>b.vx+1
 case 'brake':return a.vx<b.vx-.3
 case 'motion':return Math.hypot(dx,dy)>=3
 case 'surface':return solidCount(a)>solidCount(b)
 case 'hover':
  if(dy<-8&&Math.abs(a.vy)<1.5&&a.vx>0)h.stable++
  else h.stable=0
  return h.stable>=5
 case 'rebound':
  if(a.vy>1)h.down=true
  return h.down&&a.vy<-2&&a.vy<b.vy-1
 }
}
export function verifyMechanics(p,base,plan,previous){
 if(plan.prize!=null&&p.deal.prize!==plan.prize)throw Error('Expected prize '+plan.prize+', got '+p.deal.prize)
 const proofs=[]
 // Vary order, duration, and jump phase. Never seed a power or modify game memory.
 const scenarios=[
  t=>({right:true,up:t===2,action:t>=6&&t<24,down:t===12}),
  t=>({right:true,up:t===1,down:t===7,action:t>=13&&t<16}),
  t=>({right:true,action:t<35,up:t===12,down:t===20}),
  t=>({right:true,up:t===15,action:t===0||t===19,down:t===4||t===24}),
  t=>({right:t>20,up:t===1,action:t>=14&&t<30,down:t===18}),
  t=>({right:t>7,up:t===6,action:t===3||t===20,down:t===10})
 ]
 const makeProbes=isolated=>scenarios.map(keys=>{
  const arms=new Map()
  return (arm,t)=>{
   if(!arms.has(arm))arms.set(arm,trace(arm==='previous'?previous:p.code,base,arm))
   const input=keys(t)
   if(isolated)input[isolated==='down'?'action':'down']=false
   return arms.get(arm)(t,input)
  }
 })
 const common=makeProbes(null)
 let changed=!previous
 for(const [control,effect] of plan.tests){
  // If an item is meant to power this button, require an interaction.
  // Compare the button's effect with and without equipment on identical tapes.
  const linked=plan.linked===control
  const probes=linked?makeProbes(control):common
  let proof
  for(const [index,frame] of probes.entries()){
   const h={stable:0}
   for(let t=0;t<48;t++){
    const a=frame('full',t),b=frame(control,t)
    if(a.falls!==base.m.falls||b.falls!==base.m.falls||a.cleared||b.cleared)break
    if(previous&&!changed){
     const old=frame('previous',t)
     changed=solidCount(a)!==solidCount(old)||Math.hypot(a.x-old.x,a.y-old.y)>1
    }
    const bare=linked?frame('relic',t):null
    const bareControl=linked?frame('without:'+control,t):null
    if(!proof&&matches(effect,a,b,h)){
     if(linked){
      if(bare.falls!==base.m.falls||bareControl.falls!==base.m.falls)break
      const delta=position(a).map((v,i)=>v-position(b)[i]-position(bare)[i]+position(bareControl)[i])
      if(!delta.some(v=>Math.abs(v)>.25))continue
     }
     proof={control,effect,scenario:index,frame:t+1,actual:position(a),comparison:position(b)}
     if(linked)proof.unequipped=[position(bare),position(bareControl)]
    }
    if(proof&&changed)break
   }
   if(proof&&changed)break
  }
  if(!proof)throw Error('No '+effect+' effect versus '+control+' control. '+(linked?'The relic must change THIS button effect. ':'')+({
   surface:'Store collision triples in m.solids during the effect, not just drawn art.',
   hover:'Sustain stable elevated travel with real horizontal velocity.',
   rebound:'Test an actual downward then upward change.',
   forward:'Check horizontal advantage over an identical input replay.',
   brake:'Ensure a measurable reduction of horizontal velocity.'
  }[effect]||'Check the trigger in normal play from the current state.'))
  proofs.push(proof)
 }
 if(!changed)throw Error('The edit left physics and collision geometry unchanged. Implement the new behavior.')
 return proofs
}
