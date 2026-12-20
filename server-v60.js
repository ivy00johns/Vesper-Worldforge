import {status,only} from './settings-v54.js'
import http from 'node:http'
import {readFile} from 'node:fs/promises'
const port=Number(process.env.VAULT_PORT||4219)

http.createServer(async(req,res)=>{
 const send=(code,data,type='application/json')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store'}); res.end(data)}
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))return send(403,'{}')
 try{
 if(req.url==='/threshold-v55.glb')return send(200,await readFile('threshold-v55.glb'),'model/gltf-binary')
 if(req.url==='/status')return send(200,JSON.stringify(await status()))
 if(['/trials','/courses','/wagers','/benchmarks','/recordings'].includes(req.url))return send(200,await readFile('artifacts'+req.url+'-v54.json'))
 if(req.url==='/greeting-v9.wav')return send(200,await readFile('greeting-v9.wav'),'audio/wav')
 if((req.url==='/invent'||req.url==='/wish'||req.url==='/voice')&&req.method==='POST'){
 if(req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return send(403,'{}')
 if(req.url==='/voice'&&only)return send(403,'{}')
 if(req.url==='/voice'){const {speak}=await import('./voice-v28.js');return await speak(res,req,send)}
 
 let data=''
 for await(const part of req){data+=part;if(data.length>80000)return send(413,'{}')}
 const payload=JSON.parse(data)
 const {text,state,laws,history,duel,current,platform}=payload

 const ctrl=new AbortController()
 const timeout=setTimeout(()=>ctrl.abort(),platform?58000:duel?10500:120000)
 res.on('close',()=>ctrl.abort())
 try{
 if(req.url==='/invent'){
 const {invent}=await import('./oracle-v60.js')
 return send(200,JSON.stringify(await invent(payload,ctrl.signal)))
 }
 if(platform){
 const {write}=await import('./writer-v13.js')
 return send(200,JSON.stringify(await write(payload,ctrl.signal)))
 }
 if(duel){
 const {design}=await import('./artisan-v8.js')
 return send(200,JSON.stringify(await design(text,current,ctrl.signal)))
 }
 const {forge}=await import('./forge-v54.js')
 return send(200,JSON.stringify(await forge(payload,ctrl.signal)))}
 catch(e){
  if(res.destroyed)return
  const reason=ctrl.signal.aborted?'timeout':/unavailable|ENOENT/.test(e.message)||e.cause?.code?'unavailable':'invalid'
  console.warn('Wish failed',reason)
  return send(200,JSON.stringify({fallback:true,reason}))
 }
 finally{clearTimeout(timeout)}
 }
 const path=req.url.split('?')[0]==='/'?(req.url==='/'||req.url.startsWith('/?vault')?'vault-v60.html':'index-v54.html'):req.url.slice(1).split('?')[0]
 if(!/^(vault-v60.html|index-v54.html|[a-z]+-v\d+\.(js|css)|node_modules\/(three|@fontsource|lucide)\/[\w./-]+)$/.test(path)||path.includes('..'))throw Error()
 const mime={js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2'}[path.split('.').pop()]
 if(!mime)throw Error()
 send(200,await readFile(path),mime)
 }catch{send(404,'{}')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
