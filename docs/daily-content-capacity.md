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

**Kalan:** Food Face Off (24 tarif), Food Atlas (18 yemek), Planet Scale (44 nesne, günde 10 kullanılıyor), Animal Trivia (110 tür), Chain (~94 ipucu), More or Less (sıralı deste), Word Weave (TR 454, EN 616 gün).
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
| Food Face Off | TR+EN | daily-extra-a-data.js, 24 tarif | rastgele | 99 | 1 gün, %100 | 🔴 | 24 tariften her gün 20si kullanılıyor. Kaynaklı tarif 24 → 150+, günde 10 yerine 5 tur, sıralı deste | büyük | özgün tarif; foto Commons, kayıt bazında |
| Morse | TR | daily-lexicon-v1.js | sıralı | 165 | – | 🔴 | Aynı sözlükten elenmiş kelime ekle (TR 207 → 800) | küçük | kelime listeleri |
| Flag | TR+EN | daily-world.json, 175 ülke | sıralı | 175 | – | 🔴 | 175 ülke sabit üst sınır; ipucu türünü döndür (bayrak, başkent, para birimi). Veri havuzda: 243 başkent, 222 para birimi | orta | ATTRIBUTIONS.md |
| Globe | TR+EN | daily-world.json, 175 ülke | sıralı | 175 | – | 🔴 | 175 ülke sabit üst sınır; ipucu türünü döndür (komşu, kıta, başkent) | orta | ATTRIBUTIONS.md |
| Food Atlas | TR+EN | daily-extra-c-food.json + sürüm, 18 yemek | 3 sıralı + 2 rastgele | 186 | 3 gün, %90 | 🔴 | Wikidata menşe ülkesi + CC0 Commons foto ile 18 → 100+ yemek, sıralı deste | büyük | CC0 foto, kaynak URL |
| Daily Roll | TR+EN | üretici (bulmaca) | rastgele | 279 | – | 🔴 | Gizli sayı tekrarı oyuncuya görünmez; istenirse sıralı karışım | küçük | özgün |
| Morse | EN | daily-lexicon-v1.js | sıralı | 452 | – | 🟡 | Aynı sözlükten elenmiş kelime ekle (TR 207 → 800) | küçük | kelime listeleri |
| Word Weave | TR | daily-weave-v2.js | sıralı | 454 | – | 🟡 | Çevrimdışı yeni tahta üret, bankayı 800+ güne çıkar | orta | word-list MIT, TR kök listesi |
| Word Weave | EN | daily-weave-v2.js | sıralı | 616 | – | 🟡 | Çevrimdışı yeni tahta üret, bankayı 800+ güne çıkar | orta | word-list MIT, TR kök listesi |
| Chain | TR | daily-chain.js | rastgele | >1100 | 19 gün, %5 | 🟢 ⚠ | Sıralı deste, ipucu ~94 → 300 | küçük + orta | özgün editoryal |
| Chain | EN | daily-chain.js | rastgele | >1100 | 19 gün, %6 | 🟢 ⚠ | Sıralı deste, ipucu ~94 → 300 | küçük + orta | özgün editoryal |
| Map | TR+EN | daily-world.json, 175 ülke | rastgele | >1100 | 24 gün, %19 | 🟢 ⚠ | Sıralı deste (aynı ülke 35 gün dinlenir) | küçük | ATTRIBUTIONS.md |
| History Order | TR+EN | daily-history-data.js, 201 olay | rastgele | >1100 | 21 gün, %22 | 🟢 ⚠ | Sıralı deste (aynı olay ~33 gün dinlenir); sonra botun 450 olay kaydından genişlet | küçük + orta | Wikidata CC0 |
| Animal Trivia | TR+EN | daily-animals-data.js, 110 tür | ana soru sıralı, şıklar rastgele | >1100 | 27 gün, %16 | 🟢 ⚠ | Şıklarda da dinlenme süresi; tür 110 → 250 (GBIF) | orta | GBIF / Commons |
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
| Planet Scale | TR+EN | daily-scale-data.js, 44 nesne | rastgele | >1100 | 27 gün, %17 | 🟢 ⚠ | Sıralı deste; nesne 44 → 120 (Wikidata ölçüsü + Commons) | orta | NOAA, NASA, Wikidata; foto Commons |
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
