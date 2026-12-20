// A local compiler for compound requests. Keep unmatched clauses for the model.
export function compose(text){
 const t=text.toLowerCase().replace(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/g,v=>String(1+'first second third fourth fifth sixth seventh eighth ninth tenth'.split(' ').indexOf(v)))
 const seconds=t.match(/every (\d+(?:\.\d+)?)\s*(?:s\b|seconds?)/)
 const nth=t.match(/every (\d+)(?:st|nd|rd|th)? (jump|landing|action|gem|crystal)/)
 const event=nth?.[2]||t.match(/(?:when|if|on|every|each|whenever)\s+(?:(?:i|a|the|player|press|hit|use|my|land on|an|time|collect)\s+)*(jump|landing|land|action|e\b|gem|crystal)/)?.[1]
 if(!event&&!seconds)return
 let test='',setup=[]
 if(seconds){
  const n=Number(seconds[1]);if(n<.2||n>120)return
  setup.push('m.time = (m.time || 0) + dt;')
  test='m.time >= '+n
 }else if(event.startsWith('land')){
  setup.push('const landed = p.grounded && m.air;','m.air = !p.grounded;')
  test='landed'
 }else if(/gem|crystal/.test(event)){
  setup.push('const collected = p.score > (m.score ?? p.score);','m.score = p.score;')
  test='collected'
 }else test=event==='jump'?'k.jump':'k.action'
 if(nth){
  const n=Number(nth[1]);if(n<1||n>100)return
  setup.push('if ('+test+') m.count = (m.count || 0) + 1;')
  test+=' && m.count % '+n+' === 0'
 }
 const actions=[]
 if(seconds)actions.push('m.time -= '+Number(seconds[1])+';')
 const magnitude=(pattern,fallback,limit)=>Math.min(limit,Number(t.match(pattern)?.[1])||fallback)
 if(/launch|boost|bounce|fling|rocket/.test(t)){
  const v=magnitude(/(?:launch|boost|bounce|fling|rocket)[^0-9]{0,26}(\d+)/,490,850)
  actions.push('p.vy = -'+v+';')
 }
 if(/blink|teleport|warp/.test(t)){
  const n=magnitude(/(?:blink|teleport|warp)[^0-9]{0,26}(\d+)/,95,850)
  actions.push('p.x += '+n+' * p.face;')
 }
 if(/ledge|bridge|platform/.test(t)&&/make|create|summon|leave|spawn|build|drop/.test(t)){
  const width=Math.max(24,magnitude(/(\d+)[ -]*(?:pixel|px|wide)[ -]*(?:wide[ -]*)?(?:ledge|platform|bridge)/,106,500))
  actions.push('tile(p.x - '+width/2+', p.y + 18, '+width+');')
 }
 if(/(?:spawn|make|drop|create|summon).{0,24}(?:orb|crystal|gem)/.test(t))actions.push('orb(p.x, p.y - 55);')
 const color=Object.entries({pink:'#ff69b4',cyan:'#36efff',red:'#ff4422',green:'#44ff66',blue:'#3485ff',purple:'#bb70ff',gold:'#ffd047'}).find(([k])=>t.includes(k))
 if(color)actions.push('p.color = "'+color[1]+'";')
 if(actions.length===(seconds?1:0))return
 return [...setup,'if ('+test+') {',...actions.map(s=>'  '+s),'}'].join('\n')
}
