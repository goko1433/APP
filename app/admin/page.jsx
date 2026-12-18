"use client"
import {useEffect,useRef,useState} from 'react'
import {Activity,Check,ChevronLeft,ChevronRight,CircleDollarSign,Clock3,Headphones,History,Inbox,LockKeyhole,LogOut,MoonStar,RefreshCw,Search,Settings2,ShieldCheck,UsersRound,X} from 'lucide-react'
import {statusText,tint} from '../../lib/identity'
import {landscape} from '../../lib/art'
import './admin.css'
const tabs={orders:['Talepler',Inbox],players:['Oyuncular',UsersRound],sales:['Satın almalar',CircleDollarSign],support:['Destek',Headphones],log:['İşlem geçmişi',History],settings:['Mağaza',Settings2]}
const filters={orders:statusText,players:{online:'Çevrimiçi',registered:'Kayıtlı',frozen:'Kısıtlı'},sales:{approved:'Etkinleştirme bekliyor',active:'Etkinleştirildi'},support:{open:'Açık',closed:'Kapalı'}}
const fmt=x=>new Date(x).toLocaleString('tr-TR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',year:'numeric',timeZone:'Europe/Istanbul'})
const price=x=>x.toLocaleString('tr-TR')+' ₺'
const actions={approve:'Ödemeyi doğruladım, onayla',reject:'Talebi reddet',reopen:'Talebi yeniden aç',revoke:'Onayı geri al',credit:'Hakları güncelle',freeze:'Oyun erişimini durdur',unfreeze:'Erişimi aç',resetname:'Görünen adı sıfırla',reply:'Yanıtı kaydet'}
const Brand=()=><a href="/" className="brand"><MoonStar/>Luma</a>
function account(o){return o.handle?'@'+o.handle:o.name||'Misafir'}
export default function Console(){
 const [report,setReport]=useState(null),[view,setView]=useState('orders'),[search,setSearch]=useState(''),[filter,setFilter]=useState(''),[page,setPage]=useState(0),[modal,setModal]=useState(null),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[signed,setSigned]=useState(false),[checking,setChecking]=useState(true)
 const [paired,setPaired]=useState(false)
 useEffect(()=>{if(!signed)api('paired').then(r=>setPaired(!!r?.paired))},[signed])
 const sky=useRef(),seq=useRef(0),guard=useRef(false),toast=useRef(),initial=useRef(true)
 function notify(t){setNotice(t);clearTimeout(toast.current);toast.current=setTimeout(()=>setNotice(''),4200)}
 function exit(){seq.current++;setSigned(false);setReport(null);setModal(null);setSearch('');setFilter('');setPage(0);setView('orders')}
 async function api(op,fields={}){
  try{
   const res=await fetch('/api/game',{method:'POST',headers:{'Content-Type':'application/json','X-Luma':'1'},body:JSON.stringify({console:true,op,...fields})}),r=await res.json()
   if(!res.ok){if(res.status===401){exit();if(initial.current)return null}notify(r.error||'Oturumu yenile.');return null}
   return r
  }catch{notify('Bağlantı kurulamadı. Tekrar dene.');return null}
 }
 async function refresh(){
  const stamp=++seq.current
  const r=await api('admin',{view,filter,page,search})
  if(stamp===seq.current&&r){setReport({...r,view,filter,search,page});setSigned(true);if(!r.items.length&&page)setPage(0)}
  setChecking(false);initial.current=false
 }
 async function submit(op,fields){
  if(guard.current)return
  guard.current=true;setBusy(true);seq.current++
  const r=await api(op,fields)
  if(r){
   if(op==='logout')exit()
   else {setModal(null);if(op!=='login')notify('İşlem kaydedildi.');await refresh()}
  }
  guard.current=false;setBusy(false)
 }
 useEffect(()=>{refresh()},[])
 useEffect(()=>{
  if(signed)return
  function resize(){if(sky.current)landscape(sky.current)}
  resize();window.addEventListener('resize',resize);return ()=>window.removeEventListener('resize',resize)
 },[signed,checking])
 useEffect(()=>{
  if(!signed||modal)return
  const timer=setTimeout(refresh,180),interval=setInterval(()=>{if(!document.hidden&&!guard.current)refresh()},10000)
  return ()=>{clearTimeout(timer);clearInterval(interval)}
 },[view,filter,page,search,signed,modal])
 useEffect(()=>{function esc(e){if(e.key==='Escape')setModal(null)}window.addEventListener('keydown',esc);return ()=>window.removeEventListener('keydown',esc)},[])
 function choose(k,f='',s=''){seq.current++;setView(k);setFilter(f);setSearch(s);setPage(0)}
 function open(op,o){setModal({op,o,key:crypto.randomUUID()})}
 const m=modal?.o,op=modal?.op
 const active=report&&view===report.view&&report.filter===filter&&report.search===search&&page===report.page
 const flash=notice&&<aside role="status">{notice}</aside>
 if(!signed||!report)return <main className="gate"><canvas className="sky" ref={sky}/><Brand/><form className="gatebox" onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget);e.currentTarget.reset();submit('login',{username:String(form.get('username')).trim(),pin:form.get('pin'),device:String(form.get('device')||'').trim(),trust:form.has('trust')})}}>
 <ShieldCheck size={38}/><h1>Admin girişi</h1>
 <p>Bu alan oyun yöneticisine ayrılmıştır.</p>
 <label>Kullanıcı adı<input required name="username" type="text" placeholder="Kullanıcı adı" autoCapitalize="none" autoComplete="username" spellCheck="false" maxLength="40"/></label>
 <label>Yönetici şifresi<input type="password" inputMode="numeric" autoComplete="current-password" name="pin" placeholder="••••" required maxLength={4} minLength={4}/></label>
 {!paired&&<><label>Cihaz anahtarı<input type="password" required autoComplete="off" name="device" placeholder="Özel anahtarını yapıştır" maxLength={100}/></label><label className="remember"><input type="checkbox" name="trust"/> Bu cihaza 90 gün güven</label></>}
 <button className="cta" disabled={busy||checking}><LockKeyhole size={18}/> {checking?'Kontrol ediliyor…':'Panele gir'}</button>
 <a className="link" href="/">Giriş seçeneklerine dön</a></form>{flash}</main>
 const {players:p,sales:s,shop}=report
 return <div className="console"><div className="shell">
 <div className="row adminhead"><Brand/><span>Yönetim</span><button aria-label="Yenile" onClick={refresh}><RefreshCw size={19}/></button><button onClick={()=>submit('logout')}><LogOut size={19}/> Çıkış</button></div>
 <div className="stats">
 {[[Activity,'Çevrimiçi',p.online,'players','online'],[UsersRound,'Oyuncular',p.total,'players'],[Clock3,'Bekleyen talepler',s.pending,'orders','pending'],[CircleDollarSign,'Onaylanan tutar',price(s.revenue),'sales']].map(([Icon,label,n,k,f])=><button key={label} onClick={()=>choose(k,f)}><span><Icon size={18}/>{label}</span><strong>{n}</strong></button>)}
 </div>
 <div className="rail">{Object.entries(tabs).map(([key,[name,Icon]])=><button className={view===key?'chosen':''} key={key} onClick={()=>choose(key)}><Icon size={18}/>{name}{key==='support'&&s.tickets>0&&<b>{s.tickets}</b>}</button>)}</div>
 <section className="desk">
 <div className="row"><h2>{tabs[view][0]}</h2><small>{fmt(report.now)} · TSİ</small></div>
 <p>{({orders:'Ödemeyi dışarıda doğrula. Onaylanan paketi oyuncu mağazadan etkinleştirir.',sales:s.paid+' onaylı işlem · Tutarlar manuel onay kayıtlarına dayanır.',players:p.registered+' kullanıcı adlı oyuncu · Çevrimiçi durumu son 55 saniyedeki etkinliğe göre hesaplanır.',support:'Oyuncular yanıtlarını profillerindeki Destek alanında görür.',log:'Yönetici işlemleri ve hesaplara yapılan hak değişiklikleri.',settings:'Fiyat değişiklikleri yeni talepler için geçerlidir.'})[view]}</p>
 {view==='settings'?<form className="prices" onSubmit={e=>{e.preventDefault();let f=new FormData(e.currentTarget);submit('settings',{a:+f.get('a'),b:+f.get('b'),c:+f.get('c'),info:f.get('info')})}}>
 <div className="row">{['a','b','c'].map((k,i)=><label key={k}>+{[5,10,25][i]} bölüm (₺)<input required type="number" name={k} defaultValue={shop[k]} min="1" max="99999"/></label>)}</div>
 <label>Ödeme açıklaması<textarea name="info" maxLength="450" defaultValue={shop.info} placeholder="Ödeme ve iletişim bilgilerini buraya yaz."/></label><button className="cta" disabled={busy}>Kaydet</button></form>:<>
 <div className="filters"><label><Search size={18}/><input aria-label="Ara" placeholder="Kullanıcı adı veya kayıt kodu" value={search} onChange={e=>{setSearch(e.target.value);setPage(0)}}/></label>
 {filters[view]&&<select aria-label="Durum" value={filter} onChange={e=>{setFilter(e.target.value);setPage(0)}}><option value="">Tümü</option>{Object.entries(filters[view]).map(([k,name])=><option key={k} value={k}>{name}</option>)}</select>}</div>
 {!active?<p className="empty">Yükleniyor…</p>:report.items.length===0?<div className="empty"><Inbox size={34}/><p>{filter||search?'Bu filtreyle eşleşen kayıt yok.':'Henüz kayıt yok.'}</p></div>:report.items.map(o=>{
 const online=o.seen>=report.now-55000,player=view==='players'
 return <div key={o.id||o.code} className="record">
 <div className="identity"><b style={{background:tint[o.avatar||0]}}>{(o.name||o.handle||'M')[0].toLocaleUpperCase('tr-TR')}</b><div><strong>{account(o)}</strong><small>{o.name&&o.handle?o.name+' · ':''}#{o.code}</small></div></div>
 {player?<><div className="detail"><strong className={online?'mint':''}>{o.frozen?'Kısıtlı · ':''}{online?(o.running&&(!o.sleep||o.sleep>report.now)?'Oyunda':'Çevrimiçi'):'Çevrimdışı'}</strong><small>{o.seen?fmt(o.seen):'Son etkinlik yok'} · {o.track===2?'Düş '+o.dream+' · '+o.visits+' tamamlandı':o.track?'Atlas '+o.night:'Klasik '+o.level}</small><small>{5-(o.day===report.day?o.used:0)} günlük · {o.extra} ek hak · {o.purchases} satın alma</small></div><div className="tools"><button onClick={()=>open('profile',o)}>Yönet</button></div></>:view==='support'?<>
 <div className="detail"><strong>{o.closed?'Kapalı':'Açık'} · #{o.id.slice(0,8)}</strong><small>{fmt(o.created)}</small><p>{o.question}</p>{o.answer&&<small>Yanıtın · {o.answer}</small>}</div><div className="tools"><button onClick={()=>open('reply',o)}>{o.answer?'Düzenle':'Yanıtla'}</button></div></>:view==='log'?<div className="detail"><strong>{o.delta?((o.delta>0?'+':'')+o.delta+' hak · '):''}{o.detail}</strong><small>{fmt(o.at)} · Yönetici #{o.actor}</small></div>:<>
 <div className="detail"><strong>+{o.qty} bölüm · {price(o.price)}</strong><small>#{o.id.slice(0,8).toUpperCase()} · {fmt(o.created)}</small><small className={o.status==='pending'?'gold':o.status==='active'?'mint':''}>{statusText[o.status]}{o.updated!==o.created?' · '+fmt(o.updated):''}</small></div>
 <div className="tools">{o.status==='pending'?<><button onClick={()=>open('approve',o)} className="positive">Onayla</button><button onClick={()=>open('reject',o)}>Reddet</button></>:o.status==='approved'?<button onClick={()=>open('revoke',o)}>Onayı geri al</button>:o.status==='rejected'?<button onClick={()=>open('reopen',o)}>Yeniden aç</button>:null}<button onClick={()=>choose('players','',o.code)}>Oyuncu</button></div></>}
 </div>
 })}
 {active&&<div className="row pager"><button disabled={!page} onClick={()=>setPage(page-1)} aria-label="Önceki"><ChevronLeft/></button><small>{report.total} kayıt · {page+1} / {Math.max(1,Math.ceil(report.total/20))}</small><button disabled={(page+1)*20>=report.total} onClick={()=>setPage(page+1)} aria-label="Sonraki"><ChevronRight/></button></div>}
 </>}
 </section>
 </div>
 {modal&&<div className="back"><article role="dialog" aria-modal="true"><div className="row top"><h2>{op==='profile'?'Oyuncu yönetimi':op==='reply'?'Destek yanıtı':'İşlemi doğrula'}</h2><button aria-label="Kapat" className="close" onClick={()=>setModal(null)}><X/></button></div>
 <strong className="gold">{account(m)} · #{m.code}</strong>
 {m.qty&&<p>#{m.id.slice(0,8)} · +{m.qty} bölüm · {price(m.price)}</p>}
 {op==='profile'?<><p>Klasik {m.level} · Atlas {m.night} · {m.extra} ek hak</p>
 {['credit',m.frozen?'unfreeze':'freeze','resetname'].map(k=><button className="wide alt" key={k} onClick={()=>open(k,m)}>{actions[k]}</button>)}
 {[['orders','Siparişleri'],['support','Destek talepleri'],['log','İşlem geçmişi']].map(([k,l])=><button className="link" key={k} onClick={()=>{setModal(null);choose(k,'',m.code)}}>{l}</button>)}</>:<form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);submit(op,{id:m.id,key:modal.key,code:m.code,delta:+f.get('delta'),reason:f.get('reason'),answer:f.get('answer'),closed:f.has('closed')})}}>
 {op==='credit'&&<><label>Ek hak değişimi · Bakiye {m.extra}<input name="delta" type="number" min={-Math.min(1000,m.extra)} max="1000" required placeholder="Örnek +5 veya -2"/></label><label>Oyuncuya gösterilecek açıklama<input name="reason" maxLength="120" required/></label></>}
 {op==='reply'&&<><p>{m.question}</p><textarea name="answer" required defaultValue={m.answer} maxLength="600" placeholder="Yanıtın"/><label><input type="checkbox" name="closed" defaultChecked/> Talebi kapat</label></>}
 {op==='resetname'&&<p>Görünen ad, oyuncunun giriş adına döner. Giriş adı, ilerleme ve haklar korunur.</p>}
 {op==='freeze'&&<p>Oyuncu yeni bölüm başlatamaz, destek mesajı gönderebilir.</p>}
 {op==='revoke'&&<p>Paket yeniden onay bekleyecek. Etkinleştirilmiş paketler değiştirilemez.</p>}
 <button disabled={busy} className="cta">{actions[op]}</button><button type="button" className="link" onClick={()=>setModal(null)}>Vazgeç</button></form>}
 </article></div>}
 {flash}</div>
}
