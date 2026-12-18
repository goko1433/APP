import {conductor} from './score.js'
import {sleepEnvelope} from './comfort.js'
// Continuous filtered surfaces and short, positioned modal contacts.
export function soundscape(){
 let score,music=.36,foley=1,fade=1,wheel=-1
 let ctx,out,fx,bed,noise,moving,texture,playing=false,last=0,kind='',beat=-1,note=0,base=1,spatial=true,vol=.46,air=.26,tail,prev=0,wet,room=.24,soft,bright=.55,drift,grain
 const param=(p,v,s=.045)=>{p?.setTargetAtTime(v,ctx.currentTime,s)}
 function pan(x,z){
  if(!spatial)return fx
  const b=ctx.createPanner();b.panningModel='HRTF';b.distanceModel='inverse';b.rolloffFactor=.42
  b.setPosition(x,.15,z);b.connect(fx);return b
 }
 function noiseLayer(destination,freq,Q,gain){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
  src.buffer=noise;src.loop=true;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=Q;g.gain.value=gain
  src.connect(filter).connect(g).connect(destination);src.start(0,Math.random());return {g,filter}
 }
 function init(){
  if(ctx){clearTimeout(tail);ctx.resume().catch(()=>{});return}
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)return
  ctx=new Audio();ctx.resume().catch(()=>{})
  const gain=()=>ctx.createGain()
  out=gain();fx=gain();bed=gain()
  const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-17;limiter.ratio.value=5;limiter.attack.value=.006;limiter.release.value=.24
  soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=6200;soft.Q.value=.25
  score=conductor(ctx,soft)
  fx.connect(soft).connect(out);bed.connect(out);out.connect(limiter).connect(ctx.destination);out.gain.value=0
  // Short, independent stereo reflections. A low-pass decay keeps the tail gentle.
  const space=ctx.createConvolver(),ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*1.32),ctx.sampleRate)
  for(let ear=0;ear<2;ear++){
   let buf=ir.getChannelData(ear),v=0
   for(let i=0;i<buf.length;i++){
    const t=i/ctx.sampleRate
    v=v*.73+(Math.random()*2-1)*.27
    buf[i]=t<.014?0:v*Math.exp(-5.6*t)
   }
   for(let j=0;j<6;j++)buf[Math.round((.018+j*.011+ear*.002)*ctx.sampleRate)]+=.72/(1+j*.5)
  }
  space.buffer=ir;wet=gain();wet.gain.value=room;fx.connect(space).connect(wet).connect(soft)
  const delay=ctx.createDelay(),feedback=gain(),lp=ctx.createBiquadFilter()
  feedback.gain.value=.09;delay.delayTime.value=.187;lp.frequency.value=1800
  fx.connect(delay).connect(lp).connect(feedback);feedback.connect(delay);feedback.connect(out)
  noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
  const b=noise.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1
  let wind=noiseLayer(bed,420,.58,.24)
  const wave=ctx.createOscillator(),rise=gain();wave.frequency.value=.085;rise.gain.value=165;wave.connect(rise).connect(wind.filter.frequency);wave.start()
  moving=ctx.createPanner();moving.panningModel='HRTF';moving.setPosition(0,0,-1);moving.connect(fx)
  texture=noiseLayer(moving,1450,.8,.12)
  grain=noiseLayer(moving,2600,2.1,.021)
  drift=noiseLayer(bed,162,.45,.16)
  let tide=ctx.createOscillator(),tideLevel=gain();tide.frequency.value=.119;tideLevel.gain.value=.085;tide.connect(tideLevel).connect(drift.g.gain);tide.start()
 }
 function mix(volume,ambience,space,reverb=room,brightness=bright,song=music,effects=foley){
  music=song;foley=effects
  room=reverb;bright=brightness
  vol=volume;air=ambience;spatial=space
  if(!ctx)return
  score.mix(music,spatial);param(fx.gain,foley,.07)
  param(out.gain,playing?vol*fade:0,.13);param(bed.gain,air,.16);param(wet.gain,room*.84,.2);param(soft.frequency,1500+bright*8000,.18)
 }
 function contact(x,strength=1,final=false){
  if(!ctx||!playing||!vol||ctx.state!=='running')return
  const time=ctx.currentTime
  x=Math.max(-1,Math.min(1,x))
  if(!final&&time-prev<.063)return
  prev=time
  const dest=pan(x*1.55,-.82-Math.random()*.85),s=strength*.72
  let [hz,decay,hiss,len,volume]=profiles[kind]||profiles.sand
  hz*=base*[1,1.12246,1.25992,1.49831,1.68179,1.49831,1.25992,1.12246][note++%8]
  if(music&&decay>.31)hz=score.tune(hz)
  if(final){hz=score.tune(329.63);decay=1.35;volume=.1;hiss=700;len=.13}
  const metal=/gears|harp|music|forge|cradle|strike|drill|record/.test(kind),liquid=/koi|tea|jelly|rain|drain|fill|skip|surf|pop|bounce/.test(kind),wood=/bamboo|stack|domino|shave/.test(kind),crystal=/mend|map|crack|break|prism|snow/.test(kind)
  const ratios=metal?[1,2.69,4.04,5.31]:wood?[1,1.51,2.31]:crystal?[1,2.32,3.74,5.62]:[1,2.013,3.016]
  for(let j=0;j<(final?3:ratios.length);j++){
   let o=ctx.createOscillator(),g=ctx.createGain(),a=time+(final?j*.17:0),d=decay/(1+j*.32)
   o.frequency.value=hz*(final?[1,1.25,1.5][j]:ratios[j])
   if(liquid&&!final)o.frequency.exponentialRampToValueAtTime(o.frequency.value*1.65,a+d*.48)
   g.gain.setValueAtTime(.00001,a);g.gain.exponentialRampToValueAtTime(s*volume/(1+j*2.8),a+.01);g.gain.exponentialRampToValueAtTime(.00001,a+d+.02)
   o.connect(g).connect(dest);o.start(a);o.stop(a+d+.06)
  }
  const src=ctx.createBufferSource(),fil=ctx.createBiquadFilter(),g=ctx.createGain()
  src.buffer=noise;fil.type='bandpass';fil.frequency.value=hiss*(.86+Math.random()*.24);fil.Q.value=1.33
  g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(s*(liquid?.16:wood?.29:.32),time+.012);g.gain.exponentialRampToValueAtTime(.0001,time+len+.02)
  src.connect(fil).connect(g).connect(dest);src.start(time,Math.random()*2);src.stop(time+len+.03)
  if(dest!==fx)setTimeout(()=>dest.disconnect(),2300)
 }
 const profiles={
  koi:[294,.27,1130,.18,.09],harp:[440,.92,2100,.08,.042],rail:[130,.24,740,.38,.044],
  mend:[587,.85,1870,.115,.085],beacon:[174,.83,630,.8,.036],crane:[330,.46,2620,.35,.039],
  gears:[188,.12,2010,.043,.084],ember:[146,.23,920,.127,.076],
  lantern:[247,.97,440,.76,.039],rain:[470,.27,2200,.084,.066],sakura:[415,.62,3150,.53,.039],cradle:[493,.48,2750,.08,.117],map:[523,1.43,2300,.135,.084],
  honey:[146,.42,830,.39,.092],jelly:[207,1.26,730,.65,.048],shave:[116,.26,2240,.64,.056],snow:[698,.91,3780,.38,.038],pinwheel:[220,.31,1580,.65,.05],
  record:[164,.53,3720,.082,.066],zen:[120,.43,2190,.71,.03],bamboo:[263,.41,810,.24,.112],prism:[554,1.18,1950,.11,.055],wax:[174,.29,1660,.12,.079],
  skip:[311,.27,2560,.17,.089],sew:[415,.46,2730,.25,.042],surf:[130,.83,1160,.97,.019],tea:[370,.34,1960,.223,.063],firefly:[622,.89,2060,.23,.045],
  music:[554,1.13,1600,.06,.099],eclipse:[110,1.51,730,.53,.062],ink:[261,.49,917,.4,.069],coral:[293,.64,680,.37,.076],galaxy:[329,1.97,1250,.39,.057],
  sand:[392,.62,3200,.21,.032],bounce:[262,.32,660,.1,.17],crack:[740,.53,4100,.12,.075],slice:[139,.25,2130,.5,.06],
  drain:[330,.5,1250,.22,.12],domino:[203,.18,1880,.13,.16],drill:[112,.37,1020,.48,.073],paint:[220,.3,1620,.64,.032],
  smash:[93,.43,2240,.2,.16],fly:[294,.89,610,.8,.049],press:[85,.56,520,.44,.088],forge:[293,.81,3000,.1,.14],
  mow:[247,.22,3300,.3,.05],strike:[440,1.12,2190,.1,.14],fall:[348,.28,1550,.1,.096],stack:[147,.3,740,.26,.16],
  pop:[349,.18,910,.12,.19],wind:[185,.29,1450,.44,.052],fill:[294,.68,1650,.17,.113],break:[584,.68,2890,.22,.074],
  clay:[146,.37,590,.51,.085],bloom:[330,1.18,1240,.4,.08],orbit:[392,.91,830,.31,.079],weave:[218,.21,1780,.35,.083]
 }
 function update(st,p,t,b,left=Infinity,input={}){
  if(!ctx||!playing)return 0
  const pulse=score.frame(st,p)
  const weight=sleepEnvelope(left)
  if(Math.abs(fade-weight)>.003){fade=weight;param(out.gain,vol*fade,.1)}
  if(kind!==st.kind){beat=-1;note=0;last=0;wheel=-1}
  kind=st.kind;base=2**(((st.v*5)%12-3)/12)
  let [,,hiss]=profiles[kind],u=p*(kind==='pop'?37:st.count+8)
  let i=Math.floor(u),x=Math.sin(t*.55)
  if(/slice|domino|mow|sew/.test(kind))x=(p*2-1)*(st.v%2?-1:1)
  if(kind==='paint'||kind==='weave')x=Math.cos(u*Math.PI)
  if(kind==='record')x=.82-.51*p
  if(kind==='sand')x=.16*Math.sin(t*.63)
  if(st.dream){
   if(input.down)x=input.x/165
   else if(kind==='harp')x=Math.sin(t*1.4)
   else if(kind==='rail')x=1-(t*.6)%2
   else if(kind==='beacon')x=.6*Math.cos(t*.65)
  }
  if(spatial){param(moving.positionX,x*.79,.13);param(moving.positionZ,-.95+.21*Math.sin(t*.32),.17)}
  else{param(moving.positionX,0);param(moving.positionZ,-1)}
  if(i!==beat){if(beat>=0&&!st.dream&&!/fall|bounce|fill|skip|cradle|music|rain/.test(kind))contact(x,1.09);beat=i}
  if(kind==='rail'){
   const phase=(t*112)%152,part=Math.floor(t*112/152)*2+(phase>23?1:0)
   if(wheel!==part){if(wheel>=0)contact(part%2?-.33:.33,part%2?.48:.81);wheel=part}
  }
  if(ctx.currentTime<last)return pulse
  const granular=/rail|crane|ember|beacon|sand|drill|paint|slice|mow|fly|wind|clay|weave|shave|zen|sakura|surf|tea|record|pinwheel/.test(kind)
  last=ctx.currentTime+(.16+Math.random()*.35)/(1+b)
  const breath=.68+.28*Math.sin(t*(kind==='surf'?.83:1.14))
  param(grain.filter.frequency,Math.min(5900,hiss*(1.14+Math.random()*.7)),.08)
  param(grain.g.gain,(granular?.058:.008)*breath*(1+b),.082)
  param(texture.filter.frequency,hiss*(.56+Math.random()*.27),.13)
  param(texture.g.gain,(granular?.137:.029)*(.52+breath+Math.random()*.21+b*.47),.09)
  if(kind==='ember')contact(x,.28+Math.random()*.53)
  else if(!/bounce|fall|music|cradle|skip|rain|harp|fill|gears|rail/.test(kind))contact(x,granular?.31:.22)
  return pulse
 }
 return {init,mix,contact,update,pluck(x){if(playing&&score)score.pluck(x)},run(on){clearTimeout(tail);playing=on;if(ctx){if(on){prev=-1;last=0;fade=1;score.reset()}mix(vol,air,spatial);if(!on)tail=setTimeout(()=>ctx.suspend().catch(()=>{}),820)}},finish(){clearTimeout(tail);contact(0,1,true);tail=setTimeout(()=>this.run(false),1280)},destroy(){clearTimeout(tail);ctx?.close()}}
}
