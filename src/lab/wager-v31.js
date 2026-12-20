export const themes=[
 'A jewel thief hiding inside a clock. Begin with a tactile 3D puzzle, then switch to a game of risk and finish with a duel of wits.',
 'A drowned library. Let me rescue a tiny storm, gamble with weather, then outwit a lighthouse.',
 'A midnight circus where memories are currency.'
]
export const fresh=()=>({round:1,bag:[],complete:false,terms:[]})
export function briefing(run,theme,change=false){
 return {round:run.round,theme,bag:run.bag,terms:run.terms.slice(-8),realtime:!!run.realtime,change}
}
export function checkDeal(p,run,balance,edit){
 const d=p.deal
 if(p.replacements?.includes('door'))throw Error('Leave the exit visible')
 if(!d||!Number.isInteger(d.cost)||d.cost<0||d.cost>balance||!Number.isInteger(d.prize)||d.prize<3||d.prize>12)throw Error('Return an affordable integer cost and prize')
 if(typeof d.relic!=='string'||d.relic.length>32||!d.relic.trim()||run.bag.includes(d.relic))throw Error('Invent a new short relic name')
 if(typeof d.goal!=='string'||d.goal.length<3||d.goal.length>140)throw Error('Explain the goal briefly')
 if(!edit&&run.round===1&&(d.cost||d.prize<3))throw Error('First round must be free and pay at least three gold')
 if(!edit&&run.round>1&&!d.cost&&balance>0&&!run.counter)throw Error('Offer a stake within the available balance')
 if(!p.code||!p.test?.length)throw Error('Demonstrate the win with actual inputs')
 return {cost:d.cost,prize:d.prize,relic:d.relic.trim(),goal:d.goal}
}
export function sign(run,deal,title,balance){
 if(run.complete||balance<deal.cost)throw Error('Cannot sign these terms')
 const {previousOffer,...accepted}=run
 return {...accepted,deal,bank:balance-deal.cost,counter:'',terms:[...run.terms,{round:run.round,title,...deal}]}
}
export function settle(run,result){
 if(run.complete)throw Error('Already settled')
 const complete=result.m.cleared===true
 const final=complete&&run.round>=3
 const gold=Math.min(99999,run.bank+(complete?run.deal.prize:0))
 const bag=complete?[...run.bag,run.deal.relic]:run.bag
 return {run:{...run,bag,complete,bank:gold},state:{...result.w,gold,locked:!final,afraid:false}}
}
export function advance(run){
 if(!run.complete)throw Error('Finish the current round first')
 return {...run,round:run.round+1,complete:false,deal:null,counter:''}
}
