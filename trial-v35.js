export async function trialMenu(open,row,play,number){
 open('Platformer trials')
 const status=row('Reading recordings…')
 try{
 const all=await fetch('/trials').then(r=>r.json())
 if(!status.isConnected||!status.closest('dialog').open)return
 status.textContent='Each recording opens at the original checkpoint with its purse and inventory. The game stays paused until you resume.'
 for(const entry of all){
 const {n,p,req}=entry
 if(number===n)return play(entry)
 row(n+' · '+p.title+(req.wager.change?' · Revision':''),()=>play(entry))
 row(req.text).className='muteline'
 }
 }catch{status.textContent='Could not load the trials.'}
}
