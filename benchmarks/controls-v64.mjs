// Offline audit. Compare identical runs with one key suppressed, including
// combinations where an earlier input arms a later move.
import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {step} from '../src/runtime/reality.js'

export function movementProbe({req,p,deal},key){
 const relics=req.wager.bag
 const base={m:req.memory,w:{...req.state,gold:req.state.gold-deal.cost},relics}
 for(const phase of [0,11]){
  let a=step(p.code,base,'install',{relics}),b=a
  for(let t=0;t<112;t++){
   const k={right:true,up:t%27===1,action:(t+phase)%31<10,down:(t+phase)%23===8,relics}
   a=step(p.code,a,'tick',k)
   b=step(p.code,b,'tick',{...k,[key]:false})
   if(Math.hypot(a.m.x-b.m.x,a.m.y-b.m.y)>.01)return {phase,frame:t+1}
   if(a.m.cleared||b.m.cleared)break
  }
 }
 return null
}
const dir=process.argv[2]
if(!dir)throw Error('Pass the benchmark output directory')
for(let n=1;n<=20;n++){
 const file=join(dir,n+'.json')
 if(!existsSync(file))continue
 const record=JSON.parse(readFileSync(file))
 try{
  console.log(JSON.stringify({n,space:movementProbe(record,'action'),down:movementProbe(record,'down')}))
 }catch{console.log(JSON.stringify({n,error:'Probe failed'}))}
}
