// One token per position. Cells 1–9 are read left to right, top to bottom.
export async function design(text,current,signal){
 const motifs=[]
 // Seed the grammar with different connected silhouettes each time.
 for(let attempt=0;attempt<48;attempt++){
  const points=new Set([Math.floor(Math.random()*9)])
  const length=3+Math.floor(Math.random()*3)
  while(points.size<length){
   const i=Math.floor(Math.random()*9)
   if([...points].some(j=>Math.abs(i%3-j%3)<=1&&Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1))points.add(i)
  }
  const motif=[...points].sort().map(i=>i+1).join('')
  if(!motifs.includes(motif))motifs.push(motif)
 }
 const request={model:'qwen3:0.6b',think:false,stream:false,
 format:{type:'string',pattern:'^[3-7][ABCD]('+motifs.join('|')+')$'},
 options:{num_ctx:2048,num_gpu:0,num_thread:3,num_predict:20,temperature:.9},
 messages:[{role:'system',content:'Invent a game. Return size 3-7, mode A place B drop C avoid D drop+avoid, then 3-6 distinct keypad digits drawing a winning motif (123/456/789). Choose a motif that evokes the theme.'},
 {role:'user',content:text.slice(0,155)+(current?' Change '+current.pattern:'')}]}
 const r=await fetch('http://127.0.0.1:11434/api/chat',{method:'POST',signal,body:JSON.stringify(request)})
 if(!r.ok)throw Error('Ollama unavailable')
 const code=JSON.parse((await r.json()).message.content)
 if(typeof code!=='string'||!/^([3-7])([ABCD])[1-9]{3,6}$/.test(code))throw Error('Invalid design')
 const [side,mode,...cells]=code
 const n=+side
 const ids=[...new Set(cells.map(x=>+x-1))].slice(0,Math.ceil(n*n/2))
 if(ids.length<3)throw Error('Incomplete motif')
 const x=Math.min(...ids.map(i=>i%3)),y=Math.min(...ids.map(i=>Math.floor(i/3)))
 const rows=Array.from({length:3},(_,j)=>[0,1,2].map(i=>ids.includes(j*3+i)?'X':'.').join('').slice(x)).slice(y)
 while(!rows.at(-1).includes('X'))rows.pop()
 while(rows.every(r=>r.endsWith('.')))rows.forEach((r,i)=>rows[i]=r.slice(0,-1))
 const title=text.match(/(?:about|of|called|named|inspired by) (?:the )?([a-z]{3,15})/i)?.[1]||'Oracle'
 return {size:n,pattern:rows.join('/'),title:title+' Pact',drop:'BD'.includes(mode),misere:'CD'.includes(mode)}
}
