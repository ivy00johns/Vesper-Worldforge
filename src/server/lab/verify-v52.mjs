import {verifyMechanics} from './mechanics.js'
import {verifyPilot} from '../../lab/pilot-v52.js'
import {guard} from '../../lab/proof-v44.js'
import {step} from '../../runtime/reality.js'
process.once("message",({p,base,plan,previous})=>{
try{
 const proof=plan?verifyMechanics(p,base,plan,previous):null
 const tape=[]
 const {start,pilot}=verifyPilot(p,base,tape)
 // Check the game also handles the movement and power keys outside its winning route.
 for(const hold of [false,true]){
 let s=start
 for(let i=0;i<28;i++){
 const k={right:true,up:i===1,action:hold||i<2||i===12,down:i===7,relics:base.relics}
 s=step(p.code,s,'tick',k)
 guard(s,base)
 if(s.m.cleared)break
 }
 }
 process.send({proof,pilot,frames:tape.length})
}catch(err){process.send({error:err.message.slice(0,240)})}
})
