# Kredi tasarrufu: her yapay zekâ ajanı için zorunlu

Claude, Codex, Cursor ya da başka bir ajan: bu sitede çalışırken aşağıdakilere uy.

## Okuma
- Önce `AGENTS.md`, sonra yalnız işin gerektirdiği dosya. Depoyu baştan sona tarama.
- Kodu `rg`/`grep -n` ile bul, yalnız ilgili satır aralığını oku.
- `dist/index.html` (447 KB, 4.000+ satır): asla bütün okuma; satırı ara, çevresini oku.
- `COLLON_GAME_BRIEF_TR.md`: yalnız sondaki gerçekleşme kaydını oku.
- Şu dosyaları hiç açma, gerekirse yalnız ara:
  - `data/` (soru botu verisi, 1,2 GB)
  - `node_modules/`, `.git/`
  - `dist/question-pool.json` (1,8 MB)
  - `dist/assets/i18n-en.js` (737 KB, tek satır)
  - `dist/assets/daily-allowed-words.json`, `dist/assets/daily-atlas-detail.json`
  - `dist/assets/alphabet-tr.js`, `alphabet-en.js`, `daily-popular*.js` (kelime ve görüntülenme verisi)
  - `scripts/popular3/all-time.jsonl`, `scripts/alphabet/raw-*.json`, `scripts/i18n-translation-cache.json` (indirme önbellekleri)
  - `artifacts/`, `.playwright-cli/`, `.impeccable/`, kökteki `*.png` (eski ekran görüntüleri)
- Görsel (ekran görüntüsü) okumak pahalıdır. Önce metinle kontrol et; görsele yalnız tasarım değiştiyse bak.

## Test ve kontrol
- Düzeltirken yalnız ilgili test dosyasını çalıştır: `node --test test/<dosya>.test.js`.
- `npm test`, `npm run validate`, `npm run build` yayından önce bir kez.
- Tarayıcı kontrolü yalnız arayüz değiştiyse ve yalnız ilgili oyun için: `ONLY=<oyun> node scripts/games-check/v3.cjs` ya da o oyunun kendi betiği. `v3.cjs` ve `all.cjs` bütün oyunları 8 kez açar; 10 dakikadan uzun sürer.
- Dosya değişmediyse geçmiş kontrolü yeniden çalıştırma.
- Komut çıktısını kısalt (`| tail -5`, `grep FAIL`); uzun günlükleri okuma.

## Çalışma biçimi
- Alt ajan, derin araştırma, çoklu oturum yok; kullanıcı açıkça isterse olur.
- Düzeltmeleri topla, sonunda bir kez yayınla.
- İnternetten veri çekmen gerekiyorsa önce küçük bir örnekle dene, sonra bütününü çek.
- Rapor kısa olsun: ne değişti, hangi kontrol geçti, ne kaldı. Günlük yapıştırma.
- Brief notları kısa olsun; uzun açıklama yazma.

## Senin için ipuçları
- İsteklerini tek mesajda topla. Parça parça yazmak her seferinde yeniden okuma demek.
- İlgisiz bir iş için yeni sohbet aç. Uzun sohbet her mesajda daha çok kredi yer.
- Oyunun ya da sayfanın adını ver ("Word Ladder", "Modlar sekmesi"). Ajan aramakla vakit harcamaz.
- Küçük metin veya renk değişikliği için daha ucuz bir model (ör. Sonnet, Haiku) yeterli.
- Küçük değişiklikte ekran görüntüsü ve tam kontrol isteme. "Yalnız ilgili testi çalıştır" de.
