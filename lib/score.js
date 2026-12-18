import {LOOKAHEAD} from './comfort.js'
// Sparse two-bar themes. Rests keep the foley foreground clear. Notes are scale degrees.
const phrases=[
 ['Nilüfer',56,[0,4,7,9,11],[0,null,2,4,3,null,1,null,2,5,null,4,3,null,1,null]],
 ['Sedef',66,[0,2,4,7,11],[0,1,2,3,5,null,4,3,1,2,3,null,6,5,4,null]],
 ['Dönüş',60,[0,3,5,7,10],[2,null,1,null,0,2,null,4,2,null,1,0,-1,null,null,null]],
 ['Yaldız',52,[0,2,5,7,9],[0,null,4,null,3,2,null,1,4,null,5,null,3,null,2,1]],
 ['Uzak Kıyı',48,[0,2,3,7,10],[3,null,null,1,0,null,1,null,4,null,3,1,null,0,null,null]],
 ['Origami',64,[0,2,4,7,9],[3,4,null,5,2,null,3,4,1,0,null,2,4,5,null,null]],
 ['Cep Saati',72,[0,3,7,9,10],[0,2,4,null,2,1,3,null,4,5,null,3,1,2,0,null]],
 ['Son Köz',46,[0,2,5,7,10],[0,null,null,3,null,2,null,null,1,null,3,null,4,null,2,null]]
]
function index(st){
 if(st.dream)return st.ix
 const list=['drain fill rain jelly tea surf skip pop','music strike bamboo cradle','record domino stack slice','forge crack break smash drill','eclipse galaxy sand zen snow','fly sakura lantern bloom map','wind clay pinwheel fall weave','wax honey press']
 const n=list.findIndex(a=>a.split(' ').includes(st.kind))
 return ((n<0?st.ix:n)+st.v*3+st.cycle)%8
}
export function theme(st){return phrases[index(st)][0]}
export function conductor(ctx,destination){
 const bus=ctx.createGain()
 bus.gain.value=0;bus.connect(destination)
 let next=0,step=0,mode=-1,root=196,enabled=true,spatial=true,pulses=[],clock=0,prevPluck=-1
 const voices=new Set()
 function freq(n){
  let octave=Math.floor(n/5)
  return root*2**(octave+phrases[mode][2][n-5*octave]/12)
 }
 function tone(n,start,a,length,side,soft=false){
  if(voices.size>64||!enabled)return
  const pitch=freq(n),mix=ctx.createGain()
  const pan=ctx.createStereoPanner?.()
  if(pan){pan.pan.value=spatial?side:0;mix.connect(pan).connect(bus)}else mix.connect(bus)
  const env=mix.gain,attack=soft?.42:mode===1||mode===6?.016:.067
  env.setValueAtTime(.00001,start);env.linearRampToValueAtTime(a,start+attack)
  env.exponentialRampToValueAtTime(a*.42,start+length*.43)
  env.exponentialRampToValueAtTime(.00001,start+length)
  const color=soft?[1,1.003]:[1,2,mode===1?3.007:3]
  for(let i=0;i<color.length;i++){
   const osc=ctx.createOscillator(),level=ctx.createGain()
   osc.frequency.value=pitch*color[i]
   level.gain.value=soft?(i?.36:1):i===0?1:i===1?(mode===1?.24:.13):.049
   osc.connect(level).connect(mix);osc.start(start);osc.stop(start+length+.01)
   voices.add(osc);osc.onended=()=>{voices.delete(osc);osc.disconnect();level.disconnect()}
  }
 }
 function reset(){
  const now=ctx.currentTime
  for(let osc of voices){try{osc.stop(now+.08)}catch{}}
  voices.clear();next=0;step=0;pulses=[];clock=0
 }
 function frame(st,progress){
  const ix=index(st),now=ctx.currentTime
  if(ix!==mode){reset();mode=ix;root=[196,220,146.832,196,164.814,220,174.614,146.832][mode]}
  const [,tempo,,melody]=phrases[ix],span=30/tempo
  if(next<now-.3||!next)next=now+.009
  while(next<=now+LOOKAHEAD){
   const m=step%16,bar=Math.floor(step/16)%4
   const n=melody[(m+(bar===3?8:0))%16]
   if(n!=null){
    const pitch=n+(bar===1&&m>7?1:0)
    tone(pitch,next,.147*(.84+.16*cosine(step)),span*(ix===6?2.4:3.5),Math.sin(step*1.2)*.6)
    pulses.push(next)
    if(progress>.5&&m%4===0)tone(pitch+5,next+.051,.044,1.6,.48)
   }
   if(m%4===0){
    const bass=[-5,-7,-6,-5][(m/4+bar)%4]
    tone(bass,next,.115,span*5,-.25,true)
    if(progress>.24)tone(bass+3,next+.095,.054,span*4.8,.24,true)
   }
   step++;next+=span
  }
  while(pulses.length&&pulses[0]<=now)clock=pulses.shift()
  return enabled&&clock?Math.exp(-5*(now-clock)):0
 }
 function cosine(n){return Math.cos(n*2.4)}
 function tune(hz){
  if(mode<0)return hz
  let best=hz,error=Infinity
  for(let i=-11;i<17;i++){
   const f=freq(i),distance=Math.abs(Math.log2(hz/f))
   if(distance<error){best=f;error=distance}
  }
  return best
 }
 return {frame,tune,reset,mix(level,space){enabled=level>0;spatial=space;bus.gain.setTargetAtTime(level,ctx.currentTime,.095)},
  pluck(x){if(mode<0||ctx.currentTime-prevPluck<.043)return;prevPluck=ctx.currentTime;tone(Math.max(0,Math.min(10,Math.round(5+x*5))),prevPluck+.002,.21,2.2,x*.75)}}
}
