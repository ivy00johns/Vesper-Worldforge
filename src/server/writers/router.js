import { endpoint } from '../free-api.js'
// Shortlist from live full-course probes. The catalog and cooldowns are local to this server.
export const models=['gpt-oss-120b','gemini-2.5-flash-lite','gemini-3.1-flash-lite','gemini-3.5-flash-lite','gemini-2.5-flash','gpt-oss-20b']
let catalog,expires=0
export async function available(signal){
 if(catalog&&Date.now()<expires)return catalog
 try{
 const r=await fetch(endpoint('models'),{redirect:'error',headers:{Authorization:'Bearer '+process.env.FREELLMAPI_KEY},signal:AbortSignal.any([signal,AbortSignal.timeout(450)])})
 if(r.ok){
 const {data}=await r.json()
 catalog=[...new Set([...models,process.env.VESPER_MODEL].filter(Boolean))].filter(id=>data.some(m=>m.id===id&&m.available!==false))
 if(process.env.VESPER_MODEL&&!catalog.includes(process.env.VESPER_MODEL))catalog.push(process.env.VESPER_MODEL)
 if(!catalog.length)catalog.push('auto:fast')
 expires=Date.now()+60000
 }
 }catch{}
 return catalog||models
}
export function router(now=Date.now){
 const stats=new Map()
 let conserveUntil=0
 function info(id){
 if(!stats.has(id))stats.set(id,{until:0,ms:null,miss:0,active:0})
 return stats.get(id)
 }
 function score(id){
 const s=info(id)
 return (s.ms??[1300,2250,2700,2950,3100,3250][models.indexOf(id)]??3500)+s.active*1800+s.miss*500
 }
 return async function route(ids,request,signal,limit=4000){
 const log=[],pending=new Map(),stop=new AbortController(),deadline=AbortSignal.timeout(limit)
 const scope=AbortSignal.any([signal,stop.signal,deadline])
 const queue=ids.filter(id=>info(id).until<=now()).sort((a,b)=>score(a)-score(b))
 const start=now()
 async function run(id){
 const s=info(id),at=now()
 
 s.active++
 const entry={id,at:at-start}
 log.push(entry)
 try{
 const program=await request(id,scope)
 scope.throwIfAborted()
 s.miss=0;s.ms=Math.round((s.ms??(now()-at))*.6+(now()-at)*.4)
 entry.outcome='verified'
 return {id,program}
 }catch(err){
 entry.outcome=scope.aborted?(deadline.aborted?'deadline':'cancelled'):err.status||String(err?.message||err).slice(0,90)
 if(!scope.aborted||deadline.aborted){
 if(err.status===429)conserveUntil=now()+30000
 s.miss=Math.min(6,s.miss+1)
 const delay=err.status===429?Math.max(err.delay||0,30000*2**(s.miss-1)):err.status?60000:deadline.aborted?20000:4000
 s.until=now()+delay
 }
 return {id}
 }finally{s.active--;entry.ms=now()-at}
 }
 function launch(){
 const id=queue.shift()
 if(id)pending.set(id,run(id))
 }
 let winner
 try{
 signal.throwIfAborted()
 launch()
 while(pending.size&&!scope.aborted){
 let timer
 const events=[...pending.values()]
 if(pending.size<2&&queue.length&&now()>=conserveUntil&&now()-start<1600)events.push(new Promise(resolve=>timer=setTimeout(()=>resolve(null),1350)))
 const found=await Promise.race(events)
 clearTimeout(timer)
 if(!found){launch();continue}
 pending.delete(found.id)
 if(found.program){winner=found.program;break}
 // Try every eligible writer after immediate rejections. Avoid spending
 // another quota slot when a second writer is already working.
 if(queue.length&&!pending.size&&!scope.aborted&&now()-start<limit-700)launch()
 }
 }finally{stop.abort();await Promise.allSettled(pending.values())}
 signal.throwIfAborted()
 return {winner,log}
 }
}
