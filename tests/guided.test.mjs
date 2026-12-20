import assert from 'node:assert/strict'
import test from 'node:test'
import {connectRouter,endpoint} from '../src/server/free-api.js'
import {invention} from '../src/games/invention.js'
import * as T from 'three'

for(const port of ['31415','3001','31002']){
 test('guided launch can connect to '+port, async t=>{
  const seen=[]
  t.mock.method(globalThis,'fetch',async(url,options)=>{
   assert.equal(options.redirect,'error')
   if(!url.includes(':'+port+'/')){
    assert.equal(options.headers.Authorization,undefined)
    return new Response('<html/>')
   }
   if(!options.headers.Authorization)return Response.json({error:{type:'authentication_error'}},{status:401})
   seen.push(url)
   return Response.json({data:[{id:'demo'}]})
  })
  const selected=await connectRouter('test',port==='31002'?port:undefined)
  assert.equal(selected,port)
  assert.deepEqual(seen,['http://127.0.0.1:'+port+'/v1/models'])
  assert.equal(endpoint('chat/completions',selected),'http://127.0.0.1:'+port+'/v1/chat/completions')
 })
}
test('custom router ports must be local port numbers',()=>{
 for(const value of ['0','65536','31415@host','http://example.org'])assert.throws(()=>endpoint('models',value))
})
test('exact periodic events fire after many simulation steps and a live edit',()=>{
 let label
 const code="if(t%2===0)s.n=(s.n||0)+1;s.label=s.n;put('orb',0,0,1,1,'#bbcccc')"
 const game=invention(T,new T.Scene(),new T.PerspectiveCamera(),{code},{hud:x=>label=x})
 for(let i=0;i<119;i++)game.tick(1/60,{})
 assert.equal(label,'1')
 game.patch({code:code+";s.label='edited '+s.n"})
 for(let i=0;i<123;i++)game.tick(1/60,{})
 assert.equal(label,'edited 3')
 game.dispose()
})
