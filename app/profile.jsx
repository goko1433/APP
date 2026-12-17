"use client"
import {useState,useEffect} from 'react'
import {Moon,Star,Flower2,Orbit,Cloud,Flame,Diamond,Bird,Check,Headphones,Copy,AtSign} from 'lucide-react'
import {normalizeHandle,handleError,masks,tint} from '../lib/identity'
import {hosted} from '../lib/device'
const icons=[Moon,Star,Flower2,Orbit,Cloud,Flame,Diamond,Bird]
export function Face({index=0,size=22}){const Icon=icons[index]||Moon;return <Icon size={size} color={tint[index]} fill={tint[index]+'32'}/>}
export function Profile({local,leave,hasReply,data,request,save,show,wait,message}){
 const [handle,setHandle]=useState(data.handle||''),[name,setName]=useState(data.name||''),[avatar,setAvatar]=useState(data.avatar||0),[result,setResult]=useState(null)
 const h=normalizeHandle(handle),error=handleError(h),same=h===data.handle,free=same||result?.h===h&&result.free
 useEffect(()=>{
  if(error||same)return
  let active=true
  let id=setTimeout(async()=>{const r=await request('availability',{handle:h},true);if(active)setResult({h,free:r?.free})},360)
  return ()=>{active=false;clearTimeout(id)}
 },[h,error,same])
 const suggest=(normalizeHandle(name).replace(/[^a-zçğıöşü]/g,'').slice(0,12)||'luma')+'_'+(data.code||'').slice(-4).toLowerCase()
 return <>
 <div className="passport"><div className="portrait"><Face index={avatar} size={35}/></div><div><strong>{name||h||'Yeni oyuncu'}</strong><small>{h?'@'+h:(local?'Bu cihazda kayıtlı':'ChatGPT hesabına bağlı')}</small></div>
 <button aria-label="Oyuncu kodunu kopyala" onClick={async()=>{try{await navigator.clipboard.writeText(data.code);message('Kod kopyalandı.')}catch{message('#'+data.code)}}}>#{data.code} <Copy size={14}/></button></div>
 <form onSubmit={e=>{e.preventDefault();if(!error&&free)save({name,handle:h,avatar})}}>
 <div className="faces">{masks.map((l,i)=><button type="button" aria-label={l} key={l} aria-pressed={avatar===i} onClick={()=>setAvatar(i)}><Face index={i}/></button>)}</div>
 <label>Görünen ad<input value={name} onChange={e=>setName(e.target.value)} maxLength={22} minLength={2} autoComplete="nickname" placeholder="Oyundaki adın"/></label>
 <label>Kullanıcı adı<span className="handle"><AtSign size={18}/><input autoCorrect="off" autoCapitalize="none" spellCheck="false" required maxLength={20} value={handle} onChange={e=>setHandle(e.target.value)} placeholder="kullanici_adi"/></span></label>
 <small className={free?'free':''} aria-live="polite">{!h?'3–20 karakter. Türkçe harf, rakam ve alt çizgi kullan.':error||(same?'Kayıtlı kullanıcı adın':result?.h!==h?'Kontrol ediliyor…':free?(local?'Bu cihazda kullanılabilir.':'Bu kullanıcı adı uygun.'):result?.free===false?'Bu kullanıcı adı alınmış.':'Bağlantını kontrol et.')}</small>
 {!free&&<button type="button" className="link" onClick={()=>setHandle(suggest)}>@{suggest} adını dene</button>}
 <button className="cta" disabled={!free||wait||!!error}>{data.handle?'Değişiklikleri kaydet':'Kayıt ol'}</button>
 </form>
 <p>{data.main-1} klasik · {data.night-1} atlas bölümü tamamlandı</p>
 <small>Her seride tamamladığın 5 bölüm, o serinin hızını %3 artırır. Üst sınır %45.</small>
 {local?<><p>Bu profil yalnızca bu tarayıcıda saklanır. Çevrimiçi hesapların ilerlemesi ayrıdır.</p><a href={hosted+'/?player=1'} className="wide alt">Çevrimiçi oyunu aç</a></>:<button className="wide alt" onClick={()=>show('support')}><Headphones size={20}/> {hasReply?'Yeni destek yanıtı':'Destek ve mesajlar'}</button>}
 {data.updates?.map((o,i)=><p key={i}>{o.delta>0?'+':''}{o.delta} hak · {o.detail}</p>)}
 <button className="link" onClick={leave}>Giriş seçeneklerine dön</button>
 {!local&&<a className="link" href="/signout-with-chatgpt?return_to=%2F" target="_top">Oturumu kapat</a>}
 </>
}
export function Help({data,send,wait}){
 return <><form onSubmit={e=>{e.preventDefault();send(new FormData(e.currentTarget).get('question'),e.currentTarget)}}><label>Yöneticiye mesaj<textarea name="question" minLength={5} maxLength={500} required placeholder="Sorununu veya talebini yaz. Şifre ve kart bilgisi paylaşma."/></label><button className="cta" disabled={wait}>Talep gönder</button></form>
 {data.support.map(o=><section className="order" key={o.id}><small>#{o.id.slice(0,8)} · {o.closed?'Kapalı':'Açık'} · {new Date(o.created).toLocaleDateString('tr-TR')}</small><p>{o.question}</p>{o.answer?<><strong>Yönetici</strong><p>{o.answer}</p></>:<small>Yanıt bekleniyor.</small>}</section>)}</>
}
