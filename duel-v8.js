// A silhouette is a compact program. Compile its orientations into all possible
// winning sets, shared by the rules, the hints and the opposing player.
export const basic={title:'Three Seals',size:3,pattern:'XXX',drop:false,misere:false,prize:0}
const shapes={l:'X./XX',t:'XXX/.X.',square:'XX/XX',cross:'.X./XXX/.X.',diamond:'.X./X.X/.X.',x:'X.X/.X./X.X',zigzag:'XX./.XX',corners:'X.X/.../X.X',stairs:'X../XX./.XX',triangle:'.X./X.X'}
export function compile(s){
 const {size:n,pattern:p}=s
 if(!Number.isInteger(n)||n<3||n>7)throw Error('I have room for boards from 3×3 to 7×7.')
 if(typeof p!=='string'||!/^([X.]{1,7}\/){0,6}[X.]{1,7}$/.test(p))throw Error('Draw a pattern like X./XX with X marks, dots and slashes.')
 const rows=p.split('/'),cells=[]
 rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='X')cells.push([x,y])}))
 if(cells.length<2||cells.length>Math.ceil(n*n/2)||cells.length>7)throw Error('Pick a shape with 2 to 7 marks that fits your half of the board.')
 const sets=new Map()
 function stamp(pts){
  let w=Math.max(...pts.map(c=>c[0])),h=Math.max(...pts.map(c=>c[1]))
  for(let y=0;y<n-h;y++)for(let x=0;x<n-w;x++){
   const ids=pts.map(([a,b])=>(b+y)*n+a+x).sort((a,b)=>a-b)
   sets.set(ids.join(),ids)
  }
 }
 for(let a of [-1,1])for(let b of [-1,1])for(let swap of [0,1]){
  const pts=cells.map(c=>[a*c[swap],b*c[1-swap]])
  const min=[0,1].map(i=>Math.min(...pts.map(c=>c[i])))
  stamp(pts.map(([x,y])=>[x-min[0],y-min[1]]))
 }
 if(/^X+$/.test(p))for(const d of [1,-1])stamp(cells.map(([x])=>[x,d===1?x:p.length-1-x]))
 if(!sets.size)throw Error('That shape won’t fit. Enlarge the board first.')
 return [...sets.values()]
}
export function create(s,old){
 const lines=compile(s),board=Array(s.size**2).fill(0)
 if(old)old.board.forEach((v,i)=>{
  if(!v)return
  const x=i%old.s.size,y=Math.floor(i/old.s.size)
  if(Math.max(x,y)>=s.size)throw Error('That cuts away a played piece. Try a larger board.')
  board[x+y*s.size]=v
 })
 if(lines.some(l=>l.every(i=>board[i]&&board[i]===board[l[0]])))throw Error('That would settle the bet retroactively. Choose another shape.')
 return {s,lines,board,end:0,win:[],last:-1}
}
export function landing(m,i){
 if(!Number.isInteger(i)||i<0||i>=m.board.length||m.end)return -1
 if(m.s.drop){
  const n=m.s.size
  i=i%n+n*(n-1)
  while(i>=0&&m.board[i])i-=n
 }
 return i<0||m.board[i]?-1:i
}
export function play(m,i,who){
 i=landing(m,i)
 if(i<0)return null
 const board=m.board.slice();board[i]=who
 const win=m.lines.find(l=>l.every(j=>board[j]===who))
 return {...m,board,last:i,win:win||[],end:win?(m.s.misere?3-who:who):board.includes(0)?0:3}
}
export function opponent(m){
 let best=-Infinity,choice
 for(const i of new Set(m.board.map((_,i)=>landing(m,i)))){
  if(i<0)continue
  const next=play(m,i,2)
  let score=next.end===2?1e6:next.end===1?-1e6:0
  if(!next.end){
   for(const line of m.lines){
    const v=line.map(j=>next.board[j]),free=line.filter(j=>!next.board[j])
    const sign=m.s.misere?-1:1
    if(!v.includes(1))score+=sign*3**(line.length-free.length)
    if(!v.includes(2))score-=sign*(free.length===1&&landing(next,free[0])===free[0]?10000:2**(line.length-free.length))
   }
  }
  if(score>best){best=score;choice=next}
 }
 return choice
}
export function terms(s){
 return [s.size+'×'+s.size,s.misere?'Avoid':'Make',s.pattern,s.drop?'· Drop':'· Place','· Door'+(s.prize?' + '+s.prize+' gold':'')].join(' ')
}
export function interpret(text,old){
 let t=text.toLowerCase().replace(/[-–]/g,' ').replace(/\b(one|two|three|four|five|six|seven|eight)\b/g,w=>String('one two three four five six seven eight'.split(' ').indexOf(w)+1))
 const s={...(old||basic)}
 const dims=t.match(/(\d+)\s*(?:x|×|by)\s*(\d+)/)
 const line=t.match(/(?:connect\s*|line of )(\d+)|(\d+) (?:in a row|in a line|to win)/)
 const shape=t.match(/\b(squares?|cross|diamond|zigzag|corners|stairs|triangle|[ltx](?=\s*(?:shap|pattern|wins|$)))\b/)
 const custom=t.match(/[x.]+(?:\/[x.]+)+/i)
 const prize=t.match(/(\d+)\s*(?:gold|coins)/)
 let explicit=false
 if(/tic\s*tac\s*toe|noughts|classic/.test(t)){Object.assign(s,basic);explicit=true}
 if(dims){
  if(dims[1]!==dims[2])throw Error('My altar is square. Try 4×4 or 5×5.')
  s.size=+dims[1];explicit=true
 }
 if(/bigger|larger|expand/.test(t)&&!dims){s.size++;explicit=true}
 if(/smaller|shrink/.test(t)&&!dims){s.size--;explicit=true}
 if(line){
  const n=+(line[1]||line[2])
  if(n<2||n>7)throw Error('A winning line needs 2 to 7 marks.')
  s.pattern='X'.repeat(n);explicit=true
  if(!dims&&n>s.size)s.size=Math.min(n+1,7)
 }
 if(/connect\s*4/.test(t))s.drop=true
 if(shape||custom){s.pattern=custom?custom[0].toUpperCase():shapes[shape[1]==='squares'?'square':shape[1]];explicit=true}
 if(/gravity|drop|fall|place anywhere|free placement/.test(t)){s.drop=!/no gravity|remove gravity|off|disable|anywhere|free placement|without gravity/.test(t);explicit=true}
 if(/loses?|mis[eè]re|avoid|reverse|normal win|wins again|wins instead/.test(t)){s.misere=!/normal win|wins again|wins instead/.test(t);explicit=true}
 if(prize){s.prize=Math.min(999,+prize[1]);explicit=true}
 if(old&&/easier|harder/.test(t)){
  const count=s.pattern.split('X').length-1
  s.pattern='X'.repeat(Math.min(s.size,Math.max(2,count+(/easier/.test(t)?-1:1))))
  explicit=true
 }
 if(old&&/unlock|key|open the door/.test(t))explicit=true
 if(!explicit)return null
 if(s.pattern!==old?.pattern){
  const shapeName=Object.keys(shapes).find(k=>shapes[k]===s.pattern)
  s.title=shapeName?shapeName.toUpperCase()+' Pact':/^X+$/.test(s.pattern)?s.pattern.length+' Seals':'Runic Pact'
 }
 return s
}
export function invented(design,old){
 const s={...basic,...old,size:design.size,pattern:String(design.pattern).toUpperCase(),title:String(design.title||'Rune Duel').slice(0,24),drop:design.drop===true,misere:design.misere===true}
 compile(s);return s
}
export function forge(){
 const keys=Object.keys(shapes),k=keys[Math.floor(Math.random()*keys.length)]
 return {...basic,title:k.toUpperCase()+' Pact',size:4+Math.floor(Math.random()*2),pattern:shapes[k],drop:Math.random()<.4,misere:Math.random()<.25}
}
