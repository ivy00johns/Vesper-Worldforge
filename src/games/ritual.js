import {step} from '../runtime/reality.js'
import {initial} from '../runtime/laws.js'
const shapes=['orb','gem','box','ring','cone','rod']
function apply(spec,state,click){
 const m={state,click,parts:[]}
 const code='const s=m.state,i=m.click,build=(id,shape,x,y,z,w,h,d,color,ry=0)=>m.parts.push([id,shape,x,y,z,w,h,d,color,ry]);\n'+spec.code
 const r=step(code,{w:initial(),m},'tick').m
 if(!Array.isArray(r.parts)||r.parts.length<1||r.parts.length>110)throw Error('Build between 1 and 110 pieces.')
 for(const [id,type,x,y,z,w,h,d,c,a]of r.parts)if(!Number.isInteger(id)||id<0||id>30||!shapes.includes(type)||![x,y,z,a,w,h,d].every(Number.isFinite)||Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>9||Math.min(w,h,d)<=0||Math.max(w,h,d)>10||!/^#[a-f0-9]{6}$/i.test(c))throw Error('Invalid sculpted piece')
 return r
}
export function proveRoom(spec){
 if(!Array.isArray(spec.solution)||!spec.solution.length||spec.solution.length>30)throw Error('Supply a short click sequence.')
 let r=apply(spec,{},-1)
 for(const click of spec.solution){
 if(r.state.won||!r.parts.some(p=>p[0]===click))throw Error('The solution selects a missing object.')
 r=apply(spec,r.state,click)
 }
 if(r.state.won!==true)throw Error('The proposed solution does not open the gate.')
}
export function ritual(T,scene,camera,spec,api){
 const G={orb:new T.SphereGeometry(.5,16,12),gem:new T.OctahedronGeometry(.5),box:new T.BoxGeometry(),ring:new T.TorusGeometry(.44,.06,8,40),cone:new T.ConeGeometry(.5,1,8),rod:new T.CylinderGeometry(.5,.5,1,12)}
 const sun=new T.DirectionalLight(0xffecc5,2.4);sun.position.set(-5,9,4)
 scene.add(sun,new T.HemisphereLight(0xfff8da,0x685285,1.65))
 const objs=[],ray=new T.Raycaster()
 let current,phase=0,last=0
 function click(id){
 const r=apply(spec,current?.state||{},id)
 current=r;phase=0
 objs.forEach(o=>o.visible=false)
 r.parts.forEach(([id,shape,x,y,z,w,h,d,color,a],j)=>{
 if(!objs[j]){objs[j]=new T.Mesh(G[shape],new T.MeshStandardMaterial({metalness:.29,roughness:.41}));scene.add(objs[j])}
 const o=objs[j];o.visible=true;o.geometry=G[shape];o.userData={id,y};o.scale.set(w,h,d);o.rotation.y=a;o.position.set(x,y,z)
 o.material.color.set(color);o.material.emissive.set(color);o.material.emissiveIntensity=.16
 })
 api.hud(String(r.state.label||spec.help).slice(0,120))
 if(id>=0)api.sound('cast')
 if(r.state.won===true)api.win()
 }
 click(-1)
 return {tick(dt,keys){
 last+=((keys.left?1:0)-(keys.right?1:0))*dt
 const dist=Math.max(10,12/camera.aspect)
 camera.position.set(Math.sin(last)*dist,3+dist*.25,Math.cos(last)*dist)
 camera.fov=46;camera.lookAt(0,2,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 phase=Math.min(1,phase+dt*2.7)
 for(const o of objs)if(o.visible)o.position.y=o.userData.y-2*(1-phase)**3
 },pointer(u,v){
 ray.setFromCamera(new T.Vector2(2*u-1,1-2*v),camera)
 const o=ray.intersectObjects(objs.filter(x=>x.visible),false)[0]?.object
 if(o)click(o.userData.id)
 },dispose(){Object.values(G).forEach(g=>g.dispose())}}
}
