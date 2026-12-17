# APP

## Luma · Gece ASMR

Kum saatinden gök fenerlerine uzanan 385 bölümlük bir gece oyunu. Oyuncu girişini seçin, oynat düğmesine dokunun. Akışı hızlandırmak için sahneye dokunun veya basılı tutun. İki seri günlük 5 hakkı paylaşır. Haklar Türkiye saatiyle 00.00’da yenilenir.

**Cihaz sürümü** — [Tek dosyalık oyunu indir](https://raw.githubusercontent.com/goko1433/APP/main/index.html). Dosyayı kaydedip JavaScript ve yerel depolama destekleyen bir tarayıcıda açın. Kurulum gerekmez. Tarayıcı verileri silinirse yerel ilerleme de silinir.

**[Hesaplı oyun](https://luma-gece-asmr.goko01322.chatgpt.site)** · **[Yönetici girişi](https://luma-gece-asmr.goko01322.chatgpt.site/admin)**

Hesaplı sürüm erişim izni gerektirir. Kullanıcı adı kontrolü, mağaza, satın alma talepleri, çevrimiçi durumu ve destek bu sürümde sunucuda tutulur. Cihaz sürümündeki yerel profil ve ilerleme ayrıdır. Ödemeler manuel onaylanır. Yönetim düğmesi yetkili hesabın sunucudaki giriş formunu açar.

### Oynanış

- 360 klasik bölüm, 25 Gece Atlası bölümü ve 49 farklı ses profili.
- Ön planda 1×, 1,5× veya 2× hız. Bölüm tamamlanınca oyun kendiliğinden durur.
- Gece modu, bağımsız ses ayarları ve 1–60 dakikalık uyku zamanlayıcısı.
- [100.000 sanal oturumun sonuçları ve varsayımları](simulation/README.md).

### Geliştirme

Node.js 24 üzerinde `npm install`, ardından `npm run build` ile statik paketi oluşturun. `npm test` cihaz kaydını, `npm run test:server` geçici SQLite ile sunucu davranışını, `npm run simulate` sanal oturumları kontrol eder.

GitHub Pages için yayın kökünde `index.html` ve `.nojekyll` bulunur. İstemci paketi dahili ses üretimi ve Canvas çizimleriyle çalışır. Sunucu kaynakları `app/api/game`, yönetim ekranı `app/admin`, veritabanı şeması `db` ve `drizzle` altındadır. Sunucu kodu yönetilen kimlik doğrulaması, Cloudflare D1 ve gizli ortam ayarlarına sahip ayrı uygulamada çalışır. İstemci tarafından iletilen kimlik başlıklarını doğrudan kabul eden bir genel sunucuda kullanılmamalıdır.

Üçüncü taraf lisansları [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt) dosyasındadır.
