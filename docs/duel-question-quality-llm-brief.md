# Düello soru kalitesi: LLM içerik brifi

Bu belge, ileride eklenecek yerel LLM'nin **aday** soru ve bilgi hazırlarken izleyeceği editoryal çerçevedir. Ölçümler yerel `server/duel/service.js` etkin bankasından alındı; oyuncu memnuniyeti ölçümü değildir.

## Kullanıcı sorunu

Oyuncu aynı maçta çok basit, gereksiz derecede niş veya sürekli aynı türde sorular görebiliyor. Hedef, genel kültür hissi veren, adil, ilginç ve çeşitli bir düello. Zorluk yükselirken konu tamamen tanınmaz hale gelmemeli; yalnızca ezberlenen bir tarih, sayı veya nadir özel ad da zorluk sayılmamalı.

## Mevcut sistem ve ölçülen tablo

- Etkin bankada **4.297 soru**, dokuz kategori ve dört seviye var. Banka `scripts/duel/build-bank.mjs` ile kaynaklı verilerden kuruluyor; `server/duel/facts.js` başka kaynaklı soru aileleri ekliyor. Maç, `server/duel/engine.js` içindeki `chooseQuestion` ile hazır bankadan seçim yapıyor. Canlı maçta LLM soru yazmıyor.
- İlk iki seviyede Tarih havuzunun **371 sorusundan 357'si** olay yılı, savaş yılı veya olay sıralaması ailesinde. Seçici ilk Tarih sorusunda varsa sıralama sorusunu, sonraki Tarih sorusunda yıl sorusunu tercih ediyor. Bu, havuzdaki tekdüzeliği maçta daha görünür kılıyor.
- Film/TV kategorisinde **724 sorunun 471'i** Türkçe soru metninde yönetmen/yönetti kalıbını kullanıyor. İlk seviyede oran **140/216**.
- Coğrafyada **646 sorunun 425'i** ülke cevabı soruyor. İlk seviyede **130/206**. Yemek kategorisinin ilk seviyesindeki **79 sorunun tamamı** yemek veya içeceğin çıktığı ülkeyi soruyor.
- Tam aynı Türkçe soru cümlesi farklı seçeneklerle kullanılan **59 grup, toplam 297 soru** var. Tarihte “Hangisi en yakın tarihte gerçekleşti?” 58, “Hangisi diğerlerinden önce gerçekleşti?” 49 kez; besin karşılaştırması ve gezegen karşılaştırması kalıpları da tekrarlanıyor. Aynı cümle tek başına yanlış olmayabilir, fakat oyuncuya tekrar hissi verir.
- Seviye çoğunlukla **aynı soru ailesi içindeki konu tanınırlığı sırasına** ve bazı elle verilen güçlük düzeltmelerine göre atanıyor (`build-bank.mjs`, `BANDS`, `c.hard`). Bu, cevabın seçeneklerden kolayca çıkmasını veya bir ilişkinin anlamsız olmasını güvenilir biçimde ölçmüyor. Örnek inceleme adayları: 4. seviyedeki “Hangi gezegenin çapı en büyüktür?” sorusunda cevap Jüpiter; 1. seviyedeki “Anarşizm kimin keşfi ya da icadı olarak bilinir?” ifadesi doğal ve güvenilir bir genel kültür ilişkisi gibi görünmüyor. İkincisi kaynak iddiası ayrıca incelenmeden kesin hata olarak etiketlenmemeli.
- Mevcut `test/duel.test.js` bankanın kategori/seviye başına en az 40 soru içerdiğini, seçeneklerin benzersizliğini, URL ve biçimi kontrol ediyor. Oyuncu açısından ilginçlik, tanınırlık, anlamlı zorluk, kaynak metninin iddiayı gerçekten desteklemesi ve kalıp çeşitliliği için ölçüm yok.
- Seçici aynı odada **aynı soru kimliğini** yeniden sormuyor. Güncelleme sonrasında aynı cümleyi mümkün olduğunda eliyor. Tarih için yıl/sıralama, Film için yönetmen/televizyon/ödül aileleri açıkça ayrılıp dönüşümlü seçiliyor; mevcut Genel/Eğlence rotasyonu korunuyor. Havuzda alternatif tür bulunmadığında bu kural çeşitlilik üretemez; örneğin Yemek seviye 1 hâlâ tamamen köken sorusu.

## Claude ile fikir alışverişi ve uygulanan ilk adım

Claude, önceliği soru kimlikleri ve kaynakları koruyarak tekrar hissini azaltmaya verdi. LLM'nin dayanaklı metinden aday çıkarmasını ve belirsiz metni işaretlemesini; cevabı, çeldiricileri veya son onayı kendi hafızasından belirlememesini önerdi. Bu editoryal öneriler koda veya üretime otomatik olarak aktarılmadı.

- `scripts/duel/audit-quality.mjs` etkin bankada kategori/seviye başına aile dağılımını, aynı cümle gruplarını ve cevabı metinde görünen adayları raporlar. **4.297 soru**, **59 tekrar grubu / 297 soru**, **0 cevap sızıntısı**. Tekrarlanan cümleler otomatik olarak yanlış sayılmaz.
- Yeni aile ölçümü: Tarih seviye 1'de yıl **123/183**, sıralama **57/183**; Film seviye 1'de yönetmen **140/216**; Yemek seviye 1'de köken **79/79**. Etkin tür sayısı (1 / tür paylarının kareleri toplamı) sırasıyla yaklaşık **1,82**, **1,88** ve **1,00**. Yalnız sözcük değişikliği yeni soru türü sayılmaz.
- Kaynaklı üretimde cevabın soru metninde görünmesini engelleyen kural iki Düello sorusunu çıkardı. Genel havuzdaki üçüncü sorunun TR/EN metni aynı kimlik ve cevapla düzeltildi; `questionText` yılın konu adından tekrar sızmasını önlüyor. Kaynak bilgi değişmedi.
- Mevcut genel havuzun kaynak karşılaştırması **4.609 sorudan 334'ünü** işaretliyor; cevap metinde görünme adayı **0**. İşaretlerin çoğu Türkçe ad/etiket uyuşmazlığı; tümünü yanlış bilgi diye topluca güncellemek uygun değil. `node scripts/audit-question-pool.mjs --critical` kritik inceleme adaylarını kısa biçimde verir.

Sonraki içerik sırası: önce Yemek'te kaynaklı ve gerçekten farklı ilişkiler, sonra Film, en son Tarih. Özellikle tarihsel taraflar/sonuçlar gibi çoklu doğruya açık alanlar kaynak cümlesi ve şık bazında incelenmeli. Geçmiş soru kimlikleri silinmemeli; yanlış olduğu kanıtlanan soru yayından emekli edilmeli, cevap değişirse yeni kimlikle üretilmeli. Model pilotu, aynı kaynaklı olgular üzerinde kalıp ve LLM metinlerini kör karşılaştırmalı; başlangıç geçme eşiği insan incelemesinde bilgi hatası sıfır ve en az %95 kabul olarak değerlendirilmeli. Bunlar henüz doğrulanmış kalite sonuçları değildir.

## LLM'ye verilecek görev

### En yalın birleşik iş akışı

1. Mevcut kaynak botu Wikidata, USDA, NASA ve diğer onaylı kaynaklardan tarih, lisans ve URL taşıyan olguları toplar. Eksik konu araştırması için STORM veya GPT Researcher ancak kaynak **adayı** bulmakta kullanılabilir; bu projeleri canlı soru üretim zincirine eklemek kaliteyi tek başına artırmaz.
2. Kaynak yapılandırılmamış bir metinse LangExtract dayanak aralığını aday olguyla birlikte çıkarır. Aralık bulunamayan veya metinle uyuşmayan olgu reddedilir. Zaten yapılı API kayıtları doğrudan botun kaynak arayüzünden geçer.
3. Yerel Qwen3.5-9B yalnız kilitlenmiş olgu ve cevap üzerinden TR/EN soru cümlesi taslağı veya kalite uyarısı üretir. Üç yanlış şık doğrulanmış kayıtlardan seçilir. Model tek başına kaynak, olgu veya doğru cevap belirlemez.
4. Şema, kaynak dayanağı, çeldirici, iki dil, cevap sızıntısı ve tekrar denetimi kodla çalışır; inceleme gerektirenler üretime girmez. Botun `knowledge_items` ve soru onay akışı korunur. Düello bankası ancak kabul edilen kayıtlardan yeniden kurulur.

Dify, RAGFlow ve çok ajanlı araştırma çatıları bu iş için ilk aşamada gerekli değil; bunlar aynı veri ve editoryal kontroller olmadan soru kalitesi sorununu çözmez. Önce küçük bir Qwen/LangExtract pilotu ile kalıp üretimini karşılaştırmak, büyük bir servis yığını kurmadan karar vermeyi sağlar. Harfli Kelime oyununun ipucu/yanıt kuralları ayrı tutulur; Düello için üretilen çoktan seçmeli soru oraya otomatik taşınmaz.

Yerel kurulum: [Qwen3.5-9B Q4_K_M GGUF](https://huggingface.co/unsloth/Qwen3.5-9B-GGUF/tree/main) `data/factory/models/qwen3.5-9b-q4_k_m.gguf` konumunda; boyut **5.680.522.464 bayt**, SHA-256 `03b74727a860a56338e042c4420bb3f04b2fec5734175f4cb9fa853daf52b7e8` doğrulandı. Mevcut `node-llama-cpp` çalışma ortamı ve yerel LangExtract Python ortamı kullanılabilir. `scripts/duel/llm-pilot.mjs` yalnız bir kaynaklı adayın metin taslağını üretmek için hazırlanmıştır; üretim verisine yazmaz. Model yükleme ve gerçek aday denemesi henüz yapılmadı.

LLM'nin işi doğrulanmış kaynak metni ve oyun kurallarından **aday** çıkarmaktır. Kaynaktan bağımsız bilgi, uydurma kaynak, hazır quiz sitesinden soru veya otomatik yayın üretmemelidir. Her aday şu alanları taşımalı: kategori, konu ailesi, kaynak URL'si, kaynak metnindeki dayanak, erişim tarihi, lisans, iddia, doğru cevap, TR/EN soru metni, üç makul yanlış cevap, önerilen seviye, seviye gerekçesi ve olası sorun etiketleri. Dayanak metin iddiayı açıkça desteklemiyorsa aday reddedilir. Yanlış seçeneklerin her biri de doğru cevapla aynı türde ve yanlış olduğu denetlenebilir olmalıdır.

### İçerik ölçütleri

1. **Orta bant genel kültür:** 1. seviyede herkesin bildiği tek adımlık bilgiye veya seçeneklerde göze batan cevaba dayanma. 4. seviyede yalnızca çok az kişinin duyduğu isim, belirsiz yıl veya rastgele ayrıntıyla zorlaşma. Seviye, konu tanınırlığıyla birlikte sorunun düşünme yükünü ve seçeneklerin yakınlığını da yansıtsın.
2. **Anlamlı ilişki:** “X'i kim keşfetti?” ancak gerçekten keşif söz konusuysa sorulsun. Çoklu doğru cevabı olan, zamanla değişen, tartışmalı köken veya tanım içeren iddialar reddedilsin ya da daha dar yazılsın.
3. **Çeşitli oyun hissi:** Aynı kategoride yalnızca yıl, yönetmen, ülke veya albüm çıkış yılı üretme. Kaynak destekliyorsa farklı ilişkiler ve soru biçimleri öner; yalnızca kelimeleri değiştirerek aynı kalıbı yeni tür sayma.
4. **Adil seçenekler:** Dört seçenek aynı türden, benzer tanınırlıkta ve aynı dilde doğal olsun. Tek seçenek biçim, uzunluk, dönem veya kategori bakımından bariz ayrışmasın. Doğru cevap soru metninde bulunmasın.
5. **İki dil ve kaynak:** TR/EN metinler aynı iddiayı sorsun; özel adlar iki dilde doğal kullanılsın. Kaynak URL'si, lisans ve tarih saklansın. Modelin güven puanı doğrulama yerine geçmesin.
6. **Reddetme hakkı:** Kaynak, üç uygun yanlış seçenek veya iyi bir oyun sorusu yoksa yeni soru üretmek yerine `reject` dön.

### Önerilen model yönergesi

> Collon Düello için yalnız verilen doğrulanabilir kaynak parçalarından aday üret. Her adayın kategorisini, konu ailesini ve 1–4 seviye gerekçesini belirt. Oyuncuya çok basit, anlamsız derecede niş, tartışmalı veya aynı kalıbı tekrar eden soru verme. Kaynak parçasının desteklemediği iddiayı ekleme. Üç adil yanlış seçenek bulunmuyorsa `reject` dön. Çıktı editoryal inceleme içindir; üretim onayı değildir.

## Uygulamadan önce karar ve doğrulama

- Önce her kategori ve seviyeden kör örneklem alıp insan değerlendirmesiyle **fazla basit / dengeli / fazla niş / hatalı-belirsiz / tekrar kalıp** etiketlerini oluştur. Mevcut sayımlar yapısal sorunu gösterir; algılanan zorluğu tek başına kanıtlamaz.
- Sonra kaynak dayanağı, lisans, TR/EN eşdeğerliği ve seçenek kalitesini kontrol et. `knowledge_items` içinde URL bulunması, o URL'nin iddiayı desteklediğinin kanıtı olarak kabul edilmemeli.
- Yeni bankayı aile dağılımı, kategori/seviye kapasitesi ve çok maçlı seçim simülasyonuyla karşılaştır. Aynı oyuncunun kısa aralıklarla aynı ilişkiyi görmesini ayrıca ölç. Mevcut oda ve kayıt şemalarını koru; değişirse sürümle.
