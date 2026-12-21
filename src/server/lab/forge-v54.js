import {proxy,backup,grace,local,only,skipLocal} from '../settings.js'
import {createHash} from 'node:crypto'
import {fork} from 'node:child_process'
import {forge as standard} from './forge-v34.js'
import {generate} from './sprint-v54.js'
import {checkDeal} from '../../lab/wager-v31.js'
import {router,available} from '../writers/router.js'
import {contract} from './contract.js'
const route=router(),designTests=router()
// A retry of the same failed wish must pass the same tests. No game state or
// model answer is restored. Only the last test specification is reused.
let retryPlan
function validate(p,req,signal,plan){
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
 worker.once('message',reply=>{if(!done&&reply.pilot){
 p.pilot=reply.pilot
 if(plan)p.mechanics={...plan,proof:reply.proof}
 }
 end(reply.error?Error(reply.error):null)})
 worker.once('error',end)
 worker.once('exit',()=>end(Error('Validator exited')))
 worker.send({p,base,plan,previous:w.change?req.source:undefined})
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
 let assessment,repair
 async function draft(id,s){
 const remote=id!=='ollama'
 const input=remote&&repair?{...req,failure:repair}:req
 const p=await generate(input,s,id)
 const plan=remote?await assessment:null
 s.throwIfAborted()
 if(remote&&!plan)throw Error('No independent tests')
 try{
  if(p.code.length>14000||p.pilot.length>1800)throw Error('Oversize')
  const result=await validate(p,req,s,plan)
  result.repairAttempt=!!input.failure
  return result
 }catch(e){
  if(remote&&!s.aborted)repair={error:e.message.slice(0,170)+' Required physical comparisons: '+JSON.stringify(plan.tests),code:p.code}
  throw e
 }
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
 const key=createHash('sha256').update(JSON.stringify([req.text,req.wager,req.source,req.memory])).digest('hex')
 let testLog=[]
 const stop=new AbortController(),attempt=AbortSignal.any([scope,stop.signal])
 assessment=retryPlan?.key===key&&retryPlan.expires>Date.now()?Promise.resolve(retryPlan.plan):
  designTests(ids,(id,s)=>contract(req,id,s),scope,12000).then(({winner,log})=>{testLog=log;return winner},()=>null)
 assessment.then(plan=>{if(!plan)stop.abort()})
 const {winner,log}=await route(ids,draft,attempt,24000).catch(e=>{
  if(!stop.signal.aborted)throw e
  return {log:testLog.length?testLog.map(entry=>({...entry,stage:'tests'})):[{id:'tests',outcome:'No independent tests'}]}
 })
 routes.push(...log)
 if(winner){retryPlan=undefined;return winner}
 const plan=await assessment
 if(plan)retryPlan={key,plan,expires:Date.now()+120000}
 }
 if(!backup)throw Error('No proxy draft')
 const p=await generate({...req,provider:'compact'},scope)
 const plan=await assessment
 if(assessment&&!plan)throw Error('No independent tests')
 await validate(p,req,scope,plan)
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
