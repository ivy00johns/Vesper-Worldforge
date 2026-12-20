// The court of the Hollow Vault. Geometry is batched by moving joint and finish.
export function beast(T,kind,color='#54ffec'){
 const root=new T.Group(),batches=new Map(),actions=[]
 const {sin,cos,PI}=Math,TAU=PI*2
 const gold='#ffc357',light='#ffed9a',brass='#a05a24',ink='#180e27',white='#fff6db'
 const stone=new T.MeshStandardMaterial({vertexColors:true,metalness:.08,roughness:.63,side:T.DoubleSide})
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.43,roughness:.29,side:T.DoubleSide})
 const magic=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide})
 const finish=c=>[gold,light,brass].includes(c)?metal:[color,'#ffffff'].includes(c)?magic:stone
 function joint(parent,x=0,y=0,z=0){
   const j=new T.Group();parent.add(j);j.position.set(x,y,z);return j
 }
 function add(parent,g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
   const m=finish(c)
   if(!batches.has(parent))batches.set(parent,new Map())
   const bins=batches.get(parent)
   if(!bins.has(m))bins.set(m,{p:[],n:[],c:[]})
   const b=bins.get(m),tint=new T.Color(c)
   g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z))
   const p=g.attributes.position,n=g.attributes.normal
   for(let i=0;i<(g.index?.count??p.count);i++){
     const k=g.index?g.index.getX(i):i
     b.p.push(p.getX(k),p.getY(k),p.getZ(k));b.n.push(n.getX(k),n.getY(k),n.getZ(k))
     b.c.push(tint.r,tint.g,tint.b)
   }
   g.dispose()
 }
 function oval(p,c,x,y,z,a,b=a,d=a,rz=0,rx=0,ry=0){
   const s=a>.18?18:a>.05?12:8
   add(p,new T.SphereGeometry(1,s,s/2).scale(a,b,d),c,x,y,z,rx,ry,rz)
 }
 function box(p,c,x,y,z,w,h,d,rz=0,rx=0){
   add(p,new T.BoxGeometry(w,h,d),c,x,y,z,rx,0,rz)
 }
 function gem(p,c,x,y,z,a,b=a,d=a){
   add(p,new T.OctahedronGeometry().scale(a,b,d),c,x,y,z)
 }
 function ring(p,c,x,y,z,r,w,rx=0,ry=0){
   add(p,new T.TorusGeometry(r,w,6,26),c,x,y,z,rx,ry)
 }
 // Path radii are interpolated in the same parameter as the centerline.
 function sweep(p,c,points){
   const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
   const steps=4*(points.length-1),sides=9
   const frames=curve.computeFrenetFrames(steps,false),vertices=[],idx=[]
   for(let i=0;i<=steps;i++){
     const t=i/steps,a=curve.getPointAt(t),u=curve.getUtoTmapping(t)*(points.length-1)
     const j=Math.min(points.length-2,Math.floor(u)),r=T.MathUtils.lerp(points[j][3],points[j+1][3],u-j)
     for(let k=0;k<sides;k++){
       const angle=TAU*k/sides
       const v=a.clone().addScaledVector(frames.normals[i],r*cos(angle)).addScaledVector(frames.binormals[i],r*sin(angle))
       vertices.push(v.x,v.y,v.z)
       if(i){const x=i*sides+k,y=i*sides+(k+1)%sides;idx.push(x-sides,y-sides,x,x,y-sides,y)}
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(idx);g.computeVertexNormals()
   add(p,g,c)
 }
 function eyes(p,x,y,z,r,iris){
   for(const s of [-1,1]){
     const j=joint(p,x*s,y,z)
     oval(j,ink,0,0,0,r*1.12,r*1.22,r*.62)
     oval(j,iris,0,0,r*.08,r,r*1.12,r*.65)
     oval(j,ink,-s*r*.06,0,r*.34,r*.79,r*.95,r*.47)
     oval(j,'#ffffff',-r*.24,r*.34,r*.76,r*.25)
     oval(j,'#ffffff',r*.35,-r*.29,r*.73,r*.11)
     actions.push(t=>{j.scale.y=1-.95*Math.pow(Math.max(0,cos(t*1.94+1.3)),200)})
   }
 }
 function crown(p,y,r){
   ring(p,brass,0,y,0,r,.045,PI/2)
   ring(p,gold,0,y+.035,0,r,.036,PI/2)
   for(let i=0;i<8;i++){
     const a=i*PI/4,x=sin(a)*r,z=cos(a)*r,h=i%2?.085:.14
     gem(p,gold,x,y+.064,z,.068,h,.066)
     oval(p,light,x,y+.064+h,z,.022)
   }
   gem(p,color,0,y+.07,r+.055,.042,.067,.024)
 }
 const body=joint(root)
 if(kind==='octopus'){
   const head=joint(body,0,.78,0)
   oval(head,'#d74678',0,.015,0,.5,.47,.44)
   oval(head,'#ff8b86',0,-.165,.05,.445,.32,.4)
   oval(head,'#ffbf92',0,-.27,.17,.295,.2,.277)
   eyes(head,.193,-.058,.413,.126,'#54d8db')
   for(const s of [-1,1]){
     oval(head,'#f43c6b',s*.314,-.166,.347,.068,.033,.028)
     for(let k=0;k<4;k++)oval(head,'#ffc696',s*(.15+k*.073),.262-.029*k,.32-.025*k,.037-.006*k)
   }
   oval(head,ink,0,-.24,.442,.058,.047,.012)
   ring(head,'#e95d6e',0,-.24,.45,.057,.019)
   crown(head,.402,.216)
   actions.push((t,a)=>{head.position.y=.78+.026*sin(2*t);head.rotation.z=.048*sin(t*1.7);head.rotation.y=(a?.2:.08)*sin(t)})
   for(let i=0;i<8;i++){
     const a=TAU*(i+.5)/8,base=joint(body,.15*sin(a),.37,.15*cos(a))
     base.rotation.y=a
     const arm=joint(base),high=i===1||i===6
     const points=[[0,.14,0,.14],[0,-.04,.14,.138],[0,-.194,.34,.117],[0,-.238,.51,.084],[0,high?.02:-.16,.7,.06],[.04,high?.19:-.06,.64,.044],[.05,high?.12:-.038,.55,.005]]
     sweep(arm,'#db426d',points)
     for(let k=1;k<5;k++){
       const [,y,z,r]=points[k]
       oval(arm,'#ffac83',0,y-r*.72,z+r*.46,.57*r,.38*r,.57*r)
     }
     actions.push((t,on)=>{arm.rotation.x=-.05-(on?.21:.08)*(.5+.5*sin(t*2.5+a*2));arm.rotation.y=.066*sin(t*2+a)})
   }
 }else if(kind==='chest'){
   const wood='#722235',panel='#ac3b34'
   box(body,wood,0,.43,0,1.53,.69,.99)
   for(let i=-1;i<=1;i++)box(body,panel,0,.42+i*.182,0,1.55,.165,1.012)
   for(const y of [.125,.726])box(body,gold,0,y,0,1.63,.082,1.07)
   const lid=joint(body,0,.77,-.5)
   for(const x of [0,-.655,.655]){
     const w=x?.124:1.55
     add(lid,new T.CylinderGeometry(.51,.51,w,16,1,false,0,PI),x?gold:wood,x,0,.5,0,0,PI/2)
     if(x){
       box(body,gold,x,.426,0,w,.6,1.046)
       box(body,brass,x,.426,0,.078,.6,1.051)
       for(const y of [.22,.42,.62])for(const s of [-1,1])oval(body,light,x,y,s*.528,.031)
       for(let i=0;i<7;i++)oval(lid,light,x,.51*sin(PI*(i+.5)/7),.5+.51*cos(PI*(i+.5)/7),.028)
     }
   }
   for(let i=0;i<10;i++){
     const a=PI*(i+.5)/10
     box(lid,i%2?panel:'#8d322f',0,.511*sin(a),.5+.511*cos(a),1.19,.145,.022,0,-a)
   }
   for(const s of [-1,1]){
     ring(body,gold,s*.83,.51,0,.124,.023,0,PI/2)
     for(const q of [-1,1])box(body,brass,s*.667,.076,q*.404,.2,.15,.184)
     for(let i=0;i<3;i++)gem(body,gold,s*(.25+.12*i),.435,.512,.044,.068,.027)
   }
   box(body,ink,0,.775,0,1.44,.038,.94)
   for(let i=0;i<30;i++)oval(body,i%4?gold:light,.58*sin(i*5),.82+.034*cos(i*8),.4*cos(i*4),.094,.027,.094)
   box(lid,gold,0,.02,.5,1.63,.073,1.08)
   box(lid,brass,0,-.016,1.05,.35,.35,.065,PI/4)
   box(lid,gold,0,-.016,1.093,.297,.297,.04,PI/4)
   gem(lid,ink,0,-.016,1.13,.116,.161,.036)
   gem(lid,color,0,-.016,1.17,.074,.123,.034)
   actions.push((t,a)=>{lid.rotation.x=a?-1.07+.045*sin(t*4):-.004-.022*Math.pow(Math.max(0,sin(t*3)),8)})
 }else if(kind==='owl'){
   const head=joint(body,0,.973,0)
   oval(body,'#663346',0,.568,0,.464,.523,.37)
   for(let i=0;i<4;i++){
     const y=.25+i*.114
     for(let k=-2;k<=2;k++)oval(body,(i+k)%2?white:'#e8a363',k*.118,y,.263+.049*i-.02*k*k,.091,.129,.045,k*.15)
   }
   oval(head,'#64243b',0,.065,0,.568,.467,.403)
   for(const s of [-1,1]){
     sweep(head,'#8b3244',[[s*.32,.24,0,.21],[s*.497,.395,0,.127],[s*.556,.595,-.07,.005]])
     oval(head,'#ffdb99',s*.22,.019,.286,.281,.309,.144)
     oval(head,white,s*.22,.039,.325,.252,.25,.128)
     sweep(head,brass,[[0,.14,.46,.018],[s*.25,.267,.404,.049],[s*.514,.34,.187,.002]])
     const wing=joint(body,s*.345,.813,0)
     for(let i=0;i<5;i++)oval(wing,['#8c3141','#ac4042','#df6a37','#f3a357','#ffe394'][i],s*(.145+.051*i),-.25+.025*i,.165-i*.067,.106,.353,.111,s*(.15+.109*i))
     for(let k=-1;k<=1;k++)oval(body,gold,s*.218+k*.073,.069,.191,.05,.058,.145)
     actions.push((t,a)=>{wing.rotation.z=s*((a?1.05:.09)+.1*sin(t*3))})
   }
   eyes(head,.214,.006,.435,.163,gold)
   gem(head,gold,0,-.099,.524,.09,.135,.103)
   gem(head,color,0,.284,.383,.059,.095,.055)
   actions.push((t,a)=>{head.rotation.y=.37*sin(t*1.3);head.rotation.z=.094*cos(t*2)+(a?.15:0)})
 }else if(kind==='tree'){
   const bark='#72384c'
   const trunk=[[0,.035,0,.211],[-.19,.34,.031,.145],[.11,.674,.025,.114],[.049,.993,0,.079],[.29,1.32,-.064,.014]]
   sweep(body,bark,trunk)
   for(let i=0;i<8;i++){
     const a=i*PI/4
     sweep(body,i%2?brass:bark,[[-.06,.162,0,.092],[.28*cos(a),.066,.28*sin(a),.061],[.47*cos(a-.3),.031,.47*sin(a-.3),.005]])
   }
   sweep(body,gold,trunk.map(([x,y,z,r])=>[x,y,z+r,.015]))
   const tops=[[-.56,.748,.01],[.55,.97,.15],[-.293,1.21,-.18],[.235,1.422,-.025],[-.04,1.066,.377]]
   for(const [i,[x,y,z]] of tops.entries()){
     const [u,v,w]=trunk[i===0?1:i===3?3:2]
     sweep(body,bark,[[u,v,w,.082],[x*.66,y-.19,z,.046],[x,y,z,.018]])
     const leaves=joint(body,x,y,z)
     for(let j=0;j<14;j++){
      const a=TAU*j/14,r=j%2?.192:.113
      oval(leaves,['#146860','#29aa87','#70eaaa','#bbffe1'][j%4],cos(a)*r,.027*(j%4),sin(a)*r,.155,.113,.131,.33*sin(a))
     }
     for(let j=0;j<5;j++){
       const a=j*TAU/5
       gem(leaves,j%2?light:color,.21*cos(a),-.071,.221*sin(a),.029,.058,.029)
     }
     if(i<3){
       const length=.23+.08*i
       box(leaves,gold,0,-length/2,.17,.009,length,.009)
       gem(leaves,color,0,-length,.17,.046,.089,.046)
       ring(leaves,gold,0,-length,.17,.097,.008)
     }
     actions.push((t,a)=>{leaves.rotation.z=(a?.21:.085)*sin(t*2+i);leaves.position.y=y+.02*cos(t*1.3+i)})
   }
 }else if(kind==='dragon'){
   const skin='#b12943'
   const coil=[]
   for(let i=0;i<=19;i++){
     const a=i*.383
     const r=.59-.008*i
     coil.push([r*sin(a),.176+.009*i,r*cos(a),.152])
   }
   coil.push([.737,.38,.45,.104],[.84,.552,.422,.067],[.761,.632,.351,.004])
   sweep(body,skin,coil)
   oval(body,'#822442',0,.416,-.02,.426,.421,.355)
   oval(body,'#efa855',0,.48,.128,.299,.348,.256)
   for(let i=0;i<3;i++)oval(body,gold,0,.401+i*.108,.357,.213,.018,.039)
   const head=joint(body,0,.917,.117)
   oval(head,skin,0,0,0,.416,.374,.342)
   oval(head,'#e85642',0,-.152,.29,.293,.154,.212)
   oval(head,'#f4ac65',0,-.228,.251,.274,.128,.211)
   for(const s of [-1,1]){
     oval(head,ink,s*.114,-.101,.481,.044,.026,.012)
     sweep(head,gold,[[s*.208,.184,-.061,.119],[s*.362,.366,-.15,.083],[s*.427,.631,-.32,.003]])
     for(let i=0;i<3;i++)sweep(head,i%2?skin:'#ed6436',[[s*.261,.13-i*.103,0,.109],[s*.425,.166-i*.122,-.07,.072],[s*.57,.266-i*.148,-.2,.002]])
     sweep(head,'#f47343',[[s*.052,.087,.35,.03],[s*.23,.174,.286,.06],[s*.445,.227,.11,.003]])
     const wing=joint(body,s*.259,.565,-.158)
     const spine=[s*.237,.545,-.162]
     const edge=[[0,0,0],[s*.47,-.064,-.209],[s*.646,.284,-.195],[s*.647,.827,-.13],spine]
     for(let k=0;k<3;k++){
       const g=new T.BufferGeometry()
       const a=edge[k],b=edge[k+1]
       const m=a.map((v,j)=>(v+b[j])*.41+spine[j]*.18)
       g.setAttribute('position',new T.Float32BufferAttribute([...spine,...a,...m,...spine,...m,...b],3))
       g.computeVertexNormals()
       add(wing,g,k%2?'#ed5429':'#ff8735')
       sweep(wing,skin,[[...spine,.03],[...b,.01]])
     }
     sweep(wing,'#772343',[[0,0,0,.074],[...spine,.056],[...edge[3],.017]])
     gem(wing,gold,...spine,.041,.113,.047)
     actions.push((t,a)=>{wing.rotation.y=s*(.29+.32*sin(t*(a?5:2)));wing.rotation.z=s*(a?.16:.047)*sin(2*t)})
   }
   eyes(head,.181,.032,.292,.099,gold)
   gem(head,color,0,.173,.304,.045,.078,.018)
   actions.push((t,a)=>{head.rotation.y=.21*sin(1.45*t);head.position.y=.917+.028*sin(2.8*t)+(a?.077:0)})
 }else throw Error('Unknown court creature '+kind)
 for(const [joint,bins] of batches)for(const [material,b] of bins){
   const g=new T.BufferGeometry()
   for(const [name,v] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(name,new T.Float32BufferAttribute(v,3))
   const mesh=new T.Mesh(g,material)
   joint.add(mesh)
 }
 batches.clear()
 const glow=new T.Color(color)
 function update(t,active=false){
   for(const f of actions)f(t,active)
   stone.emissive.copy(glow).multiplyScalar(active?.097+.045*sin(t*4):.008)
   metal.emissive.set(gold).multiplyScalar(active?.27:.082)
 }
 update(0)
 return {root,update}
}
