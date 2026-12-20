// The horizon is painted once per realm. Solid masonry, lights and towers are
// built in world space, so their silhouettes separate as the player walks.
const palettes=[
 ['#040821','#0e3856','#51bcb9','#b0f6ff','#132a41','#39394e','#78655d','#26656c','#ffac54'],
 ['#130818','#772234','#ff9b4b','#ffcb57','#391c29','#593438','#ae6242','#832b1c','#ff652b'],
 ['#090621','#442e79','#b795ef','#ffd2fe','#231938','#464068','#9872ae','#5f2770','#ffbe63'],
 ['#031c28','#11606b','#f1d996','#fffbe0','#14373c','#3e5851','#8e9069','#196751','#9dfbd5'],
 ['#1b0716','#7e1832','#ffb64e','#ff9142','#2e1028','#593139','#a45e3b','#980c30','#ff842e']
]
const PI=Math.PI,TAU=PI*2,{sin,cos}=Math
function paintSky(T,p,index,rnd){
 const c=document.createElement('canvas')
 c.width=3072;c.height=1536
 const g=c.getContext('2d'),w=c.width,h=c.height
 const grad=g.createLinearGradient(0,0,0,h)
 for(const [at,col] of [[0,p[0]],[.23,p[0]],[.385,p[1]],[.5,p[2]],[.55,p[1]],[.67,p[0]],[1,p[0]]])grad.addColorStop(at,col)
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 function disc(x,y,r,col){
  g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
 }
 function haze(x,y,r,col){
  const a=g.createRadialGradient(x,y,0,x,y,r)
  a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00')
  disc(x,y,r,a)
 }
 for(let i=0;i<260;i++){
  const x=rnd()*w,y=(.25+rnd()*.24)*h
  g.save();g.translate(x,y);g.scale(1,.1+rnd()*.25)
  haze(0,0,50+260*rnd(),(i%3?p[2]:p[0])+(i%3?'10':'38'))
  g.restore()
 }
 for(let i=0;i<1800;i++){
  const x=rnd()*w,y=rnd()*h*.47,r=.18+rnd()**6*1.5
  disc(x,y,r,'#fff8dbcd')
  if(r>1.45){haze(x,y,11,p[3]+'90');g.fillStyle='#fffffbaa';g.fillRect(x-4,y-.34,8,.68);g.fillRect(x-.34,y-6,.68,12)}
 }
 const mx=w*.5+175,my=h*.5-143,mr=index===4?68:48
 haze(mx,my,205,p[3]+'bc')
 for(let k=1;k<=3;k++){
  g.strokeStyle=p[3]+'68';g.lineWidth=k===3?1.3:.65
  g.beginPath();g.arc(mx,my,mr+6*k,0,TAU);g.stroke()
 }
 disc(mx,my,mr,p[3])
 if(index===4)disc(mx,my,mr-4,p[0])
 else{
  g.save();g.clip()
  for(let i=0;i<140;i++)disc(mx+(rnd()-.5)*mr*2,my+(rnd()-.5)*mr*2,2+rnd()*9,p[1]+'10')
  g.restore()
 }
 for(let i=0;i<85;i++){
  g.save()
  g.translate(w*rnd(),h*(.39+.09*rnd()));g.scale(1,.045)
  haze(0,0,80+130*rnd(),i%2?p[0]+'58':p[3]+'68')
  g.restore()
 }
 for(let j=0;j<4;j++){
  g.beginPath();g.moveTo(0,h)
  let height=0
  for(let x=0;x<=w;x+=6){
   height=.82*height+26*(rnd()-.5)
   g.lineTo(x,738+20*j-28*sin(x*.015+j*6)-19*cos(x*.036+j)+height)
  }
  g.lineTo(w,h);g.fillStyle=p[4]+['46','65','a8','db'][j];g.fill()
 }
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=T.RepeatWrapping
 return tex
}

export function world(T,scene,level,seed){
 let s=seed|0
 const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
 const p=palettes[level],group=new T.Group()
 group.name='Evolving cloister'
 scene.add(group)
 scene.fog=new T.FogExp2(p[1],.021)
 scene.background=new T.Color(p[1])
 const sky=new T.Mesh(new T.SphereGeometry(72,60,30,PI/2),new T.MeshBasicMaterial({side:T.BackSide,map:paintSky(T,p,level,rnd),fog:false,depthWrite:false,toneMapped:false}))
 sky.renderOrder=-10
 group.add(sky)
 const bronze='#ac7844',gilt='#fdc769',fire=p[8],sun=p[3],dark=p[4],rock=p[5],edge=p[6],cloth=p[7]
 const shapes={
  block:new T.BoxGeometry(),
  shaft:new T.CylinderGeometry(.5,.5,1,10),
  cap:new T.CylinderGeometry(.35,.5,1,8),
  peak:new T.ConeGeometry(.5,1,8),
  jewel:new T.OctahedronGeometry(.5),
  hoop:new T.TorusGeometry(.5,.012,5,48),
  leaf:new T.IcosahedronGeometry(.5,0)
 }
 const batches={},obj=new T.Object3D(),anchor=new T.Object3D()
 const lit=new T.MeshLambertMaterial({emissive:0x10101b,flatShading:true})
 const bright=new T.MeshBasicMaterial({toneMapped:false})
 const identity=()=>{anchor.rotation.set(0,0,0);anchor.position.set(0,0,0);anchor.updateMatrix()}
 function place(shape,x,y,z,a,b,d,c,rz=0,rx=0,ry=0,glow=false){
  obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(a,b,d)
  obj.updateMatrix()
  const key=shape+(glow?'*':'')
  const batch=batches[key]??={shape,glow,matrices:[],colors:[]}
  batch.matrices.push(obj.matrix.clone().premultiply(anchor.matrix))
  batch.colors.push(new T.Color(c))
 }
 const box=(...a)=>place('block',...a)
 const rod=(...a)=>place('shaft',...a)
 const ray=(x,y,z,w,h,d,c,r=0)=>place('block',x,y,z,w,h,d,c,r,0,0,true)
 const gem=(x,y,z,w,h,c)=>place('jewel',x,y,z,w,h,w,c,0,0,0,true)
 const hoop=(x,y,z,size,c)=>place('hoop',x,y,z,size,size,size,c,0,0,0,true)
 const glows=[],flames=[]
 function halo(x,y,z,r,c,hot=false){
  const pt=new T.Vector3(x,y,z).applyMatrix4(anchor.matrix)
  glows.push({pt,r,c})
  if(hot)flames.push(pt)
 }
 function lamp(x,y,z,size){
  const a=size
  place('cap',x,y-.22*a,z,.47*a,.2*a,.47*a,bronze,PI)
  rod(x,y-.126*a,z,.55*a,.045*a,.55*a,gilt)
  rod(x,y-.34*a,z,.25*a,.12*a,.25*a,dark)
  gem(x,y+.09*a,z,.25*a,.71*a,'#fff4ba')
  halo(x,y+.08*a,z,2.8*a,fire,true)
 }
 function column(x,y,z,h,w){
  rod(x,y+h*.5,z,w,h,w,rock)
  for(let k=0;k<6;k++){
   const theta=k*PI/3
   rod(x+w*cos(theta)*.49,y+h*.5,z+w*sin(theta)*.49,.16*w,h,.16*w,k%2?edge:rock)
  }
  for(const b of [0,h])for(let i=0;i<4;i++){
   const width=(1.63-i*.15)*w
   rod(x,y+b+(b?-1:1)*w*i*.16,z,width,w*(i===2?.074:.16),width,[dark,edge,bronze,rock][i])
  }
  for(const b of [.19,.73]){
   rod(x,y+b*h,z,w*1.18,.21,w*1.18,dark)
   rod(x,y+b*h+.11,z,w*1.21,.045,w*1.21,bronze)
  }
 }
 // Voussoirs follow the two centres of a pointed arch.
 function arch(x,y,z,r,h,w,n){
  for(const sign of [-1,1]){
   let ax=x+sign*r,ay=y
   for(let k=1;k<=n;k++){
    const u=k/n,theta=u*PI/2
    const bx=x+sign*r*(cos(theta)-.31*sin(theta)*(1-u)),by=y+h*sin(theta)
    const len=Math.hypot(by-ay,bx-ax),a=Math.atan2(ay-by,bx-ax)
    const xx=(ax+bx)*.5,yy=(ay+by)*.5
    box(xx,yy,z,len+.018,w,.68,k%3?rock:edge,-a)
    box(xx,yy,z+.356,len+.02,.13*w,.08,bronze,-a)
    ax=bx;ay=by
   }
  }
  place('jewel',x,y+h,z+.4,.72,1.29,.42,bronze)
  gem(x,y+h,z+.64,.25,.53,fire)
 }
 // Silhouettes recede into fog in two layers.
 identity()
 for(let j=0;j<62;j++){
  const angle=(j+rnd()*.45)*TAU/62,r=24+21*rnd(),x=r*sin(angle),z=-r*cos(angle)
  const w=1+rnd()*3,h=2+8*rnd()+(j%6===0?4:0)
  const base=level===2?-2-rnd()*4:-13
  const col=j%3===0?dark:rock
  rod(x,(base+h)/2,z,w,h-base,w,col)
  rod(x,h-.22,z,w*1.16,.43,w*1.16,edge)
  if(level===1){
   rod(x,h+.65,z,w*.86,1.35,w*.86,dark);rod(x,h+1.3,z,w, .1,w,bronze)
   halo(x,h+1.4,z,w*3,fire)
  }else{
   const top=1+w*(1.3+rnd())
   place('peak',x,h+top/2,z,w*1.21,top,w*1.21,dark)
   rod(x,h+top,z,.052,1,.052,gilt)
   if(level===2)place('peak',x,base-3,z,w*1.23,6,w*1.23,dark,PI)
  }
  for(let k=0;k<5;k++){
   const t=angle+k*.47-1
   ray(x-w*.492*sin(t),h-1.2-(k%2)*1.03,z+w*.492*cos(t),.12,.59,.12,j%4?fire:sun)
  }
 }
 for(let wall=0;wall<4;wall++){
  const a=wall*PI/2
  anchor.rotation.y=a;anchor.position.set(-sin(a)*9.9,0,-cos(a)*9.9);anchor.updateMatrix()
  box(0,-.42,0,19.8,.8,1.98,rock)
  for(let i=-9;i<10;i++){
   box(i,.18,0,.97,.42,1.08,rnd()<.5?dark:rock)
   box(i,.434,0,.99,.09,1.21,edge)
   if(i%2)box(i,.61,0,.42,.29,1.02,rock)
  }
  for(const x of [-9.9,-3.3,3.3]){
   const h=level===1?4.65:5.35
   column(x,0,0,h,1.02)
   for(const b of [h+.3,h+1,h+1.8,h+2.6]){
    box(x,b,0,.96,.76,.96,rock)
    box(x,b+.34,0,1.04,.115,1.04,edge)
   }
   place('peak',x,h+4.2,0,1.25,2.8,1.25,dark)
   box(x,2.17,.58,.47,.8,.65,dark)
   lamp(x,2.85,.91,1.33)
   for(let j=0;j<4;j++){
    const xx=x+1.15+rnd()*3.7
    box(xx,.1,.76,.14+rnd()*.48,.13+rnd()*.29,.22+rnd()*.21,rock,rnd()-.5,0,rnd()*3)
   }
   const cx=x+3.3
   arch(cx,h,0,3.3,3.45,.64,10)
   if(cx!==0||wall===2){
    for(const sign of [-1,1]){
     const xx=cx+sign*2.07
     rod(xx,2.82,-.15,.21,4.94,.21,edge)
     rod(xx,5.32,-.15,.37,.18,.37,bronze)
     if(level!==3){
      box(xx,3.42,.02,.86,3.7,.07,cloth)
      box(xx,1.56,.02,.605,.605,.06,cloth,PI/4)
      for(const k of [-1,1])box(xx+k*.37,3.42,.065,.028,3.64,.02,bronze)
      place('jewel',xx,3.52,.09,.49,1.06,.07,gilt)
      place('jewel',xx,3.52,.14,.3,.8,.08,cloth)
      box(xx,3.49,.2,.05,1.6,.035,bronze)
     }
    }
    if(level===0||level===4){
     for(const sign of [-1,1])arch(cx+sign*1.025,4.42,-.16,1.025,1.7,.16,7)
     rod(cx,2.43,-.16,.15,4.06,.15,edge)
     hoop(cx,6.45,.04,2.32,bronze)
     for(let k=0;k<8;k++)hoop(cx+.52*cos(k*PI/4),6.45+.52*sin(k*PI/4),.075,.94,edge)
     gem(cx,6.45,.17,.4,.75,sun);halo(cx,6.45,.27,3,sun)
    }
   }
   // Swooping, studded cables suspend shrine lights over the outer arcades.
   for(let k=0;k<14;k++){
    const f=k/14,g=(k+1)/14
    const ya=h+.48-4.8*f*(1-f),yb=h+.48-4.8*g*(1-g)
    box(x+6.6*(f+g)*.5,(ya+yb)*.5,.51,Math.hypot(6.6/14,yb-ya)+.02,.043,.05,dark,Math.atan2(yb-ya,6.6/14))
    if(k%2)gem(x+6.6*f,ya-.085,.51,.071,.21,gilt)
   }
   if(level===3){
    for(let k=0;k<32;k++){
     const px=x+6.6*rnd(),th=PI*(px-x)/6.6,py=h+sin(th)*3.2
     const l=.4+rnd()**2*4
     rod(px,py-l/2,.6,.04,l,.04,'#264f39')
     for(let i=0;i<7;i++){
      const q=rnd(),sx=(i%2?1:-1)
      place('leaf',px+sx*.14,py-l*q,.61,.36,.64,.32,i%2?'#527035':'#2c6149',sx*.6)
     }
     if(k%4===0)gem(px,py-l,.6,.19,.33,sun)
    }
   }
  }
 }
 identity()
 const wheels=[]
 function dial(x,y,z,radius,spin,phase){
  const hub=new T.Group()
  group.add(hub);hub.position.set(x,y,z)
  hub.scale.setScalar(radius)
  wheels.push({hub,spin,phase})
  const material=new T.MeshBasicMaterial({color:level===1?fire:sun,toneMapped:false})
  const metal=new T.MeshLambertMaterial({color:bronze})
  for(const rad of [.25,.85,1]){
   const ring=new T.Mesh(new T.TorusGeometry(rad,rad===.85?.052:.012,6,44),rad===.85?metal:material)
   hub.add(ring)
  }
  const count=level===1?24:12
  const ticks=new T.InstancedMesh(shapes.block,metal,count)
  for(let k=0;k<count;k++){
   const angle=k*TAU/count,r=k%3?.94:.57
   obj.position.set(cos(angle)*r,sin(angle)*r,0)
   obj.scale.set(k%3?.25:.91,k%3?.109:.082,.135)
   obj.rotation.set(0,0,angle)
   obj.updateMatrix();ticks.setMatrixAt(k,obj.matrix)
  }
  hub.add(ticks)
 }
 for(let k=0;k<18;k++){
  const az=k*TAU/18,d=15+6*rnd(),x=d*cos(az),z=d*sin(az)
  if(level===3){
   // Ancient trunks and overlapping canopies beyond the colonnade.
   const h=3+6*rnd()
   place('cap',x,h*.5-2,z,1.2,h+5,1.2,'#392c27',rnd()-.5)
   for(let i=0;i<12;i++)place('leaf',x+4*rnd()-2,h-1+rnd()*1.9,z+4*rnd()-2,4,2.8,4,['#285147','#4d713e','#729244'][i%3],rnd(),rnd(),rnd())
   for(let i=0;i<6;i++)rod(x+rnd()*3-1.5,h-2,z+rnd()*3-1.5,.05,3+rnd()*4,.05,'#275d35')
  }
  if(level===4){
   const size=1.5+4*rnd()
   place('jewel',x,size*.49+1,z,1.3,size,1.3,dark,az*.031)
   gem(x,size+1,z,.4,1,fire)
   halo(x,size+1,z,4,fire)
  }
 }
 if(level===1||level===2){
  for(const side of [-1,1]){
   dial(side*9.24,4.3,-15.2,3.9,.09*side,0)
   if(level===1){
    dial(side*12.58,1.3,-14.9,1.64,-.187*side,.24)
    for(let k=0;k<4;k++){
     const x=side*(4+1.4*k),h=4+rnd()*4
     rod(x,h/2-2,-19,1.31,h+5,1.31,dark)
     for(let i=0;i<5;i++)rod(x,h-i,-19,1.52,.17,1.52,bronze)
     ray(x,h*.5-1,-18.33,.07,h+.4,.14,fire)
     halo(x,h,-19,4,fire)
    }
   }else{
    dial(side*9.24,4.3,-15,3.85,-.12*side,1.13)
    gem(side*9.24,4.3,-15,1.52,3.3,sun)
    halo(side*9.24,4.3,-14.55,6,sun)
   }
  }
 }
 if(level===4){
  dial(0,7.2,-16.4,4.4,.063,.01)
  for(let i=0;i<20;i++){
   const a=i*TAU/20
   place('jewel',5*cos(a),7.2+5*sin(a),-16.4,.69,1.4+(i%2),.82,bronze,a-PI/2)
  }
 }
 for(const {shape,glow,matrices,colors} of Object.values(batches)){
  const mesh=new T.InstancedMesh(shapes[shape],glow?bright:lit,matrices.length)
  for(let i=0;i<matrices.length;i++){
   mesh.setMatrixAt(i,matrices[i])
   mesh.setColorAt(i,colors[i])
  }
  mesh.computeBoundingSphere()
  group.add(mesh)
 }
 const glowCanvas=document.createElement('canvas')
 glowCanvas.width=glowCanvas.height=96
 const ctx=glowCanvas.getContext('2d'),a=ctx.createRadialGradient(48,48,0,48,48,48)
 for(const [q,strength] of [[0,1],[.1,.69],[.28,.26],[.58,.09],[1,0]])a.addColorStop(q,'rgba(255,255,255,'+strength+')')
 ctx.fillStyle=a;ctx.fillRect(0,0,96,96)
 const map=new T.CanvasTexture(glowCanvas)
 // One batched additive billboard pass for all sources in the hall.
 const glowGeo=new T.PlaneGeometry(1,1)
 const glowMat=new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,map,depthWrite:false,toneMapped:false,side:T.DoubleSide})
 const lights=new T.InstancedMesh(glowGeo,glowMat,glows.length)
 lights.frustumCulled=false
 group.add(lights)
 for(let i=0;i<glows.length;i++)lights.setColorAt(i,new T.Color(glows[i].c))
 const motes=new Float32Array(330*3)
 const starts=Array.from({length:motes.length/3},(_,i)=>({x:(rnd()-.5)*26,y:rnd()*13,z:(rnd()-.5)*26,v:.1+rnd()*.52,fire:i<flames.length*7?flames[i%flames.length]:null}))
 const dust=new T.BufferGeometry(),attribute=new T.BufferAttribute(motes,3)
 dust.setAttribute('position',attribute)
 const points=new T.Points(dust,new T.PointsMaterial({color:level===2?sun:fire,size:.112,map,depthWrite:false,blending:T.AdditiveBlending,transparent:true}))
 points.frustumCulled=false
 group.add(points)
 function update(t){
  for(const {hub,spin,phase} of wheels){
   hub.rotation.z=t*spin
   hub.rotation.y=phase+.19*sin(t*.55+spin*8)
  }
  for(let i=0;i<glows.length;i++){
   const {pt,r}=glows[i]
   obj.position.copy(pt)
   obj.rotation.set(0,Math.atan2(-pt.x,-pt.z),0)
   obj.scale.setScalar(r*(1+.065*sin(i+t*8)+.045*cos(t*14+i*7)))
   obj.updateMatrix();lights.setMatrixAt(i,obj.matrix)
  }
  lights.instanceMatrix.needsUpdate=true
  for(let i=0;i<starts.length;i++){
   const {x,y,z,v,fire:f}=starts[i]
   const d=(y+t*v)%(f?1.7:13)
   attribute.setXYZ(i,(f?f.x:x)+sin(x+t*v)*(f?.16:.61),f?f.y+d:d-.4,(f?f.z:z)+cos(z+t*v)*(f?.15:.43))
  }
  attribute.needsUpdate=true
 }
 update(0)
 return update
}
