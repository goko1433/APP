import {env} from 'cloudflare:workers'
import {account} from './account'
import {adminRequest} from './console'
import {normalizeHandle,handleError} from '../../../lib/identity'
import {stage,levelKey,nextDream} from '../../../lib/levels'
export const dynamic='force-dynamic'
const reply=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'private,no-store'}})
const fail=(error:string,status=400)=>reply({error},status)
const balance="(SELECT coalesce(sum(qty),0) FROM orders WHERE orders.uid=players.uid AND status='active')+(SELECT coalesce(sum(delta),0) FROM changes WHERE changes.target=players.code)-spent"
export async function POST(req:Request){
 if(req.headers.get("x-luma")!=="1"||!req.headers.get("content-type")?.startsWith("application/json"))return fail("Geçersiz istek",403)
 if(Number(req.headers.get("content-length"))>8192)return fail('İstek çok uzun.',413)
 if(req.headers.get('sec-fetch-site')==='cross-site')return fail('İzin yok.',403)
 const db=env.DB!
 const q=(s:string,...args:any[])=>db.prepare(s).bind(...args)
 const body=await req.json().catch(()=>null) as any
 if(!body||typeof body.op!=='string'||JSON.stringify(body).length>8192)return fail('İşlem eksik.')
 const {op,id,level}=body
 const now=Date.now(),day=new Date(now+10800000).toISOString().slice(0,10)
 const shop=await q('SELECT * FROM store WHERE id=1').first<any>()||{owner:'',a:15,b:25,c:50,info:''}
 if(['activate','cancel','approve','reject','reopen','revoke','reply'].includes(op)&&!id)return fail('İşlem numarası gerekli.')
 if(id!==undefined&&(typeof id!=='string'||id.length!==36))return fail('Geçersiz işlem numarası.')
 if(body.console===true)return adminRequest(req,body,q,shop,balance,day)
 const uid=await account(req,body,q,day)
 if(typeof uid!=='string')return uid
 const get=()=>q("SELECT *, "+balance+" AS extra FROM players WHERE uid=?",uid).first<any>()
 let p=await get()
 if(!p)return reply({signin:true},401)
 if(p.day!==day){await q("UPDATE players SET used=0,day=? WHERE day<? AND uid=?",day,day,uid).run();p=await get()}
 if(!['state','availability','register','support','buy','activate','cancel','start','track','sync','pause','resume','finish'].includes(op))return fail('Geçersiz işlem.',403)
 const admin=false
 const prices:any={5:shop.a,10:shop.b,25:shop.c}
 if(now-p.seen>=12000)await q('UPDATE players SET seen=? WHERE uid=?',now,uid).run()
 const current=levelKey(p)
 const field=p.track===2?'dream':p.track?'night':'level',expected=p[field]
 if(p.frozen&&!['state','support','cancel','register'].includes(op))return fail('Oyun erişimi durduruldu. Profilinden destek isteyebilirsin.',403)
 if(op==='register'||op==='availability'){
  const h=normalizeHandle(body.handle),error=handleError(h)
  if(error)return fail(error)
  const other=await q('SELECT 1 FROM players WHERE handle=? AND uid<>?',h,uid).first()
  if(op==='availability')return reply({free:!other})
  if(h!==p.handle)return fail('Giriş adını değiştiremezsin. Görünen adını düzenleyebilirsin.',409)
  if(other)return fail('Bu kullanıcı adı alınmış.',409)
  const name=String(body.name||'').normalize('NFC').trim().replace(/ +/g,' ')||h
  if(!/^[\p{L}\p{N} _.-]{2,22}$/u.test(name))return fail('Görünen ad 2–22 karakter olmalı.')
  const avatar=Number.isInteger(body.avatar)&&body.avatar>=0&&body.avatar<8?body.avatar:0
  const r=await q('UPDATE OR IGNORE players SET name=?,handle=?,avatar=? WHERE uid=?',name,h,avatar,uid).run()
  if(!r.meta.changes)return fail('Bu kullanıcı adı alınmış.',409)
 }else if(op==='support'){
  const question=String(body.question||'').trim()
  if(question.length<5||question.length>500)return fail('5–500 karakterlik bir mesaj yaz.')
  const r=await q('INSERT INTO support(id,uid,question,created,updated) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM support WHERE uid=? AND closed=0)<5 AND NOT EXISTS (SELECT 1 FROM support WHERE uid=? AND created>?)',crypto.randomUUID(),uid,question,now,now,uid,uid,now-15000).run()
  if(!r.meta.changes)return fail('En fazla 5 açık talep olabilir. İki talep arasında 15 saniye bekle.')
 }else if(op==='track'){
  if(p.active)return fail('Seri değiştirmek için mevcut bölümü tamamla.')
  if(![0,1,2].includes(body.track))return fail('Seri seç.')
  const choice=body.dream??p.dream
  if(!Number.isInteger(choice)||choice<1||choice>8)return fail('Geçersiz sahne.')
  const selected=await q('UPDATE players SET track=?,dream=? WHERE uid=? AND active=0',body.track,body.track===2?choice:p.dream,uid).run()
  if(!selected.meta.changes)return fail('Bölüm zaten başladı.',409)
 }else if(op==='buy'){
  const {qty}=body
  if(!p.handle||![5,10,25].includes(qty)||prices[qty]!==body.price)return fail('Profilini veya paket fiyatını yenile.')
  const r=await q("INSERT INTO orders(id,uid,qty,price,created,updated) SELECT ?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM orders WHERE uid=? AND status='pending' AND qty=?)",crypto.randomUUID(),uid,qty,prices[qty],now,now,uid,qty).run()
  if(!r.meta.changes)return fail("Bu paket zaten onay bekliyor.")
 }else if(op==='activate'||op==='cancel'){
  const r=await q('UPDATE orders SET status=?,updated=? WHERE id=? AND uid=? AND status=?',op==='activate'?'active':'cancelled',now,id,uid,op==='activate'?'approved':'pending').run()
  if(!r.meta.changes)return fail("Talep zaten işlenmiş.")
 }else if(op!=='state'&&level!==current){return fail('İlerleme değişti. Oyunu yenile.',409)
 }else if(op==='start'){
  const r=await q("UPDATE players SET active=1,stamp=?,running=1,sleep=?,used=used+(used<5),spent=spent+(used>=5) WHERE uid=? AND active=0 AND track=? AND "+field+"=? AND (used<5 OR "+balance+">0)",now,validSleep(body.sleep,now),uid,p.track,expected).run()
  if(!r.meta.changes&&!p.active)return fail('Bölüm hakkını veya ilerlemeni yenile.')
 }else if(['sync','pause','resume','finish'].includes(op)&&p.active&&current===level){
  const value=Math.min(100000,Math.max(0,Math.floor(Number(body.value)||0)))
  if(op==='finish'&&value===100000){
   const streak=p.lastPlay===day?p.streak:p.lastPlay===new Date(now+10800000-86400000).toISOString().slice(0,10)?p.streak+1:1
   const step=p.track===2?'dream='+nextDream(p.dream)+',visits=visits+1,collected=collected | '+(1<<(p.dream-1)):field+'='+field+'+1'
   await q("UPDATE players SET active=0,running=0,progress=0,"+step+",stamp=?,sleep=0,lastPlay=?,streak=?,best=max(best,?) WHERE uid=? AND active=1 AND track=? AND "+field+"=?",now,day,streak,streak,uid,p.track,expected).run()
  }else{
   if(op==='sync'&&!p.running)return fail("Oyun duraklatıldı.")
   await q("UPDATE players SET progress=max(progress,?),stamp=?,running=?,sleep=? WHERE uid=? AND active=1 AND track=? AND "+field+"=? AND stamp=?",
    value,now,op==='pause'?0:1,validSleep(body.sleep,now),uid,p.track,expected,p.stamp).run()
  }
 }
 p=await get()
 const orders=(await q("SELECT id,status,qty,price,created,updated FROM orders WHERE uid=? ORDER BY (status='approved') DESC, (status='pending') DESC,created DESC LIMIT 60",uid).all()).results
 const support=(await q('SELECT id,question,answer,closed,created,updated FROM support WHERE uid=? ORDER BY closed,updated DESC LIMIT 40',uid).all()).results
 const updates=(await q('SELECT at,delta,detail FROM changes WHERE target=? AND delta<>0 ORDER BY at DESC LIMIT 8',p.code).all()).results
 const key=levelKey(p)
 const until=p.sleep?Math.min(p.sleep,now):now
 const value=Math.min(100000,p.progress+(p.running?Math.max(0,until-p.stamp)*100000/stage(key).duration:0))
 return reply({played:p.lastPlay===day,streak:p.lastPlay&&p.lastPlay>=new Date(now+10800000-86400000).toISOString().slice(0,10)?p.streak:0,best:p.best,level:key,dream:p.dream,visits:p.visits,collected:p.collected,main:p.level,night:p.night,track:p.track,avatar:p.avatar,handle:p.handle,frozen:!!p.frozen,support,updates,active:!!p.active,running:!!p.running&&(!p.sleep||p.sleep>now),sleep:p.sleep>now?p.sleep:0,value,remaining:5-p.used,extra:p.extra,code:p.code,name:p.name,orders,admin,prices,info:shop.info})
}
function validSleep(x:number,n:number){return Number.isSafeInteger(x)&&x>n&&x<=n+7200000?x:0}
