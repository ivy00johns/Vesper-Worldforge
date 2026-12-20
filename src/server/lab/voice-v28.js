import {takes,leads} from '../../lab/readings-v28.js'
import {sample} from './delivery-v27.js'
import {lines} from '../../lab/ego-v26.js'
import {readFile} from 'node:fs/promises'
import {synth,preview,voices} from './voices-v23.mjs'
import {speak as local} from './voice-v11.js'
import {Readable} from 'node:stream'
const cache=new Map()
let active=0
export async function speak(res,req,send){
 let raw=''
 for await(const part of req){raw+=part;if(raw.length>2400)return send(413,'{}')}
 const {voice,text}=JSON.parse(raw)
 if(typeof text!=='string'||!text.trim()||text.length>350)return send(400,'{}')
 if(voice==='Daniel')return local(res,Readable.from([JSON.stringify({text})]),send)
 if(![...voices,"Iapetus","Fenrir","Puck"].includes(voice))return send(400,'{}')
 if(leads.includes(voice)&&(text===takes.door||text===takes.quiet)){
 const suffix=text===takes.door?'-door':''
 return send(200,await readFile('assets/audio/'+voice+suffix+'-v28.wav'),'audio/wav')
 }
 if(text===sample)return send(200,await readFile('assets/audio/'+(voice==='Iapetus'?'bright':voice)+'-v27.wav'),'audio/wav')
 if(text===lines.win&&voice==='Iapetus')return send(200,await readFile('assets/audio/retort-v27.wav'),'audio/wav')
 const line=Object.keys(lines).find(k=>lines[k]===text)
 if(voice==='Algieba'&&line)return send(200,await readFile('assets/audio/'+line+'-v26.wav'),'audio/wav')
 const id=voice+'|'+text
 if(text===preview&&voices.includes(voice))return send(200,await readFile('assets/audio/'+voice+'-21173-v23.wav'),'audio/wav')
 if(cache.has(id))return send(200,cache.get(id),'audio/wav')
 if(active>=3)return send(429,'{}')
 const ctrl=new AbortController()
 res.on('close',()=>ctrl.abort())
 active++
 try{
 let wav=await synth(text,voice,undefined,AbortSignal.any([ctrl.signal,AbortSignal.timeout(18000)]))

 if(wav.length>4500000)throw Error()
 if(cache.size>=32)cache.delete(cache.keys().next().value)
 cache.set(id,wav)
 send(200,wav,'audio/wav')
 }catch{if(!res.destroyed)send(503,'{}')}
 finally{active--}
}
