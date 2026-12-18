// Each miniature uses a 420-unit stage. All animation is drawn from paths and simulated motion.
const {sin,cos,PI,abs,max,min,sqrt}=Math,turn=2*PI
const clamp=n=>min(1,max(n,0))
export function studio({c,shape,oval,rect,L,line,metal,star,glow,rng,hit}){
 const cream='#fff2ce',gold='#ffce85',ink='#15162e'
 const at=(x,y,a,f)=>{c.save();c.translate(x,y);c.rotate(a);f();c.restore()}
 const disk=(x,y,r,color,stroke,w)=>oval(x,y,r,r,color,stroke,w)
 const aura=(x,y,r,color)=>glow(c,x,y,r,r,color)
 const spark=(x,y,r,col=gold)=>{aura(x,y,r*4,col+'68');star(c,x,y,r,col)}
 function path(list,fill,stroke,w=1){
  c.beginPath();c.moveTo(...list[0]);for(let j=1;j<list.length;j++)c.lineTo(...list[j])
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 }
 function round(r){c.beginPath();c.arc(0,0,r,0,turn);c.clip()}
 function bead(x,y,r=4){
  disk(x,y,r,L(x-r,y-r,x+r,y+r,cream,gold,'#824535'),cream,.65)
  disk(x-r*.3,y-r*.3,r*.27,'white')
 }
 function moon(x,y,r){aura(x,y,r*2.45,'#ffce886b');disk(x,y,r,L(x,y-r,x,y+r,'#fffdea','#ffdb95'));disk(x,y,r+4,null,'#ffeaac69')}
 function ridge(y,f,amp,col,shift=0){
  const points=[[-205,210]]
  for(let x=-205;x<=205;x+=4)points.push([x,y+amp*(sin(x*.024+f+shift)+.46*cos(x*.057+f*2+shift*2)+.17*sin(x*.127+shift*5))])
  points.push([205,210]);path(points,col)
 }
 function pine(x,y,h,color){at(x,y,0,()=>{line(0,0,0,-h,color,h*.039);for(let i=0;i<7;i++){const w=h*(.04+i*.024),b=h*(-.9+i*.126);path([[-w,b],[0,b-.28*h],[w,b],[0,b-.042*h]],color)}})}
 function stars(R,t,n){for(let i=0;i<n;i++){const x=R()*370-185,y=R()*175-190;disk(x,y,.42+R()**2*1.1,'rgba(255,239,199,'+(.55+.39*sin(i+t))+')')}}
 function fish(x,y,a,k,t,scale){
  at(x,y,a,()=>{
   c.scale(scale,scale)
   const bend=sin(t*3.1+k)*9,tail=sin(t*3.1+k-.9)*18
   const red=k?'#ea5542':'#f99424',pale=k?'#fffbea':'#ffe6a2'
   // A spine with a propagating wave, two independent tail lobes and translucent pectoral fins.
   oval(0,10,53,16,'#0523304c')
   at(-31,bend*.55,-tail*.026,()=>{
    for(let j of [-1,1]){
     c.save();c.scale(1,j)
     shape('M3 0 Q-18 -20 -43 -13 Q-25 -5 -21 0 Q-11 5 3 0Z',L(0,0,-41,0,red,pale+'af','#fff6ce55'),'#fff7d4af',.7)
     for(let i=1;i<4;i++)line(-3,-2,-22-i*4,-3-i*3,'#fff6d57c',.7)
     c.restore()
    }
   })
   for(let j of [-1,1])at(14,9*j,.27*j*sin(t*2),()=>{
    c.scale(1,j);shape('M2 0 Q-4 21 -21 17 Q-14 9 -14 -1Z',pale+'af',cream,.6)
    line(-3,2,-16,14,'#ffc783',.9)
   })
   for(let i=-30;i<=30;i++){
    const u=(i+30)/60,r=3+12*sin(u*PI*.78)**1.4,yy=bend*(1-u)**2
    const color=k&&((i>-21&&i<-13)||(i>1&&i<12))?red:pale
    line(i,yy-r,i,yy+r,color,2.3)
    line(i,yy+.37*r,i,yy+r,'#be492f42',2.3)
   }
   oval(29,0,13,12.8,pale)
   for(let [a,b,r] of [[31,-3,6],[16,5,5],[5,-6,7],[-12,2,5],[-22,0,4]])oval(a,b,r+1,r,red)
   for(let j of [-1,1]){disk(33,8*j,2.3,ink,cream,.6);line(40,3*j,46,8*j,pale,1)}
   shape('M-15 0 Q1 -9 18 -3 Q7 3 -15 0Z','#fff6d4a0')
   for(let i=0;i<18;i++)disk(-16+i*2.2,cos(i*2)*3-4,1,'#fffbe999')
  })
 }
 function lotus(x,y,r,phase){
  at(x,y,phase,()=>{
   disk(2,5,r,'#03162774')
   c.beginPath();c.moveTo(0,0);c.arc(0,0,r,.28,turn-.19);c.closePath()
   c.fillStyle=L(0,-r,0,r,'#69bd93','#1c796b','#114657');c.fill();c.strokeStyle='#98d3b5';c.lineWidth=.6;c.stroke()
   for(let j=0;j<12;j++){const a=.4+j*.48;line(0,0,cos(a)*r*.89,sin(a)*r*.89,'#bcf3bd5c',.6)}
   bead(-r*.32,r*.38,r*.095)
  })
 }
 let last='',lastBeat=-1,marked=new Set(),hx=0,hy=0,rotation=0,lastAngle=null,trail=[],railTime=0
 return function draw(st,p,t,b,bursts,input={}){
  const k=st.kind, R=rng(431+st.ix),pulse=input.pulse||0,down=!!input.down
  if(k!==last||t<railTime){trail=[];marked.clear();last=k;hx=0;hy=0;rotation=0;lastAngle=null;lastBeat=-1}
  const dt=min(.16,max(0,t-railTime));railTime=t
  const approach=1-Math.exp(-dt*8)
  hx+=((down?input.x:0)-hx)*approach;hy+=((down?input.y:0)-hy)*approach
  const beat=Math.floor(p*16)
  if(beat!==lastBeat&&lastBeat>=0&&beat>0&&!['rail','gears','harp','ember'].includes(k))hit(down?hx*.006:sin(t)*.6,.64)
  lastBeat=beat
  const x=min(145,max(-145,hx)),y=min(145,max(-145,hy))
  glow(c,0,175,150,15,'#10122caa')
  if(k==='koi'){
   aura(0,0,207,'#45efca62')
   disk(0,0,171,metal(-170,340),cream,1.4)
   disk(0,0,166,'#1d383d',gold,1)
   c.save();round(161)
   rect(-165,-165,330,330,0,L(-136,-135,100,145,'#2b9a93','#145a67','#103553','#102236'))
   for(let i=0;i<64;i++){
    const xx=R()*322-161,yy=R()*322-161,r=3+R()*14
    oval(xx,yy,r,r*.68,'#08273733','#a9fae41a')
   }
   for(let j=0;j<14;j++){
    let pts=[]
    for(let i=-185;i<=185;i+=6)pts.push([i,j*27-165+11*sin(i*.034+t+j)+8*cos(i*.056-t*.45)])
    path(pts,null,'#93f6ea21',1.2)
   }
   glow(c,-76,-60,130,123,'#93ffd87a')
   for(let i=0;i<3;i++){
    const a=t*.5+i*turn/3+.26*sin(t*.64+i),r=78+18*sin(t*.8+i),xx=cos(a)*r+x*.58,yy=sin(a)*r+y*.58
    fish(xx,yy,a+PI*.52,i,t+i,i===2?.68:.95)
   }
   for(let i=0;i<29;i++){let xx=R()*315-157,yy=R()*310-155;disk(xx+sin(t+i)*4,yy,1.2+1.15*sin(i+t),i%3?'#c6fff29e':gold)}
   for(const [xx,yy,r] of [[-111,-67,38],[-64,-124,32],[-38,-86,18],[119,32,22],[93,101,45],[-123,87,28],[36,131,18]])lotus(xx,yy,r,sin(xx)*3+.16*sin(t+xx))
   for(const [xx,yy,m] of [[-85,-101,1],[96,92,p*.9+.22]])at(xx,yy,t*.06,()=>{
    c.scale(m,m)
    for(let j=0;j<14;j++){c.rotate(2.4);oval(0,-14+j*.74,6.7,16-j*.67,L(0,-27,0,0,'#fff4e3','#ffb9c8','#df6995'),'#ffe2d2')}
    bead(0,0,6+pulse*2)
   })
   for(let q of bursts)for(let j=0;j<3;j++)disk(q.x,q.y,4+(32+22*j)*q.life,null,'rgba(220,255,251,'+(1-q.life)*.7+')',1.4)
   c.restore()
   for(let i=0;i<12;i++)at(0,0,i*turn/12,()=>{if(i<12*p)spark(0,168,4);else bead(0,168,1.75)})
  }else if(k==='harp'){
   aura(0,0,185,'#ef88f855')
   for(let j=0;j<6;j++)oval(0,5,154-j*8,154-j*8,null,'#ffd5f11a',.8)
   const frame='M-141 -114 Q-63 -46 15 -108 Q107 -182 140 -133 L95 125 Q-18 177 -113 130Z'
   shape(frame,'#24153591','#562955',22);shape(frame,null,metal(-145,290),16);shape(frame,null,cream,1.5)
   for(let i=0;i<11;i++){
    const xx=-94+i*18.8,u=xx<=15?(xx+141)/156:(184-sqrt(184**2-236*(xx-15)))/118
    const yy=xx<=15?-114+136*u-130*u*u:-108-148*u+123*u*u,bot=138-12*(xx/94)**2
    const q=bursts.find(z=>abs(z.x-xx)<10),play=q?1-q.life:abs(Math.round(5+4.9*sin(t*1.4))-i)<1?pulse:.03
    const bend=play*12*cos(t*45)
    path([[xx,yy],[xx+bend,1],[xx,bot]],null,i%2?'#ffb9ed':cream,1.2+play)
    aura(xx,0,13+play*32,'rgba(255,148,221,'+play*.6+')')
    for(let pos of [yy,bot])bead(xx,pos,3.5)
    let v=(t*.32+i*.23)%1;spark(xx+bend*.5,yy+v*(bot-yy),1.7+3*play,i%3?cream:'#ffadf1')
   }
   shape('M-117 110 Q0 137 102 108 L100 139 Q-3 179 -116 141Z',metal(-116,218),cream)
   for(let j=-4;j<=4;j++)disk(j*22,143-j*j*.9,4,j+4<p*9?cream:'#56274f',gold)
   spark(123,-140,7+5*pulse)
  }else if(k==='rail'){
   rect(-174,-154,348,304,52,L(-170,-140,165,140,'#9ba6b4','#2f354a','#af8671','#252e48'),gold,2)
   rect(-166,-147,332,289,45,'#0c1426',cream)
   c.save();c.beginPath();c.roundRect(-157,-137,314,268,38);c.clip()
   rect(-161,-141,322,276,0,L(0,-141,0,116,'#1a2552','#966597','#fbaf85','#423753'))
   stars(R,t,90);moon(56-83*p,-67,29)
   for(let i=0;i<4;i++)ridge(i*20-15,i*4,18,['#735384','#573e70','#392c56','#191e38'][i],t*(.06+i*.049))
   for(let i=0;i<28;i++){let xx=190-((i*19+t*34)%400),h=20+R()*50;rect(xx,95-h,17,h,0,'#22213c');for(let j=0;j<h/8;j++)rect(xx+4+j%2*6,100-h+7*j,3,3,1,R()>.55?gold:'#82649a')}
   for(let i=0;i<5;i++)pine(212-(i*91+t*105)%455,129,54+34*sin(i+1),'#121a2e')
   for(let i=0;i<4;i++){let xx=197-((t*112+i*152)%608);line(xx,138,xx,-74,'#11162a',6);line(xx-12,-65,xx+14,-65,'#11162a',4)}
   line(-174,-55,174,-61,'#131527',1.4)
   if(down&&(!trail.length||Math.hypot(x-trail.at(-1).x,y-trail.at(-1).y)>2))trail.push({x,y,t})
   trail=trail.filter(q=>q.t>t-5).slice(-88)
   const mist=new Path2D();mist.rect(-160,-140,320,280)
   const reveal=18+145*p
   for(let j=0;j<44;j++){
    let yj=-131+6*j,span=reveal*sqrt(max(0,1-(yj/145)**2))
    let lo=-span,hi=span
    for(const q of trail)if(abs(q.y-yj)<26){const d=26*min(1,(q.t+5-t)/2);lo=min(lo,q.x-d);hi=max(hi,q.x+d)}
    mist.rect(lo,yj,hi-lo,6)
   }
   c.fillStyle='rgba(172,200,222,'+(.44*(1-p))+')';c.fill(mist,'evenodd')
   for(let i=0;i<100;i++){let xx=R()*312-156,yy=(R()*320+t*(2+R()*9))%320-166
    if(trail.some(q=>abs(q.x-xx)<20&&abs(q.y-yy)<20))continue
    const h=1+R()*3;oval(xx,yy,h*.62,h,'#3a3b5729','#effaff87',.7);line(xx-1,yy-h,xx-1,yy-h*3,'#e8f4ff36',1)
   }
   c.restore()
   rect(-119,144,238,8,4,metal(-119,238),cream)
  }else if(k==='mend'){
   aura(0,0,182,'#ffb8554a')
   const vase='M-52 -139 Q-34 -104 -57 -80 C-105 -52 -138 -17 -108 58 Q-89 106 -57 126 L-58 140 L58 140 L57 126 Q94 102 108 58 C137 -17 105 -52 57 -80 Q34 -104 52 -139Z'
   oval(0,144,93,11,'#241633ad')
   shape(vase,L(-115,0,115,0,'#546079','#bdbed0','#fff9e7','#f6ecd8','#b8b8c2','#4a5268'),cream,1.8)
   c.save();c.clip(new Path2D(vase))
   for(let j=0;j<3;j++)for(let a=-120;a<120;a+=12)oval(a,-43+j*7,12,9,null,'#365785c0',1.15)
   for(let i=0;i<5;i++){
    let xx=sin(i*2)*72,yy=i*24-15
    line(xx,yy,xx+24,yy+77,'#315485',1.6)
    at(xx,yy,i,()=>{for(let j=0;j<6;j++){c.rotate(turn/6);oval(0,-11,6,12,L(0,0,0,-21,'#7996b9','#294371'))}disk(0,0,4,gold)})
   }
   for(let j=0;j<6;j++){
    const pts=[[12,21]]
    let a=j*turn/6-.36
    for(let i=1;i<14;i++){const r=i*14;pts.push([12+cos(a)*r+R()*13-7,21+sin(a)*r+R()*11-5])}
    path(pts,null,'#252438',2.9)
    for(let i=1;i<14;i++){
     const [xx,yy]=pts[i],d=Math.hypot(xx-x,yy-y),f=clamp((p*6-j)*13-i+1)
     if(down&&d<26&&!marked.has(j*20+i)){marked.add(j*20+i);hit(xx/140,.56)}
     if(f>0||marked.has(j*20+i)){
      line(...pts[i-1],xx,yy,'#ac6834',4.9);line(...pts[i-1],xx,yy,'#ffdf74',2.6)
      if((f>0&&f<1)||(down&&d<28)){aura(xx,yy,26,'#ffbd32de');spark(xx,yy,7,cream)}
     }
    }
   }
   c.restore()
   oval(0,-139,52,8,'#45445c',gold,3);oval(0,-139,45,5,ink)
   rect(-59,130,118,12,4,metal(-59,118),cream)
   for(let i=0;i<21;i++){let a=t*.156+i;disk(128*cos(a),119*sin(a),1.1+.8*cos(i+t),gold)}
  }else if(k==='beacon'){
   const a=down?Math.atan2(y+62,x+34):-.48+.63*sin(t*.65)
   c.save();round(166)
   rect(-170,-170,340,340,0,L(0,-160,0,149,'#0b2149','#36567a','#c18e9b','#1a405e'));stars(R,t,95);moon(64,-81,28)
   ridge(21,2,17,'#46517b');ridge(25,0,12,'#203962')
   for(let j=0;j<17;j++){
    let yy=34+j*8,pts=[]
    for(let i=-180;i<=180;i+=4)pts.push([i,yy+4*sin(i*.056+t*1.16+j*.7)+3*sin(i*.09+j-t*.85)])
    path([...pts,[180,200],[-180,200]],'hsl('+(190+j*2)+' 59% '+(35-j*1.48)+'%)')
    path(pts,null,j%2?'#8be2f274':'#d0eff971',1.6)
    let xx=64+sin(t*1.16+j*2)*14,w=7+R()*20;line(xx-w,yy+6,xx+w,yy+6,'#ffcf9f8a',1.5)
   }
   path([[-180,180],[-170,61],[-110,48],[-86,23],[-13,26],[5,58],[36,70],[63,136],[62,180]],'#12203b')
   path([[-175,130],[-91,68],[-77,25],[-49,24],[-72,90]],'#2b3850')
   path([[-62,33],[-48,-53],[-20,-53],[-7,33]],L(-60,0,-7,0,'#524d67','#e5bc97','#fff4cd','#9c7580'))
   path([[-54,-23],[-16,-33],[-12,-12],[-57,-3]],'#a7424c')
   for(let i=0;i<3;i++)rect(-37,-35+28*i,7,10,3,i===2?gold:'#262038')
   rect(-58,-53,48,5,2,'#151a2b');rect(-47,-73,26,20,2,gold,ink,2)
   path([[-55,-73],[-34,-89],[-13,-73]],'#612b43',ink,2);bead(-34,-90,3)
   at(-34,-62,a,()=>path([[0,-4],[264,-53],[264,53],[0,4]],L(0,0,257,0,'#fff5c7ec','#ffdf9668','#ffe39900')))
   aura(-34,-62,46+10*pulse,'#ffea8aa9');disk(-34,-62,8,cream)
   for(let j=0;j<9;j++){
    let xx=15+R()*120,yy=43+R()*38+sin(t*1.4+j)*4
    if(j<9*p)spark(xx,yy,3)
    else disk(xx,yy,1.5,'#dbeaefa0')
   }
   c.restore();disk(0,0,166,null,gold,2);disk(0,0,172,null,'#fff2cb78',.8)
  }else if(k==='crane'){
   // Folding paper wings use a projected hinge and separate front and back faces.
   const a=down?clamp(.5-y/255)*2-1:sin(t*1.48)
   disk(10,-25,131,L(0,-159,0,115,'#ffd8aa','#fc939a','#8e5f91'))
   c.save();at(10,-25,0,()=>{round(131);ridge(52,3,22,'#a1516b');ridge(72,0,17,'#613864');ridge(100,1,15,'#362746')});c.restore()
   for(let i=0;i<11;i++){
    let xx=sin(i*1.4+t*.12)*103,yy=R()*290-149
    line(xx-36,yy,xx+36,yy,'#ffc1af82',1.5);line(xx,yy+5,xx+52,yy+5,'#ffe8bda6',.7)
   }
   at(x*.26,10-64*p+11*sin(t*1.48-.8),.06*cos(t),()=>{
    path([[-39,20],[-95,-63-68*a],[50,12]],L(-64,-90,0,20,'#f7e9c9','#bd6785'),cream)
    path([[-51,26],[-154,-26],[-30,8],[71,14],[38,48]],'#ffd1c3',cream)
    path([[-150,-25],[-13,26],[-45,26]],'#b06280')
    path([[24,44],[97,-65],[112,-52],[60,32]],'#fff0d8',cream)
    path([[97,-65],[135,-43],[102,-47]],'#b75060',cream)
    path([[37,44],[106,-53],[60,32]],'#d8919b')
    const tip=-14+110*a
    path([[-44,15],[-108,tip],[56,16],[6,37]],L(0,tip,0,38,'#fffce4','#ffc8b6','#c97885'),cream)
    path([[-108,tip],[33,18],[6,37]],'#e19495',cream)
    path([[-108,tip],[-44,15],[6,37]],'#fff5d5af')
    for(let j=0;j<5;j++)line(-108,tip,-39+12*j,17+j*3,'#fffbdd99',.7)
   })
   for(let i=0;i<25;i++){let xx=sin(i*4+t*.35)*158,yy=(i*77+t*17)%314-157;at(xx,yy,t+i,()=>oval(0,0,2,5,'#ffe0bdc8'))}
  }else if(k==='gears'){
   const angle=down?Math.atan2(y,x):null
   if(angle!=null&&lastAngle!=null){let d=angle-lastAngle;rotation+=Math.atan2(sin(d),cos(d))}
   lastAngle=angle
   const a=t*.36+rotation
   if(Math.floor(a*22/turn)!==Math.floor((t-dt)*.36*22/turn+rotation*22/turn))hit(.26,.47)
   disk(0,0,161,metal(-161,322),cream,2);disk(0,0,153,'#22192d',gold,2)
   for(let j=0;j<60;j++)at(0,0,j*turn/60,()=>line(0,-147,0,j%5?-141:-135,j<60*p?cream:'#8f705d',j%5?1:3))
   function cog(x,y,n,a,col){
    const r=n*3.2
    at(x,y,a,()=>{
     const teeth=[]
     for(let j=0;j<n;j++)for(let z of [0,.22,.34,.66,.78]){
      const phi=(j+z)*turn/n,radius=r+((z===.34||z===.66)?4:-4)
      teeth.push([cos(phi)*radius,sin(phi)*radius])
     }
     path(teeth,col,cream,1)
     disk(0,0,r-12,ink,gold,2)
     for(let j=0;j<6;j++)at(0,0,j*turn/6,()=>{rect(-3,0,6,r-11,3,col);bead(0,r-16,1.4)})
     disk(0,0,12,col,cream);bead(0,0,7);line(-4,0,4,0,'#46354b',2)
    })
   }
   cog(-37,-26,22,a,metal(-72,142))
   cog(74,-26,13,-a*22/13,L(-42,0,42,0,'#ad6447','#fff4cc','#cb8950'))
   cog(15,76,14,PI/14-a*22/14,metal(-45,89))
   cog(-85,61,9,PI/9-a*22/9,metal(-31,62))
   at(0,0,p*turn,()=>{line(0,21,0,-126,'#e66356',3);spark(0,-123,5+pulse*2,cream)})
   bead(0,0,9)
  }else if(k==='ember'){
   const gust=down?clamp(.6-y/220):0
   c.save();round(168);rect(-173,-174,346,348,0,L(0,-170,0,150,'#181835','#593650','#c97051','#201930'));stars(R,t,80);moon(-37,-97,19)
   for(let j=0;j<3;j++){ridge(j*25-23,2+j,16,['#503245','#36263d','#211c35'][j]);for(let i=0;i<16;i++)pine(R()*346-173,52+j*19,(27+R()*88)*(1+j*.18),['#422842','#302138','#19172c'][j])}
   rect(-170,81,340,95,0,L(0,81,0,164,'#191426','#3e212d','#141321'))
   glow(c,0,95,155,60,'#f2763dc2')
   for(let i=0;i<11;i++){
    const a=i*turn/11
    oval(96*cos(a),98+23*sin(a),18,12,L(0,92+23*sin(a),0,108+23*sin(a),'#a4654a','#452338','#21182a'))
   }
   for(let j of [-1,1])at(j*8,84,j*.24,()=>{rect(-66,-13,132,26,9,L(0,-13,0,13,'#dd763e','#5d2b2e','#241b22'));oval(j*58,0,8,12,'#a05532',gold);for(let l=0;l<6;l++)line(-45,l*3-9,42,l*3-9,'#331c27ab',.8)})
   aura(0,52,112+gust*34,'#ff71248c')
   c.globalCompositeOperation='screen'
   for(let j=0;j<13;j++){
    let xx=sin(j*2.4)*43,h=52+23*cos(j*8+t*3)+54*(1-abs(xx)/46)+gust*56+p*27,drift=14*sin(t*2+j)+x*.32
    c.beginPath();c.moveTo(xx-18,85);c.bezierCurveTo(xx-27,72,xx+drift-7,77-h*.47,xx+drift,80-h)
    c.bezierCurveTo(xx+drift+3,78-h*.42,xx+32,76,xx+14,85)
    c.fillStyle=L(0,86,0,80-h,'#ff8a18a0','#f147073f','#ff6c2309');c.fill()
   }
   for(let i=0;i<65;i++){const m=(R()+t*(.19+R()*.13))%1;disk(sin(i*7)*45+m*(sin(i+t)*31+x*.63),76-m*(180+60*gust),.3+R()*1.5,'rgba(255,181,96,'+(1-m)+')')}
   c.restore();disk(0,0,168,null,'#ffa7889c',1.5)
  }
 }
}
