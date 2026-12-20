import * as T from 'three'

// Hand-lofted bone plates. Local +Z is the face, and the hinge sits behind the molars.
export function makeSkull() {
  const root = new T.Group(), jaw = new T.Group()
  root.add(jaw)
  jaw.position.set(0,-.34,.12)
  const bone = 0xffe7bf, edge = 0xfff0cd, shade = 0xbda280, deep = 0x785d48
  const gold = 0xffba4b, bronze = 0x9b5627, voidColor = 0x060915
  const batches = new Map()
  function tri(a,b,c,col,part=root){
    if (!batches.has(part)) batches.set(part, {xyz:[],rgb:[]})
    const {xyz,rgb} = batches.get(part)
    const color = new T.Color(col)
    for (const v of [a,b,c]) {
      xyz.push(v[0]-part.position.x,v[1]-part.position.y,v[2]-part.position.z)
      rgb.push(color.r,color.g,color.b)
    }
  }
  function loft(rows, colors, part=root){
    rows.slice(1).forEach((r,k)=>{
      const q = rows[k], col = colors[k % colors.length]
      for(let i=0;i<r.length;i++){
        const j=(i+1)%r.length
        tri(q[i],q[j],r[j],col,part)
        tri(q[i],r[j],r[i],col,part)
      }
    })
  }
  function ring(y,w,d,z=0,steps=20){
    return Array.from({length:steps},(_,i)=>{
      const a=i*Math.PI*2/steps
      return [w*Math.sin(a),y,z+d*Math.cos(a)]
    })
  }
  function stroke(path,r,col){
    for(let i=1;i<path.length;i++){
      const a=new T.Vector3(...path[i-1]), b=new T.Vector3(...path[i])
      const axis=b.clone().sub(a).normalize()
      const side=axis.clone().cross(new T.Vector3(0,0,1)).normalize()
      const out=axis.clone().cross(side)
      loft([a,b].map(p=>[side,out,side.clone().negate(),out.clone().negate()].map(v=>p.clone().addScaledVector(v,r).toArray())),[col])
    }
  }
  const brow=ring(.32,.813,.785,-.03)
  loft([ring(1,.001,.001,-.08),ring(.975,.23,.25,-.075),ring(.903,.425,.44,-.06),
    ring(.78,.602,.6,-.045),ring(.59,.74,.724,-.04),ring(.43,.8,.767,-.03),brow,
    ring(.12,.81,.59,-.16),ring(-.12,.743,.5,-.19),ring(-.35,.606,.43,-.14),
    ring(-.49,.38,.31,-.08),ring(-.5,0,0)], [bone,bone,bone,bone,bone,bone,shade,shade,shade,shade,deep])
  loft([ring(-.33,.42,.317,.44),ring(-.465,.414,.344,.44),ring(-.51,.404,.344,.44),
    ring(-.555,.39,.284,.44),ring(-.72,.39,.248,.427),ring(-.77,0,0,.4)], [bone,shade,deep,voidColor,voidColor])
  loft([ring(-.74,.385,.317,.427),ring(-.81,.4,.339,.423),ring(-.935,.335,.314,.45),
    ring(-.995,.24,.235,.45),ring(-1,0,0,.45)], [deep,bone,shade,deep],jaw)

  const eyes=[]
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=128
  const ctx=canvas.getContext('2d'), gradient=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [s,a] of [[0,1],[.14,.88],[.32,.44],[.6,.12],[1,0]]) gradient.addColorStop(s,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,128,128)
  const halo=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})
  const luminous=new T.MeshBasicMaterial({color:0xbfffff,toneMapped:false})
  function glow(x,y,z,w,h){
    const sprite=new T.Sprite(halo)
    sprite.position.set(x,y,z)
    sprite.scale.set(w,h,1)
    root.add(sprite)
  }
  for (const s of [-1,1]){
    const mirror=points=>points.map(([x,y,z])=>[s*x,y,z])
    const perimeter=[...brow.slice(0,6),[.81,.12,-.16],[.72,-.145,.16],[.765,-.265,.44],
      [.61,-.367,.525],[.429,-.345,.57],[.37,-.458,.608],[.19,-.47,.74],[0,-.47,.79],[0,-.115,.798],[0,.16,.818]]
    const socket=[[.105,.095,.811],[.245,.119,.814],[.444,.185,.747],[.558,.21,.666],
      [.628,.16,.591],[.656,.084,.564],[.65,-.021,.581],[.595,-.132,.629],
      [.542,-.185,.662],[.462,-.22,.691],[.37,-.239,.72],[.26,-.226,.75],
      [.192,-.172,.779],[.125,-.11,.795],[.087,-.034,.803],[.082,.037,.806]]
    const scale=(k,dz)=>socket.map(([x,y,z])=>[.363+(x-.363)*k,-.035+(y+.035)*k,z+dz])
    const ridge=scale(1.19,.002).map(([x,y,z],i)=>[x,y,z+(i<5?.039:0)])
    loft([perimeter,ridge,socket,scale(.91,-.048),scale(.76,-.13),scale(0,-.222)].map(mirror),
      [bone,edge,shade,0x292432,voidColor])
    // Jaw strut and swept-back, individually chamfered teeth
    loft([[-.245,.62,.18,.088],[-.45,.555,.188,.092],[-.78,.45,.286,.095],[-.89,.285,.4,.089]]
      .map(([y,x,z,r])=>mirror(ring(y,r,.133,z,8).map(([a,b,c])=>[x+a,b,c]))),[shade],jaw)
    for (let i=0;i<5;i++){
      const a=(i+.5)*.295, x=.39*Math.sin(a), z=.435+.319*Math.cos(a)
      const meet=-.635+.081*(1-Math.cos(a))
      for (const lower of [true,false]){
        const y=meet+(lower?-.016:.005)+(i===2?-.034:0)
        const rows=[[lower?-.81:-.488,.76],[(lower?-.8:-.485)*.67+y*.33,1],[y+(lower?-.019:.019),.91],[y,.66],[y,0]]
        loft(rows.map(([h,k])=>mirror(ring(h,.06*k,.055*k,0,8).map(([u,v,w])=>[
          x+u*Math.cos(a)+w*Math.sin(a),v,z+w*Math.cos(a)-u*Math.sin(a)-(lower?.02:0)
        ]))),[shade,edge,bone,shade],lower?jaw:root)
      }
    }
    const eye=new T.Mesh(new T.OctahedronGeometry(1,1),luminous)
    eye.position.set(s*.334,-.023,.717)
    eye.rotation.z=s*.24
    root.add(eye)
    eyes.push(eye)
    glow(.334*s,-.023,.772,.577,.475)
    // Temple inlay follows crown facets
    for(const [h,w,d] of [[.43,.807,.773],[.472,.799,.768]]){
      stroke(mirror(ring(h,w,d,-.029).slice(0,7)),.012,gold)
    }
    stroke(mirror([[.114,.434,.754],[.235,.319,.734],[.423,.265,.669],[.597,.302,.524]]),.014,bronze)
    const hoop=new T.Mesh(new T.TorusGeometry(.103,.019,6,16),new T.MeshStandardMaterial({color:gold,metalness:.4,roughness:.36}))
    hoop.position.set(.676*s,-.36,.479)
    hoop.rotation.y=s*.53
    root.add(hoop)
  }
  const nose=[[0,-.104,.833],[.047,-.16,.83],[.132,-.336,.817],[.104,-.385,.811],
    [.047,-.382,.827],[0,-.312,.84],[-.047,-.382,.827],[-.104,-.385,.811],[-.132,-.336,.817],[-.047,-.16,.83]]
  loft([nose.map(([x,y])=>[x*1.24,(y+.25)*1.24-.25,.764]),nose,nose.map(()=>[0,-.262,.83])],[shade,voidColor])
  stroke([[-.377,.889,.184],[-.45,.752,.366],[-.376,.67,.537],[-.473,.602,.514],[-.435,.529,.594]],.011,deep)
  stroke([[-.376,.67,.537],[-.29,.645,.598],[-.287,.558,.664]],.007,deep)
  stroke([[.446,-.213,.695],[.48,-.273,.65],[.56,-.292,.594],[.56,-.34,.568]],.009,deep)
  const diamond=(k,z)=>[[0,.464+.245*k,z-.055*k],[.155*k,.464,z],[0,.464-.245*k,z+.04*k],[-.155*k,.464,z]]
  loft([diamond(1.09,.696),diamond(1,.776),diamond(.82,.811),diamond(.56,.81),diamond(0,.845)],[bronze,gold,bronze,0x092540])
  const gem=new T.Mesh(new T.OctahedronGeometry(),luminous)
  gem.scale.set(.065,.128,.034)
  gem.rotation.x=-.2
  gem.position.set(0,.464,.847)
  root.add(gem)
  glow(0,.464,.89,.381,.488)
  const surface=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72,flatShading:true,emissive:0x100b09})
  for(const [parent,{xyz,rgb}] of batches){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.computeVertexNormals()
    parent.add(new T.Mesh(geo,surface))
  }
  function update(t,talking,color="#33eeff"){
    halo.color.set(color)
    luminous.color.copy(halo.color).lerp(white,.46)
    jaw.rotation.x=.02+(talking ? .185+.115*Math.sin(19*t)+.064*Math.sin(33*t):.014*Math.sin(t*2))
    const blink=1-.9*Math.pow(Math.max(0,Math.sin(t*1.25)),160)
    for(const eye of eyes) eye.scale.set(.063,.083*blink,.042)
    halo.opacity=.89+.09*Math.sin(t*4)
  }
  const white = new T.Color(0xffffff)
  update(0,false)
  return {root,update}
}
