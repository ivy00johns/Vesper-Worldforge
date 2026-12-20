import {step,trial} from '../runtime/reality.js'
export function prove(program,base){
 const start=trial(program,base)
 if(!program.wager)return start
 function guard(x){
 if(x.w.gold!==base.w.gold||x.w.locked!==true||x.w.afraid)throw Error('Leave gold, locked and afraid unchanged')
 if(x.u.live||x.u.draw.length)throw Error('Use a turn based game')
 }
 guard(start)
 if(start.m.cleared)throw Error('Round starts solved')
 let s=start
 for(const event of program.test){
 if(['tick','door'].includes(event.split(':')[0])||s.m.cleared)throw Error('Use actual moves and stop at the win')
 s=step(program.code,s,event)
 guard(s)
 }
 if(s.m.cleared!==true)throw Error('Test must reach m.cleared=true')
 return start
}
