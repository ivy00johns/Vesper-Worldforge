import {takes,leads} from './readings-v28.js'
const sample="Oh, you're going to LOVE this. I have devised an absolutely brilliant escape plan. And the best part? You can't possibly screw it up. Well... probably."
const voices=[...leads,'Fenrir','Puck','Charon','Daniel']
export function narration(onAir){
 const btn=document.querySelector('#hear'),notice=document.querySelector('#soundstatus')
 const get=(k,v)=>{try{return localStorage.getItem('vesper-'+k)??v}catch{return v}}
 const set=(k,v)=>{try{localStorage.setItem('vesper-'+k,v)}catch{}}
 let voice=get('voice23',''),enabled=get('speech','on')==='on',speed=Number(get('pace23','1.06'))
 if(!voices.includes(voice))voice=''
 if(![.96,1,1.06,1.12].includes(speed))speed=1.06
 let audio,serial=0,controller,timer,playing='',src
 const clips=new Map()
 function status(text){
 clearTimeout(timer);notice.textContent=text;notice.hidden=!text
 if(text)timer=setTimeout(()=>notice.hidden=true,5500)
 }
 function unlock(){
 audio??=new Audio()
 audio.preservesPitch=true
 }
 for(const e of ['pointerdown','keydown'])window.addEventListener(e,unlock,{capture:true})
 function stop(){
 serial++;controller?.abort();playing=''
 if(audio){audio.pause();audio.onended=null;audio.onerror=null;audio.removeAttribute('src');audio.load()}
 if(src){URL.revokeObjectURL(src);src=null}
 onAir(false);btn.classList.remove('talking');status('')
 }
 function enable(v){stop();enabled=v;set('speech',v?'on':'off')}
 async function play(text,who,preview=false){
 if(!audio||!who||!text||playing===who+text)return
 stop();playing=who+text
 const id=serial,key=playing;controller=new AbortController()
 const signal=controller.signal
 try{
 if(!clips.has(key)){
 const r=await fetch('/voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,voice:who}),signal})
 if(!r.ok)throw Error()
 const blob=await r.blob()
 if(clips.size>=24)clips.delete(clips.keys().next().value)
 clips.set(key,blob)
 }
 if(serial!==id)return
 src=URL.createObjectURL(clips.get(key));audio.src=src
 audio.playbackRate=speed;audio.preservesPitch=true
 audio.onended=()=>{if(id===serial)stop()}
 await audio.play()
 if(id!==serial)return
 onAir(true);btn.classList.add('talking')
 }catch{
 if(id!==serial)return
 stop();status('Voice unavailable. Dialogue remains on screen.')
 }
 }
 function menu(open,row,onSelect){
 open('Vesper’s voice')
 row('Compare the three leads on two scenes. Previews play locally. Choosing a Gemini voice sends future dialogue through FreeLLMAPI to Google. Daniel uses this Mac.')
 const rate=row('Pace · '+speed.toFixed(2)+'×',()=>{
 const rates=[.96,1,1.06,1.12];speed=rates[(rates.indexOf(speed)+1)%rates.length]
 set('pace23',speed);rate.textContent='Pace · '+speed.toFixed(2)+'×'
 if(audio)audio.playbackRate=speed
 })
 for(const name of voices){
 const wrap=row('');wrap.style.cssText='display:flex;gap:8px;align-items:center'
 wrap.style.flexWrap='wrap'
 if(leads.includes(name)){
 const label=row(name);label.className='gold';label.style.cssText='width:100%;margin:4px 0;padding-top:6px'
 wrap.append(label)
 }
 const options=leads.includes(name)?[['▶ Door',takes.door],['▶ Quiet',takes.quiet]]:[['▶ '+name,sample]]
 for(const [title,line] of options){
 const listen=row(title,()=>{unlock();play(line,name,true)})
 listen.setAttribute('aria-label',name+' '+title.slice(2));listen.style.cssText='flex:1;padding:9px 5px;font-size:16px;margin:0'
 wrap.append(listen)
 }
 const use=row(voice===name?'Selected':'Use '+name,()=>{
 voice=name;set('voice23',name);enable(true);onSelect();unlock();play(leads.includes(name)?takes.door:sample,name,true)
 })
 use.style.cssText='flex:1.35;padding:9px 4px;font-size:16px;margin:0';wrap.append(use)
 }
 }
 return {get enabled(){return enabled},get voice(){return voice},enable,stop,menu,
 speak(text){if(enabled&&voice)play(text,voice)},preview(){unlock();enable(true);if(voice)play(leads.includes(voice)?takes.door:sample,voice,true)}}
}
