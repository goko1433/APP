import {limited,readCookie,makeCookie} from './account'
import {env} from 'cloudflare:workers'
type Query=(sql:string,...args:any[])=>D1PreparedStatement
const respond=(d:unknown,status=200,cookie='')=>Response.json(d,{status,headers:{'Cache-Control':'private, no-store',...(cookie?{'Set-Cookie':cookie}:{})}})
const fail=(error:string,code=400)=>respond({error},code)
const sha=async (s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('')
export async function adminRequest(req:Request,body:any,q:Query,shop:any,balance:string,day:string){
 const {op,id}=body,now=Date.now(),cut=now-55000,uid=shop.owner||'console-owner'
 const batch=(queries:D1PreparedStatement[])=>env.DB!.batch(queries)
 const actor='LUMA'
 const log=(target:string,detail:string)=>q("INSERT INTO changes(id,at,actor,target,detail) VALUES(?,?,?,?,?)",crypto.randomUUID(),now,actor,target,detail)
 const token=req.headers.get('cookie')?.match(/(?:^|;\s*)luma_console=([a-f0-9-]+)/)?.[1]||''
 const cookie=(s:string,age:number)=>'luma_console='+s+'; HttpOnly; SameSite=Strict; Path=/api/game; Max-Age='+age+(process.env.NODE_ENV==='development'?'':'; Secure')
 if(op==='logout'){
  await q("DELETE FROM sessions WHERE uid=? AND token=?",uid,await sha(token+env.LUMA_DEVICE)).run()
  return respond({out:true},200,cookie('',0))
 }
 if(op==='login'||op==='paired'){
  const device=readCookie(req,'luma_device')
  const paired=!!(device&&env.LUMA_DEVICE&&await q("SELECT 1 FROM sessions WHERE token=? AND uid=? AND expires>?",await sha(device+env.LUMA_DEVICE),'device:'+uid,now).first())
  if(op==='paired')return respond({paired})
  if(await limited(req,q,'admin',8))return fail("Çok fazla deneme. 5 dakika sonra tekrar dene.",429)
  if(!env.LUMA_DEVICE||(!paired&&body.device!==env.LUMA_DEVICE)||body.username!=='admin'||!env.LUMA_PIN||env.LUMA_PIN!==body.pin)return fail('Yönetici bilgilerini ve cihaz anahtarını kontrol et.',403)
  const secret=crypto.randomUUID()+crypto.randomUUID(),trust=crypto.randomUUID()+crypto.randomUUID()
  const actions=[q("INSERT OR IGNORE INTO store(id,owner) VALUES(1,?)",uid),q("DELETE FROM sessions WHERE expires<=?",now),q("INSERT INTO sessions VALUES(?,?,?)",await sha(secret+env.LUMA_DEVICE),uid,now+1800000),log(actor,"Yönetici girişi")]
  if(!paired&&body.trust)actions.push(q('INSERT INTO sessions VALUES(?,?,?)',await sha(trust+env.LUMA_DEVICE),'device:'+uid,now+7776000000))
  await batch(actions)
  const res=respond({ok:true},200,cookie(secret,1800))
  if(!paired&&body.trust)res.headers.append('Set-Cookie',makeCookie('luma_device',trust,7776000))
  return res
 }
 if(!env.LUMA_DEVICE||!token||shop.owner!==uid||!await q("SELECT 1 FROM sessions WHERE token=? AND uid=? AND expires>?",await sha(token+env.LUMA_DEVICE),uid,now).first())return fail('Yönetici girişi gerekli.',401)
 if(op==='settings'){
   const {a,b,c,info}=body
   if(![a,b,c].every(x=>Number.isInteger(x)&&x>0&&x<=99999)||typeof info!=='string'||info.length>450)return fail("Fiyatları ve açıklamayı kontrol et.")
   await batch([q('UPDATE store SET a=?,b=?,c=?,info=? WHERE id=1',a,b,c,info.trim()),log(actor,'Mağaza güncellendi · '+[a,b,c].join(' / ')+' ₺')])
 }else if(['approve','reject','revoke','reopen'].includes(op)){
   const [from,to,label]=({approve:['pending','approved','Onaylandı'],reject:['pending','rejected','Reddedildi'],revoke:['approved','pending','Onay geri alındı'],reopen:['rejected','pending','Yeniden açıldı']} as Record<string,string[]>)[op]
   const r=await batch([q('UPDATE orders SET status=?,updated=? WHERE id=? AND status=?',to,now,id,from),
   q("INSERT INTO changes(id,at,actor,target,detail) SELECT ?,?,?,players.code,? FROM orders JOIN players ON players.uid=orders.uid WHERE orders.id=? AND changes()=1",crypto.randomUUID(),now,actor,label+' · #'+String(id).slice(0,8),id)])
   if(!r[0].meta.changes)return fail('Talep başka bir işlemle güncellendi. Listeyi yenile.',409)
 }else if(op==='reply'){
   const answer=String(body.answer||'').trim()
   if(!answer||answer.length>600)return fail('1–600 karakterlik yanıt gir.')
   const ticket=await q('SELECT code FROM support JOIN players ON players.uid=support.uid WHERE id=?',id).first<any>()
   if(!ticket)return fail('Talep bulunamadı.')
   await batch([q('UPDATE support SET answer=?,closed=?,updated=? WHERE id=?',answer,body.closed?1:0,now,id),log(ticket.code,'Destek yanıtı · #'+id.slice(0,8))])
 }else if(['credit','freeze','unfreeze','resetname'].includes(op)){
   const target=await q('SELECT uid,code FROM players WHERE code=?',body.code).first<any>()
   if(!target)return fail('Oyuncu bulunamadı.')
   if(op==='credit'){
    const delta=body.delta,reason=String(body.reason||'').trim()
    if(!Number.isInteger(delta)||!delta||Math.abs(delta)>1000||!reason||reason.length>120||typeof body.key!=='string'||body.key.length!==36)return fail('Miktarı ve açıklamayı kontrol et.')
    const r=await q('INSERT OR IGNORE INTO changes(id,at,actor,target,delta,detail) SELECT ?,?,?,?,?,? FROM players WHERE uid=? AND '+balance+'+?>=0',body.key,now,actor,target.code,delta,reason,target.uid,delta).run()
    if(!r.meta.changes)return fail('Yetersiz bakiye veya yinelenen işlem.')
   }else{
    if(uid===target.uid&&op==='freeze')return fail('Kendi hesabını kısıtlayamazsın.')
    const [set,label]=op==='freeze'?['frozen=1,running=0','Oyun erişimi durduruldu']:op==='unfreeze'?['frozen=0','Erişim açıldı']:["name=coalesce(handle,'')","Görünen ad sıfırlandı"]
    await batch([q('UPDATE players SET '+set+' WHERE uid=?',target.uid),log(target.code,label)])
   }
 }else if(op==='admin'){
   const {view='orders',filter='',search=''}=body
   const start=Math.max(0,Math.trunc(+body.page||0))*20
   const part=String(search).trim().slice(0,50).replace(/^[@#]/,'').toLocaleLowerCase('tr-TR')
   const conditions:string[]=[],args:any[]=[]
   let fields="p.code,p.handle,p.name,p.avatar",from="players p",sort='p.seen DESC,p.code'
   if(view==='players'){
    fields+=",p.active,p.running,p.sleep,p.seen,p.joined,p.frozen,p.level,p.track,p.night,p.dream,p.visits,p.spent,p.day,p.used,"+balance.replaceAll('players.','p.')+" AS extra,(SELECT count(*) FROM orders WHERE uid=p.uid AND status IN ('active','approved')) AS purchases"
    if(filter==='online'){conditions.push('p.seen>=?');args.push(cut)}
    if(filter==='frozen')conditions.push('p.frozen=1')
    if(filter==='registered')conditions.push('p.handle IS NOT NULL')
   }else if(view==='support'){
    fields+=',o.id,o.created,o.updated,o.question,o.answer,o.closed';from="support o JOIN players p ON o.uid=p.uid";sort="o.closed,o.updated DESC"
    if(filter==='open'||filter==='closed')conditions.push(filter==='open'?'o.closed=0':'o.closed=1')
   }else if(view==='log'){
    fields="coalesce(p.code,'LUMA') AS code,coalesce(p.handle,'admin') AS handle,p.name,p.avatar";from='changes o LEFT JOIN players p ON o.target=p.code';fields+=',o.id,o.at,o.delta,o.detail,o.actor';sort='o.at DESC'
   }else{
    fields+=',o.id,o.created,o.updated,o.status,o.qty,o.price';from='orders o JOIN players p ON p.uid=o.uid';sort="(o.status='pending') DESC,o.created DESC"
    if(view==='sales')conditions.push("o.status IN ('active','approved')")
    if(filter){conditions.push("o.status=?");args.push(filter)}
   }
   if(part){
    conditions.push("instr(lower(p.code||' '||coalesce(p.handle,'')||' '||p.name"+(view==='players'?'':"||' '||o.id")+"),?)>0");args.push(part)
   }
   const where=conditions.length?' WHERE '+conditions.join(' AND '):''
   const reports=await batch([
    q("SELECT count(*) AS total,coalesce(sum(seen>=?),0) AS online,count(handle) AS registered,coalesce(sum(CASE WHEN day=? THEN used ELSE 0 END),0) AS free FROM players",cut,day),
    q("SELECT count(*) AS total, coalesce(sum(status='pending'),0) AS pending,coalesce(sum(status IN ('active','approved')),0) AS paid,coalesce(sum(CASE WHEN status IN ('active','approved') THEN price ELSE 0 END),0) AS revenue,(SELECT COUNT(*) FROM support WHERE closed=0) AS tickets FROM orders"),
    q('SELECT '+fields+' FROM '+from+where+' ORDER BY '+sort+' LIMIT 20 OFFSET ?',...args,start),
    q('SELECT count(*) AS total FROM '+from+where,...args)])
   return respond({now,day,players:reports[0].results[0],sales:reports[1].results[0],items:reports[2].results,total:(reports[3].results[0] as any).total,shop:{a:shop.a,b:shop.b,c:shop.c,info:shop.info}})
 }else return fail('Geçersiz işlem.')
 return respond({ok:true})
}
