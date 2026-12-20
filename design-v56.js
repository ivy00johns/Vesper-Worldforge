export const library={
 dig:['The Buried Star','diamond',1,30,1,5,'Probe the grass with a tap or arrows and Space. Follow the glints and the distance clues.'],
 flight:['Cinder Circuit','ring',10,45,3,30,'Tap a crosshair or steer with the arrows. Line up before each gate reaches your wings.'],
 maze:['The Lantern Thief','spark',9,75,3,40,'Lead the hare with arrows or tap the paths. Space or tap the hare to stun scarabs.'],
 run:['Briarbound','star',6,75,3,15,'Move with arrows. Jump twice with Space or Up. Take half the stars and reach the arch.'],
 snake:['The Hungry Crown','fruit',5,60,2,25,'Guide the serpent with arrows. Eat the fruit and keep clear of your own tail.'],
 blocks:['The Rune Press','line',2,95,1,8,'Move left or right. Rotate with Up. Drop with Space. Complete horizontal rows.']
}
export const sequence=Object.keys(library)
export const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
export const randomSeed=()=>1+Math.floor(Math.random()*2147483646)
export function preset(kind,seed,color){
 const [name,unit,count,seconds,,,help]=library[kind]
 return {kind,name,unit,count,seconds,help,seed,color,speed:1,mirror:false,bonus:0}
}
const matchers={dig:/minecraft|voxel|diamond|dig\b|mining|excavate|buried/,flight:/star\s?fox|rings?\b|fly|flight|airship|spaceship|pilot|race/,maze:/pac[ -]?man|maze|labyrinth|pellet|scarab|chase/,run:/mario|snes|platform|jumper|runner|parkour|side.?scroll/,snake:/snake|serpent|slither|fruit/,blocks:/tetris|falling|stack|blocks?|clear .*lines?/}
export function parse(text,base){
 const input=text.toLowerCase().replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty|thirty|sixty)\b/g,v=>({one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,twelve:12,twenty:20,thirty:30,sixty:60})[v])
 const kind=Object.keys(matchers).filter(k=>matchers[k].test(input)).sort((a,b)=>input.search(matchers[a])-input.search(matchers[b]))[0]
 if(!kind&&!base)throw Error('Choose a game family below or use the live writer for an original mechanic.')
 let spec=base&&(!kind||kind===base.kind)?{...base}:preset(kind,randomSeed(),base?.color||'#59f5f0')
 const timer=input.match(/(\d+)\s*[- ]?(s\b|secs?\b|seconds?\b|mins?\b|minutes?\b)/)
 const objective=input.match(/(\d+)\s*[- ]?(?:golden |glowing |blue |red )?(?:ring|diamond|gem|line|row|fruit|apple|spark|star|gate|pellet|crystal|point)/)
 if(timer)spec.seconds=Number(timer[1])*(timer[2][0]==='m'?60:1)
 if(objective)spec.count=Number(objective[1])
 if(/faster|fast\b|hard|turbo/.test(input))spec.speed=1.35
 if(/slow|gentle|easy|chill/.test(input))spec.speed=.72
 if(/mirror|reverse controls|backward/.test(input))spec.mirror=true
 if(/normal controls|no mirror/.test(input))spec.mirror=false
 if(/bonus|extend|earn time|time per/.test(input))spec.bonus=2
 const hex=input.match(/#[0-9a-f]{6}/)
 if(hex)spec.color=hex[0]
 for(const [name,c]of Object.entries({purple:'#b881ff',pink:'#ff75be',green:'#80ff87',orange:'#ff8e44',red:'#ff424d',blue:'#4daaff',gold:'#ffd769',violet:'#b881ff'}))if(input.includes(name))spec.color=c
 if(base&&!kind&&JSON.stringify(spec)===JSON.stringify(base))throw Error('That change needs a live writer. Offline, try a time, target, color, faster, slower, mirror or bonus.')
 return validate(spec)
}
export function validate(s){
 if(!s||!Object.hasOwn(library,s.kind)&&!['custom','ritual'].includes(s.kind))throw Error('Choose a known game or generate a custom one.')
 const x=library[s.kind]||['','point',5,60,1,100,'']
 const num=(v,l,h)=>limit(Number(v)||l,l,h)
 const game={kind:s.kind,name:String(s.name||x[0]).slice(0,48),unit:x[1],help:String(s.help||x[6]).slice(0,230),count:Math.round(num(s.count,x[4],x[5])),seconds:Math.round(num(s.seconds,10,180)),speed:num(s.speed||1,.6,1.6),bonus:num(s.bonus||0,0,4),mirror:!!s.mirror,seed:Math.floor(num(s.seed,1,2147483647)),color:/^#[a-f0-9]{6}$/i.test(s.color)?s.color:'#4dfbe5'}
 if(game.kind==='ritual')game.solution=s.solution
 if(game.kind==='custom'||game.kind==='ritual'){
 if(!s.code||typeof s.code!=='string'||s.code.length>7500)throw Error('Game script must be 1–7500 characters.')
 game.code=s.code
 }
 return game
}
