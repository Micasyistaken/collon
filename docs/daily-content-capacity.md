# Günlük oyunların içerik kapasitesi

Ölçüm: `node scripts/daily-content-capacity.mjs` (16 Aralık 2026 UTC'den itibaren 1.100 gün). Yalnız okur.


## Durum (15 Aralık 2026, yarıda)

Aşağıdaki tablolar değişiklikten ÖNCEKİ ölçümdür. O tarihten beri yapılanlar (hepsi 2026-12-16 UTC'den itibaren):

| Oyun | Önce | Şimdi |
|---|---:|---:|
| Patchwork | 65 | >1100 |
| Morse TR / EN | 165 / 452 | 603 / >1100 |
| Daily Roll | 279 | >1100 |
| Mix | 37 | 720 |
| One Up, Enclose | 186, 435 | >1100 |
| Border | 51 | ~210 (kaynakta uygun sınır bu kadar) |
| Daily Pairs | 46 | >1100 (252 grup, bir grup en az 42 gün dinlenir) |
| Globe | 175 | >1100 (ülke + başlangıç ipucu; ülke en az 120 gün dinlenir) |
| Flag | günde 3 rastgele bayrak, erken tekrar | 415 (bayrak en az 44 gün dinlenir) |
| Map | ülke ertesi gün dönebiliyordu | ülke en az 26 gün dinlenir |
| History Order | olay ertesi gün dönebiliyordu | olay en az 21 gün dinlenir |

Düzeltme: eski tabloda Flag günde tek bayrak gibi ölçülmüştü; oyun günde üç bayrak sorar. Chain zaten sıralı desteden seçiyor, sorunu havuzun küçüklüğü.

**Kalan (16.12.2026):** Planet Scale (44 nesne, havuz küçük), Animal Trivia (67 tür), Chain (94 farklı cevap), More or Less (sıralı deste), Word Weave (TR 454, EN 616 gün).
Yemekler için plan: Wikidata'da menşe ülkesi (P495) ve fotoğrafı (P18) olan yemekler; malzeme listesi için Wikibooks Cookbook; fotoğraf lisansı Commons'tan kayıt bazında. Wikidata sorgusu tek parça zaman aşımına uğruyor, sınıfları 350'lik gruplara böl.

- **İlk aynı gün:** tahtanın ya da soru setinin tamamı (sıra önemsiz) yeniden gelene kadar geçen gün. 🔴 <365, 🟡 365–730, 🟢 >730.
- **⚠:** set hiç aynı gelmiyor, ama içindeki tek tek içerikler (olay, ülke, hayvan) sık dönüyor. Oyuncu bunu da tekrar olarak görür.
- **Rastgele** seçim havuz bitmeden aynı içeriği geri getirebilir; **sıralı** seçim önce bütün havuzu dolaşır.
- Lisans sütunu kayıtlı bilgiyi özetler, bu ölçümde yeniden denetlenmedi.

## Günlük oyunlar

| Oyun | Dil | Kaynak | Seçim | İlk aynı gün | Tek içerik: ortanca ara, ≤7 günde dönen | Risk | Çözüm | İş | Lisans / köken |
|---|---|---|---|---:|---|---|---|---|---|
| Daily Pairs | TR | word-groups-v2.js, 96 grup | rastgele alan, sıralı grup | 46 | 16 gün, %2 | 🔴 | Grubu 96 → 250+; aynı grup en az 30 gün dinlensin | büyük (editoryal) | özgün editoryal |
| Daily Pairs | EN | word-groups-v2.js, 96 grup | rastgele alan, sıralı grup | 46 | 16 gün, %2 | 🔴 | Grubu 96 → 250+; aynı grup en az 30 gün dinlensin | büyük (editoryal) | özgün editoryal |
| Patchwork | TR+EN | üretici (bulmaca) | rastgele | 65 | – | 🔴 | Üreticinin ürettiği farklı tahtaları çevrimdışı sıraya diz | küçük | özgün |
| Food Face Off | TR+EN | daily-recipes-data.js, 107 tarif | dinlenmeli (17.12.2026) | >1100 | ortanca 11 gün, en az 9 | 🟢 | Günde 5 çift; yeni tarif eklenebilir | küçük | Wikibooks CC BY-SA, foto Commons |
| Morse | TR | daily-lexicon-v1.js | sıralı | 165 | – | 🔴 | Aynı sözlükten elenmiş kelime ekle (TR 207 → 800) | küçük | kelime listeleri |
| Flag | TR+EN | daily-world.json, 175 ülke | sıralı | 175 | – | 🔴 | 175 ülke sabit üst sınır; ipucu türünü döndür (bayrak, başkent, para birimi). Veri havuzda: 243 başkent, 222 para birimi | orta | ATTRIBUTIONS.md |
| Globe | TR+EN | daily-world.json, 175 ülke | sıralı | 175 | – | 🔴 | 175 ülke sabit üst sınır; ipucu türünü döndür (komşu, kıta, başkent) | orta | ATTRIBUTIONS.md |
| Food Atlas | TR+EN | daily-dishes-data.js, 240 yemek, 56 ülke | dinlenmeli (17.12.2026) | >1100 | ortanca 48 gün, en az 42 | 🟢 | – | – | Wikidata P495 (CC0), foto Commons |
| Daily Roll | TR+EN | üretici (bulmaca) | rastgele | 279 | – | 🔴 | Gizli sayı tekrarı oyuncuya görünmez; istenirse sıralı karışım | küçük | özgün |
| Morse | EN | daily-lexicon-v1.js | sıralı | 452 | – | 🟡 | Aynı sözlükten elenmiş kelime ekle (TR 207 → 800) | küçük | kelime listeleri |
| Word Weave | TR | daily-weave-v2.js | sıralı | 454 | – | 🟡 | Çevrimdışı yeni tahta üret, bankayı 800+ güne çıkar | orta | word-list MIT, TR kök listesi |
| Word Weave | EN | daily-weave-v2.js | sıralı | 616 | – | 🟡 | Çevrimdışı yeni tahta üret, bankayı 800+ güne çıkar | orta | word-list MIT, TR kök listesi |
| Chain | TR | daily-chain.js, 102 ipucu | dinlenmeli (17.12.2026) | >1100 | aynı cevap ortanca 18 gün, en az 13 | 🟢 | İpucu 102 → 300 | orta | özgün editoryal |
| Chain | EN | daily-chain.js, 102 ipucu | dinlenmeli (17.12.2026) | >1100 | aynı cevap ortanca 18 gün, en az 13 | 🟢 | İpucu 102 → 300 | orta | özgün editoryal |
| Map | TR+EN | daily-world.json, 175 ülke | rastgele | >1100 | 24 gün, %19 | 🟢 ⚠ | Sıralı deste (aynı ülke 35 gün dinlenir) | küçük | ATTRIBUTIONS.md |
| History Order | TR+EN | daily-history-data.js, 201 olay | rastgele | >1100 | 21 gün, %22 | 🟢 ⚠ | Sıralı deste (aynı olay ~33 gün dinlenir); sonra botun 450 olay kaydından genişlet | küçük + orta | Wikidata CC0 |
| Animal Trivia | TR+EN | daily-animals-data.js, 67 tür | dinlenmeli (17.12.2026) | >1100 | ortanca 11 gün, en az 6 | 🟢 ⚠ | Tür 67 → 150+ (GBIF) | orta | GBIF / Commons |
| More or Less | TR+EN | resmî ülke ölçümleri | rastgele | >1100 | 24 gün, %14 | 🟢 ⚠ | Sıralı deste, yeni resmî gösterge | orta | ATTRIBUTIONS.md |
| Five | EN | daily-lexicon-v1.js | sıralı | 736 | – | 🟢 | Gerek yok |  | kelime listeleri, ATTRIBUTIONS.md |
| Last Piece | TR+EN | üretici (bulmaca) | rastgele | 743 | – | 🟢 | Gerek yok |  | özgün |
| Five | TR | daily-lexicon-v1.js | sıralı | 787 | – | 🟢 | Gerek yok |  | kelime listeleri, ATTRIBUTIONS.md |
| Mines | TR+EN | üretici (bulmaca) | rastgele | 980 | – | 🟢 | Gerek yok |  | özgün |
| Ladder | TR | daily-lexicon-v1.js | sıralı | >1100 | – | 🟢 | Gerek yok |  | kelime listeleri |
| Ladder | EN | daily-lexicon-v1.js | sıralı | >1100 | – | 🟢 | Gerek yok |  | kelime listeleri |
| Jar | TR+EN | üretici (bulmaca) | rastgele | >1100 | – | 🟢 | Gerek yok |  | özgün |
| Gradient | TR+EN | üretici (bulmaca) | rastgele | >1100 | – | 🟢 | Gerek yok |  | özgün |
| Mini Sudoku | TR+EN | üretici (bulmaca) | rastgele | >1100 | – | 🟢 | Gerek yok |  | özgün |
| Trivia Walk | TR+EN | question-pool.json | sıralı deste | >1100 | 91 gün, %12 | 🟢 | Gerek yok |  | Wikidata CC0, mledoze ODbL |

## Geliştiriliyor bölümü

| Oyun | Dil | Kaynak | Seçim | İlk aynı gün | Tek içerik: ortanca ara, ≤7 günde dönen | Risk | Çözüm | İş | Lisans / köken |
|---|---|---|---|---:|---|---|---|---|---|
| Mix | TR+EN | üretici (bulmaca) | rastgele | 37 | – | 🔴 | Renk ve karışım sayısını artır, sıralı deste | küçük | özgün |
| Border | TR+EN | 51 sınır | sıralı | 51 | – | 🔴 | Sınır verisinden uygun tüm çiftleri tara (51 → ölçülecek), sonra yön değiştir | orta | ATTRIBUTIONS.md |
| One Up | TR+EN | üretici (bulmaca) | rastgele | 186 | – | 🔴 | Farklı tahtaları çevrimdışı sıraya diz | küçük | özgün |
| Enclose | TR+EN | üretici (bulmaca) | rastgele | 435 | – | 🟡 | Farklı tahtaları çevrimdışı sıraya diz | küçük | özgün |
| Planet Scale | TR+EN | daily-scale-data.js, 44 nesne | dinlenmeli (17.12.2026) | >1100 | aynı ikili en az 26 gün; tek nesne ortanca 4 gün | 🟢 ⚠ | Nesne 44 → 120 (Wikidata ölçüsü + Commons) | orta | NOAA, NASA, Wikidata; foto Commons |
| Wend | TR | üretici + sözlük | rastgele | >1100 | – | 🟢 | Gerek yok |  | kelime listeleri |
| Wend | EN | üretici + sözlük | rastgele | >1100 | – | 🟢 | Gerek yok |  | kelime listeleri |
| Mystery | TR | üretici | rastgele | >1100 | – | 🟢 | Gerek yok |  | özgün |
| Mystery | EN | üretici | rastgele | >1100 | – | 🟢 | Gerek yok |  | özgün |
| Perception | TR+EN | üretici (bulmaca) | rastgele | >1100 | – | 🟢 | Gerek yok |  | özgün |
| Tango | TR+EN | üretici (bulmaca) | rastgele | >1100 | – | 🟢 | Gerek yok |  | özgün |
| Daily Putt | TR+EN | üretici (bulmaca) | rastgele | >1100 | – | 🟢 | Gerek yok |  | özgün |
| Revealed | TR+EN | question-pool.json | sıralı deste | >1100 | – | 🟢 | Gerek yok |  | Wikidata CC0, mledoze ODbL |

Emekli oyunlar (path, queens, domino, nodes, estimate, districts, lawn) ve günlük olmayan Sayı Birleştir tabloya alınmadı.

## Bilgi havuzundan kullanılabilecek kayıtlar

9.962 kaydın çoğu kişi bilgisi (doğum, vatandaşlık, spor mevkii). Günlük oyunlara uyanlar: olay yılı 450, gerçekleştiği yer 264, başkent 243, para birimi 222. Yemek, hayvan, ölçü ve kelime oyunları için kaynaklı yeni çekim gerekir; model bilgisiyle doldurulmaz.
