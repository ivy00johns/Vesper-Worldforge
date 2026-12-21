import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial} from '../src/runtime/laws.js'
import {verifyMechanics} from '../src/server/lab/mechanics.js'
import {readContract} from '../src/server/lab/contract.js'
import {compile} from '../src/server/lab/sprint-v54.js'
const base={m:{},w:initial(),relics:[]}
function game(update){
 return compile({title:'Test',goal:'Reach the end',reply:'Go',prize:4,relic:'Ring',cost:0,
 colors:['#201040','#103050','#ffe000','#fc03ad'],
 ledges:[[0,200,130],[170,200,130],[345,200,130]],update,
 paint:'dot(5,5,2,edge)',pilot:'return {}'})
}
const plan={tests:[['action','lift']]}
test('a timer or a decorative state alone cannot demonstrate an input',()=>{
 for(const code of ['if(m.t===7)m.vy=-9','m.glow=k.action?1:0'])
 assert.throws(()=>verifyMechanics(game(code),base,plan),/No lift/)
})
test('measures causal motion and rejects untouched edits',()=>{
 const p=game('if(press.action)m.vy=-13')
 const [proof]=verifyMechanics(p,base,plan)
 assert.ok(proof.actual[1]<proof.comparison[1])
 assert.throws(()=>verifyMechanics(p,base,plan,p.code),/unchanged/)
 assert.throws(()=>verifyMechanics(p,base,{...plan,prize:9}),/Expected prize/)
 assert.deepEqual(base.m,{})
})
test('upward drift does not count as horizontal travel on a stable plane',()=>{
 const hover={tests:[['action','hover']]}
 assert.throws(()=>verifyMechanics(game('if(k.action)m.vy=-6'),base,hover),/No hover/)
 const [proof]=verifyMechanics(game('if(k.action){m.y=100;m.vy=-.7}'),base,hover)
 assert.ok(proof.frame>=5)
})
test('a change to collision geometry is compared against the old game',()=>{
 const tests=[['previous','surface']]
 const added=game('if(press.action)m.solids=[[140,180,20]]')
 assert.equal(verifyMechanics(added,base,{tests},game('m.b=0').code)[0].actual[4],1)
})
test('plans are bounded data and cannot execute model assertions',()=>{
 for(const tests of [[],[['action','eval(1)']],[['previous','lift']],Array(9).fill(['action','motion'])])
 assert.throws(()=>readContract(JSON.stringify({tests}),{wager:{bag:[]}}))
})
test('keyboard labels are normalized before replay',()=>{
 assert.deepEqual(readContract('{"tests":[["Space","Lift"],["ArrowDown","motion"]]}',{wager:{bag:[]}}).tests,[['action','lift'],['down','motion']])
})
test('an unrelated equipment perk cannot substitute for a linked control',()=>{
 const equipped={...base,relics:['Quartz']}
 const linked={...plan,linked:'action'}
 const candidate=body=>{
  const p=game(body)
  const design=JSON.parse(p.code.split('\n')[0].slice(10))
  return compile(design,'Quartz')
 }
 assert.throws(()=>verifyMechanics(candidate('if(press.action)m.vy=-13;if(has&&k.down)m.vx+=4'),equipped,linked),/relic must change/)
 const [proof]=verifyMechanics(candidate('if(has&&press.action)m.vy=-13'),equipped,linked)
 assert.deepEqual(proof.unequipped[0],proof.unequipped[1])
})
