// World Bank v2/country intersected with the existing map. No aggregates.
export const iso=new Map('AFAFG AOAGO ALALB AEARE ARARG AMARM AUAUS ATAUT AZAZE BIBDI BEBEL BJBEN BFBFA BDBGD BGBGR BSBHS BABIH BYBLR BZBLZ BOBOL BRBRA BNBRN BTBTN BWBWA CFCAF CACAN CHCHE CLCHL CNCHN CICIV CMCMR CDCOD CGCOG COCOL CRCRI CUCUB CYCYP CZCZE DEDEU DJDJI DKDNK DODOM DZDZA ECECU EGEGY ERERI ESESP EEEST ETETH FIFIN FJFJI FRFRA GAGAB GBGBR GEGEO GHGHA GNGIN GMGMB GWGNB GQGNQ GRGRC GTGTM GYGUY HNHND HRHRV HTHTI HUHUN IDIDN ININD IEIRL IRIRN IQIRQ ISISL ILISR ITITA JMJAM JOJOR JPJPN KZKAZ KEKEN KGKGZ KHKHM KRKOR KWKWT LALAO LBLBN LRLBR LYLBY LKLKA LSLSO LTLTU LULUX LVLVA MAMAR MDMDA MGMDG MXMEX MKMKD MLMLI MMMMR MEMNE MNMNG MZMOZ MRMRT MWMWI MYMYS NANAM NENER NGNGA NINIC NLNLD NONOR NPNPL NZNZL OMOMN PKPAK PAPAN PEPER PHPHL PGPNG PLPOL KPPRK PTPRT PYPRY QAQAT ROROU RURUS RWRWA SASAU SDSDN SNSEN SBSLB SLSLE SVSLV SOSOM RSSRB SSSSD SRSUR SKSVK SISVN SESWE SZSWZ SYSYR TDTCD TGTGO THTHA TJTJK TMTKM TLTLS TTTTO TNTUN TRTUR TZTZA UGUGA UAUKR UYURY USUSA UZUZB VEVEN VNVNM VUVUT YEYEM ZAZAF ZMZMB ZWZWE'.split(' ').map(s=>[s.slice(0,2),s.slice(2)]));
export const animals=`Puma concolor|Cougar|Puma
Lynx rufus|Bobcat|Kızıl vaşak
Felis silvestris|European wildcat|Avrupa yaban kedisi
Otocolobus manul|Pallas's cat|Pallas kedisi
Ursus thibetanus|Asian black bear|Asya kara ayısı
Helarctos malayanus|Sun bear|Malaya ayısı
Tremarctos ornatus|Spectacled bear|Gözlüklü ayı
Ailurus fulgens|Red panda|Kızıl panda
Procyon lotor|Raccoon|Rakun
Meles meles|European badger|Avrupa porsuğu
Lutra lutra|Eurasian otter|Avrasya su samuru
Enhydra lutris|Sea otter|Deniz samuru
Suricata suricatta|Meerkat|Mirket
Crocuta crocuta|Spotted hyena|Benekli sırtlan
Phascolarctos cinereus|Koala|Koala
Ornithorhynchus anatinus|Platypus|Ornitorenk
Vombatus ursinus|Common wombat|Bayağı vombat
Gorilla beringei|Eastern gorilla|Doğu gorili
Pongo pygmaeus|Bornean orangutan|Borneo orangutanı
Lemur catta|Ring-tailed lemur|Halka kuyruklu maki
Rangifer tarandus|Reindeer|Ren geyiği
Alces alces|Moose|Sığın
Okapia johnstoni|Okapi|Okapi
Dama dama|Fallow deer|Alageyik
Rhinoceros unicornis|Indian rhinoceros|Hint gergedanı
Equus grevyi|Grévy's zebra|Grevy zebrası
Camelus bactrianus|Bactrian camel|Çift hörgüçlü deve
Balaenoptera physalus|Fin whale|Fin balinası
Monodon monoceros|Narwhal|Denizgergedanı
Delphinapterus leucas|Beluga whale|Beyaz balina
Odobenus rosmarus|Walrus|Mors
Phoca vitulina|Harbor seal|Bayağı fok
Chelonia mydas|Green sea turtle|Yeşil deniz kaplumbağası
Caretta caretta|Loggerhead sea turtle|İribaş deniz kaplumbağası
Dermochelys coriacea|Leatherback sea turtle|Deri sırtlı deniz kaplumbağası
Crocodylus niloticus|Nile crocodile|Nil timsahı
Varanus komodoensis|Komodo dragon|Komodo ejderi
Iguana iguana|Green iguana|Yeşil iguana
Carcharodon carcharias|Great white shark|Büyük beyaz köpekbalığı
Rhincodon typus|Whale shark|Balina köpekbalığı
Pavo cristatus|Indian peafowl|Hint tavus kuşu
Phoenicopterus roseus|Greater flamingo|Büyük flamingo
Fratercula arctica|Atlantic puffin|Atlantik papağanı
Alcedo atthis|Common kingfisher|Yalıçapkını
Corvus frugilegus|Rook|Ekin kargası
Pica pica|Eurasian magpie|Saksağan
Sturnus vulgaris|Common starling|Sığırcık
Erithacus rubecula|European robin|Kızılgerdan
Dendrocopos major|Great spotted woodpecker|Orman alaca ağaçkakanı
Grus grus|Common crane|Turna`.split('\n').map(s=>s.split('|'));
export const gallery=[
 ['bobcat','Lynx rufus','BOBCAT (lynx rufus) (3-11-06) canet road, morro bay, slo co, ca -1 (569845738).jpg'],
 ['meerkat','Suricata suricatta','Suricata suricatta Beauval.jpg'],
 ['koala','Phascolarctos cinereus','Koala Phascolarctos cinereus.jpg'],
 ['polar','Ursus maritimus','Ursus maritimus - San Francisco Zoo - San Francisco, CA - DSC03627.jpg'],
 ['tiger','Panthera tigris','Panthera tigris altaica playing.jpg'],
 ['monarch','Danaus plexippus','MONARCH (Danaus plexippus) (9-23-2018) waldo co, maine -01 (44751569445).jpg'],
 ['kingfisher','Alcedo atthis','Common Kingfisher (Alcedo atthis, Bulgaria.jpg'],
 ['iguana','Iguana iguana','Iguana Iguana from Margarita Island.jpg']
];
// Editorial associations, never exclusive origins. Each Commons file needs a separate review.
export const dishes=[
 ['kaiserschmarrn','Kaiserschmarrn','Kaiserschmarrn','Austria','Avusturya','Wien, Hotel Sacher-Kaiserschmarrn (65724).jpg','https://www.austria.info/en-us/recipes/kaiserschmarren/'],
 ['kanelbullar','Kanelbullar','Tarçınlı çörek','Sweden','İsveç','Kanelbullar på Ofvandahls.jpg','https://visitsweden.com/what-to-do/food-drink/swedish-kitchen/cinnamon-rolls-and-where-get-best-ones/?what_to_do=4257'],
 ['rendang','Beef rendang','Dana rendang','Indonesia','Endonezya','Beef Rendang..JPG','https://www.indonesia.travel/gb/en/travel-ideas/gastronomy/rendang-the-legendary-dish-from-west-sumatra'],
 ['svickova','Svíčková','Svíčková','Czechia','Çekya','Svíčková omáčka 20240818 130114.jpg','https://www.visitczechia.com/en-us/things-to-do/places/gastronomic-tourism/czech-cuisine-and-regional-products/g-svickova-na-smetane'],
 ['ceviche','Peruvian ceviche','Peru usulü ceviche','Peru','Peru','Ceviche peruano, Mazatlán, 10 de julio de 2023.jpg','https://www.peru.travel/gastronomy/en/recipes/entrees/peruvian-fish-ceviche.html']
];
export const photos=[...dishes,...gallery.map(([id,species,title])=>[id,species,null,null,null,title])];
