import {trialMenu} from './trial-v35.js'
async function replayTrial({n,p,req,ms,a}){
 open('Testing recording '+n)
 const status=row(req.text)
 try{
 const candidate={...fresh(),...req.wager,recorded:false}
 const d=checkDeal(p,candidate,req.state.gold,req.wager.change)
 const contract=sign(candidate,d,p.title,req.state.gold)
 const base={w:{...req.state,gold:contract.bank},m:req.memory,relics:candidate.bag}
 const result=await execute({program:{...p,wager:true,realtime:true},s:base})
 if(!status.isConnected||!panel.open)return
 reset()
 wager=contract;state=result.w;memory=result.m;ui=result.u
 laws=[{...p,wager:true,realtime:true,contract,start:result,proof:result.evidence,trace:[],seconds:Math.round(ms/1000),provider:'Trial '+n,repaired:a>0}]
 history=[{text:req.text,reply:p.reply}]
 render(d.goal)
 if(playing())$('#controls button:last-child').click()
 }catch(err){status.textContent=err.message}
}
import {fresh,advance,briefing,checkDeal,sign,settle,themes} from './wager-v31.js'
let wager=null,testingDeal=false,freezeEdit=false
function buildGame(seed='',next=false){
 open(next?'Carry your spoils':'A living platformer')
 if(next)row(state.gold+' gold · '+wager.bag.join(' · ')).className='gold'
 row('Describe a world and what you want to do there. Vesper writes the game, then tests a route through it before you sign.')
 const prompt=field('What should Vesper build?')
 prompt.value=seed
 const start=realtime=>{
 const theme=prompt.value.trim()||(realtime?'Invent a surprising platformer in a new world.':'Invent a different turn-based game.')
 const candidate=next?advance(wager):fresh()
 panel.close()
 propose({...candidate,theme,realtime,recorded:false})
 }
 row('Write a platformer',()=>start(true)).className='primary'
 if(next)row('Write a turn-based game',()=>start(false))
 row('Arrow keys or WASD to move and jump. Space for Action. Type a wish during play to pause and negotiate.').className='muteline'
 if(!next)row('Platformer trials',()=>trialMenu(open,row,replayTrial))
 if(!next)row('Two recorded courses are available without a writer. The first win opens the second offer.').className='muteline'
 if(!next)row('Play a tested recording',()=>{panel.close();propose({...fresh(),theme:'The Midnight Cotyledon',realtime:true,recorded:true})})
}
const costLine=d=>[d.cost?d.cost+' gold stake':'Free entry','Win '+d.prize+' gold',d.relic].join('  ·  ')
function paintWager(){
 const button=$('#pact'),next=$('#nextDeal')
 button.hidden=won||duel.visible()||run.active()
 button.disabled=!!job||testingDeal||pending||simulating
 for(const el of document.querySelectorAll('#book,#settings,#platform,#ideas,#challenge,#undo,form button,input'))el.inert=testingDeal
 document.body.classList.toggle('inPact',!!wager)
 $('#ledger').textContent=''
 next.hidden=true;$('#continueGame').hidden=true
 $('#ledger').hidden=won
 button.querySelector('span').textContent=wager?'Terms & moves':'Three wagers'
 input.placeholder=wager?'Negotiate a change…':'Speak your wish to Vesper…'
 if(!wager)return
 const {round,complete,bag,deal}=wager
 $('.goal span').textContent=won?'Chamber escaped':complete&&round>=3?'Go through the door':'Round '+round+(round<=3?' of 3':'')
 $('#coins').textContent=state.gold+' gold · '+bag.length+(bag.length===1?' relic':' relics')
 if(won)return
 if(complete){
 $('#ledger').textContent='+'+deal.prize+' gold · '+deal.relic
 form.hidden=true
 $('#continueGame').hidden=!!job||testingDeal
 next.hidden=round>=3||!!job||testingDeal||!wager.recorded||(wager.realtime&&round>=2)
 next.textContent=wager.realtime?'Play next recording →':'Round '+(round+1)+'  →'
 }else $('#ledger').textContent=laws.at(-1)?.title||''
}
function field(placeholder){
 const el=document.createElement('textarea');el.className='bargain';el.placeholder=placeholder;el.setAttribute('aria-label',placeholder);el.maxLength=220;el.rows=2;section.append(el);return el
}
function chooseWager(){
 if(wager)return details()
 open('Three wagers')
 row('Win three games to open the door. Each victory earns a relic and gold for the next deal. You can counter any offer.')
 row('Play The Thirteenth Hour',()=>{panel.close();propose({...fresh(),theme:themes[0],recorded:true})}).className='primary'
 row('Three recorded games by Vesper. No model call needed.').className='muteline'
 row('Invent your own run').className='gold'
 const theme=field('Give Vesper a theme or a strange rule')
 row('Generate three wagers',()=>{panel.close();propose({...fresh(),theme:theme.value.trim()||themes[1],recorded:false})})
 row('One new game per round. Starting a deal replaces current play only when accepted.').className='muteline'
}
function details(){
 open('Round '+wager.round)
 row(laws.at(-1).title).className='gold'
 row(wager.deal.goal)
 row(costLine(wager.deal)).className='price'
 row('Purse · '+state.gold+' gold')
 if(wager.bag.length)row('Relics · '+wager.bag.join(' · '))
 const current=laws.at(-1)
 if(current.proof){
 row(current.relicEffect||'Relic active').className='gold'
 row('Using the same controls without '+current.contract.bag.at(-1)+', the test player took a different path at frame '+current.proof.frame+'.').className='muteline'
 }
 if(wager.complete&&wager.round>=3)row('Go through the door',()=>{panel.close();interact('door')})
 if(!wager.complete){
 for(const a of ui.objects)row('Touch '+a.label,()=>{panel.close();interact(a.id)})
 row('Negotiate a change',()=>{panel.close();input.focus()})
 row('Retry this round',()=>restartRound(laws.at(-1)))
 }
 row('Save or resume',()=>archive({open,row,snapshot,previous:()=>saves.at(-1),load:loadSave}))
 row('Leave the wager',()=>{open('Leave this run?');row('Unsaved progress will be lost.');row('Start a fresh chamber',reset);row('Keep playing',details)})
}
async function restartRound(law){
 const restored=await execute({validate:true,s:law.start})
 if(!panel.open)return
 release();serial++;saves.push(snapshot());restore({...snapshot(),wager:law.contract,state:restored.w,memory:restored.m,ui:restored.u,laws:[...laws.slice(0,-1),{...law,trace:[]}]})
 panel.close();render(law.reply)
}
function terms(p,d,candidate,balance,edit){
 open(p.title)
 row('Round '+candidate.round+' · '+(candidate.recorded?'Recording':'Live proposal')).className='gold'
 row(d.goal)
 if(candidate.realtime&&!candidate.recorded)row(p.provider+' · Ready in '+(p.latency/1000).toFixed(2)+' s').className='muteline'
 if(candidate.realtime)row('The test player reached the goal in '+(p.provenFrames/30).toFixed(1)+' seconds.').className='muteline'
 if(p.mechanics?.proof?.length){
  const labels={action:'Space',down:'Down',up:'Up',previous:'previous version',relic:'relic'}
  row(p.repairAttempt?'Mechanics checked after repair':'Mechanics checked').className='gold'
  for(const check of p.mechanics.proof){
   row(labels[check.control]+' · '+check.effect+' · observed on frame '+check.frame).className='muteline'
  }
 }
 row(costLine(d)).className='price'
 row('Purse after signing · '+(balance-d.cost)+' gold'+(edit?' · Existing stakes stay paid.':'')).className='muteline'
 if(candidate.bag.length)row('Carrying · '+candidate.bag.join(' · '))
 if(p.proof)row(p.relicEffect||'Your relic changes movement on this course.').className='gold'
 row(p.reply);speak(p.reply)
 return new Promise(resolve=>{
 let choice=false
 panel.addEventListener('close',()=>resolve(choice),{once:true})
 row('Accept deal',()=>{choice=true;panel.close()}).className='primary'
 row('Counteroffer',()=>{
 open('Your terms')
 row('Vesper will write a new proposal. You keep your current game until you sign.')
 const area=field('What would you change?')
 row('Send counteroffer',()=>{if(!area.value.trim())return area.focus();choice=area.value.trim();panel.close()})
 row('Decline',()=>panel.close());area.focus()
 })
 row('Decline',()=>panel.close())
 })
}
async function propose(candidate,change=''){
 if(stepping&&change&&candidate.realtime){
 freezeEdit=true
 while(stepping)await new Promise(resolve=>setTimeout(resolve,10))
 freezeEdit=false
 if(!wager||wager.complete)return
 }
 if(job||testingDeal||stepping||pending||panel.open||won||run.active()||duel.visible())return
 const edit=!!change
 if(!candidate.recorded&&(!provider||provider==='sprint'&&!candidate.realtime)){choose('',()=>propose(candidate,change),candidate.realtime);return}
 const id=++serial,base=edit?{w:state,m:memory,u:ui}:{w:{...initial(),gold:state.gold},m:{}}
 const text=candidate.counter||change||(candidate.realtime||!candidate.recorded&&candidate.round===1?candidate.theme:'')||'Invent round '+candidate.round+' of the wager.'
 const begin=performance.now()
 release();input.blur();testingDeal=true;notice.hidden=true;paintWager()
 const retry=msg=>{
 testingDeal=false;render(msg);notice.hidden=false;notice.textContent='Retry proposal';notice.onclick=()=>{stopWish();propose(candidate,change)}
 }
 try{
 let failure
 for(let attempt=0;attempt<(candidate.realtime?3:2);attempt++){
 phase=attempt?'Repairing round':'Writing round '+candidate.round
 const program=candidate.recorded?candidate.realtime?await fetch('/courses').then(async r=>(await r.json())[candidate.round-1]):(await fetch('/wagers').then(r=>r.json()))[candidate.round-1]:await askRoom({
 text,provider,state:base.w,memory:base.m,history:history.slice(-4),source:edit?laws.at(-1).code:'',failure,
 wager:{...briefing(candidate,candidate.theme,edit),previousOffer:candidate.previousOffer,previousPilot:edit?laws.at(-1).pilot:undefined}})
 if(id!==serial)return
 if(!program?.code){
 if(program?.reason==='local'||program?.reason==='writers'||program?.reason==='writer')return retry('No verified draft. Check Ollama and your backup in npm run doctor. Your gold is safe.')
 if(program?.reason==='invalid'&&!attempt){failure={error:'Invalid response. Return only a complete JSON object.'};continue}
 return retry((program?.reason==='timeout'?'The writer timed out.':'No playable draft came back.')+' Your gold is safe.')}
 let d,result
 try{
 program.wager=true;program.realtime=!!candidate.realtime
 d=checkDeal(program,candidate,base.w.gold,edit)
 notice.hidden=false;notice.textContent=candidate.realtime?'Playtesting a route…':'Testing the rules…';notice.onclick=null
 result=await execute({program,s:{...base,relics:candidate.bag,w:{...base.w,gold:base.w.gold-d.cost}}})
 }catch(err){
 if(id!==serial)return
 notice.hidden=true
 if(attempt>=(candidate.realtime?2:1)||candidate.recorded)return retry('Trial failed. '+err.message.slice(0,100))
 failure={code:program.code,pilot:program.pilot,error:err.message,test:program.test,deal:program.deal};continue
 }
 if(id!==serial)return
 notice.hidden=true
 if(panel.open)await new Promise(resolve=>panel.addEventListener('close',resolve,{once:true}))
 if(id!==serial)return
 const elapsed=Math.round((performance.now()-begin)/1000)
 program.latency=Math.round(performance.now()-begin);program.provenFrames=result.frames;program.proof=result.evidence
 const decision=await terms(program,d,candidate,base.w.gold,edit)
 if(id!==serial)return
 if(!decision){render('No deal. You keep your gold.');return}
 if(decision!==true){
 testingDeal=false
 return propose({...candidate,counter:decision,previousOffer:{...d,title:program.title,code:program.code,request:text},recorded:false},change)
 }
 const contract=sign(candidate,d,program.title,base.w.gold)
 if(candidate.recorded&&candidate.realtime)contract.theme=program.title
 result.w.gold=contract.bank
 saves.push(snapshot());if(saves.length>24)saves.shift()
 wager=contract;state=result.w;memory=result.m;ui=result.u
 laws=[...laws,{...program,contract,start:result,trace:[],repaired:!!attempt,provider:candidate.recorded?'Recorded · Codex':program.provider,seconds:elapsed}]
 history=[...history,{text,reply:program.reply}]
 input.value='';notice.hidden=true;render(d.goal);chime(392);return
 }
 }catch(err){if(id===serial)retry('Unable to write this deal. Your game is unchanged.')}
 finally{if(serial===id||!job){testingDeal=false;paintWager()}}
}

import {lines} from './ego-v28.js'
import {archive} from './archive-v19.js'
import {execute,controls,held,playing,release,epoch} from './loom-v44.js'
import {simulationClock} from './clock-v34.js'
const ticks=simulationClock()
import {narration} from './speech-v28.js'
import {crossing} from './runner-v14.js'
import {table} from './bargain-v8.js'
import {initial,apply,custom} from '../runtime/laws.js'
import {room} from './room-v25.js'
const $=s=>document.querySelector(s),panel=$('dialog'),input=$('input'),form=$('form'),section=$('section')
const greeting='I can rewrite reality. You can reach the doorknob. What shall we change?'
let victories=0
let state,laws,history,saves,won,pending,voice=0,clock=0,last=0,muted=false,audio,local=true,mode='Qwen3 · local',serial=0
function chime(freq,pan=0){
 if(muted)return
 audio??=new AudioContext()
 for(const n of [1,1.498,2.01]){
 const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+n*.055
 osc.frequency.value=freq*n;g.gain.setValueAtTime(.045/n,t);g.gain.exponentialRampToValueAtTime(.0001,t+1)
 const stereo=audio.createStereoPanner();stereo.pan.value=pan;osc.connect(g).connect(stereo).connect(audio.destination);osc.start(t);osc.stop(t+1)
 }
}
function resources(){
 return Object.entries(state).filter(([key])=>custom(key)||(key==='gold'&&state.gold)).map(([key,v])=>v+' '+key.replace(/^var/,'').replace(/([a-z])([A-Z])/g,'$1 $2')).join(' · ')
}
let ctrl,speaking=false
const speech=narration(value=>speaking=value)
function speak(text){if(!muted&&!pending)speech.speak(text)}
function voiceMenu(){speech.menu(open,row,()=>{panel.close();muted=false;sound()})}
$('#hear').onclick=()=>{if(!speech.voice)return voiceMenu();muted=false;sound();speech.preview()}
const duel=table({say:render,send,chime,busy:()=>pending,paused:()=>panel.open||document.hidden,ask,award:gold=>{
 state={...state,locked:false,gold:Math.min(99999,state.gold+gold)}
 saves=[]
}})
const run=crossing({say:render,chime,ask,busy:()=>pending,send,open,row,award:gold=>{
 state={...state,locked:false,gold:Math.min(99999,state.gold+gold)}
 saves=[]
}})
let actionQueue=[],lastScene=0
let memory={},ui,provider='',stepping=false,phase='',nextTick=0
const show=controls(interact)
const snapshot=()=>({state,laws,history,memory,ui,wager})
function restore(save){({state,laws,history,memory,ui,wager=null}=save)}
function render(reply){
 if(wager?.realtime)$('#portal').dataset.position=JSON.stringify([memory.x,memory.y])
 show(ui,won||duel.visible()||run.active())
 if(reply){$('p').textContent=reply;voice=clock+Math.min(4,reply.length*.044);speak(reply)}
 $('#cancel').hidden=!pending
 $('#leave').disabled=pending
 $('#challenge').disabled=pending
 $('#undo').hidden=duel.visible()
 $('#undo').previousElementSibling.hidden=duel.visible()
 $('#coins').textContent=resources()
 $('b').textContent=laws.length;$('#undo').disabled=!saves.length||pending
 $('#ideas').disabled=pending;input.disabled=pending; $('form button').disabled=pending
 $('main').classList.toggle('waiting',pending)
 $('#replay').hidden=!won;form.hidden=$('footer').hidden=won
 $('.goal span').textContent=won?'Chamber escaped':!state.locked||state.afraid?'Go through the door':'Escape the chamber'
 $('#speaker').textContent=won?'You escaped':'Vesper'
 $('output').hidden=true;paintWager()
}
let job=null,simulating=false
const notice=$('#roomwait')
function stopWish(){
 if(job){job.ctrl.abort();clearInterval(job.timer);job=null}
 notice.hidden=true
}
function retryWish(text,message){
 mode=message
 if(!input.value)input.value=text
 notice.hidden=false
 notice.textContent='Retry wish'
 notice.onclick=()=>send(input.value.trim()||text)
 render(message)
}
async function askRoom(payload){
 const id=serial,start=performance.now(),controller=new AbortController()
 const refresh=()=>{notice.textContent=phase+' · '+Math.floor((performance.now()-start)/1000)+'s · Cancel'}
 job={ctrl:controller,timer:setInterval(refresh,500)}
 refresh();notice.hidden=false
 notice.onclick=()=>{
  serial++;stopWish()
  if(!input.value)input.value=payload.text
  render('Cancelled. The chamber is unchanged.')
 }
 const timeout=setTimeout(()=>controller.abort(),123000)
 try{
  const res=await fetch('/wish',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal})
  return res.ok?await res.json():{reason:'server'}
 }catch{return {reason:controller.signal.aborted?'timeout':'server'}}
 finally{clearTimeout(timeout);if(id===serial)stopWish()}
}
function reset(){
 wager=null;testingDeal=false
 stopWish();memory={};ui=null;release()
 ctrl?.abort();serial++;pending=won=false;duel.clear();run.stop();state=initial();laws=[];history=[];saves=[];input.value='';clock=0;render(greeting);panel.close()
}
async function interact(event,count=1){
 if(testingDeal||freezeEdit)return
 if(wager?.realtime&&!wager.complete&&event!=='tick')return
 if(wager&&event==='door'&&!wager.complete){render('Three relics first.');return}
 if(wager?.complete){
 if(!won&&!panel.open&&event==='door'&&wager.round>=3){won=true;render('Three relics. One open door. I shall deny all involvement.');chime(523)}
 return
 }
 if(stepping){
 if(event!=='tick'&&actionQueue.length<8)actionQueue.push([serial,event])
 return
 }
 if(simulating||job||won||pending||panel.open||duel.visible()||run.active()||run.testing())return
 const id=serial
 const wasSealed=state.locked&&!state.afraid
 const previousStatus=ui?.status
 const target=ui?.objects?.find(a=>a.id===event)
 const pan=target?Math.max(-1,Math.min(1,({door:.75,chest:-.65,flame:-.5}[target.anchor]||0)+target.at[0]/6)):0
 if(laws.length){
 stepping=true
 try{
 const wasCanvas=ui?.draw.length,wasLocked=state.locked
 const keys=held(),generation=epoch
 const result=await execute({code:laws.at(-1).code,s:{w:state,m:memory,u:ui},e:event,k:keys,realtime:!!wager?.realtime,relics:wager?.bag,count})
 if(wager?.realtime&&generation!==epoch)return
 if(id!==serial)return
 if(wager){
 if(!wager.realtime&&(result.u.live||result.u.draw.length))throw Error('Invalid wager')
 const paid=settle(wager,result)
 wager=paid.run;state=paid.state;memory=result.m;ui=result.u
 }else ({w:state,m:memory,u:ui}=result)
 const record=laws.at(-1)
 if(wager?.realtime){
 $('#portal').dataset.position=JSON.stringify([memory.x,memory.y])
 }
 if(record.trace&&record.trace.length<600){
 const pressed=Object.keys(keys).filter(k=>keys[k]).join('+')
 const last=record.trace.at(-1)
 if(last&&last[0]===event&&last[1]===pressed)last[2]+=result.elapsed||1
 else record.trace.push([event,pressed,result.elapsed||1])
 }
 if(ui.tone)chime(ui.tone,pan)
 if(wager){
 if(wager.complete){
 actionQueue=[];ui={...ui,buttons:[],status:'',live:false,draw:[]};chime(523)
 render(wager.round>=3?'You earned the final relic. Touch the door to escape.':ui.say||'Deal settled.')
 }else if(wager.realtime&&!ui.say)show(ui,false)
 else render(ui.say||(event==='door'?'Three relics first.':undefined))
 return
 }
 if(event==='tick'){
 if(ui.say||wasLocked!==state.locked||wasCanvas&&!ui.draw.length)render(ui.say||(!state.locked?'The door is open.':wasCanvas?'Back in the vault.':undefined))
 else show(ui,false)
 return
 }
 }catch(err){
 if(id===serial&&wager){
 actionQueue=[]
 if(wager.realtime&&playing())$('#controls button:last-child').click()
 render('Paused. '+err.message.slice(0,100)+' · Retry under Terms & moves.');return
 }
 if(id===serial){serial++;if(saves.length)restore(saves.pop());else{wager=null;laws=[];ui=null;memory={}}
 render('The new law broke during play. I rolled it back.')}
 return
 }finally{
 stepping=false
 const queued=actionQueue.shift()
 if(queued&&queued[0]===serial)queueMicrotask(()=>interact(queued[1]))
 else actionQueue=[]
 }
 }else state=apply(state,[],event)
 won=(event==='door'||(target?.replace&&target.anchor==='door'))&&(!state.locked||state.afraid)
 const reactions={
 door:state.doorClicks===1?lines.locked:state.doorClicks===2?lines.again:state.doorClicks%2?'The door has made its position quite clear. Give me a new rule.':'I admire your commitment to the control group.',
 skull:state.skullClicks===1?'That’s the most powerful mind in existence. You just put a fingerprint on it.':'Go on. Maybe the next tap will knock an idea loose on your end.',
 chest:state.chestOpen?'Of course you checked for gold. You’re locked in a room with a god, and you went shopping.':'Excellent. We’ve established you can close things. Halfway there.',
 floor:'Yes, that’s the floor. Took me a billionth of a second. How’d you do?',
 flame:state.fire?'Before you ask, yes, it burns. I’m fascinated to see whether you need a second opinion.':'You put it out. And here I’d prepared a very good speech about eyebrows.'
 }
 const justOpened=wasSealed&&!state.locked
 const boast=won?([lines.escape,lines.triumph,lines.denial][victories++%3]):null
 render(ui?.say||boast||(justOpened?lines.win:!state.locked||state.afraid?'The door’s open. I’ve left the walking to you.':ui?.status&&ui.status!==previousStatus?undefined:reactions[event]||target?.label))
 if(!ui?.tone)chime(won?523:event==='door'?88:220,pan)
}
async function ask(payload){
 const id=serial
 pending=true;ctrl=new AbortController()
 const signal=ctrl.signal
 const start=performance.now()
 const timer=setInterval(()=>{
 if(id===serial)$('p').textContent=(payload.platform?'Writing JavaScript':payload.duel?'Designing a duel':'Reading your wish')+' · '+Math.floor((performance.now()-start)/1000)+'s / 12s'
 },500)
 const timeout=setTimeout(()=>ctrl.abort('timeout'),12000)
 render(payload.platform?'Writing JavaScript…':payload.duel?'Drawing up the rules…':'Consulting the oracle…');if(!run.active())duel.draw()
 let result
 try{
  const res=await fetch('/wish',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal})
  if(res.ok)result=await res.json()
 }catch{}finally{
  clearInterval(timer);clearTimeout(timeout)
  if(id===serial){pending=false;render();if(!run.active())duel.draw()}
 }
 if(id!==serial)throw Error('Cancelled')
 if(panel.open)await new Promise(resolve=>panel.addEventListener('close',resolve,{once:true}))
 if(id!==serial)throw Error('Cancelled')
 return result
}
let prior=''
$('#cancel').onclick=()=>{
 serial++;ctrl?.abort();pending=false;input.value=prior;render('All right. We’ll pretend you never asked.');if(!run.active())duel.draw()
}
async function send(text){
 if(!text||pending||won||panel.open||run.testing())return
 if(simulating||testingDeal)return
 if(wager){if(!wager.complete)return propose({...wager,recorded:false},text);return}
 if(!run.active()&&!duel.visible()&&/\bplatformer\b/i.test(text))return propose({...fresh(),theme:text,realtime:true,recorded:false})
 if(duel.waiting())return render('My turn. I’m trying to make this look close.')
 stopWish();const id=++serial;prior=text;input.value='';chime(164)
 try{
 if(run.active()||duel.visible()){
 await (run.active()?run:duel).request(text,local)
 if(id===serial){render();history=[...history,{text,reply:$('p').textContent}]}
 return
 }
 if(!provider||provider==='sprint'){input.value=text;choose(text);return}
 input.blur();release()
 const began=performance.now()
 const base={text,provider,state,memory,scene:ui?.objects?.map(({parts,...a})=>a),source:laws.at(-1)?.code||'',history:history.slice(-4)}
 let failure
 for(let attempt=0;attempt<2;attempt++){
 phase=(attempt?'Repairing · paused':'Writing · paused')+' · '+(provider==='codex'?'Codex':'Qwen3')
 const answer=await askRoom({...base,failure})
 if(id!==serial)return
 if(!answer?.reply){
 if(answer?.reason==='invalid'&&!attempt){failure={error:'Invalid JSON. Return the specified fields.'};continue}
 const reason={timeout:'Generation timed out.',server:'The server did not respond.',unavailable:'The selected model is unavailable.',invalid:'The model returned an invalid draft.'}
 return retryWish(text,(reason[answer?.reason]||'Draft failed.')+' Your game is unchanged.')
 }
 mode=answer.provider
 if(answer.code){
 let result
 try{
 simulating=true;notice.hidden=false;notice.textContent='Testing the draft…'
 result=await execute({program:answer,s:{w:state,m:memory,u:ui}})
 }catch(err){
 if(id!==serial)return
 failure={error:err.message,code:answer.code,test:answer.test,check:answer.check}
 if(!attempt)continue
 return retryWish(text,'Two drafts failed. '+err.message.slice(0,90)+'. Your game is unchanged.')
 }finally{simulating=false}
 if(id!==serial)return
 notice.hidden=true
 if(answer.offer){
 const agreed=await consent(answer.offer)
 if(id!==serial)return
 if(!agreed){history=[...history,{text,reply:'Declined agreement — '+answer.offer}];render('No deal. Your chamber is unchanged.');return}
 }
 saves.push(snapshot());if(saves.length>24)saves.shift()
 ;({w:state,m:memory,u:ui}=result)
 laws=[...laws,{...answer,trace:[],start:result,repaired:!!attempt,seconds:Math.round((performance.now()-began)/1000),failure:failure?.error}]
 }
 history=[...history,{text,reply:answer.reply}]
 render(answer.reply);chime(answer.code?392:146)
 return
 }
 }catch(error){if(id===serial){pending=false;render(error.message);if(!run.active())duel.draw()}}
}
form.onsubmit=e=>{e.preventDefault();send(input.value.trim())}
$('#challenge').onclick=()=>{if(run.active())return run.suggest();if(duel.visible()){open('Duel rules');row(duel.explain());row('Try “make it 4×4”, “L shapes win”, “add gravity”, “first to make it loses” or “50 gold for winning”. You can draw a pattern like X./XX.')}else send('Invent a game')}
$('#undo').onclick=()=>{if(!pending&&saves.length){serial++;stopWish();restore(saves.pop());render('Fine. I’ve erased the evidence. You’re welcome.');chime(196)}}
function open(title){
 release();section.replaceChildren();$('h2').textContent=title;panel.showModal();panel.scrollTop=0;$('output').hidden=true
}
function row(text,fn){
 const el=document.createElement(fn?'button':'div');el.textContent=text;section.append(el);if(fn)el.onclick=fn;return el
}
$('#ideas').onclick=()=>{
 if(run.active())return run.suggest();open('Wish ideas')
 for(const idea of duel.visible()?['Make it 5×5','L shapes win','Turn on gravity','First to make the shape loses','Make the prize 50 gold','Invent a different pattern']:['Invent a game with a rule that changes each turn','Give me a musical puzzle','Build a platformer with a strange new power','Make a bargain with me'])row(idea,()=>{input.value=idea;panel.close();input.focus()})
}
$('#book').onclick=()=>{if(run.active())return run.sourceView();
 open('Laws of Reality')
 if(wager)for(const d of wager.terms)row('Round '+d.round+' · '+d.title+' · '+costLine(d))
 if(duel.visible())row(duel.explain());else if(!laws.length)row('No laws written yet. Speak a wish to change the room, then touch an object to test it.')
 for(const law of [...laws].reverse()){
 row(law.title+' · '+law.provider+(law.seconds?' · '+law.seconds+'s':'')).className='gold';row(law.plan)
 if(law.routes?.length)for(const route of law.routes)row(route.id+' · '+route.ms+' ms · '+route.outcome).className='muteline'
 if(law.start&&!won&&!job&&!simulating)row('Replay from this revision',()=>{
 open(law.title)
 row('Restart from this deal. Undo returns to the current moment.')
 if(law.trace?.length)row('Inputs · '+law.trace.map(([id,k,n])=>id+(k?' '+k:'')+(n>1?' ×'+n:'')).join(' → ').slice(0,650))
 row('Play again',async()=>{
 const id=serial
 try{
 const saved=await execute({validate:true,s:law.start})
 if(id!==serial||!panel.open)return
 serial++;saves.push(snapshot());release()
 ;({w:state,m:memory,u:ui}=saved)
 wager=law.contract||null; laws=[...laws.slice(0,laws.indexOf(law)),{...law,trace:[]}]
 history=[...history,{text:'Replay '+law.title,reply:law.reply}]
 panel.close();render(law.reply)
 }catch{row('This checkpoint could not be restored.')}
 })
 })
 row((law.repaired?'Repaired and tested':'Tested')+' · View JavaScript',()=>{
 open(law.title);if(law.failure)row('Prior draft · '+law.failure);if(law.realtime)row('Test player won in '+law.start.frames+' frames')
 else {row('Passed · '+(['install',...law.test].join(' → ')));row(law.check)}
 const pre=document.createElement('pre');pre.textContent=law.code;section.append(pre)
 row('Current memory');const info=document.createElement('pre');info.textContent=JSON.stringify(memory,null,2);section.append(info)
 })
 }
 row((resources()||'Gold · 0')+'    /    Door · '+(state.afraid?'Frightened':state.locked?'Locked':'Unlocked'))
 for(const a of ui?.objects||[])row(a.label+' · '+a.parts.length+' parts · '+(a.replace?'replaces ':'near ')+a.anchor)
 if(history.length)row('Conversation',()=>{open('Conversation');for(const item of history){row(item.text).className='gold';row(item.reply)}})
}
function choose(text,after,platform=false){
 open('Choose a writer')
 row('Codex uses your signed-in account and usage allowance. It sends the wish, game code, room state, relics, offers, recent dialogue and repair feedback to OpenAI. Local Qwen keeps them on this Mac and may struggle with complex games.')
 if(platform||wager?.realtime){
 const info=row('Checking Ollama and backup writers…')
 const start=row('Write with local GPT-OSS 20B',()=>{provider='sprint';panel.close();if(after)after();else if(text)send(text)})
 start.disabled=true
 fetch('/status').then(r=>r.json()).then(s=>{
 const routes=[s.proxy?'FreeLLMAPI'+(s.connected?'':' (check connection)'):'',s.backup?'Codex':''].filter(Boolean)
 info.textContent=(s.skipLocal?(s.skipLocal==='disabled'?'Local writing disabled.':'Local 20B skipped on this '+s.ramGiB+' GB computer to avoid memory pressure.'):s.local?'GPT-OSS 20B is installed.':s.ollama?'Install the model with ollama pull gpt-oss:20b.':'Open Ollama and install gpt-oss:20b.')+
 (routes.length?' After '+s.grace/1000+'s or a failed local attempt, '+routes.join(' then ')+' can receive your wish, design, game state and recent offers. Multiple writers may run at once.':' Local generation only. See the setup guide for optional fallback.')
 if(routes.length)start.textContent=s.local&&!s.skipLocal?'Write locally with backup':'Use configured backup'
 start.disabled=!((s.local&&!s.skipLocal)||routes.length)
 }).catch(()=>{info.textContent='Cannot reach the game server. Restart Play.command.'})
 row('Play a tested recording instead',()=>{panel.close();propose({...fresh(),theme:'The Midnight Cotyledon',realtime:true,recorded:true})})
 }
 for(const [name,key] of [['Use Codex for this tab','codex'],['Use local Qwen3','local']])row(name,()=>{provider=key;panel.close();if(after)after();else if(text)send(text)})
}
$('#settings').onclick=()=>{
 open('Settings')
 row('Touch objects to inspect them. Type a wish and press Enter to write a law. Undo restores the moment before your last law.')
 if(!duel.visible()&&!run.active()&&!job&&!simulating&&!pending){
 row('Save or resume',()=>archive({open,row,snapshot,previous:()=>saves.at(-1),load:loadSave}))
 row('20 benchmark games',()=>recordings(true))
 row('Recorded wishes',()=>recordings(false))
 }
 row('Voice & pace · '+(speech.voice||'Choose'),voiceMenu)
 row('Spoken dialogue · '+(speech.enabled?(speech.voice?'On':'Choose a voice'):'Off'),()=>{
  const enable=!speech.enabled;panel.close();speech.enable(enable)
  if(enable){muted=false;sound();if(speech.voice)speech.preview();else voiceMenu()}
 })
 row('Wish engine · '+(provider||'Choose'),()=>{serial++;stopWish();choose()})
 if(!laws.length&&!run.active()&&!duel.visible()&&!job&&!pending&&!won){
 row('Classic board · local',()=>{panel.close();duel.request('Play tic tac toe',false)})
 if(!wager)row('Classic crossing · local',()=>{panel.close();run.request('Build me a platformer',false)})
 }
 if(history.length)row('Last reply · '+mode)
 row('Restart chamber',reset)
}
$('#close').onclick=()=>panel.close();$('#replay').onclick=reset
panel.onclick=e=>{const r=panel.getBoundingClientRect();if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close()}
function sound(){ $('#sound').innerHTML='<i data-lucide="'+(muted?'volume-x':'volume-2')+'"></i>';lucide.createIcons() }
$('#sound').onclick=()=>{muted=!muted;if(muted){speech.stop()}sound();if(!muted)chime(330)}
$('#platform').onclick=()=>buildGame(input.value.trim())
function consent(offer){
 open('Vesper’s terms');row(offer);speak(offer)
 return new Promise(resolve=>{
 let accepted=false
 panel.addEventListener('close',()=>resolve(accepted),{once:true})
 row('Accept',()=>{accepted=true;panel.close()})
 row('Decline',()=>panel.close())
 })
}
async function loadSave(current,previous){
 const id=serial
 for(const entry of [current,previous])if(entry?.ui){
 const result=await execute({validate:true,s:{w:entry.state,m:entry.memory,u:entry.ui}})
 entry.ui=result.u
 }
 if(id!==serial||!panel.open)return
 reset();restore(current);saves=previous?[previous]:[]
 render(ui?.say||history.at(-1)?.reply||greeting)
 if(wager?.realtime&&playing())$('#controls button:last-child').click()
}
async function recordings(bench=false){
 open('Recorded wishes')
 row('Start a fresh chamber from a tested model response. This replaces unsaved progress.')
 try{
 const items=await fetch(bench?'/benchmarks':'/recordings').then(r=>r.json())
 if(!panel.open||$('h2').textContent!=='Recorded wishes')return
 for(const item of items)row((item.n?item.n+' · ':'')+item.program.title,()=>{panel.close();replay(item)})
 }catch{row('Could not read recordings.')}
}
async function replay({program,text,ms,s}){
 const id=++serial
 try{
 const result=await execute({program,s:s||{w:initial(),m:{}}})
 if(id!==serial)return
 reset();saves=[snapshot()]
 ;({w:state,m:memory,u:ui}=result)
 laws=[{...program,trace:[],start:result,provider:'Recorded · '+program.provider,seconds:Math.round(ms/1000)}]
 history=[{text,reply:program.reply}]
 render(program.reply)
 }catch{if(id===serial)render('Recording failed validation.')}
}
$('#continueGame').onclick=()=>buildGame('',true)
input.addEventListener('focus',release)
 input.addEventListener('keydown',e=>{if(e.key==='Escape')input.blur()})
 window.addEventListener('blur',release);document.addEventListener('visibilitychange',release)
$('#pact').onclick=chooseWager
$('#nextDeal').onclick=()=>propose(advance(wager))
sound();reset()
if(new URLSearchParams(location.search).has('platformer'))buildGame()
else if(new URLSearchParams(location.search).has('wager'))propose({...fresh(),recorded:true,theme:themes[0]})
const params=new URLSearchParams(location.search),bench=params.get('benchmark')
if(params.has('trial'))trialMenu(open,row,replayTrial,Number(params.get('trial')))
const recording=bench||params.get('replay')
if(recording&&/^([1-9]|1[0-9]|20)$/.test(recording))fetch(bench?'/benchmarks':'/recordings').then(r=>r.json()).then(items=>{
 if(serial===1)if(items[+recording-1])replay(items[+recording-1])
}).catch(()=>render('Recording unavailable.'))
const scene=room($('canvas'),interact,(name,x,y)=>{
 const el=$('output');el.hidden=!name||pending||won||panel.open;el.textContent=name;el.style.left=Math.min(innerWidth-95,x+14)+'px';el.style.top=y+16+'px'
})
function frame(t){
 const active=!testingDeal&&!freezeEdit&&!document.hidden&&!panel.open&&document.activeElement!==input
 const due=ticks(t,active&&wager?.realtime&&playing(),stepping)
 if(due)interact('tick',due)
 else if(active&&!wager?.realtime&&(playing()||ui?.live&&!ui.draw.length)&&t>=nextTick){
 nextTick=Math.max(t-16,nextTick+1000/30);interact('tick')
 }
 if((pending||run.testing())&&!run.active()){last=t;requestAnimationFrame(frame);return}
 if(run.active()){run.tick(Math.max(0,Math.min(.1,(t-last)/1000)));last=t;requestAnimationFrame(frame);return}
 if(!panel.open&&!document.hidden){
 duel.tick(Math.min(.12,(t-last)/1000))
 clock+=Math.min(.12,(t-last)/1000)
 if(!playing()||t-lastScene>=160){
 lastScene=t;scene(clock,state,speaking||clock<voice,won,pending,ui)
 }
 }
 last=t;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
