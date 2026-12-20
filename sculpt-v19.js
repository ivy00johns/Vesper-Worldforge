import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const {sin,cos,PI}=Math

// Use the first point as the hinge. Sample the radius in the same parameter
// space as the control points, even when their spacing is very irregular.
function strand(points) {
 const origin=new T.Vector3(...points[0])
 const path=[],radii=[]
 for(const [x,y,z,r] of points){
  const p=new T.Vector3(x,y,z).sub(origin)
  if(path.length&&p.distanceToSquared(path.at(-1))<1e-10)radii[radii.length-1]=r
  else{path.push(p);radii.push(r)}
 }
 if(path.length===1)return new T.SphereGeometry(Math.max(...radii),12,8)
 const curve=new T.CatmullRomCurve3(path)
 const steps=6*(path.length-1),sides=10
 const {normals,binormals,tangents}=curve.computeFrenetFrames(steps,false)
 const vertices=[],indices=[],p=new T.Vector3()
 function ring(i,angle=0){
  const f=i/steps,t=curve.getUtoTmapping(f),s=t*(path.length-1)
  const j=Math.min(path.length-2,Math.floor(s))
  const r=T.MathUtils.lerp(radii[j],radii[j+1],s-j)
  const center=curve.getPoint(t).addScaledVector(tangents[i],r*sin(angle))
  const start=vertices.length/3
  for(let k=0;k<sides;k++){
   const a=2*PI*k/sides
   p.copy(center).addScaledVector(normals[i],cos(a)*r*cos(angle))
    .addScaledVector(binormals[i],sin(a)*r*cos(angle))
   vertices.push(p.x,p.y,p.z)
   if(start){
    const v=start+k,w=start+(k+1)%sides
    indices.push(v-sides,w-sides,v,v,w-sides,w)
   }
  }
 }
 for(let i=-3;i<0;i++)ring(0,i*PI/6)
 for(let i=0;i<=steps;i++)ring(i)
 for(let i=1;i<=3;i++)ring(steps,i*PI/6)
 const g=new T.BufferGeometry()
 g.setIndex(indices)
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.computeVertexNormals()
 return g
}

function primitive(type,w,h,d){
 switch(type){
 case 'box':return new RoundedBoxGeometry(w,h,d,1,Math.min(w,h,d)*.09)
 case 'sphere':return new T.SphereGeometry(.5,24,16).scale(w,h,d)
 case 'cone':return new T.ConeGeometry(.5,1,16).scale(w,h,d)
 case 'cylinder':return new T.CylinderGeometry(.5,.5,1,20).scale(w,h,d)
 case 'torus':return new T.TorusGeometry(.4,.1,10,28).scale(w,h,d*5)
 case 'gem':return new T.OctahedronGeometry(.5).scale(w,h,d)
 default:throw Error('Unknown primitive')
 }
}

export function sculpt(parts){
 const root=new T.Group(),updates=[]
 for(const [i,part] of parts.entries()){
  const [kind,color,x,y,z,w,h,d,rx=0,ry=0,rz=0,action='still']=part
  const tube=kind==='tube',motion=tube?y:action
  const geo=tube?strand(x):primitive(kind,w,h,d)
  const mat=new T.MeshPhongMaterial({color,emissive:color,emissiveIntensity:.26,
   specular:kind==='gem'?0xb8bedb:0x343142,shininess:kind==='gem'?32:21})
  const piece=new T.Mesh(geo,mat)
  if(tube)piece.position.fromArray(x[0])
  else{piece.position.set(x,y,z);piece.rotation.set(rx,ry,rz)}
  root.add(piece)
  const phase=i*2.4
  if(tube&&(motion==='sway'||motion==='flap')){
   const attr=geo.attributes.position,base=attr.array.slice()
   const amp=Math.min(.14,new T.Box3().setFromBufferAttribute(attr).getSize(new T.Vector3()).length()*.085)
   geo.computeBoundingSphere()
   geo.boundingSphere.radius+=amp*2
   attr.setUsage(T.DynamicDrawUsage)
   updates.push(t=>{
    for(let j=0;j<attr.count;j+=10){
     const f=j/attr.count
     const wave=amp*f*f*sin(t*(motion==='flap'?6:2.35)+phase-4*f)
     for(let k=j;k<Math.min(j+10,attr.count);k++){
      attr.setXYZ(k,base[k*3]+wave*.65,base[k*3+1]+wave,base[k*3+2])
     }
    }
    attr.needsUpdate=true
   })
  }else if(motion==='sway')updates.push(t=>piece.rotation.z=rz+.085*sin(2*t+phase))
  else if(motion==='pulse')updates.push(t=>piece.scale.setScalar(1+.037*sin(t*2.7+phase)))
  else if(motion==='spin')updates.push(t=>piece.rotation.y=ry+1.3*t)
  else if(motion==='flap')updates.push(t=>piece.rotation.z=rz+(piece.position.x<0?-1:1)*.38*sin(6*t))
  else if(motion==='glow')updates.push(t=>mat.emissiveIntensity=.88+.32*sin(t*3+phase))
 }
 return {root,animate(t){for(const update of updates)update(t)},dispose(){
  root.removeFromParent()
  for(const piece of root.children){piece.geometry.dispose();piece.material.dispose()}
  root.clear()
  updates.length=0
 }}
}
