import {stage,nextDream} from './levels.js'
import {normalizeHandle,handleError} from './identity.js'
export const hosted="https://luma-gece-asmr.goko01322.chatgpt.site"
const key='luma-device-v3'
const blank=()=>({name:'',handle:'',code:Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase(),avatar:0,main:1,night:1,level:1,track:0,active:false,value:0,sleep:0,running:false,extra:0,orders:[],support:[],updates:[],prices:{},local:true})
export function deviceGame(op,b,now=Date.now()){
 let p
 try{p=JSON.parse(localStorage.getItem(key)||'null')||blank()}catch{throw Error('Bu tarayıcı cihaz kaydına izin vermiyor.')}
 p.dream??=1;p.visits??=0;p.collected??=0
 const day=new Date(now+10800000).toISOString().slice(0,10)
 const yesterday=new Date(now+10800000-86400000).toISOString().slice(0,10)
 if(p.lastPlay!==day&&p.lastPlay!==yesterday)p.streak=0
 if(p.day!==day){p.day=day;p.remaining=5}
 if(p.running&&p.active){
  p.value=Math.min(100000,p.value+100000*Math.max(0,Math.min(p.sleep||now,now)-p.stamp)/stage(p.level).duration)
  if(p.sleep&&p.sleep<=now){p.sleep=0;p.running=false}
 }
 if(op==='availability')return {free:!handleError(b.handle)}
 if(op==='register'){
  let h=normalizeHandle(b.handle),err=handleError(h)
  if(err)throw Error(err)
  Object.assign(p,{name:b.name.trim()||h,avatar:b.avatar,handle:h})
 }else if(op==='track'){
  if(p.active)throw Error('Önce açık bölümü tamamla.')
  if(![0,1,2].includes(b.track))throw Error('Geçersiz seri.')
  if(b.track===2&&b.dream!==undefined){
   if(!Number.isInteger(b.dream)||b.dream<1||b.dream>8)throw Error('Geçersiz sahne.')
   p.dream=b.dream
  }
  p.track=b.track
 }else if(op==='start'&&!p.active){
  if(b.level!==p.level)throw Error('İlerleme değişti. Oyunu yenile.')
  if(p.remaining<=0)throw Error('Bugünkü hakların bitti.')
  p.active=true;p.running=true;p.remaining--;p.sleep=b.sleep||0;p.value=0
 }else if(p.active&&b.level===p.level){
  if(op==='finish'&&b.value===100000){
   if(p.lastPlay!==day){p.streak=(p.streak||0)+1;p.lastPlay=day;p.best=Math.max(p.best||0,p.streak)}
   if(p.track===2){p.visits++;p.collected|=1<<(p.dream-1);p.dream=nextDream(p.dream)}
   else p[p.track?'night':'main']++
   p.active=p.running=false;p.value=0;p.sleep=0
  }else if(['pause','resume','sync'].includes(op)){
   p.value=Math.max(p.value,b.value);p.running=op!=='pause';p.sleep=b.sleep||0
  }
 }
 p.level=p.track===2?2000000+p.dream:p.track?1000000+p.night:p.main;p.stamp=now
 try{localStorage.setItem(key,JSON.stringify(p))}catch{throw Error('İlerleme kaydedilemedi. Tarayıcı depolamasını kontrol et.')}
 return {...p,played:p.lastPlay===day}
}
