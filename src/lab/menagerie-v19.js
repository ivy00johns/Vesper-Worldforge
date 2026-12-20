import * as T from 'three'
import {sculpt} from './sculpt-v19.js'

export function menagerie(scene,targets,anchors,walls){
 const cache=new Map()
 let prior=null
 function sync(ui,t,aspect){
 const objects=ui?.objects||[]
 if(prior!==ui){
 prior=ui
 scene.background.set(ui?.sky||'#0c1020')
 scene.fog.color.copy(scene.background)
 walls.children[0].material.color.set(ui?.stone||'#ffffff')
 for(const name of ['chest','skull','door','flame']){
 const visible=!objects.some(o=>o.replace&&o.anchor===name)
 for(const node of targets)if(node.userData.id===name)node.visible=visible
 }
 for(const [id,item] of cache){
 if(objects.some(a=>a.id===id&&JSON.stringify(a.parts)===item.key))continue
 targets.splice(targets.indexOf(item.root),1);item.dispose();cache.delete(id)
 }
 for(const a of objects)if(!cache.has(a.id)){
 const item=sculpt(a.parts)
 item.key=JSON.stringify(a.parts)
 item.root.userData.id=a.id
 targets.push(item.root);scene.add(item.root);cache.set(a.id,item)
 }
 }
 for(const a of objects){
 const item=cache.get(a.id),root=item.root,anchor=anchors[a.anchor]
 item.name=a.label
 const k=Math.min(1,aspect/1.44)
 if(anchor)root.position.copy(anchor.position)
 else root.position.set(0,.04,1.72)
 const scale=a.anchor==='chest'?Math.max(.44,Math.min(1.12,k*1.35)):a.anchor==='floor'?Math.min(1,aspect):anchor.scale.x
 root.scale.setScalar(scale)
 if(a.anchor==='chest'){
 root.position.z+=.35
 root.position.y+=aspect<.9?.38:.04
 root.rotation.z=anchor.rotation.z
 root.rotation.y=.12
 }
 root.position.addScaledVector(new T.Vector3(...a.at),scale)
 item.animate(t)
 }
 }
 return {sync,label:id=>cache.get(id)?.name}
}
