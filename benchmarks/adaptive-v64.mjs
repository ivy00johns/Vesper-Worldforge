import {runs} from '../src/lab/wishes-v34.js'
import {initial} from '../src/runtime/laws.js'
import {fresh,briefing,checkDeal,sign,settle,advance} from '../src/lab/wager-v31.js'
import {prove,guard} from '../src/lab/proof-v44.js'
import {step} from '../src/runtime/reality.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir='artifacts/timing-v64-'+process.pid
fs.mkdirSync(dir,{recursive:true})
console.log(dir)
const put=(name,obj)=>fs.writeFileSync(dir+'/'+name+'.json',JSON.stringify(obj),{flag:'wx'})
const origin='http://127.0.0.1:'+(process.env.VAULT_PORT||4219)
const fixtures=process.env.VESPER_INPUTS
const results=[]
async function chain(prompts,i){
 let run={...fresh(),realtime:true},state=initial(),s,prev,history=[],fallback,reset=false,lineage=true
 for(let j=0;j<4;j++){
 const n=i*4+j+1,edit=!!(j%2),text=prompts[j]
 if(!edit){run.theme=text;state={...initial(),gold:state.gold};s={w:state,m:{}}}
 if(reset){
 const saved=JSON.parse(fs.readFileSync(fixtures+'/'+n+'.json')).req
 assert.equal(saved.text,text)
 run={...fresh(),...saved.wager}
 s={w:saved.state,m:saved.memory}
 prev={code:saved.source,pilot:saved.wager.previousPilot}
 history=saved.history||[]
 lineage=false
 }
 const req={text,provider:'sprint',state:s.w,memory:s.m,source:edit?prev.code:'',history:history.slice(-4),wager:{...briefing(run,run.theme,edit),previousPilot:edit?prev.pilot:undefined}}
 let success=false
 const t0=performance.now(),attempts=[]
 for(let a=0;a<1;a++){
 let p,ms
 const t=performance.now()
 try{
 const res=await fetch(origin+'/wish',{method:'POST',headers:{'content-type':'application/json',origin},body:JSON.stringify(req),signal:AbortSignal.timeout(123000)})
 p=await res.json();ms=Math.round(performance.now()-t)
 attempts.push({ms,routes:p.routes})
 if(!p.code)throw Error(p.reason||'No program')
 p.realtime=p.wager=true
 const d=checkDeal(p,run,s.w.gold,edit)
 const signed=sign(run,d,p.title,s.w.gold)
 const base={...s,relics:run.bag,w:{...s.w,gold:signed.bank}}
 const tape=[]
 const start=prove(p,base,tape)
 
 let cursor=start,checkpoint
 for(const [t,k] of tape.entries()){
 cursor=step(p.code,cursor,'tick',{...k,relics:run.bag})
 guard(cursor,base)
 if(!checkpoint&&t>=8&&Math.abs(cursor.m.x-start.m.x)>6&&!cursor.m.cleared)checkpoint=cursor
 }
 assert.equal(cursor.m.cleared,true)
 const paid=settle(signed,cursor)
 assert.throws(()=>settle(paid.run,cursor))
 assert.equal(paid.state.gold,s.w.gold-d.cost+d.prize)
 if(!edit&&!checkpoint)throw Error('Provide playable space for revision before finish')
 const total=Math.round(performance.now()-t0)
 results.push({n,total,lineage,reset,provider:p.provider,frames:tape.length,evidence:start.evidence,attempts})
 reset=false
 const result={n,a,text,ms,total,attempts,req,p,title:p.title,frames:tape.length,evidence:start.evidence,pre:s.m,installed:start.m,checkpoint:checkpoint?.m,deal:d,gold:paid.state.gold,bag:paid.run.bag,tape}
 put(n,result)
 console.log('PASS',n,a,p.title,p.provider,p.fallback||'-',ms,total,start.evidence?.frame)
 history.push({text,reply:p.reply})
 if(!edit){fallback=paid;run=signed;s=checkpoint;prev=p}
 else{run=advance(paid.run);state=paid.state}
 success=true;break
 }catch(e){
 const error=e.message.slice(0,900)
 console.log('FAIL',n,ms,p?.routes?.map(x=>x.id+' '+String(x.outcome).slice(0,20)),error.slice(0,60))
 put(n+'-error-'+a,{req,p,error,ms})
 attempts.push({provider:p?.provider,ms,error})
 req.failure={error,code:p?.code,pilot:p?.pilot,deal:p?.deal,test:p?.test}
 }
 }
 if(!success){
 results.push({n,total:Math.round(performance.now()-t0),lineage,reset,attempts})
 if(fixtures)reset=true
 else if(edit){run=advance(fallback.run);state=fallback.state;lineage=false}
 else throw Error('Chain requires repair at '+n)
 }
 }
}
for(let i=0;i<runs.length;i+=2){
 await Promise.all(runs.slice(i,i+2).map((prompts,j)=>chain(prompts,i+j)))
}
put('results',results.sort((a,b)=>a.n-b.n))
console.log('Verified',results.filter(x=>x.provider).length,'under 5s',results.filter(x=>x.provider&&x.total<5000).length)
