export function painter(canvas){
 const c=canvas.getContext('2d')
 canvas.width=1440;canvas.height=630;c.scale(1.5,1.5)
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const disk=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,1,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  box(x-r,y-r,2*r,2*r,g)
 }
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill()}
 function diamond(x,y,s,col){poly([[x,y-s],[x+s*.66,y],[x,y+s],[x-s*.66,y]],col)}
 function arch(x,y,r,h,col){disk(x,y,r,col);box(x-r,y,2*r,h,col)}
 const bg=c.createLinearGradient(0,0,0,420)
 bg.addColorStop(0,'#080f24');bg.addColorStop(.52,'#223051');bg.addColorStop(1,'#773346')
 box(0,0,960,420,bg)
 for(let x=0;x<1100;x+=120){
  arch(x,146,48,310,'#18223f');arch(x,146,40,280,'#10192f')
  for(let h=130;h<375;h+=30)box(x+48,h,24,26,'#293452')
 }
 glow(476,114,285,'#3b9cc9a0')
 disk(476,110,65,'#b8e6ef');disk(492,96,60,'#2f5476')
 for(let i=0;i<150;i++)disk((i*167)%960,(i*i*77)%245,.9,'#c7fafa88')
 for(const x of [0,241,478,715,952]){
  if(x!==478){
   for(let y=0;y<420;y+=44){
    box(x-28,y,56,43,'#121426');box(x-23,y,39,41,'#1d2139');box(x-24,y,6,41,'#282844')
   }
   for(let y of [62,86,310]){box(x-40,y,80,16,'#111328');box(x-40,y,80,4,'#383553')}
  }
  for(let i=0;i<18;i++){
   const a=i/17
   box(x+14+a*12,-5+i*7,4,8,'#090d20')
   box(x+12+a*12,-4+i*7,9,3,'#20213a')
  }
 }
 for(let x of [120,361,597,833]){
  for(let i=0;i<13;i++){
   const a=i/12*Math.PI
   c.save();c.translate(x+120*Math.cos(a),96-120*Math.sin(a));c.rotate(-a)
   box(-32,-16,70,31,'#101224');box(-33,-15,8,30,'#232641');c.restore()
  }
 }
 for(let x of [47,288,670,916]){
  poly([[x-20,-20],[x+20,-20],[x+20,104],[x,124],[x-20,104]],'#5d234b')
  box(x-17,0,2,104,'#ae674c');box(x+15,0,2,104,'#ae674c')
  diamond(x,74,19,'#daa85e');diamond(x,74,14,'#642743');diamond(x,74,7,'#ffe3a3')
 }
 for(let x=0;x<975;x+=11){
  const h=(x*37)%64+28
  poly([[x,408],[x+4,408-h],[x+22,408]],'#190f21')
 }
 const lava=c.createLinearGradient(0,300,0,420);lava.addColorStop(0,'#ff551100');lava.addColorStop(1,'#fe4814bb')
 box(0,300,960,120,lava)
 const back=document.createElement('canvas');back.width=1440;back.height=630;back.getContext('2d').drawImage(canvas,0,0)
 return s=>{
 const t=s.age,p=s.p
 c.drawImage(back,0,0,960,420)
 for(let i=0;i<80;i++){
  let x=i*41%958+Math.sin(t+i)*5,y=413-(t*(16+i%20)+i*i*13)%145
  box(x,y,2,3,'#ffb855aa')
 }
 for(let i=0;i<960;i+=6){
  const y=396+Math.sin(t*3+i*.079)*3+Math.cos(i*.036-t*4)*2
  box(i,y,6,32,'#ee452b');box(i,y,6,5,'#ffa434');box(i,y,6,1.7,'#fff197')
 }
 arch(903,189,31,51,'#bc955e');arch(903,189,28,51,'#3c384c');arch(903,189,23,51,'#f7c375');arch(903,189,20,51,'#fff1bf')
 glow(903,205,81,'#ffd0668c');diamond(903,141+Math.sin(t*3)*3,8,'#ffe69d')
 for(const {x,y,w,magic} of s.tiles){
  const cap=magic?'#bb84ff':'#64dfd9'
  poly([[x,y],[x+w,y],[x+w-6,y+25],[x+w*.64,y+29],[x+w*.5,y+40],[x+w*.28,y+29],[x+7,y+24]],magic?'#422466':'#0e1426')
  box(x,y,w,10,magic?'#784baa':'#326278')
  box(x,y,w,3,cap);box(x+2,y+3,w-4,2,'#ffffff52')
  for(let i=0;i<Math.floor(w/20);i++){
   box(x+4+i*19,y+11,17,8+i%3*3,'#272a44');box(x+5+i*19,y+11,15,2,'#413a55')
  }
  diamond(x+w/2,y+16,7,'#13142c');diamond(x+w/2,y+16,4,cap)
 }
 for(const {x,y} of s.orbs){
  glow(x,y,27,'#ffd85c77');diamond(x,y,11,'#ffad27');diamond(x,y-1,8,'#ffe47a');diamond(x-1,y-3,4,'#fffdda')
 }
 c.save();c.translate(p.x,p.y);c.scale(p.face,1)
 const a=p.grounded?Math.sin(t*18)*Math.min(3,Math.abs(p.vx)/60):2
 box(-8,8+a/2,6,5,'#241937');box(3,8-a/2,6,5,'#241937')
 poly([[-6,-4],[-10,10],[-23,6+Math.sin(t*12)*3],[-11,1]],p.color)
 box(-8,-4,16,14,p.color);box(-8,5,16,3,'#392348')
 box(-10,-12,20,13,p.color);box(-7,-14,14,3,p.color)
 box(-7,-9,17,9,'#11112a');box(-1,-7,3,4,'#69faff');box(6,-7,3,4,'#69faff')
 box(-9,0,18,3,'#ffc762');box(-4,9,11,1,'#ede2ff')
 c.restore()
 }
}
