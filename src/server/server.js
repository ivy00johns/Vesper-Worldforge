import {status,only} from './settings.js'
import http from 'node:http'
import {readFile} from 'node:fs/promises'
let port=Number(process.env.VAULT_PORT||4219)

const server=http.createServer(async(req,res)=>{
 const send=(code,data,type='application/json')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store'}); res.end(data)}
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host))return send(403,'{}')
 try{
 if(req.url==='/threshold-v55.glb')return send(200,await readFile('assets/models/threshold.glb'),'model/gltf-binary')
 if(req.url==='/status')return send(200,JSON.stringify(await status()))
 if(['/trials','/courses','/wagers','/benchmarks','/recordings'].includes(req.url))return send(200,await readFile('assets/recordings'+req.url+'-v54.json'))
 if(req.url==='/greeting-v9.wav')return send(200,await readFile('assets/audio/greeting-v9.wav'),'audio/wav')
 if((req.url==='/invent'||req.url==='/wish'||req.url==='/voice')&&req.method==='POST'){
 if(req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return send(403,'{}')
 if(req.url==='/voice'&&only)return send(403,'{}')
 if(req.url==='/voice'){const {speak}=await import('./lab/voice-v28.js');return await speak(res,req,send)}
 
 let data=''
 for await(const part of req){data+=part;if(data.length>80000)return send(413,'{}')}
 const payload=JSON.parse(data)
 const {text,state,laws,history,duel,current,platform}=payload

 const ctrl=new AbortController()
 const timeout=setTimeout(()=>ctrl.abort(),platform?58000:duel?10500:120000)
 res.on('close',()=>ctrl.abort())
 try{
 if(req.url==='/invent'){
 const {invent}=await import('./writers/oracle.js')
 return send(200,JSON.stringify(await invent(payload,ctrl.signal)))
 }
 if(platform){
 const {write}=await import('./lab/writer-v13.js')
 return send(200,JSON.stringify(await write(payload,ctrl.signal)))
 }
 if(duel){
 const {design}=await import('./lab/artisan-v8.js')
 return send(200,JSON.stringify(await design(text,current,ctrl.signal)))
 }
 const {forge}=await import('./lab/forge-v54.js')
 return send(200,JSON.stringify(await forge(payload,ctrl.signal)))}
 catch(e){
  if(res.destroyed)return
  const reason=ctrl.signal.aborted?'timeout':/unavailable|ENOENT/.test(e.message)||e.cause?.code?'unavailable':'invalid'
  console.warn('Wish failed',reason)
  return send(200,JSON.stringify({fallback:true,reason:e.reason||reason}))
 }
 finally{clearTimeout(timeout)}
 }
 const route=req.url.split('?')[0]
 const path=route==='/' ? (req.url==='/'||req.url.startsWith('/?vault')?'src/client/vault.html':'src/lab/index.html') : route.slice(1)
 // Serve browser modules only. Server, CLI and test files stay private.
 const page=['src/client/vault.html','src/lab/index.html'].includes(path)
 const client=/^src\/(?:client|games|runtime|lab)\/(?:[\w-]+\/)*[\w-]+\.(?:js|css)$/.test(path)
 const library=/^node_modules\/(?:three|@fontsource|lucide)\/[\w./-]+$/.test(path)
 if(path.includes('..')||!(page||client||library))throw Error()
 const mime={js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2'}[path.split('.').pop()]
 if(!mime)throw Error()
 send(200,await readFile(path),mime)
 }catch{send(404,'{}')}
})
server.on('error', error => {
 if(error.code==='EADDRINUSE' && process.env.VESPER_ROUTER_SESSION==='1' && !process.env.VAULT_PORT && port<4229){
  console.log('Port '+port+' is busy. Trying '+(++port)+'.')
  server.listen(port,'127.0.0.1')
  return
 }
 console.error('Cannot start Vesper on port '+port+' ('+error.code+'). Stop the other server or set VAULT_PORT.')
 process.exitCode=1
})
server.on('listening',()=>console.log('Open Vesper at http://127.0.0.1:'+port+'/'))
server.listen(port,'127.0.0.1')
