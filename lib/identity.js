export function normalizeHandle(name){
 return String(name??'').normalize('NFKC').trim().replace(/^@/,'').toLocaleLowerCase('tr-TR')
}
export function handleError(raw){
 const h=normalizeHandle(raw)
 if(h.length<3||h.length>20)return '3–20 karakter kullan.'
 if(!/^[a-zçğıöşü][a-zçğıöşü0-9_]*$/.test(h))return 'Harfle başla. Türkçe harf, rakam ve alt çizgi kullanabilirsin.'
 if(['admin','yonetici','yönetici','destek','luma','support','moderator','moderatör'].includes(h.replaceAll('ı','i')))return 'Bu ad yönetim için ayrılmış.'
 return ''
}
export const masks=['Hilal','Yıldız','Lotus','İnci','Bulut','Alev','Kristal','Kuş']
export const tint=['#ffda99','#f6b0d4','#b7adff','#95dbff','#acead7','#ffac85','#9fb4fe','#fad7f4']
export const statusText={pending:'Onay bekliyor',approved:'Onaylandı',active:'Etkinleştirildi',rejected:'Reddedildi',cancelled:'İptal edildi'}
