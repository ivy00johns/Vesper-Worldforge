import {proxy,backup,grace,local,only,skipLocal} from '../settings.js'
import {fork} from 'node:child_process'
import {forge as standard} from './forge-v34.js'
import {generate} from './sprint-v54.js'
import {checkDeal} from '../../lab/wager-v31.js'
import {router,available} from '../writers/router.js'
const route=router()
function validate(p,req,signal){
 const w=req.wager
 const deal=checkDeal(p,w,req.state.gold,w.change)
 const base={m:req.memory,w:{...req.state,gold:req.state.gold-deal.cost},relics:w.bag}
 signal.throwIfAborted()
 return new Promise((resolve,reject)=>{
 const worker=fork(new URL('./verify-v52.mjs',import.meta.url),[],{execArgv:[],stdio:['ignore','ignore','ignore','ipc']})
 let done=false
 const abort=()=>end(Error('Cancelled'))
 function end(error){
 if(done)return
 done=true
 signal.removeEventListener('abort',abort)
 worker.kill()
 if(error)reject(error);else resolve(p)
 }
 signal.addEventListener('abort',abort,{once:true})
 worker.once('message',reply=>{if(!done&&reply.pilot)p.pilot=reply.pilot;end(reply.error?Error(reply.error):null)})
 worker.once('error',end)
 worker.once('exit',()=>end(Error('Validator exited')))
 worker.send({p,base})
 })
}
let occupied=false
export async function forge(req,signal){
 if(!req.wager?.realtime||req.provider!=='sprint'){
 if(only&&req.provider==='codex')throw Error('Cloud disabled')
 return standard(req,signal)
 }
 if(req.wager.change&&!req.source?.startsWith('// design ')){
 if(!backup)return {reason:'writer'}
 return standard({...req,provider:'codex'},signal)
 }
 const routes=[],started=Date.now(),cancel=new AbortController()
 const scope=AbortSignal.any([signal,cancel.signal])
 async function draft(id,s){
 const p=await generate(req,s,id)
 if(p.code.length>14000||p.pilot.length>1800)throw Error('Oversize')
 return validate(p,req,s)
 }
 async function onDevice(){
 const entry={id:local,at:0}
 routes.push(entry)
 if(skipLocal){entry.outcome=skipLocal;entry.ms=0;return}
 if(occupied){entry.outcome='busy';entry.ms=0;return}
 occupied=true
 try{
 const p=await draft('ollama',scope)
 entry.outcome='verified'
 return p
 }catch(e){
 entry.outcome=scope.aborted?'cancelled':e.message.slice(0,100)
 }finally{occupied=false;entry.ms=Date.now()-started}
 }
 const first=onDevice()
 let timer
 try{
 if(!proxy&&!backup){
 const p=await first
 return p?{...p,routes}:{reason:'local',routes}
 }
 const early=await Promise.race([first,new Promise(resolve=>timer=setTimeout(resolve,grace))])
 if(early)return {...early,routes}
 async function fallback(){
 if(proxy){
 const ids=await available(scope)
 const {winner,log}=await route(ids,draft,scope,20000)
 routes.push(...log)
 if(winner)return winner
 }
 if(!backup)throw Error('No proxy draft')
 const p=await generate({...req,provider:'compact'},scope)
 if(req.wager.bag.length){
 try{await validate(p,req,AbortSignal.any([scope,AbortSignal.timeout(3800)]))}
 catch{scope.throwIfAborted()}
 }
 return {...p,fallback:'Codex after local and proxy'}
 }
 const winner=await Promise.any([first.then(p=>{if(!p)throw Error('No local draft');return p}),fallback()])
 cancel.abort()
 await first
 return {...winner,routes:[...routes]}
 }catch(err){
 signal.throwIfAborted()
 if(err instanceof AggregateError)return {reason:'writers',routes}
 throw err
 }finally{clearTimeout(timer);cancel.abort()}
}
