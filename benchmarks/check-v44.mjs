import {step} from '../src/runtime/reality.js'
import {prove,guard} from '../src/lab/proof-v44.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]
const summary=[]
for(let n=1;n<=20;n++){
 if(!fs.existsSync(dir+'/'+n+'.json'))continue
 const r=JSON.parse(fs.readFileSync(dir+'/'+n+'.json'))
 const {p,req,tape}=r
 const relics=req.wager.bag
 const base={w:{...req.state,gold:req.state.gold-p.deal.cost},m:req.memory,relics}
 let t=performance.now()
 try{
 const test=[]
 let s=prove(p,base,test)
 const proof=Math.round(performance.now()-t)
 assert.deepEqual(test,tape)
 const reset=Object.keys(base.m).filter(k=>s.m[k]!==base.m[k])
 const key=tape.some(k=>k.down)?'down':tape.some(k=>k.action)?'action':'up'
 const tick=(p,s,k)=>step(p,s,'tick',{...k,relics})
 let reference=s,old=base,first=null,prior=null,picture=null,peak=0
 for(const [j,k] of tape.entries()){
 s=tick(p.code,s,k)
 guard(s,base)
 peak=Math.max(peak,s.u.draw.length)
 if(!first){
 let reduced={...k};delete reduced[key]
 reference=tick(p.code,reference,reduced)
 if(Math.hypot(s.m.x-reference.m.x,s.m.y-reference.m.y)>=2)first=j+1
 }
 if(req.wager.change&&!prior){
 old=tick(req.source,old,k)
 if(!picture&&JSON.stringify(s.u.draw)!==JSON.stringify(old.u.draw))picture=j+1
 if(Math.hypot(s.m.x-old.m.x,s.m.y-old.m.y)>=2)prior=j+1
 }
 }
 assert.equal(s.m.cleared,true)
 assert.equal(!!r.evidence,!!relics.length)
 const line={n,proof,first,key,prior,picture,reset,peak}
 console.log(n,r.total,p.provider,key,first,prior,picture,reset.join(','),peak)
 summary.push(line)
 }catch(e){console.log('error',n,e.message.slice(0,145))}
}
fs.writeFileSync(dir+'/audit-'+process.pid+'.json',JSON.stringify(summary),{flag:'wx'})
