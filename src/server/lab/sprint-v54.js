import {optionsFor} from '../writers/router.js'
import { endpoint } from '../free-api.js'
import {writeLocal} from '../writers/local.js'
import {codex} from '../writers/inference.js'
const brief=`Write an original side-scrolling platformer extension. Return one compact JSON object, no analysis. Minify JS without removing art or powers. Honor the exact requested controls, triggers, durations and prize. Make each requested input measurably change physics. Do not substitute automatic behavior. Ensure visible cause and effect. Use these exact fields:
{title,goal (controls in <120 chars),reply (one witty sentence),relic (new prize name under 28 chars),prize (3..12 gold),cost (integer),effect (brief active ability),colors:[sky,haze,edge,accent] four contrasting #rrggbb strings,ledges:[[left,y,width],...],update,paint,pilot}.
Design 5-6 wide floating ledges starting [0,200,130]. Gaps 25..42, widths 125..150, y from 150..215 changing by 10..22. Reach last center. Engine ALREADY implements gravity, jumps, collision, art, avatar, controls and camera.
Write these 3 independent JS BODY strings, no wrapper, no comments:
update runs before movement each tick 30fps. Implement ONLY the novel power, succinctly. Engine sets m.vx to +/-4 or 0 before your code, sets m.vy=-10 on grounded Up. Then your code runs. Then engine adds .7 gravity and applies velocity and collision. m.x,m.y feet, y down, m.g grounded, m.t tick, k.action Space held, k.up/down/right/left, press.action/press.down rising edges. L resets each frame. For persistent collision surfaces store [x,y,width] triples in m.solids, updated or removed by your logic. The engine collides with and draws them each tick. No browser APIs or timers. Use tick countdowns only. Show both passive and activated behavior. Store extra finite numbers or booleans on m, initialize with ??=. Never integrate position yourself except special powers. RELIC_RULE
paint runs even BEFORE update with m,k,L. Guard uninitialized state. Only m persists between functions. Draw detailed thematic objects hanging from EACH platform with L.forEach(([x,y,w],i)=>{...}) plus visible power effects. rect(x,y,w,h,color) dot(x,y,r,color) in world coords. Use 7-10 shapes per platform with at most 84 visible shapes total and six-digit hex strings or color variables sky,haze,edge,accent. No random or external APIs.
pilot is test player body with ONLY m,t,L. Host pilot already moves right and jumps 26px before edge. Return an object containing ONLY extra controls to demonstrate the ability early, use e.g. return {action:!m.g&&m.vy>2}. Pilot only: briefly exercise new controls early then release. Abilities themselves must work throughout play, even after waiting at spawn. Never override right or up. Jump lasts 27 frames. Must win via normal controls.
EDIT protocol: Return only changed fields. On edits ALWAYS supply goal (updated controls), reply, and numeric prize matching the negotiated terms. On edits update and paint are ADDITIONS run AFTER existing code in separate scopes every tick. Do NOT repeat old mechanics or platform art. Use existing state to trigger additions. Bind to the requested trigger, never invent an extra key when an automatic effect is requested. Implement each phase for the requested number of ticks. Draw only extra effects. To explicitly remove or replace mechanics when requested, supply replaceUpdate:true with complete update, or replacePaint:true with complete paint. Preserve prior powers and controls otherwise. Provide complete pilot including early use of the equipped ability if any. Keep prize unless asked to change it. Keep goal updated with both controls. Do not include a wrapper, comments or markdown. Use compact code. No extra keys. Never use Math.random. Write vivid detailed art. Adapt the controls to the course and use power in pilot. Do not change existing ledges during an edit unless requested. Pilot must win and recover from falls. Avoid loops over large arrays.`
export async function generate(data,signal,model){
 const {wager:w,state,memory,text,source,failure}=data
 const old=source?.startsWith('// design ')?JSON.parse(source.split('\n')[0].slice(10)):null
 const prior=w.previousOffer?.code
 const design=prior?.startsWith('// design ')?JSON.parse(prior.split('\n')[0].slice(10)):old
 const payload={wish:text,round:w.round,carried:w.bag.at(-1),balance:state.gold,edit:w.change,design,memory,error:failure?.error,failed:failure?.code?.startsWith('// design ')?JSON.parse(failure.code.split('\n')[0].slice(10)):undefined}
 if(payload.failed){
  const {update,paint,pilot}=payload.failed
  payload.failed={update,paint,pilot}
  payload.repair='Repair the failed behavior. Keep working features. Return a fresh proposal against design, never append to failed.'
 }
 const rules=w.bag.length?'has is a read-only boolean for your equipped item. Gate the requested item ability itself using if(has) and exercise it in pilot. A different bonus on an unrelated key will fail.':'All powers must work from the beginning. There is NO item system in this level. Do not use has, m.has or any unlock checks.'
 const message=(w.change?brief:brief.split('EDIT protocol:')[0]).replace('RELIC_RULE',rules)
 const input=JSON.stringify({...payload,pricing:w.change?'Additional cost 0. Keep existing deal unless changed.':w.round===1?'Free entry':'cost must be an integer between 1 and balance. Give a new prize relic distinct from carried',important:'Write ONLY the extra ability. Avoid ordinary movement or jump in update. '+rules,request:crypto.randomUUID()})
 let raw,usage,served
 if(model==='ollama'){
 ;({raw,usage,served}=await writeLocal(message,input,signal))
 }else if(data.provider==='compact'){
 raw=await codex(message+'\n'+input,signal)
 }else{
 const r=await fetch(endpoint('chat/completions'),{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+process.env.FREELLMAPI_KEY,'Content-Type':'application/json','Cache-Control':'no-cache'},body:JSON.stringify({model,temperature:.25,max_tokens:2800,...optionsFor(model),messages:[{role:'system',content:message},{role:'user',content:input}]}),signal})
 const answer=r.ok?await r.json():null
 if(!r.ok){
 const retry=r.headers.get('retry-after')
 const delay=Number(retry)*1000||Date.parse(retry)-Date.now()
 throw Object.assign(Error('Writer HTTP '+r.status),{status:r.status,delay:delay>0?delay:0})
 }
 served=answer.model||model
 if(r.headers.get('x-freellm-cache')?.toLowerCase()==='hit')throw Error('Cached completion')
 if(answer.choices[0].finish_reason==='length')throw Error('Truncated response')
 raw=answer.choices[0].message.content;usage=answer.usage
 }
 const draft=JSON.parse(raw.replace(/<think>[\s\S]*?<\/think>/gi,'').trim().replace(/^```(?:json)?/i,'').replace(/```$/,''))
 if(Array.isArray(draft.colors))draft.colors=draft.colors.map(c=>typeof c==='string'&&/^#[a-f0-9]{3}$/i.test(c)?'#'+c.slice(1).split('').map(a=>a+a).join(''):c)
 const {replaceUpdate,replacePaint,...fields}=draft
 const d={...design,...(w.change?{cost:0}:{}),...fields}
 if(w.change&&old){
 if(!Number.isInteger(fields.prize))throw Error('Explicitly quote the agreed prize on edits')
 if(fields.update&&fields.update!==old.update&&(!fields.goal||fields.goal===old.goal))throw Error('Explain the revised controls')
 
 for(const [field,replace] of [['update',replaceUpdate],['paint',replacePaint]]){
 const extra=fields[field]
 if(!extra||replace===true||extra===old[field])continue
 // Reject ambiguous full rewrites. Appending them would run timers and powers twice.
 const compact=body=>body.replace(/\s/g,'')
 const before=compact(old[field]),after=compact(extra)
 if(before.length>=30&&after.includes(before.slice(0,Math.min(80,before.length-4))))throw Error('Repeated original code. Use replacement flags for complete rewrites.')
 d[field]='(()=>{\n'+old[field]+'\n})();\n'+extra
 }
 }
 if(w.change&&old&&d.update===old.update&&d.paint===old.paint&&d.goal===old.goal&&d.prize===old.prize&&d.cost===0)throw Error('No revision supplied')
 if(!w.change&&w.round===1)d.cost=0
 if(!w.change&&w.round>1&&!d.cost&&state.gold&&!w.previousOffer)throw Error('Missing stake')
 if(w.change&&old&&d.update===old.update&&d.paint===old.paint&&d.prize===old.prize&&d.cost===0)throw Error('No gameplay change')
 const program=compile(d,w.bag.at(-1),usage)
 program.provider=served||'Codex · compact'
 return program
}
export function compile(d,item,usage){
 const {title,goal,reply,prize,relic,cost,colors,ledges,update,paint,pilot}=d
 if(![title,goal,reply,relic,update,paint,pilot].every(x=>typeof x==='string'&&x.length>0)||!Array.isArray(colors)||colors.length!==4||!colors.every(c=>/^#[a-f0-9]{6}$/i.test(c))||!Array.isArray(ledges)||ledges.length<3||ledges.length>10||!ledges.every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)))throw Error('Invalid platform design')
 if(/\b(?:setTimeout|setInterval|requestAnimationFrame|document|window|performance|clearTimeout|clearInterval)\b/.test([update,paint,pilot].join(' ')))throw Error('Use tick counters instead of browser APIs')
 if(/Math\.random|Date\.|m\.cleared/.test(update+paint))throw Error('Write deterministic powers without touching the win flag')
 if(JSON.stringify(d).length>7000||title.length>100||reply.length>300||pilot.length>1100||goal.length>140)throw Error('Oversized design')
 const code='// design '+JSON.stringify(d)+'\n'+`
const L=${JSON.stringify(ledges)},[sky,haze,edge,accent]=${JSON.stringify(colors)},has=(k.relics||[]).includes(${JSON.stringify(item||'')})
const solids=()=>Array.isArray(m.solids)?m.solids.slice(0,16).filter(a=>Array.isArray(a)&&a.length>=3&&a.every(Number.isFinite)&&a[2]>0):[]
const first=L[0],end=L[L.length-1],goal=end[0]+end[2]*.5
const spawn=()=>Object.assign(m,{x:first[0]+30,y:first[1],vx:0,vy:0,t:0,g:true,face:1,cleared:false})
if(m.x==null)spawn()
const press={action:!!k.action&&!m._a,down:!!k.down&&!m._d,up:!!k.up&&!m._u}
if(e==='tick'){
 m.t++; m.vx=4*((k.right?1:0)-(k.left?1:0));if(m.vx)m.face=Math.sign(m.vx)
 if(k.up&&m.g)m.vy=-10
 ;(()=>{
${update}
 })()
 m._a=!!k.action;m._d=!!k.down;m._u=!!k.up
 let old=m.y;m.vy+=.7;m.y+=m.vy;m.x=Math.max(6,m.x+m.vx);m.g=false
 for(const [x,y,w] of [...L,...solids()])if(m.vy>=0&&old<=y&&m.y>=y&&m.x>=x-5&&m.x<=x+w+5){m.y=y;m.vy=0;m.g=true}
 if(m.y>292||m.y< -180){let falls=(m.falls||0)+1;for(const a of Object.keys(m))delete m[a];spawn();m.falls=falls;u.tone=130}
 if(m.x>=goal&&m.g&&Math.abs(m.y-end[1])<1){m.cleared=true;u.tone=660}
}
const cam=Math.max(0,Math.min(goal-388,m.x-148)),D=u.draw=[]
const rgb=c=>typeof c==='string'&&/^#[a-f0-9]{3}$/i.test(c)?'#'+c.slice(1).split('').map(a=>a+a).join(''):c
function rect(x,y,w,h,c){c=rgb(c);if(Math.max(x,x+w)<cam||Math.min(x,x+w)>cam+480||Math.max(y,y+h)<0||Math.min(y,y+h)>270)return;D.push(['rect',x-cam,y,w,h,c])}
function dot(x,y,r,c){c=rgb(c);if(x+r<cam||x-r>cam+480)return;D.push(['circle',x-cam,y,r,c])}
function line(x,y,a,b,c){if(y===b)return rect(Math.min(x,a),y,Math.abs(x-a),2,c);if(x===a)return rect(x,Math.min(y,b),2,Math.abs(y-b),c);for(let i=0;i<=6;i++)dot(x+(a-x)*i/6,y+(b-y)*i/6,1.5,c)}
rect(cam,0,480,270,sky)
rect(cam,115,480,155,haze)
dot(cam+373-cam*.1,54,34,accent);dot(cam+361-cam*.1,47,31,sky)
for(let i=0;i<14;i++)dot(cam+(i*73+500-cam*.08)%500,10+(i*41)%135,i%3?.8:1.5,'#efebff')
for(let i=0;i<8;i++){let x=cam+((i*92+736-cam*.24)%736)-90;dot(x,266,52+25*Math.sin(i*8),sky)}
rect(cam,250,480,20,haze)
const backdrop=D.length
;(()=>{
${paint}
})()
for(const [x,y,w] of solids())rect(x,y,w,3,accent)
for(const [x,y,w] of L){rect(x,y,w,5,edge);rect(x+4,y+5,w-8,4,haze)}
const gy=end[1]-29+Math.sin(m.t*.1)*3
dot(goal,gy,13,accent);dot(goal,gy,9,sky);dot(goal,gy,5,'#fff7be')
const X=m.x,Y=m.y,F=m.face,S=m.g&&m.vx?Math.sin(m.t*.65)*2:0
rect(X-6,Y-7,5,7+S,accent);rect(X+1,Y-7,5,7-S,accent)
rect(X-7,Y-17,14,11,'#fff3d2');rect(X-7,Y-18,14,5,accent)
rect(X-6-F*9,Y-17+Math.sin(m.t*.4)*2,13,4,accent)
dot(X,Y-23,10,'#fff3d2');dot(X+F*2,Y-23,7,sky);dot(X+F*5,Y-24,2,edge)
if(D.length>140)D.splice(2,Math.min(D.length-140,backdrop-2))
u.status='← →  Move     ↑  Jump     Space  Action     ↓  Down'
`
 const driver=`const has=${!!item},L=${JSON.stringify(ledges)},ledges=L;const near=L.some(([x,y,w])=>m.x>=x+w-26&&m.x<=x+w+4);const input=(()=>{\n${pilot}\n})();return {right:true,up:m.g&&near,...input}`
 return {title,reply,plan:goal,deal:{prize,relic,cost,goal},relicEffect:typeof d.effect==='string'?d.effect.slice(0,200):'',pilot:driver,code,usage,check:'!m.cleared',test:['tick'],realtime:true,wager:true,provider:'GPT OSS 120B'}
}
