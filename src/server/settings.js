import { endpoint } from './free-api.js'
import {totalmem} from 'node:os'
import {readFileSync} from 'node:fs'
import {parseEnv} from 'node:util'
import {join} from 'node:path'
import {homedir} from 'node:os'
export const configPath=join(homedir(),'.vesper','settings-v54.env')
const env=process.env
function read(path){
 try{return parseEnv(readFileSync(path,'utf8'))}
 catch(e){if(e.code!=='ENOENT')throw e;return {}}
}
const config=read(configPath)
for(const key of ['FREELLMAPI_KEY','VESPER_CODEX','VESPER_LOCAL_MS','VESPER_LOCAL_ONLY','VESPER_MODEL','VESPER_LOCAL_MODE'])
 if(config[key]&&env[key]===undefined)env[key]=config[key]
if(env.FREELLMAPI_KEY_FILE&&!env.FREELLMAPI_KEY){
 const key=read(env.FREELLMAPI_KEY_FILE).FREELLMAPI_KEY
 if(key)env.FREELLMAPI_KEY=key
}
export const ramGiB=Math.round(totalmem()/2**30)
export const skipLocal=env.VESPER_LOCAL_MODE==='off'?'disabled':env.VESPER_LOCAL_MODE!=='force'&&ramGiB<24?'memory guard':''
export const only=env.VESPER_LOCAL_ONLY==='1'
export const proxy=!only&&!!env.FREELLMAPI_KEY
export const backup=!only&&env.VESPER_CODEX==='1'
export const local='gpt-oss:20b'
export const grace=Math.min(90000,Math.max(0,Number(env.VESPER_LOCAL_MS??1500)||0))
export async function status(){
 const out={skipLocal,ramGiB,model:local,local:false,ollama:false,proxy,connected:false,backup,grace,only}
 await Promise.all([
 fetch('http://127.0.0.1:11434/api/tags',{signal:AbortSignal.timeout(1500)}).then(r=>r.json()).then(x=>{
 out.ollama=true;out.local=x.models.some(m=>m.name===local&&!m.remote_host)
 }).catch(()=>{}),
 proxy&&fetch(endpoint('models'),{redirect:'error',headers:{Authorization:'Bearer '+env.FREELLMAPI_KEY},signal:AbortSignal.timeout(2000)}).then(async r=>{out.connected=r.ok&&!!(await r.json()).data?.length}).catch(()=>{})
 ])
 return out
}
