# APP

## Luma · Gece ASMR

Kum saatinden gök fenerlerine uzanan 393 bölümlük bir gece oyunu. Kayıt olun, Luma hesabınızla giriş yapın veya Misafir oyna seçeneğine dokunun. Akışı hızlandırmak için sahneye dokunun veya basılı tutun. Üç seri günlük 5 hakkı paylaşır. Haklar Türkiye saatiyle 00.00’da yenilenir.

**Cihaz sürümü** — [Tek dosyalık oyunu indir](https://raw.githubusercontent.com/goko1433/APP/main/index.html). Dosyayı kaydedip JavaScript ve yerel depolama destekleyen bir tarayıcıda açın. Kurulum gerekmez. Tarayıcı verileri silinirse yerel ilerleme de silinir.

**[Hesaplı oyun](https://luma-gece-asmr.goko01322.chatgpt.site)** · **[Yönetici girişi](https://luma-gece-asmr.goko01322.chatgpt.site/admin)**

ChatGPT hesabı veya e-posta gerekmez. Bir kullanıcı adı ve en az 8 karakterli bir şifre belirleyin. Tek kullanımlık kurtarma kodunu saklayın. Şifre yenileme diğer tüm oturumları kapatır ve önceki kodu geçersiz kılar. Kullanıcı adı kontrolü, mağaza, satın alma talepleri, çevrimiçi durumu ve destek bu sürümde sunucuda tutulur. Cihaz sürümündeki yerel profil ve ilerleme ayrıdır. Ödemeler manuel onaylanır. Yönetim girişinde yeni cihazlar özel anahtarla eşleştirilir.

Misafir oyunu aynı tarayıcıda kaldığınız yerden açılır. Tarayıcı değişirse veya site verileri silinirse misafir ilerlemesi kaybolabilir. GitHub Pages giriş ve kayıt formlarını hesap sunucusunda açar. Her iki sürümde de profilden günlük serinizi ve rekorunuzu görebilirsiniz.

### Oynanış

**Düşler** galerisinde kalp ile favorilerini bu tarayıcıda saklayabilir veya **Bana seç** ile henüz tamamlamadığın bir sahneye geçebilirsin. Bir bölüm açıksa önce onu tamamla. Sahne seçimi ücretsizdir. **Ses** menüsünde müzik, ambiyans ve malzeme sesleri ayrı ayrı ayarlanır. **Uyku** menüsü hareketi azaltmayı ve süre hedeflerini içerir.

- 360 klasik bölüm, 25 Gece Atlası bölümü ve 8 serbest seçilebilir düş. Klasik seride 24 temel sahnenin 15 teması var. Oyunda toplam 57 ses profili ve 8 müzik teması bulunuyor.
- Ön planda 1× ile 3× arasında hız. Bölüm tamamlanınca oyun kendiliğinden durur.
- Gece modu, bağımsız ses ayarları ve 1–60 dakikalık uyku zamanlayıcısı.
- [100.000 sanal oyuncunun sonuçları ve varsayımları](simulation/README.md).

### Geliştirme

Node.js 24 üzerinde `npm install`, ardından `npm run build` ile statik paketi oluşturun. `npm test` cihaz kaydını, `npm run test:server` geçici SQLite ile sunucu davranışını, `npm run simulate` sanal oturumları kontrol eder.

GitHub Pages için yayın kökünde `index.html` ve `.nojekyll` bulunur. İstemci paketi dahili ses üretimi ve Canvas çizimleriyle çalışır. Sunucu kaynakları `app/api/game`, yönetim ekranı `app/admin`, veritabanı şeması `db` ve `drizzle` altındadır. Sunucu kodu Cloudflare D1 ve gizli ortam ayarlarına (`LUMA_PIN`, `LUMA_DEVICE`, `LUMA_PEPPER`) sahip ayrı uygulamada çalışır. İstemci tarafından iletilen kimlik başlıklarını doğrudan kabul eden bir genel sunucuda kullanılmamalıdır.

Üçüncü taraf lisansları [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt) dosyasındadır.
