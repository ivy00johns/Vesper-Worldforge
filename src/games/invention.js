import {step} from '../runtime/reality.js'
import {initial} from '../runtime/laws.js'
const program=body=>'const s=m.state,keys=m.keys,dt=m.delta,t=m.time,shapes=m.shapes=[],put=(type,x,y,w,h,color,rot=0)=>shapes.push([type,x,y,w,h,color,rot]);m.keys=0;\n'+body
function advance(spec,previous,keys,time){
 const m={state:previous,time,delta:1/30,keys:{left:false,right:false,up:false,down:false,action:false,tap:false,x:0,y:0,...keys}}
 const next=step(program(spec.code),{w:initial(),m},'tick').m
 if(!next.shapes?.length||next.shapes.length>85)throw Error('The writer must draw 1–85 objects.')
 for(const [shape,x,y,w,h,c,r] of next.shapes)if(!['box','orb','gem','ring'].includes(shape)||![x,y,w,h,r].every(Number.isFinite)||Math.abs(x)>100||Math.abs(y)>100||w<=0||w>30||h<=0||h>30||!/^#[a-f0-9]{6}$/i.test(c))throw Error('Invalid object in generated world.')
 return next
}
export function checkScript(spec){
 for(let i=0,s={};i<14;i++){
 const result=advance(spec,s,{right:i>5,action:i===7,up:i===10},i/30)
 s=result.state
 if(s.won||s.lost)throw Error('The game ended before play.')
 }
}
export function invention(T,scene,cam,spec,api){
 scene.background=new T.Color('#090f24');cam.position.set(0,0,19);cam.lookAt(0,0,0)
 scene.add(new T.HemisphereLight(0xffffff,0x58558b,1.95))
 const sun=new T.DirectionalLight(0xffedba,2.3);sun.position.set(-5,8,5);scene.add(sun)
 const geos={box:new T.BoxGeometry(),orb:new T.SphereGeometry(.5,16,10),gem:new T.OctahedronGeometry(.5),ring:new T.TorusGeometry(.42,.08,8,36)}
 let objs=[],s={},frame=0,acc=0,click=null,pending={}
 return {
 patch(candidate){
 // Probe a copy first so a broken rewrite leaves this run untouched.
 let probe=structuredClone(s)
 for(let i=0;i<5;i++){
  probe=advance(candidate,probe,{},(frame+i)/30).state
  if(!probe||probe.won||probe.lost)throw Error('New rules would end this run immediately.')
 }
 spec.code=candidate.code
 },tick(dt,k){
 for(const key in k)if(k[key])pending[key]=true
 acc+=dt
 if(acc<1/30)return
 acc-=1/30
 const height=Math.max(13,18/cam.aspect)
 cam.fov=Math.atan(height/38)*360/Math.PI;cam.updateProjectionMatrix()
 const next=advance(spec,s,{...pending,tap:!!click,x:click?.x??0,y:click?.y??0},frame/30)
 pending={};click=null;s=next.state;frame++
 for(const o of objs)o.visible=false
 next.shapes.forEach(([kind,x,y,w,h,c,r],i)=>{
 if(!objs[i]){objs[i]=new T.Mesh(geos[kind],new T.MeshStandardMaterial({roughness:.38,metalness:.24}));scene.add(objs[i])}
 let o=objs[i];o.visible=true;o.geometry=geos[kind];o.position.set(x,y,.008*i);o.rotation.z=r;o.material.color.set(c);o.scale.set(w,h,Math.min(w,h,.45))
 })
 api.hud(String(s.label??s.score??'').slice(0,90))
 if(s.won)api.win();else if(s.lost)api.lose('The spell broke.')
 },pointer(u,v){const h=Math.max(13,18/cam.aspect);click={x:(u-.5)*cam.aspect*h,y:(.5-v)*h}},dispose(){Object.values(geos).forEach(g=>g.dispose())}}
}
