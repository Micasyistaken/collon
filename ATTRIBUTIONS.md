# Marka işaretleri ve görsel kaynaklar

## Collon kimliği

`dist/assets/collon-mark.svg` ve `dist/assets/collon-wordmark.svg`, kullanıcının
sağladığı marka referansından bu proje için yeniden çizilmiş vektörlerdir; özgün
tasarım dosyası olarak sunulmaz. Arayüzdeki Manrope fontunun Latin ve Latin Extended
WOFF2 alt kümeleri Google Fonts üzerinden yerel varlık olarak sunulur. Lisans:
`dist/assets/fonts/OFL.txt` (SIL Open Font License 1.1).

Quizlora, aşağıdaki adlarla açıkça tanımlanmış quiz kategorilerinde yalnızca
tanımlayıcı amaçla yerel vektör marka işaretleri kullanır. SVG silüetleri CSS
maskesiyle Quizlora'nın mevcut renk paletinde gösterilir; logolar markaların
resmî renk kullanımını temsil etmez. Kaynak sayfalar telif ve marka durumunu
ayrıntılı olarak taşır. Markalar ilgili hak sahiplerine aittir.

| Kategori | Yerel dosya | Kaynak |
| --- | --- | --- |
| Süper Lig | `dist/assets/official-marks/super-lig-new.svg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Trendyol_S%C3%BCper_Lig_logo_dikey.svg) |
| Premier League | `dist/assets/official-marks/premier-league.svg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Premier_League_wordmark.svg) |
| La Liga | `dist/assets/official-marks/laliga-vertical.svg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:LaLiga_2023_Vertical_Logo.svg) |
| Serie A | `dist/assets/official-marks/serie-a-symbol.svg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Serie_A.svg) |
| Bundesliga | `dist/assets/official-marks/bundesliga.svg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bundesliga_logo.svg) |
| Ligue 1 | `dist/assets/official-marks/ligue-1-2024.svg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Logo_Ligue_1_McDonald%27s_2024.svg) |
| Dünya Kupası | `dist/assets/official-marks/world-cup.svg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:FIFA_World_Cup_wordmark_(2023).svg) |
| League of Legends | `dist/assets/official-marks/league-of-legends-icon.svg` | [theSVG](https://thesvg.org/icon/league-of-legends), ayırt edici L simgesi |
| Minecraft | `dist/assets/official-marks/minecraft-creeper.svg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Minecraft-creeper-face.svg), kare zemin kaldırılarak yalnızca yüz geometrisi kullanıldı |
| Naruto | `dist/assets/official-marks/naruto.svg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Naruto_logo.svg) |
| One Piece | `dist/assets/official-marks/one-piece.svg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:One_piece_logo_1.svg) |
| Dragon Ball | `dist/assets/official-marks/dragon-ball.svg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dragon_Ball_Funimation_logo.svg) |

Kavramsal kategori işaretleri [Material Design Icons](https://pictogrammers.com/library/mdi/)
vektör yollarını kullanır (Apache-2.0). Kaynak paket, yeniden üretilebilir görsel
derleme için geliştirme bağımlılığıdır; son kullanıcıya yalnızca seçilmiş
vektör yolları gönderilir. Emoji veya simge arka planı kullanılmaz.

## Kategori giriş sahneleri

`dist/assets/category-scenes/` altındaki 18 JPEG, Quizlora kategori girişleri için
OpenAI görsel üretimiyle hazırlanmış fotoğrafik sahnelerdir; üçüncü taraf stok
fotoğraf veya gerçek bir mekânın belgesel görüntüsü olarak sunulmazlar.
Her ana kategori için ayrı bir sahne vardır; alt kategoriler ana başlığın sahnesini
kullanır. Üretim istemleri kategoriye özgü fiziksel mekânı tarif eder ve metin,
logo, emoji, vektör/çizgi film görünümü ile filigranı dışlar.

## Word Weave 7×7 kelime bankası

`dist/assets/daily-weave-v2.js` çevrimdışı üretildi (`scripts/weave7/`). İngilizce kelimeler `word-list` paketinden (MIT), Türkçe kelimeler wordfreq (Apache-2.0 kod, CC BY-SA 4.0 veri) sıklık listesinden zeyrek (MIT) ile kök/sözlük biçimi süzülerek seçildi. Sıklık yalnız sıralama için kullanıldı; özel isimler, argo ve hassas kelimeler elle ayıklandı.

## Animal Trivia ve Food Face Off fotoğrafları

`dist/assets/daily-animals/` ve `dist/assets/daily-foods/` altındaki fotoğraflar Wikimedia Commons'tan alınmış, en fazla 480 px olacak şekilde küçültülüp WebP'ye çevrilmiştir. Her dosyanın yazarı, kaynağı ve lisansı (CC0, kamu malı, CC BY veya CC BY-SA) `daily-animals-data.js` ve `daily-foods-data.js` kayıtlarında tutulur ve oyunda gösterilir. CC BY-SA görsellerin küçültülmüş hâlleri aynı lisansla sunulur. İndirme ve lisans denetimi: `scripts/media/`. Taksonomi: GBIF Backbone Taxonomy, DOI 10.15468/39omei, CC BY 4.0.

`dist/assets/daily-scale/` fotoğrafları da aynı yöntemle hazırlanmıştır; yazar, kaynak ve lisans `daily-scale-data.js` içinde ve oyunda gösterilir. Boyutlar: NOAA Fisheries tür sayfaları ve NASA Planetary Fact Sheet (kamu malı), Wikidata (CC0); 15.12.2026'da okundu.

## Food Face Off ve Food Atlas (17 Aralık 2026'dan itibaren)

Yemeklerin köken ülkesi Wikidata P495 kayıtlarından (CC0) gelir; yalnız tek ülkesi olan ve kaynak gösteren kayıtlar kullanılır. Tarif malzemeleri İngilizce Wikibooks Cookbook sayfalarının sabit sürümlerinden (CC BY-SA 4.0) alınmış, adları sadeleştirilip Türkçeye çevrilmiştir; her tarifin sürüm bağlantısı oyunda gösterilir. `dist/assets/daily-recipes-data.js` içindeki malzeme listeleri de CC BY-SA 4.0 ile paylaşılır.

`dist/assets/daily-dishes/` ve `dist/assets/daily-recipes/` fotoğrafları Wikimedia Commons'tandır, en fazla 480 px WebP'ye çevrilmiştir. Yazar, kaynak ve lisans veri dosyalarında ve oyunda yer alır. Yalnız CC0, kamu malı, CC BY ve CC BY-SA kullanılır.

## Harf Harf / Letter by Letter (eski adı Alfabe Turu)

İpuçlarının çoğu Collon için yazıldı (`scripts/alphabet/clues-*.txt`). Her biri Vikipedi maddesinin belirli bir sürümüyle karşılaştırıldı (`check.mjs`, 20.12.2026); birkaçı Vikisözlük kaydına dayanır. 23.12.2026'dan beri sözlük kayıtlarından alınmış tanım kalmadı; Vikisözlük ve English Wiktionary (CC BY-SA 4.0) yalnız ipuçlarının karşılaştırıldığı kaynak olarak bağlanır. Sonuç ekranı her cevabı kullanılan sürüme bağlar. Bazı kelimeler kelimeler.net listelerinden seçildi; oradaki tanım metinleri, Parolla'nın veya başka bir oyunun soruları kullanılmadı.

## More or Less: tüm zamanlar popülerliği

`dist/assets/daily-popular-all-time.js`: Wikimedia Pageviews API (CC0), Temmuz 2015 – Kasım 2026, yalnız kullanıcı görüntülenmeleri, 10 Wikipedia dilinin toplamı. Sayfa eşleşmeleri Wikidata (CC0) kaydından gelir. 17.12.2026'da okundu.

## 1v1 Düello soruları
`server/duel/bank.js` (yalnız sunucuda; cevaplar tarayıcıya gönderilmez) `scripts/duel/build-bank.mjs` ile üretilir. Kaynaklar: sitenin doğrulanmış soru havuzu (Spor ve Tarih); Wikidata ifadeleri (CC0 1.0, 24.12.2026'da okundu: filmler, diziler, albümler, şarkılar, oyunlar, başkentler, şehirler, adalar, en yüksek noktalar, para birimleri, UNESCO Dünya Mirası alanları, keşif ve icatlar, kitaplar, mimarlar, içecekler, peynirler, savaşlar, elementler, En İyi Film Oscar'ı); Trivia Walk ve yemek oyunlarının Wikidata ve Wikibooks kayıtları; Nobel Prize API v2.1 (CC0 1.0, https://www.nobelprize.org/about/terms-of-use-for-api-nobelprize-org-and-data-nobelprize-org/), her ödül Wikidata P166 ile karşılaştırıldı. Ek kaynaklar (koşullar 24.12.2026'da okundu): USDA FoodData Central (CC0 1.0; SR Legacy 2018-04 ve Foundation Foods 2026-10-29, iki analiz karşılaştırıldı; kaynak: U.S. Department of Agriculture, Agricultural Research Service. FoodData Central, fdc.nal.usda.gov), NASA NSSDC Planetary Fact Sheet (ABD kamu malı; kütle, çap ve yörünge süresi Wikidata ile karşılaştırıldı), PubChem (NCBI/NLM, ABD kamu malı; formüller Wikidata P274 ile karşılaştırıldı), MusicBrainz çekirdek verisi (CC0 1.0; albüm yılları Wikidata P577 ile karşılaştırıldı), Wikidata spor kayıtları (CC0: turnuva ev sahipleri ve şampiyonları, olimpiyat şehirleri, kulüp stadyumları ve kuruluş yılları, sporların çıktığı ülke) ve Wikimedia Pageviews API (CC0; 2025 İngilizce Wikipedia okunma sayıları, yer ve yemek adlarının bilinirliği için). Her soru kaynak bağlantısını, lisansını ve verinin okunduğu günü taşır. Konuların bilinirliği Wikipedia dil sürümü sayısından (Wikidata sitelinks) ve yer/yemek adlarında okunma sayısından gelir. Soru cümleleri Collon'a aittir; her soru kaynak kaydına bağlantı verir.
