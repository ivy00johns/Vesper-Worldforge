import {forge} from '../src/server/lab/forge-v54.js'
import {fresh,briefing} from '../src/lab/wager-v31.js'
import {initial} from '../src/runtime/laws.js'
import {prove} from '../src/lab/proof-v44.js'
import {only} from '../src/server/settings.js'
if(!only)throw Error('Set VESPER_LOCAL_ONLY=1 for this probe')
const text='Climb a moonlit orchard on floating apple branches. Hold Space in the air for a leaf parachute. Show the canopy.'
const req={provider:'sprint',text,state:initial(),memory:{},source:'',history:[],wager:briefing({...fresh(),realtime:true},text)}
const t=performance.now()
const p=await forge(req,AbortSignal.timeout(119000))
const tape=[]
if(p.code)prove(p,{w:req.state,m:{},relics:[]},tape)
console.log(JSON.stringify({total:Math.round(performance.now()-t),provider:p.provider,usage:p.usage,routes:p.routes,frames:tape.length}))
if(!tape.length)process.exitCode=1
