import {step as evaluate} from '../runtime/reality.js'
import {prove as discrete} from './proof-v29.js'
// A long scheduler stall can interrupt an otherwise valid evaluation.
// Retry once from the identical snapshot, with the original VM limits.
function step(...args){
 try{return evaluate(...args)}
 catch(error){
 if(error.message!=='Syntax, runtime or time limit error')throw error
 return evaluate(...args)
 }
}
const keys=['left','right','up','down','action']
export function guard(s,base){
 if(s.w.gold!==base.w.gold||!s.w.locked||s.w.afraid)throw Error('Do not change gold or door')
 if(!s.u.draw.length||s.u.live||s.u.buttons.length||s.u.objects.length)throw Error('Render canvas only, every frame including victory')
 if(!Number.isFinite(s.m.x)||!Number.isFinite(s.m.y))throw Error('Keep player coordinates m.x and m.y')
}
export function prove(program,base,tape=[]){
 if(!program.realtime)return discrete(program,base)
 const {code,pilot}=program
 if(typeof pilot!=='string'||!pilot.trim()||pilot.length>1800)throw Error('Supply a pilot JS function body')
 const relics=base.relics||[]
 const start=step(code,base,'install',{relics})
 const without=relics.slice(0,-1)
 let control=relics.length?step(code,base,'install',{relics:without}):null
 if(control&&(control.m.x!==start.m.x||control.m.y!==start.m.y))throw Error('Relics cannot move the spawn')
 let evidence=null
 guard(start,base)
 if(start.m.cleared)throw Error('Already won on install')
 if(base.m.x!==undefined&&(base.m.x!==start.m.x||base.m.y!==start.m.y))throw Error('Keep position on edit')
 let s=start
 for(let i=0;i<12;i++){
 s=step(code,s,'tick',{relics})
 guard(s,base)
 if(s.m.cleared)throw Error('Won without input')
 }
 s=start
 const driver='const choose=function(m,t){'+pilot+'\n};m.input=choose(m.game,m.frame)'
 let moved=false,vertical=false
 const trace=[]
 for(let t=0;t<600;t++){
 const raw=step(driver,{w:base.w,m:{game:s.m,frame:t}},'tick').m.input
 if(!raw||typeof raw!=='object')throw Error('Pilot must return a keys object')
 const input=Object.fromEntries(keys.filter(k=>raw[k]).map(k=>[k,true]))
 tape.push(input)
 s=step(code,s,'tick',{...input,relics})
 if(control&&!evidence){
 control=step(code,control,'tick',{...input,relics:without})
 guard(control,base)
 const distance=Math.hypot(s.m.x-control.m.x,s.m.y-control.m.y)
 if(distance>=3)evidence={frame:t+1,with:[s.m.x,s.m.y],without:[control.m.x,control.m.y]}
 }
 guard(s,base)
 if(t%30===0)trace.push([t,Math.round(s.m.x),Math.round(s.m.y)])
 moved||=Math.abs(s.m.x-start.m.x)>5
 vertical||=Math.abs(s.m.y-start.m.y)>5
 if(s.m.cleared===true){
 if(base.m.x===undefined&&(!moved||!vertical))throw Error('Require traversal and jumping')
 if(control&&!evidence)throw Error('Removing the last relic made no difference. Gate a useful ability with k.relics.includes(exactName) and exercise it in pilot.')
 return {...start,evidence}
 }
 }
 throw Error('Pilot failed to win. [frame,x,y] '+JSON.stringify(trace)+' Final '+JSON.stringify(s.m).slice(0,330))
}
