let worker,queue=Promise.resolve()
export function execute(data){
 const task=()=>new Promise((resolve,reject)=>{
 const starting=!worker
 worker??=new Worker(new URL('./worker-v44.js',import.meta.url),{type:'module'})
 const fail=()=>{worker.terminate();worker=null;clearTimeout(timer);reject(Error('Simulation stopped'))}
 const timer=setTimeout(fail,data.program?.realtime?18000:starting?12000:5500)
 worker.onerror=fail
 worker.onmessage=({data:reply})=>{
 if(reply.ready)return worker.postMessage(data)
 clearTimeout(timer);reply.error?reject(Error(reply.error)):resolve(reply.result)
 }
 if(!starting)worker.postMessage(data)
 })
 const result=queue.then(task)
 queue=result.catch(()=>{})
 return result
}
const $=s=>document.querySelector(s)
const area=$('#world'),canvas=$('#portal'),ctx=canvas.getContext('2d'),keys={},pad=$('#controls')
const bindings={KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Space:'action'}
const taps=new Set()
let last='',paused=false
export let epoch=0
export function release(){epoch++;taps.clear();for(const key in keys)keys[key]=false}
export function controls(act){
 for(const [code,key] of Object.entries(bindings)){
  if(code.startsWith('Key'))continue
 const b=document.createElement('button')
 b.textContent=({left:'←',right:'→',up:'↑',down:'↓',action:'Action'})[key]
 b.onpointerdown=e=>{if(paused)return;b.setPointerCapture(e.pointerId);keys[key]=true;taps.add(key)}
 b.onlostpointercapture=()=>keys[key]=false
 pad.append(b)
 }
 const pause=document.createElement('button')
 pause.textContent='Pause'
 pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Resume':'Pause';release()}
 pad.append(pause)
 window.addEventListener('blur',release)
 for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
 if(paused||area.hidden||canvas.hidden||!Object.hasOwn(bindings,e.code)||$('dialog').open||e.target===$('input'))return
 e.preventDefault();keys[bindings[e.code]]=type==='keydown';if(type==='keydown'&&!e.repeat)taps.add(bindings[e.code])
 })
 return (ui,hide)=>{
 area.hidden=hide||!(ui?.buttons.length||ui?.status||ui?.draw.length)
 document.body.classList.toggle('arcade',!area.hidden&&!!ui?.draw.length)
 if(area.hidden){release();if(paused)pause.click();return}
 $('#meter').textContent=ui.status
 if(last!==JSON.stringify(ui.buttons)){
 last=JSON.stringify(ui.buttons)
 $('#choices').replaceChildren(...ui.buttons.map(([id,label])=>{
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>act(id);return b
 }))
 }
 pad.hidden=canvas.hidden=!ui.draw.length
 if(canvas.hidden)return
 ctx.fillStyle='#060915';ctx.fillRect(0,0,480,270)
 for(const d of ui.draw){
 const [op,x,y,a,b]=d
 ctx.fillStyle=d.at(-1)
 if(op==='rect')ctx.fillRect(x,y,a,b)
 if(op==='circle'){ctx.beginPath();ctx.arc(x,y,a,0,Math.PI*2);ctx.fill()}
 if(op==='text'){ctx.font='bold '+b+'px sans-serif';ctx.fillText(a,x,y)}
 }
 }
}
export function held(){const v={...keys};for(const key of taps)v[key]=true;taps.clear();return v}
export const playing=()=>!paused&&!area.hidden&&!canvas.hidden
