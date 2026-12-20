// A law is plain data. Each bounded instruction has a trigger, optional guard,
// and one assignment. No dynamic JS, recursive events, or object traversal.
export function initial(){
  return {locked:true,doorSize:1,skullSize:1,gravity:1,fire:true,color:'#33eeff',
    dancing:false,afraid:false,gold:0,chestOpen:false,flameColor:'#ff8822',
    skullClicks:0,doorClicks:0,flameClicks:0,floorClicks:0,chestClicks:0}
}
const defaults = initial()
export const custom = key => /^var[A-Z][a-zA-Z0-9]{0,22}$/.test(key)
const type = key => custom(key)?'number':typeof defaults[key]
const invalid = () => {throw Error('Malformed room law')}
function value(field, raw){
  if(!Object.hasOwn(defaults,field)&&!custom(field)) invalid()
  switch(type(field)){
    case 'boolean':
      if(!['true','false'].includes(raw)) invalid()
      return raw==='true'
    case 'string':
      if(!/^#[a-f0-9]{6}$/i.test(raw)) invalid()
      return raw.toLowerCase()
    default:
      if(!/^-?\d+(\.\d+)?$/.test(raw) || !Number.isFinite(+raw)) invalid()
      return +raw
  }
}
function compile(line){
  if(typeof line!=='string'||line.length>160) invalid()
  const m = line.trim().match(/^(cast|skull|door|flame|floor|chest)(?:\s+(?:if\s+)?(\w+)\s*(==?|!=|>=?|<=?)\s*([#\w.-]+))?\s*->\s*(\w+)\s*(=|\+=|-=|\*=)\s*([#\w.-]+)$/)
  if(!m) invalid()
  const [,on,guard,compare,raw,key,op,arg] = m
  if(!custom(key)&&(key.endsWith('Clicks')||!Object.hasOwn(defaults,key))) invalid()
  const ref = guard && value(guard,raw)
  if(guard && /[<>]/.test(compare) && typeof ref!=='number') invalid()
  const toggle = arg==='toggle' && typeof defaults[key]==='boolean'
  const operand = toggle ? null : value(key,arg)
  if(op!=='=' && typeof operand!=='number') invalid()
  return (s,event)=>{
    if(event!==on) return
    if(guard){
      const a=s[guard]??0
      if(!{'=':a===ref,'==':a===ref,'!=':a!==ref,'<':a<ref,'>':a>ref,'<=':a<=ref,'>=':a>=ref}[compare]) return
    }
    const a=s[key]??0
    let b=toggle ? !a : op==='=' ? operand : op==='+=' ? a+operand : op==='-=' ? a-operand : a*operand
    if(custom(key)) b=Math.max(-99999,Math.min(99999,Math.round(b)))
    else if(key.endsWith('Size')) b=Math.max(.4,Math.min(2,b))
    if(key==='gravity') b=Math.sign(b)
    if(key==='gold') b=Math.max(0,Math.min(99999,Math.round(b)))
    s[key]=b
  }
}
function program(law){
  if(!Array.isArray(law?.rules)||!law.rules.length||law.rules.length>12) invalid()
  return law.rules.map(compile)
}
export function apply(state,laws,event){
  const next={...state}
  if(event!=='cast' && Object.hasOwn(defaults,event+'Clicks')) next[event+'Clicks']++
  if(event==='chest') next.chestOpen=!next.chestOpen
  for(const law of laws) for(const run of program(law)) run(next,event)
  return next
}
export function describe(law){
  return law.rules.map(r=>r.replace(/\bvar([A-Z])/g,'$1').replace(/^cast/,'Now').replace(/^(skull|door|flame|chest|floor)/,'Touch $1').replace('->','→').replace(/([a-z])([A-Z])/g,'$1 $2')).join(' · ')
}

const colors={purple:'#aa44ff',violet:'#9933ff',red:'#ff2222',blue:'#3355ff',green:'#22ff55',pink:'#ff4499',white:'#ffffff',yellow:'#ffee22',orange:'#ff8822',cyan:'#33eeff',black:'#000000',golden:'#ffcc22'}
export function offline(text,state=initial()){
  const t=text.toLowerCase().trim()
  const when=t.match(/^(?:when(?:ever)?|every time|if|on|after)\b.*?\b(skull|door|torch|flame|chest|floor|you)\b/i)
  const noun=when?.[1]
  const on=noun==='torch'?'flame':noun==='you'?'skull':noun||'cast'
  const body=when?t.slice(when[0].length):t
  const rules=[]
  const write=(action)=>rules.push(on+' -> '+action)
  let title,reply
  if(/afraid|scared|fear|terrified|flee|run away|frighten/.test(body)){
    title='Cowardly Oak';reply='The door has developed a mortal fear of you. Go on, touch it.'
    write('afraid=true')
  }else if(/gravity|upside down|levitate|float/.test(body)){
    title='Falling Up';reply='You may find the ceiling more accommodating.'
    write(/zero|remove|no gravity|levitate|float/.test(body)?'gravity=0':/restore|normal/.test(body)?'gravity=1':'gravity*=-1')
  }else if(/unlock|open.*(door|gate)|escape/.test(body)){
    if(!when) return {reply:'Just open it? How dull. Give me a condition. What must you touch first?'}
    title='Skeleton Key';reply='Touch the '+on+' and the lock yields. A fair bargain.'
    write('locked=false')
  }else if(/dance|dancing|boogie/.test(body)){
    title='Danse Macabre';reply='No feet. No problem.'
    write(/stop/.test(body)?'dancing=false':'dancing=true')
  }else if(/shrink|smaller|tiny|grow|bigger|giant|enlarge|huge/.test(body)){
    title='A Matter of Scale';reply='Perspective is a fragile thing.'
    write((/door/.test(body)?'doorSize':'skullSize')+(/shrink|smaller|tiny/.test(body)?'*=0.6':'*=1.5'))
  }else if(/extinguish|douse|snuff|put out|relight|ignite/.test(body)){
    title='Wick and Will';reply='As you wish, keeper of the flame.'
    write('fire='+/relight|ignite/.test(body))
  }else if(/\bgold\b|coins/.test(body)){
    title='A Golden Pact';reply='Spend it wisely. There are no shops.'
    write('gold+='+Number(body.match(/\d{1,5}/)?.[0]||1))
  }else{
    const c=Object.keys(colors).find(name=>body.split(/\W+/).includes(name))
    if(!c) return {reply:'Try a simpler spell. Reverse gravity, dye the flames violet, or bind the lock to a touch.'}
    title='Chromatic Curse';reply='A little color in this dreary place.'
    if(/flame|fire|torch/.test(body)){write('fire=true');write('flameColor='+colors[c])}
    else write('color='+colors[c])
  }
  return {reply,law:{title,rules}}
}
