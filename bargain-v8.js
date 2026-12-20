import {create,interpret,play,opponent,terms,landing,invented,forge,basic} from './duel-v8.js'
const $=s=>document.querySelector(s)
export function table({say,chime,award,ask,busy,paused,send}){
 let m,offer,previous,delay=0,origin='',line=''
 const visible=()=>!!m
 function action(label,run){
  const btn=document.createElement('button')
  btn.textContent=label;btn.onclick=()=>{if(!busy()&&!paused())run()}
  $('#actions').append(btn)
 }
 function draw(){
  $('aside').hidden=!m
  document.body.classList.toggle('duel',!!m)
  $('#challenge span').textContent=m?'Rules':'Play Vesper'
  $('input').placeholder=m?'Propose a new rule…':'Speak your wish to Vesper…'
  if(!m)return
  const view=offer||m,s=view.s,n=s.size
  $('#title').textContent=offer?'New terms':s.title
  const rows=s.pattern.split('/'),w=Math.max(...rows.map(r=>r.length))
  const motif=$('#motif')
  motif.style.setProperty('--dim',Math.max(w,rows.length));motif.style.setProperty('--w',w);motif.replaceChildren()
  for(const r of rows)for(const c of r.padEnd(w,'.')){
   const dot=document.createElement('i');if(c==='X')dot.className='lit';motif.append(dot)
  }
  $('#rule').textContent=(s.misere?'Avoid ':'Make ')+(/^X+$/.test(s.pattern)?s.pattern.length+' in a row':'this shape')+' · '+(s.drop?'Drop':'Place')
  $('#stake').textContent=n+'×'+n+'  ·  Win the key'+(s.prize?' + '+s.prize+' gold':'')
  const grid=$('#grid');grid.replaceChildren();grid.style.setProperty('--n',n)
  view.board.forEach((v,i)=>{
   const cell=document.createElement('button')
   cell.setAttribute('aria-label',String.fromCharCode(65+i%n)+(1+Math.floor(i/n))+' '+['empty','yours','Vesper'][v])
   cell.className=['empty','you','skull'][v]+(view.win.includes(i)?' match':'')+(view.last===i?' latest':'')
   cell.disabled=!!(delay||offer||m.end||busy()||landing(view,i)<0)
   cell.onclick=()=>move(i)
   grid.append(cell)
  })
  $('#turn').textContent=offer?'Preview · Your pieces stay':m.end?['','You won · Door unlocked','Vesper won','Draw'][m.end]:delay?'Vesper’s move':'Your move · You are ✕'
  $('#actions').replaceChildren()
  if(offer){action('Accept deal',accept);action('Decline',decline)}
  else if(m.end){action('Rematch',rematch);action(m.end===1?'To the door':'Leave',leave)}
  else{action('Negotiate',()=>{$('input').focus();say('Name your terms. Try “make it 5×5” or “squares win.”')});if(previous)action('Undo deal',undo);else action('Invent rules',()=>send('Invent a different pattern'))}
 }
 function leave(){
  if(busy())return
  const win=m?.end===1
  clear();say(win?'The door’s open. Try not to look so pleased.':'Back to the dungeon. I was winning, obviously.')
 }
 function clear(){m=offer=previous=null;delay=0;draw()}
 function rematch(){m=create(m.s);offer=previous=null;delay=0;draw();say('Again? Oh, good. I’ve got all eternity.')}
 function accept(){
  if(!offer)return
  previous=m;m=offer;offer=null;draw();chime(392);say('Deal. Same pieces, new rules. Your move.')
 }
 function decline(){offer=null;draw();say('Fine. The old terms stand.')}
 function undo(){if(!previous||m.end||delay)return;m=previous;offer=previous=null;draw();say('I’ll wind us back to before the deal. Once.')}
 function finish(){
  if(m.end===1){award(m.s.prize);chime(523);say('Oh, splendid. Outwitted by someone with a pulse. Take the key.')}
  if(m.end===2){chime(126);say('You were so close. Well, geographically.')}
  if(m.end===3)say('A draw. How deeply inconvenient for my ego.')
  draw()
 }
 function move(i){
  if(!m||offer||busy()||paused()||delay||m.end)return
  const next=play(m,i,1);if(!next)return
  m=next;chime(330)
  if(m.end)return finish()
  delay=.42;draw()
 }
 function tick(dt){
  if(!delay||paused()||busy())return
  delay=Math.max(0,delay-dt)
  if(!delay){m=opponent(m);chime(196);finish()}
 }
 function explain(){
  if(!m)return ''
  return (offer?'Offer · ':'')+terms((offer||m).s)+' · '+((offer||m).source||origin)+'. You play crosses. Vesper plays rings. Rotate or mirror the shape. Lines also count diagonally. Drop fills the lowest free cell. A deal changes future moves only. Undo deal restores the board from before the deal.'
 }
 async function request(text,local){
  if(delay)return say('One moment. It’s my move.')
  const t=text.toLowerCase().trim()
  if(m&&/^(quit|leave|exit|return|close|back|stop playing)\b/.test(t))return leave()
  if(m&&/^(rematch|restart|play again|new game)$/.test(t))return rematch()
  if(m?.end)return say('That round is over. Rematch, or back to the chamber?')
  if(offer&&/^(accept|yes|deal|agreed|ok|sure)\b/.test(t))return accept()
  if(offer&&/^(decline|no|reject|cancel)$/.test(t))return decline()
  if(m&&/^(how|what are|rules|help)/.test(t))return say('You’re crosses. Match the little gold diagram in any rotation. “Avoid” means the first to make it loses.')
  if(/chess|poker|blackjack|checkers|platformer|shooter|racing|snake|pong|tetris|solitaire|sudoku/.test(t))return say('I can forge pattern duels. Try a 4×4 board where an L wins, or ask me to invent a shape.')
  if(/always win|instant win|i win now|only i|infinite|extra turn|two turns|skip your/.test(t)){
   if(!m)return say('An automatic win? Adorable. Start a duel and I’ll bargain.')
   text='two in a row'
   line='Absolutely not. I’ll offer two in a row, for both of us.'
  }else line=''
  const base=(offer||m)?.s
  let spec=interpret(text,base)
  let source='Spoken rules'
  if(!spec){
   if(m&&!/invent|surprise|design|shape|pattern|new game|different|random/.test(t))return say('Try a size, a winning shape, gravity, or a gold prize. I’m a genius, not a mind reader.')
   if(local){
    const data=await ask({duel:true,current:base,text})
    try{spec=invented(data,base);source='Local Qwen'}catch{}
   }
   if(!spec){
    spec={...forge(),prize:base?.prize||0}
    if(base)spec.size=base.size
    source='Local generator'
   }
  }
  if(m&&source!=='Spoken rules'){
   spec.size=Math.max(spec.size,m.s.size)
   if(/different pattern|new shape/.test(t))Object.assign(spec,{size:m.s.size,drop:m.s.drop,misere:m.s.misere})
  }
  const next=create(spec,m)
  if(m&&terms(spec)===terms(m.s)){offer=null;draw();return say('Those are already the terms. Do keep up.')}
  next.source=source;origin=source
  if(m){
   offer=next;draw();say(line||'I’ll allow it. Inspect the new terms, or make me a better offer.')
  }else{
   m=next;draw();chime(392)
   say((source==='Local generator'?'Local draw. ':'')+(spec.misere?'Make that shape and you lose. Delightfully backwards.':'You’re crosses. Beat me to the pattern and the door is yours.'))
  }
 }
 $('#leave').onclick=leave
 return {visible,request,clear,tick,draw,explain,waiting:()=>!!delay}
}
