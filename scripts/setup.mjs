import {createInterface} from 'node:readline/promises'
import {Writable} from 'node:stream'
import {mkdirSync,existsSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import {spawnSync} from 'node:child_process'
import {configPath,status} from '../src/server/settings.js'
if(!process.stdin.isTTY)throw Error('Run setup in an interactive terminal')
let hidden=false
const output=new Writable({write(chunk,enc,cb){if(!hidden)process.stdout.write(chunk);cb()}})
const rl=createInterface({input:process.stdin,output,terminal:true,historySize:0})
const yes=async text=>/^y(es)?$/i.test((await rl.question(text+' [y/N] ')).trim())
try{
 console.log('Recorded games work without accounts. Press Enter to skip optional steps.')
 const s=await status()
 if(s.skipLocal)console.log('Skipping the large local download. '+s.ramGiB+' GiB RAM, '+s.skipLocal+'. Use a recording or enable backup below.')
 else if(!s.ollama)console.log('For local games install https://ollama.com/download and open it. Re-run setup when ready.')
 else if(!s.local&&await yes('Download GPT-OSS 20B now (about 14 GB)?')){
 rl.pause()
 const r=spawnSync('ollama',['pull',s.model],{stdio:'inherit'})
 rl.resume()
 if(r.status!==0)console.log('Open Ollama and try ollama pull gpt-oss:20b')
 }
 if(existsSync(configPath))console.log('Existing settings left unchanged at '+configPath)
 else{
 const config=[]
 if(await yes('Allow fallback through your local FreeLLMAPI server? This can send game data to external services.')){
 console.log('Paste a FreeLLMAPI client key and press Return. Input is hidden.')
 let key
 try{hidden=true;key=(await rl.question('')).trim()}finally{hidden=false;console.log()}
 if(/^(sk-cp-|freellmapi-)[\w.-]+$/.test(key))config.push('FREELLMAPI_KEY='+key)
 else console.log('Unrecognized key. Skipping FreeLLMAPI.')
 }
 if(await yes('Allow automatic last resort through your signed-in Codex CLI? Uses account allowance.'))config.push('VESPER_CODEX=1')
 if(config.length){
 mkdirSync(dirname(configPath),{recursive:true,mode:0o700})
 writeFileSync(configPath,config.join('\n')+'\n',{flag:'wx',mode:0o600})
 console.log('Saved private settings outside the game in '+configPath)
 }
 }
 console.log('Restart the game for changes to take effect. Run npm run doctor to check the setup.')
}finally{rl.close()}
