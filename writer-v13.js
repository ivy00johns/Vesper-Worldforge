export async function write({text,level,previous},signal){
 const opts={model:'qwen3:0.6b',think:false,stream:false,options:{num_ctx:2048,num_gpu:0,num_thread:3,num_predict:level?80:130,temperature:level?.95:.2},
 messages:[{role:'system',content:level?'Write course(y1,y2,y3,y4,width) in JS, then add a magic action in JS. Choose values for the requested theme. Y down.':'Finish the JS snippet inside update(p,k,m,dt). Output only statements, no comments. p.x,p.y center (down positive); p.vx,p.vy px/s, p.speed=235, p.gravity=1050, p.jump=-410, p.grounded, p.score, p.color hex. k.jump,k.action pressed once; k.left,k.right,k.held,k.down held. m persistent memory. tile(left,top,width), orb(x,y). dt seconds.'},
 ...level?[]:[
 {role:'user',content:'platform under me on action'},{role:'assistant',content:'if(k.action)tile(p.x-42,p.y+14,84);'},
 {role:'user',content:'let me jump twice'},{role:'assistant',content:'if(p.grounded)m.used=false;if(k.jump&&!p.grounded&&!m.used){p.vy=-410;m.used=true;}'},
 {role:'user',content:'spawn gems every 3 seconds'},{role:'assistant',content:'m.t=(m.t||0)+dt;if(m.t>3){orb(p.x,p.y-58);m.t=0;}'}],
 {role:'user',content:(previous&&!level?'Existing: '+previous.slice(-220)+'\nAdd: ':'')+text.slice(0,220)}]}
 if(level)opts.format={type:'string',pattern:'^course\\((28|29|30)0,(24|25|26)0,(21|24|27|29)0,(23|24|26|28)0,1[012][05]\\);if\\(k[.]action\\)p[.](vy=-[34][012345]0|x\\+=[56789]0);$'}
 else opts.format={type:'string',pattern:'^(if\\(|m\\.|p\\.|const |let |for\\(|orb\\(|tile\\()[a-zA-Z0-9_.(){}+*/=,; !&|<>?:#%-]{4,320}[;}]$'}
 const r=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify(opts)})
 if(!r.ok)throw Error('Model unavailable')
 const src=JSON.parse((await r.json()).message.content)
 if(level){
  const cut=src.indexOf(';')+1
  return {level:src.slice(0,cut),ability:src.slice(cut)}
 }
 return {src}
}
