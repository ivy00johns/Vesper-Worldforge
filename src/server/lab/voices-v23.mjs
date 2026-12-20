import { endpoint } from '../free-api.js'
import {writeFileSync} from 'node:fs'
export const preview='Oh, good. You found the door. Now, in your own time, try opening it.'
export const voices=['Charon','Algieba','Orus']
export async function synth(text,voice,model='gemini-3.8-flash-tts',signal=AbortSignal.timeout(30000)){
 const input=text
 const r=await fetch(endpoint('audio/speech'),{redirect:'error',method:'POST',headers:{Authorization:'Bearer '+process.env.FREELLMAPI_KEY,'Content-Type':'application/json'},body:JSON.stringify({model,input,voice,response_format:'wav'}),signal})
 if(!r.ok)throw Error(r.status+' '+(await r.text()).slice(0,140))
 const bytes=Buffer.from(await r.arrayBuffer())
 if(bytes.toString('ascii',0,4)!=='RIFF'||bytes.length<1000)throw Error('Invalid audio')
 return bytes
}
if(process.argv[1]?.endsWith('voices-v23.mjs'))for(const voice of voices){
 let t=Date.now()
 try{let wav=await synth(preview,voice,process.argv[2]);writeFileSync('assets/audio/'+voice+'-'+process.pid+'-v23.wav',wav,{flag:'wx'});console.log(process.pid,voice,Date.now()-t,wav.length)}
 catch(e){console.log(voice,e.message);break}
}
