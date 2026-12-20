import assert from 'node:assert/strict'
import {router,candidates,optionsFor} from '../src/server/writers/router.js'
import test from 'node:test'
const models=['a','b','c','d']
const [a,b,c]=models
const signal=new AbortController().signal
const slow=(_,signal)=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}))
test('429 immediately rotates and honors Retry-After across wishes',async()=>{
 let time=0
 const next=router(()=>time)
 const request=async id=>{
 if(id===a)throw Object.assign(Error('rate limited'),{status:429,delay:90000})
 return id
 }
 const result=await next([a,b],request,signal)
 assert.equal(result.winner,b)
 assert.equal(result.log[0].outcome,429)
 time=89999
 assert.deepEqual((await next([a,b],request,signal)).log.map(x=>x.id),[b])
 time=90001
 assert.equal((await next([a],async id=>id,signal)).winner,a)
})
test('invalid draft cannot beat verified candidate and loser cancels',async()=>{
 const result=await router()([a,b,c],async(id,s)=>{
 if(id===a)throw Error('invalid')
 return id===b?slow(id,s):c
 },signal)
 assert.equal(result.winner,c)
 assert.deepEqual(result.log.map(x=>x.outcome),['invalid','cancelled','verified'])
})
test('deadline and empty roster allow fallback',async()=>{
 const next=router()
 const keep=setTimeout(()=>{},300)
 try{
 assert.equal((await next([a],slow,signal,20)).log[0].outcome,'deadline')
 assert.equal((await next([],slow,signal)).winner,undefined)
 }finally{clearTimeout(keep)}
})

test('a rate limit suppresses speculative calls but permits immediate failover', async()=>{
 const next=router()
 const result=await next(models,async id=>{
 if(id!==models.at(-1))throw Object.assign(Error('rate'),{status:429})
 return id
 },signal)
 assert.equal(result.winner,models.at(-1))
 assert.equal(result.log.length,models.length)
})
