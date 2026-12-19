# Collon — Ajan Protokolü

Collon (eski Quizlora) günlük oyun ve quiz sitesidir. Canlı: collon.vercel.app.
Kodda, veri anahtarlarında ve bot yolunda geçen `quizlora` adları uyumluluk için korunur; görünen ürün adı Collon'dur.

## Kaynak gerçekler
- `PRODUCT.md`: ürün amacı, kitle, ürün iddiaları.
- `DESIGN.md`: görsel sistemin tek otoritesi (renk, tipografi, boşluk, kontroller, iki tema).
- `COLLON_GAME_BRIEF_TR.md` tamamlanan işleri ve kalan görevleri tutar. Yalnız son gerçekleşme kaydını oku. Ürün veya oyun değiştiğinde bitiş kaydını kısaca güncelle.
- Uygulama: `dist/index.html`, `dist/assets/` (oyun motorları `daily-*`), veri: `dist/question-pool.json`.

## Kalıcı kredi tasarrufu protokolü
Her görevde varsayılan olarak uygula. Tasarrufu gereksiz okumaları, tekrarları ve çıktıyı azaltarak sağla. Doğruluk, güvenlik, erişilebilirlik ve veri bütünlüğü kontrollerini zayıflatma.

### Okuma
- Önce `AGENTS.md` dosyasını oku. Ardından yalnız ilgili dosyaları ve bağımlılıkları incele. Depoyu baştan sona tarama. Aynı oturumda değişmeyen bilgiyi tekrar toplama.
- `rg -n` veya `grep -n` ile ara, yalnız ilgili satırları ve gerekiyorsa eşleşmenin kısa çevresini oku. `dist/index.html` dosyasını asla bütünüyle okuma. Düzenlemeden önce rotanın hangi modülü yüklediğini, sürüm ve tarih koşullarını doğrula.
- Şunları doğrudan açma veya bağlama dökme. Gerekirse yalnız hedefli arama yap, veri denetiminde mevcut doğrulayıcının özetini kullan.
  - `data/`, `node_modules/`, `.git/`, `artifacts/`, `.playwright-cli/`, `.impeccable/`, kökteki `*.png`
  - `dist/question-pool.json`, `dist/assets/i18n-en.js`, `dist/assets/daily-allowed-words.json`, `dist/assets/daily-atlas-detail.json`, `dist/assets/alphabet-tr.js`, `dist/assets/alphabet-en.js`, `dist/assets/daily-popular*.js`
  - `scripts/popular3/all-time.jsonl`, `scripts/alphabet/raw-*.json`, `scripts/i18n-translation-cache.json`
- Önce metin, DOM ve ölçümlerle kontrol et. Yalnız tasarım değiştiğinde ilgili ekranın güncel görüntüsünü incele.

### Çalışma
- Kullanıcı açıkça istemedikçe alt ajan, derin araştırma veya paralel oturum kullanma. Yalnız gerekli araç ve becerileri seç. Dış veri aktarımında önce küçük bir örneğin biçimini, kaynağını, lisansını ve doğruluğunu kontrol et.
- İlgisiz dosyalara dokunma. Yetki kapsamındaki olağan adımlarda devam onayı isteme. Gerçek bir karar veya eksik yetki varsa sor.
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

## Değişikliğe göre doğrulama
1. Geliştirme sırasında yalnız etkilenen testleri çalıştır (`node --test test/<dosya>.test.js`). Paylaşılan kod değiştiğinde doğrudan etkilenen akışları da kapsa. Yalnız belge değiştiğinde içerik ve diff kontrolü yeterlidir.
2. Oyun değişikliğinde ilgili pozitif ve negatif senaryoları, 365 günlük üretimi ve UTC gece geçişini doğrula. Hedef akışın baştan sona kontrolünü ilgili teste dahil et.
3. Yalnız arayüz veya kullanıcı etkileşimi değiştiğinde `docs/collon-ui-check.md` listesini uygula. Etkilenen oyun veya ekranı gerçek tarayıcıda mobil (320–390 px) ve masaüstünde (1280 px), iki temada, klavye, dokunma, odak ve konsol hataları açısından kontrol et.
4. Oyuna özel tarayıcı testini tercih et. `v3.cjs` ve `all.cjs` asla filtresiz çalıştırılmaz. Önce oyun kimliğinin betikte desteklendiğini doğrula. PowerShell örneği: `$env:ONLY='mini-sudoku'; try { node scripts/games-check/v3.cjs } finally { Remove-Item Env:ONLY }`. Sıfır test çalışmasını başarı sayma.
5. Aynı dosyalar, bağımlılıklar, veri ve ortam için geçerli başarılı kontrolü tekrarlama. Düzeltmeden sonra başarısız ve değişiklikten etkilenen kontrolleri yeniden çalıştır. Komutun çıkış kodunu ve test sayılarını koru. Çıktıyı son birkaç satır ve hata özetiyle sınırla, yalnız hata varsa ilgili ayrıntıyı incele.

## Yayın ve rapor
- Düzeltmeleri birleştir. Yalnız yayın öncesinde son paket için `npm test` ve `npm run build` komutlarını birer kez çalıştır. Build zaten `npm run validate` çalıştırıyor. Zincir değişirse doğrulamayı ayrıca bir kez çalıştır. Hata varsa yayını durdur, düzelt ve etkilenen kontrolleri yenile.
- Git push ve Vercel yayını yalnız kullanıcı isteyince yapılır. Doğrulanmış paketi tek seferde yayınla ve canlıda değişen akışı kontrol et.
- Kısaca neyin değiştiğini, hangi kontrollerin geçtiğini, başarısız veya doğrulanamayan noktaları ve kalan işi bildir. Ham log paylaşma.
