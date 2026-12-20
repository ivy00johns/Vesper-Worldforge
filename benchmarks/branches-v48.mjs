import {step} from '../src/runtime/reality.js'
import fs from 'node:fs'
const dir=process.argv[2],rows=[]
for(let n=2;n<=20;n+=2){
 if(!fs.existsSync(dir+'/'+n+'.json'))continue
 const {req,p}=JSON.parse(fs.readFileSync(dir+'/'+n+'.json'))
 const relics=req.wager.bag
 const row={n}
 for(const [jump,action,len,down,move] of [[0,5,16,12,70],[0,12,1,6,70],[0,5,1,18,8],[0,10,1,-1,10],[-1,-1,0,0,70],[0,-1,0,13,8],[0,3,32,17,70],[0,0,2,8,70],[0,9,3,4,40]]){
 const sample={jump,action,len,down,move}
 const init=code=>step(code,{w:req.state,m:req.memory},'install',{relics})
 try{
 let s=init(p.code),old=init(req.source)
 for(let i=0;i<70;i++){
 const keys={relics,right:i<move,left:move===10&&i>10&&i<25,up:i===jump,down:i===down,action:i>=action&&i<action+len}
 s=step(p.code,s,'tick',keys);old=step(req.source,old,'tick',keys)
 if(!row.picture&&JSON.stringify(s.u.draw)!==JSON.stringify(old.u.draw))row.picture={sample,i}
 if(Math.hypot(s.m.x-old.m.x,s.m.y-old.m.y)>=2){row.movement={sample,i};break}
 }
 if(row.movement&&row.picture)break
 }catch(e){row.error=e.message.slice(0,80);break}
 }
 rows.push(row)
 console.log(n,!!row.movement,!!row.picture,row.error||'')
}
fs.writeFileSync(dir+'/branches-'+process.pid+'.json',JSON.stringify(rows),{flag:'wx'})
