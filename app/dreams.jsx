"use client"
import {useEffect,useRef} from 'react'
import {Check,Heart,Shuffle} from 'lucide-react'
import {renderer} from '../lib/art'
import {dreams,stage} from '../lib/levels'
function Mini({num}){
 const canvas=useRef()
 useEffect(()=>{const draw=renderer(canvas.current,()=>{});draw(stage(2000000+num),.56,2,0,[],{pulse:.45})},[num])
 return <canvas aria-hidden="true" ref={canvas}/>
}
export function Gallery({data,choose,busy,likes,like}){
 const list=dreams.map((s,i)=>i+1).sort((a,b)=>Number(likes.includes(b))-Number(likes.includes(a)))
 const left=list.filter(n=>!(data.collected&(1<<(n-1))))
 const another=list.filter(n=>n!==data.dream),pool=left.length?left:another
 return <><div className="albumHead"><div><b>{8-left.length} / 8 düş</b><small>{data.visits||0} kez tamamlandı</small></div><button disabled={busy||data.active} onClick={()=>choose(pool[Math.floor(Math.random()*pool.length)])}><Shuffle size={16}/> Bana seç</button></div>
 <small>{data.active?'Açık bölümü bitirince yeni bir düş seçebilirsin.':'Bir düş seç. Bölüm hakkını yalnızca oynatınca kullanırsın.'}</small>
 <div className="album">{list.map(n=>{
  const s=dreams[n-1],marked=!!(data.collected&(1<<(n-1))),fav=likes.includes(n)
  return <section key={n} style={{'--tone':s[3]}} className={data.track===2&&data.dream===n?'selected':''}>
   <button className="mini" disabled={busy||!!data.active} onClick={()=>choose(n)}><Mini num={n}/><b>{s[0]}</b><small>{s[4]} sn</small></button>
   {marked&&<span aria-label="Tamamlandı"><Check size={15}/></span>}
   <button className="heart" aria-label={s[0]+' favori'} aria-pressed={fav} onClick={()=>like(n)}><Heart size={17} fill={fav?'currentColor':'none'}/></button>
  </section>
 })}</div></>
}
