---
name: Collon
description: Cool White × Charcoal × Lime Green × Ocean Blue; canlı ama odaklı, yüksek kontrastlı, İngilizce varsayılan quiz deneyimi ve Türkçe seçeneği.
colors:
  cool-white: "#D7E8FA"
  charcoal: "#292B3A"
  lime-green: "#5DFBC2"
  ocean-blue: "#3B1EFF"
  light-page: "#D7E8FA"
  light-surface: "#F0F7FF"
  light-soft: "#C2D6ED"
  light-text: "#292B3A"
  light-muted: "#4D5B73"
  light-line: "#72829F"
  light-action: "#3B1EFF"
  dark-page: "#292B3A"
  dark-surface: "#33384A"
  dark-soft: "#3E455A"
  dark-text: "#D7E8FA"
  dark-muted: "#B7C9DF"
  dark-line: "#8D9BB8"
  dark-action: "#5DFBC2"
typography:
  family: "Collon UI (self-hosted Manrope), Arial, sans-serif"
  body: "16px / 1.5"
  heading-weight: "750"
  heading-tracking: "-0.045em"
shape:
  surface: "14px"
  control: "10px"
  pill: "only for genuine compact status or counters"
---

# Collon tasarım sistemi

## Marka yönü

Kaynak marka görselindeki bölünmüş iki dikey gövde ve küçük harfli `collon`
kelime logosu esas alınır. Yerel vektör uyarlamaları `dist/assets/collon-mark.svg`
ve `dist/assets/collon-wordmark.svg` dosyalarındadır. Orijinal tasarımın
vektör dosyası bulunmadığı için bunlar referanstan yeniden çizilmiştir.

Ürün dili enerjik kalır; arayüz çerçevesi serin beyaz ve koyu charcoal üzerine
kurulur. Lime ve ocean blue, tema içinde farklı eylem ve vurgu rolleri taşır;
eşit ağırlıkta her yere dağıtılmaz. Wordmark tema metni renginde kalır. Fotoğrafik kategori sahneleri,
kategoriye özgü resmî logolar ve işlevsel animasyonlar korunur. Arayüz vurguları
bu görsellerle yarışmaz. Dekoratif vektör çizimler, kartlar, kategori simgeleri,
grafikler ve kontroller dört renk ailesinin semantik tonlarına bağlanır. Fotoğraflar
ve resmî logolar özgün renklerinde kalır; mağazadaki seçilebilir kozmetik renk
örnekleri ürünün kendisini gösterdiği için değiştirilmez.

## Renk ve tema

Referans paletin dört sabit tonu cool white `#D7E8FA`, görseldeki koyu alanından
örneklenen charcoal `#292B3A`, kullanıcının seçtiği RGB lime `#5DFBC2` ve
ocean blue `#3B1EFF`'tir. Görselin charcoal etiketindeki `#76542C` ile koyu
swatch uyuşmadığı için görselin gerçek tonu esas alınır. Lime etiketindeki HEX
ile RGB de farklıdır; burada kullanıcının seçtiği RGB karşılığı geçerlidir.

Varsayılan koyu temada charcoal sayfa, lacivert-gri yüzey, cool white metin ve
lime ana eylem kullanılır. Açık temada cool white sayfa, daha açık mavi yüzey,
charcoal metin ve ocean blue ana eylem kullanılır. Diğer canlı ton daha sınırlı
seçim, ilerleme ve görsel ayrıntıda yer alır. Lime zemin üstünde küçük metin
`#16242E`, ocean blue zemin üstünde küçük metin `#F0F7FF` kullanır. Türetilmiş
ara yüzey ve metin tonları her iki temada okunurluğu korur. Durumlar yazı, ikon ve şekille de belirtilir;
yalnızca renge yüklenmez. Ürün görsellerinin orijinal renkleri ve fotoğraflar
değişmez.

## Tipografi ve kompozisyon

Arayüz fontu yerel Manrope'tur (`Collon UI`); font lisansı
`dist/assets/fonts/OFL.txt` dosyasındadır. Başlıklar 750 ağırlık ve sıkı
harf aralığı kullanır. Gövde 16px/1.5; yardımcı metin düşük ağırlıklı ama
okunur kontrasttadır. Büyük başlık her sayfada tek bir odak kurmalı; kart
başlıkları, yardımcı açıklamalar ve sayaçlar aynı görsel ağırlıkta olmamalıdır.

Kapsayıcı genişliği yaklaşık 1220px'tir. İçerik türüne göre bilinçli yoğunluk
kurulur: kategori/quiz başlangıçlarında fotoğraf sahnesi, soru ekranında
odaklı dar çalışma alanı, sıralamada taranabilir satırlar, profil ve mağazada
özelleştirme içeriği. Her şeyi aynı kart ızgarasına dökmeyin.

## Bileşen ve etkileşim

- Birincil buton tema eylem rengini ve ona karşıt yazıyı kullanır. Fotoğraf
  ya da koyu tanıtım yüzeyindeki buton okunur beyaz olabilir. İkincil eylem
  ince çizgi veya metin-link olabilir.
- Genel yüzeyde 14–18px, kontrollerde 8–10px köşe yarıçapı kullanılır.
  Belirgin gölge yalnızca gerçek yükseklik/etkileşim gösterdiğinde eklenir.
- Desktop üst gezinme, Türkiye saati ve yalnızca Günlük/Keşfet/Modlar için
  alt menüler korunur. Mobil alt gezinme ve minimum 44px dokunma hedefi sürer.
- Tema düğmesinin sağındaki EN/TR seçicisi görünür ve klavyeyle erişilebilir kalır.
  Varsayılan İngilizcedir; Türkçe tercih cihazda saklanır. Çeviri yalnızca
  sunum katmanını değiştirir; kategori/quiz kimlikleri ve doğrulanmış soru
  kaynakları aynı kalır.
- Quiz ilerlemesi `x/toplam` ve boş bırakılan soru sayısını metinle sunar.
  Mevcut cevap, süre, puan ve mod kuralları tasarımla değiştirilmez.
- Tilt, fan, magnetic ve tema geçişi mevcut amaçlarında kalır;
  `prefers-reduced-motion` seçeneğinde hareket azaltılır veya kaldırılır.
- Klavye odağı her temada görünür, durum ve hata mesajları okunabilir olmalıdır.

Uygulama CSS temelinde `dist/index.html` ve marka katmanında
`dist/assets/collon.css` bulunur. Eski Quizlora teknik kimlikleri (`qz_db`,
hash rotaları ve veri şeması) geçiş uyumluluğu için korunur; yeni ekranda
görünür marka adı olarak kullanılmaz.
