# PIXEL HELL - AI Kuralları

Bu projede çalışan yapay zekâ araçları aşağıdaki özellikleri korumalı; istenmeyen hiçbir şeyi değiştirmemelidir.

## 1. TEMEL OYUN YAPISI VE GÖRSEL TASARIM
- Tam ekran (1920x1080) ve çerçevesiz, sade siyah (#000000) arka planlı klasik arcade Bullet Hell oyunu.
- Pixel Art estetiği (Press Start 2P ve VT323 fontları, imageSmoothingEnabled = false).
- Ana kontrol 1:1 gecikmesiz Mouse imleci ile sağlanır; Ayarlar menüsünden Ok Tuşları / WASD desteği açılabilir.
- Ana menüde Türkçe ve İngilizce dil seçimi bulunur; seçilen dil diğer menüler, ayarlar, HUD, bildirimler ve event açıklamalarına uygulanmalıdır.

## 2. KARAKTERLER, CAN SİSTEMİ VE YETENEKLER
Tüm karakterler 2 can ile başlar:
- Yuvarlak (Başlangıç karakteri):
  * Buff (1 / Sol Tık): 4 saniye görünmezlik (mermiler içinden geçer).
  * 2. Yetenek (Sağ Tık): Oyun başında 1 kullanım hakkı vardır; +1 can yeniler.
- Üçgen (3. dakikada açılır):
  * Buff (1 / Sol Tık): 4 saniye boyunca tüm mermileri yavaşlatır.
  * Pasif: Değen mermiler %10 ihtimalle ıska geçer.
- Kare (5. dakikada açılır):
  * Buff (1 / Sol Tık): Dışa uzanıp 1 saniye duran ve geri dönen, mermi yok eden kare alan.
  * Pasif: 2 normal can + 1 cam cana sahiptir. Hasar önce cam canı götürür ve cam can her 10 saniyede yenilenir.
- Buff ve item görsellerinin görünürlüğü parlaklık/glow efektiyle artırılmalıdır.

## 3. DÜŞMANLAR, BOSSLAR VE MİNİGAME
- 4 düşman tipi: Açık Gri Üçgen (kırmızı yuvarlak), Pembe Üçgen (takip eden pembe), Mor Yuvarlak (radial), Gri Kare (uzun menzilli kırmızı kare bumerang).
- Düşman mermi hızları neredeyse sabit kalırken, düşman sayısı zamanla sürekli artar.
- Her dakika sonunda 5 farklı dev geometrik bosstan biri gelir (ekran sallanır, 2 kırmızı şerit geçer, 3-2-1 geri sayım sonrası A-Z minigame başlar).
- Bosslar sağa, aşağıya ve sola doğru yüksek sıklıkta ateş eder, her atışta mor yelpaze de çıkar; boss bumerangları harita kenarına gidip döner; boss ölünce mermiler silinmez; boss sonrası 2.5 saniyelik hızlı düşman dalgası olur.

## 4. KARAKTER EVENT HAVUZU
- Her dakikadan 20 saniye önce karakter event tetikleme kontrolü yapılır.
- 1. dakikadan önce tetikleme olasılığı %100, 1. dakikadan sonra tetikleme olasılığı %50'dir.
- Havuz, Ayarlar > Karakter Event Olasılığı bölümünden oyuncunun seçtiği karakterlerle oluşturulur.
- En az 1 karakter seçili kalmalıdır.
- Guts & Griffith ayarı kapalıysa Guts havuzdan çıkarılır ve Griffith tetiklenmez.
- Havuzun seçili karakterleri Dört Kol, Cyclops, Raze, Ahri ve Guts'tur; Guts ayarı açık ve seçili olduğunda havuza dahil edilir.
- Dört Kol, Cyclops, Raze ve Ahri event karakterleri ve Guts aynı 4 kutulu Ok Yönü minigame mantığıyla tetiklenir.
- Oyundaki her minigame'in sonunda oyuncuya 2 saniyelik hasar koruması verilir.

### Guts & Dragonslayer
- Guts ekranın ortasında büyük ve animasyonlu şekilde belirir, ardından ismi ve 4 ok yönlü kombinasyon minigame'i açılır.
- Doğru kombinasyonda Dragonslayer (dragonslayer_fall.png) haritada rastgele bir yere düşer; yere saplandığında dragonslayer_ground.png görseli kullanılır ve vibration/sallanma efekti gelir.
- Kılıç düştüğü yerde geniş bir kırmızı alan açar ve bu alana değen mermileri yok eder.

### Dört Kol
- Ekran/harita üzerinde rastgele bir yere düşer.
- Dairesel etkilenim alanı vurduğunda düşüş görseli ve alanı hemen kaldırılır; düşüş anındaki enemy/projectile temizliği yapılır.

### Cyclops
- Stand görselinden sonra oturan Cyclops görseline geçer.
- Belirli bir Y çizgisinde map boyu lazer ışını gönderir ve çizgiye temas eden mermileri/enemyleri temizler.

### Raze
- Raze tetiklendikten ve minigame başarıyla tamamlandıktan sonra robot süpürge oyuncunun mevcut konumuna yakın spawn olur.
- Robot boss gelene kadar hızlıca düşman mermilerinin üstüne giderek onları temizler.
- Boss gelmeden 3 saniye kala robot patlar; geniş alanın mermi ve düşmanlarını yok eder, patlama efekti ve impact frame oynatır.
- Aktif robot süpürge için özel bir ses efekti bulunur.

### Ahri
- Ahri tetiklendikten ve minigame başarıyla tamamlandıktan sonra Ahri'nin no-top görseli haritanın solunda rastgele bir yere gelir ve oyun devam eder.
- Aldatan küre, oyuncunun o anki yüksekliğindeki doğrultuda harita sonuna kadar gider, aynı doğrultuda Ahri'ye geri döner.
- Küre Ahri'ye döndüğünde Ahri ve küre kaybolur.
- Kürenin etrafında dalgalanan mavi pixel alan/effect bulunur ve yoluna çıkan mermiler küre alanı tarafından yok edilir.

## 5. GRIFFITH ETKİNLİĞİ
- Guts & Griffith ayarı açıkken oyun başlangıcının 10. saniyesinde %25 ihtimalle (5'li ok yönü kombinasyonu) veya her boss öldükten 10 saniye sonra %5 ihtimalle (4'lü ok yönü kombinasyonu) Griffith tetiklenir.
- Kombinasyon süresi 4,5 saniyedir.
- Oyuncu kombinasyonu tamamlarsa Griffith kaybolur ve oyun devam eder.
- Oyuncu kombinasyonu yapamazsa önce ekranın ortasında dev boyutta griffith_necklace.png, ardından griffith_transform.png belirir.
- Dönüşen Griffith haritanın üst kısmında kalır; boss gelene kadar tüm mermilerin hızı 2x ve tüm düşmanların atış sıklığı 2x artar.
- Guts & Griffith ayarı kapalıysa Griffith tetiklenmez.

## 6. ORTAM OLAYLARI, SKİNLER VE GOTİK MÜZİK
- Her 20 saniyede %30 ihtimalle ya mermileri silen ve ekranı sallayan pembe-kırmızı kayan yıldız ya da mermileri silen hamamböceği geçer.
- Mermi gibi ekrandan geçen nadir skinler (Yeşil Camo, Gri Camo, Legendary Fosforlu Sarı).
- Loop olmayan, 1-2 dakikalık 5 farklı gotik 8-bit müzik (2'si açık başlar, diğerleri droplarla açılır).

## 7. SPOILER UYARISI, AYARLAR VE NASIL OYNANIR
- Oyun açılışında Berserk için ağır spoiler uyarısı gösterilir.
- Guts ve Griffith etkinlikleri birlikte Guts & Griffith ayarından kapatılabilir.
- Ayarlarda Karakter Event Olasılığı çoklu seçimi bulunur ve en az 1 event karakteri seçili kalmalıdır.
- Harita seçimi yoktur.
- Müzik (8) ve efektler (9) ayrı ayrı kapatılabilir.
- Nasıl Oynanır ekranında ortam eventleri ve karakter eventlerinin görsel kartları açıklamalarıyla birlikte gösterilir.
