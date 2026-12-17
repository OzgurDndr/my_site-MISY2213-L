# PIXEL HELL - AI Kuralları

Bu projede çalışan yapay zekâ araçları aşağıdaki özellikleri korumalı; istenmeyen hiçbir şeyi değiştirmemelidir.

## 1. TEMEL OYUN YAPISI VE GÖRSEL TASARIM
- Tam ekran (1920x1080) ve çerçevesiz, sade siyah (#000000) arka planlı klasik arcade Bullet Hell oyunu.
- Pixel Art estetiği (Press Start 2P ve VT323 fontları, imageSmoothingEnabled = false).
- Ana kontrol 1:1 gecikmesiz Mouse imleci ile sağlanır; Ayarlar menüsünden Ok Tuşları / WASD desteği açılabilir.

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

## 3. DÜŞMANLAR, BOSSLAR VE MİNİGAME
- 4 düşman tipi: Açık Gri Üçgen (kırmızı yuvarlak), Pembe Üçgen (takip eden pembe), Mor Yuvarlak (radial), Gri Kare (uzun menzilli kırmızı kare bumerang).
- Düşman mermi hızları neredeyse sabit kalırken, düşman sayısı zamanla sürekli artar.
- Her dakika sonunda 5 farklı dev geometrik bosstan biri gelir (ekran sallanır, 2 kırmızı şerit geçer, 3-2-1 geri sayım sonrası A-Z minigame başlar).
- Bosslar sağa, aşağıya ve sola doğru yüksek sıklıkta ateş eder, her atışta mor yelpaze de çıkar; boss bumerangları harita kenarına gidip döner; boss ölünce mermiler silinmez; boss sonrası 2.5 saniyelik hızlı düşman dalgası olur.

## 4. GUTS & DRAGONSLAYER ETKİNLİĞİ
- Her dakikadan 20 saniye önce (ilk dakika için %50, sonrası için %25 ihtimalle) Guts ekranın ortasında büyük ve animasyonlu şekilde belirir.
- Ardından ekranın ortasında çizgilerle "Guts" ismi yazar ve 4 kutulu gizli Ok Yönü kombinasyonu minigame'i açılır.
- Doğru kombinasyon bulunursa Dragonslayer kılıcı (dragonslayer_fall.png) haritada rastgele bir yere düşer; yere saplandığında görseli dragonslayer_ground.png olarak değişir ve ekrana vibration (sallanma) efekti gelir.
- Kılıç düştüğü yerde geniş bir kırmızı alan açar; bu alana değen tüm mermiler yok olur. Kılıç boss geldikten 1 saniye sonra kaybolur.
- Oyundaki her minigame'in sonunda oyuncuya 2 saniyelik hasar koruması verilir.

## 5. GRIFFITH ETKİNLİĞİ
- Oyun başlangıcının 10. saniyesinde %25 ihtimalle (5'li ok yönü kombinasyonu) veya her boss öldükten 10 saniye sonra %5 ihtimalle (4'lü ok yönü kombinasyonu) Griffith (griffith_human.png) ve "Griffith" yazısı belirir.
- Kombinasyon süresi 4,5 saniyedir.
- Oyuncu kombinasyonu tamamlarsa Griffith kaybolur ve oyun devam eder.
- Oyuncu kombinasyonu yapamazsa önce ekranın ortasında dev boyutta griffith_necklace.png, ardından griffith_transform.png belirir.
- Dönüşen Griffith haritanın üst kısmında küçülmeden kalır; boss gelene kadar tüm mermilerin hızı 2x ve tüm düşmanların atış sıklığı 2x artar.

## 6. ORTAM OLAYLARI, SKİNLER VE GOTİK MÜZİK
- Her 20 saniyede %30 ihtimalle ya mermileri silen ve ekranı sallayan pembe-kırmızı kayan yıldız ya da mermileri silen hamamböceği geçer.
- Mermi gibi ekrandan geçen nadir skinler (Yeşil Camo, Gri Camo, Legendary Fosforlu Sarı).
- Loop olmayan, 1-2 dakikalık 5 farklı gotik 8-bit müzik (2'si açık başlar, diğerleri droplarla açılır).

## 7. SPOILER UYARISI VE AYARLAR
- Oyun açılışında Berserk için ağır spoiler uyarısı gösterilir.
- Guts ve Griffith etkinlikleri ayarlardan kapatılabilir.
- Harita seçimi yoktur.
- Müzik (8) ve efektler (9) ayrı ayrı kapatılabilir.
