// Keep only a bounded backlog. A paused or hidden game never owes ticks.
export function simulationClock(){
 let prior=null,credit=0
 return (now,active,busy=false)=>{
 if(!active){prior=null;credit=0;return 0}
 if(prior!==null)credit=Math.min(4,credit+Math.max(0,now-prior)*.03)
 prior=now
 const n=busy?0:Math.floor(credit+1e-8)
 credit-=n
 return n
 }
}
