"use client"
import {useEffect,useRef,useState} from 'react'
import {ArrowLeft,Eye,EyeOff,Copy,Check,MoonStar,KeyRound,ShieldCheck} from 'lucide-react'
import {landscape} from '../lib/art'
import {normalizeHandle,handleError} from '../lib/identity'
export async function call(op,fields={}){
 let res,r
 try{
  res=await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json','X-Luma':'1'},body:JSON.stringify({op,...fields})})
  r=await res.json()
 }catch{throw Error('Bağlantı kurulamadı. Tekrar dene.')}
 if(!res.ok)throw Error(r.error||'İşlem tamamlanamadı.')
 return r
}
function Secret({name,label}){
 const [visible,toggle]=useState(false)
 return <label>{label}<span className="pw"><input type={visible?'text':'password'} name={name} autoComplete={name==='password'||name==='current'?'current-password':'new-password'} required minLength={8} maxLength={128} autoCapitalize="none" spellCheck="false" placeholder="En az 8 karakter"/><button type="button" onClick={()=>toggle(!visible)} aria-label={visible?'Şifreyi gizle':'Şifreyi göster'}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></span></label>
}
function Backup({data,done}){
 const [copied,set]=useState('')
 return <div className="backup"><ShieldCheck size={36}/><h2>Hesabın hazır</h2><p>@{data.handle} için kurtarma kodun</p><code>{data.code}</code><button className="wide alt" onClick={async()=>{try{await navigator.clipboard.writeText(data.code);set('Kopyalandı')}catch{set('Kodu seçip kopyala')}}}>{copied?<Check size={19}/>:<Copy size={19}/>}{copied||'Kodu kopyala'}</button><p>Şifreni unutursan bu kod gerekecek. Yalnızca burada gösterilir. Güvenli bir yerde sakla ve kimseyle paylaşma.</p><button className="cta" onClick={done}>Kaydettim, devam et</button></div>
}
const captions={login:'Giriş yap',signup:'Kayıt ol',recover:'Şifremi yenile',change:'Şifreyi değiştir',migrate:'Eski profilimi bağla'}
export function Access({initial='login',leave,play,guest,profile}){
 const sky=useRef(),[mode,set]=useState(initial),[h,type]=useState(profile||''),[busy,wait]=useState(false),[error,warn]=useState(''),[backup,save]=useState(null),[legacy,prior]=useState(null),[check,result]=useState(null),[loading,load]=useState(!profile)
 const name=normalizeHandle(h),problem=handleError(name),simple=mode==='login'||mode==='signup'
 function switchTo(m){set(m);warn('');if(m==='migrate')type(legacy.handle)}
 useEffect(()=>{
  if(profile)return
  let live=true
  const resize=()=>landscape(sky.current)
  resize();window.addEventListener('resize',resize)
  call('session').then(r=>{if(live){if(r.signed)play();else if(r.legacy)prior(r)}}).catch(e=>warn(e.message)).finally(()=>load(false))
  return ()=>{live=false;window.removeEventListener('resize',resize)}
 },[])
 useEffect(()=>{
  if(mode!=='signup'||problem)return
  let live=true
  let id=setTimeout(()=>call('checkName',{handle:name}).then(r=>{if(live)result({name,free:r.free})}).catch(()=>{}),380)
  return ()=>{live=false;clearTimeout(id)}
 },[mode,name])
 async function submit(e){
  e.preventDefault()
  if(busy||loading)return
  const f=new FormData(e.currentTarget),password=f.get(mode==='login'?'password':'next')
  if(problem)return warn(problem)
  if(mode!=='login'&&password!==f.get('confirm'))return warn('Şifreler aynı olmalı.')
  if(mode==='change'&&password===f.get('current'))return warn('Yeni şifren farklı olmalı.')
  wait(true);warn('')
  try{
   const r=await call(mode,{handle:name,password,code:f.get('code'),current:f.get('current'),remember:!simple||f.has('remember')})
   if(r.code)save(r)
   else if((await call('session')).signed)play()
   else warn('Oturum kaydedilemedi. Tarayıcında site çerezlerine izin ver.')
  }catch(e){warn(e.message)}finally{wait(false)}
 }
 const form=backup?<Backup data={backup} done={play}/>:loading?<p role="status">Hesap kontrol ediliyor…</p>:<>
 {!profile&&<div className="accessTitle"><button className="close" aria-label="Geri dön" onClick={()=>simple?leave():switchTo('login')} disabled={busy}><ArrowLeft size={19}/></button><MoonStar size={23}/>Luma</div>}
 {simple?<div className="series">{['login','signup'].map(k=><button key={k} disabled={busy} aria-pressed={mode===k} onClick={()=>switchTo(k)}>{captions[k]}</button>)}</div>:!profile&&<h2>{captions[mode]}</h2>}
 <small className="helptext">{{login:'Bölümlerin ve hakların kaldığın yerden devam eder.',signup:'E-posta gerekmez. Misafir kaydın cihazında kalır. Yeni hesabına her cihazdan girebilirsin.',recover:'Kayıtta aldığın kurtarma kodunu ve yeni şifreni gir.',change:'Diğer oturumlar kapanır ve yeni bir kurtarma kodu verilir.',migrate:'Mevcut ilerlemen ve hakların yeni giriş bilgilerine bağlanır.'}[mode]}</small>
 <form onSubmit={submit} key={mode}>
 {!profile&&<label>Kullanıcı adı<input required minLength={3} maxLength={21} name="handle" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck="false" value={h} onChange={e=>{type(e.target.value);warn('')}} placeholder="Örn. gece_34"/></label>}
 {mode==='signup'&&<small aria-live="polite" className={check?.name===name&&check.free?'free':''}>{!h?'3–20 karakter. Harf, rakam ve alt çizgi kullan.':problem||(check?.name===name?check.free?'@'+name+' kullanılabilir.':'Bu ad alınmış. Farklı bir ad dene.':'')}</small>}
 {mode==='recover'&&<label>Kurtarma kodu<input name="code" required autoComplete="off" placeholder="XXXX-XXXX-…" maxLength={50}/></label>}
 {profile&&<Secret name="current" label="Mevcut şifre"/>}
 {mode==='login'?<Secret name="password" label="Şifre"/>:<><Secret name="next" label={mode==='signup'?'Şifre':'Yeni şifre'}/><Secret name="confirm" label="Şifre tekrarı"/></>}
 {simple&&<label className="remember"><input type="checkbox" defaultChecked name="remember"/> Beni 30 gün hatırla</label>}
 {error&&<small className="alert" role="alert">{error}</small>}
 <button className="cta" disabled={busy}>{busy?'Lütfen bekle…':captions[mode]}</button>
 </form>
 {mode==='login'&&<button className="link" disabled={busy} onClick={()=>switchTo('recover')}><KeyRound size={15}/> Şifremi unuttum</button>}
 {legacy&&simple&&<button className="link" disabled={busy} onClick={()=>switchTo('migrate')}>Eski Luma profilimi bağla</button>}
 {simple&&<button className="link" disabled={busy} onClick={guest}>Misafir olarak oyna</button>}
 </>
 if(profile)return form
 return <main className="access"><canvas className="sky" ref={sky}/><div className="accessBox">{form}</div></main>
}
