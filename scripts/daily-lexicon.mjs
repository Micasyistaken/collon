// Collon editorial candidates. Validate shapes, deduplicate and build playable paths offline.
import {fiveLetterWords} from '../dist/assets/daily-words.js';
import {dailySample} from '../dist/assets/daily-core.js';
import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
const extra={
en:'acorn actor acute admit adopt adult after again agent agree ahead alarm album alien alive alley allow alone along alter amber angel anger angle angry ankle apart apply arena argue arise armor arrow aside asset attic audio avoid awake award aware badly baker basic basin basis batch beard beast begin below bench berry birth black blade blame blank blind block blood board boast bonus boost booth bound brave break brick bride bring broad brown build buyer cabin camel canal candy cargo carry catch cause chain chalk charm chase cheap check chess chief child choir civil claim class clean clear clerk click climb clock close coach coast color comet comic count court cover crack craft crane crash cream crime cross crowd curve daily death delay depth diary dirty doubt dozen draft drama dress drink drive early eagle empty enjoy enter equal error event exact exist extra faith false fault field fight final first fixed floor focus force frame fresh front funny giant given glass grade grain grand grant great group guard guess guest guide habit happy heavy honey horse hotel human ideal issue joint juice laugh layer learn least leave legal limit local loose lower lucky lunch major maker march match maybe medal media mercy meter model month moral motor mount movie never noise north novel nurse offer often onion order other owner panel party peace phone photo piece pilot pitch place plain plane point pound press price pride prime print prize proof proud raise reach ready right rival rough route royal rural scene scope sense serve seven share sharp shift short sight since skill sleep small smart solid sound south speed spend split staff stand start state stick still stock store study style sweet teach teeth thank their theme thing think third throw tight title today touch tough trade trial truck truly twice under union upper visit waste watch where white whole whose woman worry worth write wrong young zebra',
tr:'acemi adres avuç ahşap akran alarm albüm altın amaçlı araba armut aslan avize ayran ağaçlı bahçe bakır balon basın bayır beyin bilet bilek bilim böcek burun butik büyük cadde camcı cesur ceviz çadır çamur çanta çelik çiçek çizgi çocuk çorba damla davul demir deniz dergi diken dilim direk dolar dolap domuz dosya dünya düğme duman dürüm ekran elmas emlak erdem erkek erken evren fidan fırça final fizik forma gazoz gelir geyik giysi göbek gölge gönül gözlü güney gümüş güneş güzel haber hamur hasat havuz hayal hayat hekim helva hesap huzur içeri iklim ilham insan irmik istek kadın kaşık kalem kanat kanun kapak karar karne kavun kayık kebap keman kemik kesir kılıç kiraz kitap kobra konuk kömür köpek köprü kulak kumaş kurak kuşak kutup küçük kürek lamba liman limon liste lokum makas mango masal maviş melek meyve mezun mısır motor müzik nabız neden nehir nefes nokta orman ördek ölçüm paket pamuk pasta paten peron pizza rakam resim roman sabah sabun sahil sakız sanat sepet sergi simit sınav sinir siyah soğan sokak sonar sofra şahin şarkı şehir şeker şubat tabak tahta taksi tarım tarih tatlı tavuk temiz tenis tohum tuzak tünel üzgün vapur yağış yaşam yazar yemek yeşil yılan yürek zaman zemin zeytin'};
const four={en:'back bake ball band bank bare bark barn base bath bear beat bell belt bend best bike bill bird bite blue boat body bone book boot born bowl burn busy cake call calm came camp card care case cast cats cave cell chat city club coal coat cold come cook cool copy cord core corn cost crow dark date dawn deal dear deep desk dice dirt dive door down draw drop duck dust duty each east edge face fact fair fall farm fast fear feet fill film find fine fire fish five flat flow food foot fork form four free frog full game gate gift girl give gold good gray grow hair half hall hand hard harm head heal hear heat help hill hold home hope host hour jump keep kind king kite lake land last late lead leaf left life lift like line link lion list live lock long look love luck mail main make male many mark meal mean meat milk mind mine mint moon more move name near neck next nice nose note open park part pass past path peak pear pick pink plan play pool race rain read real rest rice ring rise road rock room root rose safe salt same sand save seat seed ship shop side sing site size snow soft song star stay step stop suit take tall team tell test time tool town tree trip turn walk wall warm wash wave well west wild wind wine wing wood word work year zero',
tr:'AÇIK ADIM AĞAÇ ALAN ALTI ARPA ASMA AYAK AYNA AYVA BABA BACA BALO BANT BİNA BORA BOYA ÇATI ÇENE ÇİFT DANA DARA DARI DATA DERE DERİ DOST DÖRT EKİM ELMA EMEL ESER ETEK EVET FARE FİLE GAZİ GECE GEMİ GENÇ HALI HAVA IŞIK İNCİ İPEK İSİM KAFA KALE KAPI KARA KARE KASA KAYA KEDİ KISA KİRA KOLA KONU KOTA KÖŞE KULE KUMA KURU KUZU LALE LİRA MASA MAVİ MERA NANE OCAK OKUL ORTA OYUN PARA PARK PİDE RÜYA SAAT SADE SALI SARI SIRA SODA SORU SÜRE ŞARK TANE TELA UMUT UYKU ÜZÜM YAPI YARA YAZI YURT'};
const out={};
const additions=Object.fromEntries([...readFileSync('scripts/daily-words-editorial.txt','utf8').matchAll(/\[(\w{3})\]\s*([^\[]+)/g)].map(([,key,s])=>[key,s.trim()]));
const dictionaries=['allowed','ladder'].map(k=>JSON.parse(readFileSync('dist/assets/daily-'+k+'-words.json')));
for(const l of ['en','tr']){
 const words=(s,n)=>[...new Set(s.toLocaleUpperCase(l).split(' ').filter(w=>w.length===n&&/^[A-ZÇĞİÖŞÜ]+$/.test(w)))];
 const combine=(pool,add,n,dict)=>{
   const candidates=add?add.split(/\s+/):[];
   const allowed=new Set(dict[l].map(w=>w.toLocaleUpperCase(l)));
   const combined=[...pool,...candidates];
   assert.equal(new Set(combined).size,combined.length);
   for(const w of combined)assert.ok(w.length===n&&allowed.has(w),w);
   return dailySample(combined,'edition-1',l+n,combined.length);
 };
 const five=combine(words([...fiveLetterWords[l],extra[l]].join(' '),5),additions[l+'5'],5,dictionaries[0]);
 const short=combine(words(four[l],4),additions[l+'4'],4,dictionaries[1]);
 const index=new Map();
 for(const w of five){const k=w[0]+w[2]+w[4];if(!index.has(k))index.set(k,w)}
 const prefixes=new Set([...index.keys()].map(k=>k.slice(0,2)));
 const weave=[];
 for(const a of five){const cap=weave.length+5;for(const b of five){
 if(a===b||![0,2,4].every(i=>prefixes.has(a[i]+b[i])))continue;
 for(const c of five){
 const cols=[0,2,4].map(i=>index.get(a[i]+b[i]+c[i]));
 if(cols.every(Boolean)&&new Set([a,b,c,...cols]).size===6)weave.push([[a,b,c],cols]);
 if(weave.length>=cap)break;
 }
 if(weave.length>=cap)break;}
 }
 const ladder=[];
 for(const first of short){
 const seen=new Set([first]),queue=[[first]];
 for(const path of queue){
 const last=path.at(-1);
 if(path.length>=4&&first<last)ladder.push(path);
 if(path.length===6)continue;
 for(const next of short)if(!seen.has(next)&&[...next].filter((v,i)=>last[i]!==v).length===1){seen.add(next);queue.push([...path,next])}
 }}
 const morse=short.filter(w=>/^[A-Z]+$/.test(w));
 const sample=(items,key,limit)=>dailySample(items,'edition-1',l+key,Math.min(limit,items.length));
 out[l]={five,short,morse,ladder:sample(ladder,'ladder',3500),weave:sample(weave,'weave',1850)};
 console.log(l,Object.fromEntries(Object.entries(out[l]).map(([k,v])=>[k,v.length])));
}
// Pack each dictionary reference into two base36 digits. Decode only when
// the corresponding language and game are opened, never on the hub.
function pack(dict,rows){
 assert.ok(dict.length<=36**2);
 const ids=new Map(dict.map((w,i)=>[w,i.toString(36).padStart(2,'0')]));
 return rows.map(row=>row.flat().map(w=>{assert.ok(ids.has(w));return ids.get(w)}).join('')).join('.');
}
const packed={};
for(const [lang,{five,short,ladder,weave}] of Object.entries(out)){
 packed[lang]={five,short,ladder:pack(short,ladder),weave:pack(five,weave)};
}
const file='dist/assets/daily-lexicon-v1.js',data=`// Generated by scripts/daily-lexicon.mjs
export const lexicon=${JSON.stringify(packed)};
for(const bank of Object.values(lexicon)){
 bank.morse=bank.short.filter(w=>/^[A-Z]+$/.test(w));
 for(const game of ['ladder','weave']){
  const raw=bank[game],dict=game==='ladder'?bank.short:bank.five;
  let cache;
  Object.defineProperty(bank,game,{enumerable:true,get(){
   return cache??=raw.split('.').map(row=>{
    const words=row.match(/../g).map(key=>dict[parseInt(key,36)]);
    return game==='ladder'?words:[words.slice(0,3),words.slice(3)];
   });
  }});
 }
}
`;
if(process.argv.includes('--check')){if(readFileSync(file,'utf8')!==data)throw Error('Frozen lexicon changed')}else writeFileSync(file,data);
