const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require(process.cwd()+'/node_modules/typescript'),{DatabaseSync}=require('node:sqlite')
const db=new DatabaseSync(':memory:')
for(const file of fs.readdirSync('drizzle').filter(x=>x.endsWith('.sql')).sort())db.exec(fs.readFileSync('drizzle/'+file,'utf8').replaceAll('--> statement-breakpoint',''))
const mock={batch:async a=>Promise.all(a.map(b=>b.allbatch())),prepare:s=>({bind:(...args)=>({run:async()=>({meta:db.prepare(s).run(...args)}),allbatch:async()=>s.startsWith('SELECT')?({results:db.prepare(s).all(...args)}):({meta:db.prepare(s).run(...args)}),first:async()=>db.prepare(s).get(...args),all:async()=>({results:db.prepare(s).all(...args)})})})}
const env={DB:mock,LUMA_PIN:crypto.randomUUID(),LUMA_PEPPER:crypto.randomUUID(),LUMA_DEVICE:crypto.randomUUID()}
const jars={},cookieOf=id=>Object.entries(jars[id]||{}).map(([k,v])=>k+'='+v).join('; ');let current
function compile(src,req){const ex={};new Function('require','exports',ts.transpile(fs.readFileSync(src,'utf8'),{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}))(req,ex);return ex}
const {stage,levelKey,nextDream}=compile('lib/levels.js'),ids=compile('lib/identity.js'),auth=compile('app/api/game/account.ts',()=>({env,...ids,getChatGPTUser:()=>current==='old'?{userId:'old'}:null})),admin=compile('app/api/game/console.ts',()=>({env,...auth}))
const {POST}=compile('app/api/game/route.ts',()=>({env,...auth,stage,levelKey,nextDream,...admin,...ids}))
async function run(uid,op,fields={},code=200){
 current=uid
 let r=await POST(new Request('https://example.invalid/',{method:'POST',headers:{cookie:cookieOf(uid),'x-luma':'1','content-type':'application/json'},body:JSON.stringify({op,...fields})}));let body=await r.json();assert.equal(r.status,code,op+' '+body.error);for(const row of r.headers.getSetCookie()){assert(row.includes('HttpOnly'));const [k,v]=row.split(';')[0].split('=');(jars[uid]??={})[k]=v}return body
}
;(async()=>{
const owner='owner', buyer='player', pin=env.LUMA_PIN,ctl=(k,fields,code)=>run(owner,k,{console:true,...fields},code)
await ctl('admin',{},401);await ctl('login',{pin:'wrong'},403);await ctl('login',{username:'player',pin},403);await ctl('login',{pin},403);await ctl('login',{username:'admin',pin},403)
await ctl('login',{username:'admin',pin,device:env.LUMA_DEVICE,trust:true})
assert((await ctl('paired')).paired)
const password=crypto.randomUUID(),handle='örnek_35'
await run('other','state',{},401)
assert.equal((await run(buyer,'session')).signed,false)
await run(buyer,'signup',{handle:'ADMIN',password},400)
await run(buyer,'signup',{handle,password:'xx'},400)
const backup=await run(buyer,'signup',{handle:'Örnek_35',password})
assert(backup.code)
await run('other','signup',{handle,password},409)
await run('other','login',{handle,password:'wrongpass'},403)
await run(owner,'signup',{handle:'sahip34',password})
await run('other','login',{handle,password})
assert.equal((await run('other','state')).handle,handle)
assert.equal((await run(buyer,'state')).handle,handle)
const b=await run(buyer,'register',{name:'Gökyüzü',handle:'Örnek_35',avatar:7})
assert.equal(b.handle,'örnek_35');assert.equal(b.avatar,7)
assert.equal((await run(owner,'availability',{handle:'ÖRNEK_35'})).free,false)
await run(owner,'register',{handle:'örnek_35'},409)
await run(buyer,'login',{console:true,username:'admin',pin},403);await run(buyer,'admin',{console:true},401)
await run(buyer,'admin',{pin},403)
const a=await run(buyer,'track',{track:1});assert.equal(a.level,1000001)
await run(buyer,'start',{level:a.level});await run(buyer,'track',{track:0},400)
await run(buyer,'finish',{level:a.level,value:100000})
const normal=await run(buyer,'track',{track:0});assert.equal(normal.level,1);assert.equal(normal.night,2)
for(let level=1;level<=4;level++){
 let r=await run(buyer,'start',{level});assert.equal(r.remaining,4-level)
 await run(buyer,'pause',{level,value:35100});assert.equal((await run(buyer,'state')).value,35100)
 await run(buyer,'resume',{level,value:35100});await run(buyer,'finish',{level,value:100000})
}
await run(buyer,'start',{level:5},400)
let buy=await run(buyer,'buy',{qty:5,price:15}),id=buy.orders[0].id
assert.equal((await ctl('admin',{view:'orders',filter:'pending'})).items[0].id,id)
for(let op of ['approve','revoke','reject','reopen','approve'])await ctl(op,{id})
await ctl('approve',{id},409);await run(owner,'activate',{id},400)
assert.equal((await run(buyer,'activate',{id})).extra,5);await run(buyer,'activate',{id},400)
assert.equal((await run(buyer,'start',{level:5})).extra,4)
assert.equal((await ctl('admin',{view:'sales'})).sales.revenue,15)
const code=b.code,key=crypto.randomUUID()
await ctl('credit',{code,key,delta:9,reason:'Test'});await ctl('credit',{code,key,delta:9,reason:'Test'},400)
assert.equal((await run(buyer,'state')).extra,13)
await ctl('credit',{code,key:crypto.randomUUID(),delta:-14,reason:'Test'},400)
await ctl('freeze',{code});await run(buyer,'resume',{level:5},403)
let ask=await run(buyer,'support',{question:'Nasıl açılır?'})
await ctl('reply',{id:ask.support[0].id,answer:'Açıldı',closed:true})
await ctl('unfreeze',{code});assert.equal((await run(buyer,'state')).support[0].answer,'Açıldı')
await ctl('settings',{a:20,b:35,c:75,info:'Test'})
assert.equal((await run(buyer,'state')).prices[5],20)
for(let v of ['players','sales','orders','support','log']){
 const r=await ctl('admin',{view:v,search:'örnek_35',filter:v==='players'?'online':''});assert(r.items.length);console.log(v,r.total)
}
await run(owner,'track',{track:2,dream:9},400)
assert.equal((await run(owner,'track',{track:2,dream:8})).level,2000008)
await run(owner,'start',{level:2000008})
await run(owner,'track',{track:2,dream:1},400)
const earned=await run(owner,'finish',{level:2000008,value:100000})
assert.equal(earned.collected,128);assert.equal(earned.visits,1);assert.equal(earned.level,2000001);assert.equal(earned.remaining,4)
assert.equal((await run(owner,'track',{track:0})).main,1)
await ctl('resetname',{code});assert.equal((await run(buyer,'state')).handle,handle)
assert.equal((await run(buyer,'state')).streak,1)
await ctl('logout');await ctl('admin',{},401)
await ctl('login',{username:'admin',pin})
await run('fresh','recover',{handle,code:'no',password},403)
const next=crypto.randomUUID()
const renewed=await run('fresh','recover',{handle,code:backup.code,password:next})
assert.notEqual(renewed.code,backup.code)
await run(buyer,'state',{},401);await run('other','state',{},401)
await run('other','recover',{handle,code:backup.code,password},403)
await run('other','login',{handle,password},403)
await run('other','login',{handle,password:next})
assert.equal((await run('other','state')).extra,13)
await run('fresh','change',{current:next,password})
await run('other','state',{},401)
await run('fresh','logout');await run('fresh','state',{},401)
db.exec("INSERT INTO players(uid,code,day,level) VALUES('old','LEGACY','2026-01-01',12)")
await run('other','migrate',{handle:'eski',password},403)
assert((await run('old','session')).legacy)
await run('old','migrate',{handle:'eski',password})
assert.equal((await run('old','state')).level,12)
db.exec("UPDATE logins SET expires=0")
await run('old','state',{},401)
for(let i=0;i<12;i++)await run('other','login',{handle:'limit',password},403)
await run('other','login',{handle:'limit',password},429)
console.log('Sessions, isolation, migration, recovery, devices and throttle OK')
console.log('API checks passed')
let ctx=new Proxy({},{get:(o,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}})
global.Path2D=class {moveTo(){} lineTo(){} closePath(){} roundRect(){} rect(){} ellipse(){}}
global.devicePixelRatio=1
const render=compile('lib/art.js',()=>compile('lib/studio.js')).renderer({clientWidth:420,getContext:()=>ctx},()=>{})
const kinds=new Set()
for(let i=1;i<=385;i++){const s=stage(i>360?1000000+i-360:i);kinds.add(s.kind+s.v);for(let p of [0,.038,.45,.91,1])render(s,p,11+p,0,[{x:56,y:-10,life:.28}])}
assert.equal(kinds.size,385)
for(let i=1;i<=8;i++)for(let j=0;j<=20;j++){
 const p=j/20;render(stage(2000000+i),p,j*.4,.25,[{x:55,y:30,life:.48}],{x:122*Math.sin(j),y:124*Math.cos(j),down:j%3!==0,pulse:.4})
}
console.log('1925 classic & atlas, 168 dream renderer tests OK')
const param=()=>({value:1,setTargetAtTime(n){assert(Number.isFinite(n))},exponentialRampToValueAtTime(n){assert(n>0)},linearRampToValueAtTime(){},setValueAtTime(){}})
const node=()=>({connect:n=>n,start(){},stop(){},setPosition(){},disconnect(){},gain:param(),Q:param(),frequency:param(),positionX:param(),positionZ:param(),ratio:param(),threshold:param(),delayTime:param(),attack:param(),release:param()})
let audioctx
global.window={AudioContext:class{
 constructor(){audioctx=this;this.sampleRate=44100;this.currentTime=0;this.state='running'}
 resume(){return Promise.resolve()}close(){} suspend(){return Promise.resolve()}
 createBuffer(n,len){return {getChannelData:()=>new Float32Array(len)}}
}}
for(const type of ['Panner','Gain','Convolver','Delay','BiquadFilter','DynamicsCompressor','BufferSource','Oscillator'])window.AudioContext.prototype['create'+type]=node
const comfort=compile('lib/comfort.js'),score=compile('lib/score.js',()=>comfort)
const engine=compile('lib/audio.js',()=>({...comfort,...score})).soundscape()
engine.init();engine.run(true)
for(let i=1;i<=57;i++){
 const s=stage(i>49?2000000+i-49:i>24?1000000+i-24:i)
 for(let p of [0,.21,.9,1]){audioctx.currentTime++;engine.update(s,p,p*32,1);engine.contact(.3,.6)}
}
for(let j=0;j<200;j++){audioctx.currentTime+=.085;const t=engine.update(stage(2000002),j/200,j*.085,.7,17-j*.085,{x:50,down:true});assert(t>=0&&t<=1);engine.pluck(.3)}
engine.finish();engine.destroy()
console.log('57 audio profiles & timed score OK')
})().catch(e=>{console.error(e);process.exitCode=1})
