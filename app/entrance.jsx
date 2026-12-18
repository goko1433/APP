"use client"
import {useRef,useEffect} from 'react'
import {UserRound,ShieldCheck,MoonStar,Headphones} from 'lucide-react'
import {landscape,renderer} from '../lib/art'
import {stage} from '../lib/levels'
import {hosted} from '../lib/device'
export function Entrance({enter,guest,local,night,setNight}){
 const sky=useRef(null),art=useRef(null)
 useEffect(()=>{
  const draw=renderer(art.current,()=>{}),st=stage(1)
  const resize=()=>landscape(sky.current)
  resize();window.addEventListener('resize',resize)
  let id,last=-100
  function tick(now){if(now-last>=42){last=now;draw(st,.32,now/1500,0,[])}id=requestAnimationFrame(tick)}
  tick(0);return ()=>{cancelAnimationFrame(id);window.removeEventListener('resize',resize)}
 },[])
 return <main className="entrance">
 <canvas className="sky" ref={sky}/>
 <div className="welcome"><h1>Luma</h1><div className="eyebrow"><i/>GECE ASMR<i/></div></div>
 <div className="scene"><canvas aria-hidden="true" ref={art}/></div>
 <section className="paths">
 <button className="enter" onClick={()=>enter('login')}><UserRound size={21}/>Oyuncu girişi</button>
 <a className="manager" href={local?hosted+'/admin':'/admin'}><ShieldCheck size={21}/>Admin girişi</a>
 <div className="entryOptions"><button className="gold" onClick={()=>enter('signup')}>Kayıt ol</button><i/><button onClick={guest}>Misafir oyna</button></div>
 <button className="nightSwitch"  aria-pressed={night} onClick={()=>setNight(!night)}><MoonStar size={18}/>Gece modu <span/></button>
 </section>
 <div className="shade" style={{opacity:night?.34:0}}/>
 </main>
}
