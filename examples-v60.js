export const examples=[
  {
    "kind": "custom",
    "name": "Auralume Abyss",
    "unit": "point",
    "help": "Arrow keys steer your yellow sub. Touch all 3 violet divers to win. Avoid drifting spiked mines and rescue everyone within 60 seconds!",
    "count": 3,
    "seconds": 60,
    "speed": 1,
    "bonus": 0,
    "mirror": false,
    "seed": 295275990,
    "color": "#35e8cf",
    "code": "if(!s.init){s.init=1;s.x=-6.5;s.y=0;s.vx=0;s.vy=0;s.saved=[0,0,0];s.n=0;s.face=1;s.flash=0;}let P=put,S=Math.sin,C=Math.cos;let divers=[[-4,2.55],[1.4,-2.55],[6.45,2.15]];let mines=[[-2.5,.25,1.55,1.1],[.35,1.6,.95,1.45],[3.75,-.85,1.65,.93],[5.65,-1.8,.82,1.32]];if(!s.won&&!s.lost){let ax=(keys.right?1:0)-(keys.left?1:0),ay=(keys.up?1:0)-(keys.down?1:0);if(ax)s.face=ax;s.vx=(s.vx+ax*.49)*.87;s.vy=(s.vy+ay*.49)*.87;s.x=Math.max(-7.3,Math.min(7.3,s.x+s.vx*dt));s.y=Math.max(-3.22,Math.min(3.45,s.y+s.vy*dt));s.flash=Math.max(0,s.flash-dt);for(let i=0;i<3;i++){let d=divers[i],dy=d[1]+.13*S(t*2+i);if(!s.saved[i]&&(s.x-d[0])**2+(s.y-dy)**2<.78**2){s.saved[i]=1;s.n++;s.flash=.65;}}for(let i=0;i<4;i++){let m=mines[i],x=m[0]+.36*S(t*.8+i),y=m[1]+m[2]*S(t*m[3]+i*1.8);if(t>2&&(s.x-x)**2+(s.y-y)**2<.68**2)s.lost=true;}if(s.n===3&&!s.lost)s.won=true;}for(let i=0;i<10;i++){let x=-7.35+i*1.62+.28*S(t*.65+i*3),y=-3.85+((i*2.73+t*(.43+.09*(i%4)))%7.7),r=.16+.08*(i%4)+.035*S(t*2+i);let c=['#38ffd6','#65dfff','#b78aff','#54ffac'][i%4];P('ring',x,y,r,r,c);P('orb',x-r*.22,y+r*.23,r*.19,r*.19,'#dcffff');}for(let i=0;i<6;i++){let x=-7+i*2.8;P('gem',x,-3.85,.62+.18*(i%3),.65+.28*(i%2),i%2?'#146b86':'#185574',.13*S(i));}for(let i=0;i<4;i++){let m=mines[i],x=m[0]+.36*S(t*.8+i),y=m[1]+m[2]*S(t*m[3]+i*1.8),a=t*.45+i;for(let j=0;j<3;j++)P('box',x,y,.93,.095,'#ff647c',a+j*1.0472);P('orb',x,y,.68,.68,'#9a244d');P('ring',x,y,.54,.54,'#ff4969');P('orb',x-.075,y+.07,.17,.17,S(t*5+i)>0?'#fff49b':'#ff826b');}for(let i=0;i<3;i++){if(s.saved[i])continue;let x=divers[i][0],y=divers[i][1]+.13*S(t*2+i);P('ring',x,y,.95+.09*S(t*3),.95+.09*S(t*3),'#974aff');P('box',x,y-.12,.29,.51,'#bb65ff',.15*S(t*3));P('orb',x,y+.18,.46,.45,'#db97ff');P('box',x+.045,y+.19,.29,.15,'#5ef9fa');}let x=s.x,y=s.y,f=s.face;P('box',x-.55*f,y,.18,.48,'#ff9638',.2*S(t*24));P('box',x-.08*f,y+.32,.3,.25,'#ffb729');P('box',x+.015*f,y+.47,.28,.09,'#ffed82');P('orb',x,y,1.18,.65,'#ffcf24');P('orb',x+.21*f,y+.035,.43,.43,'#103e61');P('orb',x+.21*f,y+.035,.31,.31,'#66eaff');P('orb',x+.25*f,y+.1,.105,.105,'#efffff');P('box',x-.19*f,y-.19,.34,.085,'#ff922b');if(s.flash>0)P('ring',x,y,1.5+(1-s.flash)*.8,1.5+(1-s.flash)*.8,'#aaffec');s.label=s.won?'All divers aboard!':s.lost?'Mine strike!':'Divers '+s.n+'/3';",
    "writer": "Codex"
  },
  {
    "kind": "ritual",
    "name": "The Nectar of Hours",
    "unit": "point",
    "help": "Watch the little golden bee. Click the flower it hovers above to wind its mechanism and open its petals. A wrong flower resets the garden.",
    "count": 1,
    "seconds": 100,
    "speed": 1,
    "bonus": 0,
    "mirror": false,
    "seed": 295393223,
    "color": "#14243b",
    "solution": [
      2,
      1,
      3
    ],
    "code": "let order=[2,1,3];if(s.n===undefined)s.n=0;if(i>=1&&i<=3&&s.n<3)s.n=i===order[s.n]?s.n+1:0;s.won=s.n===3;s.label=s.won?'Three hearts awake. The garden sings!':'Follow the golden bee • '+s.n+' of 3 blossoms';let B=build,G='#f6bd54',L='#fff1ae',D='#754728',T='#39c9ad',N='#214e60',P=Math.PI;let xs=[-2.42,0,2.42],ys=[2.24,2.65,2.24],colors=['#ff567f','#a779ff','#31d9f5'],tips=['#ffacc1','#e0baff','#a4ffff'];for(let j=0;j<3;j++){let a=j+1,x=xs[j],y=ys[j],open=order.indexOf(a)<s.n,c=colors[j],h=tips[j];let b=(q,X,Y,Z,w,H,d,C,r=0)=>B(a,q,x+X,Y,Z,w,H,d,C,r);b('rod',0,.19,0,1.38,.32,1.38,N);b('rod',0,.38,0,1.15,.12,1.15,G);b('cone',0,.61,0,.89,.4,.89,D);b('rod',0,(y+.63)/2,0,.16,y-.63,.16,G);b('rod',0,1.03,0,.29,.15,.29,L);b('gem',-.27,1.19,.03,.54,.3,.26,T,-.4);b('gem',.28,1.42,.03,.55,.31,.27,'#72e5a1',.4);b('ring',0,y,-.12,open?1.75:1.17,open?1.75:1.17,.16,G);for(let k=0;k<8;k++){let t=k*P/4,r=open?.64:.32,X=Math.cos(t)*r,Y=Math.sin(t)*r;let w=open?.53:.31,H=open?.53:.43;b('gem',X,y+Y,open?.07:.18,w,H,open?.33:.48,k%2?c:h,t);if(k%2===0)b('orb',X*1.27,y+Y*1.27,.12,.13,.13,.13,open?L:G)}b('rod',0,y-.36,-.02,.3,.19,.3,G);b('orb',0,y,.34,open?.67:.52,open?.67:.52,.32,open?L:D);b('ring',0,y,.51,open?.54:.4,open?.54:.4,.09,G);b('gem',0,y,.57,open?.32:.21,open?.32:.21,.16,open?'#ffffff':c)}let target=s.won?1:order[s.n]-1,bx=xs[target],by=s.won?4.34:ys[target]+1.33;let bee=(q,x,y,z,w,h,d,c,r=0)=>B(4,q,bx+x,by+y,z,w,h,d,c,r);bee('orb',0,0,.44,.58,.42,.4,'#ffca32');bee('orb',-.09,0,.455,.17,.435,.41,'#43283b');bee('orb',.235,.035,.48,.32,.33,.34,'#43283b');bee('orb',.29,.075,.635,.095,.105,.07,L);bee('gem',-.34,0,.43,.2,.13,.13,G);bee('orb',-.13,.235,.33,.42,.31,.13,'#b3f6ff',-.4);bee('orb',.105,.26,.32,.32,.36,.13,'#e6fcff',.4);bee('gem',0,-.35,.47,.14,.21,.14,L);for(let side of [-1,1]){let x=side*3.55;B(0,'rod',x,1.95,-1.52,.39,3.9,.39,'#34516b');B(0,'rod',x,3.8,-1.52,.63,.23,.63,G);B(0,'cone',x,4.22,-1.52,.67,.65,.67,'#41b8b2');B(0,'gem',x,4.65,-1.52,.23,.34,.23,L)}B(0,'ring',0,2.58,-1.85,5.95,4.57,.13,'#997344');B(0,'gem',0,4.84,-1.72,.38,.47,.22,s.won?L:T);",
    "writer": "Codex"
  },
  {
    "kind": "custom",
    "name": "Lodestone Bloom",
    "unit": "point",
    "help": "Left/Right arrows to skate. Space flips magnetic gravity. Gather all 3 golden sun drops in 40 seconds to win!",
    "count": 3,
    "seconds": 40,
    "speed": 1,
    "bonus": 0,
    "mirror": false,
    "seed": 295868379,
    "color": "#45efd0",
    "code": "if(s.x===undefined){s.x=-6.5;s.y=-2.9;s.v=0;s.vy=0;s.p=-1;s.held=false;s.got=[false,false,false];s.score=0}if(!s.won&&!s.lost){if(keys.action&&!s.held){s.p=-s.p;s.vy=s.p*3} s.held=keys.action;s.v=(s.v+((keys.right?1:0)-(keys.left?1:0))*1.05)*.86;s.x=Math.max(-7.55,Math.min(7.55,s.x+s.v*dt));s.vy+=s.p*24*dt;s.y+=s.vy*dt;if(Math.abs(s.y)>2.9){s.y=s.y>0?2.9:-2.9;s.vy=0}}for(let j=-1;j<=1;j+=2){let c=j<0?'#35eac0':'#ed69bb';put('box',0,j*3.72,16,.56,'#173653');put('box',0,j*3.43,16,.09,c);for(let i=0;i<8;i++){let x=-7+i*2;let h=.22+.13*Math.sin(i*4+j+t*2);put('box',x,j*(3.42-h/2),.055,h,'#48bd94');put('gem',x+.08,j*(3.42-h),.25,.16,c,j*.6);put('orb',x-.12,j*(3.42-h-.04),.1,.1,'#a6ffdb')}}for(let i=0;i<5;i++){put('orb',-6+i*3,Math.sin(i*7+t*.7)*1.8,.06,.06,'#627fb5')}let drops=[[-4,2.7],[.5,-2.7],[5.6,2.7]];for(let i=0;i<3;i++){if(s.got[i])continue;let x=drops[i][0],y=drops[i][1]+Math.sin(t*3+i)*.12;put('ring',x,y,.88,.88,'#ff963c',t);put('gem',x,y,.55,.68,'#ffdc46',t*.8);put('orb',x-.07,y+.1,.17,.17,'#fff9b2');if(!s.lost&&!s.won&&(s.x-x)**2+(s.y-y)**2<.57){s.got[i]=true;s.score++}}let c=s.p<0?'#35eac0':'#ed69bb';put('ring',s.x,s.y,.88,.88,c,t*2);put('orb',s.x,s.y,.67,.67,'#91aac8');put('orb',s.x-.07,s.y+.08,.46,.46,'#dceeff');put('box',s.x,s.y,.31,.075,'#253853');if(s.p>0)put('box',s.x,s.y,.075,.31,'#253853');put('gem',s.x,s.y+s.p*.51,.2,.24,c);if(s.score===3)s.won=true;s.label=s.won?'Garden awakened!':s.lost?'Sunset!':('Sun drops '+s.score+'/3  |  '+(s.p<0?'SOUTH':'NORTH'))",
    "writer": "Codex"
  }
]
