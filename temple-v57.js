import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {world} from './world-v56.js'
import {makeSkull} from './skull-v2.js'
import {beast} from './beasts-v55.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const TAU=Math.PI*2
export const courts=[
 ['The Sunken Court','chest','#53ffed','Pearl of Tides','A treasure chest with eight legs. Go on, ask what happened to the locksmith.'],
 ['The Brass Furnace','dragon','#ff993d','Cinder Scale','He eats suns. You’ll have to fly through what’s left of them.'],
 ['The Astral Archive','owl','#c391ff','Eye of Night','The archivist wants her stars back. I’d start running.'],
 ['The Root Cathedral','tree','#78ff9b','Heartwood','Every branch here remembers a different version of you.'],
 ['The Crimson Orbit','octopus','#ff6146','Crown of Ink','Look who followed us. He’s acquired a taste for entire worlds.']
]
function ink(size,paint){
 const c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
const scatter=()=>Math.random()-.5
export function temple(scene,cam,index,seed,cleared,accent,override){
 const [name,kind,hue]=courts[index],color=accent||hue
 const layer=world(T,scene,index,seed)
 scene.add(new T.HemisphereLight(0xffebdb,0x84719c,1.74))
 const key=new T.DirectionalLight(0xffecce,2);key.position.set(-4,9,6);scene.add(key)
 const glowmap=ink(128,(g,n)=>{const f=g.createRadialGradient(64,64,0,64,64,64);for(const [i,a]of [[0,1],[.13,.65],[.45,.14],[1,0]])f.addColorStop(i,'rgba(255,255,255,'+a+')');g.fillStyle=f;g.fillRect(0,0,n,n)})
 const add=(o,x,y,z,p=scene)=>{p.add(o);o.position.set(x,y,z);return o}
 const mesh=(geo,mat,...args)=>add(new T.Mesh(geo,mat),...args)
 const lit=(c,metalness=.22)=>new T.MeshStandardMaterial({color:c,metalness,roughness:.56})
 const magic=(c,opacity=1)=>new T.MeshBasicMaterial({color:c,transparent:opacity<1,opacity,side:T.DoubleSide,depthWrite:opacity===1})
 function glow(c,r,p,x,y,z,opacity=.45){
 const s=add(new T.Sprite(new T.SpriteMaterial({map:glowmap,color:c,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})),x,y,z,p);s.scale.set(r,r,1);return s}
 const brass=lit('#dc8830',.48),rock=lit('#233045'),dark=lit('#101429'),light=magic(color),gold=magic('#ffe39c')
 const tiles=ink(1536,(g,n)=>{
 g.fillStyle='#101220';g.fillRect(0,0,n,n)
 for(let y=0;y<n;y+=128)for(let x=0;x<n;x+=128){
 const j=Math.random()*9|0
 g.fillStyle='rgb('+(40+j)+','+(52+j)+','+(70+j)+')';g.fillRect(x+1,y+1,126,126)
 g.strokeStyle='#496079';g.lineWidth=1;g.strokeRect(x+2,y+2,124,124)
 g.strokeStyle='#364562';g.strokeRect(x+10,y+10,108,108)
 for(let i=0;i<220;i++){g.fillStyle='rgba(1,8,20,.13)';g.fillRect(x+Math.random()*126,y+Math.random()*126,1+Math.random()*6,1+Math.random()*3)}
 }
 g.translate(768,768)
 for(const r of [264,276,308,320,568,580,632]){g.beginPath();g.arc(0,0,r,0,TAU);g.strokeStyle='#ac8650';g.lineWidth=3;g.stroke()}
 for(let i=0;i<48;i++){g.rotate(TAU/48);g.fillStyle=i%3?'#947236':color;g.fillRect(-2,580,4,i%3?19:44);g.fillRect(-3,280,6,23)}
 })
 const floor=mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({map:tiles,roughness:.58,metalness:.21}),0,-.015,0)
 floor.rotation.x=-Math.PI/2
 function sigil(r,x,y,z,parent,c){
 const map=ink(768,(g,n)=>{
 g.translate(n/2,n/2);g.strokeStyle='white';g.fillStyle='white';g.textAlign='center';g.font='34px serif'
 for(let radius of [270,278,338,350]){g.beginPath();g.arc(0,0,radius,0,TAU);g.lineWidth=radius===338?4:2;g.stroke()}
 for(let i=0;i<96;i++){g.rotate(TAU/96);g.fillRect(-1,350,2,i%4?7:16);if(i%4===0)g.fillText('ᛒᚷᚱᛟᚹᛇᛏᛉᛖᛃᛈᚢ'[i/4%12],0,-295)}
 for(let i=0;i<8;i++){g.rotate(TAU/8);g.beginPath();g.moveTo(0,230);g.lineTo(14,279);g.lineTo(0,320);g.lineTo(-14,279);g.fill()}
 })
 return mesh(new T.PlaneGeometry(r*2,r*2),new T.MeshBasicMaterial({map,color:c,transparent:true,opacity:.84,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),x,y,z,parent)
 }
 const batches=new Map()
 function stack(mat,x,z,y,r,h,top=r,n=12){
 let g=new T.CylinderGeometry(top,r,h,n).toNonIndexed().translate(x,y+h/2,z)
 if(!batches.has(mat))batches.set(mat,[])
 batches.get(mat).push(g)
 }
 const places=[[-3.4,1.1],[3.4,1.1],[0,-1.5]]
 const bases=[]
 for(const [j,[x,z]]of places.entries()){
 const k=j===2?(cleared?.38:1.32):1
 let y=0
 for(let [m,r,h,s]of [[dark,1.24,.17,1.24],[brass,1.18,.06,1.19],[rock,1.16,.2,.89],[dark,.9,.68,.79],[brass,.91,.08,.92],[rock,.92,.22,1.12],[brass,1.12,.05,1.12],[light,1.09,.04,1.09],[rock,1.08,.08,1.08]]){
 stack(m,x,z,y,r*k,h*k,s*k);y+=h*k
 }
 for(let a=0;a<TAU-.01;a+=TAU/12){stack(brass,x+.85*k*Math.sin(a),z+.85*k*Math.cos(a),.43*k,.047,.72*k,.042,5)}
 let ring=sigil(k*2,x,.012,z,scene,color);ring.rotation.x=-Math.PI/2
 bases.push({x,z,ring})
 }
 for(let side of [-1,1])for(let z of [-6,4.6]){
 const x=side*(z<0?5.9:5.6)
 for(let j=0;j<11;j++){
 let a=j*2.4,h=.23+(j%4)*.12,xx=x+Math.cos(a)*.48,zz=z+Math.sin(a)*.48
 stack(litWax(),xx,zz,0,.078,h);stack(gold,xx,zz,h,.052,.17,0)
 }
 glow('#ffa949',3,scene,x,.56,z,.85)
 }
 function litWax(){return rock}
 for(const [m,list]of batches){mesh(mergeGeometries(list),m,0,0,0);list.forEach(g=>g.dispose())}
 const guardian=beast(T,override||(cleared&&index===0?'octopus':kind),color)
 const left=add(guardian.root,-3.4,1.6,1.1);left.rotation.y=.34;left.scale.setScalar(1.25)
 const skull=makeSkull(),ves=add(skull.root,0,3.45,-1.5);ves.scale.setScalar(1.44)
 const halo=sigil(2.4,0,3.45,-2.24,scene,color)
 glow(color,6,scene,0,3.4,-2.38,.69)
 const tower=add(new T.Group(),3.4,2.68,1.1)
 const gem=mesh(new T.OctahedronGeometry(.6),lit(color,.55),0,0,0,tower)
 gem.material.emissive.set(color);gem.material.emissiveIntensity=.53;gem.scale.y=1.45
 const orbits=[]
 for(let j=0;j<3;j++){
 let o=mesh(new T.TorusGeometry(.87+j*.14,.022,7,56),j===1?light:brass,0,0,0,tower)
 mesh(new T.IcosahedronGeometry(.11),gold,.87+j*.14,0,0,o);orbits.push(o)
 }
 glow(color,3.8,tower,0,0,.24)
 for(const [x,z]of places){add(new T.PointLight(color,15,5),x,2,z+.56);glow(color,3.25,scene,x,1.74,z,.29)}
 let gate=add(new T.Group(),0,0,-8.4),alive=true
 new GLTFLoader().load(globalThis.gateAsset||'/threshold-v55.glb',g=>{if(alive){gate.add(g.scene);g.scene.traverse(o=>{if(o.material?.name==='Rune')o.material.color.set(color)})}})
 const threshold=mesh(new T.PlaneGeometry(2.65,4.65),magic(cleared?color:'#100f22'),0,2.29,.08,gate)
 const seal=sigil(1.27,0,2.2,.28,gate,cleared?'#fffdeb':color)
 glow(color,5,gate,0,2.2,.15,cleared?1:.4)
 const embers=new Float32Array(300*3)
 for(let i=0;i<embers.length;i++)embers[i]=scatter()*14
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(embers,3))
 const motes=add(new T.Points(geo,new T.PointsMaterial({color,size:.075,map:glowmap,transparent:true,blending:T.AdditiveBlending,depthWrite:false})),0,2,0)
 const targets=[{id:'trial',root:left,label:cleared?'Guardian':'Face the trial',pos:[-3.4,1.55,1.1]},{id:'wish',root:tower,label:'World forge',pos:[3.4,1.55,1.1]},{id:'vesper',root:ves,label:'Vesper',pos:[0,1.95,-1.5]},{id:'gate',root:threshold,label:'Cross the veil',pos:[0,2.5,-8.4]}]
 let age=0
 return {targets,bases,dispose(){alive=false},tick(t,dt,talk){
 age+=dt;layer(t);guardian.update(t,cleared);skull.update(t,talk,color)
 ves.position.y=(cleared?5.12:3.35)+Math.sin(t*1.6)*.115;ves.quaternion.copy(cam.quaternion);halo.position.y=ves.position.y;halo.scale.setScalar(cleared?.62:1);halo.rotation.z=t*.1
 seal.rotation.z=-t*.23;tower.rotation.y=t*.63;tower.position.y=2.69+.16*Math.sin(t*1.8)
 for(let j=0;j<3;j++){orbits[j].rotation.x=.63*t+2*j;orbits[j].rotation.y=t*.57+j;bases[j].ring.rotation.z=.08*t*(j===1?-1:1)}
 motes.rotation.y=t*.027;motes.position.y=2+.27*Math.sin(.57*t)
 for(const [j,o]of [left,tower,ves,gate].entries()){const a=Math.min(1,Math.max(.001,(age-j*.085)*1.65));o.scale.setScalar([1.25,1,cleared?.87:1.44,1][j]*(1-Math.pow(1-a,3)))}
 }}
}
