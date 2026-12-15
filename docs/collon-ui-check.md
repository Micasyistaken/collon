---
name: collon-ui-check
description: Collon'da bir ekran veya oyun arayüzü değiştikten sonra, bitirmeden önce kullanılan kısa UI denetim ve cila listesi.
---

# Collon UI denetimi

Impeccable (audit + polish) ve UI/UX Pro Max'in Collon'a uyan kısımlarından özetlendi. Amaç yeniden tasarım değil, mevcut görsel dünyayı koruyarak hataları bulup düzeltmek. Önce `DESIGN.md` ve değişen ekranın komşu ekranlarına bak.

## 1. Sıralama (önce işlev, sonra görünüş)
1. Akışı engelleyen hata, yanlış durum, veri kaybı, erişilemeyen yol.
2. Eksik durumlar: yükleniyor, boş, hata, başarı, devre dışı, oyun bitti, yarın tekrar.
3. Hiyerarşi, responsive ve tasarım sisteminden sapma.
4. Görsel ve hareket tutarsızlıkları.
5. Kod temizliği: debug çıktısı, ölü kod, kullanılmayan stil.

## 2. Kontrol listesi
**Erişilebilirlik**
- Metin kontrastı en az 4.5:1, iki temada da.
- Tıklanan her şey `button`/`a`; ikon butonlarında erişilebilir ad.
- Görünür focus, mantıklı tab sırası, klavye tuzağı yok.
- `prefers-reduced-motion`: durum değişimi kaybolmadan hareket azaltılır.

**Responsive ve dokunma**
- 320, 390 ve 1280 px'de yatay taşma yok.
- Dokunma hedefi en az 44×44 px.
- Sürükleme/yakınlaştırma yüzeylerinde `touch-action` ayarlı, pointer cancel'da durum temizleniyor, sayfa kaydırmasını yutmuyor.
- Mobilde gereksiz sistem klavyesi açılmıyor (oyun içi tuş takımı olan yerlerde).

**Tema**
- Sabit renk yok, DESIGN.md token'ları kullanılıyor.
- Koyu temada her durum (seçili, doğru, yanlış, kilitli) okunaklı.

**Performans**
- Layout özelliklerini animasyonlama yok; blur/gölge sınırlı.
- Görsellerde boyut/oran belirli (layout shift yok), uygun yerde lazy loading.

**Bütünlük**
- Aynı rol aynı tipografi ve boşlukta. Terimler EN/TR'de tutarlı.
- Her öğe eşit ağırlıkta değil; ana eylem belirgin.
- Gereksiz kart, badge, gradient/glow eklenmemiş.

## 3. Doğrulama
- Değişen akışı fare, klavye ve dokunmayla baştan sona oyna.
- Uzun metin (TR), eksik veri ve yavaş yükleme durumunu dene.
- Console hatası yok.
- Diff'e bak: istemeden değişen satırları geri al.

## 4. Rapor
Bulunanları P0 (engelleyici), P1 (ciddi/WCAG AA), P2 (küçük), P3 (cila) diye ayır. Kapsam içindekileri en fazla iki turda düzelt; kapsam dışı eski sorunları ayrıca not et, sessizce değiştirme.
