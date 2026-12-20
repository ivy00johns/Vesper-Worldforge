import {world as worldSky} from './scene/world.js'
import {proveRoom,ritual} from '../games/ritual.js'
import {examples} from '../games/examples.js'
import * as T from 'three'
import {temple,courts} from './scene/temple.js'
import {quests} from '../games/quests.js'
import {arcade} from '../games/arcade.js'
import {tiles} from '../games/tiles.js'
import {invention,checkScript} from '../games/invention.js'
import {library,sequence,preset,validate,parse,randomSeed,limit} from '../games/design.js'
const $=id=>document.getElementById(id),canvas=$('view'),sheet=$('sheet'),paper=$('paper')
const render=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
const portable=location.protocol==='file:'||!!globalThis.gateAsset
const fresh=()=>({seed:randomSeed(),level:0,coins:0,seals:0,won:false,best:[],crown:'',sound:true,history:[],rides:0})
let save=fresh()
try{Object.assign(save,JSON.parse(localStorage.getItem('unwritten55'))||{})}catch{}
const persist=()=>{try{localStorage.setItem('unwritten55',JSON.stringify(save))}catch{}}
let scene,cam,area,game,spec,remaining=0,settings=[],next=[],keys={},down={},yaw=0,pitch=0,t=0,sayUntil=0,finished=false,round=0,runSeed,points=0,viewClock=0,fly=null,timer,ac,streak=0,session=0,rate=1,at=0,acc=0,started=false
const current=()=>courts[save.level],roman=['I','II','III','IV','V']
function unlock(){if(!ac&&window.AudioContext)ac=new AudioContext();if(ac?.state==='suspended')ac.resume()}
function sound(type){
 if(!save.sound||!ac)return
 const tune=({win:[261,392,523,659,784],bad:[175,117,87],good:[523,784],cast:[330,494,659],hit:[220],open:[147,220,294,440]})[type]||[392]
 tune.forEach((f,j)=>{
 const o=ac.createOscillator(),g=ac.createGain(),start=ac.currentTime+j*.09
 o.type=type==='bad'?'triangle':'sine';o.frequency.value=f
 o.connect(g).connect(ac.destination);g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(.083,start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+.62);o.start(start);o.stop(start+.65)
 })
}
document.addEventListener('pointerdown',unlock)
function note(text){$('notice').textContent=text;$('notice').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,2600)}
function say(text){$('line').textContent=text;sayUntil=t+Math.min(5,text.length*.047)}
function icon(el,name){el.innerHTML='<i data-lucide="'+name+'"></i>';window.lucide?.createIcons()}
function release(){keys={};down={};fly=null;acc=0;at=performance.now()}
function close(){frame.sleeping=false;if(sheet.open)sheet.close();release();$('wish')?.blur();document.activeElement?.blur()}
function el(tag,text,parent=paper,cls=''){let e=document.createElement(tag);e.textContent=text;e.className=cls;parent.append(e);return e}
function btn(text,fn,cls='',parent=paper){let b=el('button',text,parent,cls);b.onclick=fn;return b}
const para=text=>el('p',text),pair=()=>el('div','',paper,'pair')
let request,original='',priorCode
function dialog(name,eyebrow='The Unwritten Vault',lock=false){
 request?.abort();request=null
 release();paper.replaceChildren();sheet.dataset.lock=lock?'yes':'no'
 el('small',eyebrow);el('h2',name)
 if(!lock)btn('×',()=>finished?vault():close(),'close').ariaLabel='Close'
 if(!sheet.open)sheet.showModal()
 paper.tabIndex=-1;paper.focus({preventScroll:true});sheet.scrollTop=0
}
sheet.oncancel=e=>{e.preventDefault();if(sheet.dataset.lock!=='yes')finished?vault():close()}
sheet.onclose=()=>{if(!sheet.open){request?.abort();release()}}
function field(text,value,parent=paper,type='text'){
 const label=el('label',text,parent),f=el(type==='area'?'textarea':'input','',label)
 if(type!=='area')f.type=type
 f.value=value;return f
}
function resetCamera(){yaw=pitch=0;cam.position.set(0,2.2,8.3);orient()}
function orient(){cam.rotation.set(pitch-.04,yaw,0,'YXZ');cam.updateMatrixWorld()}
function resize(){
 const w=innerWidth,h=innerHeight
 render.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2400000/(w*h))))
 render.setSize(w,h,false)
 if(!cam)return
 cam.aspect=w/h
 if(!game)cam.fov=Math.min(130,Math.max(58,Math.atan(.745/cam.aspect)*360/Math.PI))
 cam.updateProjectionMatrix()
}
window.addEventListener('resize',resize)
function wipe(){
 session++;release();area?.dispose();game?.dispose?.()
 const all=new Set()
 scene?.traverse(o=>{if(o.geometry)all.add(o.geometry);if(o.isInstancedMesh)all.add(o);for(const m of [o.material].flat())if(m){all.add(m);if(m.map)all.add(m.map)}})
 for(const obj of all)obj.dispose()
 scene=new T.Scene();cam=new T.PerspectiveCamera(58,innerWidth/innerHeight,.08,160)
 area=null;game=null;finished=false;$('tags').replaceChildren();$('notice').hidden=true
 resize()
}
function profile(){
 $('gold').textContent=save.coins
 icon($('sound'),save.sound?'volume-2':'volume-x')
 document.documentElement.style.setProperty('--a',save.tint||current()[2])
}
function setPlaying(v){
 document.body.classList.toggle('playing',v);$('footer').hidden=v;$('playbar').hidden=!v
 $('map').ariaLabel=v?'Remaining time':'Chamber map';profile()
}
const standard=()=>preset(sequence[save.level],(save.seed+save.level*6799)%2147483646+1,save.tint||current()[2])
function vault(line){remaining=0;
 close();wipe();setPlaying(false);resetCamera();next=[];settings=[];rate=1;viewClock=0
 const [name,kind,hue,relic,quote]=current()
 area=temple(scene,cam,save.level,save.seed,save.won,save.tint,save.guardian)
 $('chapter').textContent='Chamber '+roman[save.level]+'   /   V'
 $('title').textContent=name
 $('objective').textContent=save.won?'The gate is open':'Win a trial to free the '+relic
 $('play').textContent=save.won?'Cross the gate':'Enter trial'
 $('map').innerHTML='<i data-lucide="map"></i><span id="steps"></span>'
 courts.forEach((c,j)=>el('b','',$('steps'),save.seals&(1<<j)?'done':j===save.level?'here':''))
 window.lucide?.createIcons()
 for(const node of area.targets){
 if((node.id==='gate')!==save.won&&node.id==='gate'||node.id==='vesper'||save.won&&node.id==='trial')continue
 node.tag=btn(node.label,()=>select(node.id),'',$('tags'))
 }
 say(line|| (save.won?'You’ve earned a way out. I’ll try to contain my grief.':quote))
}
function select(id){
 if(sheet.open)return
 if(id==='trial')return save.won?treasury():offer([standard()])
 if(id==='wish')return forge()
 if(id==='gate')return save.won?cross():say('One victory turns this lock. Pick a trial, or invent your own.')
 say(save.won?'The gate is quite open. Are you waiting for a written invitation?':'Touch the guardian for my trial. Touch the crystal to write yours.')
 sound('hit')
}
function cross(){
 if(!save.won)return
 sound('open')
 if(save.level===4)return ending()
 save.level++;save.won=!!(save.seals&1<<save.level);save.tint=null;save.guardian=null;persist();vault()
}
function ending(){
 dialog('The last law','Vesper • Five seals broken',true)
 para('The gate swings open. A hairline crack splits the crown on Vesper’s brow. “A little technicality. Someone has to stay here and keep inventing worlds.”')
 if(!save.crown){
 const choose=who=>{save.crown=who;persist();ending()}
 btn('Break the crown · free Vesper',()=>choose('free'),'gold')
 btn('Wear the crown · become the architect',()=>choose('architect'))
 }else{
 para(save.crown==='free'?'You walk out together. Halfway down the road a small voice says, “You do know I can still make dragons, yes?”':'Vesper bows for the first time. The entire night sky empties itself onto your workbench.')
 btn('Forge another world',()=>forge(),'gold')
 btn('Visit the five chambers',map)
 btn('Return to the court',close)
 }
}
function map(){
 if(game)return pause()
 dialog('The five seals')
 courts.forEach(([name],j)=>{
 const won=save.seals&1<<j
 const b=btn(roman[j]+'  ·  '+name+(won?'   ✓':''),()=>{save.level=j;save.won=!!won;save.tint=null;save.guardian=null;persist();vault()})
 b.disabled=j>0&&!(save.seals&1<<(j-1))
 })
 btn('How to play',help)
}
function treasury(){
 dialog(save.coins+' gold','Treasury')
 para('Each new seal pays 5 gold. Replays pay 1. Spend 2 to buy 10 seconds in a trial.')
 courts.forEach((c,j)=>{if(save.seals&1<<j)para('✦ '+c[3]+'   ·   +2 seconds in later trials')})
 if(game&&!finished)btn('Buy 10 seconds · 2 gold',buy).disabled=save.coins<2
 btn('Return',close,'gold')
}
function buy(){if(save.coins<2)return;save.coins-=2;remaining+=10;profile();persist();close();sound('good')}
function help(){
 dialog('Write your own escape')
 para('Drag the view to look. Walk with WASD, or tap a guardian from anywhere. Each chamber accepts a win in its trial or a game you invent.')
 para('The crystal opens the forge. Chain trials with “then”. Rewrite during play to bend time or reverse your controls. Esc pauses.')
 para('Gold buys time. Every relic adds two seconds to future games. Saves stay in this browser.')
 btn('Open the forge',()=>forge(),'gold')
 btn('Visit chamber map',map)
}
function catalog(){
 dialog('Pick a world','The forge • Offline')
 const wrap=pair()
 for(const [k,[name,unit]]of Object.entries(library)){
 btn(name+' · '+unit,()=>offer([preset(k,randomSeed(),current()[2])]),'',wrap)
 }
 btn('Combine games',()=>forge('Fly through 5 rings in 25 seconds then find 2 diamonds in 30 seconds'),'gold')
 el('small','Live writer • saved creations')
 for(const x of examples)btn(x.name+' · '+(x.kind==='ritual'?'3D puzzle':'Arcade'),()=>offer([validate(x)],'Saved AI creation'))
 if(save.history.length){el('small','Recent builds');save.history.slice(0,4).forEach(s=>btn(s.map(o=>o.name).join(' → '),()=>offer(s.map(validate))))}
}
function forge(text=''){
 dialog('Rewrite the world','Vesper • World forge')
 const prompt=field('Your wish',text,paper,'area')
 prompt.placeholder='A violet 10-ring race in 40 seconds, then a 5-fruit serpent…'
 para('Combine digging, flight, maze, running, snake and falling blocks with “then”. Change the target, clock, color or speed. Add mirror or bonus.')
 const error=el('p','',paper,'quiet')
 function make(){try{original=prompt.value;const wishes=prompt.value.trim().split(/\s+then\s+/i);if(wishes.length>5)throw Error('Up to five trials per chain.');offer(wishes.map(w=>parse(w)))}catch(e){error.textContent=e.message}}
 btn('Build from mechanics',make,'gold')
 btn('Browse six games',catalog)
 if(!portable){
 btn('Generate an arcade game · AI',()=>write(prompt.value,error))
 btn('Sculpt a 3D puzzle · AI',()=>write(prompt.value,error,null,'ritual'))
 para('Uses configured writers. Your wish and previous design may go to external providers. A generated game can still be impossible.').className='quiet'
 }else para('Open the server edition for free-form AI code generation.').className='quiet'
 prompt.focus()
}
async function write(text,error,base=null,mode='arcade'){
 if(!text.trim()){error.textContent='Describe a world first.';return}if(request)return
 const controller=new AbortController();request=controller
 const token=session
 const since=performance.now()
 error.setAttribute('role','status')
 const update=()=>{error.textContent='Writing and checking the game… '+Math.floor((performance.now()-since)/1000)+'s'+(game?' • Trial paused':'')}
 update()
 const timer=setInterval(update,1000)
 const cancel=btn('Cancel request',()=>controller.abort())
 error.after(cancel)
 const messages={
 timeout:'The writer timed out. Try a shorter wish or change providers in FreeLLMAPI.',
 quota:'Provider quota reached. Wait for a reset or enable another provider in FreeLLMAPI.',
 key:'FreeLLMAPI rejected the key. Restart with your current unified key.',
 provider:'No provider answered. Check FreeLLMAPI is running and review the request log.',
 format:'The writer returned unreadable game data. Try a shorter wish or another model.',
 validation:'The draft failed the play check. Try simpler rules or another model.',
 truncated:'The writer ran out of space. Try fewer mechanics or another model.'
 }
 try{
 const r=await fetch('/invent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,base,mode}),signal:controller.signal})
 const data=await r.json()
 if(!data.code)throw Error(messages[data.reason]||'No verified response. Check the server’s writer setup or use the offline forge.')
 const s=validate(data);testGame(s)
 if(error.isConnected&&token===session&&sheet.open)offer([s],data.writer)
 }catch(e){
 error.textContent=(controller.signal.aborted?'Request cancelled.':e.message)+(game?' Your run is still paused.':'')
 }finally{clearInterval(timer);cancel.remove();if(request===controller)request=null}
}
function offer(list,source='Procedural build'){
 const s=list[0]
 dialog(s.name,source+'  •  '+(list.length>1?list.length+' trials':'One trial'))
 para(s.help)
 para(list.map(o=>o.name+' · '+(o.code?'Original code':o.count+' '+o.unit+(o.count===1?'':'s'))+' · '+o.seconds+'s'+(o.mirror?' · mirrored':'')+(o.bonus?' · bonus time':'')).join('   →   '))
 const extra=boost()
 if(extra)para('Relics add '+extra+' seconds to each clock.').className='quiet'
 if(game?.patch&&!finished&&s.kind==='custom'&&list.length===1&&source!=='Procedural build'){
 const note=el('p','',paper,'quiet')
 btn('Apply to current run',()=>{
 try{
 game.patch(s)
 spec.name=s.name;spec.help=s.help;$('title').textContent=s.name
 save.history=[[{...spec},...next],...save.history].slice(0,5);persist()
 close()
 }catch(e){note.textContent=e.message}
 },'gold')
 }
 btn(game?'Replace this run':'Begin trial',()=>{save.history=[list,...save.history].slice(0,5);persist();next=list.slice(1);round=1;start(s)},'gold')
 btn('Edit blueprint',()=>blueprint(list))
 if(!portable&&original&&!s.code)btn('Use the full wish with AI',()=>forge(original))
 btn(game?'Keep current run':'Choose another',game?()=>finished?vault():close():catalog)
}
function testGame(s){if(s.kind==='ritual')proveRoom(s);if(s.kind==='custom')checkScript(s)}
function blueprint(list){
 dialog('Game blueprint','World editor')
 const a=field(game?.patch?'Editable JSON • preview changes':'Editable JSON • changes start a fresh run',JSON.stringify(list,null,2),paper,'area');a.className='mono'
 const msg=el('p','')
 btn('Check and preview',()=>{try{
 const xs=JSON.parse(a.value)
 if(!Array.isArray(xs)||!xs.length||xs.length>5)throw Error('Use 1–5 games.')
 const ready=xs.map(validate);ready.forEach(testGame);offer(ready,'Edited blueprint')
 }catch(e){msg.textContent=e.message}},'gold')
 btn('Export JSON',()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([a.value],{type:'application/json'}));link.download='vesper-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)})
 btn('Cancel',()=>finished?vault():close())
}
function admin(){
 dialog('World editor','Administrator')
 const g=pair(),seed=field('World seed',save.seed,g,'number'),color=field('Magic color',save.tint||current()[2],g,'color')
 const gd=el('label','Guardian'),sel=el('select','',gd)
 for(let k of ['Campaign default','chest','octopus','dragon','owl','tree']){let opt=el('option',k,sel);opt.value=k==='Campaign default'?'':k}
 sel.value=save.guardian||''
 btn(game?'End trial and rebuild court':'Rebuild chamber',()=>{save.previous={seed:save.seed,tint:save.tint,guardian:save.guardian};save.guardian=sel.value;save.seed=limit(Math.round(+seed.value)||1,1,2147483646);save.tint=color.value;persist();vault('I’ve rebuilt the court. Even the dust has a new address.')},'gold')
 if(save.previous)btn('Undo chamber edit',()=>{const old=save.previous;save.guardian=old.guardian;save.seed=old.seed;save.tint=old.tint;delete save.previous;persist();vault()})
 btn('Roll a new seed',()=>{seed.value=randomSeed();color.value='#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0')})
 btn('Import a blueprint',()=>{dialog('Import game');const x=field('Paste exported game JSON','',paper,'area'),msg=el('p','');btn('Review',()=>{try{let list=JSON.parse(x.value);if(!Array.isArray(list)||!list.length||list.length>5)throw Error('Use a list of 1–5 games.');list=list.map(validate);list.forEach(testGame);offer(list,'Imported game')}catch(e){msg.textContent=e.message}},'gold')})
 btn('Edit trial JSON',()=>blueprint(game?[spec,...next]:[standard()]))
 btn('Open the forge',()=>forge())
 if(!portable){
 const out=el('p','Checking writers…',paper,'quiet')
 fetch('/status').then(r=>r.json()).then(s=>out.textContent='Local 20B '+(s.skipLocal|| (s.local?'ready':'unavailable'))+' · FreeLLMAPI '+(s.connected?'connected':'off')+' · Codex backup '+(s.backup?'enabled':'off')).catch(()=>out.textContent='Server unreachable')
 const a=el('a','Original vault & game lab');a.href='/?platformer=1'
 }
 btn('Start new campaign',()=>{dialog('Reset this journey?');para('This resets the five seals, purse and recent blueprints on this device.');btn('Reset journey',()=>{save=fresh();persist();vault()},'gold');btn('Keep playing',close)})
}
function rewrite(){
 dialog('Change the rules','Trial paused')
 const g=pair(),clock=field('Time left in seconds',Math.ceil(remaining),g,'number'),tempo=field('Game speed ×',rate,g,'number')
 tempo.step='.1'
 const mirror=field('Mirror movement','',g,'checkbox');mirror.checked=spec.mirror
 const bonus=field('Bonus per chime (s)',spec.bonus,g,'number')
 btn('Apply without restarting',()=>{
 settings.push({remaining,rate,mirror:spec.mirror,bonus:spec.bonus})
 remaining=limit(+clock.value||10,1,180);rate=limit(+tempo.value||1,.4,2);spec.mirror=mirror.checked;spec.bonus=limit(+bonus.value,0,4)
 close();sound('cast')
 },'gold')
 if(settings.length)btn('Undo previous rewrite',()=>{const s=settings.pop();remaining=s.remaining;rate=s.rate;spec.mirror=s.mirror;spec.bonus=s.bonus;close()})
 if(!portable){
 const text=field(game.patch?'Ask for a new mechanic • preview live edit':'Ask for a new mechanic • starts a new run','',paper,'area'),msg=el('p','')
 btn('Generate a replacement',()=>write(text.value,msg,spec,spec.kind==='ritual'?'ritual':'arcade'))
 }
 btn('Edit world blueprint',()=>blueprint([spec,...next]))
}
function boost(){return 2*save.seals.toString(2).split('1').length-2}
function pause(){
 if(finished||sheet.open)return
 dialog(game?'Trial paused':'The Unwritten Vault',game?spec.name:'Vesper')
 if(game){para(spec.help);para('Remaining time  ·  '+remaining.toFixed(1)+'s')}
 btn('Resume',close,'gold')
 if(game){btn('Rewrite rules',rewrite);btn('Restart trial',()=>start(spec));btn('Abandon trial',()=>vault())}
 else{btn('Chamber map',map);btn('World editor',admin);btn('How to play',help)}
}
function end(won,reason){
 if(finished)return
 finished=true;sound(won?'win':'bad')
 if(!won){
 dialog('A small setback',spec.name,true);para(reason||'Time ran out. “I was rooting for you. Quietly. In another room.”')
 btn('Retry trial',()=>start(spec),'gold');btn('Change the deal',()=>blueprint([spec,...next]));btn('Return to the court',()=>vault());return
 }
 if(next.length){
 dialog('One more bargain','Chain • '+round+' complete',true);para('Next up · '+next[0].name+'. '+next[0].help)
 btn('Continue chain',()=>{round++;start(next.shift())},'gold');btn('Abandon chain',()=>vault());return
 }
 const earned=save.won?1:5
 save.coins+=earned;save.rides++;save.won=true;save.seals|=1<<save.level;persist()
 dialog(current()[3],earned===5?'Seal broken  •  +5 gold':'Trial won  •  +1 gold',true)
 para(earned===5?'The guardian yields its relic. Every future clock gets two extra seconds.':'The vault pays for an encore. Quite an indulgence.')
 btn('See the court transform',()=>vault(save.level===0?'My chest is now an octopus. He’s unlocked the gate. Delightful.':'Another seal gone. The gate awaits.'),'gold')
 btn('Play again',()=>start(spec))
}
function start(s){
 close();wipe();setPlaying(true);started=false;settings=[];spec={...s};remaining=spec.seconds+boost();rate=1;points=0
 $('chapter').textContent='Trial '+round+'  /  '+(round+next.length);$('title').textContent=s.name;$('objective').textContent=s.help;$('map').textContent=Math.ceil(remaining)+'s'
 const token=session
 const api={hud:v=>{if(session===token)$('objective').textContent=v},sound:k=>{if(!finished){sound(k);if(k==='good'&&spec.bonus)remaining+=spec.bonus}},win:()=>{if(token===session)end(true)},lose:msg=>{if(token===session)end(false,msg)}}
 try{
 game=({dig:quests,flight:quests,maze:arcade,run:arcade,snake:tiles,blocks:tiles,custom:invention,ritual})[spec.kind](T,scene,cam,spec,api)
 if(spec.kind==='ritual'){
 const update=worldSky(T,scene,save.level,spec.seed),run=game.tick
 const backdrop=scene.children.at(-1)
 cam.far=500
 let clock=0;game.tick=(dt,k)=>{backdrop.scale.setScalar(Math.max(1.6,1.65/cam.aspect));clock+=dt;update(clock);run(dt,k)}
 }
 resize();sound('cast');started=true
 }catch(e){end(false,'This draft failed to load. '+e.message)}
}
$('ask').onsubmit=e=>{
 e.preventDefault()
 const input=$('ask input')||document.querySelector('#ask input')
 let v=input.value.trim();original=v;input.blur()
 if(!v)return forge()
 try{
 const list=v.split(/\s+then\s+/i)
 if(list.length>5)throw Error()
 offer(list.map(x=>parse(x)))
 }catch{forge(v)}
}
$('catalog').onclick=catalog
$('play').onclick=()=>select(save.won?'gate':'trial')
$('sound').onclick=()=>{save.sound=!save.sound;persist();profile();sound('good')}
$('map').onclick=map;$('help').onclick=help;$('admin').onclick=admin;$('pause').onclick=pause;$('edit').onclick=rewrite;$('bag').onclick=treasury
$('home').onclick=resetCamera
const ray=new T.Raycaster()
function pick(x,y){
 ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam)
 const hits=area.targets.map(n=>[n,ray.intersectObject(n.root,true)[0]?.distance]).filter(a=>a[1]!=null)
 return hits.sort((a,b)=>a[1]-b[1])[0]?.[0]
}
canvas.onpointerdown=e=>{
 if(sheet.open||finished)return
 if(game){try{game.pointer(spec.mirror?1-e.clientX/innerWidth:e.clientX/innerWidth,e.clientY/innerHeight)}catch(e){end(false,e.message)}return}
 canvas.setPointerCapture(e.pointerId)
 fly={x:e.clientX,y:e.clientY,a:yaw,b:pitch,drag:false}
}
canvas.onpointermove=e=>{
 if(!area||sheet.open)return
 if(!fly){canvas.style.cursor=pick(e.clientX,e.clientY)?'pointer':'grab';return}
 let dx=e.clientX-fly.x,dy=e.clientY-fly.y
 if(Math.abs(dx)+Math.abs(dy)>5)fly.drag=true
 if(fly.drag){yaw=fly.a-dx*.005;pitch=limit(fly.b-dy*.005,-1,1.1);orient()}
}
canvas.onpointercancel=()=>fly=null
canvas.onpointerup=e=>{
 if(fly&&!fly.drag&&area&&!sheet.open){
 const hit=pick(e.clientX,e.clientY)
 if(hit)select(hit.id)
 }
 fly=null
}
for(let button of document.querySelectorAll('[data-key]')){
 button.onpointerdown=e=>{
 e.preventDefault();button.setPointerCapture(e.pointerId)
 if(!sheet.open){const k=button.dataset.key;keys[k]=true;down[k]=true}
 }
 button.onpointerup=button.onlostpointercapture=button.onpointercancel=()=>keys[button.dataset.key]=false
}
const mapping={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Space:'action'}
window.addEventListener('keydown',e=>{
 if(sheet.open||e.target.matches('input,textarea,select'))return
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();return}
 if(!game&&e.code==='KeyR')resetCamera()
 const k=mapping[e.code]
 if(k){e.preventDefault();if(!e.repeat)keys[k]=down[k]=true}
})
window.addEventListener('keyup',e=>{if(mapping[e.code])keys[mapping[e.code]]=false})
window.addEventListener('blur',()=>{release();if(game)pause()})
document.addEventListener('visibilitychange',()=>{release();if(document.hidden&&game)pause()})
function walk(dt){
 const z=(!!keys.down-!!keys.up),x=(!!keys.right-!!keys.left)
 if(!x&&!z)return
 const step=dt*4/Math.hypot(x,z),s=Math.sin(yaw),c=Math.cos(yaw)
 const pos=cam.position.clone()
 pos.x=limit(pos.x+(x*c+z*s)*step,-8.6,8.6);pos.z=limit(pos.z+(z*c-x*s)*step,-7.8,8.6)
 for(const base of area.bases){
 const dx=pos.x-base.x,dz=pos.z-base.z,d=Math.hypot(dx,dz),r=base.x?1.6:2
 if(d<r){pos.x=base.x+dx/d*r;pos.z=base.z+dz/d*r}
 }
 cam.position.copy(pos);orient()
 if(save.won&&pos.z< -7&&Math.abs(pos.x)<1.37)cross()
}
function tags(){
 const a=innerWidth<610
 for(const n of area.targets){
 if(!n.tag)continue
 const q=new T.Vector3(...n.pos).project(cam)
 n.tag.hidden=q.z>=1||q.z<0||Math.abs(q.x)>1.05||Math.abs(q.y)>.73
 const half=n.tag.offsetWidth/2+4
 n.tag.style.left=limit((q.x+1)*innerWidth/2,half,innerWidth-half)+'px'
 n.tag.style.top=limit((1-q.y)*innerHeight/2+15,65,innerHeight-(innerHeight<540?64:a?190:202))+'px'
 }
}
function frame(now){
 const dt=at?Math.min(.2,Math.max(0,(now-at)/1000)):0;at=now
 if(sheet.open&&frame.sleeping&&frame.w===innerWidth&&frame.h===innerHeight){requestAnimationFrame(frame);return}
 frame.sleeping=sheet.open;frame.w=innerWidth;frame.h=innerHeight
 if(!sheet.open&&!finished&&!document.hidden){
 t+=dt
 if(area){walk(dt);area.tick(t,dt,t<sayUntil);tags()}
 else if(game&&started){
 acc+=dt
 while(acc>=1/60&&!finished){
 acc-=1/60
 const input={...keys,...down};down={}
 if(spec.mirror)[input.left,input.right]=[input.right,input.left]
 try{game.tick(rate/60,input)}catch(e){end(false,'A law failed. '+e.message)}
 if(!finished){remaining=Math.max(0,remaining-1/60);if(remaining<1e-6)end(false)}
 }
 const stamp=Math.ceil(remaining)+'s'
 if($('map').textContent!==stamp)$('map').textContent=stamp
 }
 }
 render.render(scene,cam)
 canvas.dataset.state=JSON.stringify({room:save.level,phase:game?spec.kind:'vault',paused:sheet.open,left:Math.round(remaining*100)/100,x:+cam.position.x.toFixed(2),z:+cam.position.z.toFixed(2),calls:render.info.render.calls,triangles:render.info.render.triangles})
 requestAnimationFrame(frame)
}
vault();requestAnimationFrame(frame)
