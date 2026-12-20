// The lantern courier and her little mechanical worlds. All distances in world
// units. The caller owns the fixed clock, end screen, timer and scene disposal.
export function arcade(T,scene,camera,spec,api) {
 let seed=spec.seed>>>0
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const {sin,cos,PI,hypot}=Math, TAU=PI*2, maze=spec.kind==='maze'
 const count=spec.count, speed=spec.speed
 const ink='#18182f',steel='#334166',mint='#8effc7',coral='#ff5646',ivory='#fff4cf',gold='#ffbc39',bronze='#ac5727'
 const hue=new T.Color(spec.color).lerp(new T.Color(maze?'#39d9ce':'#ffd185'),.41)
 const geometry={
  brick:new T.BoxGeometry(),bulb:new T.SphereGeometry(.5,12,8),rock:new T.DodecahedronGeometry(.5),
  cone:new T.ConeGeometry(.5,1,7),drum:new T.CylinderGeometry(.5,.5,1,10),cut:new T.OctahedronGeometry(.5),
  hoop:new T.TorusGeometry(.5,.045,6,36),leaf:new T.IcosahedronGeometry(.5)
 }
 const basic=new T.MeshBasicMaterial({toneMapped:false})
 const surface=new T.MeshLambertMaterial({flatShading:true})
 function group(parent=scene){
  const g=new T.Group()
  parent.add(g);return g
 }
 // Bake the static shapes into instance buffers. Reuse these buffers for
 // repeated props and keep the animated characters in local coordinates.
 function kit(target=scene){
  const bins={},obj=new T.Object3D()
  function add(name,c,x,y,z,w,h=w,d=w,rz=0,rx=0,ry=0,glow=false){
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz)
   obj.updateMatrix()
   const key=name+(glow?'*':'')
   const bin=bins[key]??={name,glow,ms:[],cs:[]}
   bin.ms.push(obj.matrix.clone());bin.cs.push(new T.Color(c))
  }
  function finish(){
   for(const {name,glow,ms,cs} of Object.values(bins)){
    const m=new T.InstancedMesh(geometry[name],glow?basic:surface,ms.length)
    for(let i=0;i<ms.length;i++){m.setMatrixAt(i,ms[i]);m.setColorAt(i,cs[i])}
    m.computeBoundingSphere()
    target.add(m)
   }
  }
  return {add,finish}
 }
 const land=kit(), add=land.add
 const key=new T.DirectionalLight('#fff0cf',2.15)
 key.position.set(-7,11,6)
 scene.add(key,new T.HemisphereLight('#e4f3ff',maze?'#796b9a':'#ed9d91',1.9))
 const rim=new T.DirectionalLight(hue,1.35)
 rim.position.set(4,2,-7);scene.add(rim)
 const hare=group(),body=group(hare),skin=kit(body),a=skin.add
 // White hare, oversized hood, tiny gold goggles and a forked red scarf.
 a('bulb',coral,0,.4,0,.55,.64,.52)
 a('bulb',ivory,0,.33,.15,.4,.38,.32)
 a('bulb',ivory,0,.38,-.27,.31)
 a('bulb',ivory,0,.8,0,.74,.65,.64)
 a('bulb',ink,0,.795,.18,.65,.47,.41)
 a('bulb',gold,0,.712,.4,.085,.06,.052)
 a('bulb',coral,0,.556,.008,.72,.155,.62)
 a('cut',gold,0,.529,.351,.114,.174,.08)
 for(const sign of [-1,1]){
  a('bulb',ivory,sign*.158,1.173,-.034,.215,.67,.185,-sign*.17)
  a('bulb','#f89b85',sign*.165,1.171,.011,.12,.478,.138,-sign*.17)
  a('bulb',gold,sign*.142,.823,.357,.112,.176,.052,0,0,0,true)
  a('bulb','#ffffff',sign*.143,.85,.393,.053,.06,.029,0,0,0,true)
  a('bulb',coral,sign*.278,.387,.093,.147,.262,.175,sign*.35)
  a('bulb',ink,sign*.163,.088,.024,.217,.182,.341)
  a('cut',coral,sign*.089,.58,-.48,.177,.16,.956,0,sign*.143)
 }
 skin.finish()
 const stars=[],scratch=new T.Object3D()
 const starPath=new T.Shape()
 for(let i=0;i<=10;i++){
  const r=i%2?.16:.326,angle=i*PI/5+PI/2
  starPath[i?'lineTo':'moveTo'](cos(angle)*r,sin(angle)*r)
 }
 const crystal=maze?new T.OctahedronGeometry(.256):new T.ExtrudeGeometry(starPath,{depth:.075,bevelSegments:1,bevelThickness:.038,bevelSize:.026})
 const prizes=new T.InstancedMesh(crystal,new T.MeshLambertMaterial({color:gold,emissive:'#fe7a10',flatShading:true}),count)
 const auras=new T.InstancedMesh(geometry.hoop,new T.MeshBasicMaterial({color:'#ffe486',toneMapped:false}),count)
 for(const m of [prizes,auras]){m.frustumCulled=false;scene.add(m)}
 const bits=new T.InstancedMesh(geometry.cut,basic,64),debris=[]
 bits.frustumCulled=false;scene.add(bits)
 function pop(x,y,z,color,n=12){
  for(let j=0;j<n;j++){
   const q=rand()*TAU,w=1+3*rand()
   debris.push({x,y,z,vx:w*cos(q),vy:2+rand()*3,vz:w*sin(q),life:.36+rand()*.28,color:new T.Color(color)})
  }
  if(debris.length>64)debris.splice(0,debris.length-64)
 }
 let now=0,done=false,total=0,lastHUD='',bounce=0,prevAction=false
 const hud=s=>{if(s!==lastHUD){lastHUD=s;api.hud(s)}}
 function end(why){
  if(done)return
  done=true
  if(why)api.lose(why)
  else api.win()
 }
 function gather(j){
  const q=stars[j]
  if(!q||q.gone)return
  q.gone=true;total++;pop(q.x,q.y,q.z,gold);api.sound('good')
 }
 function pulse(){
  let n=0
  for(const q of stars){
   if(q.gone)continue
   scratch.position.set(q.x,q.y+.075*sin(now*4+q.x),q.z)
   scratch.rotation.set(0,now*2.5+q.x,0);scratch.scale.setScalar(1);scratch.updateMatrix()
   prizes.setMatrixAt(n,scratch.matrix)
   scratch.rotation.set(maze?-1.03:0,0,0)
   scratch.scale.setScalar((maze?.601:.894)+sin(now*5+q.x)*.043);scratch.updateMatrix()
   auras.setMatrixAt(n++,scratch.matrix)
  }
  for(const m of [prizes,auras]){m.count=n;m.instanceMatrix.needsUpdate=true}
 }
 function animate(dt){
  for(let j=debris.length-1;j>=0;j--){
   const b=debris[j]
   b.life-=dt
   if(b.life<=0){debris.splice(j,1);continue}
   b.x+=b.vx*dt;b.z+=b.vz*dt;b.y+=b.vy*dt;b.vy-=12*dt
   scratch.position.set(b.x,b.y,b.z);scratch.rotation.set(now*3,b.vy,now*8)
   scratch.scale.set(b.life*.3,b.life*.57,b.life*.3);scratch.updateMatrix()
   bits.setMatrixAt(j,scratch.matrix);bits.setColorAt(j,b.color)
  }
  bits.count=debris.length;bits.instanceMatrix.needsUpdate=true
  if(bits.instanceColor)bits.instanceColor.needsUpdate=true
 }
 // Floating brass cloister. Every alternate row is a promenade with random
 // connecting openings, so no seed can isolate a spark from the player.
 function clockMaze(){
  scene.background=new T.Color('#111429')
  scene.fog=new T.FogExp2('#151432',.012)
  const span=1.35,cols=13,rows=9,n=rows*cols
  const X=i=>((i%cols)-6)*span,Z=i=>(Math.floor(i/cols)-4)*span
  const floor=Array.from({length:n},(_,i)=>{
   const x=i%cols,y=Math.floor(i/cols)
   return !x||x===cols-1||!(y%2)||x%4===2&&rand()<.69||x===4||x===8
  })
  const start=n-cols
  const near=i=>[-cols,cols,-1,1].map(d=>i+d).filter(j=>floor[j]&&Math.abs(j%cols-i%cols)<=1)
  function path(from,to){
   if(from===to)return []
   const prev=new Map([[from,null]]),queue=[from]
   for(let a=0;a<queue.length;a++){
    const u=queue[a]
    for(const v of near(u)){
     if(prev.has(v))continue
     prev.set(v,u)
     if(v===to){
      const result=[]
      for(let b=v;b!==from;b=prev.get(b))result.unshift(b)
      return result
     }
     queue.push(v)
    }
   }
   return []
  }
  const order=[]
  for(let y=8;y>=0;y-=2)for(let a=0;a<cols;a++)order.push(y*cols+(y%4?12-a:a))
  // Keep an introductory spark next to spawn, distribute the rest across lanes.
  for(let i=0;i<count;i++){
   const tile=order[1+Math.round(i*63/(count-1))]
   stars.push({x:X(tile),y:.397,z:Z(tile),tile})
  }
  add('brick','#121932',0,-.71,0,18.38,1.21,13.03)
  add('brick','#eba14f',0,-.22,0,18.34,.125,13.02)
  add('brick','#222447',0,-.09,0,18.25,.15,12.91)
  for(let i=0;i<n;i++){
   const x=X(i),z=Z(i)
   add('brick',i%2?'#324262':'#374767',x,-.064,z,1.318,.126,1.318)
   if(floor[i]){
    if(i%2===0)add('brick','#485678',x,.002,z,.27,.007,.27,0,0,PI/4)
    continue
   }
   add('brick',ink,x,.445,z,1.36,.89,1.27)
   add('brick','#1e7185',x,.871,z,1.322,.211,1.275)
   add('brick',hue,x,.979,z,1.303,.045,1.257,0,0,0,true)
   add('brick','#1f465e',x,1.016,z,1.174,.067,1.13)
   add('brick','#295970',x,1.063,z,.675,.04,.675,0,0,PI/4)
   add('brick',hue,x,1.086,z,.198,.024,.198,0,0,PI/4,true)
  }
  for(const sign of [-1,1]){
   for(let i=-6;i<=6;i++){
    add('brick',steel,span*i,.13,6.31*sign,1.305,.28,.37)
    add('brick',bronze,span*i,.291,6.31*sign,1.305,.068,.355)
   }
   for(let i=-4;i<=4;i++){
    add('brick',steel,8.976*sign,.15,span*i,.36,.32,1.318)
    add('brick',bronze,8.976*sign,.311,span*i,.375,.067,1.305)
   }
   for(const z of [-6.26,0,6.26]){
    const x=8.97*sign
    add('drum',ink,x,-.51,z,.858,2.012,.858)
    add('drum',bronze,x,.5,z,.79,.17,.79)
    add('cut',mint,x,.84,z,.352,.924,.352,0,0,0,true)
    add('cone','#454768',x,-2.43,z,.79,1.98,.79,PI)
   }
  }
  // Faint orbital rings and drifting rubble below the palace.
  for(let i=0;i<6;i++){
   const size=18+i*2.5
   add('hoop','#2c2b54',0,-5.9-i*1.7,0,size,size,.21,0,PI/2,0,true)
  }
  for(let i=0;i<320;i++){
   const q=rand()*TAU,r=8+rand()*21
   add('leaf',i%11===0?mint:'#373459',cos(q)*r,-2.2-rand()*9,sin(q)*r,.12+rand()*.38,.2+rand()*.45,.17+rand()*.24,q)
  }
  function scarab(i){
   const root=group(),kitten=kit(root),m=kitten.add
   m('bulb','#681441',0,.389,0,.91,.69,1.012)
   for(const s of [-1,1]){
    m('bulb','#ff306e',s*.2,.54,-.11,.41,.524,.808,-s*.16)
    m('cone','#f9c752',s*.305,.65,.326,.198,.546,.198,-s*.66,.66)
    m('bulb','#fffac2',s*.157,.53,.445,.174,.162,.218,0,0,0,true)
    for(let j=-1;j<=1;j++)m('brick','#cc4269',s*.455,.237,j*.327,.328,.147,.147,-s*.553)
   }
   m('cut','#fff9de',0,.836,-.155,.172,.1,.341)
   kitten.finish()
   root.position.set(X(i),0,Z(i))
   return {root,home:i,tile:i,to:i,stun:0}
  }
  const enemies=[scarab(cols-1),scarab(0)]
  if(count>19)enemies.push(scarab(4*cols+8))
  const hero={root:hare,tile:start,to:start}
  hare.position.set(X(start),0,Z(start));hare.rotation.x=-.22
  const wave=new T.Mesh(new T.TorusGeometry(1,.031,5,64),new T.MeshBasicMaterial({color:mint,transparent:true,depthWrite:false}))
  wave.rotation.x=PI/2;wave.visible=false;scene.add(wave)
  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),point=new T.Vector3()
  const aim=new T.Mesh(new T.TorusGeometry(.45,.05,6,24),new T.MeshBasicMaterial({color:'#ffffda'}))
  aim.rotation.x=PI/2;aim.visible=false;scene.add(aim)
  let route=[],queued=0,queueTime=0,shield=2.4,cooldown=0,hearts=4,pressed=false,aspect
  const pace=Math.max(5.9,Math.min(8.8,6.4*speed))
  function cameraFit(){
   if(aspect===camera.aspect)return
   aspect=camera.aspect
   const d=Math.max(24,24/aspect)
   camera.fov=43
   camera.position.set(0,d*.91,d*.415)
   camera.lookAt(0,0,.35)
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
  cameraFit()
  function move(who,length,choose){
   let moving=false
   while(length>1e-6){
    if(who.to===who.tile)who.to=choose()
    if(who.to===who.tile)break
    const p=who.root.position,dx=X(who.to)-p.x,dz=Z(who.to)-p.z,dist=hypot(dx,dz)
    const go=Math.min(dist,length)
    who.root.rotation.y=Math.atan2(dx,dz)
    if(dist>0){p.x+=dx*go/dist;p.z+=dz*go/dist}
    length-=go;moving=true
    if(dist<=go){who.tile=who.to;p.x=X(who.tile);p.z=Z(who.tile)}
   }
   return moving
  }
  function shock(){
   if(cooldown>0)return
   cooldown=2.8;wave.position.copy(hare.position);wave.position.y=.31
   api.sound('hit')
   for(const e of enemies)if(e.root.position.distanceTo(hare.position)<5.25){
    e.stun=2;pop(e.root.position.x,.6,e.root.position.z,mint)
   }
  }
  function tick(dt,keys){
   cameraFit()
   shield=Math.max(0,shield-dt);cooldown=Math.max(0,cooldown-dt)
   if(pressed||keys.action&&!prevAction)shock()
   pressed=false;prevAction=!!keys.action
   const w=(2.8-cooldown)/.45
   wave.visible=w<1;wave.scale.setScalar(Math.max(.01,5.25*w));wave.material.opacity=Math.max(0,1-w)
   const desired=keys.up?-cols:keys.down?cols:keys.left?-1:keys.right?1:0
   queueTime-=dt
   if(desired){queued=desired;queueTime=.165;route=[]}
   if(queueTime<0)queued=0
   const moving=move(hero,pace*dt,()=>{
    if(queued&&near(hero.tile).includes(hero.tile+queued)){
     const to=hero.tile+queued
     if(!desired)queued=0
     return to
    }
    return route.shift()??hero.tile
   })
   aim.visible=!!route.length
   if(aim.visible)aim.position.set(X(route.at(-1)),.12,Z(route.at(-1)))
   body.position.y=moving?Math.abs(sin(now*15))*.168:sin(now*2.9)*.027
   body.rotation.x=-.38
   body.visible=!shield||sin(now*24)>-.63
   const player=hare.position
   for(let j=0;j<stars.length;j++){
    const q=stars[j]
    if(!q.gone&&hypot(q.x-player.x,q.z-player.z)<.492)gather(j)
   }
   if(total===count){hud('Sparks '+total+'/'+count+'  ·  '+ '♥'.repeat(hearts));end();return}
   for(const [j,e] of enemies.entries()){
    e.stun=Math.max(0,e.stun-dt)
    const stunned=e.stun>0
    e.root.rotation.z=stunned?sin(now*20)*.41:0
    e.root.scale.y=stunned?.32:1
    e.root.position.y=stunned?0:.095+.084*sin(now*8+j)
    if(stunned||now<1.75)continue
    move(e,pace*(.38+j*.042)*dt,()=>{
     const goal=j===1&&hero.to!==hero.tile?hero.to:hero.tile
     return path(e.tile,goal)[0]??e.tile
    })
    if(!shield&&player.distanceTo(e.root.position)<.832){
     api.sound('bad');hearts--;shield=2.3
     pop(player.x,.6,player.z,coral,22)
     if(!hearts){end('Caught by the scarabs. Send a pulse before they reach you.');return}
     e.tile=e.to=e.home;e.root.position.set(X(e.tile),0,Z(e.tile))
    }
   }
   hud('Sparks '+total+'/'+count+'  ·  '+ '♥'.repeat(hearts)+'  ·  '+(cooldown?'Pulse '+cooldown.toFixed(1)+'s':'Pulse ready'))
  }
  function pointer(u,v){
   ray.setFromCamera(new T.Vector2(u*2-1,1-v*2),camera)
   if(!ray.ray.intersectPlane(plane,point))return
   if(point.distanceTo(hare.position)<1){pressed=true;return}
   const x=Math.round(point.x/span)+6,y=Math.round(point.z/span)+4
   if(x<0||x>=cols||y<0||y>=rows)return
   const end=x+y*cols
   if(floor[end]){route=path(hero.to,end);queued=0}
  }
  return {tick,pointer}
 }
 function lanternRun(){
  const pace=Math.max(5.8,Math.min(6.5,6.05*speed))
  const platforms=[],spikes=[]
  const quota=Math.ceil(count*.5)
  scene.background=new T.Color('#f8ba87')
  scene.fog=new T.FogExp2('#ffc997',.027)
  const skyGeo=new T.PlaneGeometry(250,120,1,24),attr=skyGeo.attributes.position
  const tints=[],blue=new T.Color('#5751c0'),skyline=new T.Color('#ffc587')
  for(let i=0;i<attr.count;i++){
   const c=skyline.clone().lerp(blue,Math.min(1,Math.max(0,(attr.getY(i)+1)/22)))
   tints.push(c.r,c.g,c.b)
  }
  skyGeo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  const sky=new T.Mesh(skyGeo,new T.MeshBasicMaterial({vertexColors:true,fog:false}))
  sky.position.set(43,0,-38);scene.add(sky)
  const sun=group(),disc=new T.Mesh(new T.CircleGeometry(4.13,48),new T.MeshBasicMaterial({color:'#fff5c0',fog:false,toneMapped:false}))
  sun.add(disc)
  for(let k=0;k<3;k++){
   const ring=new T.Mesh(new T.TorusGeometry(4.5+k*.52,.031,6,72),new T.MeshBasicMaterial({color:'#ffeeb9',fog:false}))
   sun.add(ring)
  }
  scene.add(sun)
  function flower(x,y,z,color,size){
   add('drum','#316452',x,y+.19*size,z,.053*size,.421*size,.053*size)
   for(let i=0;i<4;i++)add('leaf',color,x+.114*size*cos(i*PI/2),y+(.43+.114*sin(i*PI/2))*size,z,.24*size,.238*size,.141*size)
   add('bulb',gold,x,y+.43*size,z+.076*size,.159*size)
  }
  let at=-2,alt=.05
  for(let i=0;i<=count;i++){
   const last=i===count,w=i===0?6.3:last?5.5:5.7+rand()*.67
   const center=at+w/2,shade=i%2?'#a55570':'#9b4857'
   if(i>0)alt=.58*sin(i*1.42)+.16
   platforms.push({min:at,max:at+w,y:alt})
   add('brick',shade,center,alt-.71,0,w-.095,1.18,2.77)
   add('brick','#713a5c',center,alt-1.41,0,w-.491,.564,2.51)
   add('brick','#d0893a',center,alt-.315,0,w,.201,2.94)
   add('brick','#27a879',center,alt-.12,0,w,.24,3.01)
   add('brick','#87e562',center,alt-.047,0,w,.094,3.08)
   for(let k=0;k<Math.floor(w);k++){
    const x=at+.5+k
    add('leaf','#672b58',x,alt-1.412,0,1.375,1.3+rand()*1.928,2.417,k*.218)
    add('brick','#d77b52',x,alt-.692,1.393,.731,.321,.09)
    add('cut',gold,x,alt-.702,1.456,.21,.262,.05)
    for(let j=0;j<3;j++)add('leaf','#25895e',x+.27*(j-1),alt-.21-rand()*.16,1.472,.323,.441,.198,rand()-.5)
    flower(x,alt,-1.03,k%2?'#fb4a74':'#ffe392',.66+rand()*.673)
    for(let v=0;v<3;v++)add('cone','#89c842',x+rand()*.39,alt+.095,-.939,.153,.302,.158,rand()-.5)
   }
   if(!last){
    const obstacle=i>0&&i%3===2
    if(obstacle){
     spikes.push({x:center+.48,y:alt})
     add('brick',ink,center+.48,alt+.062,0,1.24,.124,1.76)
     for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j++){
      const x=center+.48+k*.389,z=j*.57
      add('cone','#c11946',x,alt+.431,z,.44,.755,.445)
      add('cone','#ff8091',x,alt+.703,z,.157,.261,.157)
     }
    }
    stars.push({x:i?center+(obstacle?.48:0):1.95,y:alt+(obstacle?2.02:1.035),z:0})
   }
   at+=w+1.4+rand()*.68
  }
  const final=platforms.at(-1),goal=final.min+2.81
  // Tori, suspended rings and pennants form the sun gate.
  const arch=group()
  arch.position.set(goal,final.y+1.615,-.53)
  for(const side of [-1,1]){
   const x=goal+side*1.603
   add('drum',ink,x,final.y+1.184,-.68,.384,2.354,.389)
   add('drum',gold,x,final.y+2.31,-.68,.571,.25,.57)
   add('cut',gold,x,final.y+2.882,-.68,.4,.958,.4)
   add('brick','#c52e54',x,final.y+1.617,-.379,.547,1.036,.101)
  }
  const lock=new T.MeshBasicMaterial({color:'#ff9226'})
  for(let i=0;i<3;i++)arch.add(new T.Mesh(new T.TorusGeometry(1.08+i*.162,i===0?.094:.035,7,40),lock))
  const runes=kit(arch)
  for(let i=0;i<12;i++)runes.add('cut',ivory,1.21*cos(i*PI/6),1.21*sin(i*PI/6),.1,.21,.34,.16,i*PI/6+PI/2)
  runes.finish()
  for(let i=0;i<36;i++){
   const x=i*4-19,y=-5+rand()*3,z=-10-rand()*18
   add('cone',i%2?'#745bb1':'#b45c94',x,y,z,12,8+rand()*16,10,rand()*.17)
   if(i%2){
    const h=rand()*7+2
    add('drum','#87517d',x,h*.5-4,z+2,2.4,h+6,2.4)
    for(let j=0;j<3;j++)add('cone','#643564',x,h-1+j*.93,z+2,4.457-j*.918,1.59,4.457-j*.918)
    add('drum',gold,x,h+1,z+2,.14,4,.14)
    for(let b=0;b<4;b++)add('brick','#ffcf62',x,h-2-b*.85,z+3.186,.236,.471,.172)
   }
   const cy=3+rand()*7
   for(let k=0;k<5;k++)add('bulb','#ffd6ae',x+k*1.41,cy+rand()*.48,z-3,4,rand()*1.22+.54,2.3)
  }
  for(let i=0;i<26;i++){
   const x=i*5.22-12,z=-5.58-rand()*3,h=1+rand()*3,y=h-2.112
   add('rock','#653661',x,-3.781,z,5.1,4,3.765)
   add('drum','#71454b',x,y-h*.5,z,.272,h,.27)
   for(let k=0;k<6;k++){
    const a=k*TAU/6
    add('rock',k%2?'#d64265':'#fb7365',x+cos(a),y+rand()*.85,z+sin(a),1.916,1.533,1.6)
   }
   add('leaf','#ffb657',x,y+.962,z,1.98,1.37,1.77)
  }
  const shade=new T.Mesh(new T.CircleGeometry(.421,12),new T.MeshBasicMaterial({color:ink,transparent:true,opacity:.279,depthWrite:false}))
  shade.rotation.x=-PI/2;scene.add(shade)
  let x=0,y=platforms[0].y,vy=0,safe=0,floor=0,facing=1,jumps=0,grace=.107,queued=0,auto=false,hitTime=0,camX=0,prev=false,tip=0
  function follow(){
   const d=Math.max(12.13,11.45/camera.aspect),f=Math.min(5.212,3.22*camera.aspect)
   camera.fov=40;camera.position.set(camX+f,3.33+d*.08,d)
   camera.lookAt(camX+f,1.655,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   sun.position.set(camX+f+(d+31)*.19,6.89,-31)
  }
  function restart(){
   if(hitTime>0)return
   api.sound('bad');pop(x,y+.35,0,coral)
   x=platforms[safe].min+.73;y=platforms[safe].y
   floor=safe;vy=0;jumps=0;grace=.107;hitTime=.55
   auto=false;queued=0
  }
  function tick(dt,keys){
   if(keys.left||keys.right)auto=false
   const dir=(keys.right||auto?1:0)-(keys.left?1:0)
   if(dir)facing=dir
   const jump=!!(keys.action||keys.up)
   if(jump&&!prev)queued=.135
   prev=jump
   hitTime=Math.max(0,hitTime-dt);tip=Math.max(0,tip-dt)
   if(queued>0&&(grace>0||jumps<2)){
    jumps=grace>0?1:jumps+1
    queued=0;grace=0;floor=-1;vy=9.39
    api.sound('hit');pop(x,y+.128,0,jumps===1?ivory:hue,7)
   }
   queued=Math.max(0,queued-dt)
   grace=Math.max(0,grace-dt)
   const oldX=x,oldY=y
   if(hitTime<.224)x=Math.max(-1.74,Math.min(final.max-.21,x+dir*pace*dt))
   vy-=21.17*dt;y+=vy*dt
   floor=-1
   if(vy<0)for(let i=0;i<platforms.length;i++){
    const p=platforms[i]
    if(oldY<p.y||y>p.y)continue
    const fraction=(oldY-p.y)/(oldY-y)
    const touch=oldX+(x-oldX)*fraction
    if(touch<p.min-.146||touch>p.max+.146||x<p.min-.146||x>p.max+.146)continue
    if(vy< -4){bounce=.122;pop(x,p.y+.066,0,ivory,5)}
    floor=safe=i;jumps=0;grace=.107;vy=0;y=p.y;break
   }
   if(!grace&&!jumps)jumps=1
   if(y< -3.688)restart()
   for(const s of spikes)if(Math.abs(s.x-x)<.658&&y<s.y+.695&&y+1.18>s.y)restart()
   for(let i=0;i<stars.length;i++){
    const q=stars[i]
    if(!q.gone&&hypot(x-q.x,y+.682-q.y)<1.048)gather(i)
   }
   lock.color.set(total>=quota?mint:coral)
   arch.rotation.z=now*.547
   if(x>=goal-.862&&floor===count){
    if(total>=quota){hud('Stars '+total+'/'+count+'  ·  Through the gate');end();return}
    tip=2
   }
   // Shadow marks the true floor directly under the hare, including in flight.
   const beneath=platforms.find(p=>p.min<=x&&x<=p.max&&p.y<=y)
   shade.visible=!!beneath
   if(beneath)shade.position.set(x,beneath.y+.011,0)
   camX+=(x-camX)*(1-Math.exp(-dt*10))
   follow()
   bounce=Math.max(0,bounce-dt)
   body.scale.set(1+bounce,1-bounce*1.51,1+bounce)
   body.position.y=floor!==-1&&dir?Math.abs(sin(now*16))*.136:0
   body.rotation.x=floor===-1?-vy*.028:dir?.123:0
   hare.rotation.y=facing*1.114
   hare.position.set(x,y,0)
   hud(tip?'Gate shut · return for '+(quota-total)+' stars':'Stars '+total+'/'+count+'  ·  '+(total>=quota?'Gate open':quota+' to open gate')+(auto?'  ·  Auto-run':''))
  }
  follow()
  return {tick,pointer(){auto=true;queued=.14}}
 }
 const play=maze?clockMaze():lanternRun()
 land.finish()
 pulse()
 bits.count=0
 play.tick(0,{})
 return {
  tick(dt,keys){
   if(done||dt<=0)return
   now+=dt
   play.tick(dt,keys)
   pulse();animate(dt)
  },
  pointer(u,v){if(!done)play.pointer(u,v)},
  dispose(){done=true}
 }
}
