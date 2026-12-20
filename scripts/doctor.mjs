import { endpoint } from '../src/server/free-api.js'
import {status,proxy,backup} from '../src/server/settings.js'
import {spawnSync} from 'node:child_process'
import {existsSync} from 'node:fs'
const ok=['three','@fontsource/cinzel','@fontsource/crimson-pro','lucide'].every(id=>existsSync('node_modules/'+id+'/package.json'))
console.log(ok?'Game files installed.':'Install game files with npm ci --omit=dev')
const s=await status()
if(s.skipLocal)console.log('Local 20B skipped ('+s.ramGiB+' GiB, '+s.skipLocal+'). Use recordings or a backup.')
else console.log(s.local?'Ollama lists '+s.model+'.':s.ollama?'Open Terminal and run ollama pull '+s.model:'For live local games, install and open Ollama.')
console.log(!proxy?'FreeLLMAPI fallback off.':s.connected?'FreeLLMAPI catalog reachable.':'Check FreeLLMAPI on port '+(process.env.FREELLMAPI_PORT||3001)+' and your application key.')
console.log(!backup?'Automatic Codex fallback off.':spawnSync('codex',['login','status'],{timeout:4000}).status===0?'Codex signed in.':'Check your Codex installation and run codex login.')
if(proxy&&process.argv.includes('--probe')){
 const r=await fetch(endpoint('chat/completions'),{method:'POST',redirect:'error',signal:AbortSignal.timeout(25000),headers:{Authorization:'Bearer '+process.env.FREELLMAPI_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.VESPER_MODEL||'auto:fast',messages:[{role:'user',content:'Reply with just OK.'}],max_tokens:100})}).catch(()=>null)
 if(!r?.ok||!(await r.json()).choices?.[0]?.message?.content){console.error('No proxy completion. Check provider keys, model and quotas.',r?.status||'');process.exitCode=1}
 else console.log('FreeLLMAPI returned a live answer.')
}
if(!ok)process.exitCode=1
