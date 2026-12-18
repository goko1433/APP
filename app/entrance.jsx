"use client"
import {useRef,useEffect,useState} from 'react'
import {UserRound,ShieldCheck,MoonStar,ChevronLeft,ChevronRight} from 'lucide-react'
import {landscape,renderer} from '../lib/art'
import {stage} from '../lib/levels'
import {hosted} from '../lib/device'
export function Entrance({enter,guest,local,night,setNight}){
 const sky=useRef(null),art=useRef(null),[choice,pick]=useState(1)
 const touched=useRef(false)
 const scene=stage(2000000+choice)
 useEffect(()=>{
  const resize=()=>landscape(sky.current)
  resize();window.addEventListener('resize',resize)
  return ()=>window.removeEventListener('resize',resize)
 },[])
 useEffect(()=>{
  const draw=renderer(art.current,()=>{}),start=performance.now()
  let id,last=-100
  const quiet=window.matchMedia('(prefers-reduced-motion: reduce)').matches
  function tick(now){if(now-last>=(quiet?100:40)){last=now;draw(scene,.54,(now-start)/(quiet?4900:1300),0,[],{pulse:(1+Math.sin(now*.002))*.36})}id=requestAnimationFrame(tick)}
  tick(start);return ()=>cancelAnimationFrame(id)
 },[choice])
 return <main className="entrance">
 <canvas className="sky" ref={sky} style={{filter:'hue-rotate('+[0,-53,28,-14,52,-28,69,35,76][choice]+'deg)'}}/>
 <div className="welcome"><h1>Luma</h1><div className="eyebrow"><i/>GECE ASMR<i/></div></div>
 <div className="scene"><canvas key={choice} aria-hidden="true" ref={art}/></div>
 <section className="paths">
 <div className="previewPick"><button aria-label="Önceki düş" onClick={()=>{touched.current=true;pick(choice===1?8:choice-1)}}><ChevronLeft size={18}/></button><div aria-live="polite"><span>{scene.name}</span><small>{Array.from({length:8},(_,i)=><i key={i} className={i+1===choice?'on':''}/>)}</small></div><button aria-label="Sonraki düş" onClick={()=>{touched.current=true;pick(choice%8+1)}}><ChevronRight size={18}/></button></div>
 <button className="enter" onClick={()=>enter('login')}><UserRound size={21}/>Oyuncu girişi</button>
 <a className="manager" href={local?hosted+'/admin':'/admin'}><ShieldCheck size={21}/>Admin girişi</a>
 <div className="entryOptions"><button className="gold" onClick={()=>enter('signup')}>Kayıt ol</button><i/><button onClick={()=>guest(touched.current?choice:9)}>Misafir oyna</button></div>
 <button className="nightSwitch" aria-pressed={night} onClick={()=>setNight(!night)}><MoonStar size={18}/>Gece modu <span/></button>
 </section>
 <div className="shade" style={{opacity:night?.34:0}}/>
 </main>
}
