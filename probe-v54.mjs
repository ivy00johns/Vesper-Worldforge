import {forge} from './forge-v54.js'
import {fresh,briefing} from './wager-v31.js'
import {initial} from './laws-v2.js'
import {prove} from './proof-v44.js'
import {only} from './settings-v54.js'
if(!only)throw Error('Set VESPER_LOCAL_ONLY=1 for this probe')
const text='Climb a moonlit orchard on floating apple branches. Hold Space in the air for a leaf parachute. Show the canopy.'
const req={provider:'sprint',text,state:initial(),memory:{},source:'',history:[],wager:briefing({...fresh(),realtime:true},text)}
const t=performance.now()
const p=await forge(req,AbortSignal.timeout(119000))
const tape=[]
if(p.code)prove(p,{w:req.state,m:{},relics:[]},tape)
console.log(JSON.stringify({total:Math.round(performance.now()-t),provider:p.provider,usage:p.usage,routes:p.routes,frames:tape.length}))
if(!tape.length)process.exitCode=1
