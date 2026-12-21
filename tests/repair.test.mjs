import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial} from '../src/runtime/laws.js'
import {fresh,briefing} from '../src/lab/wager-v31.js'
Object.assign(process.env,{VESPER_LOCAL_MODE:'off',VESPER_LOCAL_ONLY:'0',VESPER_CODEX:'0',FREELLMAPI_KEY:'test',VESPER_MODEL:''})
const {forge}=await import('../src/server/lab/forge-v54.js')
test('a failed mechanic is rejected, explained and repaired before acceptance',async t=>{
 const text='Space should lift the player'
 const req={text,provider:'sprint',state:initial(),memory:{},source:'',wager:briefing({...fresh(),realtime:true},text)}
 const example={title:'Test',goal:'Cross the gap',reply:'Go',prize:4,relic:'Ring',cost:0,
 colors:['#201040','#103050','#ffe000','#fc03ad'],ledges:[[0,200,130],[170,200,130],[340,200,130]],
 paint:'dot(5,5,2,edge)',pilot:'return {}'}
 const reply=o=>Response.json({choices:[{message:{content:JSON.stringify(o)}}]})
 let feedback
 t.mock.method(globalThis,'fetch',async(url,init)=>{
  if(url.endsWith('/models'))return Response.json({data:[{id:'one'},{id:'two'},{id:'three'}]})
  const body=JSON.parse(init.body)
  const request=JSON.parse(body.messages[1].content)
  if(!request.request){
   assert.equal(request.design,undefined)
   return reply({tests:[['action','lift']]})
  }
  if(!request.error)return reply({...example,update:'m.glow=k.action'})
  feedback=request
  return reply({...example,update:'if(press.action)m.vy=-12'})
 })
 const p=await forge(req,new AbortController().signal)
 assert.match(feedback.error,/No lift/)
 assert.equal(feedback.failed.update,'m.glow=k.action')
 assert.equal(p.repairAttempt,true)
 assert.equal(p.mechanics.proof[0].effect,'lift')
 assert.ok(p.routes.some(r=>r.outcome==='verified'))
})
