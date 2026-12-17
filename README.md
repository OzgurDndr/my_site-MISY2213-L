# PIXEL HELL — Web Tabanlı Bullet Hell Oyunu

## 1. Proje Fikri
**PIXEL HELL**, tarayıcıda tam ekran oynanan, arcade **bullet hell** türünde bir hayatta kalma oyunudur. Oyuncu, giderek kalabalıklaşan düşmanlardan ve her dakika gelen dev bossların mermilerinden kaçar; hayatta kaldıkça yeni karakterler, skinler ve müzikler açar. Klasik türün üzerine refleks isteyen minigame'ler ve *Berserk* serisinden esinlenen Guts ve Griffith etkinlikleri eklenmiştir.

### Karakterler
Her karakter 2 canla başlar.
- **Yuvarlak (başlangıç):** `1` / sol tık ile 4 sn görünmezlik; sağ tık ile oyun başına bir kez +1 can.
- **Üçgen (03:00'te açılır):** 4 sn mermileri yavaşlatır; değen mermiler %10 ihtimalle ıska geçer.
- **Kare (05:00'te açılır):** Mermi yok eden kare kalkan; ek olarak 10 sn'de bir yenilenen 1 cam can.

### Düşmanlar ve Bosslar
- Dört düşman tipi: nişan alan gri üçgen, takipçi mermi atan pembe üçgen, dairesel atış yapan mor yuvarlak ve bumerang atan gri kare.
- Her dakika 5 bosstan biri gelir. Önce harf minigame'i çözülür, ardından 15 sn (1. dakika) veya 20 sn hayatta kalınır.
- Bosslar sağa, sola ve aşağıya ateş eder; her atışa mor mermi yelpazesi eşlik eder. Boss bumerangları harita kenarına kadar gidip döner. Boss parçalandığında mermiler silinmez.

### Etkinlikler
Oyun açılışında *Berserk* için ağır spoiler uyarısı gösterilir. Guts ve Griffith etkinlikleri ayarlardan kapatılabilir.

- **Guts ve Dragonslayer:** Her dakikadan 20 sn önce ihtimale bağlı olarak (ilkinde %50, sonra %25) Guts belirir. 4'lü ok kombinasyonu bulunursa kılıç haritaya saplanır ve çevresindeki mermileri yok eder.
- **Griffith:** 10. saniyede %25 (5'li kombinasyon) veya boss öldükten 10 sn sonra %5 (4'lü kombinasyon) ihtimalle gelir. Süre 4,5 saniyedir. Başarısız olunursa Griffith dönüşür, haritanın üstünde büyük boyutta kalır ve oyun sonuna kadar mermi hızını ve düşman atış sıklığını artırır.
- **Kayan yıldız ve hamam böceği:** Her 20 saniyede %30 ihtimalle ikisinden biri ekrandan geçer ve değdiği mermileri siler. Kayan yıldız geçerken ekran da sallanır.

### Kontroller
Ana kontrol **mouse** ile birebir takiptir. Ayarlardan ok tuşları / WASD açılabilir.

---

## 2. Görsel Dil

### Stil
**Pixel art** estetiği: keskin kenarlı bloklar, kalın dış çizgiler ve CSS `image-rendering: pixelated`. Sade siyah arka plan, mermilerin ve düşmanların net seçilmesini sağlar.

### Renkler
| Renk | Kod | Kullanım |
|---|---|---|
| Siyah | `#000000` | Arka plan ve düşman çerçeveleri |
| Kırmızı | `#ff3b5c` | Tehlike, mermiler, Dragonslayer alanı |
| Pembe | `#ff66b2` | Takipçi mermiler ve pembe düşman |
| Mor | `#9b4dff` / `#b86bff` | Mor düşman ve mermileri |
| Altın | `#d4af37` / `#f4d03f` | Arayüz çerçeveleri, başlıklar, boss detayları |
| Koyu yeşil | `#1e2d20` | Menü panelleri |

### Fontlar
- **Press Start 2P:** başlıklar, butonlar ve HUD.
- **VT323:** açıklama metinleri.

### Görseller Nasıl Yapıldı?
- **Kodla çizilenler:** Oyuncu karakterleri, skinler, düşmanlar, bosslar, mermiler ve droplar `src/pixelArt.js` içinde Canvas üzerine prosedürel olarak çizilir.
- **Görsel dosyaları:** Guts, Dragonslayer ve Griffith görselleri `assets/` klasöründeki PNG dosyalarıdır. Oyun yüklenirken beyaz arka planları kodla şeffaflaştırılır.
- **PNG’lerin kaynağı:** Guts, Griffith, Dragonslayer kılıcı, kolye ve dönüşmüş Griffith görselleri **Google Flow** ile üretilmiştir.

---

## 3. Teknolojiler ve Kütüphaneler
- **HTML5, CSS3 ve Vanilla JavaScript:** oyun yapısı ve arayüz.
- **Canvas 2D API:** 1920x1080 çözünürlükte çizim ve oyun döngüsü.
- **Howler.js 2.2.4:** ses efektleri ve 5 gotik 8-bit parça. Sesler kod içinde WAV olarak üretilir.
- **GSAP 3.12.5:** bildirim ve menü animasyonları.
- **localStorage:** açılan karakterler, skinler ve en iyi süre.
- **Google Fonts:** Press Start 2P ve VT323.

## Çalıştırma
Dosya düzeni: `index.html`, `style.css`, `src/` (JavaScript) ve `assets/` (görseller). Görsellerin arka planının doğru temizlenmesi için oyunu yerel bir sunucuyla açın:

```bash
python -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` adresine gidin.
