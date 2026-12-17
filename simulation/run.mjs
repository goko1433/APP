// Paired deterministic behavior model. No telemetry and no network requests.
import {stage} from '../lib/levels.js'
import {writeFileSync,existsSync} from 'node:fs'
const config={seed:0xDAB001,players:100000}
let seed=config.seed
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const pick=xs=>xs[Math.floor(xs.length*random())]
const blank=()=>({shortSession:0,holdLag:0,lateSound:0,saveGap:0,bright:0,unavailableTimer:0})
const baseline=blank(),after=blank()
const totals={night:0,hold:0,short:0,interrupt:0,sleep:0,sensitive:0,atlas:0}
const v3=existsSync(new URL('../lib/comfort.js',import.meta.url))?await import('../lib/comfort.js'):null
for(let id=0;id<config.players;id++){
 const atlas=random()<.28,first=random()<.55
 const level=(atlas?1000000:0)+(first?1:1+Math.floor(random()*(atlas?25:360)))
 const seconds=stage(level).duration/1000
 const night=random()<.72,lightLimit=pick([.43,.52,.63,.75,.88,1]),volumeLimit=pick([.21,.27,.33,.4,.48,.55,.75])
 const wantsNight=night&&(lightLimit<1||volumeLimit<.48)
 const interaction=pick(['idle','idle','idle','tap','tap','hold']),fps=pick([8,10,15,20,24,30,30,45,60,60,90,120])
 const budget=pick([30,45,60,75,90,120,180,300]),cut=random()<.22,at=random()*6.5
 const wantsTimer=night&&random()<.62,minutes=pick([1,2,3,5,7,10,12,15,20,25,30])
 const optsIn=random()<.75,quick=budget<=75&&interaction!=='hold'&&random()<.74
 totals.night+=+night;totals.hold+=+(interaction==='hold');totals.short+=+(budget<=75);totals.interrupt+=+cut;totals.sleep+=+wantsTimer;totals.sensitive+=+wantsNight;totals.atlas+=+atlas
 for(const improved of (v3?[false,true]:[false])){
  const out=improved?after:baseline,mode=improved&&wantsNight&&optsIn
  const hold=interaction==='hold',pace=improved&&quick?2:1
  const gain=improved?v3.stepProgress(1/fps,seconds*1000,hold,0,pace)*fps*seconds:1+(hold?3.5:0)*Math.min(1,.09*fps)
  const time=1/(gain/seconds+(interaction==='tap'?.014/4:0))
  out.shortSession+=+(time>budget)
  out.holdLag+=+(hold&&gain<4.5*.95)
  out.lateSound+=+(night&&volumeLimit<(mode?v3.nightSound(.48):.48))
  out.bright+=+(night&&lightLimit<(mode?(1-v3.nightDim(0)/100):1))
  out.saveGap+=+(cut&&at%(improved?v3.CHECKPOINT_SECONDS:6.5)>2)
  out.unavailableTimer+=+(wantsTimer&&!(improved?v3.timerOptions:[1,5,10,20,30]).includes(minutes))
 }
}
const output={...config,seed:'0x'+config.seed.toString(16),totals,baseline,...(v3?{after}:{})}
console.log(output)
writeFileSync(new URL('./results.json',import.meta.url),JSON.stringify(output,null,2)+'\n')
