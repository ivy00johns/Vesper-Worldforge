import test from 'node:test'
import assert from 'node:assert/strict'
import {examples} from '../src/games/examples.js'

test('guided sessions reject an invalid draft, rotate and honor an explicit pin', async t => {
  Object.assign(process.env, {
    VESPER_ROUTER_SESSION:'1', VESPER_MODEL:'', VESPER_LOCAL_MODE:'off',
    VESPER_LOCAL_ONLY:'0', VESPER_CODEX:'0', FREELLMAPI_KEY:'test'
  })
  const {invent} = await import('../src/server/writers/oracle.js')
  const models = []
  const proposal = examples.find(game => game.kind === 'custom')
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if(url.endsWith('/models'))return Response.json({data:[{id:'first'},{id:'next'}]})
    assert.equal(url, 'http://127.0.0.1:3001/v1/chat/completions')
    models.push(JSON.parse(options.body).model)
    if(models.length===1)return Response.json({choices:[{message:{content:'{}'}}]})
    return Response.json({model:'selected-by-router',choices:[{message:{content:JSON.stringify(proposal)}}]})
  })
  const wish = () => invent({text:'Build an arcade game'}, new AbortController().signal)
  assert.equal((await wish()).writer, 'selected-by-router')
  process.env.VESPER_MODEL = 'explicit-choice'
  await wish()
  assert.deepEqual(models, ['first','auto:fast','explicit-choice'])
})

test('invalid drafts get one repair attempt and pinned model quota stops immediately', async t=>{
  Object.assign(process.env,{VESPER_MODEL:'pinned',VESPER_ROUTER_SESSION:'1',VESPER_LOCAL_MODE:'off',VESPER_LOCAL_ONLY:'0',VESPER_CODEX:'0',FREELLMAPI_KEY:'test'})
  const {invent}=await import('../src/server/writers/oracle.js')
  const proposal=examples.find(game=>game.kind==='custom')
  const requests=[]
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    requests.push(JSON.parse(opts.body))
    if(requests.length===3)return new Response('',{status:429})
    const content=requests.length===1?'not JSON':JSON.stringify(proposal)
    return Response.json({choices:[{message:{content}}]})
  })
  const wish=()=>invent({text:'Invent a game'},new AbortController().signal)
  assert.equal((await wish()).code,proposal.code)
  assert.equal(requests.length,2)
  assert.match(requests[1].messages.at(-1).content,/format/)
  await assert.rejects(wish(),{reason:'quota'})
  assert.equal(requests.length,3)
})

test('an additive live edit extends the old loop without discarding its state', async t=>{
  const {invent}=await import('../src/server/writers/oracle.js')
  const base=examples.find(game=>game.kind==='custom')
  const after='s.charge=(s.charge??0)+dt'
  t.mock.method(globalThis,'fetch',async()=>Response.json({choices:[{message:{content:JSON.stringify({help:'Charge over time',after})}}]}))
  const patch=await invent({text:'Build charge over time',base},new AbortController().signal)
  assert.equal(patch.code.startsWith(base.code),true)
  assert.equal(patch.code.includes(after),true)
  assert.equal(patch.seconds,base.seconds)
})
