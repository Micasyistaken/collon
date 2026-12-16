import {chainBank} from './daily-words.js';
import {dailySample,dailyIndex,normalizeWord} from './daily-core.js';
import {rested} from './daily-deck.js?v=20261216';

// From this day the clues that rested longest come first. Earlier boards keep the original draw.
export const CHAIN_REST='2026-12-16';

// Parallel editorial clues. The canonical answer comes first in each language.
const extra={
 pair:[
  'piano|ivory keys|pedals;piyano|tuşlar|pedallar','honey|bees|hive;bal|arı|kovan',
  'snow|flakes|blizzard;kar|taneler|tipi','sand|dunes|hourglass;kum|sahil|taneler',
  'chess|checkmate|pawn;satranç|şah mat|piyon','pencil|graphite|sharpener;kalem|grafit|kalemtıraş',
  'castle|moat|drawbridge;kale|hendek|asma köprü','ship|anchor|deck;gemi|çapa|güverte',
  'umbrella|rain|folding canopy;şemsiye|yağmur|açılır tente','mirror|reflection|looking glass;ayna|yansıma|sır kaplı cam',
  'key|lock|keyhole;anahtar|kilit|çilingir','cheese|milk|cheddar;peynir|süt|kaşar',
  'bird|feathers|nest;kuş|tüy|yuva','kite|string|wind;uçurtma|ip|rüzgâr',
  'cake|birthday|icing;pasta|doğum günü|krema','tree|roots|trunk;ağaç|kök|gövde',
  'road|asphalt|lanes;yol|asfalt|şerit','bicycle|pedals|two wheels;bisiklet|pedal|iki tekerlek',
  'butterfly|caterpillar|wings;kelebek|tırtıl|kanat','volcano|lava|crater;yanardağ|lav|krater',
  'spider|web|eight legs;örümcek|ağ|sekiz bacak','letter|envelope|stamp;mektup|zarf|pul',
  'island|surrounded by water|land;ada|suyla çevrili|kara','violin|bow|four strings;keman|yay|dört tel',
  'tea|teapot|leaves;çay|demlik|yaprak','guitar|six strings|frets;gitar|altı tel|perdeler',
  'elephant|trunk|tusks;fil|hortum|dev kulaklar','candle|wax|wick;mum|erime|fitil',
  'compass|north|magnetic needle;pusula|kuzey|manyetik iğne','doctor|patient|stethoscope;doktor|hasta|stetoskop',
  'cloud|sky|rain;bulut|gökyüzü|yağış','turtle|shell|slow;kaplumbağa|kabuk|yavaş',
  'telescope|stars|lens;teleskop|yıldızlar|mercek','door|hinges|handle;kapı|menteşe|kol',
  'paint|brush|canvas;boya|fırça|tuval','egg|yolk|shell;yumurta|sarı|kabuk'
 ],
 triple:[
  'rainbow|rain|colors|arc;gökkuşağı|yağmur|renkler|yay',
  'library|shelves|books|borrow;kütüphane|raflar|kitaplar|ödünç',
  'desert|dunes|oasis|dry;çöl|kumul|vaha|kurak',
  'airplane|runway|pilot|wings;uçak|pist|pilot|kanatlar',
  'football|goalkeeper|pitch|penalty;futbol|kaleci|saha|penaltı',
  'pizza|crust|mozzarella|slice;pizza|hamur|mozzarella|dilim',
  'hospital|ward|doctor|patient;hastane|servis|doktor|hasta',
  'newspaper|headline|column|reporter;gazete|manşet|köşe|muhabir',
  'kitchen|sink|oven|fridge;mutfak|lavabo|fırın|buzdolabı',
  'theater|curtain|stage|play;tiyatro|perde|sahne|oyun',
  'calendar|month|date|year;takvim|ay|tarih|yıl',
  'museum|exhibit|gallery|artifacts;müze|sergi|galeri|eserler',
  'penguin|bird|ice|flightless;penguen|kuş|buz|uçamayan',
  'keyboard|space bar|type|enter;klavye|boşluk tuşu|yazmak|enter',
  'battery|charge|positive|negative;pil|şarj|artı|eksi',
  'train station|platform|railway|departures;tren istasyonu|peron|demiryolu|kalkışlar',
  'violin|bow|four strings|chin rest;keman|yay|dört tel|çenelik'
 ],
 closest:[
  'autumn|fall season;sonbahar|güz',
  'small|tiny;küçük|ufak','cold|chilly;soğuk|serin','finish|end;bitir|tamamla',
  'reply|answer;yanıt|cevap','gift|present;armağan|hediye','easy|simple;kolay|basit',
  'brave|courageous;cesur|yürekli','home|residence;ev|konut','year|twelve months;yıl|sene',
  'heart|cardiac organ;kalp|yürek','doctor|physician;hekim|doktor','memory|recollection;anı|hatıra'
 ]
};
const variants={
 en:{autumn:['fall'],happy:['glad','cheerful','delighted'],quick:['fast','swift','speedy'],silent:['still','silent','peaceful'],large:['big','enormous','giant','massive'],smart:['intelligent','bright'],begin:['commence'],small:['little','miniature'],reply:['response'],home:['house'],easy:['straightforward'],brave:['fearless','bold'],football:['soccer'],theater:['theatre'],airplane:['plane','aeroplane'],bicycle:['bike'],movie:['film'],pencil:['lead pencil'],ship:['boat'],memory:['remembrance'],finish:['complete','conclude'],road:['highway'],turtle:['tortoise'],bird:['birds'],'train station':['station','railway station']},
 tr:{mutlu:['neşeli','mesut'],büyük:['kocaman'],hızlı:['çabuk','seri'],sessiz:['durgun','huzurlu','dingin'],başla:['başlamak','başlangıç noktası'],akıllı:['zekâlı','zekalı'],nehir:['ırmak'],okul:['mektep'],yanardağ:['volkan'],doktor:['hekim'],kalem:['kurşun kalem'],bitir:['bitirmek','sonlandır'],cesur:['yiğit','korkusuz'],küçük:['minik'],ev:['hane'],uçak:['tayyare'],'tren istasyonu':['gar','istasyon']}
};
export function chainAccepts(raw,answer,lang){
 const key=s=>normalizeWord(s,lang).replace(/[’']/g,'').replace(/[-\s]+/g,' ');
 return [answer,...(variants[lang][answer]||[])].some(v=>key(v)===key(raw));
}
const types=['pair','triple','closest'];
const decks={};
for(const [j,l] of ['en','tr'].entries()){
 decks[l]={};
 for(const k of types){
  const rows=chainBank[l][k].concat(extra[k].map(v=>v.split(';')[j].split('|')));
  decks[l][k]=dailySample(rows,'chain-v1',k,rows.length);
 }
}
const need={pair:3,triple:1,closest:1};
// A word can be the answer of more than one clue, so the word has to rest as well.
const WORD_REST=12;
const restedClues=lang=>{const played=new Map();return (order,day)=>{
 const used=new Set(),recent=new Set(Array.from({length:WORD_REST},(_,i)=>played.get(new Date(Date.parse(day)-(i+1)*86400000).toISOString().slice(0,10))||[]).flat());
 const clues=types.flatMap(k=>{
  const rows=new Set(decks[lang][k]),picks=[];
  for(const row of order.filter(row=>!recent.has(row[0])).concat(order,decks[lang][k]))if(picks.length<need[k]&&rows.has(row)&&!used.has(row[0])){used.add(row[0]);picks.push(row)}
  return dailySample(picks,day,'clue-order',picks.length);
 });
 played.set(day,clues.map(row=>row[0]));return clues;
}};
const all={en:types.flatMap(k=>decks.en[k]),tr:types.flatMap(k=>decks.tr[k])};
const chooseClues={en:restedClues('en'),tr:restedClues('tr')};
export function chainRounds(day,lang){
 if(day>=CHAIN_REST)return rested(all[lang],day,'chain-'+lang,5,chooseClues[lang],CHAIN_REST).map((row,i)=>({kind:['two','two','two','three','closest'][i],row}));
 const used=new Set(),rounds=[];
 for(const [i,k] of types.entries()){
  const n=i===0?3:1,deck=decks[lang][k];
  const start=dailyIndex(day,'chain-'+k,deck.length)*n%deck.length;
  const picks=day<'2026-12-14'?dailySample(chainBank[lang][k],day,lang+'-'+k+'-'+'abc'[i],n):
    deck.slice(start).concat(deck.slice(0,start)).filter(row=>!used.has(row[0])).slice(0,n);
  const ordered=day<'2026-12-14'?picks:dailySample(picks,day,'clue-order',n);
  for(const row of ordered){used.add(row[0]);rounds.push({kind:['two','three','closest'][i],row})}
 }
 return rounds;
}
