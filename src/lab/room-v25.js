import {menagerie} from './menagerie-v19.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {makeSkull} from '../client/scene/skull.js'
export function room(canvas,hit,label){
const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.1,50)
scene.background=new T.Color(0x0c1020);scene.fog=new T.FogExp2(0x0a0d1a,.037)
let seed=72
const rnd=()=>((seed=seed*16807%2147483647)/2147483647),PI=Math.PI,{sin,cos}=Math
const targets=[],add=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o}
const group=(p,...xyz)=>add(p,new T.Group(),...xyz)
function target(o,name){o.userData.id=name;targets.push(o);return o}
const flat=color=>new T.MeshBasicMaterial({color}),mat=color=>new T.MeshLambertMaterial({color})
const mesh=(p,g,m,...xyz)=>add(p,new T.Mesh(g,m.isMaterial?m:mat(m)),...xyz)
const box=(p,m,x,y,z,w,h,d,r=.035)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
const cyl=(p,m,x,y,z,a,b,h,n=12)=>mesh(p,new T.CylinderGeometry(a,b,h,n),m,x,y,z)
const point=(p,c,i,d,...xyz)=>add(p,new T.PointLight(c,i,d,1.7),...xyz)
const stone=()=>new T.Color(0x505268).multiplyScalar(.51+rnd()*.58)
const brass=0xba7735,edge=0xe7a958,iron=0x292530,black=0x100e19
function texture(draw){
 const c=document.createElement('canvas');c.width=c.height=1024;draw(c.getContext('2d'))
 return new T.CanvasTexture(c)
}
const glowMap=texture(c=>{let g=c.createRadialGradient(512,512,0,512,512,512)
 for(const [u,a] of [[0,1],[.16,.59],[.4,.19],[1,0]])g.addColorStop(u,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,1024,1024)})
function glow(p,c,x,y,z,w,h,a){
 const s=add(p,new T.Sprite(new T.SpriteMaterial({map:glowMap,color:c,blending:T.AdditiveBlending,opacity:a,depthWrite:false})),x,y,z)
 s.scale.set(w,h,1);s.raycast=()=>{};return s
}
function shadow(p,x,y,z,w,d){
 let o=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:0x020106,map:glowMap,transparent:true,depthWrite:false}),x,y,z)
 o.rotation.x=-PI/2
}
const walls=group(scene),floor=target(group(scene),'floor')
for(let j=0;j<12;j++)for(let i=-10;i<=10;i++){
 let x=i*1.55+(j%2)*.775
 box(walls,stone(),x,.4+j*.81,-5.48+rnd()*.11,1.54,.80,.95,.06+rnd()*.05)
}
for(let i=-9;i<=9;i++)for(let j=-4;j<6;j++)
 box(floor,stone(),i*1.45+(j%2)*.3,-.165+rnd()*.022,j*1.42,1.44,.32,1.41,.05)
for(let s of [-1,1]){
 for(const x of [3.45,8.35,11]){
 for(let j=0;j<10;j++)box(walls,stone(),s*x,j+.5,-4.6,1.12,1,1.08,.08)
 for(let h of [.23,.65,3.15,5.78,6.13,8.7])box(walls,stone(),s*x,h,-4.57,1.45,h<.5?.49:.25,1.41)
 }
 for(let i=0;i<27;i++){
 const link=mesh(walls,new T.TorusGeometry(.115,.034,5,10),iron,s*(1.65+i*.23),6.05+.014*(i-11)**2,-3.85)
 link.scale.x=1.5;link.rotation.y=i%2?.12:1;link.rotation.z=s*(i-11)*.09
 }
 for(let i=0;i<38;i++){
 const a=rnd()*.18+.05
 box(walls,stone(),s*(1.55+rnd()*7),a*.39,-3.8+rnd()*5,a*1.5,a,a,.025).rotation.y=rnd()*PI
 }
}
// Recessed altar niche and voussoirs
function arch(p,r,h,z,w,count){
 for(let i=0;i<count;i++){
 let a=(i+.5)*PI/count
 box(p,stone(),r*cos(a),h+r*sin(a),z,w+(i===count>>1?.16:0),2*r*Math.tan(PI/count/2),.62,.055).rotation.z=a
 }
}
arch(walls,3.29,3.55,-4.56,.69,19)
// Gothic hanging with gilt braid, cut to a point
const banner=group(scene,-5.8,4.61,-4.14)
const cloth=new T.Shape()
cloth.moveTo(-1.02,2.42);cloth.lineTo(1.02,2.42);cloth.lineTo(1.02,-1.56);cloth.lineTo(0,-2.32);cloth.lineTo(-1.02,-1.56)
mesh(banner,new T.ShapeGeometry(cloth),0x691633)
for(const side of [-1,1]){
 box(banner,brass,side*.89,.49,.03,.034,3.84,.04)
 box(banner,brass,side*.45,-1.75,.03,.034,1.16,.04).rotation.z=-side*.94
 box(banner,brass,side*.285,0,.03,.054,1.15,.04).rotation.z=side*.54
 box(banner,brass,side*.285,-.97,.03,.054,1.15,.04).rotation.z=-side*.54
}
mesh(banner,new T.TorusGeometry(.37,.048,5,20),brass,0,-.48,.07)
mesh(banner,new T.OctahedronGeometry(.18),edge,0,-.48,.1).scale.y=1.53
box(banner,brass,0,.59,.04,.046,.86,.04)
const veil=mesh(scene,new T.PlaneGeometry(6,8),new T.MeshBasicMaterial({map:glowMap,color:0x020516,transparent:true,opacity:.94}),0,3.5,-4.25)
veil.scale.set(1.68,1.46,1)
const door=target(group(scene,5.78,0,-4.3),'door'),hinge=group(door,1.4,0,0),leaf=group(hinge,-1.4,0,0),lock=group(leaf,0,1.94,.28)
arch(door,1.68,2.91,0,.56,13)
for(let s of [-1,1])for(let i=0;i<5;i++)box(door,stone(),s*1.68,.29+.58*i,0,.56,.58,.62)
for(let i=-5;i<=5;i++){
 let x=i*.25,h=2.91+Math.sqrt(1.39**2-x*x)
 box(door,black,x,h/2,-.18,.26,h,.12)
 box(leaf,new T.Color(0x663321).multiplyScalar(.6+rnd()*.65),x,h/2,0,.246,h,.29)
 for(let j=0;j<4;j++)box(leaf,0x361c19,x+rnd()*.2-.1,rnd()*2.8+.55,.149,.009,.3+rnd(),.008,0)
}
for(let h of [.44,1.82,2.98]){
 box(leaf,iron,0,h,.18,2.8,.2,.115)
 for(let i=-3;i<=3;i++)mesh(leaf,new T.IcosahedronGeometry(.063),brass,i*.39,h,.259)
}
box(lock,iron,0,0,0,.78,.78,.14).rotation.z=PI/4
mesh(lock,new T.TorusGeometry(.17,.05,6,16),edge,0,.11,.1)
box(lock,edge,0,-.106,.15,.49,.39,.12)
box(lock,black,0,-.101,.23,.068,.16,.038)
const keyglow=glow(lock,0xff9900,0,0,.3,1.65,1.65,.44)
point(door,0xff943c,3,4,0,2,1.3)
const exit=glow(door,0xffcd69,0,2,.13,4,6,1)
const chest=target(group(scene,-4.03,.02,-.3),'chest'),lid=group(chest,0,.85,-.54)
chest.rotation.y=.33
shadow(chest,0,.013,0,4.6,2.4)
for(let i=0;i<4;i++)box(chest,0x88411f,0,.14+i*.21,0,2.18,.2,1.1)
for(let y of [.095,.83])box(chest,iron,0,y,0,2.28,.14,1.17)
for(let x of [-.98,-.66,.66,.98]){
 box(chest,brass,x,.47,0,.12,.91,1.19)
 for(let y of [.19,.7])mesh(chest,new T.IcosahedronGeometry(.043),edge,x,y,.62)
}
for(let i=0;i<8;i++){
 let a=PI*(i+.5)/8
 box(lid,0x82411f,0,.54*sin(a),.55+.54*cos(a),2.19,.23,.11).rotation.x=-a
 for(let x of [-.99,-.66,.66,.99])box(lid,brass,x,.59*sin(a),.55+.59*cos(a),.126,.24,.09).rotation.x=-a
}
for(let x of [-1.045,1.045])cyl(lid,0x64331b,x,0,.55,.54,.54,.085,12).rotation.z=PI/2
box(chest,edge,0,.78,.63,.37,.44,.12);box(chest,black,0,.79,.7,.07,.17,.03)
const treasure=glow(chest,0xffbb44,0,1.05,0,3.6,2.4,1)
for(let i=0;i<43;i++)cyl(chest,edge,rnd()*1.8-.9,.92+rnd()*.028,rnd()*.76-.38,.104,.104,.043)
const altar=group(scene),rune=flat(0x42eeff)
shadow(altar,0,.025,0,5.2,4)
for(const [h,y,r,m] of [[.21,.11,1.82,stone()],[.16,.29,1.58,iron],[.11,.42,1.34,brass],[.72,.83,1.17,stone()],[.16,1.18,1.3,iron],[.04,1.28,1.31,rune],[.13,1.36,1.46,brass],[.21,1.5,1.53,stone()],[.04,1.62,1.23,rune],[.04,1.64,1.16,iron]])
 cyl(altar,m,0,y,0,r,r+.03,h,12)
for(let i=1;i<12;i++){
 const a=i*PI/6,g=group(altar,1.17*sin(a),.82,1.17*cos(a));g.rotation.y=a
 box(g,brass,0,0,0,.35,.35,.1).rotation.z=.785;box(g,rune,0,0,.06,.2,.2,.04).rotation.z=.785
}
const flames=[],warm=flat(0xff8822),hot=flat(0xfff4bd)
function candle(p,x,y,z,size,torch=false){
 const g=target(group(p,x,y,z),'flame')
 if(torch){
 cyl(g,iron,0,-.26,0,.32,.14,.45,8)
 cyl(g,brass,0,-.09,0,.34,.34,.074,8)
 box(g,iron,0,-.68,-.33,.16,.8,.81)
 }else cyl(g,0xffd297,0,-size/2,0,.102,.12,size,9)
 const f=group(g);f.scale.setScalar(torch?1:.23)
 const outer=mesh(f,new T.OctahedronGeometry(.31,1),warm,0,.4,0)
 outer.scale.set(.87,1.78,.91)
 mesh(f,new T.OctahedronGeometry(.17,1),hot,0,.29,.263).scale.y=2.15
 for(const s of [-1,1])cyl(f,warm,s*.15,.55,0,0,.122,.64,5).rotation.z=-s*.29
 const halo=glow(f,0xff7120,0,.43,.26,3.4,3.4,.85)
 flames.push({f,outer,halo,light:torch?point(f,0xff7c22,24,8,0,.5,.57):null})
}
const lamps=[]
for(let s of [-1,1]){
 const g=group(scene,s*3.44,3.22,-3.55);lamps.push(g);candle(g,0,0,0,1,true)
 for(let [x,z] of [[2.17,.38],[5.72,1.22],[7.37,-2.72]]){
 const c=group(scene,x*s,0,z)
 for(let i=0;i<5;i++){let h=.29+rnd()*.62;candle(c,(rnd()-.5)*.78,h,rnd()*.54,h)}
 if(x===2.17)point(c,0xff8822,5.4,4.9,0,1,.46).userData.fire=true
 }
}
const ambientFires=[];scene.traverse(o=>{if(o.userData.fire)ambientFires.push(o)})
const disk=texture(c=>{
 c.translate(512,512);c.strokeStyle=c.fillStyle='white';c.lineWidth=2
 for(let r of [345,358,421,431,471]){
 c.beginPath();c.arc(0,0,r,0,PI*2);c.stroke()
 }
 for(let i=0;i<120;i++){
 c.rotate(PI/60)
 c.fillRect(-1,431,2,i%5?8:31)
 if(i%15===0){c.beginPath();c.moveTo(0,412);c.lineTo(14,464);c.lineTo(0,505);c.lineTo(-14,464);c.closePath();c.fill()}
 if(i%4===0){
 c.save();c.translate(0,390);c.lineWidth=4
 c.beginPath();c.moveTo(0,-20);c.lineTo(0,20);c.moveTo(-11,rnd()*25-20);c.lineTo(11,rnd()*25-5);c.lineTo(i%3?0:-10,17);c.stroke();c.restore()
 }
 }
})
const ring=mesh(scene,new T.PlaneGeometry(4.01,4.01),new T.MeshBasicMaterial({map:disk,transparent:true,opacity:.63,blending:T.AdditiveBlending,depthWrite:false}),0,3.37,-.95)
const mist=glow(scene,0x00ccee,0,3.28,-1.15,6.4,5.8,.56),pool=glow(scene,0x00cdff,0,1.73,.54,3.44,.71,.8)
const skull=makeSkull();scene.add(skull.root);target(skull.root,'skull')
const aqua=point(scene,0x22eaff,8,5,0,2.08,.4),rim=point(scene,0x22eeff,17,6,.2,3.7,-1.57)
point(scene,0xffdfac,12,5,-1.52,5.35,2.1)
add(scene,new T.HemisphereLight(0x99acf4,0x504267,.88))
const dust=[]
for(let i=0;i<136;i++){
 const o=mesh(scene,new T.OctahedronGeometry(.008+rnd()*.016),i%3?rune:hot)
 dust.push([o,(rnd()-.5)*(i%3?4.3:14),rnd()*6,rnd()*4-2])
}
// Merge static masonry so the wall and floor each cost one draw call.
for(const p of [walls,floor]){
 const geos=p.children.map(o=>{
 const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
 o.updateMatrix();g.applyMatrix4(o.matrix)
 const col=new Float32Array(g.attributes.position.count*3)
 for(let i=0;i<col.length;i+=3)o.material.color.toArray(col,i)
 g.setAttribute('color',new T.BufferAttribute(col,3));return g
 })
 p.clear();mesh(p,mergeGeometries(geos),new T.MeshLambertMaterial({vertexColors:true}))
}
const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
const soft=debug&&/SwiftShader|llvmpipe/.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
const overlay=document.querySelector("main")
let mx=0,my=0,aspect,compact
function resize(){
 aspect=innerWidth/innerHeight;compact=aspect<1.2
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,soft?Math.min(1,760/innerWidth,730/innerHeight):2));renderer.setSize(innerWidth,innerHeight,false)
 camera.aspect=aspect;camera.fov=aspect<.9?57:48;camera.updateProjectionMatrix()
 camera.position.set(0,3.7,9);camera.rotation.x=-.17
 const k=Math.min(1,aspect/1.44)
 banner.visible=aspect>1.28;const f=Math.min(1,aspect/.98)
 altar.scale.set(f,1,f)
 door.position.x=(aspect<1.45?5.36:5.78)*k;chest.position.x=-4.03*k
 if(aspect<.9){
 door.position.x=4.25*aspect;chest.position.x=-3.05*aspect
 chest.position.z=-.9
 }else chest.position.z=-.3
 chest.scale.setScalar(Math.min(1,aspect*.76))
 lamps.forEach((g,i)=>g.position.x=(i?1:-1)*(aspect<.9?4.53*aspect:3.44*k))
}
resize();window.addEventListener('resize',resize)
const creatures=menagerie(scene,targets,{chest,skull:skull.root,door,flame:lamps[0]},walls)
const ray=new T.Raycaster(),pointer=new T.Vector2()
function pick(e){
 pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 ray.setFromCamera(pointer,camera)
 let o=ray.intersectObjects(targets,true).find(({object})=>{
 let node=object
 while(node){if(!node.visible)return false;node=node.parent}
 return true
 })?.object
 while(o&&!o.userData.id)o=o.parent
 return o?.userData.id
}
canvas.onpointermove=e=>{
 mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5
 if(e.pointerType==="touch")return;const name=pick(e);canvas.style.cursor=name?'pointer':'auto'
 label(creatures.label(name)??({skull:'Vesper',door:'Door',chest:'Chest',flame:'Flame',floor:'Floor'})[name],e.clientX,e.clientY)
}
canvas.onpointerleave=()=>label('')
canvas.onclick=e=>{const name=pick(e);if(name)hit(name)}
let prev=0,lastPaint=-1,signature
return (t,s,talking,won,pending,ui)=>{
 const dt=t<prev?1:Math.min(.12,t-prev);prev=t
 const ease=(a,b)=>soft?b:T.MathUtils.damp(a,b,12,dt)
 camera.position.x=ease(camera.position.x,mx*.32)
 camera.rotation.y=camera.position.x*.1
 const small=aspect<.9
 const k=Math.min(1,aspect/1.44)
 const g=s.gravity,d=s.dancing?1:0
 skull.root.position.set(d*.45*sin(5*t),(small?4:3.23)+.087*sin(t*1.95)+d*.15*cos(10*t),0)
 skull.root.rotation.set(.023+my*.25+.034*sin(t),mx*.58+sin(t*1.3)*.11+d*t*3,.045*sin(t*1.66)+d*sin(t*5)*.3)
 skull.root.scale.setScalar(ease(skull.root.scale.x,s.skullSize*(small?Math.min(.91,aspect*1.51):1)))
 skull.update(t,talking,s.color)
 ring.position.y=mist.position.y=skull.root.position.y
 ring.scale.setScalar(small?Math.min(.84,aspect*1.51):1);ring.rotation.z=t*(pending?.45:.048)
 for(const m of [rune,ring.material,mist.material,pool.material,aqua,rim])m.color.set(s.color)
 ring.material.opacity=.55+sin(t*1.9)*.11
 for(const [o,x,y,z] of dust){
 o.position.set(x+.13*sin(t+y),((y+t*.34)%6)*.76+1.4,z)
 o.scale.setScalar(.65+sin(t*2+x*12)*.43)
 }
 chest.position.y=ease(chest.position.y,(1-g)*1.8+.022)
 chest.rotation.z=ease(chest.rotation.z,(1-g)*.5*PI)
 lid.rotation.x=ease(lid.rotation.x,s.chestOpen?-1.21:0);treasure.visible=s.chestOpen
 door.scale.setScalar(ease(door.scale.x,s.doorSize*(aspect<.9?aspect*.84:k)))
 door.position.z=aspect<1.45?-3.32:-4.3
 door.position.y=ease(door.position.y,0)
 door.rotation.z=s.afraid&&!won?.048*sin(44*t):0
 hinge.rotation.y=ease(hinge.rotation.y,won?1.55:!s.locked?1.2:0)
 lock.visible=s.locked;exit.visible=!s.locked||won;exit.material.opacity=won?1.5:1
 warm.color.set(s.flameColor)
 for(let i=0;i<flames.length;i++){
 const {f,outer,halo,light}=flames[i]
 f.visible=s.fire;f.rotation.z=(1-g)*PI/2;f.position.y=(1-g)*.53
 outer.rotation.z=.19*sin(t*9+i);outer.scale.y=1.68+.27*cos(13*t+i)
 halo.material.color.copy(warm.color)
 if(light){light.color.copy(warm.color);light.intensity=24+sin(t*11+i)*2}
 }
 for(const l of ambientFires){l.visible=s.fire;l.color.copy(warm.color)}
 const duel=document.body.classList.contains('duel')
 const wide=matchMedia('(min-width: 761px), (orientation:landscape)').matches
 if(duel&&!wide){
  const ratio=innerHeight<=680?.3:.49
  const width=innerWidth/ratio
  camera.setViewOffset(width,innerHeight,0,0,width,innerHeight)
 }else if(duel&&wide)camera.setViewOffset(innerWidth,innerHeight,innerWidth*.24,0,innerWidth,innerHeight)
 else if(!won&&ui?.objects?.some(a=>a.anchor==='floor')&&!ui.draw.length){
  // Fit the foreground interaction strip above the measured controls.
  const limit=overlay.getBoundingClientRect().top/innerHeight-.022
  const bottom=aspect<.9?.8:.84
  const zoom=Math.max(.61,Math.min(1,(limit-.065)/(bottom-.13)))
  const shift=Math.min(0,limit-zoom*bottom)
  camera.setViewOffset(innerWidth*zoom,innerHeight*zoom,(zoom-1)*innerWidth/2,-shift*innerHeight,innerWidth,innerHeight)
 }
 else if(camera.view?.enabled){camera.aspect=aspect;camera.clearViewOffset()}
 creatures.sync(ui,t,aspect)
 const key=[camera.view?.offsetY,ui?.objects?.map(a=>a.id).join(),innerWidth,innerHeight,duel,pending,won,JSON.stringify(s)].join('|')
 if(!soft||key!==signature||t-lastPaint>(duel?.75:.5)||t<lastPaint){
  renderer.render(scene,camera)
  lastPaint=t;signature=key
 }
}
}
