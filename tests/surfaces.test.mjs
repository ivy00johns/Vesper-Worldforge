import test from 'node:test'
import assert from 'node:assert/strict'
import {compile} from '../src/server/lab/sprint-v54.js'
import {initial} from '../src/runtime/laws.js'
import {step} from '../src/runtime/reality.js'

test('generated collision surfaces render and support a player until removed',()=>{
 const {code}=compile({
  title:'Test',goal:'Reach the end',reply:'Go',prize:4,relic:'Test relic',cost:0,
  colors:['#201040','#103050','#ffe000','#fc03ad'],
  ledges:[[0,200,130],[170,200,130],[345,200,130]],
  update:'if(m.t===1)m.solids=[[134,165,30]];if(m.t===9)m.solids=[]',
  paint:'dot(5,5,2,edge)',pilot:'return {}'
 })
 let s={w:initial(),m:{x:150,y:162,vx:0,vy:1,g:false,t:0,face:1}}
 for(let i=0;i<8;i++)s=step(code,s,'tick',{})
 assert.equal(s.m.y,165)
 assert.equal(s.m.g,true)
 assert.ok(s.u.draw.some(a=>a[3]===30&&a[2]===165))
 s=step(code,s,'tick',{})
 assert.ok(s.m.y>165)
 assert.equal(s.m.g,false)
 assert.ok(!s.u.draw.some(a=>a[3]===30&&a[2]===165))
})
