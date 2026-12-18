import {studio} from './studio.js'
const tau=Math.PI*2,{sin,cos,abs,max,min,pow,sqrt,PI}=Math
const clamp=x=>min(1,max(0,x))
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296}
function grad(g,cs){cs.forEach((s,i)=>Array.isArray(s)?g.addColorStop(...s):g.addColorStop(i/(cs.length-1),s));return g}
function glow(c,x,y,w,h,a){c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,a);g.addColorStop(1,a.startsWith('#')&&a.length>=7?a.slice(0,7)+'00':a.startsWith('hsla')?a.slice(0,a.lastIndexOf(','))+',0)':'transparent');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
function star(c,x,y,r,col){c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();c.moveTo(0,-r*1.4);for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,i%2?0:i?-r:r,i%2?i===1?r*1.4:-r*1.4:0)}c.fill();c.restore()}
export function landscape(canvas){
 const c=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight,d=min(2,devicePixelRatio||1),R=rng(607),Y=h*.729
 canvas.width=w*d;canvas.height=h*d;c.scale(d,d)
 c.fillStyle=grad(c.createLinearGradient(0,0,0,h),['#090c20','#14183a','#292459','#695593','#1d2045','#090c21']);c.fillRect(0,0,w,h)
 glow(c,w/2,Y,w*.6,h*.47,'#d6a2fb6b')
 glow(c,w*.18,h*.44,w*.5,h*.41,'#4951ad54')
 glow(c,w*.81,h*.39,w*.38,h*.42,'#6034925c')
 // Ribbon-like northern lights follow the outline of the valley.
 for(let x=0;x<w+1;x++){
  const u=x/w,y=h*(.466+.049*sin(u*9+.3)+.038*sin(u*16+2.3)+.018*sin(u*23)),e=h*(.18+.05*cos(19*u)+R()*.022)
  c.globalAlpha=(.38+.62*abs(2*u-1))*(.76+.24*R())
  c.fillStyle=grad(c.createLinearGradient(x,y-e,x,y+e*.38),['#829dff00','#8567f716',u<.5?'#77b9ff30':'#ca8dff32',u<.5?'#69e4f833':'#db94ed40','#b187f600'])
  c.fillRect(x,y-e,1.2,e*1.39)
 }
 c.globalAlpha=1
 // Delicate bands of haze above the two valleys.
 for(let i=0;i<360;i++){let x=R()*w,y=Y-(.3+.14*sin(x/w*7)+R()*.24)*h;glow(c,x,y,10+R()*w*.14,R()*h*.09,'rgba(176,153,248,'+R()*.04+')')}
 for(let i=0;i<w*h/780;i++){
  let x=R()*w,y=R()*Y,r=pow(R(),6),a=R()*.69+.19
  if(abs(x/w-.5)<.2&&y<h*.24)a*=.45
  c.globalAlpha=a;c.fillStyle=R()<.22?'#ffdcae':'#e0e3ff'
  if(r>.94){glow(c,x,y,11,11,'#ceb3ff85');star(c,x,y,1.5+R()*2.3,'#faf5ff')}
  else{c.beginPath();c.arc(x,y,.25+r*1.12,0,tau);c.fill()}
 }
 c.globalAlpha=1
 for(let [x,y,s] of [[.81,.19,1],[.18,.39,.6],[.68,.48,.4]]){
  x*=w;y*=h;let dx=min(w*.14,132)*s,dy=-dx*.48
  c.fillStyle=grad(c.createLinearGradient(x,y,x+dx,y+dy),['#efeaffaa','#b6adff33','transparent'])
  c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.lineTo(x+.7,y+1.1);c.fill();glow(c,x,y,6,6,'#fff9')
 }
 for(let i=0;i<120;i++){let x=w*R(),y=Y-h*(.025+.2*R());glow(c,x,y,w*R()*.14,1+R()*6,'#f3b5f514')}
 function ground(k,x){let m=abs(x/w-.5)*2;return Y+h*(.011*k-.06-m*(.18-.037*k)+(.022*sin(16*x/w+k*6.92)+.015*cos(32*x/w+k*2)+.006*sin(x/12+k))*(.28+m)+.009*sin(7*x/w+k*9))}
 for(let k=0;k<5;k++){
  let color=['#59528b','#464376','#30325d','#202448','#111932'][k]
  c.fillStyle=grad(c.createLinearGradient(0,Y-h*.24,0,Y),[color,color,['#967eb0','#706197','#51467a','#292d57','#131c38'][k]])
  c.beginPath();c.moveTo(0,Y)
  for(let x=0;x<=w+1;x+=1)c.lineTo(x,ground(k,x)-R()*2.8)
  c.lineTo(w,Y);c.fill()
  if(k>1)for(let x=0;x<w;x+=.7+R()*3){
   let y=ground(k,x),size=R()*R()*(k-1)*9*(abs(x/w-.5)*2+.14)+2
   tree(x,y+1,size)
  }
 }
 function tree(x,y,s){c.beginPath();c.moveTo(x,y-s);for(let i=2;i<=9;i++){c.lineTo(x-s*.017*i,y-s+i*s*.108);c.lineTo(x-s*.009*i,y-s+i*s*.1)}c.lineTo(x,y);for(let i=9;i>=2;i--){c.lineTo(x+s*.017*i,y-s+i*s*.108);c.lineTo(x+s*.009*i,y-s+i*s*.08)}c.fill()}
 c.fillStyle=grad(c.createLinearGradient(0,Y,0,h),['#544f88','#292957','#10142f','#090d21']);c.fillRect(0,Y,w,h-Y)
 glow(c,w/2,Y,w*.36,h*.19,'#c097f290')
 c.save();c.globalAlpha=.32
 for(let i=1;i<h*.15;i+=2){let a=i/(h*.15);c.globalAlpha=.47*(1-a);c.drawImage(canvas,0,Math.floor((Y-i-2)*d),canvas.width,Math.ceil(2*d),R()*13-6,Y+i-1,w,2)}
 c.restore()
 for(let i=0;i<w*1.7;i++){
  let x=w*R(),y=h*.27*R()**2,a=(1-y/(h*.27))*(1-abs(x/w-.5)*1.7)
  c.fillStyle='rgba(204,189,255,'+R()*a*.37+')';c.fillRect(x,Y+y,R()*(7+y*.42),.3+R())
 }
 for(let j of [-1,1]){
  let start=j<0?0:w
  for(let k=0;k<4;k++){
   c.fillStyle=['#141937','#10152e','#0c1128','#080e20'][k]
   let b=w*(.3-.055*k)
   for(let i=0;i<=b;i+=2){
    let x=start-j*i,y=Y+h*(.053*k-.062*(1-i/b)**2+.33*(i/b)**8)+sin(i/17)*2
    c.fillRect(x-1,y,3,h-y);tree(x,y+2,(.27+R()*.73)*(h*(.14+k*.05)*(1-i/b)**2+4))
   }
  }
  for(let i=0;i<16;i++){
   let x=start-j*w*(.26+R()*.13),y=Y-R()*6-1
   glow(c,x,y,7,5,'#ffac5c73');c.fillStyle='#ffdc9e';c.fillRect(x,y,1.6,.9)
   for(let t=1;t<11;t++){c.globalAlpha=R()*.37;c.fillRect(x+R()*5-3,Y+t*2,2,.8)}c.globalAlpha=1
  }
 }
 c.fillStyle=grad(c.createLinearGradient(0,h*.74,0,h),['#090c2000','#090c209c','#080b1dfc']);c.fillRect(0,h*.74,w,h*.26)
}
export function renderer(canvas,hit){
 const c=canvas.getContext('2d'),paths=new Map()
 let size=0,prior=[]
 function shape(p,f,s,w=1){
  if(typeof p==='string'){if(!paths.has(p))paths.set(p,new Path2D(p));p=paths.get(p)}
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
 }
 function oval(x,y,a,b,f,s,w){let path=new Path2D();path.ellipse(x,y,max(.01,a),max(.01,b),0,0,tau);shape(path,f,s,w)}
 function rect(x,y,a,b,r,f,s,w){let path=new Path2D();path.roundRect(x,y,a,b,r);shape(path,f,s,w)}
 function line(x,y,u,v,s,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 function L(x,y,u,v,...colors){return grad(c.createLinearGradient(x,y,u,v),colors)}
 const white='#fff5d9',gold='#ffdb9f',brass=['#492452','#ffc68a','#fff6d9','#ba7558','#814358','#e9a573','#ffedbf','#99575a','#4d2d51']
 function metal(x,a){return L(x,0,x+a,0,...brass)}
 function rim(y,top){
  const l=top?100:106
  for(let j=1;j>=0;j--){
   let r=l-j*6,b=y+(top?1:-1)*j*8
   oval(0,b+5,r,13,'#451f48','#b57b72',1)
   rect(-r,b,2*r,6,2,metal(-r,r*2))
   oval(0,b+4,r,13,metal(-r,r*2),gold,.7)
   oval(0,b+1,r,12,metal(-r,r*2),'#fff0c2',.8)
   oval(0,b-1,r,11,L(-r,0,r,0,'#ffdeac','#ab6370','#5c365d','#ecaf77','#fff2cb'),gold,.8)
   oval(0,b-1,r-5,9,L(0,b-11,0,b+9,'#271c44','#644066','#ab7190'),'#ffdfad',1.2)
   oval(0,b,r-11,7,null,'#ffddae85',.9)
  }
 }
 const glass='M-86 -140 C-96 -56 -20 -38 -10 -6 Q-8 0 -10 6 C-18 30 -98 56 -89 139 Q-1 157 89 139 C98 56 18 30 10 6 Q8 0 10 -6 C20 -38 96 -56 86 -140 Q0 -151 -86 -140Z'
 function hour(p,t,H,boost,st){
  let R=rng(767+st.v),d=st.v%2?-1:1
  rim(143,false)
  const skin=L(-91,0,91,0,'#fffaffb0','#ac92fc33','#fcfaff20','#6051b830','#c2bbfc39','#9585f625','#fffadc99')
  shape(glass,skin,'#ffdfca',1.6)
  c.save();c.clip(paths.get(glass))
  for(let j of [-1,1]){
   c.save();c.scale(j,1)
   shape('M81 -140 Q86 -80 29 -39 Q90 -71 90 -140Z','#fff6eb70')
   shape('M85 140 Q90 80 30 35 Q96 76 90 140Z','#fff1e678')
   shape('M55 -138 Q65 -86 20 -41 Q80 -84 73 -138Z',L(0,-128,0,-40,'#fffaff58','#fffaff03'))
   shape('M70 140 Q75 84 21 33 Q82 78 79 140Z',L(0,41,0,130,'#fff8f300','#fffaff66'))
   c.restore()
  }
  let a=-101*pow(1-p,.43),b=136-88*pow(.04+.96*p,.57),w=min(84,6+abs(a)*.84)
  function grains(y,y2,n,f){
   for(let i=0;i<n;i++){
    let x=(R()-.5)*180,u=y+(y2-y)*R(),z=R()
    if(f(x,u)){c.fillStyle=z>.94?white:z>.55?'#fffbe962':'#41159250';c.fillRect(x,u,.4+z*.96,.42+z*.94)}
   }
  }
  if(p<.998){
   rect(-100,a,200,-a,0,L(0,a,0,0,H(83),H(65),H(48),H(72),white))
   oval(0,a,w+3,w*.126,L(0,a-w*.12,0,a+w*.12,H(74),H(88),'#ffdfa5'),'#ffe9d4',1)
   grains(a,0,2700,()=>true)
   for(let i=0;i<550;i++){let x=R()*2-1,u=R()-.5;c.fillStyle=R()>.5?'#ffe9baa8':'#fff9';c.fillRect(x*w,a+u*w*.228*sqrt(1-x*x),R()*1.6,1)}
   glow(c,0,a,19,6,'#fff8d2ef')
  }
  function peak(x){return b+abs(x)*.48+sin(x*.105)*1.3}
  let pile=new Path2D();pile.moveTo(-95,160);for(let i=-95;i<=95;i+=2)pile.lineTo(i,peak(i));pile.lineTo(95,160)
  shape(pile,L(-33,b,17,155,white,H(80),H(58),H(42)),'#ffdcab',1.2)
  grains(b,152,2400,(x,y)=>y>=peak(x))
  if(p<1){
   c.shadowColor='#ffbb6f';c.shadowBlur=8
   line(0,-3,0,b,gold,1.4+boost*1.6);c.shadowBlur=0
   for(let i=0;i<140;i++){
    let f=(t*(.7+R()*.89)+R())%1,y=f*f*b,x=(R()-.5)*(3+f*5+boost*7)+d*sin(t*3+y*.02)*f*1.4
    c.fillStyle=R()>.55?white:gold;c.fillRect(x,y,R()*1.4,.8+R()*2.5)
   }
   glow(c,0,b,26,12,'#fff3ba')
   for(let i=0;i<56;i++){let f=(R()+t*.95)%1,x=(R()-.5)*72*f;c.fillStyle=R()>.5?white:gold;c.fillRect(x,b-f*(1-f)*R()*68+abs(x)*.38,1.4,1.4)}
  }
  c.restore()
  for(let j of [-1,1]){
   c.save();c.scale(j,1)
   shape('M-82 -126 Q-83 -91 -61 -69 Q-78 -97 -74 -123 Z','#fffdf5af')
   shape('M-80 126 Q-83 86 -46 56 Q-77 90 -73 128Z','#fffdf57d')
   shape('M-84 -135 C-93 -56 -13 -33 -9 -3 M-9 4 C-14 31 -98 59 -87 136',null,'#fff8eb97',1.1)
   shape('M-63 -120 Q-67 -103 -55 -86 M-65 102 Q-63 94 -59 87',null,'#fff9',2.4)
   c.restore()
  }
  // Moving specular bands along the curved glass.
  c.save();c.clip(paths.get(glass));c.globalCompositeOperation='screen'
  let sweep=45*sin(.59*t)
  for(let i=0;i<2;i++){
   let x=sweep*.34+(i?51:-60)
   shape(i?'M54 -149 Q69 -82 20 -40 Q60 -88 44 -149Z':'M-68 142 Q-78 85 -36 48 Q-63 81 -54 143Z',L(0,-130,0,142,'#ffead647','#bbb4ff12','#ffdefc48'))
   glow(c,x,96*sin(t*.6+i*3),16,71,'#ffe0bd4d')
  }
  c.restore()
  rim(-147,true)
  for(let sign of [-1,1]){
   const y=sign<0?-146:144
   for(let i=0;i<25;i++){let a=i*Math.PI/24,x=cos(a)*(sign<0?99:104),u=y+8+sin(a)*12
    oval(x,u,1.16,.82,i%3?white:'#c98c69')
   }
  }
  for(let [x,y,z] of [[-69,-135,6],[80,92,4],[-44,154,4],[51,-154,4],[-79,-95,3]]){glow(c,x,y,17,17,'#ffd99699');star(c,x,y,z*(1+.32*sin(t*2+x)),white)}
 }
 function ball(x,y,r,h){
  let g=grad(c.createRadialGradient(x-r*.38,y-r*.45,0,x,y,r),['#fffbf3',h(88),h(62),h(39),h(73)])
  oval(x,y,r,r,g,'#fff7',.65);oval(x-r*.35,y-r*.42,r*.19,r*.12,'#fffd')
  if(r>=6){
   c.beginPath();c.arc(x,y,.84*r,.19,1.84);c.lineWidth=max(.63,.075*r);c.strokeStyle='#ffdfb697';c.stroke()
   oval(x-r*.62,y-r*.06,r*.058,r*.092,white)
  }
 }
 function facet(x,y,r,h,k){
  for(let j=0;j<7;j++){let a=tau*j/7+k,b=a+tau/7,l=new Path2D();l.moveTo(x-r*.26,y-r*.32);l.lineTo(x+r*cos(a),y+r*sin(a));l.lineTo(x+r*cos(b),y+r*sin(b));l.closePath();shape(l,h(49+34*sin(j+k)),'#fff7',.6)}
 }
 function pathFracture(x,y,a,i){
  for(let j=0;j<3;j++){
   let u=x,v=y,b=a+2.1*j
   for(let z=0;z<4;z++){
    b+=.76*sin(i*4+z*3+j);let X=u+7*cos(b),Y=v+7*sin(b)
    line(u,v,X,Y,'#eeeaffb8',1.3-z*.25);u=X;v=Y
   }
  }
 }
 function other(st,p,t,H,boost,input){
  const {kind:k,v,count:n}=st,N=n+8,u=p*N,f=u%1,R=rng(2+v),A=(l,a=1)=>'hsla('+((st.hue+57)%360)+',89%,'+l+'%,'+a+')',shine=L(-130,0,130,0,H(42),H(80),H(57),A(65)),thin='#ffefcfb0'
  const rimmed=(x,y,w,h,r=7)=>rect(x,y,w,h,r,shine,thin,1.3)
  const fill=(x,y,y2)=>L(0,y,0,y2,white,H(75),A(52),H(31))
  if(v%2)c.scale(-1,1)
  const base=()=>{
   oval(0,142,145,17,H(24),gold,1)
   oval(0,140,145,17,metal(-145,290),gold,1)
   oval(0,137,145,17,H(37),gold,1)
   oval(0,134,145,16,L(-98,130,84,144,H(69),H(44),A(74)),white,1)
   oval(0,134,130,13,null,'#fff8',.75)
   glow(c,-86,147,36,5,'#ffedc0a8')
   star(c,-94,146,4,white)
  }
  const impulse=input.down?clamp((input.x+150)/300):.5
  if(k==='fall'){
   // A deterministic cascade with a ballistic arc between successive pins.
   rect(-148,-158,296,303,22,H(23,.52),gold,2)
   for(let j=0;j<8;j++)for(let i=-3;i<=3;i++){
    const x=i*38+(j%2?19:0)
    oval(x,-104+j*29,6,6,metal(x-6,12),white,1)
   }
   for(let j=0;j<7;j++){
    const x=-132+j*38
    rect(x,124,35,16,4,j/7<p?A(77):H(39),gold)
   }
   for(let i=0;i<3+Math.floor(p*10);i++){
    let q=(t*.34+i*.62)%3.4/3.4*9,j=Math.floor(q),a=q-j
    let x=0
    for(let l=0;l<j;l++)x+=sin(i*13+l*1.7)>0?19:-19
    let dir=sin(i*13+j*1.7)>0?1:-1
    x+=dir*19*a
    const y=-119+j*29+29*a-58*a*(1-a)
    if(prior[i]!==j&&prior[i]!=null)hit(x/140,.49)
    prior[i]=j;ball(x,y,8,i%2?H:A)
   }
   return
  }
  if(k==='fill'){
   // A hollow crescent receiving droplets from a star.
   const bowl='M-149 -32 Q-3 118 149 -32 Q119 149 0 149 Q-119 149 -149 -32Z'
   shape(bowl,H(66,.29),gold,3)
   c.save();c.clip(new Path2D(bowl))
   const height=148-p*165
   for(let j=0;j<2;j++){
    c.beginPath();c.moveTo(-160,151)
    for(let x=-160;x<=160;x+=4)c.lineTo(x,height+5*sin(x*.062+t*2+j*3))
    c.lineTo(160,151);c.fillStyle=j?fill(0,height-20,153):A(76);c.fill()
   }
   c.restore()
   const xx=120*(impulse-.5)
   star(c,xx,-122,17,white);glow(c,xx,-122,56,56,gold)
   for(let j=0;j<3;j++){let a=(t*.49+j/3)%1,yy=min(42,height);ball(xx,-119+(yy+119)*a*a,5+3*a,A);if(a<prior[j])hit(xx/120,.86);prior[j]=a}
   for(let j=0;j<11;j++){let a=j/10*2.32+.41;oval(cos(a)*129,137*sin(a)-9,3,3,white)}
   return
  }
  if(k==='smash'){
   // Voxel meteor. Layers shear off in a spiral and tumble under gravity.
   c.save();c.rotate(t*.09)
   const rocks=[]
   for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
    let d=Math.hypot(i,j);if(d>5.2)continue
    rocks.push({i,j,d,seed:R()})
   }
   rocks.sort((a,b)=>b.d-a.d||a.seed-b.seed)
   for(let z=0;z<rocks.length;z++){
    const {i,j,d,seed}=rocks[z],a=clamp((p*rocks.length-z)*.14)
    if(a===1)continue
    let x=i*24*(1+.74*a),y=j*23*(1+.59*a)+122*a*a
    c.save();c.globalAlpha=1-a;c.translate(x,y);c.rotate(seed*.2+a*4)
    rect(-11,-11,22,22,4,L(-9,-9,9,11,H(92-d*4),H(52-d*4),A(35)),A(78),1)
    shape('M-10 -9 L9 -9 L4 -5 L-6 -5 L-9 8Z','#ffffff60')
    if(a)star(c,0,0,8,white);c.restore()
   }
   c.restore();return
  }
  if(k==='break'){
   // A receding ice shelf splits along a meandering fault.
   for(let i=0;i<10;i++)for(let side of [-1,1]){
    let a=clamp(p*11-i),y=-119+i*25,xx=24*sin(i*2),xx2=24*sin((i+1)*2)
    c.save();c.translate(side*42*a,y+8*a*sin(i+t));c.rotate(side*a*(i-5)*.026)
    c.beginPath();c.moveTo(xx,0);c.lineTo(side*(122-abs(5-i)*8),0);c.lineTo(side*(122-abs(4-i)*8),25);c.lineTo(xx2,25);c.closePath()
    c.fillStyle=L(0,0,0,28,'#efffff',H(77),H(42));c.fill();c.strokeStyle='#b9f7ff9e';c.lineWidth=1;c.stroke()
    line(xx,0,xx2,25,white,2.4);c.restore()
   }
   for(let i=0;i<32*p;i++){let x=sin(i*12)*28,y=-119+(i*67)%245;facet(x,y,3+R()*6,H,t+i)}
   return
  }
  if(k==='forge'){
   base()
   const y=42+35*p,h=82-34*p,w=70+60*p,xx=100*(impulse-.5)
   rect(-w,y,w*2,h,10,L(0,y,0,y+h,'#fff2ae','#ff873c','#ab3447','#562347'),gold,2)
   for(let j=0;j<14;j++)line(-w+R()*50,y+R()*h,w-R()*60,y+R()*h,'#ffde832f',2)
   c.save();c.translate(xx,y-14-104*sin(PI*f));c.rotate(.28*sin(PI*f))
   rect(0,-38,136,14,5,metal(0,136));rect(-38,-57,76,69,7,L(-38,0,38,0,'#363145','#dde0f5','#655463'),gold);c.restore()
   glow(c,xx,y,95,38,'#ffa04d94')
   if(f<.26){let q=f/.26;for(let j=0;j<24;j++){const x=xx+cos(j*2.4)*q*105,y1=y-(60+R()*65)*q+85*q*q;line(x,y1,x+5*cos(j*2.4),y1+4,gold,2)}}
   return
  }
  if(k==='paint'){
   rect(-142,-134,284,268,14,metal(-141,282),gold)
   rect(-132,-124,264,248,8,'#192345')
   c.save();c.beginPath();c.rect(-131,-123,262,246);c.clip()
   for(let j=0;j<min(14,Math.floor(p*14)+1);j++){
    const a=clamp(p*14-j),y=-126+j*18
    for(let h=0;h<28;h+=2){
     const col='hsla('+(st.hue+j*10+h*.45)+',76%,'+(55+R()*25)+'%,.89)'
     c.beginPath()
     for(let m=0;m<=64*a;m++){
      const x=(m*4.4-135)*(j%2?-1:1),yy=y+h+11*sin(x*.035+j*.38)+5*sin(x*.079+j)
      if(!m)c.moveTo(x,yy);else c.lineTo(x,yy)
     }
     c.strokeStyle=col;c.lineWidth=2.9;c.stroke()
    }
    if(a<1){let x=(a*276-136)*(j%2?-1:1);c.save();c.translate(x,y+13+11*sin(x*.035+j*.38));c.rotate(.45);rect(-6,-89,12,81,4,metal(-6,12));oval(0,-5,9,17,A(80),white);c.restore()}
   }
   c.restore();return
  }
  if(k==='wind'){
   const r=34+65*p
   for(const xx of [-105,105]){oval(xx,1,32,122,metal(xx-31,62),gold,2);oval(xx,1,19,98,H(35),gold)}
   for(let i=0;i<108;i++){
    const x=-92+i*1.72,rr=r+4*cos(x*.12+t)
    oval(x,0,rr*.22,rr,L(x,-rr,x,rr,H(39),A(77),H(58),A(44)),'#ffffff30')
   }
   let xx=89*sin(t*1.7)
   line(xx,-r*.8,134,-141,white,2.1);oval(134,-141,12,12,metal(120,26),gold)
   return
  }
  if(k==='bounce'){
   base()
   for(let i=0;i<4+Math.floor(p*(22+n));i++){
    let g=(t*(.39+R()*.21)+R())%1,x=R()*232-116,r=7+R()*11
    let mark=g; if((mark<prior[i])&&prior[i]!=null)hit(x/130*(v%2?-1:1),.6);prior[i]=mark;
    {let y=132-r-(145+R()*127)*4*g*(1-g);oval(x,137,r,.24*r,H(18,.5));ball(x,y,r,i%3?H:A)}
   }
  }else if(k==='drain'){
   let w=1-p,y=120-236*w
   oval(0,-8,126,126,H(79,.16),thin,2.3)
   c.save();c.beginPath();c.arc(0,-8,123,0,tau);c.clip()
   for(let j=0;j<2;j++){
    c.beginPath();c.moveTo(-130,132)
    for(let x=-130;x<131;x+=2)c.lineTo(x,y-8+sin(t*2+x*.042+j*3)*(4+j*2))
    c.lineTo(130,132);c.fillStyle=j?fill(0,y-17,145):A(67,.66);c.fill();c.strokeStyle=white;c.stroke()
   }
   for(let i=0;i<35;i++){let b=120-((R()+t*.19)%1)*(128-y);oval(R()*230-115,b,2,2,null,'#fff7')}
   shape("M-106 -36 Q-97 -96 -25 -116 Q-90 -91 -106 -36Z",'#fff9');c.restore()
   oval(0,119,17,6,metal(-16,33))
   for(let i=0;i<5;i++){let a=(t*.85+i/5)%1;ball(sin(i)*5,125+50*a*a,4.7,H)}
  }else if(['crack','drill'].includes(k)){
   let drill=k==='drill',z=1,spl=clamp((p-.77)*4.35)
   c.save();c.scale(z,z)
   if(drill){oval(0,0,144,144,shine,white,2);oval(0,0,130,130,null,gold,1)}
   else for(let i=0;i<N;i++){
    let a=i*tau/N,b=(i+1)*tau/N,x=cos(a)*134,y=sin(a)*134
    let q=new Path2D();q.moveTo(0,0);q.lineTo(x*.5+11,y*.5-5);q.lineTo(x,y);q.lineTo(cos(b)*134,sin(b)*134);q.lineTo(cos(b)*67+11,sin(b)*67-5);q.closePath()
    c.save();let spread=spl*.33;c.translate(x*spread,y*spread);shape(q,L(0,0,x,y,H(87),H(45+R()*30),A(70)),i<u?white:H(71,.4),i<u?2:.55);c.restore()
   }
   for(let i=0;i<=Math.floor(u)&&i<N;i++){
    let a=i*2.4,r=sqrt((i+1)/N)*105,x=cos(a)*r,y=sin(a)*r
    if(k==='crack'){
     let j=Math.atan2(y,x)
     pathFracture(x,y,j,i)
    }
    if(drill){oval(x,y,i===Math.floor(u)?12*f:12,12,'#131532',gold,1.6)}
    else if(k==='crack'){line(x,y,x*.72+8,y*.7,white,1.6);line(x*.72+8,y*.7,0,0,white,1.5)}
    if(i===Math.floor(u)){
     if(drill){c.save();c.translate(x,y);c.rotate(.6);c.scale(.84,.84);rimmed(-10,-100,20,96);for(let j=0;j<7;j++)line(-9,-16-j*12+(t*35)%12,9,-25-j*12+(t*35)%12,white,3);rect(-18,-114,36,35,8,metal(-18,36));c.restore()}
     else{glow(c,x,y,44,44,white);star(c,x,y,11,white)}
    }
   }
   c.restore()
   if(k!=='drill')for(let i=0;i<p*46;i++){let a=R()*tau,r=z*130+R()*60;facet(cos(a)*r,sin(a)*r,3+R()*10,H,t*.5+i)}
  }else if(k==='slice'||k==='press'){
   base()
   if(k==='slice'){
    for(let i=N-1;i>=0;i--){let w=225/N,a=clamp(u-i),x=i*w-110;c.save();c.translate(x-a*9,103+a*25);c.rotate(-a*.43);rect(0,-190,w+1,190,3,fill(0,-190,0),i<u?gold:H(85,.18));oval(w*.5,-190,w*.5,5,H(85));c.restore()}
    c.save();c.translate(-110+(Math.floor(u)+1)*225/N,-89+f*160);c.rotate(-.26)
    rect(-5,-55,10,140,4,L(-5,0,5,0,white,'#9495cd',white),white);rect(-9,-104,18,55,8,metal(-9,18));c.restore()
   }else{
    let height=195-145*p,w=86+47*p,y=129-height
    for(let i=0;i<n;i++){let h=height/n,b=127-i*h;rect(-w,b-h,w*2,h+2,h/2,L(-w,0,w,0,A(48),i%2?H(80):A(80),H(44)),'#fff6',.8);oval(0,b-h,w,7,i%2?A(65):H(62),thin,.8)}
    if(k==='press'){rimmed(-28,-162,56,162+y);rect(-146,y-34,292,29,9,metal(-146,292),white);oval(0,y-33,144,10,H(81),gold)}
   }
  }else if(k==='domino'){
   for(let i=N-1;i>=0;i--){let a=clamp(u-i),x=-146+i*233/N,y=98-145*i/N;c.save();c.translate(x,y);c.rotate(a*1.48);rimmed(-10,-111,23,111,4);line(-10,-55,11,-55,white);for(let j=0;j<3;j++)oval(1,-98+j*15,3,3,white);c.restore()}
  }else if(k==='mow'||k==='weave'){
   if(k==='mow'){
    base()
    for(let i=0;i<360;i++){let x=R()*273-137,b=137-R()*12,y=b-(R()*117+128)*(1-.81*clamp((p*300-145-x)/29));c.beginPath();c.moveTo(x,b);c.quadraticCurveTo(x-7,y+60,x+7*sin(t+x),y);c.strokeStyle=R()>.4?H(55+R()*32):A(72);c.lineWidth=2;c.stroke();oval(x+7*sin(t+x),y,1.8,4,gold)}
    rect(-167+290*p,94,52,7,3,metal(-167+290*p,52),white)
   }else{
    rect(-130,-130,260,260,20,H(41,.55),gold,2);let w=240/N
    for(let i=0;i<N;i++){
     let y=-120+i*w+w/2,r=clamp(u-i),dir=i%2?1:-1,tip=dir*(120-240*r)
     if(k==='weave')line(y,-119,y,119,H(80,.53),w*.5)
     if(!r)continue
     line(dir*120,y,tip,y,'hsl('+(st.hue+i*5)+' 82% '+(68+sin(i)*11)+'%)',w*.97)
     if(k==='weave')for(let j=0;j<N;j++){let x=-120+j*w+w/2;if((j+i)%2&&dir*(x-tip)>0)line(x,y-w*.5,x,y+w*.5,gold,w*.56)}
     if(r<1){c.save();c.translate(tip,y);c.rotate(.57);rect(-6,-89,12,79,4,metal(-6,12));oval(0,-8,8,15,A(79),white);c.restore()}
    }
   }
  }else if(k==='fly'||k==='orbit'){
   if(k==='fly'){
    for(let i=0;i<8;i++){let a=(t*.13+i/8)%1,r=8+174*a*a;oval(38*sin(i+t*.34)*(1-a),21*cos(i)*(1-a),r,r,null,i%2?A(80,1-a):H(80,1-a),1+3*a)}
    c.save();c.translate(62*sin(t*.74),35*cos(t*.89));c.rotate(sin(t)*.39)
    shape('M0 -65 L62 47 L5 23 L0 37 L-61 47Z',shine,white,2);shape('M0 -65 L5 23 L0 37 L-9 21Z',gold);c.restore()
   }else{
    for(let i=0;i<5;i++){c.save();c.rotate(i*.72+t*.1);oval(0,0,154,48,null,H(83,.54));for(let j=0;j<n;j++){let a=t*(.4+i*.082)+j*tau/n;ball(154*cos(a)*(1-p),48*sin(a)*(1-p),3+j%5,j%3?H:A)}c.restore()}glow(c,0,0,131,131,H(80,.78));ball(0,0,15+67*p,H)
   }
  }else if(k==='strike'){
   for(let i=0;i<n;i++){let w=286/n,x=-143+w*(i+.5),h=93+100*abs(sin(i*.38)),a=abs(i-(Math.floor(u)%n))<1?1-f:0
    c.save();c.translate(x,-117);c.rotate(a*.13*cos(t*14));line(0,-29,0,0,gold);rimmed(-w*.42,0,w*.84,h);glow(c,0,h,w*2,w*3,H(89,a));ball(0,h+12,7,A);c.restore()}
  }else if(k==='stack'){
   base()
   for(let i=0;i<=u&&i<N;i++){let w=106-i*2.7,y=125-i*239/N-(i===Math.floor(u)?(1-f*f)*(258-i*239/N):0);oval(10*sin(i),y,w,187/N,fill(0,y-16,y+20),white,.8)}
  }else if(k==='pop'){
   for(let i=0;i<37;i++){let a=i*2.399,r=23*sqrt(i),x=cos(a)*r,y=sin(a)*r+3*sin(t+i),d=clamp(i+1-p*37)
    if(d)ball(x,y,19*d,i%3?H:A);else if(p*37-i<2)star(c,x,y,16,white)}
  }else if(k==='clay'){
   base()
   for(let i=0;i<85;i++){let y=128-i*2.94,r=84+clamp((u/N-i/85)*6)*(sin(i*.086)*36-12)
    oval(0,y,r,13,L(-r,0,r,0,H(32),A(73),H(51),A(29)),thin,.65);if(cos(t*3+i*.13)>0)oval(r*sin(t*3+i*.13),y+11,3,1,white)}
   oval(0,-119,73,9,H(26),gold)
  }else if(k==='bloom'){
   c.rotate(.066*t)
   for(let i=0;i<3*n;i++){let r=143-(i/n)*32;c.rotate(tau/n+.037);let a=clamp(p*3-i/n+1);oval(0,-r*.47*a,11+a*22,r*.56*(.25+.75*a),L(0,-r,0,0,i%2?A(86):H(87),H(62,.8),H(39)),thin)}
   ball(0,0,26,A)
  }
 }
 function atlasArt(st,p,t,H,boost){
  const k=st.kind,R=rng(738+st.ix),N=st.count+8,q=p*N,f=q%1
  const A=(l,a=1)=>'hsla('+(st.hue+51)+',87%,'+l+'%,'+a+')'
  const glass=L(-122,0,122,0,'#fff8',H(85,.18),'#c5d2ff11',H(80,.24),'#fff8')
  const enamel=L(-125,0,125,0,H(39),H(80),H(49),A(73))
  const ring=(x,y,r,g=gold)=>oval(x,y,r,r,null,g,1.15)
  function poly(points,fill,stroke,width=1){let l=new Path2D();points.forEach(([x,y],i)=>i?l.lineTo(x,y):l.moveTo(x,y));if(fill)l.closePath();shape(l,fill,stroke,width)}
  function path(n,fn,stroke,width=1,fill){poly(Array.from({length:n},(_,i)=>fn(i/(n-1),i)),fill,stroke,width)}
  function dot(x,y,r,col){glow(c,x,y,r*4,r*4,col);oval(x,y,r,r,white)}
  function pulse(i,a,x,strength=.75){let key=k+i;if(a<prior[key])hit(x/150,strength);prior[key]=a}
  function pedestal(y,w){rect(-w,y,w*2,20,8,metal(-w,2*w),gold);oval(0,y,w,10,H(35),white,1.4);oval(0,y+18,w-3,7,metal(-w,2*w),gold)}
  function water(x,y,r,v){c.save();c.globalAlpha*=1-v;for(let j=1;j<=3;j++)oval(x,y,r*v*j/3,r*v*j*.086,null,H(91),1.6-j*.25);c.restore()}
  if(k==='lantern'){
   for(let i=0;i<8+Math.floor(15*p);i++){
    let a=(R()+t*(.023+R()*.05))%1,x=(R()-.5)*275+sin(t*.42+i)*16,y=173-a*338
    c.save();c.globalAlpha=sin(a*Math.PI);c.translate(x,y);c.rotate(.1*sin(t+i));let s=.21+R()*.29;c.scale(s,s);lamp();c.restore()
   }
   c.save();c.translate(12*sin(t*.46),44-124*p+sin(t)*5);c.rotate(.055*sin(t*.7));lamp();c.restore()
   function lamp(){
    c.save();c.globalCompositeOperation='source-over'
    glow(c,0,26,142,138,'#ff9f425c')
    shape('M-65 -74 Q-79 -17 -45 69 Q0 86 45 69 Q80 -17 65 -74 Q0 -98 -65 -74Z',L(0,-90,0,75,'#ec6357','#ffb54c','#ffec9e','#fff7d9','#ff9c42'),gold,1.7)
    for(let i=-3;i<=3;i++)line(i*19,-75,i*13,72,'#93274040',1.2)
    for(let j=0;j<6;j++)oval(0,-54+j*20,67-j*j*.58,9,null,'#9a4d472e',1)
    oval(0,-74,65,10,'#ad4951',gold,1.7);oval(0,70,45,8,'#65334a',gold,2)
    glow(c,0,38,65,63,'#fffbcc');dot(0,65,6,'#ffbf66')
    star(c,0,-17,16,'#fff1b8');c.restore()
   }
  }else if(k==='rain'||k==='skip'){
   oval(0,90,173,52,glass,H(80,.75))
   if(k==='rain')for(let i=0;i<18;i++){
    let a=(t*(.33+R()*.25)+R())%1,x=(R()-.5)*258,y=62+R()*56
    water(x,y,54,a);pulse(i,a,x,.43)
    if(a>.39){let b=(a-.39)/.61;line(x,-145+(y+145)*b*b,x,-157+(y+145)*b*b,H(88,.63),1.6);ball(x,-145+(y+145)*b*b,2+3*R(),H)}
   }else{
    let a=(t*.21)%1,x=-155+310*a,b=a*5%1,y=80-(1-a)*165*4*b*(1-b)
    pulse(0,b,x)
    for(let i=0;i<5;i++)if(a*5>=i)water(-155+62*i,80,61,min(1,(a*5-i)*.49))
    oval(x,y,21,9,enamel,white,2);line(x-13,y-4,x+4,y-5,white,2)
   }
  }else if(k==='sakura'||k==='coral'||k==='bamboo'){
   if(k==='bamboo'){
    for(let j=-2;j<=2;j++){
     c.save();c.translate(49*j,145);c.rotate(.104*j)
     for(let i=0;i<7;i++){
      let y=-i*43,b=clamp(2+p*7-i-abs(j)*.76)
      if(!b)continue
      rect(-10,y-43*b,20,43*b,6,L(-10,0,11,0,'#276365','#afdf97','#358276'),H(81));oval(0,y-43*b,11,3,gold)
      c.save();c.translate(0,y-32*b);c.rotate((i%2?1:-1)*(.93+.25*sin(t+j+i)));oval(0,-24*b,6*b,31*b,enamel,H(80));line(0,0,0,-47*b,gold,.6);c.restore()
     }c.restore()
    }
   }else{
    const sak=k==='sakura'
    function branch(x,y,len,a,d){
     let angle=a+.08*sin(t*.67+x)+.07*(R()-.5),u=x+len*sin(angle),v=y-len*cos(angle)
     line(x,y,u,v,sak?'#643650':H(49+d*4),d*2.3+2);line(x-1,y,u-1,v,sak?'#dc9994':H(78),d*.61+.7)
     if(d>0)for(let j of [-1,1])branch(u,v,len*(.62+.16*R()),angle*.84+j*(.33+R()*.46),d-1)
     else{let r=(4+R()*10)*(.27+.73*clamp(2.5*p-R()))
      if(sak){for(let j=0;j<5;j++)oval(u+r*.6*sin(j*tau/5),v+r*.6*cos(j*tau/5),r*.59,r*.55,H(75+R()*16,.85),'#fff8',.5);dot(u,v,1.6,gold)}
      else ball(u,v,r*.63,H)
     }
    }
    branch(0,143,85,-.06,6)
    for(let i=0;i<42;i++){let a=(R()+t*.083)%1,x=R()*270-135+sin(t*.9+i)*19,y=sak?-92+a*248:143-a*286
     if(sak)oval(x,y,3+2*sin(i+t),2,H(88));else ring(x,y,2+R()*4,'#defaff99')}
   }
  }else if(k==='cradle'){
   pedestal(134,148)
   for(let x of [-135,135])rect(x-5,-131,10,267,5,metal(x-5,10),gold)
   rect(-147,-141,294,15,8,metal(-147,294),white)
   let phase=t*(1.9+.8*p),s=.53*sin(phase)
   pulse(0,(phase/Math.PI)%1,s<0?74:-74,1.28)
   for(let i=-2;i<=2;i++){
    let a=i===-2?min(0,s):i===2?max(0,s):0,x=i*42+sin(a)*191,y=-126+cos(a)*191
    for(let dx of [-7,7])line(i*42+dx,-126,x,y,white,1.05)
    ball(x,y,21,H);star(c,x-8,y-9,4,white)
   }
  }else if(k==='map'||k==='sew'){
   let sew=k==='sew',n=sew?25:19,prevPt
   if(sew){oval(0,0,152,152,H(30,.74),gold,6);ring(0,0,143);for(let j=0;j<55;j++){let x=(j-27)*5,y=sqrt(139**2-x*x);line(x,-y,x,y,H(73,.17));line(-y,x,y,x,H(77,.13))}}
   for(let i=0;i<n;i++){
    let a=tau*i*(sew?9/25:.076),r=sew?128:58+R()*90,x=cos(a)*r,y=sin(a)*r,d=clamp(p*(n-1)-i+1)
    if(prevPt&&d){let u=prevPt[0],v=prevPt[1],X=u+d*(x-u),Y=v+d*(y-v)
     line(u,v,X,Y,H(69,.41),5);line(u,v,X,Y,white,sew?1.9:1.3)
     if(d<1){dot(X,Y,5,gold);if(sew)line(X,Y,X+29,Y-64,gold,3)}}
    if(d||!i){dot(x,y,2.7,H(85));star(c,x,y,6+2*sin(t*2+i),white)}else ring(x,y,2.8,'#fff7')
    prevPt=[x,y]
   }
  }else if(k==='honey'){
   let index=0
   for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
    let x=(i+j*.5)*43,y=j*37.24;if(abs(x)>134)continue
    let a=clamp(37*p-index++),r=23
    path(7,z=>[x+sin(tau*z)*r,y+cos(tau*z)*r],gold,1.75,a?L(x,y-23,x,y+22,H(63,a),'#ffa832',H(39)):'#4129478f')
    if(a>0&&a<1){line(x,-158,x,y,'#ffbc4a',5);dot(x,y,7,'#ffa81e')}
    if(a)oval(x-6,y-11,8,3,'#ffeca7')
   }
  }else if(k==='jelly'){
   c.translate(15*sin(.43*t),18*sin(t*1.2))
   for(let i=-7;i<=7;i++)path(45,z=>[i*11+z*22*sin(z*8+i+t*2),-36+z*(151+41*cos(i+t*.41))],i%2?H(84,.91):A(78,.82),2.6)
   c.scale(1+.09*sin(t*1.9),1-.11*sin(t*1.9))
   shape('M-106 -29 C-106 -165 106 -165 106 -29 Q0 12 -106 -29Z',L(0,-121,0,-13,H(79),H(54,.57),A(73,.77)),white,1.5)
   oval(0,-28,105,18,H(70,.27),white)
   for(let i=-5;i<=5;i++){path(26,z=>[sin(z*1.57)*i*20,-130+z*z*103],H(94,.59));dot(i*18,-21+6*cos(i),3,white)}
   glow(c,0,-70,88,71,H(88,.79))
  }else if(k==='shave'||k==='zen'){
   let zen=k==='zen'
   rect(-131,-133,262,266,22,L(-130,-100,129,82,H(64),H(86),H(51)),gold,2)
   for(let j=0;j<540;j++)oval(R()*246-123,R()*250-125,.68,.6,'#6b373053')
   if(zen){
    for(let j=0;j<24;j++){let r=11+j*4.48,l=clamp(p*24-j);if(!l)continue
     path(95,z=>[cos(tau*z*l)*r,sin(tau*z*l)*r],'#8d5348ab',2.6)
     path(95,z=>[cos(tau*z*l)*r,sin(tau*z*l)*r+1.8],white,.95)}
    c.rotate(p*tau*24);rect(p*106,-3,33,6,3,metal(p*106,36));line(p*106+16,-1,148,-84,'#e3b082',9)
   }else{
    for(let i=0;i<25;i++)path(30,z=>[-120+240*z,-114+9.5*i+3*sin(z*13+i)],'#93572d63',1.2)
    let a=t*.28%1,x=(p*6%1)*155-82,y=a*230-115
    rect(x-38,y-32,76,63,9,metal(x-38,76),gold);rect(x-40,y+17,80,8,3,'#dfedff')
    path(72,z=>[x+z*23*cos(18*z+t),y-z*48+z*14*sin(18*z+t)],'#ffdaa1',6)
   }
  }else if(k==='snow'||k==='firefly'){
   let snow=k==='snow'
   pedestal(115,108)
   const jar='M-66 -129 L66 -129 Q56 -88 99 -77 Q117 -70 117 -49 L117 88 Q115 125 87 125 L-87 125 Q-117 125 -117 88 L-117 -49 Q-117 -70 -99 -77 Q-56 -88 -66 -129Z'
   c.save();if(snow){oval(0,-13,141,141,glass,white,2);c.beginPath();c.arc(0,-13,139,0,tau);c.clip();oval(0,132,148,32+50*p,H(88));for(let j=-1;j<=1;j++)for(let i=0;i<5;i++){let x=j*62,y=40-i*25+abs(j)*24,r=44-i*6;poly([[x-r,y+20],[x,y-32],[x+r,y+20]],H(29+i*6),white,2)}}
   else{shape(jar,glass,white,1.7);c.clip(paths.get(jar))}
   for(let i=0;i<(snow?136:17+56*p);i++){
    let a=(R()+t*(.072+R()*.061))%1,x=sin(t*.94+i)*26+(R()-.5)*238,y=snow?a*283-144:107-a*215
    if(snow)oval(x,y,R()*2+.6,2,white);else dot(x,y,1.9+1.3*sin(t*2+i),'#eaff73')
   }
   c.restore()
   if(!snow)rect(-76,-143,152,27,9,metal(-75,150),gold)
   star(c,-81,-78,6,white)
  }else if(k==='pinwheel'||k==='prism'){
   const fan=k==='pinwheel'
   if(fan)rect(-5,-4,10,173,5,metal(-5,10))
   c.rotate(fan?t*(.53+p):t*.27)
   for(let i=0;i<(fan?8:12);i++){
    c.rotate(tau/(fan?8:12))
    if(fan)shape('M0 0 Q-24 -69 0 -151 L76 -107 Q13 -99 0 0',L(0,0,43,-143,H(34),i%2?A(80):H(80),H(52)),white,1.4)
    else for(let j=0;j<4;j++){let r=38+j*33,w=r*.26;poly([[0,-r-22],[-w,-r],[0,-r+23],[w,-r]],'hsl('+(st.hue+67*sin(j+t*.55)+p*130)+' 82% '+(61+j*6)+'%)',white,1);line(0,-r-21,w,-r,H(51),3)}
   }
   ball(0,0,18,A)
  }else if(k==='record'){
   oval(0,0,145,145,L(-107,88,96,-110,'#1b1932','#39325c','#0c0b1f','#484267','#171527'),gold,2)
   for(let j=0;j<38;j++)ring(0,0,48+2.5*j,'#debff834')
   c.save();c.rotate(t*1.35);oval(0,0,46,46,enamel,gold,2);ball(0,0,6,A);star(c,0,-24,11,gold)
   for(let j=0;j<4;j++){c.rotate(Math.PI/2);poly([[7,42],[47,132],[5,140]],'#dfd7ff15')}c.restore()
   let x=112-p*65;line(150,-134,x,-20,'#f2d7b5',9);ball(150,-134,17,H);rect(x-10,-34,20,37,5,metal(x-10,20));dot(x,3,3,gold)
  }else if(k==='wax'){
   pedestal(122,108)
   let y=-68+156*p
   rect(-62,y,124,126-y,11,L(-62,0,62,0,H(58),H(91),H(76),H(61)))
   oval(0,y,62,13,'#ffe8c9',gold)
   for(let i=0;i<8;i++){let x=-51+i*14,b=min(126-y,13+51*(t*.14+i*.27)%51);rect(x-5,y+6,10,b,5,H(88));ball(x,y+b+4,5,H)}
   glow(c,0,y-44,123,113,'#ffb84f9c');line(0,y,0,y-23,'#56283a',4)
   c.translate(0,y-12);c.rotate(.1*sin(4*t));shape('M0 0 Q-33 -11 4 -76 Q9 -43 17 -27 Q22 -3 0 0',L(0,-76,0,0,'#ff794d','#ffe05a',white),gold)
  }else if(k==='surf'||k==='ink'){
   if(k==='surf'){
    oval(0,0,144,144,'#f1c99e',gold,2);c.save();c.beginPath();c.arc(0,0,143,0,tau);c.clip()
    for(let i=0;i<9;i++){let y=108-i*27+sin(t*.83-i*.37)*25
     let pts=[[-155,-155],[155,-155]];for(let x=155;x>=-155;x-=3)pts.push([x,y+7*sin(x*.045+i)+R()*4])
     poly(pts,H(80-i*5),white,2.5)}
    c.restore()
   }else for(let j=0;j<17;j++){
    let r=143-j*8;path(125,a=>{let b=a*tau,d=r*(1+.087*sin(b*5+t+j*.6)+.04*cos(b*8-j*.42));return [cos(b)*d,sin(b)*d]},'#fff9',1,'hsl('+(st.hue+j*7+100*p)+' 75% '+(48+21*sin(j*.62+t*.3))+'%)')
   }
  }else if(k==='tea'){
   oval(0,115,151,26,enamel,white,2);oval(99,42,52,43,null,white,15)
   shape('M-111 -3 Q-101 121 0 117 Q101 121 111 -3Z',L(-111,0,111,0,H(72),white,H(83)),gold,2)
   oval(0,-3,111,25,white,gold,3);oval(0,-3,81+22*p,17+4*p,'#b1632b',gold,2)
   for(let i=-2;i<=2;i++)path(55,z=>[i*26+sin(z*8+t*.95+i)*14,-25-z*(97+18*cos(i+t))],'#fff6',3)
   line(-21,-144,0,-4,gold,4);water(0,-4,57,t%1)
  }else if(k==='music'){
   rect(-143,-115,286,233,22,metal(-143,286),gold);rect(-133,-106,266,210,17,'#321f37')
   rect(-115,-83,230,124,21,L(0,-84,0,40,...brass),white)
   for(let i=0;i<18;i++){let x=i*12.4-106,a=(t*.29+i*.37)%1,y=-72+a*99
    pulse(i,a,x,.65);ball(x,y,4,H);rect(x-4,27+sin(6*a)*4,8,59,3,metal(x-4,8),white,.5)}
   rect(-115,71,230,15,4,metal(-115,230))
  }else if(k==='eclipse'){
   glow(c,0,0,192,192,'#ffdd92');oval(0,0,109,109,'#ffbc62',white,3)
   for(let i=0;i<187;i++){let a=i*tau/187,r=111+R()*39*(.69+.31*sin(t*1.5+i));line(107*cos(a),107*sin(a),r*cos(a),r*sin(a),'#ffebc487',R()*2)}
   const x=91*(1-p);oval(x,0,103,103,L(-97,0,120,0,'#372645','#0b1029','#151731'),gold);star(c,x-103,0,16,white)
  }else if(k==='galaxy'){
   c.rotate(-.5);c.scale(1,.74)
   for(let j=0;j<1220;j++){let r=R()**.67*165,a=r*.046+t*.18+j%4*tau*.25+(R()-.5)*(.6+1-p),x=cos(a)*r,y=sin(a)*r
    c.fillStyle=j%4?H(63+R()*30,.8):gold;c.fillRect(x,y,1+R()*2,1+R()*1.5)}
   glow(c,0,0,106,99,H(83));glow(c,0,0,41,38,white);star(c,0,0,32,white)
  }
 }
 const drawDream=studio({c,shape,oval,rect,L,line,metal,star,glow,rng,hit})
 let priorKind=''
 return (st,p,t,boost,bursts,input={})=>{
  if(st.kind!==priorKind){prior=[];priorKind=st.kind}
  const w=Math.round(canvas.clientWidth*min(2.5,devicePixelRatio||1))
  if(!w)return
  if(size!==w){canvas.width=canvas.height=size=w}
  c.setTransform(w/420,0,0,w/420,w/2,w/2);c.clearRect(-210,-210,420,420);c.lineCap='round'
  let H=(l,a=1)=>'hsla('+st.hue+',85%,'+l+'%,'+a+')',R=rng(383)
  if(st.dream){
   c.save();drawDream(st,p,t,boost,bursts,input);c.restore()
   for(const q of bursts)if(st.kind!=='koi'&&st.kind!=='rail'){
    c.globalAlpha=1-q.life;star(c,q.x,q.y,7+q.life*5,white)
    oval(q.x,q.y,6+q.life*33,6+q.life*33,null,gold,.8)
   }
   c.globalAlpha=1;return
  }
  glow(c,0,0,205,204,H(68,.36+boost*.07+(input.pulse||0)*.09))
  c.save();c.globalCompositeOperation='screen'
  for(let i=0;i<3;i++){
   let a=t*.38+i*tau/3,x=cos(a)*115,y=sin(a)*90
   glow(c,x,y,109,102,H(73,.16+boost*.12))
  }
  c.restore()
  for(let j=0;j<3;j++){let g=(t*.22+j/3)%1;oval(0,183,79+g*102,7+g*14,null,H(85,.48*(1-g)),1)}
  glow(c,0,183,122,13,H(83,.75));oval(0,183,77,6,H(90,.15))
  c.save();c.translate(0,sin(t*.92)*3-6)
  const rhythm=st.v%5,phase=t*.72+st.v
  if(rhythm===1)c.rotate(.078*sin(phase))
  if(rhythm===2)c.translate(13*cos(phase),6*sin(phase))
  if(rhythm===3){let s=.97+.043*sin(phase*1.4);c.scale(s,s)}
  if(rhythm===4)c.transform(1,0,.083*cos(phase),1,0,0)
  if(st.v>=5){
   const n=st.count+5
   for(let i=0;i<n;i++){
    const a=tau*(i/n-.25)+t*.09,r=st.v>=10?171+sin(i*3+phase)*12:174
    const x=r*cos(a),y=r*sin(a),on=i<=Math.floor(p*n)
    if(on){glow(c,x,y,13,13,H(80,.72));star(c,x,y,3.4,white)}
    else oval(x,y,1.8,1.8,null,H(86,.53),1)
   }
  }
  if(st.atlas)atlasArt(st,p,t,H,boost);else if(st.kind==='sand')hour(p,t,H,boost,st);else other(st,p,t,H,boost,input)
  c.restore()
  // Mirror just the lower edge of each object in the water, in narrow rippled strips.
  if(c.drawImage&&!input.gentle)for(let j=0;j<10;j++){
   c.globalAlpha=.21*(1-j/10)
   c.drawImage(canvas,w*.17,w*(360-3*j)/420,w*.66,w*2.7/420,-138+sin(t*1.8+j)*6,176+j*3,276,2.3)
  }
  c.globalAlpha=1
  for(let i=0;i<(input.gentle?32:108);i++){
   let a=R()*tau,r=109+R()*88,x=cos(a)*r*.95+sin(t*.26+i)*8,y=sin(a)*r+cos(t*.43+i)*9
   let s=.5+sin(i+t*1.36)*.46;c.globalAlpha=s
   if(i%9===0){glow(c,x,y,13,13,'#ffdaa278');star(c,x,y,2+R()*3,gold)}
   else oval(x,y,R()*1.64+.25,1.2,i%2?white:gold)
  }
  c.globalAlpha=1
  for(let b of bursts){let f=b.life;c.globalAlpha=1-f
   if(st.kind==='bounce'||st.kind==='fall'){
    for(let j=-1;j<=1;j++)ball(b.x+66*j*f,b.y-340*f*(1-f),11*(1-f)+2,H)
   }else if(['crack','smash','break','forge'].includes(st.kind)){
    for(let j=0;j<10;j++)facet(b.x+cos(j*2.4)*83*f,b.y+sin(j*2.4)*83*f+f*f*58,10*(1-f),H,j+f*4)
   }else if(['paint','weave','clay'].includes(st.kind)){
    glow(c,b.x,b.y,72,72,H(75,.89));oval(b.x,b.y,28,26,H(69,.6),white,.7)
   }else if(['drain','fill','pop'].includes(st.kind)){
    for(let j=0;j<3;j++)oval(b.x,b.y,f*(35+j*28),f*(14+j*10),null,H(88),1.7)
   }else oval(b.x,b.y,f*54,f*54,null,gold)
   for(let i=0;i<13;i++){let a=i*2.4,r=f*(24+R()*74);star(c,b.x+r*cos(a),b.y+r*sin(a)+f*f*34,3,gold)}
  }
  c.globalAlpha=1
 }
}
