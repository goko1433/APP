# Luma 5 · 100.000 sanal oyuncu

Yedi günlük model, aynı 100.000 profil için iki sürümde de günde iki ile beş arasında oyun süresi ayırıyor. Oyuncular ve tercihleri sentetik. Bu çalışmada gerçek kullanıcı görüşü toplanmadı, eşzamanlı sunucu yükü ölçülmedi.

| Ölçüt | Luma 4 | Luma 5 |
|---|---:|---:|
| Bölüm başlangıcı | 2.443.718 | 2.552.689 |
| Bölüm tamamlama | 2.435.614 | 2.548.369 |
| Son 12 başlangıçta aynı gruptan bir sahne bulunan başlangıç | 535.073 | 424.985 |
| Bu başlangıçların payı | %21,90 | %16,65 |
| Kişi başına görülen farklı eylem grubu | 14,76 | 17,54 |
| Ayrılan sürede bölümü bitiremeyen deneme | 223.784 | 111.029 |
| En az bir kez aynı gruba denk gelen profil | 97.274 | 96.953 |
| 25 ms üzeri gecikme riski taşıyan örnek zamanlama | 27.668 | 3.344 |

**Yorum** — Kısa denemelerde hedef süre ve serbest seçim birlikte değerlendirildiğinde, süreyi aşan denemeler %50,39 azalıyor. Tekrarın sıklığı azalsa da yedi günde en az bir kez benzer eylemle karşılaşmak yaygın. Yeni sahneler ve süre ayarı birlikte değiştirildiğinden etkileri tek tek ayrıştırılamaz.

## Varsayımlar ve yöntem

- Rastgelelik tohumu 3918238. Yaş, cinsiyet veya gerçek kişisel veri kullanılmadı. Günlük beş ücretsiz başlatma hakkı var. Yarım kalan bir bölüm bir sonraki denemede hak harcamadan sürüyor. Ek paket satın alma varsayılmadı.
- Profillerin %45'i birinci bölümde başlıyor. Diğerleri serinin ilk 300 sırasına dağılıyor. Atlas olasılığı %20, sahneleri 25 bölümde bir yineleniyor. Başlangıç sıraları, dokunma tarzı, süre ve kare hızları aynı profil için iki sürümde sabit.
- Ayrılan süre 30, 45, 60, 90, 120 veya 180 saniye. Modelde boşta bekleme, basılı tutma, dört saniyede bir dokunma ve saniyede dört kaydırma örneği bulunuyor. İlerleme oyunla aynı süre ve hız fonksiyonlarıyla hesaplanıyor. En fazla 60 saniye ayıranlar eski sürümde 2× kullanıyor. Yeni sürümde bunların %72 olasılıkla hedef süre ayarını, kalanların 2× kullanacağı varsayıldı.
- 56.902 profile seçim yapma isteği atandı. Bunlar yeni sürümde, kısa denemelerde veya daha önce gördükleri bir grup sırada olduğunda günde en fazla bir defa farklı bir düş seçiyor. Başlangıç tercihi rastgele, devamı sırayla. Bu bir kullanım varsayımı.
- İlk geçişte yalnız ortak çizim yapıları dikkate alınmıştı. Tabloda iki sürüm için de daha geniş sınıflandırma kullanılıyor. Örneğin aynı görseli paylaşmasalar bile su, kırılma, uçuş, müzik ve iplik hareketleri kendi içlerinde gruplanıyor. Klasik renk varyasyonları yeni bir eylem sayılmıyor. Tam eşleme [run.mjs](run.mjs) içinde.
- Zamanlama satırı her profilden tek örnek alır. 12–120 kare/sn, kare içinde rastgele başlangıç ve %4 olasılıkla 90–300 ms ek duraklama modellenir. Kareyi bekleyen ses olayı ile 120 ms önceden planlanan müzik notası kıyaslanır. Donanım, Bluetooth ve işletim sisteminin ses gecikmesi ölçülmedi. Önceki sürümde bu besteler bulunmadığı için bu satır yöntem karşılaştırmasıdır.

## Tercihler ve uygulamadaki karşılıkları

Tercih sayıları model girdileridir. Aynı profilde birden çok tercih bulunabilir.

| Sanal tercih | Profil | Eklenen özellik |
|---|---:|---|
| Gece kullanım senaryosu | 68.003 | Son 12 saniyede yumuşak ses geçişi |
| Sahne seçimi | 56.902 | Sekiz düş, favoriler ve rastgele seçim |
| Müzik | 55.930 | Sekiz tema, ayrı müzik ve efekt ayarı |
| Kısa süre | 50.195 | 30, 45 ve 60 saniyelik hedefler, en fazla 3× hız |
| Dokunma ve kaydırma | 39.881 | Sahnede parmağın konumuna ve hareketine tepki |
| Az hareket | 21.128 | Yavaş animasyon ve daha az parçacık |

## Doğrulama

Node.js 24 ile proje kökünde `npm run simulate` çalıştırıldığında [results.json](results.json) yeniden üretilir. `npm test` cihaz kaydını ve `npm run test:server` sunucu, çizim ve ses işlevlerini denetler. Çizim testleri taklit Canvas üzerinde yürür. Ayrıca üç mobil ekran boyutu tarayıcıda incelendi. Yeni sekiz sahnenin dörder saniyelik stereo örnekleri tarayıcının çevrimdışı ses motoruyla işlendi. Bu kontrol fiziksel iPhone veya kulaklık testi yerine geçmez.
