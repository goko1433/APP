import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '../../chatgpt-auth'
import {normalizeHandle,handleError} from '../../../lib/identity'
type Query=(sql:string,...args:any[])=>D1PreparedStatement
const bytes=(s:string)=>new TextEncoder().encode(s)
const hex=(v:ArrayBuffer)=>Array.from(new Uint8Array(v),x=>x.toString(16).padStart(2,'0')).join('')
export const hash=async(s:string)=>hex(await crypto.subtle.digest('SHA-256',bytes(s)))
const random=()=>crypto.randomUUID().replaceAll('-','')
export const makeCookie=(name:string,value:string,age:number)=>name+'='+value+'; Path=/api/game; Max-Age='+age+'; HttpOnly; SameSite=Lax'+(process.env.NODE_ENV==='development'?'':'; Secure')
export const readCookie=(req:Request,name:string)=>req.headers.get('cookie')?.split(/;\s*/).find(x=>x.startsWith(name+'='))?.slice(name.length+1)||''
function reply(data:any,status=200,cookie?:string){
 return Response.json(data,{status,headers:{'Cache-Control':'private,no-store',...(cookie?{'Set-Cookie':cookie}:{})}})
}
const fail=(error:string,status=400)=>reply({error},status)
const unauthorized=()=>reply({signin:true,error:'Oturumun sona erdi. Yeniden giriş yap.'},401)
async function derive(password:string,salt:string){
 const pepper=env.LUMA_PEPPER||(process.env.NODE_ENV==='development'?'dev':'')
 if(!pepper)throw Error('Missing game configuration')
 const key=await crypto.subtle.importKey('raw',bytes(pepper),{name:'HMAC',hash:'SHA-256'},false,['sign'])
 const signed=await crypto.subtle.sign('HMAC',key!,bytes(password))
 const material=await crypto.subtle.importKey('raw',signed,'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:100000,salt:bytes(salt)},material,256))
}
export async function limited(req:Request,q:Query,group:string,limit:number,handle=''){
 const now=Date.now()
 const ip=req.headers.get('cf-connecting-ip')||'anonymous'
 const key=await hash(group+'|'+(handle||ip))
 const r=await q('INSERT INTO throttle(key,until,hits) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN until<=? THEN 1 ELSE hits+1 END,until=CASE WHEN until<=? THEN excluded.until ELSE until END RETURNING hits',key,now+300000,now,now).first<any>()
 if(Math.random()<.04)await q('DELETE FROM throttle WHERE until<=?',now).run()
 return !r||r.hits>limit
}
export async function account(req:Request,b:any,q:Query,day:string):Promise<Response|string>{
 const {op,password}=b,now=Date.now(),token=readCookie(req,'luma_play')
 const fingerprint=await hash(token)
 const existing=token?await q('SELECT p.uid,p.revision,p.handle,p.salt,p.digest FROM logins l JOIN players p ON p.uid=l.uid AND p.revision=l.revision WHERE l.token=? AND l.expires>?',fingerprint,now).first<any>():null
 if(op==='logout'){
  await q('DELETE FROM logins WHERE token=?',fingerprint).run()
  if(existing)await q('UPDATE players SET seen=0 WHERE uid=? AND NOT EXISTS (SELECT 1 FROM logins WHERE uid=? AND expires>?)',existing.uid,existing.uid,now).run()
  return reply({ok:true},200,makeCookie('luma_play','',0))
 }
 if(op==='session'){
  if(existing)return reply({signed:true,handle:existing.handle})
  const who=await getChatGPTUser()
  const prior=who&&await q('SELECT handle FROM players WHERE uid=? AND digest IS NULL',who.userId).first<any>()
  return reply({signed:false,legacy:!!prior,handle:prior?.handle||''})
 }
 if(!['signup','login','recover','change','migrate','checkName'].includes(op))return existing?.uid||unauthorized()
 if(op==='change'&&!existing)return unauthorized()
 if(existing&&op!=='change')return fail('Önce mevcut oturumunu kapat.',409)
 if(op!=='change'&&typeof b.handle!=='string')return fail('Kullanıcı adı gerekli.')
 const h=op==='change'?existing.handle:normalizeHandle(b.handle)
 const warning=h.startsWith('@')?'Kullanıcı adını kontrol et.':handleError(h)
 if(warning)return fail(warning)
 const tooMany=()=>fail('Çok fazla deneme yapıldı. 5 dakika sonra yeniden dene.',429)
 if(op==='checkName'){
  if(await limited(req,q,'check',150))return tooMany()
  return reply({free:!await q('SELECT 1 FROM players WHERE handle=?',h).first()})
 }
 if(await limited(req,q,'access',ipLimit(req))||await limited(req,q,'handle',12,h))return tooMany()
 if(typeof password!=='string'||password.length<8||password.length>128||!password.trim())return fail('Şifre 8–128 karakter olmalı.')
 const denied=()=>fail('Kullanıcı adı veya doğrulama bilgisi hatalı.',403)
 let uid='',revision=0,code=''
 if(op==='login'){
  const p=await q('SELECT uid,revision,salt,digest FROM players WHERE handle=?',h).first<any>()
  const digest=await derive(password,p?.salt||random())
  if(!p||p.digest!==digest)return denied()
  uid=p.uid;revision=p.revision
 }else{
  const salt=random()
  code=hex(crypto.getRandomValues(new Uint8Array(12)).buffer).toUpperCase().match(/.{4}/g)!.join('-')
  const rescue=await hash(code.replaceAll('-',''))
  if(op==='signup'||op==='migrate'){
   if(await limited(req,q,'create',req.headers.has('cf-connecting-ip')?12:180))return tooMany()
   const occupied=()=>fail('Kullanıcı adı alınmış. Başka bir ad seç.',409)
   if(op==='migrate'){
    const who=await getChatGPTUser()
    if(!who)return denied()
    uid=who.userId
    const r=await q("UPDATE OR IGNORE players SET handle=?,name=CASE WHEN name='' THEN ? ELSE name END,salt=?,digest=?,rescue=? WHERE uid=? AND digest IS NULL",h,h,salt,await derive(password,salt),rescue,uid).run()
    if(!r.meta.changes)return fail('Bu profil aktarılamadı veya kullanıcı adı alınmış.',409)
   }else{
    uid='player-'+random()
    const r=await q('INSERT OR IGNORE INTO players(uid,handle,name,day,code,joined,salt,digest,rescue) VALUES(?,?,?,?,?,?,?,?,?)',uid,h,h,day,random().slice(0,12).toUpperCase(),now,salt,await derive(password,salt),rescue).run()
    if(!r.meta.changes)return occupied()
   }
  }else{
   const p=op==='change'?existing:await q('SELECT uid,revision,rescue FROM players WHERE handle=?',h).first<any>()
   if(op==='recover'){
    if(!p?.rescue||await hash(String(b.code||'').toUpperCase().replace(/[-\s]/g,''))!==p.rescue)return denied()
   }else if(typeof b.current!=='string'||b.current.length>128||await derive(b.current,p.salt)!==p.digest)return fail('Mevcut şifre hatalı.',403)
   uid=p.uid;revision=p.revision+1
   const r=await q('UPDATE players SET salt=?,digest=?,rescue=?,revision=revision+1 WHERE uid=? AND revision=? AND handle=?',salt,await derive(password,salt),rescue,uid,p.revision,h).run()
   if(!r.meta.changes)return denied()
  }
 }
 const session=random()+random(),life=b.remember===false?43200:2592000
 const changes=await env.DB!.batch([
  q('DELETE FROM logins WHERE expires<=? OR (uid=? AND revision<?) OR token=?',now,uid,revision,fingerprint),
  q('INSERT INTO logins(token,uid,expires,revision) SELECT ?,uid,?,revision FROM players WHERE uid=? AND revision=?',await hash(session),now+life*1000,uid,revision)
 ])
 if(!changes[1].meta.changes)return denied()
 return reply({ok:true,handle:h,code},200,makeCookie('luma_play',session,life))
}
function ipLimit(req:Request){return req.headers.has('cf-connecting-ip')?45:500}
