import {local} from './settings-v54.js'
export async function writeLocal(message,input,signal){
 const r=await fetch('http://127.0.0.1:11434/api/chat',{
 method:'POST',headers:{'Content-Type':'application/json'},signal,redirect:'error',
 body:JSON.stringify({model:local,think:'low',stream:false,format:'json',keep_alive:'10m',
 options:{temperature:0.2,num_ctx:4096,num_predict:1800},
 messages:[{role:'system',content:message},{role:'user',content:input}]})})
 if(!r.ok)throw Error('Ollama HTTP '+r.status)
 const x=await r.json()
 if(x.done_reason==='length'||!x.message?.content)throw Error('Incomplete local draft')
 return {raw:x.message.content,served:'Ollama · '+local,usage:{tokens:x.eval_count,prompt:x.prompt_eval_count,loadMs:Math.round(x.load_duration/1e6),generationMs:Math.round(x.total_duration/1e6)}}
}
