// Second bilingual bank: 252 original groups in twelve fields.
// field|fields it must not share a board with (a word there has a second meaning)|EN label|TR label|EN words|TR words
import {dailySample} from './daily-core.js';
import {rested} from './daily-deck.js?v=20261216';
export const GROUPS2_START='2026-12-16';
export const groups2=`an|tr,hi|Big cats|Büyük kediler|Lion,Tiger,Leopard,Jaguar|Aslan,Kaplan,Leopar,Jaguar
an||Birds of prey|Yırtıcı kuşlar|Eagle,Falcon,Hawk,Vulture|Kartal,Şahin,Atmaca,Akbaba
an|tr|Insects|Böcekler|Ant,Beetle,Moth,Wasp|Karınca,Çekirge,Güve,Yaban arısı
an|hi,sc|Young animals|Hayvan yavruları|Calf,Foal,Kitten,Puppy|Buzağı,Tay,Kuzu,Oğlak
an||Reptiles|Sürüngenler|Cobra,Gecko,Iguana,Crocodile|Kobra,Geko,İguana,Timsah
an||Marine mammals|Deniz memelileri|Dolphin,Walrus,Whale,Manatee|Yunus,Fok,Balina,Denizaslanı
an|ho|Animal homes|Hayvan barınakları|Nest,Hive,Stable,Coop|Yuva,Kovan,Ahır,Kümes
an|wr,hi,fo|Freshwater fish|Tatlı su balıkları|Trout,Carp,Pike,Perch|Alabalık,Sazan,Turna,Yayın
fo||Spices|Baharatlar|Cumin,Saffron,Turmeric,Paprika|Kimyon,Safran,Zerdeçal,Karabiber
fo|ar|Citrus fruits|Narenciye|Lemon,Lime,Orange,Grapefruit|Limon,Portakal,Mandalina,Greyfurt
fo||Cheeses|Peynirler|Brie,Gouda,Feta,Cheddar|Kaşar,Lor,Hellim,Çeçil
fo||Pasta|Makarnalar|Penne,Fusilli,Farfalle,Linguine|Spagetti,Erişte,Penne,Lazanya
fo||Coffee drinks|Kahveler|Espresso,Latte,Mocha,Macchiato|Espresso,Latte,Moka,Cappuccino
fo|ho|Nuts|Kuruyemişler|Walnut,Almond,Pistachio,Cashew|Ceviz,Badem,Fındık,Kaju
fo||Root vegetables|Kök sebzeler|Carrot,Beet,Turnip,Radish|Havuç,Pancar,Şalgam,Turp
fo||Breads|Ekmekler|Bagel,Baguette,Ciabatta,Pita|Simit,Pide,Lavaş,Bazlama
ea||Cloud types|Bulut türleri|Cirrus,Cumulus,Stratus,Nimbus|Sirüs,Kümülüs,Stratüs,Nimbüs
ea||Rocks|Kayaçlar|Granite,Marble,Basalt,Limestone|Granit,Mermer,Bazalt,Kireç taşı
ea||Deserts|Çöller|Sahara,Gobi,Atacama,Kalahari|Sahra,Gobi,Atacama,Kalahari
ea|an,fo|Rivers|Nehirler|Nile,Danube,Volga,Ganges|Nil,Tuna,Volga,Ganj
ea|hi|Landforms|Yer şekilleri|Valley,Canyon,Plateau,Plain|Vadi,Kanyon,Plato,Ova
ea||Winds|Rüzgârlar|Gale,Breeze,Mistral,Sirocco|Poyraz,Lodos,Meltem,Karayel
ea||Bad weather|Hava olayları|Fog,Hail,Drizzle,Blizzard|Sis,Dolu,Çisenti,Tipi
ea||Islands|Adalar|Crete,Sicily,Cyprus,Madagascar|Girit,Sicilya,Kıbrıs,Madagaskar
sc|hi,tr|Planets|Gezegenler|Venus,Mars,Saturn,Neptune|Venüs,Mars,Satürn,Neptün
sc|ho,sp,ar|Metals|Metaller|Copper,Iron,Zinc,Nickel|Bakır,Demir,Çinko,Nikel
sc|ho|Gases|Gazlar|Helium,Neon,Argon,Oxygen|Helyum,Neon,Argon,Oksijen
sc|hi,ho|Solid shapes|Geometrik cisimler|Cube,Sphere,Cone,Pyramid|Küp,Küre,Koni,Piramit
sc|mu,ho|Bones|Kemikler|Femur,Skull,Tibia,Rib|Kaval,Leğen,Kaburga,Kafatası
sc|fo|Organs|Organlar|Liver,Kidney,Lung,Stomach|Karaciğer,Böbrek,Akciğer,Mide
sc|hi|Units in physics|Fizik birimleri|Volt,Watt,Newton,Joule|Volt,Watt,Newton,Joule
sc|mu,cl|Statistics terms|İstatistik terimleri|Mean,Median,Mode,Range|Ortalama,Medyan,Mod,Açıklık
mu||String instruments|Telli çalgılar|Violin,Cello,Harp,Guitar|Keman,Çello,Arp,Gitar
mu|sc,ho,tr|Percussion|Vurmalı çalgılar|Drum,Cymbal,Tambourine,Triangle|Davul,Zil,Tef,Darbuka
mu||Wind instruments|Üflemeli çalgılar|Flute,Oboe,Clarinet,Trumpet|Flüt,Obua,Klarnet,Trompet
mu||Tempo markings|Tempo terimleri|Allegro,Adagio,Largo,Presto|Allegro,Adagio,Largo,Presto
mu|ar|Music genres|Müzik türleri|Jazz,Blues,Reggae,Techno|Caz,Blues,Reggae,Tekno
mu|an|Singing voices|Ses türleri|Soprano,Alto,Tenor,Bass|Soprano,Alto,Tenor,Bas
mu||Ballroom dances|Salon dansları|Waltz,Tango,Foxtrot,Rumba|Vals,Tango,Samba,Rumba
mu|ho,ar,sc,tr,cl|Parts of a guitar|Gitarın parçaları|Neck,Fret,Bridge,Peg|Sap,Perde,Köprü,Burgu
sp|ho|Tennis|Tenis|Ace,Deuce,Volley,Serve|Set,Vole,Servis,Raket
sp|an,hi|Chess pieces|Satranç taşları|Rook,Bishop,Knight,Pawn|Kale,Fil,At,Piyon
sp||Martial arts|Dövüş sanatları|Judo,Karate,Aikido,Taekwondo|Judo,Karate,Aikido,Tekvando
sp|ho,hi,sc,mu|Athletics|Atletizm|Javelin,Discus,Hurdles,Relay|Cirit,Disk,Çekiç,Gülle
sp||Winter sports|Kış sporları|Curling,Luge,Biathlon,Bobsleigh|Curling,Kızak,Biatlon,Buz hokeyi
sp|an|Swimming strokes|Yüzme stilleri|Butterfly,Crawl,Breaststroke,Backstroke|Kelebek,Serbest,Kurbağalama,Sırtüstü
sp||Football|Futbol|Penalty,Corner,Offside,Goalkeeper|Penaltı,Korner,Ofsayt,Kaleci
sp||Gym equipment|Spor salonunda|Treadmill,Dumbbell,Barbell,Kettlebell|Koşu bandı,Dambıl,Halter,Pilates topu
ho|sp|Workshop tools|Atölye aletleri|Hammer,Pliers,Drill,Saw|Çekiç,Pense,Matkap,Testere
ho||Furniture|Mobilyalar|Sofa,Wardrobe,Armchair,Bookcase|Kanepe,Gardırop,Koltuk,Kitaplık
ho|fo|Kitchen tools|Mutfak gereçleri|Whisk,Ladle,Grater,Colander|Çırpıcı,Kepçe,Rende,Süzgeç
ho|cl|Bedding|Yatak takımları|Pillow,Duvet,Mattress,Blanket|Yastık,Yorgan,Çarşaf,Battaniye
ho|ea|Parts of a house|Evin bölümleri|Roof,Attic,Cellar,Balcony|Çatı,Balkon,Bodrum,Salon
ho|hi,an|Cleaning kit|Temizlik gereçleri|Mop,Broom,Sponge,Bucket|Paspas,Süpürge,Sünger,Kova
ho|cl,wr,ar|Sewing kit|Dikiş kutusu|Needle,Thread,Thimble,Button|İğne,İplik,Yüksük,Makas
ho|tr|Light sources|Aydınlatma|Candle,Lantern,Chandelier,Torch|Mum,Fener,Avize,Abajur
wr|sc|Punctuation|Noktalama|Comma,Colon,Hyphen,Apostrophe|Virgül,Ünlem,Nokta,Kesme
wr||Parts of speech|Sözcük türleri|Noun,Verb,Adjective,Adverb|İsim,Fiil,Sıfat,Zarf
wr|ho,hi|Stationery|Kırtasiye|Stapler,Eraser,Ruler,Notebook|Zımba,Silgi,Cetvel,Defter
wr|ar,hi|Prose forms|Düzyazı türleri|Novel,Essay,Memoir,Biography|Roman,Deneme,Anı,Biyografi
wr|mu|Poetic forms|Şiir biçimleri|Sonnet,Haiku,Limerick,Ballad|Gazel,Kaside,Rubai,Haiku
wr|sc,tr|Greek letters|Yunan harfleri|Alpha,Beta,Gamma,Omega|Alfa,Beta,Gama,Omega
wr|ar,hi,cl|In a newspaper|Gazetede|Headline,Column,Editorial,Caption|Manşet,Köşe yazısı,Sürmanşet,Künye
wr|hi,ea|Alphabets|Alfabeler|Latin,Cyrillic,Arabic,Greek|Latin,Kiril,Arap,Yunan
ar|wr|Film crew|Film ekibi|Director,Producer,Editor,Cinematographer|Yönetmen,Yapımcı,Kurgucu,Senarist
ar||Painting media|Resim teknikleri|Watercolor,Fresco,Gouache,Pastel|Suluboya,Fresk,Guaj,Pastel
ar||Art movements|Sanat akımları|Cubism,Surrealism,Impressionism,Dadaism|Kübizm,Sürrealizm,Empresyonizm,Dadaizm
ar|ho,mu|In a theatre|Tiyatroda|Curtain,Backstage,Spotlight,Prompter|Perde,Kulis,Dekor,Suflör
ar|fo,cl|Shades of red|Kırmızı tonları|Crimson,Scarlet,Ruby,Maroon|Bordo,Kızıl,Al,Nar çiçeği
ar||Photography|Fotoğrafçılık|Lens,Tripod,Shutter,Flash|Objektif,Tripod,Deklanşör,Flaş
ar|wr|Film genres|Film türleri|Comedy,Thriller,Western,Horror|Komedi,Gerilim,Western,Korku
ar|ho,cl|Crafts|El sanatları|Pottery,Weaving,Embroidery,Origami|Çömlekçilik,Dokuma,Nakış,Ebru
cl||Hats|Şapkalar|Beret,Fedora,Beanie,Sombrero|Bere,Fötr,Kasket,Fes
cl|tr|Footwear|Ayakkabılar|Sandal,Loafer,Boot,Slipper|Sandalet,Çizme,Terlik,Bot
cl|ho|Fabrics|Kumaşlar|Cotton,Silk,Linen,Velvet|Pamuk,İpek,Keten,Kadife
cl|sp|Jewelry|Takılar|Ring,Necklace,Bracelet,Earring|Yüzük,Kolye,Bilezik,Küpe
cl||Outerwear|Üst giyim|Parka,Raincoat,Blazer,Cardigan|Parka,Yağmurluk,Palto,Hırka
cl|wr,sc,ho|Parts of a shirt|Gömleğin parçaları|Collar,Cuff,Sleeve,Pocket|Yaka,Manşet,Kol,Cep
cl||Fabric patterns|Kumaş desenleri|Stripes,Polka dots,Paisley,Tartan|Çizgili,Puantiyeli,Ekose,Çiçekli
cl|ar,ea|Gemstones|Değerli taşlar|Emerald,Sapphire,Topaz,Opal|Zümrüt,Safir,Topaz,Opal
tr|sp|Boats|Deniz araçları|Canoe,Ferry,Yacht,Raft|Kano,Feribot,Yat,Sal
tr|an,sc|Parts of a plane|Uçağın parçaları|Wing,Cockpit,Rudder,Fuselage|Kanat,Kokpit,Dümen,Gövde
tr|cl,mu|Parts of a bicycle|Bisikletin parçaları|Pedal,Saddle,Chain,Handlebar|Pedal,Sele,Zincir,Gidon
tr|sc,cl|Car controls|Araba kumandaları|Brake,Clutch,Throttle,Steering wheel|Fren,Debriyaj,Gaz,Direksiyon
tr||Railways|Demir yolu|Locomotive,Carriage,Platform,Signal|Lokomotif,Vagon,Peron,Makinist
tr|ar,ho|At the airport|Havalimanında|Runway,Hangar,Terminal,Gate|Pist,Hangar,Terminal,Apron
tr|ea|On the road|Kara yolunda|Roundabout,Junction,Overpass,Tunnel|Kavşak,Viyadük,Tünel,Üst geçit
tr|ho|At the harbor|Limanda|Anchor,Dock,Buoy,Lighthouse|Çapa,İskele,Şamandıra,Deniz feneri
hi|an,ho,fo|Zodiac signs|Burçlar|Aries,Gemini,Virgo,Libra|Koç,İkizler,Başak,Terazi
hi|sc|Greek gods|Yunan tanrıları|Zeus,Apollo,Athena,Hermes|Zeus,Apollon,Athena,Hermes
hi|wr|Ancient peoples|Eski halklar|Romans,Hittites,Sumerians,Vikings|Romalılar,Hititler,Sümerler,Vikingler
hi|fo,sp,cl|Old weapons|Eski silahlar|Sword,Mace,Spear,Dagger|Kılıç,Topuz,Mızrak,Hançer
hi|sp,wr|Noble titles|Soyluluk unvanları|King,Duke,Baron,Prince|Kral,Dük,Baron,Prens
hi||Currencies|Para birimleri|Yen,Euro,Rupee,Peso|Yen,Euro,Rupi,Peso
hi|fo|Explorers|Kâşifler|Columbus,Magellan,Cook,Marco Polo|Kolomb,Macellan,Cook,Marco Polo
hi||Family|Akrabalar|Uncle,Cousin,Niece,Aunt|Dayı,Kuzen,Yeğen,Teyze
an|sp,ho|Farm animals|Çiftlik hayvanları|Cow,Goat,Sheep,Pig|İnek,Keçi,Koyun,Eşek
an|sp|Nocturnal animals|Gece hayvanları|Bat,Owl,Hedgehog,Badger|Yarasa,Baykuş,Kirpi,Porsuk
an|fo|Soft-bodied sea life|Omurgasız denizciler|Jellyfish,Octopus,Squid,Starfish|Denizanası,Ahtapot,Kalamar,Denizyıldızı
an||Primates|Primatlar|Gorilla,Lemur,Baboon,Chimpanzee|Goril,Lemur,Babun,Şempanze
an|sp,hi,fo|Flightless birds|Uçamayan kuşlar|Ostrich,Emu,Kiwi,Penguin|Deve kuşu,Emu,Kivi,Penguen
an|ho,hi|Shellfish|Kabuklu deniz canlıları|Crab,Lobster,Shrimp,Oyster|Yengeç,Istakoz,Karides,İstiridye
an|sp|Dog breeds|Köpek ırkları|Poodle,Beagle,Dalmatian,Boxer|Kaniş,Kangal,Dalmaçyalı,Golden
an|hi,wr,ea|Cat breeds|Kedi ırkları|Siamese,Persian,Ragdoll,Maine Coon|Siyam,İran,Sfenks,Bengal
an||African mammals|Afrika memelileri|Giraffe,Zebra,Hippo,Rhino|Zürafa,Zebra,Su aygırı,Gergedan
an||Australian animals|Avustralya hayvanları|Kangaroo,Koala,Wombat,Platypus|Kanguru,Koala,Vombat,Ornitorenk
an|ho,sc,tr|Animal body parts|Hayvanda bulunur|Hoof,Mane,Beak,Tail|Toynak,Yele,Gaga,Kuyruk
an|sp,tr|Songbirds|Ötücü kuşlar|Robin,Finch,Nightingale,Thrush|Bülbül,Saka,İspinoz,Ardıç kuşu
an|sp,sc|Rodents|Kemirgenler|Hamster,Squirrel,Beaver,Porcupine|Hamster,Sincap,Kunduz,Fare
fo|ar|Berries|Üzümsü meyveler|Strawberry,Blueberry,Raspberry,Cranberry|Çilek,Yaban mersini,Ahududu,Böğürtlen
fo|ar|Tropical fruits|Tropikal meyveler|Mango,Papaya,Pineapple,Banana|Mango,Papaya,Ananas,Muz
fo|ar|Stone fruits|Sert çekirdekli meyve|Peach,Plum,Cherry,Apricot|Şeftali,Erik,Kiraz,Kayısı
fo||Legumes|Baklagiller|Lentil,Chickpea,Pea,Soybean|Mercimek,Nohut,Fasulye,Bakla
fo||Herbs|Taze otlar|Basil,Parsley,Dill,Mint|Fesleğen,Maydanoz,Dereotu,Nane
fo||Desserts|Tatlılar|Tiramisu,Cheesecake,Pudding,Brownie|Baklava,Sütlaç,Kazandibi,Künefe
fo|ar|Condiments|Soslar|Ketchup,Mustard,Mayonnaise,Relish|Ketçap,Hardal,Mayonez,Nar ekşisi
fo||Leafy greens|Yeşil yapraklılar|Spinach,Kale,Lettuce,Arugula|Ispanak,Marul,Roka,Pazı
fo||Breakfast|Kahvaltıda|Waffle,Pancake,Omelet,Cereal|Menemen,Omlet,Zeytin,Bal
fo||Japanese dishes|Japon mutfağı|Sushi,Ramen,Tempura,Udon|Suşi,Ramen,Tempura,Udon
fo||Mexican dishes|Meksika mutfağı|Taco,Burrito,Enchilada,Quesadilla|Taco,Burrito,Nachos,Guacamole
fo||Cold drinks|Soğuk içecekler|Lemonade,Iced tea,Milkshake,Smoothie|Limonata,Ayran,Soğuk çay,Şerbet
fo|sc|Ways to cook|Pişirme yolları|Boil,Roast,Steam,Grill|Haşlama,Kavurma,Buğulama,Izgara
ea||Trees|Ağaçlar|Oak,Maple,Birch,Willow|Meşe,Çınar,Söğüt,Kavak
ea||Garden flowers|Bahçe çiçekleri|Tulip,Daffodil,Lily,Marigold|Lale,Sümbül,Karanfil,Papatya
ea|ar,cl,wr|Seasons|Mevsimler|Spring,Summer,Autumn,Winter|İlkbahar,Yaz,Sonbahar,Kış
ea|hi|Mountains|Dağlar|Everest,Kilimanjaro,Olympus,Etna|Ağrı,Erciyes,Uludağ,Everest
ea||Great Lakes|Göller|Superior,Huron,Erie,Ontario|Van,Beyşehir,Eğirdir,İznik
ea||Continents|Kıtalar|Asia,Africa,Europe,Antarctica|Asya,Afrika,Avrupa,Antarktika
ea|wr,hi|Oceans|Okyanuslar|Pacific,Atlantic,Indian,Arctic|Büyük,Atlas,Hint,Arktik
ea||Natural disasters|Doğal afetler|Earthquake,Tsunami,Avalanche,Landslide|Deprem,Tsunami,Çığ,Heyelan
ea||Habitats|Yaşam alanları|Rainforest,Savanna,Tundra,Wetland|Yağmur ormanı,Savan,Tundra,Sulak alan
ea||On the coast|Kıyıda|Cliff,Dune,Lagoon,Bay|Falez,Kumul,Lagün,Koy
ea||Capital cities|Başkentler|Ankara,Oslo,Lisbon,Cairo|Ankara,Oslo,Lizbon,Kahire
ea|tr,sc,cl|Parts of a plant|Bitkinin bölümleri|Root,Stem,Leaf,Petal|Kök,Gövde,Yaprak,Taç yaprağı
ea|sc,tr|Soil types|Yerden çıkarılır|Clay,Silt,Loam,Peat|Linyit,Bor,Petrol,Kükürt
sc|ho,cl|Simple machines|Basit makineler|Lever,Pulley,Wedge,Screw|Kaldıraç,Makara,Kama,Vida
sc|ar,cl,tr|States of matter|Maddenin hâlleri|Solid,Liquid,Gas,Plasma|Katı,Sıvı,Gaz,Plazma
sc||Subatomic particles|Atom altı parçacıklar|Proton,Neutron,Electron,Quark|Proton,Nötron,Elektron,Kuark
sc||Branches of science|Bilim dalları|Biology,Chemistry,Physics,Astronomy|Biyoloji,Kimya,Fizik,Astronomi
sc||Great scientists|Bilim insanları|Einstein,Curie,Darwin,Galileo|Einstein,Curie,Darwin,Galileo
sc||Lab equipment|Laboratuvarda|Beaker,Pipette,Microscope,Centrifuge|Beher,Pipet,Mikroskop,Santrifüj
sc||Polygons|Çokgenler|Pentagon,Hexagon,Octagon,Rhombus|Beşgen,Altıgen,Sekizgen,Eşkenar dörtgen
sc||Vitamins and minerals|Mineraller|Calcium,Potassium,Iodine,Magnesium|Kalsiyum,Potasyum,İyot,Magnezyum
sc||In deep space|Uzayda|Nebula,Comet,Asteroid,Galaxy|Bulutsu,Kuyruklu yıldız,Asteroit,Gökada
sc|hi,ea|Moons|Uydular|Titan,Europa,Ganymede,Callisto|Titan,Europa,Ganymede,Callisto
sc|ar|Computer hardware|Bilgisayar donanımı|Processor,Motherboard,Graphics card,Hard drive|İşlemci,Anakart,Ekran kartı,Sabit disk
sc|sp,hi|The senses|Duyular|Sight,Hearing,Touch,Smell|Görme,İşitme,Dokunma,Koklama
sc|sp,ho|Arithmetic|Dört işlem|Addition,Subtraction,Division,Multiplication|Toplama,Çıkarma,Bölme,Çarpma
mu|sc|Keyboard instruments|Tuşlu çalgılar|Piano,Organ,Harpsichord,Accordion|Piyano,Org,Klavsen,Akordeon
mu||Composers|Besteciler|Mozart,Beethoven,Chopin,Vivaldi|Mozart,Beethoven,Chopin,Vivaldi
mu||Orchestral works|Klasik müzik eserleri|Symphony,Concerto,Sonata,Overture|Senfoni,Konçerto,Sonat,Uvertür
mu||Solfège notes|Notalar|Do,Re,Mi,Sol|Do,Re,Mi,Sol
mu|sc|Folk instruments|Halk çalgıları|Banjo,Ukulele,Bagpipes,Mandolin|Bağlama,Kemençe,Zurna,Kaval
mu|sc,ho|Recording studio|Stüdyoda|Microphone,Mixer,Headphones,Amplifier|Mikrofon,Mikser,Kulaklık,Amplifikatör
mu|ho,sp|Stage dances|Sahne dansları|Ballet,Flamenco,Tap,Contemporary|Bale,Flamenko,Step,Modern
mu|cl|Folk dances|Halk oyunları|Polka,Jig,Hora,Tarantella|Halay,Horon,Zeybek,Bar
mu||Brass|Bakır nefesliler|Trombone,Tuba,Cornet,French horn|Trombon,Tuba,Kornet,Korno
mu|wr,ho|Parts of a song|Şarkının bölümleri|Chorus,Verse,Intro,Outro|Nakarat,Dörtlük,Giriş,Ara nağme
mu||Groups by size|Topluluklar|Duo,Trio,Quartet,Quintet|Düo,Trio,Kuartet,Kentet
mu||Loudness markings|Gürlük terimleri|Forte,Piano,Crescendo,Diminuendo|Forte,Piano,Crescendo,Diminuendo
mu||Ways to listen|Müzik çalarlar|Vinyl,Cassette,CD,Streaming|Plak,Kaset,CD,Gramofon
sp||Ball sports|Top sporları|Basketball,Volleyball,Handball,Rugby|Basketbol,Voleybol,Hentbol,Ragbi
sp|fo|Racket sports|Raketli sporlar|Tennis,Badminton,Squash,Padel|Tenis,Badminton,Squash,Padel
sp|ho,tr|Water sports|Su sporları|Surfing,Rowing,Diving,Water polo|Sörf,Kürek,Dalış,Su topu
sp||Basketball|Basketbolda|Dunk,Rebound,Dribble,Layup|Smaç,Ribaund,Turnike,Blok
sp|cl|Gymnastics|Jimnastik aletleri|Vault,Pommel horse,Balance beam,Uneven bars|Halka,Kulplu beygir,Denge aleti,Barfiks
sp||Gym exercises|Antrenmanda|Squat,Lunge,Plank,Push-up|Şınav,Mekik,Barfiks,Plank
sp||Board games|Masa oyunları|Chess,Checkers,Backgammon,Go|Satranç,Dama,Tavla,Go
sp|cl,ar,mu,ea,ho|Card games|Kâğıt oyunları|Poker,Bridge,Rummy,Solitaire|Pişti,Batak,Konken,Briç
sp|cl,hi,ho,an,sc|Card suits|İskambil grupları|Hearts,Spades,Clubs,Diamonds|Kupa,Maça,Sinek,Karo
sp||Outdoor adventures|Doğa sporları|Hiking,Climbing,Rafting,Paragliding|Trekking,Tırmanış,Rafting,Yamaç paraşütü
sp||Motorsport|Motor sporlarında|Pit stop,Grid,Lap,Podium|Pit stop,Tur,Damalı bayrak,Podyum
sp||Competition stages|Turnuva aşamaları|Final,Semi-final,Quarter-final,Qualifier|Final,Yarı final,Çeyrek final,Eleme
sp||Children’s games|Çocuk oyunları|Hopscotch,Hide-and-seek,Tag,Marbles|Seksek,Saklambaç,Körebe,Misket
ho||Appliances|Ev aletleri|Fridge,Dishwasher,Oven,Microwave|Buzdolabı,Tost makinesi,Fırın,Mikrodalga
ho||Bathroom items|Banyoda|Towel,Soap,Shampoo,Toothbrush|Havlu,Sabun,Şampuan,Diş fırçası
ho||Tableware|Sofrada|Plate,Bowl,Fork,Spoon|Tabak,Kâse,Çatal,Kaşık
ho|sp,tr|Garden tools|Bahçe aletleri|Rake,Shovel,Hoe,Wheelbarrow|Tırmık,Kürek,Çapa,El arabası
ho||Rooms|Odalar|Kitchen,Bathroom,Bedroom,Hallway|Mutfak,Banyo,Yatak odası,Antre
ho|sc,tr,hi|Containers|Kaplar|Jar,Basket,Barrel,Crate|Kavanoz,Sepet,Fıçı,Kasa
ho||Building materials|Yapı malzemeleri|Brick,Cement,Plaster,Timber|Tuğla,Çimento,Alçı,Kereste
ho||Floor coverings|Yer kaplamaları|Carpet,Rug,Parquet,Linoleum|Halı,Kilim,Parke,Muşamba
ho|an|Home decoration|Ev süsleri|Vase,Picture frame,Wallpaper,Figurine|Vazo,Çerçeve,Duvar kâğıdı,Biblo
ho|fo|Cooking pots|Tencere takımı|Saucepan,Wok,Skillet,Casserole|Tencere,Tava,Cezve,Güveç
ho|tr|On the door|Kapıda|Doorbell,Handle,Hinge,Lock|Kapı zili,Kapı kolu,Menteşe,Kilit
ho||Kinds of home|Konut türleri|Cottage,Villa,Apartment,Bungalow|Yalı,Villa,Apartman,Köşk
ho|sc|Laundry|Çamaşır işleri|Detergent,Iron,Clothesline,Laundry basket|Deterjan,Ütü,Mandal,Yumuşatıcı
wr|ea,hi|Reference works|Başvuru kaynakları|Dictionary,Atlas,Encyclopedia,Thesaurus|Sözlük,Atlas,Ansiklopedi,Yazım kılavuzu
wr||Parts of a book|Kitabın bölümleri|Chapter,Preface,Index,Glossary|Ön söz,İçindekiler,Dizin,Kaynakça
wr||Languages|Diller|Turkish,Spanish,Japanese,Swahili|Türkçe,İspanyolca,Japonca,Svahili
wr|ar|Writing tools|Yazı araçları|Pencil,Fountain pen,Marker,Chalk|Kurşun kalem,Dolma kalem,Tükenmez,Tebeşir
wr||Writers|Yazarlar|Shakespeare,Tolstoy,Austen,Dickens|Yaşar Kemal,Tolstoy,Orhan Pamuk,Dickens
wr|ar|Famous novels|Romanlar|Dracula,Emma,Moby-Dick,Don Quixote|İnce Memed,Çalıkuşu,Sefiller,Don Kişot
wr||Figures of speech|Söz sanatları|Metaphor,Simile,Irony,Hyperbole|Benzetme,Abartma,Kinaye,Kişileştirme
wr|hi|Verb tenses|Dil bilgisinde|Past,Present,Future,Perfect|Özne,Yüklem,Nesne,Tümleç
wr||Short sayings|Kısa sözler|Proverb,Motto,Slogan,Riddle|Atasözü,Deyim,Slogan,Bilmece
wr||Sent by post|Postayla gider|Letter,Postcard,Parcel,Telegram|Mektup,Kartpostal,Koli,Telgraf
wr|hi,ar|Traditional tales|Anlatı türleri|Myth,Legend,Fable,Fairy tale|Efsane,Masal,Destan,Fabl
wr|sc,ho|Text formatting|Metin biçimleri|Bold,Italic,Underline,Font size|Kalın,İtalik,Altı çizili,Punto
wr|ar|Fairy tale heroes|Masal kahramanları|Cinderella,Rapunzel,Snow White,Pinocchio|Külkedisi,Rapunzel,Pamuk Prenses,Pinokyo
ar||Painters|Ressamlar|Picasso,Van Gogh,Monet,Rembrandt|Picasso,Van Gogh,Monet,Osman Hamdi
ar|ea,ho|Painter’s kit|Ressamın çantasında|Easel,Canvas,Palette,Paintbrush|Şövale,Tuval,Palet,Boya fırçası
ar|an,ea,fo,sc,cl,tr|Shades of blue|Mavi tonları|Navy,Turquoise,Azure,Indigo|Lacivert,Turkuaz,Gök mavisi,Çivit
ar||Subjects of painting|Resim konuları|Portrait,Landscape,Still life,Seascape|Portre,Manzara,Natürmort,Otoportre
ar|hi|Architectural styles|Mimari üsluplar|Gothic,Baroque,Romanesque,Art Deco|Gotik,Barok,Rokoko,Art Deco
ar|ho,sc,cl,wr|Architectural elements|Mimari ögeler|Arch,Dome,Column,Buttress|Kemer,Kubbe,Sütun,Minare
ar||Museums|Müzeler|Louvre,Prado,Uffizi,Hermitage|Louvre,Prado,Topkapı Sarayı,Ermitaj
ar|mu|Stage works|Sahne eserleri|Opera,Musical,Tragedy,Pantomime|Opera,Müzikal,Tragedya,Pantomim
ar||Film directors|Yönetmenler|Hitchcock,Kubrick,Spielberg,Kurosawa|Hitchcock,Kubrick,Yılmaz Güney,Kurosawa
ar||Print making|Baskı teknikleri|Etching,Lithography,Screen print,Woodcut|Gravür,Litografi,Serigrafi,Linol baskı
ar|mu|On a film set|Sette|Clapperboard,Boom mic,Camera dolly,Green screen|Klaket,Dublör,Figüran,Yeşil perde
ar|fo|Animated films|Animasyon filmleri|Shrek,Frozen,Ratatouille,Coco|Shrek,Ratatuy,Coco,Aslan Kral
ar|hi|Sculpture|Yontu sanatı|Bust,Statue,Relief,Monument|Büst,Heykel,Kabartma,Anıt
cl||Trousers|Pantolonlar|Jeans,Chinos,Leggings,Shorts|Kot,Şalvar,Tayt,Şort
cl||Winter wear|Kışın giyilir|Scarf,Gloves,Earmuffs,Mittens|Atkı,Eldiven,Kaban,Kazak
cl|sp|Formal wear|Resmî giyim|Tuxedo,Bow tie,Gown,Suit|Smokin,Papyon,Abiye,Takım elbise
cl||Tops|Üstlükler|T-shirt,Blouse,Sweater,Hoodie|Tişört,Bluz,Süveter,Sweatshirt
cl||Make-up|Makyaj|Lipstick,Mascara,Eyeliner,Blush|Ruj,Maskara,Göz kalemi,Allık
cl|fo,hi,ho,ar|Hairstyles|Saç modelleri|Ponytail,Braid,Bun,Bob|At kuyruğu,Örgü,Topuz,Kâkül
cl||Bags|Çantalar|Backpack,Handbag,Suitcase,Tote|Sırt çantası,El çantası,Valiz,Bel çantası
cl||Swimwear and beach|Plaj giyimi|Bikini,Swimsuit,Sunglasses,Flip-flops|Mayo,Bikini,Pareo,Güneş gözlüğü
cl||Traditional garments|Geleneksel giysiler|Kimono,Kilt,Sari,Poncho|Kimono,Sari,Kaftan,Cepken
cl||Nightwear|Evde giyilir|Pajamas,Nightgown,Bathrobe,Slippers|Pijama,Gecelik,Sabahlık,Patik
cl||Fasteners|Giysiyi kapatır|Zipper,Buckle,Velcro,Snap|Fermuar,Toka,Cırt cırt,Çıtçıt
cl|ar,ho|Accessories|Aksesuarlar|Belt,Watch,Wallet,Umbrella|Kemer,Kol saati,Cüzdan,Şemsiye
cl||Sizes and cuts|Kalıplar|Slim fit,Oversize,Regular,Skinny|Dar kesim,Bol kesim,Yüksek bel,İspanyol paça
tr||City transport|Toplu taşıma|Bus,Tram,Metro,Trolleybus|Otobüs,Tramvay,Metro,Metrobüs
tr||Aircraft|Hava araçları|Helicopter,Glider,Airship,Jet|Helikopter,Planör,Zeplin,Jet
tr|an|Work vehicles|İş makineleri|Excavator,Bulldozer,Crane,Forklift|Ekskavatör,Buldozer,Vinç,Forklift
tr||Emergency vehicles|Acil durum araçları|Ambulance,Fire engine,Police car,Lifeboat|Ambulans,İtfaiye aracı,Polis arabası,Kurtarma botu
tr||Car body types|Otomobil tipleri|Sedan,Hatchback,Convertible,Minivan|Sedan,Hatchback,Cabrio,Station wagon
tr||Two or three wheels|İki ve üç tekerlekli|Bicycle,Motorcycle,Scooter,Tricycle|Bisiklet,Motosiklet,Mobilet,Skuter
tr|sp|Pulled by animals|Hayvanla çekilir|Cart,Stagecoach,Chariot,Sleigh|Fayton,Kağnı,Posta arabası,Kızak
tr|ar,sc,sp|Parts of a ship|Geminin bölümleri|Deck,Hull,Mast,Stern|Güverte,Pruva,Direk,Kıç
tr|ho|Car parts|Arabanın parçaları|Bumper,Windshield,Exhaust,Radiator|Tampon,Ön cam,Egzoz,Radyatör
tr||Travel papers|Yolculuk belgeleri|Passport,Visa,Ticket,Boarding pass|Pasaport,Vize,Bilet,Biniş kartı
tr|ea,sc|Fuels|Yakıtlar|Petrol,Diesel,LPG,Kerosene|Benzin,Mazot,LPG,Gaz yağı
tr|ho|Where to stay|Konaklama|Hotel,Hostel,Motel,Campsite|Otel,Pansiyon,Motel,Kamp alanı
tr||Car makers|Otomobil markaları|Toyota,Volvo,Ferrari,Renault|Toyota,Volvo,Ferrari,Renault
hi||Historic sites|Tarihî yerler|Colosseum,Stonehenge,Petra,Machu Picchu|Kolezyum,Göbeklitepe,Petra,Machu Picchu
hi||Norse gods|İskandinav tanrıları|Odin,Thor,Loki,Freya|Odin,Thor,Loki,Freya
hi||Egyptian gods|Mısır tanrıları|Ra,Horus,Osiris,Anubis|Ra,Horus,Osiris,Anubis
hi|an|Mythical creatures|Efsanevi yaratıklar|Dragon,Unicorn,Phoenix,Griffin|Ejderha,Anka,Pegasus,Tek boynuzlu at
hi||Roman figures|Roma tarihinden|Caesar,Augustus,Nero,Hadrian|Sezar,Augustus,Neron,Hadrianus
hi|wr,an|Empires|Devletler|Ottoman,Byzantine,Persian,Mongol|Osmanlı,Selçuklu,Bizans,Pers
hi||Professions|Meslekler|Nurse,Lawyer,Plumber,Baker|Hemşire,Avukat,Tesisatçı,Fırıncı
hi||Kinds of government|Yönetim biçimleri|Democracy,Monarchy,Republic,Oligarchy|Demokrasi,Monarşi,Cumhuriyet,Oligarşi
hi||Places of worship|İbadet yerleri|Mosque,Church,Synagogue,Pagoda|Cami,Kilise,Sinagog,Pagoda
hi|ar|Periods of the past|Çağlar|Stone Age,Bronze Age,Iron Age,Renaissance|Taş Devri,Tunç Çağı,Demir Çağı,Rönesans
hi|ar,an|Feelings|Duygular|Joy,Fear,Anger,Pride|Sevinç,Korku,Öfke,Gurur
hi||Life stages|Yaşam dönemleri|Infancy,Childhood,Adolescence,Adulthood|Bebeklik,Çocukluk,Ergenlik,Yetişkinlik
hi|sp|In a castle|Kalede|Moat,Drawbridge,Dungeon,Battlement|Hendek,Burç,Zindan,Sur`.split('\n').map(row=>{const [field,avoid,en,tr,enWords,trWords]=row.split('|');return {field,avoid:avoid?avoid.split(','):[],label:{en,tr},words:{en:enWords.split(','),tr:trWords.split(',')}}});
export const clash=(a,b)=>a.field===b.field||a.avoid.includes(b.field)||b.avoid.includes(a.field);
export function board2(day,lang){
  // The four longest-rested groups that can share a board: a group comes back after about two months.
  const picked=rested(groups2,day,'groups2',4,order=>{
    const fill=(four,from)=>{
      if(four.length===4)return four;
      for(let i=from;i<order.length;i++)if(four.every(x=>!clash(x,order[i]))){const done=fill([...four,order[i]],i+1);if(done)return done}
      return null;
    };
    return fill([],0);
  },GROUPS2_START);
  return {version:2,order:dailySample(Array.from({length:16},(_,i)=>i),day,'groups2-order',16),labels:picked.map(g=>g.label[lang]),words:picked.flatMap(g=>g.words[lang]),fields:picked.map(g=>g.field)};
}
