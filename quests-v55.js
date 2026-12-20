// Both games use camera-space XY. The visible tile surface and gate crossing plane are z=0.
export function quests(T,scene,camera,spec,api){
 const dig=spec.kind==='dig', accent=spec.color||'#4cfafa', count=spec.count||(dig?1:10)
 const {sin,cos,PI}=Math, TAU=2*PI, clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 let seed=spec.seed>>>0,t=0,finished=false,score=0,previous={},lastHud
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const root=new T.Group()
 scene.add(root)
 scene.background=new T.Color(dig?'#0a1021':'#04061c')
 scene.fog=new T.Fog(scene.background,22,104)
 const sky=new T.HemisphereLight(0xffefcf,0x574786,1.7)
 const sun=new T.DirectionalLight(dig?0xffdfac:0xffb391,2.4)
 sun.position.set(-5,8,5)
 const rim=new T.DirectionalLight(accent,1.8);rim.position.set(4,-3,2)
 root.add(sky,sun,rim)
 const mats=new Map(),cube=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(1),crystal=new T.OctahedronGeometry()
 function material(c,lit){
   const key=c+':'+lit
   if(!mats.has(key))mats.set(key,lit?new T.MeshBasicMaterial({color:c,toneMapped:false,side:T.DoubleSide}):new T.MeshStandardMaterial({color:c,roughness:.65,flatShading:true,side:T.DoubleSide}))
   return mats.get(key)
 }
 function add(parent,obj,x=0,y=0,z=0){
   parent.add(obj);obj.position.set(x,y,z);return obj
 }
 function mesh(parent,g,c,x,y,z,w=1,h=w,d=w,lit=false){
   const a=add(parent,new T.Mesh(g,material(c,lit)),x,y,z)
   a.scale.set(w,h,d);return a
 }
 function batch(parent,g,parts,lit=false){
   const inst=add(parent,new T.InstancedMesh(g,material('#ffffff',lit),parts.length))
   const tmp=new T.Object3D()
   parts.forEach(([x,y,z,w,h,d,c,r=0],i)=>{
     tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.z=r;tmp.updateMatrix()
     inst.setMatrixAt(i,tmp.matrix);inst.setColorAt(i,new T.Color(c))
   })
   return inst
 }
 function hud(msg){
   const text=(dig?'Gems ':'Gates ')+score+'/'+count+'  ·  '+msg
   if(text!==lastHud){api.hud(text);lastHud=text}
 }
 function win(){
   if(finished)return
   finished=true;api.win()
 }
 let aspect,halfH,halfW
 function resize(){
   if(camera.aspect===aspect)return
   aspect=camera.aspect
   halfH=dig?Math.max(3.8,2.92/aspect):Math.max(4.3,4.46/aspect)
   halfW=aspect*halfH
   camera.rotation.set(0,0,0);camera.position.set(0,0,halfH/Math.tan(camera.fov*PI/360))
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 resize()
 // Background constellations and suspended particles.
 const stars=[],shades=[]
 for(let i=0;i<2200;i++){
   stars.push(rnd()*142-71,rnd()*92-46,-rnd()*67-8)
   shades.push(...new T.Color(['#caefff','#7fa9e8','#fdd5ac','#a395ff'][i%4]).toArray())
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(stars,3));geo.setAttribute('color',new T.Float32BufferAttribute(shades,3))
 const dust=add(root,new T.Points(geo,new T.PointsMaterial({size:1.6,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.78})))
 const particles=Array.from({length:48},()=>{const m=mesh(root,crystal,accent,0,0,0,.02,.02,.02,true);m.visible=false;return m})
 let head=0
 function burst(x,y,good){
   for(let i=0;i<(good?26:11);i++){
     const m=particles[head++%particles.length],a=rnd()*TAU,v=.7+2*rnd()
     m.visible=true;m.position.set(x,y,.2);m.material=material(good?(i%3?accent:'#fff7c3'):'#ff914f',true)
     m.userData={vx:v*cos(a),vy:v*sin(a),life:.36+rnd()*.33};m.rotation.z=a
   }
 }
 const rocks=[]
 for(let i=0;i<128;i++){
   const a=rnd()*TAU,r=6+rnd()*21,w=.2+rnd()**3*2
   rocks.push([r*cos(a)*1.6,r*sin(a),-rnd()*58-3,w,w*(1+rnd()),w*.7,['#524466','#495174','#79566f','#767095'][i%4],a])
 }
 batch(root,stone,rocks)
 let play,tap
 if(dig){
   const tiles=[],hidden=new Set()
   while(hidden.size<count)hidden.add(Math.floor(rnd()*25))
   const border=[]
   for(const s of [-1,1]){
     for(const [a,b,c] of [[2.6,.2,'#46344c'],[2.72,.04,'#ffc66a'],[2.53,.024,accent]]){
       border.push([s*a,0,-.14,b,5.46,.21,c],[0,s*a,-.14,5.46,b,.21,c])
     }
     for(const q of [-1,1])border.push([s*2.62,q*2.62,-.01,.27,.27,.21,'#edb45d',PI/4])
     for(let k=-2;k<=2;k++)border.push([s*2.615,k,0,.08,.08,.04,'#edb45d',PI/4],[k,s*2.615,0,.08,.08,.04,'#edb45d',PI/4])
   }
   batch(root,cube,border)
   const base=[]
   for(let i=0;i<25;i++){
     const x=i%5-2,y=2-Math.floor(i/5)
     const cell=add(root,new T.Group(),x,y)
     const block=add(cell,new T.Group())
     const layers=[[0,0,-.39,.974,.974,.71,'#7d4832'],[0,0,-.104,.962,.962,.17,'#d18a52']]
     for(let j=0;j<25;j++){
       const c=['#8cbd73','#669758','#6ba562','#78ac6c','#669b5f','#689451'][Math.floor(rnd()*6)]
       layers.push([(j%5-2)*.188,(Math.floor(j/5)-2)*.188,-.035,.188,.188,.06+rnd()*.016,c])
     }
     for(let j=0;j<6;j++){
       const px=rnd()*.7-.35,py=rnd()*.7-.35
       layers.push([px,py,.025,.076,.054,.042,j%2?'#c9d875':'#427257'])
       if(!j&&i%3===0){
         layers.push([px,py,.07,.034,.049,.1,'#457331'],[px,py,.113,.123,.123,.045,'#ffba56',PI/4],[px,py,.14,.05,.05,.015,'#fff3b8'])
       }
     }
     batch(block,cube,layers)
     for(let j=0;j<9;j++)base.push([x+(j%3-1)*.32,y+(Math.floor(j/3)-1)*.32,-.78,.32,.32,.12+rnd()*.22,['#50394a','#734538','#4a313c'][j%3]])
     const glint=mesh(cell,crystal,'#fffcbe',0,0,.17,.04,.13,.04,true)
     glint.visible=false
     tiles.push({x,y,block,cell,glint})
   }
   batch(root,cube,base)
   const cursor=add(root,new T.Group())
   const corners=[]
   for(const s of [-1,1])for(const q of [-1,1])corners.push([s*.42,q*.33,0,.055,.23,.03,'#fff5be'],[s*.33,q*.42,0,.23,.055,.03,'#fff5be'])
   batch(cursor,cube,corners,true)
   let index=12,hint=-1,repeat=0
   function focus(){cursor.position.set(tiles[index].x,tiles[index].y,.165)}
   function mine(){
     const b=tiles[index]
     if(b.mined)return
     b.mined=t+.00001;b.glint.visible=false
     const good=hidden.delete(index)
     burst(b.x,b.y,good)
     api.sound(good?'good':'hit')
     if(good){
       score++
       const jewel=add(b.cell,new T.Group())
       mesh(jewel,crystal,accent,0,0,0,.247,.365,.247,true)
       mesh(jewel,new T.TorusGeometry(.327,.018,5,20),'#ffdc80',0,0,0)
       mesh(jewel,crystal,'#ffffff',-.067,.105,.183,.034,.11,.042,true)
       b.jewel=jewel
       if(score===count){hud('Vault unearthed');win();return}
     }
     const dist=i=>Math.hypot(tiles[i].x-b.x,tiles[i].y-b.y)
     hint=[...hidden].sort((a,c)=>dist(a)-dist(c))[0]
     const dx=tiles[hint].x-b.x,dy=tiles[hint].y-b.y
     hud((dist(hint)<=1.5?'Hot':dist(hint)<3?'Warm':'Cold')+'  '+(dx>0?'→':dx<0?'←':'')+(dy>0?'↑':dy<0?'↓':'')+'  '+(Math.abs(dx)+Math.abs(dy))+' steps')
   }
   hud('Tap grass or move and press Space')
   focus()
   tap=(x,y)=>{
     const col=Math.floor(x+2.5),row=Math.floor(2.5-y)
     if(col<0||col>4||row<0||row>4)return
     index=col+row*5;focus();mine()
   }
   play=(dt,k)=>{
     const dx=+!!k.right-!!k.left,dy=+!!k.down-!!k.up
     repeat-=dt
     if((dx||dy)&&(repeat<=0||['right','left','up','down'].some(a=>k[a]&&!previous[a]))){
       index=clamp(index%5+dx,0,4)+5*clamp(Math.floor(index/5)+dy,0,4)
       focus();repeat=.187;api.sound('hit')
     }
     if(k.action&&!previous.action)mine()
     for(const [i,b] of tiles.entries()){
       if(b.mined){b.block.scale.setScalar(Math.max(.001,1-(t-b.mined)*5));b.block.visible=t-b.mined<.2}
       if(b.jewel){b.jewel.rotation.y=.7*sin(t*3+i);b.jewel.position.z=.15+.058*sin(4*t+i)}
       const f=Math.max(0,sin(t*2.55+i))
       b.glint.visible=!b.mined&&hidden.has(i)&&(f>.48||i===hint)
       b.glint.position.set(.218*sin(t+i),.217*cos(t*2+i),.163)
       b.glint.scale.set(.048*f,.135*f,.038)
     }
   }
 }else{
   const ship=add(root,new T.Group()),hull=add(ship,new T.Group())
   hull.rotation.x=.39
   mesh(hull,crystal,'#ceddfa',0,0,-.125,.235,.164,.84)
   mesh(hull,crystal,'#13506d',0,.108,-.12,.142,.163,.385)
   mesh(hull,crystal,accent,0,.183,-.146,.082,.105,.271,true)
   const jets=[]
   for(const s of [-1,1]){
     const g=new T.BufferGeometry()
     const a=[s*.06,.034,-.56],b=[s*.755,.06,.39],c=[s*.148,.092,.24],d=[s*.142,-.076,.214]
     g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...d,...b,...c,...d,...b,...a,...c,...d],3));g.computeVertexNormals()
     mesh(hull,g,'#f3af54',0,0,0)
     mesh(hull,crystal,'#485680',s*.288,.038,.142,.119,.101,.383)
     mesh(hull,crystal,accent,s*.288,.027,.456,.082,.074,.189,true)
     mesh(hull,crystal,'#ff6d44',s*.594,.123,.29,.069,.126,.272)
     const jet=mesh(hull,crystal,accent,s*.29,.024,.84,.033,.037,.49,true)
     jets.push(jet)
   }
   const planet=mesh(root,new T.SphereGeometry(10,40,32),'#7369d9',-22,12,-55)
   const orbit=mesh(planet,new T.TorusGeometry(15,.68,6,72),'#f5ad85',0,0,0)
   orbit.rotation.set(1.37,.11,.38)
   const streaks=Array.from({length:44},()=>{
     const a=rnd()*TAU,r=5.7+rnd()*13
     return mesh(root,cube,rnd()>.5?'#69b4d8':'#d6a8ea',r*cos(a),r*sin(a),-rnd()*48,.012,.012,1+rnd()*2,true)
   })
   const gate=add(root,new T.Group())
   const radius=1.31
   for(const [r,w,c] of [[radius+.115,.095,'#a15535'],[radius,.041,accent],[radius+.22,.019,'#ffe590']])
     mesh(gate,new T.TorusGeometry(r,w,7,64),c,0,0,0,1,1,1,c!== '#a15535')
   const dials=[]
   for(let i=0;i<40;i++){
     const a=i*TAU/40
     dials.push([1.441*sin(a),1.441*cos(a),0,.058,i%5?.144:.461,.223,i%5?'#ffb941':'#fffbd1',-a])
   }
   batch(gate,cube,dials,true)
   const target=add(root,new T.Group())
   for(let i=0;i<4;i++){
     const a=i*PI/2
     const chevron=mesh(target,crystal,'#fff8c0',.292*sin(a),.292*cos(a),0,.046,.114,.035,true)
     chevron.rotation.z=-a
   }
   let aim,tx,ty,phase=0,bank=0,pitch=0
   const duration=Math.min(spec.seconds*.76/count,2.48/spec.speed)
   const spawn=()=>{
     phase=0
     const angle=rnd()*TAU
     tx=2.45*sin(angle);ty=1.62*cos(angle)
     target.position.set(tx,ty,.005)
     gate.position.set(tx,ty,-16)
   }
   spawn()
   hud('Tap the crosshair or steer with arrows')
   tap=(x,y)=>{aim={x:clamp(x,-3.2,3.2),y:clamp(y,-2.2,2.2)}}
   play=(dt,k)=>{
     const vx=+!!k.right-!!k.left,vy=+!!k.up-!!k.down
     if(vx||vy)aim=null
     const p=ship.position,rate=8.2*dt
     const dx=aim?clamp(aim.x-p.x,-rate,rate):vx*rate,dy=aim?clamp(aim.y-p.y,-rate,rate):vy*rate
     const prev=p.clone()
     p.set(clamp(p.x+dx,-3.2,3.2),clamp(p.y+dy,-2.2,2.2),0)
     bank+=(-dx/rate*.62-bank)*dt*7;pitch+=(dy/rate*.36-pitch)*dt*7
     ship.rotation.set(pitch,bank*.4,bank)
     for(const jet of jets)jet.scale.z=.44+.125*sin(t*33)
     for(const m of streaks){m.position.z+=dt*16;if(m.position.z>3)m.position.z-=51}
     gate.rotation.z=t*.72;target.rotation.z=t*.57
     const old=phase
     phase+=dt/duration
     // Project the ring onto the same sightline as its destination from any camera distance.
     const z=-16*(1-phase),perspective=1-z/camera.position.z
     gate.position.set(tx*perspective,ty*perspective,z)
     if(phase>=1){
       const center=prev.lerp(p,(1-old)/(phase-old))
       const good=Math.hypot(center.x-tx,center.y-ty)<=radius-.115
       api.sound(good?'good':'bad');burst(tx,ty,good)
       if(good){score++;hud('Clean passage');if(score===count){win();return}}
       else hud('Missed! Aim at the next crosshair')
       spawn()
       phase=old+dt/duration-1
     }
   }
 }
 return {
   tick(dt,k){
     if(finished)return
     resize();t+=dt;dust.rotation.z=t*.009
     play(dt,k);previous={...k}
     for(const p of particles)if(p.visible){
       const a=p.userData;a.life-=dt;p.visible=a.life>0
       p.position.x+=a.vx*dt;p.position.y+=a.vy*dt;p.position.z+=dt*1.3
       if(dig)a.vy-=dt*4
       p.scale.setScalar(Math.max(.0001,a.life*.103));p.rotation.y+=dt*5
     }
   },
   pointer(u,v){if(!finished){resize();tap((u*2-1)*halfW,(1-v*2)*halfH)}},
   dispose(){finished=true}
 }
}
