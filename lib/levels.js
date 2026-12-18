export const scenes=[
 ["Kum Saati","İnce kumun camdaki fısıltısı","sand"],
 ["İnci Yağmuru","Sekip çoğalan sedef toplar","bounce"],
 ["Buz Çiçeği","İnce çatlaklarla açılan kristal","crack"],
 ["Ay Dilimleri","Yumuşak sabunun kat kat kesilişi","slice"],
 ["Sakin Sular","Damla damla boşalan bir küre","drain"],
 ["Gece Treni","Dalga gibi devrilen domino taşları","domino"],
 ["Safir Matkap","Porselenin üzerinde açılan delikler","drill"],
 ["İpek Fırça","Renkleri birleştiren fırça izleri","paint"],
 ["Yıldız Tozu","Vuruşlarla parçalanan meteor","smash"],
 ["Bulut Uçuşu","Işık halkalarından süzülen uçak","fly"],
 ["Ay Presi","Basınçla ezilen renkli katmanlar","press"],
 ["Bakır Usta","Çekiçle şekillenen sıcak metal","forge"],
 ["Çiy Tarlası","Biçildikçe ışıldayan çimenler","mow"],
 ["Cam Çanlar","Sırayla titreşen cam çubuklar","strike"],
 ["Serbest Düşüş","Çiviler arasından süzülen bilyeler","fall"],
 ["Taş Bahçesi","Üst üste dengelenen çakıl taşları","stack"],
 ["Köpük Denizi","Tek tek patlayan baloncuklar","pop"],
 ["Sarmal","Makaraya sarılan ışık ipliği","wind"],
 ["Gelgit","Damlalarla dolan hilal kâse","fill"],
 ["Kutup Işığı","Birbirinden ayrılan donmuş parçalar","break"],
 ["Çark","Dönerek oyulan kil","clay"],
 ["Lotus","Ağır ağır açılan taç yapraklar","bloom"],
 ["Yörünge","Merkezde birleşen ışık zerreleri","orbit"],
 ["Gece Örgüsü","İlmek ilmek örülen desen","weave"]
]
export const worlds=["Alacakaranlık","Akuamarin","Şeftali","Kuzey","Ametist","Mercan","Zümrüt","Safran","Buzul","Gül","Lagün","Kehribar","Leylak","Sedef","Safir"]
export const atlas=[
 ['Gök Fenerleri','Birer birer havalanan kâğıt fenerler','lantern',29],
 ['Yağmur Halkası','Suya düşen damlaların yankıları','rain',204],
 ['Sakura','Rüzgârla savrulan kiraz çiçekleri','sakura',332],
 ['Gümüş Sarkaç','Birbirine dokunan çelik küreler','cradle',218],
 ['Kuzey Tacı','Uç uca bağlanan takımyıldızlar','map',232],
 ['Arı Kovanı','Altıgen gözlere süzülen bal','honey',37],
 ['Denizanası','Derinlerden yükselen ışıklı dokunaçlar','jelly',188],
 ['Tahta Kalem','Rendelenen sedir ve kıvrılan talaş','shave',23],
 ['Kar Küresi','Camın içindeki kar fırtınası','snow',210],
 ['Rüzgâr Gülü','Esintiyle hızlanan cam kanatlar','pinwheel',164],
 ['Plak Gecesi','Olukları izleyen elmas iğne','record',276],
 ['Kum Bahçesi','İnce bir tırmığın bıraktığı izler','zen',35],
 ['Bambu Ormanı','Düğümlerden filizlenen bambular','bamboo',148],
 ['Kaleidoskop','Aynalı yüzeylerde renkli kırılmalar','prism',284],
 ['Şamdan','Eriyerek damlayan balmumu','wax',30],
 ['Çakıl Sekmesi','Göl yüzeyinde seken yassı taşlar','skip',191],
 ['Yıldız Dikişi','Yıldızları birleştiren gümüş iplik','sew',244],
 ['Kumsal','Sahile vuran köpüklü dalgalar','surf',177],
 ['Çay Vakti','Fincana dolan çay ve buhar','tea',27],
 ['Ateş Böcekleri','Parıltılarla dolan cam kavanoz','firefly',68],
 ['Müzik Kutusu','Dönen silindire dokunan metal dişler','music',298],
 ['Ay Tutulması','Güneşi örten karanlık ay','eclipse',32],
 ['Renk Çarkı','Birbirine karışan mürekkep halkaları','ink',309],
 ['Mercan Resifi','Kat kat dallanan deniz mercanları','coral',353],
 ['Samanyolu','Spiral bir gökadanın doğuşu','galaxy',251]
]
export const dreams=[
 ['Ay Balıkları','Suda gezdir, koiler seni izlesin','koi',171,55],
 ['İpek Arp','Tellere soldan sağa dokun','harp',296,48],
 ['Son Vagon','Buğulu camı parmağınla sil','rail',218,64],
 ['Altın Damar','Porselen çatlaklarına altın sür','mend',39,57],
 ['Kıyı Nöbeti','Fenerin ışığını yönlendir','beacon',208,66],
 ['Kâğıt Turna','Kanatları parmağınla kaldır','crane',340,51],
 ['Saat Ustası','Çarkları daire çizerek döndür','gears',27,62],
 ['Kor Ormanı','Yukarı kaydır, közleri havalandır','ember',13,70]
]
export const numberOf=n=>n>2000000?n-2000000:n>1000000?n-1000000:n
export const levelKey=p=>p.track===2?2000000+p.dream:p.track===1?1000000+p.night:p.level
export const nextDream=n=>n%8+1
export function stage(n){
 if(n>2000000){
  const ix=(n-2000001)%8,[name,desc,kind,hue,duration]=dreams[ix]
  return {ix,name,desc,kind,hue,duration:duration*1000,count:8+ix,cycle:0,v:0,dream:true}
 }
 if(n>1000000){
  const num=numberOf(n),ix=(num-1)%25,cycle=Math.floor((num-1)/25),[name,desc,kind,hue]=atlas[ix]
  const count=9+(ix*7+cycle)%10
  return {name,desc,kind,hue:hue+cycle*13,v:0,count,duration:Math.round((85000+(ix*1777)%30000)/(1+Math.min(.45,Math.floor((num-1)/5)*.03))),ix,cycle,atlas:true}
 }
 const k=(n-1)%24,v=Math.floor((n-1)/24)%15,ix=(k+v*5)%24
 const [name,desc,kind]=scenes[ix],cycle=Math.floor((n-1)/360)
 const hue=[259,175,26,217,282,2,151,42,197,330,186,30,268,315,234][v]+[0,-48,-42,49,-61,17,0,10,23,-22,45,120,-95,9,-50,-28,28,34,-58,-31,109,54,-11,12][ix]
 const count=8+(v*7+ix*3+cycle)%11
 const duration=Math.round((78000+((ix*17+v*11+cycle*13)%43)*1000)/(1+Math.min(.45,Math.floor((n-1)/5)*.03)))
 return {name:v?worlds[v]+' · '+name:name,desc,kind,hue,v,count,duration,ix,cycle}
}
