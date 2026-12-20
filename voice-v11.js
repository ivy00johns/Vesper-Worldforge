import {spawn} from 'node:child_process'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
const cache=new Map()
let count=0
export async function speak(res,req,send){
 let raw=''
 for await(const part of req){raw+=part;if(raw.length>2048)return send(413,'{}')}
 const text=JSON.parse(raw).text.replace(/[\[\]{}<>\x00-\x1f]/g,' ').slice(0,300).trim()
 if(!text)return send(400,'{}')
 if(cache.has(text))return send(200,cache.get(text),'audio/wav')
 try{
  const wav=await readFile('voicebank-v11/'+createHash('sha256').update(text).digest('hex')+'.wav')
  if(wav.length>500)return send(200,wav,'audio/wav')
 }catch{}
 if(count>=2)return send(429,'{}')
 const dir=await mkdtemp(join(tmpdir(),'vesper-'))
 count++
 try{
  const path=join(dir,'line.wav')
  await new Promise((resolve,reject)=>{
   const child=spawn('/usr/bin/say',['-v','Daniel','-r','187','--file-format=WAVE','--data-format=LEI16@22050','-o',path],{stdio:['pipe','ignore','ignore'],timeout:17000})
   child.on('error',reject)
   child.on('close',n=>n===0?resolve():reject(Error('speech unavailable')))
   child.stdin.on('error',reject);child.stdin.end(text+'\n')
  })
  const wav=await readFile(path)
  if(cache.size>=16)cache.delete(cache.keys().next().value)
  cache.set(text,wav);send(200,wav,'audio/wav')
 }catch{return send(503,'{}')}
 finally{count--;await rm(dir,{recursive:true,force:true})}
}
