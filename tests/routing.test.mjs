import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial} from '../src/runtime/laws.js'
import {fresh,briefing} from '../src/lab/wager-v31.js'
process.env.VESPER_LOCAL_MODE='force'
process.env.VESPER_LOCAL_ONLY='0'
process.env.VESPER_CODEX='0'
process.env.FREELLMAPI_KEY='test'
process.env.VESPER_LOCAL_MS='80'
const {forge}=await import('../src/server/lab/forge-v54.js')
const req={provider:'sprint',text:'A new course',state:initial(),memory:{},source:'',wager:briefing({...fresh(),realtime:true},'A new course')}
test('local first, proxy after grace, no secrets to Ollama, no unverified winner',async t=>{
 const seen=[]
 t.mock.method(globalThis,'fetch',async(url,init)=>{
 seen.push(url)
 if(url.endsWith('/api/chat')){
 assert.equal(init.headers.Authorization,undefined)
 await new Promise(r=>setTimeout(r,170))
 return new Response('',{status:503})
 }
 if(url.endsWith('/models'))return Response.json({data:[{id:'gpt-oss-120b'}]})
 return new Response('',{status:429,headers:{'Retry-After':'60'}})
 })
 const start=performance.now()
 const pending=forge(req,new AbortController().signal)
 await new Promise(r=>setTimeout(r,15))
 assert.deepEqual(seen,['http://127.0.0.1:11434/api/chat'])
 const result=await pending
 assert.ok(performance.now()-start>=80)
 assert.ok(seen[1].endsWith('/v1/models'))
 assert.ok(seen[2].endsWith('/v1/chat/completions'))
 assert.equal(result.routes.at(-1).outcome,429)
 assert.equal(result.reason,'writers')
 assert.equal(result.code,undefined)
})
