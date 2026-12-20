import {initial} from '../runtime/laws.js'

const slots=['Moonstone','Amber','Obsidian']
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const text=x=>typeof x==='string'
const world=Object.entries(initial())

function valid(s){
 if(!object(s)||!object(s.state)||!object(s.memory))return false
 if(!world.every(([k,v])=>{
  const x=s.state[k]
  return typeof v===typeof x&&(typeof v!=='number'||Number.isFinite(x))&&(!text(v)||/^#[a-f0-9]{6}$/i.test(x))
 }))return false
 if(!Array.isArray(s.history)||!s.history.every(h=>object(h)&&text(h.text)&&text(h.reply)))return false
 if(!Array.isArray(s.laws)||!s.laws.every(l=>object(l)&&text(l.title)&&text(l.code)&&l.code.length<=14000&&Array.isArray(l.test)&&l.test.every(text)))return false
 if(s.ui==null)return !s.laws.length
 const {buttons,draw,status}=s.ui
 return object(s.ui)&&text(status)&&Array.isArray(buttons)&&buttons.length<=9&&
  buttons.every(b=>Array.isArray(b)&&b.length===2&&b.every(text))&&
  Array.isArray(draw)&&draw.length<=140&&draw.every(d=>Array.isArray(d)&&['rect','circle','text'].includes(d[0]))
}
function decode(raw){
 const slot=JSON.parse(raw)
 if(slot?.version!==19||!Number.isFinite(slot.date)||!valid(slot.current)||(slot.prior!=null&&!valid(slot.prior)))throw Error('Invalid chamber')
 return slot
}

// Snapshots are data. Generated programs are run exclusively by the game's worker.
export function archive({open,row,snapshot,previous,load}){
 function list(message){
  open('Saved chambers')
  row(message||'Stored in this browser with your conversation, laws, progress and last undo.')
  for(const name of slots){
   const key='vesper-v19-'+name
   let raw,entry
   try{raw=localStorage.getItem(key)}
   catch{row('Browser storage is unavailable.');return}
   if(raw!==null){
    try{entry=decode(raw)}catch{row(name+' · Unreadable save')}
   }
   function save(){
    try{
     const next=JSON.stringify({version:19,date:Date.now(),current:snapshot(),prior:previous()})
     decode(next)
     if(localStorage.getItem(key)!==raw)return list(name+' changed in another tab. Review it before saving.')
     localStorage.setItem(key,next)
    }catch{return list('Could not save this chamber. Check browser storage and available space.')}
    list('Saved to '+name+'.')
   }
   if(raw===null){row('Save to '+name,save);continue}
   if(entry){
    const title=entry.current.laws.at(-1)?.title||'The Hollow Vault'
    row(name+' · '+title+' · '+new Date(entry.date).toLocaleString()).className='gold'
    row('Resume '+name,()=>{
     open('Resume '+name+'?')
     row('Loading this chamber replaces your current unsaved progress.')
     row('Load chamber',async()=>{
      try{await load(entry.current,entry.prior)}
      catch{list('Could not restore this chamber.')}
     })
     row('Back to saves',()=>list())
    })
   }
   row('Save over '+name,()=>{
    open('Replace '+name+'?')
    row('This will overwrite the saved chamber and its conversation.')
    row('Overwrite '+name,save)
    row('Back to saves',()=>list())
   })
  }
 }
 list()
}
