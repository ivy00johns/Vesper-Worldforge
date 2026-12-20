import {prove,guard} from './proof-v44.js'
import {step} from '../runtime/reality.js'
const prior=self.onmessage
self.onmessage=event=>{
 const {program,s,code,e,k,realtime,count=1,relics=[]}=event.data
 try{
 if(program?.wager){
 const tape=[]
 const result=prove(program,s,tape)
 self.postMessage({result:{...result,frames:tape.length}})
 }else if(realtime){
 let result=s,say,tone,elapsed=0
 for(let i=0;i<Math.min(4,count);i++){
 result=step(code,result,e,{...k,relics})
 guard(result,s)
 elapsed++
 say=result.u.say||say
 tone=result.u.tone||tone
 if(result.m.cleared===true)break
 }
 self.postMessage({result:{...result,elapsed,u:{...result.u,say,tone}}})
 }else prior(event)
 }catch(err){self.postMessage({error:err.message.slice(0,900)})}
}
