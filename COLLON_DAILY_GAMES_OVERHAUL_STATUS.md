# Collon • Günlük oyunlar • 14 Aralık 2026

## Yerel sürüm ve test kaydı

Başlangıç ea9190e. 41 oyunun 41’i korundu. Birleştirme veya kaldırma yok. Yeni sayı araması eski Daily Roll sonuçlarını okuyabiliyor. One Up, Domino, Mayın Tarlası ve Number Path için yeni düzenleri 15 Aralık UTC ve sonrası tarihlerde sınayın. Sürüm canlıya gönderilmedi.

Aşağıdaki sıra kodda dailyOrder ile ayarlanır. Oyun adları referans bağlantılarıdır. Bunlar orijinal kaynak kodu veya bulmaca verisi değildir. [Referans geçmişi](docs/daily-visual-reference-audit.md). İncelenebilen sayfalarda örneğin Chainle'nin beş kısa turu, Amountle'ın anlık miktar tahmini, Nodes'un yüz boyaması ve Gerrymandle'ın bölge hedefi karşılaştırıldı. NYT, Britannica, Zip, Tango ve bazı JS tabanlı sayfalarda tam oyun gözlenemedi. Bu durumlarda depo notları ve ürün kıyasları kullanıldı.

[LinkedIn'in iki yıllık değerlendirmesi](https://www.linkedin.com/pulse/two-years-seven-games-countless-stories-connections-linkedin-news-mwyoe) Zip'i kendi portföyünde birinci gösteriyor. İlk sıralar küresel tanınırlık, kısa öğrenme süresi, dil bağımsızlığı ve paylaşılabilir sonuçlar ile seçildi. Sonraki sıralar içerik çeşitliliği, tekrar ve etkileşim yüküne dayanan editoryal seçimdir. Siteler arası karşılaştırılabilir trafik rakamı yok.

## Oyun bazında sonuçlar

Yerel Chromium, EN, 8 Ocak 2027 UTC test tarihi. 1280 ve 375 pikselde ayrı profiller. Her sonuçtan sonra sayfa yenilendi ve paylaşım paneli beklendi. Motorlardan çözüm alıp tarayıcıdaki gerçek kontrollerle oynayan testlerdir. Bazı tahta hamleleri doğrudan DOM tıklamasıdır. Gerçek oyuncu memnuniyeti, tüm kayıp dalları veya fiziksel cihaz sonuçları ölçülmedi. Mobil koşu son kontrast ve kişisel rekor düzeltmelerinden önceydi.

Son sütun, 1.825 günlük örneklemde gözlenen farklı anahtar sayısıdır. İki dilli anahtarlarda düşük olan değer gösterilir. Aynı öğenin farklı turlarda tekrarını dışlamaz. Motor ve Mevcut oyunları doğrulanır, yeni olgusal içerik üretilmez. Katalog ve Ortak kaynak kontrollü derleme, Sözlük ise onaylı kelime adayı kontrolüdür.

|Sıra|Oyun / referans|Karar|Oynanış, görünüm ve hareket|Masaüstü|Mobil|Üretici · farklı anahtar|
|---:|---|---|---|---|---|---|
|1|[Daily Five](https://www.nytimes.com/games/wordle/index.html)|REDESIGN|Harf baskısı, tahta ve klavye yan yana, son satır dönüşü|Çözüldü 1/6 deneme|Çözüldü 1/6 deneme|Mevcut · 736|
|2|[Number Path](https://zipgame.org/)|RECONSTRUCT|Kâğıt labirent, çatallı tek çözüm, iz animasyonu|Çözüldü|Çözüldü|Motor · 1825|
|3|[Mini Sudoku](https://www.minisudoku.games/)|REPAIR|Mürekkepli kareler, rakam tuşları ve çakışma işareti|Çözüldü|Çözüldü|Motor · 1825|
|4|[Daily Mines](https://minesweeper.online/)|REPAIR|Gömme hücreler, güvenli açılış ve bayrağı koruyan yayılma|Çözüldü 30/30 güvenli|Çözüldü 30/30 güvenli|Motor · 1821|
|5|[Daily Flag](https://www.flagle.io/)|REDESIGN|Numaralı posta pulları, açılan parçalar ve yön bilgisi|Çözüldü 1/6 deneme|Çözüldü 1/6 deneme|Mevcut · 175|
|6|[Queen Regions](https://www.playqueensgame.com/how-to-play)|REPAIR|Harfli mücevher bölgeleri, çatışma ve taş hareketi|Çözüldü|Çözüldü|Motor · 1825|
|7|[Daily Globe](https://globle-game.com/)|REPAIR|Gece atlası, en yakın tahmin ve sıcaklık cetveli|Çözüldü|Çözüldü|Mevcut · 175|
|8|[Daily Map](https://maptap.gg/)|REPAIR|Koordinat ağı, ince hareket ve kesik mesafe çizgisi|Bitti 294/5000|Bitti 294/5000|Mevcut · 1825|
|9|[Sun & Moon](https://tangounlimited.com/)|REPAIR|Gece göğü, işaretli kısıtlar ve simge dönüşü|Çözüldü|Çözüldü|Motor · 1825|
|10|[Word Weave](https://wafflegame.net/)|REPAIR|Harf karoları, eş harflere ücretsiz hamle ve dönüş|Çözüldü 9/15 hamle|Çözüldü 9/15 hamle|Mevcut · 1825|
|11|[Trivia Walk](https://www.britannica.com/games/tightrope)|REPAIR|Harfli cevap sırası, sonuç işaretleri ve sonraki adıma odak|Çözüldü 9/9|Çözüldü 9/9|Ortak · 1825|
|12|[More or Less](https://lessgames.com/moreless)|REPAIR|Karşılıklı skor, son adım ve cevap izi|Bitti 5/10|Bitti 5/10|Katalog · 1825|
|13|[Word Ladder](https://weavergame.org/tr)|REDESIGN|Dikey kelime basamakları, giriş odağı|Çözüldü|Çözüldü|Mevcut · 1825|
|14|[Daily Word Chain](https://chainle.io/)|REDESIGN|Bağlantı fişleri, beş adım ve doğru/yanlış izi|Bitti 0/5000|Bitti 0/5000|Mevcut · 1823|
|15|[Food Atlas](https://foodguessr.com/)|REDESIGN|Fotoğraflı menü, cevapta kaynak gösterimi|Çözüldü 3/3|Çözüldü 3/3|Katalog · 1824|
|16|[Daily Mystery](https://murdle.com/)|REPAIR|Dava notları, kayıtlı işaretler ve deneme sayacı|Çözüldü 1/3 deneme|Çözüldü 1/3 deneme|Motor · 1825|
|17|[Gradient Order](https://huedle.app/)|REPAIR|Renk şeritleri, uç işaretleri ve genişletilmiş tonlar|Çözüldü 3/3 kalan hak|Çözüldü 3/3 kalan hak|Motor · 1820|
|18|[Animal Tree](https://metazooa.com/)|REDESIGN|Doğa günlüğü, yeni tahmin üstte ve dallanma işaretleri|Çözüldü|Çözüldü|Katalog · 110|
|19|[Patchwork](https://www.patchesgame.com/)|REDESIGN|Dikişli alan dolgusu ve bölge numarası|Çözüldü|Çözüldü|Motor · 882|
|20|[Domino Logic](https://www.nytimes.com/games/pips)|RECONSTRUCT|Karışık taş dizisi ve yerleştirme geri bildirimi|Çözüldü|Çözüldü|Motor · 1825|
|21|[Clue Reveal](https://www.britannica.com/games/revealed)|REPAIR|Gazete kesiti, kalan puan ve açılan metin|Çözüldü 100/100|Çözüldü 100/100|Ortak · 1825|
|22|[Count the Jar](https://amountle.dev/)|REPAIR|Kavanoz sahnesi, yenilemede korunan süre|Bitti 66/100|Bitti 66/100|Motor · 1825|
|23|[Color Mix](https://colorfle.com/)|REPAIR|Yan yana karışım, canlı önizleme ve tekrar engeli|Çözüldü 1/6 deneme|Çözüldü 1/6 deneme|Motor · 669|
|24|[Food Faceoff](https://scrandle.com/)|REDESIGN|Menü tabakları ve işaretli seçim|Bitti 3/10|Bitti 3/10|Mevcut · 1825|
|25|[Daily Putt](https://putt.day/)|REPAIR|Golf sahası, sürükleme eşiği ve kare hızından bağımsız vuruş|Kaybedildi 8/8 vuruş|Kaybedildi 8/8 vuruş|Motor · 1825|
|26|[History Order](https://hisorty.app/)|REPAIR|Tarih şeridi, taşıma ve aynı sıralamaya tekrar hak harcamama|Çözüldü 1/3 kontrol|Çözüldü 1/3 kontrol|Mevcut · 1825|
|27|[Daily Roll](https://www.rngdle.com/)|RECONSTRUCT|17 adımda sayı arama, daralan sınırlar ve yönlü tahminler|Çözüldü 16/17 deneme|Çözüldü 16/17 deneme|Motor · 1808|
|28|[Fence the Field](https://enclose.horse/)|REPAIR|Çayır ve çitler, sıfır puanlı açık alan için onay|Çözüldü|Çözüldü|Motor · 1801|
|29|[Node Canvas](https://www.nodes-game.com/)|REDESIGN|Teknik çizim, numaralı noktalar, seçim iptali ve yüzey boyama|Çözüldü|Çözüldü|Motor · 1825|
|30|[Perception Five](https://perceptle.io/how-to-play/)|REPAIR|Algı laboratuvarı, adım izi ve cevabı göstermeyen kontrol|Bitti 45/100|Bitti 45/100|Motor · 1825|
|31|[Morse Word](https://morsle.fun/)|REPAIR|Sinyal paneli, çakışmayan ses ve görsel alfabe|Çözüldü 1/21 deneme|Çözüldü 1/21 deneme|Sözlük · 213|
|32|[Estimate Three](https://fermi.gg/)|REPAIR|Arşiv kâğıdı, yıl ekseni ve yuvarlamasız oran|Bitti 2.77×|Bitti 2.77×|Mevcut · 1825|
|33|[Word Trail](https://www.playwendgame.com/)|REPAIR|Ahşap harfler, satır kuralı ve geri alma|Çözüldü|Çözüldü|Sözlük · 1825|
|34|[Number Segments](https://oneuppuzzle.com/)|RECONSTRUCT|Karma uzunluklu sayı bölümleri ve klavye girişi|Çözüldü|Çözüldü|Motor · 1728|
|35|[Sum Break](https://www.playsumbreak.com/)|REPAIR|Hamle halkası, seçim iptali ve çıkmaz uyarısı|Çözüldü|Çözüldü|Motor · 1196|
|36|[Border Trace](https://reborder.app/)|REPAIR|Birleşik kara yüzeyi, gizli sınır ve kalem izi|Çözüldü 100/100|Çözüldü 100/100|Mevcut · 51|
|37|[Planet Scale](https://magnitudle.com/)|REPAIR|Yıldız sahnesi, kırpılmayan gezegen ölçeği|Bitti 89/500|Bitti 89/500|Mevcut · 1604|
|38|[Last Piece](https://takes.clevergoat.com/)|REPAIR|Satranç taşları, yasal hedefler ve çıkmaz işareti|Çözüldü|Çözüldü|Motor · 1760|
|39|[District Map](https://gerrymandle.com/)|REPAIR|Numaralı bölgeler ve doluluk sınırı|Çözüldü|Çözüldü|Motor · 1573|
|40|[Lawn Route](https://johalloran.dev/lawndle/)|REDESIGN|Şeritli çim ve hareketli biçme konumu|Çözüldü|Çözüldü|Motor · 631|
|41|[Daily Pairs](https://dailyorbs.com/)|REPAIR|Yörünge sütunları, eş seçimi ve basma vurgusu|Çözüldü|Çözüldü|Motor · 1825|

## Kanıt ve kalan işler

- npm test 159/159. npm run build ve içindeki validate geçti. Ayrı lint veya typecheck komutu yok. node scripts/factory.js verify ve simulate geçti. 1.825 gün içinde ardışık eş anahtar yok. Sayı aramasının 99.999 hedefi motor testinde tarandı.
- scripts/overhaul-play.js iki ayrı boş test profilinde 41/41 terminal sonuç, 41/41 yeniden açılış. scripts/overhaul-layout.js 492 dil ve genişlik kombinasyonu. Yalnızca http://127.0.0.1:3027 adresinde tek kullanımlık tarayıcı profiliyle çalıştırın. Testler o profilde site verisini temizleyebilir. Günlük sonuçlar tarayıcıda saklanır.
- Bağımsız incelemede tekrar denemede kaybolan rekor tespit edildi ve düzeltildi. Ayrıntılar docs/overhaul-ab.md, docs/overhaul-cd.md ve docs/overhaul-e.md. Yerel üretici elle çalışır. Otomatik zamanlama ve canlı dağıtım yok.
- Sonraki iş: her oyunun kayıp ve hatalı giriş yollarını, yenileme öncesi ara durumunu ve ekran okuyucu deneyimini ayrı regresyonlara bağla. Önceki üretici görevinin tüm havuzlar için yeni veri adaptörleri, Windows menüsü ve ayrı görsel kaynak incelemesi henüz bitmedi. Yeni paket yayımlamadan önce UTC başlangıçlarını ve bekleyen sürümleri kontrol et.
Ek doğrulama: scripts/overhaul-loss.js ile TR Daily Roll beşinci tahminde yenileme, 17/17 kayıp, sıfırlama ve 1/17 galibiyet doğrulandı. Windows menüsü Collon.cmd eklendi, açma/çıkış testi yapıldı. Elle quick all, weakest, logic ve Daily Roll çalıştı. Otomatik üretim yok. Sonraki iş listesinden Windows menüsü oluşturma maddesi kapandı. Son arayüz matrisinde 492/492 kontrol geçti.
