# Kullanıcı geri bildirimi · 16 Aralık 2026 (uygulanacak iş listesi)

Kaynak: kullanıcının 16 Aralık mesajı. Genel kurallar AGENTS.md'deki gibi: EN/TR, iki tema, UTC'ye deterministik, eski kayıtları silme, şema değişince sürümle ve ertesi UTC gününden başlat, test + validate + build + Playwright (TR/EN, 320/1280, açık/koyu, fare/klavye/dokunma). Kredi tasarruflu çalış. Her paket testleri geçince Vercel'e yayınla (kullanıcı Vercel yayınını onayladı; GitHub push yok).

Telif sınırı: Başka sitelerin oyunları yalnız fikir ve kullanılabilirlik referansıdır. Onların görsellerini, renk paletini birebir, logosunu, kodunu, verisini kopyalama; Collon DESIGN.md içinde özgün, daha anlaşılır ve göz alıcı tasarım yap. Harita sınırları için Google Maps verisi KULLANILAMAZ (lisans); Natural Earth 1:10m/1:50m (kamu malı) veya eşdeğer açık lisanslı detaylı sınırlar kullan.

## 0. Tüm mini oyunlar (ortak)
- Oyuna tıklayınca önce tanıtım ekranı: oyunu anlatan kısa metin (EN/TR) + altında oynanışı gösteren küçük, döngülü animasyon (GIF benzeri; CSS/SVG/JS ile, hafif; reduced-motion'da statik kare). "Oyna" butonuyla oyuna geçilir. Bugün zaten başlanmış/bitmiş oyunda tekrar göstermeye gerek yok (ilk ziyaret ve "Nasıl oynanır" butonuyla tekrar açılabilir).

## Dokunulmayacaklar
Daily Five, Daily Pairs, Food Face Off, Daily Mystery, Clue Reveal, Fence the Field (Fast Field), Word Tree/Trail, Number Segments.

## 1. Mini Sudoku
- 9×9, rakamlar 1–9, üç seviyede de. Hücreler belirgin şekilde büyük.
- Kolay/Orta/Zor gerçek zorluk farkı (ipucu sayısı + gerekli çözüm teknikleri), tek çözüm garantisi.
- Arayüzü baştan iyileştir (3×3 kutu çizgileri, seçili satır/sütun/kutu vurgusu, aynı rakam vurgusu, büyük rakam tuşları, silme, klavye).

## 2. Daily Mines
- Üç seviyede tahta belirgin şekilde büyük; Kolay az, Orta ortalama, Zor çok mayın.
- Masaüstünde sağ tık = bayrak; mobilde basılı tutma = bayrak, kısa dokunma = aç. Bayrak modu tuşu kalsın, içinde bayrak ikonu olan belirgin bir toggle olsun. Sağ tıkta tarayıcı menüsü açılmasın.

## 3. Daily Flag
- Arayüzü tasarım olarak iyileştir (mantık aynı).

## 4. Daily Globe
- Yakınlaştırdıktan sonra sol tık basılı sürükleme ile kaydırma çalışmıyor: düzelt (pointer events, touch-action, sürükle/tıkla ayrımı).
- Arayüz baştan: sade, anlaşılır, göz alıcı. Alttaki anlaşılmayan yazıları kaldır/yeniden düzenle.
- Detaylı, doğru ülke sınırları; okyanus/kara renkleri belirgin ve doğal (tek düze mavi değil).

## 5. Daily Map
- Globe'daki harita iyileştirmeleri aynen. Haritadan bağımsız ızgara çizgileri/kareleri kaldır. Detaylı sınırlar. Süre sınırını kaldır.

## 6. Word Weave
- Zorluk seçimi: Kolay / Orta / Zor. Mevcut 7×7 = Orta. Kolay: daha kısa kelimeler (5×5, yetişkin için makul, çok çocukça değil). Zor: daha çok kelime/harf (ör. 9×9 veya daha fazla kelime). Her seviye için banka + 365 gün testi.

## 7. Trivia Walk
- Arayüzü iyileştir. Soru çeşitliliği: genel kültür ağırlıklı (bilim, coğrafya, sanat, spor, doğa, gündelik bilgi); tarih de olsun ama baskın olmasın. Çok zor/niş sorular azaltılsın. Kaynaklı sorular.

## 8. More or Less (YENİDEN)
- Nüfus yerine POPÜLERLİK: iki rastgele kavram (ör. Spagetti vs Donald Trump, League of Legends vs Tost), "ikincisi daha mı popüler / daha mı az" zinciri. Çok geniş ve çeşitli kavram havuzu (yemek, kişi, oyun, marka, hayvan, film, şehir, nesne...).
- Veri: Wikimedia Pageviews API (açık, ücretsiz) ile aynı dönem (ör. son 12 ay, tüm dillerin ya da en.wikipedia + tr.wikipedia toplamı) görüntülenme sayısı. Oyunda açıkça "Popülerlik: son 12 ayda Wikipedia görüntülenme" yaz; Google arama hacmi diye SUNMA. Sayı ve kaynak linki sonuçta gösterilir. Veri çevrimdışı çekilip dosyaya yazılır, tarih ve provenance ile.
- Eski nüfus oyununu "Geliştiriliyor" sekmesine küçük bir "Nüfus karşılaştırma" oyunu olarak taşı.

## 9. Word Ladder
- Değiştirilen her harf, hedefle eşleştiği sürece yeşil kalsın (yalnız son değişen değil): her satırda, hedef kelimeyle aynı konumda aynı olan harfleri yeşil göster.
- Hedef kelime en üstte, aynı boyutta kutucuklar halinde, "Hedef" olduğu belli olacak şekilde (etiket/çerçeve) diğer satırlardan ayrı.

## 10. Daily Word Chain
- Her kelime için 3 deneme hakkı.
- Cevap gösterimi: verilen iki kelimenin kutucukları animasyonla birleşir (kelimeler kalır), altında cevap aynı kutucuk stilinde belirir. Doğruysa yeşil + ufak, abartısız patlama; yanlışsa kırmızı. "Answer: ship" düz metni kalksın.

## 11. Food Atlas
- Soru ve cevap HER ZAMAN görseldeki yemeğe bağlı olsun: "Bu yemek hangisi?" veya "Bu yemek hangi ülkenin?" Görselden bağımsız soru ("Japonya'nın yemeği hangisi" + alakasız görsel) olmasın. Tüm günleri doğrulayan test.

## 12. Gradient Order
- Daha çok renk, tonlar birbirine daha yakın, daha zor.

## 13. Animal Trivia
- Arayüz ve tasarımı geliştir.

## 14. Patchwork
- Döndürme ve aynalama YOK. Parçalar verildiği yönde yerleştirilir; tahta verilen parçalarla tam doldurulabilir olsun (çözüm garantisi, test).
- Üstteki tepsiden sürükle-bırak (fare + dokunma), sürüklerken önizleme, yerleştirme/seçim animasyonları. Yerleştirilen parça sürüklenip tepsiye geri bırakılarak çıkarılabilir. Tamamlanınca bitiş animasyonu.

## 15. Count the Jar
- 5 tur kalsın, süre sınırı kalksın.
- Toplar gösterildikten sonra yakın bir referans sayı ver (ör. 32 top → 25) ve sor: "25'ten fazla mıydı, az mıydı?" Fazla/Az seçimi.
- Siyah alan ekranın ortasında ana öğe; cevap butonları altında. Arayüzü güzelleştir.

## 16. History Order
- Arayüzü geliştir. İçerik: yalnız savaş değil, tarihin en bilinen büyük olayları (genel kültür seviyesinde, çok niş olmayan), her gün değişecek kadar geniş havuz, kaynaklı tarihler.
- Sıralama sürükle-bırak ile (fare + dokunma + klavye erişilebilir alternatif); yukarı/aşağı ok kutuları kaldırılsın.

## 17. Daily Roll
- Siteden tamamen kaldır (menü, liste, arama, öneri, toplamlar). Eski istatistik kayıtlarını silme.

## 18. Morse Word
- Sabit, yüksekçe (ama aşırı olmayan) hız. Hız kaydırıcısı kalksın; yalnız ses ayarı.
- Mors alfabesi tablosu kenarda görünür olsun.
- Tahmin hakkı 4. Her yanlıştan sonra hızı bir kademe düşürme hakkı (1. yanlış → biraz yavaş, 2. → daha yavaş, 3. → daha da yavaş); 4. yanlışta oyun biter.

## 19. Last Piece
- Teknik ve görsel olarak baştan analiz et: hangi taşın beyaz/siyah olduğu, hangi taşla hamle yapılacağı net olsun; kurallar mantıklı, her tahta çözülebilir; açık talimat; net taş görselleri (özgün SVG). Oynanabilir ve anlaşılır hale getir.

## 20. Color Mix (Geliştiriliyor)
- Hedef renk kısa gösterilir, sonra kaybolur. Cevap için hazır renk listesi değil, tam renk seçici paneli: ton çemberi + doygunluk/parlaklık (açıklık/koyuluk) kontrolleri.
- Günde 3 renk. Her renk için 1 ekstra deneme hakkı. Seçimden sonra "Onayla" ile cevap verilir; ardından hedef renk ve yüzde yakınlık gösterilir.

## 21. Sun and Moon (Geliştiriliyor)
- Mekaniği BOZMA. Arayüzü geliştir. Kolay / Orta / Zor modları (aynı oyun, artan zorluk; ör. büyüyen tahta / azalan ipucu), çözüm tekliği testi.

## 22. Daily Putt (Geliştiriliyor)
- Yön ve güç barlarını kaldır; yalnız toptan fareyle/parmakla çekip bırakma.
- Oyun alanı sayfanın ortasında, daha büyük, ekranı daha çok kaplasın. Mekanik, görsel ve animasyonu geliştir.

## 23. Perception Five (Geliştiriliyor)
- Mantık aynı; arayüzü güçlü, modern ve özgün şekilde baştan tasarla (benzer sitelerden yalnız kullanılabilirlik fikri al, birebir kopyalama).

## 24. Border Trace (Geliştiriliyor)
- Kalem ve Silgi için yazılı büyük kutular yerine sade ikon butonlar (kalem, silgi ikonu; aktif durumu belirgin).
- Sınırlar oyun sırasında GÖRÜNMESİN; kullanıcı kendisi çizer, sonra karşılaştırılır. Ülke adları haritada yazsın. Harita daha gerçekçi (doğal kara, deniz).

## 25. Planet Scale → "Scale"
- Adı "Scale" (TR uygun karşılık: "Ölçek"). Fotoğraf yerine tek renkli siluet/vektör çizimler (özgün SVG; açık lisanslı siluet kaynağı kullanılırsa lisans kaydı) ortak bir zemin çizgisi üzerinde gerçek ölçekte yan yana; alttaki kaydırıcıyla yeni nesnenin boyutu ayarlanır. Referans sitenin yalnız fikrini al.

## Bekleyen kararlar (kullanıcıda)
- Kesin yılı olmayan 10 tarih sorusu.
