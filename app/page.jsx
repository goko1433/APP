"use client"
import {useEffect,useRef,useState} from 'react'
import {AudioLines,Check,ChevronLeft,ChevronRight,CloudMoon,Headphones,Layers3,LockKeyhole,Moon,Pause,Play,Plus,RefreshCw,ShieldCheck,ShoppingBag,Sparkles,Ticket,UserRound,Volume2,VolumeX,X} from 'lucide-react'
import {Gallery} from './dreams'
import {theme} from '../lib/score'
import {Profile,Face,Help} from './profile'
import {stage,worlds,numberOf} from '../lib/levels'
import {landscape,renderer} from '../lib/art'
import {Access,call} from './access'
import {Entrance} from './entrance'
import {deviceGame,hosted} from '../lib/device'
import {CHECKPOINT_SECONDS,stepProgress,choosePace,nightDim,nightSound,timerOptions} from '../lib/comfort'
import {soundscape} from '../lib/audio'
const pad=n=>(''+n).padStart(2,'0')
const defaults={vol:44,air:28,music:36,fx:88,gentle:false,session:0,likes:[],room:26,bright:55,spatial:true,dim:0}
const status={pending:'Onay bekliyor',approved:'Satın alma onaylandı',active:'Etkinleştirildi',cancelled:'İptal edildi',rejected:'Reddedildi'}
function MoonLogo(){return <svg className="logo" viewBox="0 0 44 44" fill="currentColor"><path d="M27 2A20 20 0 1 0 42 27A18 18 0 0 1 27 2"/><path d="M32 4Q32 13 24 13Q32 13 32 22Q32 13 40 13Q32 13 32 4M22 18Q22 22 18 22Q22 22 22 26Q22 22 26 22Q22 22 22 18"/></svg>}
const initial={dream:1,collected:0,visits:0,main:1,night:1,track:0,support:[],level:1,remaining:5,extra:0,orders:[],name:'',prices:{5:15,10:25,25:50}}
export default function Home({local=false}){
 const [inside,setInside]=useState(false),[night,setNightFlag]=useState(false)
 useEffect(()=>{
  try{setNightFlag(localStorage.getItem('luma-night')==='1')}catch{}
  if(!local){
   const mode=new URLSearchParams(location.search).get('player')
   if(mode)setInside(mode==='signup'?'signup':'login')
  }
 },[local])
 function setNight(v){setNightFlag(v);try{localStorage.setItem('luma-night',v?'1':'0')}catch{}}
 function home(){setInside(false);if(!local&&location.search)window.history.replaceState({},'',location.pathname)}
 function enter(mode){if(local)location.assign(hosted+'/?player='+(mode==='signup'?'signup':'1'));else setInside(mode)}
 const guest=n=>setInside(Number.isInteger(n)?n:'guest')
 if(!inside)return <Entrance local={local} enter={enter} guest={guest} night={night} setNight={setNight}/>
 if(inside==='login'||inside==='signup')return <Access initial={inside} leave={home} play={()=>setInside('game')} guest={guest}/>
 return <Game key={inside} local={inside!=='game'} debut={Number.isInteger(inside)?inside:0} night={night} setNight={setNight} leave={home} login={()=>enter('login')}/>
}
function Game({local,debut,night,setNight,leave,login}){
 const [pace,setPace]=useState(1)
 const paceRef=useRef(1),options=useRef(defaults)
 function changePace(){let n=pace===1?1.5:pace===1.5?2:pace===2?2.5:pace===2.5?3:1;setPace(n);paceRef.current=n;setPrefs({...prefs,session:0})}

 const sky=useRef(),canvas=useRef(),audio=useRef(),draw=useRef(),bar=useRef(),meter=useRef(),msgTime=useRef(),queue=useRef(Promise.resolve()),loop=useRef(),busy=useRef(false)
 const game=useRef({p:0,t:0,x:0,y:0,pulse:0,boost:0,bursts:[],running:false,level:1,last:0,sleep:0,finishing:false,down:false})
 const g=game.current
 const [data,setData]=useState(initial),[ready,setReady]=useState(false),[playing,setPlaying]=useState(false),[panel,setPanel]=useState(''),[prefs,setPrefs]=useState(defaults),[toast,setToast]=useState(''),[selected,setSelected]=useState(5),[chapter,setChapter]=useState(0),[done,setDone]=useState(null),[wait,setWait]=useState(false),[clock,setClock]=useState(0),[returnPanel,setReturnPanel]=useState(''),[series,setSeries]=useState(0),[retry,setRetry]=useState(false)
 const [lastRead,setLastRead]=useState(0)
 options.current=prefs
 const lastAnswer=Math.max(0,...data.support.filter(o=>o.answer).map(o=>o.updated))
 useEffect(()=>{
  if(!data.code)return
  try{
   const key='luma-support-'+data.code
   if(panel==='support')localStorage.setItem(key,String(lastAnswer))
   setLastRead(+localStorage.getItem(key)||0)
  }catch{if(panel==='support')setLastRead(lastAnswer)}
 },[lastAnswer,data.code,panel])
 const st=stage(done||data.level),approved=data.orders.find(r=>r.status==='approved'),left=data.remaining+data.extra,open=!!panel
 useEffect(()=>{
  if(prefs.session){const n=choosePace(st.duration,prefs.session);paceRef.current=n;setPace(n)}
 },[prefs.session,st.duration])
 function message(t){clearTimeout(msgTime.current);setToast(t);msgTime.current=setTimeout(()=>setToast(''),3300)}
 function show(p){

  if(p==='dreams'){p='chapters';setSeries(2);setChapter(0)}
  else if(p==='chapters'){setSeries(data.track);setChapter(Math.floor((numberOf(data.level)-1)/12))}
  if(p==='profile')setReturnPanel('')
  if(p==='password'&&g.running){running(false);save('pause')}
  g.down=false;setPanel(p)
 }
 function request(op,fields={},silent=false){
  const run=async()=>{
   if(local){
    const r=deviceGame(op,fields)
    if(op!=='availability')setData(r)
    return r
   }
   const res=await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json','X-Luma':'1'},body:JSON.stringify({op,...fields}),keepalive:op==='sync'||op==='pause'})
   const r=await res.json()
   if(r.signin){running(false);login();throw Error("Oturum açman gerekiyor.")}
   if(!res.ok)throw Error(r.error||'İşlem tamamlanamadı.')
   if(op==='availability')return r
   if(r.frozen&&g.running){running(false);message('Oyun erişimi durduruldu.')}
   setData(r)
   return r
  }
  const task=queue.current.then(run)
  queue.current=task.catch(()=>{})
  return task.catch(e=>{if(!silent)message(e.message.includes("fetch")?'Bağlantı kurulamadı. Tekrar dene.':e.message);return null})
 }
 function running(on){
  g.running=on;g.down=false;g.last=performance.now();g.syncAt=Date.now();setPlaying(on);audio.current.run(on)
 }
 async function load(){
  setRetry(false)
  let r=await request('state')
  if(!r){setRetry(true);return}
  if(local&&debut&&!r.active&&(debut!==9||!(r.main>1||r.visits||r.night>1))){r=await request('track',{track:2,dream:debut===9?1:debut})||r}
  else if(local&&debut&&r.active)message('Açık bölümüne devam ediyorsun.')
  g.level=r.level;g.p=r.value/100000;g.sleep=r.sleep;setClock(g.sleep?Math.max(0,Math.ceil((g.sleep-Date.now())/1000)):0);setReady(true)
  if(!r.frozen&&g.p>=1&&r.active)finish()
  else if(r.active&&r.running)await save('pause')
 }
 function save(op='sync'){
  return request(op,{level:g.level,sleep:g.sleep,value:Math.floor(g.p*100000)},op==='sync')
 }
 async function action(run){
  if(busy.current)return
  busy.current=true;setWait(true)
  try{await run()}finally{busy.current=false;setWait(false)}
 }
 function toggle(){

  if(!ready){if(retry)load();return}
  if(data.frozen)return show('support')
  if(g.finishing||busy.current)return
  if(g.running){running(false);save('pause');return}
  if(!data.active&&!left)return show('store')
  audio.current.init()
  action(async()=>{
   const level=data.level
   if(done){g.p=0;g.t=0;g.pulse=0;g.bursts=[];setDone(null)}
   g.level=level
   if(g.p>=1){await finish();return}
   const r=data.active?await save('resume'):await request('start',{level,sleep:g.sleep})
   if(!r){audio.current.run(false);return}
   if(r.level!==level||!r.active){g.p=r.value/100000;g.level=r.level;message('İlerleme yenilendi.');return}
   g.p=Math.max(g.p,r.value/100000);running(true);audio.current.update(stage(level),g.p,g.t,0,g.sleep?(g.sleep-Date.now())/1000:Infinity,g);audio.current.contact(0,.67)
  })
 }
 async function finish(){
  if(g.finishing)return
  g.finishing=true;g.running=false;g.down=false;setPlaying(false);audio.current.finish()
  const before=g.level;g.p=1
  const r=await save('finish')
  if(r&&!r.active&&r.level!==before){g.expected=r.level;setDone(before);g.sleep=0;setClock(0);g.bursts.push({x:0,y:0,life:0})}
  else message('Kaydetmek için oynat tuşuna dokun.')
  g.finishing=false
 }
 function touch(e){
  if(!g.running){toggle();return}
  let b=canvas.current.getBoundingClientRect(),x=((e.clientX-b.left)/b.width-.5)*420,y=((e.clientY-b.top)/b.height-.5)*420
  g.x=x;g.y=y
  if(st.kind==='harp')audio.current.pluck(x/94)
  if(e.pointerId!=null)canvas.current.setPointerCapture(e.pointerId)
  g.down=true;g.boost=1;g.p=Math.min(1,g.p+.014)
  g.bursts.push({x,y,life:0});audio.current.contact(x/142,1)
 }
 function glide(e){
  if(!g.down||!g.running)return
  const b=canvas.current.getBoundingClientRect(),x=((e.clientX-b.left)/b.width-.5)*420,y=((e.clientY-b.top)/b.height-.5)*420
  if(Math.abs(x)>207||Math.abs(y)>207)return
  const crossed=st.kind==='harp'&&Math.round(g.x/18.8)!==Math.round(x/18.8)&&Math.abs(x)<105
  g.x=x;g.y=y
  if(crossed)audio.current.pluck(x/94)
  if(performance.now()-(g.trail||0)<(crossed?45:105))return
  g.trail=performance.now()
  g.p=Math.min(1,g.p+.0025);g.bursts.push({x,y,life:.24});audio.current.contact(x/152,.55)
 }
 function timer(minutes){
  g.sleep=minutes?Date.now()+minutes*60000:0;setClock(minutes*60)
  if(data.active)save(g.running?'sync':'pause')
  show('');message(minutes?minutes+' dakika sonra duracak.':'Zamanlayıcı kapalı.')
 }
 function tick(now){
  const dt=Math.max(0,(now-(g.last||now))/1000)
  if(g.last&&dt<(g.running?(options.current.gentle?1/32:1/90):1/28)){loop.current=requestAnimationFrame(tick);return}
  g.last=now
  g.gentle=options.current.gentle
  let active=g.running,stop=g.sleep&&Date.now()>=g.sleep
  let step=stop?Math.max(0,dt-(Date.now()-g.sleep)/1000):dt
  if(g.sleep)setClock(Math.max(0,Math.ceil((g.sleep-Date.now())/1000)))
  let s=stage(g.level)
  if(active){
   g.p=Math.min(1,g.p+stepProgress(step,s.duration,g.down,g.boost,paceRef.current))
   g.pulse=audio.current.update(s,g.p,g.t,g.boost,g.sleep?Math.max(0,(g.sleep-Date.now())/1000):Infinity,g)||0
   if(g.p>=1)finish()
   else if(!stop&&Date.now()-g.syncAt>CHECKPOINT_SECONDS*1000){g.syncAt=Date.now();save()}
  }
  if(stop){g.sleep=0;if(g.running){running(false);save('pause')}message('Uyku süresi doldu.')}
  g.boost=g.down?1:Math.max(0,g.boost-dt*1.2)
  if(!active)g.pulse*=.85
  g.t+=Math.min(dt,.1)*(active?1+g.boost*.94:g.p===0?.34:.061)*(g.gentle?.45:1)
  g.bursts=g.bursts.filter(b=>(b.life+=dt*1.64)<1)
  draw.current(s,g.p,g.t,g.boost,g.bursts,g)
  bar.current.style.transform='scaleX('+g.p+')'
  meter.current.textContent='%'+Math.floor(g.p*100)
  loop.current=requestAnimationFrame(tick)
 }
 useEffect(()=>{
  audio.current=soundscape()
  draw.current=renderer(canvas.current,(x,a)=>{if(g.running)audio.current.contact(x,a)})
  function resize(){landscape(sky.current)}
  resize();window.addEventListener('resize',resize)
  function hidden(){g.down=false;if(document.hidden&&g.running){save();audio.current.run(false)}else if(!document.hidden&&g.running&&(!g.sleep||g.sleep>Date.now())){audio.current.init();audio.current.run(true)}}
  document.addEventListener('visibilitychange',hidden)
  try{setPrefs({...defaults,gentle:window.matchMedia('(prefers-reduced-motion: reduce)').matches,...JSON.parse(localStorage.getItem('luma-prefs')||'{}')})}catch{}
  load();loop.current=requestAnimationFrame(tick)
  return ()=>{cancelAnimationFrame(loop.current);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',hidden);audio.current.destroy()}
 },[])
 useEffect(()=>{audio.current.mix(night?nightSound(prefs.vol/100):prefs.vol/100,prefs.air/100,prefs.spatial,prefs.room/100,prefs.bright/100,prefs.music/100,prefs.fx/100);try{localStorage.setItem('luma-prefs',JSON.stringify(prefs))}catch{}},[prefs,night])
 useEffect(()=>{
  if(!ready)return
  let id=setInterval(async()=>{
   if(document.hidden||busy.current||g.finishing||panel==='password')return
   let r=await request('state',{},true)
   if(!r)return
   if((r.level!==g.level&&(!done||r.level!==g.expected))&&!g.finishing){running(false);setDone(null);g.level=r.level;g.p=r.value/100000;message('İlerleme güncellendi.')}
   if(r.support.some(o=>o.answer&&o.updated>lastAnswer))message('Destek talebine yanıt geldi.')
   if(r.orders.some(o=>o.status==='approved')&&!approved)message('Satın alma onaylandı. Mağazadan etkinleştir.')
  },panel==='support'||panel==='store'||data.orders.some(o=>o.status==='pending')?7000:24000)
  return ()=>clearInterval(id)
 },[ready,panel,approved?.id,done,lastAnswer,data.orders.some(o=>o.status==='pending')])
 useEffect(()=>{
  function esc(e){if(e.key==='Escape')show('');if(e.code==='Space'&&!panel&&e.target===document.body){e.preventDefault();toggle()}}
  window.addEventListener('keydown',esc);return ()=>window.removeEventListener('keydown',esc)
 })
 function returnHome(){
  if(g.running){running(false);save('pause')}
  leave()
 }
 function logout(){
  action(async()=>{
   if(g.running){running(false);await save('pause')}
   try{await call('logout');leave()}catch(e){message(e.message)}
  })
 }
 function register(fields){action(async()=>{if(await request('register',fields)){show(returnPanel);message('Oyuncu profili kaydedildi.')}})}
 function switchSeries(track,dream){
  action(async()=>{
   if(data.active){message('Önce açık bölümü tamamla.');return}
   const r=await request('track',{track,dream})
   if(r){g.level=r.level;g.p=r.value/100000;g.bursts=[];g.t=0;g.pulse=0;setDone(null);show('');message(track===2?stage(r.level).desc:track?'Gece Atlası seçildi.':'Klasik seri seçildi.')}
  })
 }
 function help(question,form){action(async()=>{if(await request('support',{question})){form.reset();message('Talebin iletildi.')}})}
 function choose(q){setSelected(q);if(!data.handle){setReturnPanel('buy');setPanel('profile')}else show('buy')}
 function order(op,id){action(async()=>{let r=await request(op,{id,qty:selected,price:data.prices[selected]});if(r){show('store');message(op==='buy'?'Talebin yöneticiye iletildi.':op==='activate'?'Ek haklar hesabına yüklendi.':'Talep iptal edildi.')}})}
 function orderCard(o){
  return <section className="order" key={o.id}>
   <div className="row"><strong>+{o.qty} bölüm · {o.price} ₺</strong><small>{new Date(o.created).toLocaleDateString('tr-TR')}</small></div>

   <small>#{o.id.slice(0,8).toUpperCase()} · {status[o.status]}</small>
   {o.status==='approved'&&<button className="cta" onClick={()=>order('activate',o.id)}>Etkinleştir</button>}
   {o.status==='pending'&&<button className="link" onClick={()=>order('cancel',o.id)}>Talebi iptal et</button>}
  </section>
 }
 let titles={profile:local?'Misafir profili':'Oyuncu profili',support:'Destek ve mesajlar',sound:'Sesler',sleep:'Uyku modu',chapters:'Bölümler',store:'Mağaza',buy:'Paket talebi',admin:'Yönetim paneli',pin:'Yönetici girişi',password:'Hesap güvenliği'}
 const locked=!left&&!data.active
 const slider=(key,label,icon)=><label className="slider"><span className="row"><span>{icon}{label}</span><small>%{prefs[key]}</small></span><input type="range" min="0" max={key==='dim'?65:100} value={prefs[key]} onChange={e=>setPrefs({...prefs,[key]:+e.target.value})}/></label>
 return <main>
 <canvas className="sky" ref={sky} style={{filter:'hue-rotate('+(st.dream?[-53,28,-14,52,-28,69,35,76][st.ix]:Math.round(36*Math.sin(st.hue*.052)))+'deg)'}}/>
 <header><button className="brand" aria-label="Giriş seçeneklerine dön" onClick={returnHome}><MoonLogo/>Luma</button>
 <div className="hgroup">{data.admin&&<a className="account adminentry" href="/admin" aria-label="Yönetici girişi" title="Yönetici girişi" onClick={()=>{if(g.running){running(false);save("pause")}}}><ShieldCheck size={19}/></a>}<button className="tickets" aria-label="Bölüm hakları ve mağaza" onClick={()=>show('store')}><Ticket size={21}/><b>{data.remaining}<span> / 5</span>{data.extra>0?' +'+data.extra:''}</b><Plus size={17}/></button><button className="account" onClick={()=>show('profile')} aria-label="Oyuncu profili">{lastAnswer>lastRead&&<i className="unread"/>}{data.handle?<Face index={data.avatar}/>:<UserRound size={21}/>}</button></div></header>
 <div className={st.name.length>15&&!done?'heading long':'heading'}><div className="eyebrow"><i/>{st.dream?'DÜŞ':st.atlas?'ATLAS':'BÖLÜM'} {pad(numberOf(done||data.level))}<i/></div><h1>{done?'Bölüm tamamlandı':st.name}</h1></div>
 <div className="quicktools"><button className="dreams" disabled={!ready} onClick={()=>show('dreams')}><Sparkles size={15}/> Düşler</button><button className="pace"  aria-label="Akış hızını değiştir" onClick={changePace}>Hız · {String(pace).replace('.',',')}×</button><button className="nightSwitch" aria-pressed={night} onClick={()=>setNight(!night)}><Moon size={16}/>Gece modu<span/></button></div>
 <div className="scene"><canvas ref={canvas} role="button" tabIndex={0} aria-label={st.desc+' · Oynat veya hızlandır'} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(g.running){g.p=Math.min(1,g.p+.014);g.boost=1;audio.current.contact(0)}else toggle()}}} onPointerDown={touch} onPointerMove={glide} onLostPointerCapture={()=>g.down=false} onPointerUp={()=>g.down=false} onPointerCancel={()=>g.down=false}/></div>
 <div className="progress">
 <div className="track"><div ref={bar}/></div><b ref={meter}>%0</b>
 </div>
 <div className="hint">{data.frozen?<button onClick={()=>show('support')}>Erişim kısıtlı · Destek</button>:approved?<button className="gold" onClick={()=>show('store')}>Satın alma onaylandı · Etkinleştir</button>:done?(locked?'Bugünkü hakların bitti. Mağazaya göz at.':'Sırada '+stage(data.level).name):playing?(st.dream?st.desc:'Basılı tutarak hızlandır'):retry?'Bağlanmak için yeniden dokun':locked?'Yeni bölüm için ek hak gerekiyor':data.active?'Devam etmek için dokun':'Başlamak için dokun'}</div>
 <nav>
 <button onClick={()=>show('chapters')}><Layers3/>Bölümler{data.night===1&&!data.track&&<i/>}</button>
 <button onClick={()=>show('sound')}>{!prefs.vol?<VolumeX/>:<AudioLines/>}Ses</button>
 <button aria-label={playing?'Duraklat':done?'Sonraki bölüm':'Oynat'} className="play" onClick={toggle} disabled={wait}>{playing?<Pause fill="currentColor"/>:locked?<ShoppingBag/>:<Play fill="currentColor"/>}</button>
 <button onClick={()=>show('sleep')}><Moon/>{clock?Math.floor(clock/60)+':'+pad(clock%60):'Uyku'}</button>
 <button onClick={()=>show('store')}><ShoppingBag/>Mağaza{approved&&<i/>}</button>
 </nav>
 {open&&<div className="back" onClick={e=>{if(e.target===e.currentTarget)show('')}}>
 <article key={panel} role="dialog" aria-modal="true" aria-label={titles[panel]}>
 <div className="row top"><h2>{titles[panel]}</h2><button className="close" aria-label="Kapat" onClick={()=>show('')}><X size={21}/></button></div>
 {panel==='password'&&<Access profile={data.handle} play={()=>show('profile')}/>}
 {panel==='profile'&&<Profile logout={logout} local={local} leave={returnHome} hasReply={lastAnswer>lastRead} data={data} request={request} save={register} show={show} wait={wait} message={message}/>}
 {panel==='support'&&<Help data={data} send={help} wait={wait}/>}
 {panel==='sound'&&<><div className="row"><span className="gold">♫ {theme(st)}</span><small>{st.name}</small></div>
 <div className="mixPresets">{[['Dengeli',36,88,28],['Yalnız ASMR',0,95,22],['Müzik',72,18,12]].map(([text,music,fx,air])=><button key={text} aria-pressed={prefs.music===music&&prefs.fx===fx&&prefs.air===air} onClick={()=>setPrefs({...prefs,music,fx,air})}>{text}</button>)}</div>
 {slider('music','Müzik',<AudioLines/>)}{slider('fx','Dokunuş ve malzeme sesleri',<Headphones/>)}{slider('vol','Genel ses',<Volume2/>)}{slider('air','Gece ambiyansı',<CloudMoon/>)}{slider('room','Yankı',<AudioLines/>)}{slider('bright','Ses parlaklığı',<Sparkles/>)}<button className="row wide alt" onClick={()=>setPrefs({...prefs,spatial:!prefs.spatial})}><Headphones/>3D ses <strong>{prefs.spatial?'Açık':'Kapalı'}</strong></button>{night&&<small>Gece modunda genel ses en fazla %24 olur.</small>}<p>Kulaklıkla dinlediğinde her ses hareket ettiği yönden gelir. Ses, oyunla birlikte başlar.</p><button className="cta" onClick={()=>show('')}>Tamam</button></>}
 {panel==='sleep'&&<><p>Son 12 saniyede ses yavaşça azalır. Süre dolunca oyun durur.</p><div className="choices">{[0,1,5,10,20,30].map(m=><button key={m} className="alt" onClick={()=>timer(m)}>{m?m+' dk':'Kapat'}</button>)}</div><form className="customClock" onSubmit={e=>{e.preventDefault();let n=Number(new FormData(e.currentTarget).get('minutes'));if(timerOptions.includes(n))timer(n)}}><input required type="number" name="minutes" min="1" max="60" aria-label="Dakika" defaultValue="15" inputMode="numeric"/><span>dk</span><button className="alt">Süreyi başlat</button></form>
 <button className="row wide alt" onClick={()=>setPrefs({...prefs,gentle:!prefs.gentle})}>Hareketi azalt <strong>{prefs.gentle?'Açık':'Kapalı'}</strong></button>
 <p>Bölüm için hedef süre</p><div className="mixPresets">{[0,30,45,60].map(n=><button key={n} aria-pressed={prefs.session===n} onClick={()=>{setPrefs({...prefs,session:n});if(!n){setPace(1);paceRef.current=1}}}>{n?n+' sn':'Serbest'}</button>)}</div><small>Hız en fazla 3× olur. Bazı bölümler hedef süreden uzun sürebilir.</small>
 {night&&<small>Gece modunda ekran en az %45 karartılır.</small>}{slider('dim','Ekranı karart',<Moon/>)}<small>Her bölümün sonunda otomatik olarak durur. Sonraki hak sen başlattığında kullanılır.</small></>}
 {panel==='chapters'&&<>
 <div className="series">{['Klasik','Gece Atlası','Düşler · 8'].map((l,i)=><button key={l} aria-pressed={series===i} onClick={()=>{setSeries(i);setChapter(Math.floor(((i?data.night:data.main)-1)/12))}}>{l}</button>)}</div>
 {series===2?<Gallery data={data} busy={!ready||wait} choose={n=>switchSeries(2,n)} likes={prefs.likes} like={n=>setPrefs({...prefs,likes:prefs.likes.includes(n)?prefs.likes.filter(i=>i!==n):[n,...prefs.likes]})}/>:<>
 {series!==data.track?<><p>{data.active?'Bu seriye geçmek için açık bölümü tamamla.':'Her serideki ilerlemen ayrı kaydedilir. Hakların ortaktır.'}</p><button disabled={data.active||wait} className="cta" onClick={()=>switchSeries(series)}>{series?'Gece Atlası’na geç':'Klasiğe dön'}</button></>:<p>{series?'25 yeni sahne · '+(data.night-1)+' tamamlandı':'24 sahne · 15 tema · '+(data.main-1)+' tamamlandı'}</p>}
 <div className="row pageNav"><button className="close" disabled={!chapter} aria-label="Önceki" onClick={()=>setChapter(chapter-1)}><ChevronLeft/></button><strong>{series?'Gece Atlası':worlds[Math.floor(chapter/2)%15]}</strong><button disabled={chapter>=Math.floor(((series?Math.ceil(data.night/25)*25:Math.ceil(data.main/360)*360)-1)/12)} className="close" aria-label="Sonraki" onClick={()=>setChapter(chapter+1)}><ChevronRight/></button></div>
 {Array.from({length:12},(_,i)=>chapter*12+i+1).filter(l=>!series||l<=Math.ceil(data.night/25)*25).map(l=>{let s=stage((series?1000000:0)+l),current=series?data.night:data.main;return <button className={'level '+(current===l?'current':'')} key={l} disabled={l!==current||series!==data.track} onClick={()=>{show('');if(!g.running)toggle()}}><b>{pad(l)}</b><span>{s.name}<small>{s.desc}</small></span>{l===current?<Play/>:l<current?<Check/>:<LockKeyhole/>}</button>})}</>}</>}
 {panel==='store'&&local&&<><strong className="gold">Günlük hakkın {data.remaining}/5</strong><p>Cihaz sürümünde haklar her gün Türkiye saatiyle 00.00’da yenilenir. Mağaza ve yönetici onayı çevrimiçi sürümde çalışır.</p><a className="cta" href={hosted+'/?player=1'}>Giriş yap veya kayıt ol</a><p>Bu cihazdaki ilerleme ayrı kaydedilir. Çevrimiçi oyuna Luma kullanıcı adın ve şifrenle gir.</p></>}
 {panel==='store'&&!local&&<><div className="row gold"><Ticket/> Günlük {data.remaining}/5 <span>Ek hak {data.extra}</span></div>
 <p>Günlük haklar Türkiye saatiyle 00.00’da yenilenir. Önce ücretsiz hakların kullanılır. Ek hakların sonraki güne kalır.</p>
 {data.orders.filter(o=>o.status==='approved').map(o=>orderCard(o))}
 {[5,10,25].map(q=><button className="package" key={q} disabled={data.orders.some(o=>o.status==='pending'&&o.qty===q)} onClick={()=>choose(q)}><Sparkles/><b>+{q} bölüm</b><strong>{data.prices[q]} ₺</strong></button>)}
 <small>Manuel onay · Otomatik tahsilat yapılmaz.</small>
 {!!data.orders.length&&<h3>Taleplerim</h3>}{data.orders.filter(o=>o.status!=='approved').map(o=>orderCard(o))}</>}
 {panel==='buy'&&<><div className="row gold"><strong>+{selected} bölüm</strong>{data.prices[selected]} ₺</div><p>{data.name} · #{data.code}</p><p>{data.info||'Ödemeyi oyun yöneticisiyle ayrıca tamamla. Talep numaranı mağazada görebilirsin.'}</p><small>Talep gönderdiğinde hesabından para çekilmez. Yönetici onayından sonra mağazada Etkinleştir düğmesine dokun.</small><button className="cta" disabled={wait} onClick={()=>order('buy')}>Satın alma talebi gönder</button><button className="link" onClick={()=>show('store')}>Vazgeç</button></>}
 </article></div>}
 {toast&&<aside role="status">{toast}</aside>}
 <div className="shade" style={{opacity:(night?nightDim(prefs.dim):prefs.dim)/100}}/>
 </main>
}
