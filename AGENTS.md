# Collon — Ajan Protokolü

Collon (eski Quizlora) günlük oyun ve quiz sitesidir. Canlı: collon.vercel.app.
Kodda, veri anahtarlarında ve bot yolunda geçen `quizlora` adları uyumluluk için korunur; görünen ürün adı Collon'dur.

Her ajan için zorunlu: işe başlamadan `docs/KREDI-TASARRUFU.md` kurallarını uygula (az okuma, yalnız ilgili test, tek yayın).

## Kaynak gerçekler
- `PRODUCT.md`: ürün amacı, kitle, ürün iddiaları.
- `DESIGN.md`: görsel sistemin tek otoritesi (renk, tipografi, boşluk, kontroller, iki tema).
- `COLLON_GAME_BRIEF_TR.md`: tamamlanan işler ve kalan görevler. İşe başlamadan sonundaki gerçekleşme kaydını oku, bitince güncelle.
- Uygulama: `dist/index.html`, `dist/assets/` (oyun motorları `daily-*`), veri: `dist/question-pool.json`.

## Çalışma ilkeleri
- Tasarruflu çalış: yalnız görevin gerektirdiği dosyaları oku; büyük dosyaları (soru havuzu vb.) gerekmedikçe açma.
- Tamamlanmış işi ve çalışan özellikleri bozma. Eski istatistik ve kayıtları silme; tahta/sonuç şeması değişirse sürümle.
- Küçük işte doğrudan uygula. Büyük, çok dosyalı işte önce kısa kabul kriterleri yaz, sonra bunlara göre doğrula.
- Hata düzeltmede önce hatayı yeniden üret, kök nedeni bul, regresyon testi ekle.
- Yeni bağımlılık eklemeden önce mevcut paketleri incele. Ücretli servis kullanma.
- Kütüphane/API davranışı belirsizse resmi dokümantasyondan doğrula.

## Oyun kuralları
- Oyunlar EN/TR, iki tema, UTC gününe deterministik. Kayıtlar gün/dil/zorluk bazında uyumlu.
- Oyun değişince menü, ana sayfa, arama, öneri, sonuç, paylaşım, tekrar, seri ve günlük toplamı birlikte güncelle.
- Hazır oyun kodu, varlığı veya veritabanı kopyalama; referans sitelerden yalnız fikir al, arayüz özgün olsun.
- Kaynaklı veri lisans, tarih ve provenance ile doğrulanır. Güvenilir kaynak yoksa veri uydurma.

## Tasarım kuralları
- Mevcut arayüzü sürdür; açıkça istenmedikçe yeniden tasarım yapma.
- Gereksiz kart, pill/badge, gradient/glow, glassmorphism, gölge tekrarı ekleme. Ana eylem, ikincil bilgi ve destek öğeleri net ayrışsın.
- Hareket yalnız durum/geri bildirim içindir; `prefers-reduced-motion` korunur.
- Yeni kronometre/geri sayım/süre göstergesinde Unlumen Animate Digits referansını (https://ui.unlumen.com/components/animate-digits) varsayılan kabul et: yalnız değişen rakamlar yön duyarlı blur/slide ile hareket eder, ayraçlar sabit kalır, azaltılmış harekette rakamlar doğrudan güncellenir.
- Klavye, dokunma ve odak (focus) davranışı her etkileşimde çalışmalı.

## Soru havuzu botu
Soru doğrudan yazılmaz; yalnız doğrulanmış `knowledge_items` kayıtlarından üretilir. Hazır quiz sitelerinden scrape yapılmaz.

Doğal dil komutları `npm run bot -- run "<istek>"` ile çalışır (ör. "X kategorisini 500 soruya tamamla.", "X duplicate'lerini temizle."). Yeniden doğrulama: `npm run bot -- questions:revalidate --category <slug>`.

Akış:
1. `npm run bot -- categories:sync` (kategori yoksa uydurma, oluşturma).
2. `categories:set-context --category <slug> --sources "..."` ile onaylı varlık adları.
3. `knowledge:populate` (Wikidata) veya kaynak URL'li `knowledge:import`.
4. `questions:fill` / `questions:generate`. Üç mantıklı distractor yoksa soru üretilmez.
5. Raporda `approved`, `review`, `rejected`, `duplicate`, `remaining` değerlerini ver.

Kaynaksız, süresi geçmiş volatile veya modelin kendi bilgisinden türetilen fact production'a girmez. Veri `data/quizlora-bot.json` (git dışı, `QUIZLORA_DATA_FILE` ile değişir). `questions.knowledge_item_id` silinmez/keyfi değişmez. Yeni kaynak `src/sources/base.js` arayüzünü uygular ve provenance döndürür. Yeni soru türü kendi üretici/validator'ını getirir; `multiple_choice` bozulmaz.

## Doğrulama (bitirmeden önce)
1. `npm test`, `npm run validate`, `npm run build`. Başarısız kontrolü gizleme.
2. Oyun değişikliğinde: pozitif/negatif test, 365 günlük üretim testi (`test/daily-*.test.js`), UTC gece geçişi.
3. UI değişikliğinde `docs/collon-ui-check.md` listesini uygula; gerçek tarayıcıda mobil (320–390 px) ve masaüstü (1280 px), iki tema, klavye/dokunma, console hataları.
4. Hedef akışı baştan sona bir kez daha dene.

## Yayın ve rapor
- Git push ve Vercel yayını yalnız kullanıcı isteyince, doğrulanmış paket için yapılır; sonra canlı site kontrol edilir.
- Son rapor kısa olur: değişen dosyalar, çalıştırılan kontroller ve sonuçları, kalan gerçek sınırlamalar.
