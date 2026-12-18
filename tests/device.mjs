import assert from "node:assert/strict"
import {deviceGame} from "../lib/device.js"
import {stage} from "../lib/levels.js"
let db=new Map()
global.localStorage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
let now=Date.UTC(2026,6,1,20,50)
const run=(op,fields={})=>deviceGame(op,fields,now)
assert.equal(run('state').remaining,5)
assert.equal(run('availability',{handle:'admin'}).free,false)
assert.equal(run('register',{name:'Örnek',handle:'örnek_01',avatar:3}).avatar,3)
for(let i=0;i<5;i++){
 const level=run('track',{track:i%2}).level
 assert.equal(run('start',{level}).remaining,4-i)
 assert.equal(run('start',{level}).remaining,4-i)
 now+=6000
 assert(run('state').value>=599900000/stage(level).duration)
 assert.throws(()=>run('track',{track:1}))
 const p=run('pause',{level,value:21000})
 now+=5000;assert.equal(run('state').value,p.value)
 run('resume',{level,value:p.value})
 run('finish',{level,value:100000})
}
assert.throws(()=>run('start',{level:4}))
now+=600000
const r=run('state')
assert.equal(r.main,4);assert.equal(r.night,3);assert.equal(r.remaining,5)
console.log('Cihaz kaydı, iki seri, günlük kota, duraklatma ve gece yarısı yenilemesi doğrulandı.')
assert.equal(r.streak,1);assert.equal(r.played,false)
run('start',{level:4});run('finish',{level:4,value:100000})
assert.equal(run('state').streak,2)
now+=2*86400000
assert.equal(run('state').streak,0)
assert.equal(run('state').best,2)
console.log('Günlük seri ve rekor doğrulandı.')
