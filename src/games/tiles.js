// The Verdant Coil and Rune Loom share a gold-inlaid tabletop.
export function tiles(T,scene,camera,spec,api){
 const snake=spec.kind==='snake',cols=snake?11:8,rows=snake?11:12
 const color=spec.color||'#7fffee',goal=spec.count||(snake?7:3),speed=spec.speed||1
 const root=new T.Group(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),orb=new T.SphereGeometry(1,12,8)
 const cache=new Map(),pi=Math.PI
 const {round,floor,sin,cos,abs}=Math
 let seed=spec.seed>>>0,t=0,prior={},done=false,score=0,last=''
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const X=i=>i-(cols-1)/2,Y=j=>(rows-1)/2-j
 let aspect,h
 function resize(){
   if(camera.aspect===aspect)return
   aspect=camera.aspect;h=Math.max((rows+1)/1.48,(cols+1.3)/(1.94*aspect))
   camera.position.set(0,0,h/Math.tan(camera.fov*pi/360))
   camera.rotation.set(0,0,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 resize()
 scene.background=new T.Color(snake?'#071724':'#160b2f');scene.fog=null;scene.add(root)
 root.add(new T.HemisphereLight(0xffefdf,0x673da0,1.7))
 const sun=new T.DirectionalLight(0xffdb99,2.5)
 sun.position.set(-4,6,5);root.add(sun)
 const rim=new T.DirectionalLight(color,1.45)
 rim.position.set(5,-3,2);root.add(rim)
 function material(c,lit=false){
   const key=c+':'+lit
   if(!cache.has(key))cache.set(key,lit?new T.MeshBasicMaterial({color:c,toneMapped:false}):new T.MeshStandardMaterial({color:c,roughness:.43,metalness:.17}))
   return cache.get(key)
 }
 function add(group,obj,x=0,y=0,z=0){
   obj.position.set(x,y,z);group.add(obj);return obj
 }
 function shape(parent,g,c,x,y,z,w,l=w,d=w,lit=false){
   const obj=add(parent,new T.Mesh(g,material(c,lit)),x,y,z)
   obj.scale.set(w,l,d);return obj
 }
 function batch(parent,g,n,lit){
   const mesh=add(parent,new T.InstancedMesh(g,material('#ffffff',lit),n))
   mesh.frustumCulled=false;mesh.count=0
   return mesh
 }
 const proxy=new T.Object3D()
 function put(mesh,c,x,y,z,w,l=w,d=w,angle=0){
   proxy.position.set(x,y,z);proxy.scale.set(w,l,d);proxy.rotation.z=angle;proxy.updateMatrix()
   mesh.setMatrixAt(mesh.count,proxy.matrix);mesh.setColorAt(mesh.count++,new T.Color(c))
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
 }
 const decor=batch(root,cube,300),stars=batch(root,gem,500,true)
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   put(decor,(i+j)%2?'#192a42':'#223855',X(i),Y(j),-.208,.965,.965,.27)
   put(stars,'#46616e',X(i),Y(j),-.069,.046,.046,.017)
 }
 for(const s of [-1,1]){
   for(const [offset,c,w] of [[.12,'#bc8246',.17],[.22,'#ffe799',.047],[.36,'#84532e',.053]]){
     put(decor,c,(cols/2+offset)*s,0,-.21,w,rows+.74,.46)
     put(decor,c,0,(rows/2+offset)*s,-.21,cols+.74,w,.46)
   }
   for(const q of [-1,1]){
     put(decor,'#b36729',s*(cols/2+.22),q*(rows/2+.22),.04,.49,.49,.16,pi/4)
     put(stars,color,s*(cols/2+.22),q*(rows/2+.22),.12,.199,.199,.088)
   }
 }
 const nebula=batch(root,gem,500,true)
 for(let i=0;i<450;i++)put(nebula,i%3?'#74849f':'#ffe4b9',random()*66-33,random()*40-20,-4-random()*11,.012+random()*.041,.018+random()*.068,.02)
 const sigils=add(root,new T.Group(),0,0,-2)
 for(const r of [8.1,8.26,9.45])shape(sigils,new T.TorusGeometry(r,.024,5,128),'#786291',0,0,0)
 const dial=batch(sigils,gem,96,true)
 for(let i=0;i<96;i++)put(dial,i%4?'#8b737c':color,8.84*sin(i*pi/48),8.84*cos(i*pi/48),0,.08,i%4?.18:.436,.09,-i*pi/48)
 const shards=Array.from({length:40},()=>{const a=shape(root,gem,color,0,0,0,.02,.02,.02,true);a.visible=false;return a})
 let ci=0
 function burst(x,y,c){
   for(let i=0;i<10;i++){
     const o=shards[ci++%shards.length],a=i*pi/5
     o.visible=true;o.material=material(c,true);o.position.set(X(x),Y(y),.48)
     o.userData={vx:cos(a)*3,vy:sin(a)*3,life:.55+random()*.19}
   }
 }
 const hud=text=>{
   const msg=(snake?'Fruit ':'Rows ')+score+'/'+goal+'  ·  '+text
   if(msg!==last){api.hud(msg);last=msg}
 }
 function finish(reason){
   if(done)return
   done=true
   if(reason)api.lose(reason);else api.win()
 }
 let play,tap
 if(snake){
   const body=[[5,5],[4,5],[3,5],[2,5]],segments=batch(root,orb,64,false),spots=batch(root,gem,200,true)
   const head=add(root,new T.Group())
   shape(head,orb,'#1d9a86',0,0,.128,.533,.466,.38)
   shape(head,orb,'#d7ffbd',.28,0,.193,.257,.341,.282)
   for(const s of [-1,1]){
     shape(head,orb,'#fffcee',.126,.256*s,.406,.145,.135,.101)
     shape(head,orb,'#171529',.162,.238*s,.483,.078)
     shape(head,orb,'#ffffff',.187,.254*s,.551,.032,.032,.032,true)
     shape(head,gem,'#ffc941',-.32,.32*s,.23,.28,.129,.125).rotation.z=-s*.55
   }
   shape(head,gem,color,-.154,0,.507,.121,.099,.049,true)
   const tongue=shape(head,cube,'#ff6565',.577,0,.185,.248,.069,.05,true)
   const fruit=add(root,new T.Group())
   shape(fruit,gem,'#f35538',0,0,.183,.432,.488,.373)
   shape(fruit,gem,'#ffbb41',0,0,.183,.365,.414,.407)
   shape(fruit,gem,'#fff9b4',0,0,.211,.191,.265,.416,true)
   shape(fruit,orb,'#55de7c',.125,.379,.31,.204,.097,.103).rotation.z=.62
   const halo=shape(fruit,new T.TorusGeometry(.584,.025,6,32),'#ffce69',0,0,.17,1,1,1,true)
   let tx=8,ty=5,dx=1,dy=0,queued,aim,active=false,elapsed=0
   const matches=(x,y,arr=body)=>arr.some(([u,v])=>x===u&&y===v)
   const wrap=(x,n)=>(x+n)%n
   function draw(){
     segments.count=spots.count=0
     body.forEach(([x,y],i)=>{
       if(!i){head.position.set(X(x),Y(y),.052);head.rotation.z=Math.atan2(-dy,dx);return}
       const r=.27+.179*(1-i/body.length)
       put(segments,i%2?'#28ac86':'#66d69a',X(x),Y(y),.11,r*1.16,r*1.16,r*.79)
       put(spots,color,X(x),Y(y),.14+r*.76,.13,.13,.059)
       const [u,v]=body[i-1]
       if(abs(x-u)+abs(y-v)===1)put(segments,'#258971',(X(x)+X(u))/2,(Y(y)+Y(v))/2,.084,r*.8,r*.8,r*.6)
     })
     fruit.position.set(X(tx),Y(ty),0)
   }
   // Serpent waits for the first directional gesture, then runs continuously.
   function turn(a,b){
     if(a===-dx&&b===-dy&&active)return
     if(a===-dx&&b===-dy&&!active){body.reverse()}
     queued=[a,b];active=true
   }
   function next(){
     if(aim){
       const [x,y]=body[0],ax=aim[0]-x,ay=aim[1]-y
       const choices=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>!(a===-dx&&b===-dy))
       choices.sort(([a,b],[c,d])=>(c-a)*ax+(d-b)*ay)
       queued=choices.find(([a,b])=>!matches(wrap(x+a,cols),wrap(y+b,rows),body.slice(0,-1)))||choices[0]
     }
     if(queued){[dx,dy]=queued;queued=null}
     const x=wrap(body[0][0]+dx,cols),y=wrap(body[0][1]+dy,rows)
     const good=x===tx&&y===ty
     if(!good)body.pop()
     if(matches(x,y)){api.sound('bad');finish('You caught your own tail. Turn sooner.');return}
     body.unshift([x,y])
     if(aim&&x===aim[0]&&y===aim[1])aim=null
     if(good){
       api.sound('good');burst(x,y,'#ffd461');score++
       if(score===goal){draw();fruit.visible=false;hud('Feast complete');finish();return}
       const choices=[]
       for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
         const d=abs(x-i)+abs(y-j)
         if(!matches(i,j)&&d>=2&&d<=5)choices.push([i,j])
       }
       const target=choices[floor(random()*choices.length)]
       if(target)[tx,ty]=target
       else do{tx=floor(random()*cols);ty=floor(random()*rows)}while(matches(tx,ty))
       hud('Edges wrap • avoid your tail')
     }
     draw()
   }
   tap=(x,y)=>{if(x>=0&&x<cols&&y>=0&&y<rows){aim=[x,y];active=true}}
   hud('Tap fruit or steer with arrows • edges wrap');draw()
   play=(dt,k)=>{
     for(const [key,a,b] of [['up',0,-1],['down',0,1],['left',-1,0],['right',1,0]])if(k[key]&&!prior[key]){aim=null;turn(a,b)}
     if(k.action&&!prior.action)active=true
     if(active){
       elapsed+=dt
       const period=Math.max(.085,Math.min(.25/speed,(spec.seconds||30)/(goal*6.5)))
       while(elapsed>=period&&!done){elapsed-=period;next()}
     }
     tongue.scale.x=.145+.128*sin(12*t);halo.scale.setScalar(.92+.118*cos(t*4));fruit.rotation.y=.239*sin(4*t)
   }
 }else{
   const palette=['#ff8261','#42debf','#cb7ffc','#ffe189','#78baff']
   const pieces=[[[0,0],[1,0]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0]],[[0,0],[1,0],[0,1],[1,1]]]
   const slabs=batch(root,cube,145),runes=batch(root,gem,145,true),rimTiles=batch(root,cube,145)
   const empty=()=>Array(cols).fill(-1),grid=Array.from({length:rows},empty)
   let shapeIndex=-1,piece,px,py,fall=0,hold=0,landing=0,aimed=-1
   // A pair of aligned sockets starts the first line. Every third clear reveals another seam.
   function seam(gap){
     const line=empty().map((_,i)=>i===gap||i===gap+1?-1:floor(random()*palette.length))
     grid.shift();grid.push(line)
   }
   seam(3)
   function valid(x,y,points=piece){
     return points.every(([a,b])=>x+a>=0&&x+a<cols&&y+b>=0&&y+b<rows&&grid[y+b][x+a]===-1)
   }
   function spawn(gift=false){
     shapeIndex=gift?0:floor(random()*pieces.length)
     piece=pieces[shapeIndex]
     py=0;px=3;fall=0;aimed=-1
     if(!valid(px,py))finish('The loom overflowed. Build lower and follow the sockets.')
   }
   function paint(){
     slabs.count=runes.count=rimTiles.count=0
     function putTile(x,y,index,live){
       put(rimTiles,live?'#ffeb9e':'#583a65',X(x),Y(y),.001,.969,.969,.101)
       put(slabs,palette[index],X(x),Y(y),.112,.823,.823,.19)
       put(runes,live?'#fffdbe':'#ffe1d8',X(x),Y(y),.21,.118+index*.022,.245,.059,index*pi*.25)
     }
     grid.forEach((row,y)=>row.forEach((cell,x)=>{if(cell>=0)putTile(x,y,cell,false)}))
     landing=py
     while(valid(px,landing+1))landing++
     for(const [a,b] of piece){
       if(landing!==py){
         put(rimTiles,color,X(px+a),Y(landing+b),-.029,.905,.905,.059)
         put(runes,'#ffffff',X(px+a),Y(landing+b),.03,.115,.168,.049)
       }
       putTile(px+a,py+b,shapeIndex,true)
     }
   }
   function lock(){
     for(const [a,b] of piece)grid[py+b][px+a]=shapeIndex
     let cleared=0
     for(let y=rows-1;y>=0;y--){
       if(!grid[y].every(c=>c>=0))continue
       for(let x=0;x<cols;x+=2)burst(x,y,'#fff4aa')
       grid.splice(y,1);grid.unshift(empty());cleared++;y++
     }
     score+=cleared
     api.sound(cleared?'good':'hit')
     if(score>=goal){paint();hud('Loom restored');finish();return}
     const gift=cleared&&grid[0].every(x=>x===-1)&&grid[1].every(x=>x===-1)
     if(gift)seam(1+floor(random()*5))
     spawn(gift)
     hud('Arrows move • ↑ turn • Space drop')
     paint()
   }
   function rotate(){
     const next=piece.map(([a,b])=>[-b,a])
     const edge=Math.min(...next.map(v=>v[0]))
     next.forEach(v=>v[0]-=edge)
     for(const kick of [0,-1,1,-2,2])if(valid(px+kick,py,next)){
       px+=kick;piece=next;api.sound('hit');paint();break
     }
   }
   tap=(x,y)=>{
     if(y<2){rotate();return}
     if(x<0||x>=cols)return
     if(x===aimed){py=landing;lock();return}
     aimed=x
     while(x!==px&&valid(px+Math.sign(x-px),py))px+=Math.sign(x-px)
     paint()
   }
   spawn(true);paint();hud('Tap column to aim • tap again to drop')
   play=(dt,k)=>{
     if(k.up&&!prior.up)rotate()
     const dir=+!!k.right-!!k.left
     hold-=dt
     if(dir&&(hold<=0||k.right&&!prior.right||k.left&&!prior.left)){
       if(valid(px+dir,py))px+=dir
       hold=.169;paint()
     }
     if(k.action&&!prior.action){py=landing;lock();return}
     fall+=dt*(k.down?10:1)
     const period=.67/speed
     while(fall>=period&&!done){
       fall-=period
       if(valid(px,py+1)){py++;paint()}else lock()
     }
   }
 }
 return {
   tick(dt,k){
     if(done)return
     resize();t+=dt;sigils.rotation.z=.059*t;nebula.rotation.z=-.006*t
     play(dt,k);prior={...k}
     for(const m of shards)if(m.visible){
       const a=m.userData;a.life-=dt
       m.visible=a.life>0;m.position.x+=dt*a.vx;m.position.y+=dt*a.vy
       m.rotation.z+=dt*4;m.scale.setScalar(Math.max(.001,a.life*.135))
     }
   },
   pointer(u,v){if(!done){resize();tap(round((u*2-1)*h*aspect+(cols-1)/2),round((v*2-1)*h+(rows-1)/2))}},
   dispose(){done=true}
 }
}
