import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sequence,parse,preset,validate} from '../src/games/design.js'
import {quests} from '../src/games/quests.js'
import {arcade} from '../src/games/arcade.js'
import {tiles} from '../src/games/tiles.js'
import {examples} from '../src/games/examples.js'
import {checkScript,invention} from '../src/games/invention.js'
import {proveRoom} from '../src/games/ritual.js'
test('separate goals and timers, bounds and unsupported wishes',()=>{
 const games='mine a diamond in 30 secs then fly through ten rings in 1 minute then snake 4 fruit then falling blocks 2 lines'.split(' then ').map(x=>parse(x))
 assert.deepEqual(games.map(x=>[x.kind,x.count,x.seconds]),[['dig',1,30],['flight',10,60],['snake',4,60],['blocks',2,95]])
 assert.equal(parse('snake 500 fruit').count,25)
 assert.throws(()=>parse('magnetic garden'))
 assert.throws(()=>validate({kind:'unknown'}))
})
for(const kind of sequence)test('simulate '+kind,()=>{
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1.6,.1,200)
 let message='',won=false
 const game=({dig:quests,flight:quests,maze:arcade,run:arcade,snake:tiles,blocks:tiles})[kind](T,scene,cam,preset(kind,42,'#ff7766'),{hud:s=>message=s,sound(){},win(){won=true},lose:msg=>assert.fail(msg)})
 for(let i=0;i<24;i++)game.tick(1/60,{right:i<5&&kind!=='blocks',action:i===9})
 assert.ok(scene.children.length&&cam.position.toArray().every(Number.isFinite))
 if(kind==='blocks')assert.match(message,/1\/2/)
 game.dispose?.()
})
test('replay generated sculpture and reject missing selection',()=>{
 const s=examples.find(x=>x.kind==='ritual')
 proveRoom(s)
 assert.throws(()=>proveRoom({...s,solution:[999]}))
})
test('generated arcade edit keeps prior state after failed change',()=>{
 const spec={...examples.find(x=>x.kind==='custom')}
 checkScript(spec)
 let label
 const game=invention(T,new T.Scene(),new T.PerspectiveCamera(),spec,{hud:x=>label=x})
 game.tick(1/30,{right:true})
 assert.throws(()=>game.patch({code:'s.lost=true'}))
 game.patch({code:spec.code+'\ns.label=s.x>-6.5?"moving":"fresh"'})
 game.tick(1/30,{})
 assert.equal(label,'moving')
})


test('tap between ticks and play through the published deadline with bonus time',()=>{
 for(const spec of examples.filter(x=>x.kind==='custom')){
 checkScript(spec)
 let label
 const game=invention(T,new T.Scene(),new T.PerspectiveCamera(),{...spec},{hud:x=>label=x,lose:msg=>assert.fail(msg)})
 for(let i=0;i<=spec.seconds*30;i++)game.tick(1/30,{})
 game.patch({code:"put('gem',0,0,1,1,'#fffaaa');s.label=keys.action?'pressed':'released'"})
 game.tick(1/60,{action:true})
 game.tick(1/60,{action:false})
 assert.equal(label,'pressed')
 game.tick(1/30,{action:false})
 assert.equal(label,'released')
 }
})
