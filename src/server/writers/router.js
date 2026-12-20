import { endpoint } from '../free-api.js'

let catalog, expires = 0
const capabilities = new Map()
export function optionsFor(id) {
 const params = capabilities.get(id)
 const supports = key => !Array.isArray(params) || params.includes(key)
 return {
  ...(supports('response_format') && !id.startsWith('auto:') ? {response_format:{type:'json_object'}} : {}),
  ...(Array.isArray(params) && supports('reasoning_effort') ? {reasoning_effort:'low'} : {})
 }
}
export function candidates(data) {
 const eligible = data.filter(m=>typeof m.id==='string' && m.id &&
  !['auto','fusion','ollama'].includes(m.id) && !m.id.startsWith('auto:') &&
  m.available!==false && (!m.execution_status || m.execution_status==='ready') &&
  (!m.context_window || m.context_window>=6144) &&
  (!m.type || ['chat','text','llm'].includes(m.type)))
 const rank = m => (m.execution_status==='ready'?0:2) + (m.supported_parameters?.includes('response_format')?0:1)
 eligible.sort((a,b)=>rank(a)-rank(b))
 capabilities.clear()
 for(const m of eligible)capabilities.set(m.id,m.supported_parameters)
 return [...new Set([...eligible.map(m=>m.id),'auto:fast','auto:reliable'])]
}
export async function available(signal){
 if(process.env.VESPER_MODEL)return [process.env.VESPER_MODEL]
 if(catalog&&Date.now()<expires)return catalog
 try{
 const r=await fetch(endpoint('models'),{redirect:'error',headers:{Authorization:'Bearer '+process.env.FREELLMAPI_KEY},signal:AbortSignal.any([signal,AbortSignal.timeout(650)])})
 if(r.ok){
 catalog=candidates((await r.json()).data)
 expires=Date.now()+15000
 }
 }catch{signal.throwIfAborted()}
 return catalog||['auto:fast','auto:reliable']
}
export function router(now=Date.now){
 const stats=new Map()
 let turn=0
 function info(id){
 if(!stats.has(id))stats.set(id,{until:0,ms:null,tried:0,miss:0,active:0})
 return stats.get(id)
 }
 function score(id){
 const s=info(id)
 return (s.ms??4200)+s.active*1800+s.miss*1500+Math.min(600,s.tried*100)
 }
 return async function route(ids,request,signal,limit=4000){
 const log=[],pending=new Map(),stop=new AbortController(),deadline=AbortSignal.timeout(limit)
 const scope=AbortSignal.any([signal,stop.signal,deadline])
 const queue=[...new Set(ids)].filter(id=>info(id).until<=now()).sort((a,b)=>score(a)-score(b))
 // Re-sample an unknown challenger occasionally, without displacing a fast winner.
 if(++turn%4===0 && queue.length>1){
  const i=queue.findIndex((id,i)=>i>0&&!info(id).tried)
  if(i>1)queue.splice(1,0,...queue.splice(i,1))
 }
 const start=now()
 async function run(id){
 const s=info(id),at=now()
 
 s.active++;s.tried++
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
 if(err.status===429)expires=0
 s.miss=Math.min(6,s.miss+1)
 const delay=err.status===429?Math.max(err.delay||0,30000*2**(s.miss-1)):err.status?45000:deadline.aborted?12000:5000
 s.until=now()+delay
 }
 return {id}
 }finally{s.active--;entry.ms=now()-at}
 }
 function launch(){
 const id=log.length<6 && queue.shift()
 if(id)pending.set(id,run(id))
 }
 let winner
 try{
 signal.throwIfAborted()
 launch()
 while(pending.size&&!scope.aborted){
 let timer
 const events=[...pending.values()]
 if(pending.size<2&&queue.length&&log.length<6)events.push(new Promise(resolve=>timer=setTimeout(()=>resolve(null),Math.max(0,500-(now()-start)))))
 const found=await Promise.race(events)
 clearTimeout(timer)
 if(!found){launch();continue}
 pending.delete(found.id)
 if(found.program){winner=found.program;break}
 // Fill a failed slot immediately, even if the other writer is still busy.
 if(queue.length&&!scope.aborted&&now()-start<limit-250)launch()
 }
 }finally{stop.abort();await Promise.allSettled(pending.values())}
 signal.throwIfAborted()
 return {winner,log}
 }
}
