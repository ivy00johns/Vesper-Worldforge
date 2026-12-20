import {spawn} from 'node:child_process'
import {mkdtemp,readFile,unlink,rmdir} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
export const sample="Oh, you're going to LOVE this. I have devised an absolutely brilliant escape plan. And the best part? You can't possibly screw it up. Well... probably."
export async function bright(bytes,signal){
 const dir=await mkdtemp(join(tmpdir(),'vesper-delivery-')),file=join(dir,'line.wav')
 try{
 await new Promise((resolve,reject)=>{
 const child=spawn('/opt/homebrew/bin/ffmpeg',['-v','error','-n','-i','pipe:0','-af','aresample=24000,asetrate=25920,aresample=24000,atempo=1.08,highpass=f=100,equalizer=f=240:t=q:w=1.2:g=-3,equalizer=f=1850:t=q:w=1.1:g=2,alimiter=limit=0.94',file],{stdio:['pipe','ignore','ignore'],timeout:5000,signal})
 child.on('error',reject);child.on('close',code=>code===0?resolve():reject(Error('Filter failed')))
 child.stdin.on('error',reject);child.stdin.end(bytes)
 })
 return await readFile(file)
 }finally{await unlink(file).catch(()=>{});await rmdir(dir).catch(()=>{})}
}
