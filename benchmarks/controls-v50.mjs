import {step} from '../src/runtime/reality.js'
import {guard} from '../src/lab/proof-v44.js'
import fs from 'node:fs'
const dir=process.argv[2],rows=[]
for(let n=1;n<=20;n++){
 const {p,req}=JSON.parse(fs.readFileSync(dir+'/'+n+'.json'))
 const relics=req.wager.bag
 const base={w:{...req.state,gold:req.state.gold-p.deal.cost},m:req.memory,relics}
 const row={n,action:false,down:false,exceptions:[]}
 const simulate=(start,key,press,duration)=>{
 let s=start
 const path=[]
 for(let i=0;i<50;i++){
 const keys={relics,right:i<25,up:i===0,action:key==='down'&&i>=3&&i<17}
 if(key)keys[key]=i>=press&&i<press+duration
 s=step(p.code,s,'tick',keys)
 guard(s,base)
 path.push(s.m)
 }
 return path
 }
 for(const key of ['action','down']){
 for(const [press,duration] of [[1,24],[10,1],[20,12],[0,1]]){
 try{
 const start=step(p.code,base,'install',{relics})
 const test=simulate(start,key,press,duration)
 const control=simulate(start,key,press,0)
 if(test.some((m,i)=>Math.hypot(m.x-control[i].x,m.y-control[i].y)>=2))row[key]=true
 }catch(e){row.exceptions.push(e.message.slice(0,80))}
 }
 }
 rows.push(row)
 console.log(n,row.action,row.down,row.exceptions.length)
}
fs.writeFileSync(dir+'/controls-'+process.pid+'.json',JSON.stringify(rows),{flag:'wx'})
