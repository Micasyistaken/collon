# Collon günlük oyun ölçümü

14 Aralık 2026 UTC başlangıçlı 1.825 günlük örneklem. Son sütun, gözlenen farklı içerik sayısını gösterir. Bu sayı, ardışık günlerde tekrarsızlık veya her düzenin insan tarafından çözüldüğü anlamına gelmez. EN/TR sırası kullanıldı. Üretilen oyunlarda sabit kayıt adedi yerine üretim yöntemi veya gözlenen düzen adedi verildi. Tüm oyunlarda ortak sonuç, paylaşma, haftalık ilerleme ve sonraki oyun bağlantısı bulunur.

| Oyun | Eski → yeni kaynak veya yöntem | Farklı örnek |
|---|---|---:|
| Five | 90/103 → 736/787 kelime | 736/787 |
| Chain | 36/36 → 102/102 ipucu, 5 tur ve eş anlamlı yanıtlar | 1823/1823 |
| Ladder | 10/10 → 3500/3500 en kısa yol (editoryal sözlükte) | 1825/1825 |
| Weave | 1/2 → 1850/1850 farklı çözüm | 1825/1825 |
| Morse | 8/8 → 367/207 kelime | 367/207 |
| Wend | 30/42 → 367/341 kelime, satır yönü | 1825/1825 |
| Mystery | 3 → 7 kişi, 3 → 6 nesne ve oda, sıralı seçim | 1825/1825 |
| Orbs | 12 işlem → günde 80 farklı sonuçtan dört eşleşme | 1825/1825 |
| Flag | 175 bölge, sabit karışık sıra ve ad desteği | 175 |
| Globe | 175 bölge, aynı gün Flag ile farklı hedef | 175 |
| Map | 175 ülke, beşli tur | 1825 |
| Food Duel | 24 tarif, on karşılaştırma | 1825 |
| Estimate | 16 → 237 kaynak bağlantılı olay | 1825 |
| Perception | Beş ölçüm, kayıt kontrolü | 1825 |
| Jar | 46 olası adet, beş tur | 1825 |
| Gradient | Dokuz renk sırası, kalan hak özeti | 1820 |
| Mix | 6 → 10 renk | 669 |
| Enclose | 1 → 9 başlangıç konumu | 1801 |
| Path | 8 yönelimden farklı tam yollara | 1569 |
| Queens | 6×6, tek çözüm kontrolü | 1825 |
| Tango | Üretilen tahta, tek çözüm kontrolü | 1825 |
| History | 266 kayıt, 6 farklı yıl | 1825 |
| Border | 11 aday → 51 kullanılabilir sınır | 51 |
| Food Atlas | 8 → 15 CC0 fotoğraf, 2.730 sıralı üçlü | 1825 |
| One Up | Bağımsız blok seçimleri ve ipuçları | 1810 |
| Putt | 8 düzen → değişken başlangıç ve hedef | 1825 |
| Mines | 36 hücre, 6 mayın, ilk hücre 0 varsayıldı | 1825 |
| Mini Sudoku | 6×6, karışık başlangıç maskesi | 1825 |
| Merge | Ters bölme, değişken komşu seçimi | 1196 |
| Domino | 7 günlük döngüden karışık taşlara | 1825 |
| Patches | 3 → 882 sırasız alan ve şekil kümesi | 882 |
| Captures | 272 üç taşlı başlangıç → 4–6 taşlı düzenler | 1760 |
| Lawn | 87 iki göletli düzen → 2–4 gölet | 631 |
| Trivia Walk | 4.650 → 3.600 etkin kayıt, bir haftalık tekrar koruması | 1825 |
| Revealed | Aynı 3.600 etkin kayıt, dönüşümlü kategoriler | 1825 |
| RNG | 99999 olası sayı | 1808 |
| Nodes | 17 nokta düzeninden bağımsız koordinatlara | 1825 |
| Magnitude | 8 gezegen, beş hedef | 1604 |
| Districts | 938 → 1573 seçmen dağılımı | 1573 |
| Animals | 12 → 67 tür, her gün 12 alfabetik seçenek | 67 |
| MoreLess | 8 gezegen, iki ölçüt, 10 karşılaştırma | 1825 |

İlk ölçümde Food Atlas 5, Patches 4, Merge 2, Lawn 2, Mix ve Mines birer ardışık tekrar verdi. Sabit UTC günleri arasındaki çakışmalar yeniden örneklendikten sonra ölçülen anahtarlarda ardışık tekrar 0 oldu. Anahtarlar oyun bazında farklıdır. Örneğin Patches alan ve şekil kümesini, Food Atlas cevap sırasını, Mix hedef rengi ölçer. Farklı sıralar farklı soru anlamına gelmez.

Trivia Walk 16.425 seçimde 3.422 farklı kayıt kullandı. Günde üçer kolay, orta ve zor soru seçildi. Havuzda sırasıyla 355, 2.081 ve 1.164 kayıt var. 23 kategoride seçim sayısı 359 ile 1.772 arasında. Spor, tarih ve coğrafya ağırlığı devam ediyor. Önceki seçim yönteminde 365 günün 344’ünde bir önceki günden soru vardı. Son simülasyonda tekil sorular arası en az yedi günlük mesafe doğrulandı.

14 Aralık 2026 UTC öncesinde kullanılan 4.650 kaydın kaynak ve doğru seçenekleri yerel doğrulanmış bilgi kayıtlarıyla eşleşti. 81 aynı kaynak ve aynı özellik tekrarı ve 969 tarihsiz vatandaşlık veya mevki kaydı yeni günlük seçimin dışında tutuldu. Bu 969 kaydın yanlış olduğu iddia edilmiyor. Birden fazla yanıt olasılığı için editoryal değerlendirme gerekiyor. Genel soru havuzundan kayıt silinmedi.

Food Atlas için 7 yeni mutfak eşleşmesinin turizm kaynakları ve Commons lisansları [veri dosyasında](../dist/assets/daily-extra-c-food.json). Fotoğraflar yerel, CC0 ve SHA-256 kontrollü. `node scripts/daily-cuisine.mjs` kayıtları sınar. `--fetch` sadece inceleme alanına yazar. 2.730 sıralı tur 15 farklı yemeğe dayanır. 14 Aralık 2026 öncesindeki 8 yemeklik seçim korunur. Animal Tree'de [GBIF kaynak ve lisansı](daily-extra-e-sources.md) ile 55 tür eklendi.

Kaynak ve lisans bilgileri [oyun belgelerinde](daily-games.md) ve [E grubu kayıtlarında](daily-extra-e-sources.md). Açık veri havuzu 4400 Wikidata ve 250 mledoze/countries kaydı içerir. Yeni olgusal soru eklenmedi. Kelime listeleri Collon için oluşturuldu. Soru ve çeviri kontrolleri biçimsel olup gerçeklerin bağımsız editoryal doğrulaması değildir. Ölçüm için `node scripts/daily-capacity.mjs 1825` çalıştırılır.
