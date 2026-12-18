// Equal player histories for v4 and v5. Only virtual time advances.
import {writeFileSync} from 'node:fs'
import * as levels from '../lib/levels.js'
import * as tuning from '../lib/comfort.js'
const total=100000,seed=3918238
let s=seed
function rand(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
const pick=a=>a[Math.floor(rand()*a.length)]
// Conservative grouping: retain similar actions even when new art differs.
const shared={crack:'fracture',break:'fracture',smash:'fracture',drain:'water',fill:'water',rain:'water',surf:'water',skip:'water',tea:'water',beacon:'water',koi:'water',harp:'music',music:'music',strike:'music',fly:'flight',crane:'flight',sew:'threads',weave:'threads',wind:'threads',gear:'spinning',gears:'spinning',pinwheel:'spinning',record:'spinning',honey:'pour',wax:'pour',map:'stars',galaxy:'stars',orbit:'stars',lantern:'fire',ember:'fire',firefly:'fire'}
const group=(st,next)=>{const k=next?st.kind:old[st.kind]||st.kind;return shared[k]||k}
const old={break:'crack',smash:'crack',forge:'press',wind:'clay',fill:'drain',paint:'weave',fall:'bounce'}
const version5=Boolean(levels.dreams)
const summary=()=>({starts:0,overBudget:0,similar:0,firstSimilar:0,distinct:0,completed:0,daysWithFive:0,frameLate:0})
const before=summary(),after=summary()
const wishes={choose:0,music:0,night:0,lowMotion:0,short:0,gesture:0}
const cache=new Map()
function lookup(n){if(!cache.has(n))cache.set(n,levels.stage(n));return cache.get(n)}
for(let id=0;id<total;id++){
 const night=rand()<.68,music=rand()<(night?.6:.48),choose=rand()<.57,low=rand()<.21,style=pick(['idle','idle','tap','hold','drag']),budget=pick([30,45,60,90,120,180]),fps=pick([12,15,24,30,45,60,90,120]),wants=pick([2,3,4,5,5]),start=rand()<.45?1:1+Math.floor(rand()*300),atlas=rand()<.2
 const phase=rand(),offset=Math.floor(rand()*8),stall=rand()<.04?.09+rand()*.21:0,target=rand()<.72
 for(const [k,v] of Object.entries({choose,music,night,lowMotion:low,short:budget<=60,gesture:style==='drag'||style==='tap'}))wishes[k]+=+v
 for(const next of version5?[false,true]:[false]){
  const out=next?after:before,seen=new Set(),recent=[]
  let current=(atlas?1000000:0)+start,adopted=0,similar=false,open=null,ratio=0
  for(let day=0;day<7;day++){
   let starts=0,picked=false
   for(let i=0;i<wants;i++){
    if(!open){
     let st=lookup(current)
     const key=group(st,next)
     // Opt in to the gallery at most once each day, when a pattern recurs or time is short.
     if(next&&choose&&!picked&&adopted<8&&(seen.has(key)||budget<=60)){
      st=lookup(2000001+(offset+adopted)%8);picked=true;adopted++
     }else current++
     const family=group(st,next)
     if(recent.includes(family)){out.similar++;similar=true}
     recent.push(family);if(recent.length>12)recent.shift()
     seen.add(family);out.starts++;starts++;open=st
    }
    const pace=budget<=60?(next&&target?tuning.choosePace(open.duration,budget):2):1
    const speed=tuning.stepProgress(1/fps,open.duration,style==='hold',0,pace)*fps+(style==='tap'?.014/4:style==='drag'?.0025*4:0)
    ratio+=speed*budget
    if(ratio<.999999)out.overBudget++
    else{ratio=0;open=null;out.completed++}
   }
   if(starts===5)out.daysWithFive++
  }
  out.distinct+=seen.size;out.firstSimilar+=+similar
  // Simulate the delay of a single periodic note, excluding device output latency.
  const lead=next?tuning.LOOKAHEAD:0
  out.frameLate+=+(Math.max(0,phase/fps+stall-lead)>.025)
 }
}
const report={seed,total,days:7,wishes,before,...(version5?{after}:{})}
console.log(report)
writeFileSync(new URL('./results.json',import.meta.url),JSON.stringify(report,null,2)+'\n')
