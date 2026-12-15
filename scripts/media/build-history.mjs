// Tarih Sıralaması v2 bankası: yıllar Wikidata'dan alınır, adlar editoryal (yıl veren adlar kullanılmaz).
// Kullanım: node scripts/media/build-history.mjs → dist/assets/daily-history-data.js
import {readFileSync,writeFileSync} from 'node:fs';
const UA={'User-Agent':'static-image-prep/1.0'},wait=ms=>new Promise(r=>setTimeout(r,ms));
// QID | tür | EN | TR
const extra=`Q43653|space|Apollo 11 lands on the Moon|Apollo 11 Ay’a iniyor
Q69163529|politics|Fall of the Berlin Wall|Berlin Duvarı’nın yıkılışı
Q486|disaster|Chernobyl disaster|Çernobil faciası
Q6539|politics|Storming of the Bastille|Bastille Baskını
Q2577588|disaster|Sinking of the Titanic|Titanic’in batışı
Q160077|battle|Ottoman conquest of Constantinople|İstanbul’un fethi
Q200032|battle|Battle of Manzikert|Malazgirt Meydan Muharebesi
Q48314|battle|Battle of Waterloo|Waterloo Muharebesi
Q171416|battle|Battle of Trafalgar|Trafalgar Deniz Muharebesi
Q179670|battle|Battle of Gaugamela|Gaugamela Muharebesi
Q160387|battle|Battle of Actium|Aktium Deniz Muharebesi
Q165425|battle|Battle of Lepanto|İnebahtı Deniz Muharebesi
Q200855|battle|Battle of Vienna|II. Viyana Kuşatması’nın sonu
Q178510|battle|Battle of Mohács|Mohaç Meydan Muharebesi
Q32832|battle|Battle of Varna|Varna Muharebesi
Q179288|battle|First Battle of Kosovo|I. Kosova Muharebesi
Q745110|battle|Battle of Chaldiran|Çaldıran Muharebesi
Q971248|battle|Battle of Marj Dabiq|Mercidabık Muharebesi
Q1054975|battle|Battle of Preveza|Preveze Deniz Muharebesi
Q492415|battle|Battle of Talas|Talas Muharebesi
Q173077|battle|Battle of Tours|Puvatya Muharebesi
Q188495|battle|Battle of Agincourt|Agincourt Muharebesi
Q27759|battle|Battle of Crécy|Crécy Muharebesi
Q179591|battle|Battle of Cannae|Cannae Muharebesi
Q200056|battle|Battle of Zama|Zama Muharebesi
Q131386|battle|Battle of Alesia|Alesia Muharebesi
Q134114|battle|Battle of Austerlitz|Austerlitz Muharebesi
Q151005|battle|Battle of Leipzig|Leipzig Muharebesi
Q184320|battle|Battle of Borodino|Borodino Muharebesi
Q33132|battle|Battle of Gettysburg|Gettysburg Muharebesi
Q173034|battle|Battle of Midway|Midway Deniz Muharebesi
Q52418|battle|Attack on Pearl Harbor|Pearl Harbor saldırısı
Q16470|battle|Normandy landings|Normandiya Çıkarması
Q193258|treaty|Treaty of Lausanne|Lozan Antlaşması
Q192303|treaty|Treaty of Karlowitz|Karlofça Antlaşması
Q123227|treaty|Treaty of Küçük Kaynarca|Küçük Kaynarca Antlaşması
Q150995|treaty|Peace of Westphalia|Vestfalya Barışı
Q180897|treaty|Treaty of Tordesillas|Tordesillas Antlaşması
Q12519|politics|Magna Carta is sealed|Magna Carta’nın mühürlenmesi
Q127912|politics|United States Declaration of Independence|Amerikan Bağımsızlık Bildirgesi
Q164679|disaster|Great Fire of London|Büyük Londra Yangını
Q191055|disaster|Great Lisbon earthquake|Büyük Lizbon depremi
Q211386|disaster|Great San Francisco earthquake|Büyük San Francisco depremi
Q8094772|disaster|Great eruption of Krakatoa|Krakatoa’nın büyük patlaması
Q125953|disaster|Tunguska explosion in Siberia|Sibirya’daki Tunguska patlaması
Q215231|disaster|Great Fire of Rome|Büyük Roma Yangını
Q8080|sport|First modern Summer Olympics, in Athens|Atina’da ilk modern Yaz Olimpiyatları
Q2411998|disaster|Vesuvius buries Pompeii|Vezüv’ün Pompeii’yi gömmesi
Q19024|politics|Boston Tea Party|Boston Çay Partisi
Q3182723|disaster|Hindenburg airship disaster|Hindenburg zeplini faciası
Q858145|space|Space Shuttle Challenger disaster|Challenger uzay mekiği faciası
Q182524|space|Yuri Gagarin’s Vostok 1 flight|Yuri Gagarin’in Vostok 1 uçuşu
Q80811|space|Launch of Sputnik 1|Sputnik 1’in fırlatılışı
Q1463845|battle|Visigoths sack Rome|Vizigotların Roma’yı yağmalaması
Q133331|politics|First Council of Nicaea|Birinci İznik Konsili
Q1025466|politics|Assassination of Julius Caesar|Jül Sezar suikastı
Q1025404|politics|Assassination of Abraham Lincoln|Abraham Lincoln suikastı
Q193484|politics|Assassination of John F. Kennedy|John F. Kennedy suikastı
Q51648|politics|East–West Schism|Doğu ve Batı kiliselerinin ayrılması
Q42976|politics|October Revolution in Russia|Rusya’da Ekim Devrimi
Q214028|politics|July Revolution in France|Fransa’da Temmuz Devrimi
Q4298662|politics|Young Turk Revolution|Jön Türk Devrimi
Q2665576|politics|Janissary corps is abolished|Yeniçeri Ocağı’nın kaldırılması
Q5167679|politics|Dissolution of the Soviet Union|Sovyetler Birliği’nin dağılması
Q193245|politics|Carnation Revolution in Portugal|Portekiz’de Karanfil Devrimi
Q48432|sport|First FIFA World Cup, in Uruguay|Uruguay’da ilk FIFA Dünya Kupası
Q164815|culture|Woodstock Festival|Woodstock Festivali
Q273095|culture|Great Exhibition in London|Londra’da Büyük Sergi
Q171784|culture|First Eurovision Song Contest|İlk Eurovision Şarkı Yarışması
Q2445317|battle|Battle of Dumlupınar|Başkomutanlık Meydan Muharebesi
Q594015|battle|Battle of the Sakarya|Sakarya Meydan Muharebesi
Q238262|treaty|Treaty of Nanjing|Nanking Antlaşması
Q217450|treaty|Treaty of Paris ends the American Revolutionary War|Amerikan Bağımsızlık Savaşı’nı bitiren Paris Antlaşması
Q193155|treaty|Louisiana Purchase|Louisiana’nın satın alınması
Q468823|politics|March on Rome|Roma’ya Yürüyüş
Q167457|treaty|Treaty of Rome founds the European Economic Community|Avrupa Ekonomik Topluluğu’nu kuran Roma Antlaşması
Q11146|treaty|Maastricht Treaty|Maastricht Antlaşması
Q869500|treaty|Montreux Convention on the Turkish Straits|Montrö Boğazlar Sözleşmesi
Q182515|treaty|Treaty of Sèvres|Sevr Antlaşması
Q151423|treaty|Congress of Berlin|Berlin Kongresi
Q2119319|treaty|Peace of Amasya|Amasya Antlaşması
Q730553|battle|Battle of Myriokephalon|Miryokefalon Muharebesi
Q233568|battle|Battle of Hattin|Hıttin Muharebesi
Q244356|battle|Battle of Ain Jalut|Aynicalut Muharebesi
Q136344|battle|Battle of Köse Dağ|Kösedağ Muharebesi
Q203681|battle|Battle of Pharsalus|Farsalos Muharebesi
Q335330|battle|Battle of Philippi|Filippi Muharebesi
Q87779|battle|Battle of the Teutoburg Forest|Teutoburg Ormanı Muharebesi
Q139808|battle|Battle of the Catalaunian Plains|Katalon Ovası Muharebesi
Q152486|battle|Battle of Poltava|Poltava Muharebesi
Q203233|battle|Battle of Plassey|Plassey Muharebesi
Q238440|battle|Battle of Navarino|Navarin Deniz Muharebesi
Q63468|battle|Battle of Pavia|Pavia Muharebesi
Q222520|battle|Battle of Bannockburn|Bannockburn Muharebesi
Q464512|battle|Battle of Balaclava|Balaklava Muharebesi
Q134840|treaty|Treaty of Verdun divides the Carolingian Empire|Karolenj İmparatorluğu’nu bölen Verdun Antlaşması
Q45810|politics|Gunpowder Plot|Barut Komplosu
Q749811|politics|Mutiny on the Bounty|Bounty gemisinde isyan
Q126306|politics|Decembrist revolt in Russia|Rusya’da Aralıkçılar İsyanı
Q214148|politics|Haymarket affair in Chicago|Chicago’da Haymarket Olayı
Q212618|disaster|Great Chilean earthquake|Büyük Şili depremi
Q367449|disaster|Gölcük earthquake|Gölcük depremi
Q182252|space|Apollo 13 mission|Apollo 13 görevi
Q269668|space|First woman in space, on Vostok 6|Vostok 6 ile uzaya çıkan ilk kadın
Q722791|space|First spacewalk, from Voskhod 2|Voshod 2’den ilk uzay yürüyüşü
Q217543|space|First Space Shuttle flight|İlk uzay mekiği uçuşu
Q8150|sport|Berlin Summer Olympics|Berlin Yaz Olimpiyatları
Q8118|sport|Stockholm Summer Olympics|Stockholm Yaz Olimpiyatları
Q8544|sport|Sydney Summer Olympics|Sidney Yaz Olimpiyatları
Q9583|sport|First Winter Olympics, in Chamonix|Chamonix’de ilk Kış Olimpiyatları
Q134202|sport|England wins its first FIFA World Cup|İngiltere’nin ilk FIFA Dünya Kupası
Q193270|treaty|Lateran Treaty creates Vatican City|Vatikan’ı kuran Laterano Antlaşması
Q208958|treaty|Good Friday Agreement|Hayırlı Cuma Anlaşması
Q47359|treaty|Kyoto Protocol is adopted|Kyoto Protokolü’nün kabulü
Q182814|treaty|Antarctic Treaty is signed|Antarktika Antlaşması’nın imzalanması
Q256608|treaty|Outer Space Treaty|Dış Uzay Antlaşması`.split('\n').map(x=>x.split('|'));
// Eski bankadan Türkçe adı doğrulanan, tek yıla oturan olaylar (QID: düzeltilmiş TR adı)
const fix={Q210354:'Kulikovo Muharebesi',Q159512:'Legnica Muharebesi',Q128996:'Akroinon Muharebesi',Q192473:'Hadrianopolis Muharebesi',Q33570:'Grunwald Muharebesi',Q324916:'Solferino Muharebesi',Q175985:'Telamon Muharebesi',Q422376:'Fırtına Harekâtı (Polonya)',Q1374443:'Flash Operasyonu (Hırvatistan)',Q167002:'Greif Harekâtı',Q302625:'Rusya’nın Doğu Prusya’yı istilası',Q203225:'Stamford Bridge Muharebesi',Q2072316:'Çin Çiftliği Muharebesi',Q917435:'Temmuz Krizi',Q163730:'Noel ateşkesi'};
const enFix={Q192473:'Battle of Adrianople (Goths and Romans)',Q422376:'Operation Tempest (Poland)',Q1374443:'Operation Flash (Croatia)',Q572883:'Siege of Verdun in the Revolutionary Wars'};fix.Q572883='Devrim Savaşları’nda Verdun Kuşatması';
const skip=new Set('Q275019 Q255352 Q74109 Q688339 Q153341 Q7460102 Q8068632 Q4871311 Q630757'.split(' '));
const kinds={Q199820:'treaty',Q105570:'politics',Q163730:'politics',Q194132:'battle',Q154091:'politics',Q917435:'politics'};
const old=JSON.parse(readFileSync('artifacts/media/history.json','utf8')),oldIds=Object.keys(old).filter(q=>old[q].tr&&old[q].links>=9&&!skip.has(q)&&!extra.some(e=>e[0]===q));
const rows=[...extra,...oldIds.map(q=>[q,kinds[q]||'battle',enFix[q]||old[q].en,fix[q]||old[q].tr])],out=[],drop=[];
for(let i=0;i<rows.length;i+=50){
  let d;for(let n=0;;n++){const r=await fetch('https://www.wikidata.org/w/api.php?format=json&formatversion=2&'+new URLSearchParams({action:'wbgetentities',ids:rows.slice(i,i+50).map(r=>r[0]).join('|'),props:'claims'}),{headers:UA});if(r.status===429&&n<5){await wait(20000);continue}d=await r.json();break}
  for(const [q,kind,en,tr] of rows.slice(i,i+50)){
    const read=p=>(d.entities[q].claims?.[p]||[]).filter(c=>c.mainsnak.datavalue&&c.rank!=='deprecated'&&c.mainsnak.datavalue.value.precision>=9).map(c=>Number(c.mainsnak.datavalue.value.time.match(/^([+-]\d+)/)[1]));
    // Bir olayın yılı: gerçekleşme tarihi, yoksa başlangıç-bitiş, yoksa fırlatma/kuruluş. Birden fazla yıl çıkarsa alınmaz.
    const set=[read('P585'),[...read('P580'),...read('P582')],read('P619'),read('P571')].find(a=>a.length)||[],years=[...new Set(set)];
    if(years.length!==1){drop.push(q+' '+en+' '+years);continue}
    out.push({id:q,kind,year:years[0],en,tr});
  }
  await wait(700);
}
out.sort((a,b)=>a.year-b.year);
writeFileSync('dist/assets/daily-history-data.js','// Dates: Wikidata (CC0), read 2026-12-15. Negative years are BC. Names are editorial and never give the year away.\nexport const historyEvents='+JSON.stringify(out).replace(/\},\{/g,'},\n{')+';\n');
console.log(out.length,'olay; alınmayan:',drop);
