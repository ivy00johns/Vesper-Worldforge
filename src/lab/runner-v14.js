import {compose} from './compose-v13.js'
import {painter} from './crossing-v9.js'
const $=s=>document.querySelector(s)
const ideas=['Let me double jump','Every time I jump, leave a bridge behind me','Let me glide while holding jump','Make gravity pulse like a heartbeat','Spawn an orb above me every 3 seconds','Give me a dash when I press action','Make the platforms bounce me on landing']
function recipe(t){
 const seconds=Math.min(30,Math.max(.3,Number(t.match(/([\d.]+)\s*sec/)?.[1])||3))
 if(/triple|double|extra jump|jump twice/.test(t))return 'if(p.grounded) m.air = '+(/triple/.test(t)?2:1)+';\nif(k.jump && !p.grounded && m.air > 0){\n  p.vy = -410; m.air--;\n}'
 if(/infinite jump|unlimited jump/.test(t))return 'if(k.jump) p.vy = -410;'
 if(/bridge|platform|tile/.test(t)&&/leave|spawn|create|summon|behind|under/.test(t))return 'if(k.'+(/action/.test(t)?'action':'jump')+') tile(p.x - 62, p.y + 18, 124);'
 if(/slow fall|glid|parachute/.test(t))return 'if(k.held && p.vy > 0){\n  p.gravity = 120; p.vy = Math.min(p.vy,55);\n}'
 if(/gravity/.test(t)&&/puls|oscillat|wave|heartbeat/.test(t))return 'm.time = (m.time || 0) + dt;\np.gravity = 760 + 610 * Math.sin(m.time * 6.283 / '+seconds+');'
 if(/low gravity|moon gravity|less gravity/.test(t))return 'p.gravity = 440;'
 if(/higher|jump height|jump boost/.test(t))return 'p.jump = -580;'
 if(/orb|gem|crystal/.test(t)&&/spawn|create|every/.test(t))return /every.*sec/.test(t)?'m.time = (m.time || 0) + dt;\nif(m.time >= '+seconds+'){\n  orb(p.x,p.y-55); m.time -= '+seconds+';\n}':'if(k.'+(/jump/.test(t)?'jump':'action')+') orb(p.x,p.y-58);'
 if(/dash/.test(t))return 'if(k.action){\n  p.vx = 990 * p.face; p.vy = -95;\n}'
 if(/bounce|trampoline/.test(t))return 'if(p.grounded && !k.down) p.vy = -510;'
 if(/jetpack|fly|flight/.test(t))return 'if(k.held) p.vy = Math.max(-265,p.vy-1800*dt);'
 if(/teleport|blink/.test(t))return 'if(k.action) p.x += 132 * p.face;'
}
function machine(){
 const w=new Worker(new URL('./sandbox-v13.js',import.meta.url),{type:'module'})
 let seq=0,queue=new Map(),ready
 function fail(){w.terminate();for(const r of queue.values())r.reject(Error('Script stopped. The last safe position is preserved.'));queue.clear()}
 function wait(id){
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(fail,id===0?18000:5000)
   queue.set(id,{resolve:x=>{clearTimeout(timer);resolve(x)},reject:e=>{clearTimeout(timer);reject(e)}})
  })
 }
 ready=wait(0);ready.catch(()=>{})
 w.onmessage=({data})=>{
  const id=data.ready?0:data.id,r=queue.get(id)
  if(!r)return
  queue.delete(id)
  if(data.error)r.reject(Error(data.error));else r.resolve(data.s)
 }
 w.onerror=fail
 return {close:fail,async call(type,args){
  await ready;const id=++seq
  const result=wait(id);w.postMessage({...args,id,type});return result
 }}
}
export function crossing({say,chime,ask,busy,award,open,row,send}){
 const frame=$('#crossing'),field=$('#stage'),paint=painter(field),input=$('input'),panel=$('dialog')
 let engine,code,s,source,paused=false,testing=false,revision=0,trail=[],keys={},acc=0,flight,counter,serial=0
 const active=()=>!!engine
 const frozen=()=>paused||busy()||testing||panel.open||document.hidden||document.activeElement===input||s?.won
 const clear=()=>{keys={};acc=0}
 function hud(){
  if(!s)return
  $('#runscore').textContent='◆ '+s.p.score+'   ·   '+s.falls+' falls'
  $('#runscore').dataset.state=JSON.stringify({x:s.p.x,y:s.p.y,age:s.age,won:s.won,tiles:s.tiles.length,land:s.land,vy:s.p.vy,revision})
  $('#pause').textContent=paused?'Resume':'Pause'
  $('#pause').disabled=s.won
  $('#result').hidden=!(paused||s.won)
  $('#result').textContent=s.won?'Key won · Return to the door':'Paused · Resume'
  $('#revert').disabled=!trail.length||s.won
  $('#revision').textContent='Code · '+revision
  paint(s)
 }
 function display(){
  frame.hidden=!active()
  document.body.classList.toggle('running',active())
  $('#challenge span').textContent=active()?'Mechanics':'Play Vesper'
  input.placeholder=active()?'Negotiate a mechanic…':'Speak your wish to Vesper…'
  clear();input.blur()
  if(active())hud()
 }
 function stop(){
  discard();serial++;counter=null;engine?.close();engine=null;flight=null;s=null;testing=false;paused=false;trail=[];display()
 }
 function leave(){
  if(busy()||testing)return
  const won=s?.won;stop();say(won?'Your key. I’ll be filing a formal complaint.':'Fine. I was getting dizzy anyway.')
 }
 async function load(next,snapshot,worker=machine()){
  const id=serial
  try{
   const state=await worker.call('start',{code:next,snapshot})
   if(serial!==id){worker.close();return}
   const prior=engine;engine=worker;prior?.close()
   s=state;code=next;flight=null;paused=false;display()
  }catch(e){worker.close();throw e}
 }
 async function undo(){
  if(!trail.length||s.won||busy()||testing)return
  testing=true;clear()
  try{
   await flight
   const old=trail.at(-1)
   await load(old.code,old.s)
   trail.pop();revision=code.patches.length;hud();say('Rewound to the moment before the bargain.')
  }finally{testing=false}
 }
 async function restart(){
  if(busy()||testing)return
  testing=true;clear()
  try{await flight;s=await engine.call('start',{code});trail=[];paused=false;display();say('Same rules. Fresh attempt.')}finally{testing=false}
 }
 function pause(){
  if(!active()||busy()||testing||panel.open||s.won)return
  paused=!paused;clear();input.blur();hud()
 }
 function tick(dt){
  if(!active()||frozen()){clear();return}
  acc=Math.min(.1,acc+dt)
  if(flight||acc<1/120)return
  const steps=Math.floor(acc*120);acc-=steps/120
  const current=engine
  flight=current.call('step',{steps,keys:{...keys}}).then(next=>{
   if(current!==engine)return
   if(next.won&&!s.won){discard();
    award(next.p.score);chime(523);say('Well. You made it. The door is unlocked.')
   }else if(next.falls>s.falls){say('Lava. Quite warm. Jump before the edge.');chime(90)}
   else if(next.p.score>s.p.score)chime(445)
   s=next;hud()
  }).catch(async e=>{
   if(current!==engine)return
   paused=true;clear()
   const old=trail.pop()
   if(old){await load(old.code,old.s);revision=code.patches.length}
   paused=true;hud();say('Script halted. '+e.message)
  }).finally(()=>{if(engine===current)flight=null})
  keys.jump=keys.action=false
 }
 const map={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'down',KeyS:'down',Space:'held',ArrowUp:'held',KeyW:'held',KeyE:'action',KeyX:'action'}
 function press(k,on){
  if(!on){if(k!=='action')keys[k]=false;return}
  if(frozen())return
  if(k==='held'&&!keys.held)keys.jump=true
  keys[k]=true
 }
 window.addEventListener('keydown',e=>{
  if(!active()||panel.open||document.activeElement===input)return
  if(e.code==='KeyP'&&!e.repeat)pause()
  if(!map[e.code])return
  e.preventDefault();if(!e.repeat)press(map[e.code],true)
 })
 window.addEventListener('keyup',e=>{if(map[e.code])press(map[e.code],false)})
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear)
 for(const btn of frame.querySelectorAll('[data-key]')){
  btn.onpointerdown=e=>{e.preventDefault();input.blur();btn.setPointerCapture(e.pointerId);press(btn.dataset.key,true)}
  btn.onlostpointercapture=btn.onpointercancel=()=>press(btn.dataset.key,false)
 }
 field.onclick=()=>input.blur()
 $('#pause').onclick=pause;$('#revert').onclick=undo;$('#rreset').onclick=restart;$('#rleave').onclick=leave
 $('#result').onclick=()=>s.won?leave():pause()
 function editor(src='',label='Custom JavaScript',replace=false){
  if(!active()||busy()||testing||s.won)return
  input.blur();clear()
  open('New mechanic')
  row(label+' · Preview before applying')
  const area=document.createElement('textarea');area.value=src;area.maxLength=1800;area.spellcheck=false;area.setAttribute('aria-label','Update code');$('section').append(area)
  const status=row('Runs every 1/120 second. Your position and score stay put.')
  const apply=row('Test & apply',async()=>{
   if(testing)return
   const body=area.value.trim();if(!body)return
   if(!replace&&code.patches.some(p=>p.replace(/\s/g,'')===body.replace(/\s/g,''))){status.textContent='That function is already running.';return}
   testing=true;apply.disabled=true;status.textContent='Testing movement, input and time limits…'
   const id=serial,probe=machine()
   try{
    await flight
    const prior={...code,patches:replace?code.patches.slice(0,-1):code.patches}
    const next={...code,patches:[...prior.patches,body]}
    const snapshot=structuredClone(s)
    if(replace)delete snapshot.m[prior.patches.length]
    await probe.call('start',{code:prior,snapshot})
    await probe.call('test',{code:next})
    if(id!==serial||!panel.open||!area.isConnected)return
    const old={s,code}
    await load(next,snapshot)
    trail.push(old);if(trail.length>24)trail.shift()
    revision=next.patches.length;discard();panel.close();hud();chime(392);say('Deal. Try it now. Undo if I’ve been too clever.')
   }catch(e){status.textContent=e.message+' The live game is unchanged.'}
   finally{probe.close();testing=false;apply.disabled=false}
  })
  row('Counteroffer',()=>{counter=area.value;panel.close();say('What would you change about that draft?');input.focus()})
  row('Keep current rules',()=>panel.close())
 }
 function sourceView(){
  if(!active()||testing||busy())return
  clear();open('Live JavaScript')
  row(source+' · Level and update functions')
  const pre=document.createElement('pre')
  pre.textContent='function build(){\n  '+code.level+'\n}\n'+code.patches.map((src,i)=>'\nfunction update'+(i+1)+'(p,k,m,dt,tiles,orbs){\n'+src+'\n}').join('\n')
  $('section').append(pre)
  if(!s.won){
   row('Edit latest mechanic',()=>editor(code.patches.at(-1),'Replace latest',true))
   row('Write a new mechanic',()=>editor())
  }
  row('p.x, p.y, p.vx, p.vy, p.gravity, p.jump, p.speed, p.color, p.grounded, p.score. Down is positive. k.jump and k.action fire once. k.held, k.left, k.right, k.down are held. m persists per function. dt is in seconds. Call tile(left, top, width) or orb(x, y). The field is 960 × 420.')
 }
 $('#revision').onclick=sourceView
 function suggest(){
  clear();open('Mechanics')
  for(const t of ideas)row(t,()=>{panel.close();input.value=t;input.focus()})
  row('Write JavaScript',()=>editor())
 }
 const draft=$('#draft')
 let drafting=null
 function discard(){
  drafting?.abort();drafting=null;draft.hidden=true;draft.onclick=null
 }
 function draftCode(payload,review){
  discard()
  const ctrl=new AbortController()
  drafting=ctrl
  const timer=setTimeout(()=>ctrl.abort(),61000)
  draft.hidden=false;draft.textContent='Writing JS · Cancel'
  draft.onclick=discard
  fetch('/wish',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({platform:true,...payload}),signal:ctrl.signal})
   .then(r=>r.json()).then(data=>{
    if(ctrl!==drafting)return
    if(payload.level?!data.level||!data.ability:!data.src)throw Error()
    draft.textContent='Review Qwen code'
    draft.onclick=()=>{if(testing||!active()||s.won)return;discard();review(data)}
   }).catch(()=>{
    if(ctrl!==drafting)return
    draft.textContent='Model unavailable · Retry'
    draft.onclick=()=>draftCode(payload,review)
   }).finally(()=>clearTimeout(timer))
 }
 function powerLabel(ability){
  const power=ability.includes('tile')?'builds a ledge':ability.includes('vy')?'launches you':'blinks forward'
  $('#power').textContent='E '+power
  return power
 }
 async function request(text,local){
  const t=text.toLowerCase()
  if(!active()){
   const warm=machine()
   const pick=xs=>xs[Math.floor(Math.random()*xs.length)]
   const ys=[pick([280,290,300]),pick([240,250,260]),pick([220,250,270]),pick([240,260,280])]
   const width=/hard|tiny/.test(t)?94:/easy|wide/.test(t)?134:pick([106,112,120])
   const level='course('+[...ys,width].join(',')+');'
   const ability='if(k.action){p.vy=-'+pick([345,365,390])+';}'
   const extra=compose(t.replace(/platformer/g,''))||recipe(t.replace(/platformer/g,''))
   const patches=extra?[ability,extra]:[ability]
   source='Local starter'
   revision=patches.length;trail=[]
   testing=true;input.disabled=true
   say('Opening the crossing…')
   try{await load({level,patches},null,warm)}finally{testing=false;input.disabled=false}
   const power=powerLabel(ability)
   say((local?'':'Offline course. ')+'Reach the arch. E '+power+'. Or change the rules.')
   if(local)draftCode({text,level:true},({level,ability})=>{
    open('Qwen’s platformer')
    row('Start this new course from the beginning, or bring just its action into your current run.')
    const pre=document.createElement('pre');pre.textContent=level+'\n'+ability;$('section').append(pre)
    row('Play generated course',async()=>{
     if(testing)return
     testing=true
     try{
      const patches=extra?[ability,extra]:[ability]
      await load({level,patches})
      revision=patches.length;source='Qwen · local';trail=[];hud();panel.close()
      say('Reach the arch. E '+powerLabel(ability)+'. Or change the rules.')
     }catch(e){row(e.message)}finally{testing=false}
    })
    row('Try action here',()=>editor(ability,'Qwen · action',code.patches.length===1))
    row('Keep current run',()=>panel.close())
   })
   return
  }
  if(/^(quit|exit|leave|back|close)\b/.test(t))return leave()
  if(/^(restart|replay)/.test(t))return restart()
  if(/^undo/.test(t))return undo()
  if(/^code$/.test(t))return sourceView()
  if(s.won)return say('You already won. Take the key or replay.')
  if(/^(js:|javascript:)/i.test(text))return editor(text.slice(text.indexOf(':')+1))
  const prior=counter;counter=null
  const numeric=t.match(/(?:instead|make it|change (?:that|it) to|set it to|how about)\s+(\d+(?:\.\d+)?)/)
  if(prior&&numeric&&/\d/.test(prior))return editor(prior.replace(/\d+(?:\.\d+)?(?![.\d])(?=[^0-9]*$)/,numeric[1]),'Counteroffer · revised value')
  const compiled=compose(t),fallback=compiled||recipe(t)
  if(local&&!compiled){
   draftCode({text:prior?'Revise '+prior+' to '+text:text,previous:prior?'':code.patches.slice(-2).join(' ')},data=>{
    say('Read the draft. You can change it before we shake on it.')
    const repeated=code.patches.some(body=>body.replace(/\s/g,'')===data.src.replace(/\s/g,''))
    const mismatch=/launch|fling|boost/.test(t)&&!data.src.includes('p.vy')
    if(repeated||mismatch){
     if(fallback)editor(fallback,'Qwen missed the request · local revision')
     else editor('','Discarded a mismatched draft · counteroffer')
    }else editor(data.src,'Qwen · generated JavaScript')
   })
  }
  if(fallback)editor(fallback,compiled?'Local JavaScript compiler':'Local code recipe')
  else if(local){input.blur();say('Keep playing. I’ll put my draft beside Mechanics.')}
  else editor('','Offline · write a new mechanic')
 }
 return {testing:()=>testing,active,request,tick,stop,suggest,sourceView,undo}
}
