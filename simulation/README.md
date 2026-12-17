# Luma · 100.000 sanal oturum

Bu çalışma sentetik geri bildirim üretir. Her satırda aynı 100.000 sanal profilin eski ve yeni ayarlardaki davranışı karşılaştırılır. Gerçek kullanıcı görüşü, uygulama puanı, gelir tahmini veya eşzamanlı yük testi olarak yorumlanamaz.

| Modeldeki sorun | Önce | Sonra | Örneklem |
|---|---:|---:|---:|
| Bölüm, ayrılan süreye sığmıyor | 35.578 | 17.092 | 100.000 |
| Basılı tutmanın hız kazancı hedefin %95’inden düşük | 2.767 | 0 | 16.548 |
| Varsayılan ses kişisel sınırı aşıyor | 41.361 | 17.859 | 72.003 |
| Ekran parlaklığı kişisel sınırı aşıyor | 59.926 | 32.892 | 72.003 |
| Beklenmedik kesintide son kaydın yaşı 2 saniyeyi aşıyor | 14.968 | 6.672 | 21.735 |
| İstenen dakika seçilemiyor | 24.358 | 0 | 44.544 |

Bir oyuncu birkaç sorunla karşılaşabilir. Satırlar toplanmaz. Sıfır değerler yalnızca modelde denenmiş seçenekler için geçerlidir.

## Model

- Profillerin yaklaşık %72’si gece, %28’i Atlas serisinde, %55’i ilk bölümde. Bunlar gözlemden türetilmeyen varsayımlardır. Süre bütçesi 30 ile 300 saniye arasındaki sekiz değerden seçilir. Bölüm süreleri oyunun kendi verisinden alınır.
- Hareket modeli sürekli izleme, dört saniyede bir dokunma veya basılı tutmadır. Denenen kare hızları 8–120 arasındadır. Yeni sürümde 75 saniye ve altı bütçesi olan, basılı tutmayan profillerin %74’ünün 2× hız seçtiği varsayılır. Sonuçlar bu benimseme oranına bağlıdır.
- Gece ışık ve ses sınırları varsayımsal eşiklerdir. Rahatsız olması beklenen profillerin %75’i gece modunu seçer. Ses yüzdesi fiziksel ses düzeyi ölçümü değildir.
- Kesinti anı ilk 6,5 saniye içinde rastgele seçilir. Hesaplama planlanan kayıt aralığını kullanır. Ağ gecikmesi, uygulamanın arka planda kapanması ve anlık kayıt kurtarma modellenmez.
- Zamanlayıcı tercihi 1, 2, 3, 5, 7, 10, 12, 15, 20, 25 ve 30 dakika arasından seçilir. Yeni sürüm 1–60 arasındaki tüm tam dakikaları kabul eder.

Tekrarlamak için proje kökünde `node simulation/run.mjs` çalıştırın. Modelin aynı rastgele sayı dizisini kullandığı iki senaryonun ham sayıları `results.json` dosyasına yazılır.
