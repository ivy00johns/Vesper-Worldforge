import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial} from '../src/runtime/laws.js'
import {fresh,briefing} from '../src/lab/wager-v31.js'
import {readFile} from 'node:fs/promises'
import {prove} from '../src/lab/proof-v44.js'
process.env.VESPER_LOCAL_MODE='force'
process.env.VESPER_LOCAL_ONLY='1'
process.env.FREELLMAPI_KEY='test'
process.env.VESPER_CODEX='1'
const {forge}=await import('../src/server/lab/forge-v54.js')
const req={provider:'sprint',text:'A new course',state:initial(),memory:{},source:'',wager:briefing({...fresh(),realtime:true},'A new course')}
test('local-only makes no external request even when Ollama fails',async t=>{
 const calls=[]
 t.mock.method(globalThis,'fetch',async(url,init)=>{
 const body=JSON.parse(init.body)
 calls.push([url,body.model])
 return new Response('',{status:404})
 })
 const result=await forge(req,new AbortController().signal)
 assert.equal(result.reason,'local')
 assert.deepEqual(calls,[['http://127.0.0.1:11434/api/chat','gpt-oss:20b']])
})
test('bad local JSON cannot win',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({message:{content:'invalid'}}))
 const result=await forge(req,new AbortController().signal)
 assert.equal(result.reason,'local')
 assert.ok(!result.code)
})
test('first recording works without any model',async()=>{
 const [course]=JSON.parse(await readFile('assets/recordings/courses-v54.json'))
 const tape=[]
 prove(course,{m:{},w:initial(),relics:[]},tape)
 assert.ok(tape.length>10)
})
