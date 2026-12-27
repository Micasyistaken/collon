// node scripts/duel/build-bank.mjs : builds the duel's question bank (server/duel/bank.js) from sourced data only.
// Sources: the site's verified question pool, the Wikidata facts already used by Trivia Walk and the dish games,
// and scripts/duel/wikidata.json (fetch-wikidata.mjs). Every question keeps a link to the record it came from.
// Wording is Collon's own templates; no fact comes from a model or from memory.
//
// Levels. Popularity is the number of Wikipedia language editions (scripts/duel/popularity.json and the counts in
// wikidata.json). Within each kind of question the best-known subjects come first; levels follow from that order and
// from how hard the question itself is (the pool's difficulty, Trivia Walk's level). Level 1 is the normal duel level:
// a known subject, not a giveaway. Level 4 reaches lesser-known but still sourced and worthwhile facts.
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {DUEL} from '../../dist/assets/duel-config.js';

const here=new URL('../../',import.meta.url),read=f=>fs.readFileSync(new URL(f,here),'utf8');
const seeded=s=>{let h=createHash('sha256').update(String(s)).digest(),i=0;return ()=>{if(i>28){h=createHash('sha256').update(h).digest();i=0}const v=h.readUInt32BE(i)/2**32;i+=4;return v}};
const shuffle=(list,seed)=>{const r=seeded(seed),a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clean=s=>String(s||'').replace(/\s*\([^)]*\)\s*$/,'').trim();
const POP=JSON.parse(read('scripts/duel/popularity.json')).links,W=JSON.parse(read('scripts/duel/wikidata.json'));
// Items whose single Wikidata answer is disputed or misleading (Tesla's founders; Sesame Street first aired on NET/PBS, not HBO).
const ITEM_SKIP=new Set(['Q478214','Q155629']);
const COUNTRY_TR=new Set(W.capital.map(r=>clean(r.tr||r.en)));
const VIEWS0=fs.existsSync(new URL('scripts/duel/views.json',here))?JSON.parse(read('scripts/duel/views.json')).views:null;
const qid=s=>(String(s||'').match(/\bQ\d+\b/)||[])[0];
const skipped={},skip=why=>skipped[why]=(skipped[why]||0)+1;

// Share of each kind's subjects, best known first, that go to levels 1, 2, 3 and 4.
const BANDS=[.3,.3,.25,.15];
const groups=new Map();
/**
 * Queues one candidate. pop: popularity used for the level; hard: how much harder the question itself is
 * (-1 a giveaway, 0 normal, 1 hard); answer [en,tr]; others: [[en,tr,pop]] known to be wrong for this item.
 */
function cand(group,c){(groups.get(group)||groups.set(group,[]).get(group)).push(c)}

const out=[];
// Countries by name, with their continents: a wrong country comes from the same part of the world when enough exist,
// so “Smolensk” cannot be answered by ruling out Turkey and Finland.
const CONT=JSON.parse(read('scripts/duel/continents.json')).continents,countryQ=new Map();
for(const r of W.capital){countryQ.set(clean(r.en).toLowerCase(),r.item);countryQ.set(clean(r.tr).toLowerCase(),r.item)}
for(const [alias,q] of [['china','Q148'],['çin','Q148'],['korea','Q884'],['kore','Q884'],['czechia','Q213'],['çekya','Q213'],['ireland','Q27'],['i̇rlanda','Q27'],['irlanda','Q27']])countryQ.set(alias,q);
const region=name=>CONT[countryQ.get(String(name).toLowerCase())]||null;
function finish(c,level){
  // Year questions: wrong years close to the right one, closer at higher levels.
  if(c.year!=null){
    const y=c.year,span=Math.round((y<0?80:y<1500?40:y<1900?16:8)*[2,1.4,1,.6][level-1]),r=seeded(c.id+':y'),got=new Set([y]);
    // An event dated by its start year may run into the next one: that year is never offered as wrong.
    if(c.id.startsWith('wd-battle-'))got.add(y+1);
    const show=v=>v<0?[`${-v} BC`,`MÖ ${-v}`]:[String(v),String(v)];
    c.answer=show(y);c.others=[];
    while(c.others.length<3){const v=y+(r()<.5?-1:1)*(1+Math.floor(r()*span));if(got.has(v)||(y>0&&v<=0)||v>2026)continue;got.add(v);c.others.push([...show(v),50])}
  }
  {const home=region(c.answer[0]);if(home){const near=c.others.filter(o=>(region(o[0])||[]).some(k=>home.includes(k)));if(near.length>=5)c.others=near}}
  // Distractors: wrong answers about as well known as the right one, so none stands out as obviously false.
  const seen=new Set([c.answer[0].toLowerCase(),c.answer[1].toLowerCase()]),ap=Math.log((c.apop||50)+1);
  const near=shuffle(c.others,c.id+':d').map(o=>({o,d:Math.abs(Math.log((o[2]||50)+1)-ap)})).sort((x,y)=>x.d-y.d).slice(0,14).map(x=>x.o);
  const pool=[];
  for(const o of shuffle(near,c.id+':n')){const k0=o[0].toLowerCase(),k1=o[1].toLowerCase();if(seen.has(k0)||seen.has(k1)||!o[0]||!o[1])continue;seen.add(k0);seen.add(k1);pool.push([o[0],o[1]]);if(pool.length===3)break}
  if(pool.length<3)return skip('too few distractors');
  if(c.tr.length>120||c.en.length>120)return skip('question too long');
  // An answer that repeats a word of the question gives itself away (“The Doors” by The Doors, Indian rupee).
  const stem=w=>w.toLowerCase().slice(0,5),words=t=>t.split(/[\s“”'’,.:-]+/).filter(w=>w.length>=4).map(stem);
  const qw=new Set([...words(c.tr),...words(c.en)]);if([...words(c.answer[0]),...words(c.answer[1])].some(w=>qw.has(w)))return skip('giveaway: answer named in the question');
  const up=t=>t.replace(/^(\p{Ll})/u,x=>x.toLocaleUpperCase('tr'));c.tr=up(c.tr);c.en=up(c.en);
  const answer=[c.answer[0],c.answer[1]],opts=shuffle([answer,...pool],c.id+':o'),a=opts.indexOf(answer);
  out.push({id:c.id,cat:c.cat,level,local:c.local||undefined,tr:{q:c.tr,o:opts.map(o=>o[1])},en:{q:c.en,o:opts.map(o=>o[0])},a,src:c.src,lic:licence(c.src),at:c.at||WD_AT});
}

// Source licence by host, and the day the data was read.
const LIC=[[/wikidata\.org/,'CC0 1.0'],[/nobelprize\.org/,'CC0 1.0'],[/fdc\.nal\.usda\.gov/,'CC0 1.0'],[/musicbrainz\.org/,'CC0 1.0'],[/nasa\.gov/,'Public domain (US government)'],[/pubchem\.ncbi/,'Public domain (US government)'],[/wiki(pedia|books)\.org/,'CC BY-SA 4.0']];
const WD_AT=fs.statSync(new URL('scripts/duel/wikidata.json',here)).mtime.toISOString().slice(0,10);
const licence=src=>(LIC.find(([r])=>r.test(src||''))||[0,'see source'])[1];
function fixedQ(c,level){const answer=c.answer,opts=shuffle([answer,...c.wrong],c.id+':o');
  out.push({id:c.id,cat:c.cat,level,tr:{q:c.tr,o:opts.map(o=>o[1])},en:{q:c.en,o:opts.map(o=>o[0])},a:opts.indexOf(answer),src:c.src,lic:licence(c.src),at:c.at})}

// 1) The verified pool, with its English catalogue. Turkish league and Turkish history questions only go to
//    matches where both players play in Turkish.
const POOL_AT=fs.statSync(new URL('dist/question-pool.json',here)).mtime.toISOString().slice(0,10);
const pool=JSON.parse(read('dist/question-pool.json')).questions,box={window:{}};
vm.runInNewContext(read('dist/assets/i18n-en.js'),box);
const english=box.window.COLLON_TRANSLATIONS;
const SPORT=['Basketbol','Bundesliga','Dünya Kupası','Futbol','La Liga','Ligue 1','Motor sporları','Olimpiyatlar','Premier League','Serie A','Süper Lig','Tenis','Voleybol'];
const HISTORY=['Avrupa tarihi','Dünya savaşları','Keşifler tarihi','Orta Çağ','Osmanlı tarihi','Tarihi şahsiyetler','Türkiye Cumhuriyeti tarihi','Yakın dönem tarihi','İlk Çağ'];
const LOCAL=['Süper Lig','Osmanlı tarihi','Türkiye Cumhuriyeti tarihi'];
const HARD={easy:-1,medium:0,hard:1};
for(const q of pool){
  const cat=SPORT.includes(q.category_name)?'spor':HISTORY.includes(q.category_name)?'tarih':null;
  if(!cat){skip('pool: not used by the duel');continue}
  const en=english.questionText[q.question],eo=q.options.map(o=>english.options[o]);
  if(!en||eo.some(o=>!o)){skip('pool: no English');continue}
  const local=LOCAL.includes(q.category_name);
  // Dates and places of birth or death are trivia about the person, not the sport: none for Spor, only hard for Tarih.
  const vital=/(doğmuştur|ölmüştür)\?$/.test(q.question);
  if(vital&&cat==='spor'){skip('pool: birth or death trivia');continue}
  // Player facts only for players most people have heard of; citizenship says less than the national team question.
  if(cat==='spor'&&/vatandaşıdır\?$/.test(q.question)){skip('pool: a player\'s citizenship');continue}
  const player=cat==='spor'&&/(forması giymiş|millî takımı temsil|hangi mevkide)/.test(q.question);
  if(player&&(POP[qid(q.source_url)]||0)<(/mevkide/.test(q.question)?90:70)){skip('pool: player not widely known');continue}
  if(cat==='tarih'&&vital&&((POP[qid(q.source_url)]||0)<(local?60:120)||q.options.some(o=>/MÖ|BC/.test(o)))){skip('pool: birth or death year of a lesser-known or ancient figure');continue}
  if(cat==='tarih'&&/hangi ülkede gerçekleşmiştir\?$/.test(q.question)&&q.options.some(o=>!COUNTRY_TR.has(o))){skip('pool: a historic state among the options');continue}
  if(/cepheleri hangi/.test(q.question)){skip('pool: a front, not an event');continue}
  if(cat==='tarih'&&/nerede gerçekleşmiştir\?$/.test(q.question)){skip('pool: battle site');continue}
  if(cat==='tarih'&&/(nerede (doğmuştur|ölmüştür)|vatandaşıdır)\?$/.test(q.question)){skip('pool: place of birth or death, or a modern citizenship for a historical figure');continue}
  // Kept whole: options and answer are the pool's own, already verified.
  cand('pool:'+q.category_name,{id:q.id,cat,local,pop:POP[qid(q.source_url)]||0,hard:(HARD[q.difficulty]??0)+(vital?2:0),abs:local?[70,45,30,20]:cat==='spor'?[100,65,45,30]:[120,80,50,32],fixed:{tr:{q:q.question.replace('Kulikovskaya','Kulikovo').replace(/^(İlk Çağ'daki|Orta Çağ'daki|Osmanlı dönemindeki|Dünya savaşları kapsamındaki|Yakın dönemdeki|Avrupa tarihindeki|İlk Çağ düşünürü|Tarihî düşünür)\s+/,(m,x)=>/düşünür/.test(x)?m:'').replace(/^\p{Ll}/u,c=>c.toUpperCase()),o:q.options},en:{q:en.replace('Kulikovskaya','Kulikovo'),o:eo},a:q.answer_index},src:q.source_url});
}

// 2) Trivia Walk's Wikidata facts: [English, Turkish, answer, level, item, other true answers].
const {general}=await import(new URL('dist/assets/daily-general.js',here));
const ASK={
  painter:['sanat','“{}” tablosunun ressamı kimdir?','Which artist painted “{}”?'],
  author:['sanat','“{}” adlı eseri hangi yazar kaleme aldı?','Which writer is the author of “{}”?'],
  composer:['sanat','“{}” hangi besteciye aittir?','Which composer wrote “{}”?'],
  director:['film','“{}” filmini kim yönetti?','Who directed “{}”?'],
  band:['eglence','“{}” albümü kime aittir?','Whose album is “{}”?'],
  developer:['eglence','“{}” oyununu hangi stüdyo geliştirdi?','Which studio developed “{}”?'],
  symbol:['bilim','{} elementinin kimyasal simgesi hangisidir?','What is the chemical symbol of {}?'],
  inventor:['bilim','{} kimin keşfi ya da icadı olarak bilinir?','Who is credited with discovering or inventing {}?'],
  moon:['bilim','{} uydusu hangi gezegenin çevresinde döner?','Which planet does the moon {} orbit?'],
  unit:['bilim','“{}” birimi neyi ölçer?','What does the unit “{}” measure?'],
  landmark:['genel','{} hangi ülkede bulunur?','In which country is {}?'],
  continent:['cografya','{} hangi kıtada yer alır?','On which continent is {}?'],
  athlete:['spor','{} hangi sporda ün kazandı?','In which sport did {} make their name?'],
  stadium:['spor','{} stadı hangi şehirdedir?','In which city is the {} stadium?'],
  winner:['spor','{} şampiyonluğunu hangi takım kazandı?','Which team won the {}?'],
  brand:['genel','{} markası hangi ülkede doğdu?','In which country did the brand {} start?'],
  founder:['genel','Hangisi {} şirketinin kurucuları arasındadır?','Which of these people co-founded {}?'],
  breed:['genel','{} ırkının kökeni hangi ülkedir?','Which country does the {} breed come from?']
};
for(const g of general){
  const [cat,trq,enq]=ASK[g.key]||[];if(!cat){skip('general: not used by the duel');continue}
  for(const f of g.facts){
    const [en,tr,ai,level,item,also=[]]=f;
    if(ITEM_SKIP.has(item)){skip('general: disputed answer');continue}
    if(g.key==='inventor'&&(POP[item]||0)<90){skip('general: invention not widely known');continue}
    cand('general:'+g.key,{id:'wd-'+g.key+'-'+item,cat,pop:POP[item]||0,hard:level-2,tr:trq.replace('{}',clean(tr)),en:enq.replace('{}',clean(en)),answer:g.answers[ai],others:g.answers.filter((_,i)=>i!==ai&&!also.includes(i)),src:'https://www.wikidata.org/wiki/'+item});
  }
}

// 3) Dishes and their country of origin (Wikidata P495).
const {dishes}=await import(new URL('dist/assets/daily-dishes-data.js',here));
const countryPop=new Map();for(const r of [...W.city,...W.island,...W.heritage])countryPop.set(r.ansEn,+r.alinks);
const countries=[...new Map(dishes.map(d=>[d.country.en,[d.country.en,d.country.tr,countryPop.get(d.country.en)]])).values()];
for(const d of dishes){
  const name=(d.name.tr+' '+d.name.en).toLowerCase(),c=d.country;
  if([c.tr,c.en].some(n=>name.includes(n.toLowerCase().slice(0,4)))){skip('dish: name gives the country');continue}
  // Readers of the English article, where known, rank dishes better than language counts.
  const dv=VIEWS0?.[d.id];if(dv!=null&&dv<25000){skip('dish: few readers');continue}
  cand('dish',{id:'dish-'+d.id,cat:'yemek',pop:dv??POP[d.id]??0,hard:0,tr:`${d.name.tr} hangi ülkenin mutfağından çıkmıştır?`,en:`Which country's cuisine does ${d.name.en} come from?`,answer:[c.en,c.tr],apop:countryPop.get(c.en),others:countries.filter(x=>x[0]!==c.en),src:d.factSource});
}

// 4) Statements from scripts/duel/wikidata.json. One true answer only; wrong answers come from the same statement kind.
const REL={
  film:{cat:'film',tr:'“{}” filmini kim yönetti?',en:'Who directed “{}”?',min:50},
  tv:{cat:'film',tr:'“{}” dizisi ilk olarak hangi kanalda ya da platformda yayımlandı?',en:'Which channel or service first aired “{}”?',min:36,uses:3},
  album:{cat:'eglence',tr:'“{}” albümü kime aittir?',en:'Whose album is “{}”?',min:32,amin:150},
  song:{cat:'eglence',tr:'“{}” şarkısını kim seslendirdi?',en:'Who recorded “{}”?',min:32,amin:60},
  game:{cat:'eglence',tr:'“{}” oyununu hangi stüdyo geliştirdi?',en:'Which studio developed “{}”?',min:38,uses:2},
  capital:{cat:'cografya',tr:'{} ülkesinin başkenti neresidir?',en:'What is the capital of {}?',min:0,amin:60,by:'ans',easy:.12},
  city:{cat:'cografya',tr:'{} hangi ülkenin şehridir?',en:'Which country is the city of {} in?',min:120,easy:.1,views:150000},
  island:{cat:'cografya',tr:'{} hangi ülkeye bağlıdır?',en:'Which country does {} belong to?',min:62,views:100000},
  highpoint:{cat:'cografya',tr:'{} ülkesinin en yüksek noktası hangisidir?',en:'What is the highest point of {}?',min:0,amin:60,by:'ans'},
  currency:{cat:'genel',tr:'{} ülkesinin para birimi hangisidir?',en:'What is the currency of {}?',min:0,by:'ans',easy:.1},
  heritage:{cat:'genel',tr:'UNESCO Dünya Mirası {} hangi ülkededir?',en:'In which country is the World Heritage Site {}?',min:52,views:90000},
  discovery:{cat:'bilim',tr:'{} kimin keşfi ya da icadı olarak bilinir?',en:'Who is credited with discovering or inventing {}?',min:100,amin:90},
  book:{cat:'sanat',tr:'“{}” adlı eseri kim yazdı?',en:'Who wrote “{}”?',min:55,amin:60},
  building:{cat:'sanat',tr:'{} yapısının mimarı kimdir?',en:'Who was the architect of {}?',min:72,amin:20},
  drink:{cat:'yemek',tr:'{} hangi ülkenin içeceğidir?',en:'Which country does the drink {} come from?',min:28,countries:true,views:40000},
  cheese:{cat:'yemek',tr:'{} peyniri hangi ülkeden çıkmıştır?',en:'Which country does {} cheese come from?',min:22,countries:true,views:25000}
};
// Origins must be sovereign countries (the subjects of the capital statements), not regions.
const COUNTRIES=new Set(W.capital.map(r=>r.item));
const VIEWS=fs.existsSync(new URL('scripts/duel/views.json',here))?JSON.parse(read('scripts/duel/views.json')).views:null;
const LABEL_FIX={Gietaga:'Gitega',Mename:'Manama'};
// Turkish Wikidata labels that are not the names Turkish readers use.
const SUBJECT_FIX={'Kızılyar':'Krasnoyarsk','Kulikovskaya Muharebesi':'Kulikovo Muharebesi'};
const fixS=m=>{const t=clean(m.tr||m.en).replace(/\s+(PDO|DOP|AOP|AOC|DOC)$/,'').replace(/^[\p{L}]{2,12}:(?=\S)/u,'');return SUBJECT_FIX[t]||t};
const CITY_NAMES=new Set([...W.city,...W.capital].map(r=>clean(r.en||'').toLowerCase()).concat(W.capital.map(r=>clean(r.ansEn||'').toLowerCase())));
for(const [key,o] of Object.entries(REL)){
  const items=new Map();
  for(const r of W[key]||[]){const m=items.get(r.item)||{...r,ans:new Map()};m.ans.set(r.ans,[clean(r.ansEn),clean(r.ansTr||r.ansEn),+r.alinks||0]);items.set(r.item,m)}
  const uses=new Map();for(const m of items.values())for(const k of m.ans.keys())uses.set(k,(uses.get(k)||0)+1);
  const answers=new Map();for(const m of items.values())for(const [k,v] of m.ans){if(LABEL_FIX[v[1]])v[1]=LABEL_FIX[v[1]];if(key==='currency'){v[0]=v[0].replace(/^\p{Ll}/u,x=>x.toUpperCase());v[1]=v[1].replace(/^\p{Ll}/u,x=>x.toUpperCase());if(/^[A-Z]{2,4}$/.test(v[0]))continue}if(!o.countries||COUNTRIES.has(k))answers.set(k,v)}
  for(const m of items.values()){
    if(m.ans.size!==1){skip(key+': more than one true answer');continue}
    const [k,answer]=[...m.ans][0];
    if(+m.links<o.min||answer[2]<(o.amin||0)){skip(key+': below the popularity floor');continue}
    // Places: yearly English Wikipedia views decide fame, since bot-made articles inflate language counts.
    if(o.views&&VIEWS&&m.item in VIEWS){const v=VIEWS[m.item]||0;if(v<o.views){skip(key+': too few readers');continue}m.links=v}
    if(/^(bilinmiyor|unknown|anonymous|anonim|various|çeşitli)/i.test(answer[0])||/^(bilinmiyor|anonim|çeşitli)/i.test(answer[1])){skip(key+': unknown author');continue}
    if(key==='building'&&CITY_NAMES.has(clean(m.en).toLowerCase())){skip('building: a city, not a building');continue}
    if(ITEM_SKIP.has(m.item)){skip(key+': disputed answer');continue}
    if(clean(m.en).length<3){skip(key+': title too short to recognise');continue}
    if(key==='drink'&&clean(m.tr||m.en)===clean(m.en)&&/^\p{Ll}/u.test(clean(m.en))){skip('drink: no Turkish name, a generic drink');continue}
    if(key==='album'&&clean(m.en).toLowerCase()===clean(m.ansEn||'').toLowerCase()){skip('album: titled after the artist');continue}
    if(key==='album'&&/^(greatest hits|the best of|best of|gold|live|hits|the hits|the singles|singles|anthology|collection|the collection|unplugged|mtv unplugged|essential|the essential)\b/i.test(m.en)){skip('album: a title many artists share');continue}
    if((uses.get(k)||0)<(o.uses||1)){skip(key+': rare answer');continue}
    if(o.countries&&!COUNTRIES.has(k)){skip(key+': answer is not a country');continue}
    if(key==='book'&&/Epistle|Gospel|Book of|Psalm|Acts of|Revelation|Beatitudes|Quran|Bible/.test(m.en)){skip('book: scripture');continue}
    if([answer[0],m.en].some(x=>/^Q\d+$/.test(x))){skip(key+': no label');continue}
    cand('rel:'+key,{id:'wd-'+key+'-'+m.item,cat:o.cat,pop:o.by==='ans'?answer[2]:+m.links,hard:0,easy:o.easy,tr:o.tr.replace('{}',fixS(m)).replace(/(\S+) peyniri peyniri/,'$1 peyniri'),en:o.en.replace('{}',clean(m.en)),answer:answer.slice(0,2),apop:answer[2],others:[...answers].filter(([x])=>x!==k&&(uses.get(x)||0)>=(o.uses||1)).map(([,v])=>v),src:'https://www.wikidata.org/wiki/'+m.item});
  }
}
// Famous events with their year (Wikidata, Trivia Walk's history set) and well-known battles and wars.
const {famousEvents}=await import(new URL('dist/assets/daily-history-famous.js',here));
const KIND={battle:'tarih',politics:'tarih',treaty:'tarih',disaster:'tarih',space:'bilim',culture:'genel',sport:'spor'};
for(const e of famousEvents)cand('event:'+KIND[e.kind],{id:'wd-event-'+e.id,cat:KIND[e.kind],pop:POP[e.id]||0,hard:0,year:e.year,tr:`${clean(e.tr)} hangi yılda gerçekleşti?`,en:`In which year did this happen: ${clean(e.en)}?`,src:'https://www.wikidata.org/wiki/'+e.id});
{const years=new Map();for(const r of W.battle||[]){const m=years.get(r.item)||{...r,ys:new Set()};m.ys.add(+r.year);years.set(r.item,m)}
 for(const m of years.values()){if(m.ys.size!==1){skip('battle: more than one year');continue}const y=[...m.ys][0];if(y>=2014){skip('battle: recent or ongoing');continue}
  cand('rel:battle',{id:'wd-battle-'+m.item,cat:'tarih',pop:+m.links,hard:0,year:y,tr:`${fixS(m)} hangi yılda ${/(Muharebesi|Çıkarması|Baskını|Katliamı)$/.test(fixS(m))?'yapıldı':/Olayı$/.test(fixS(m))?'oldu':'başladı'}?`,en:`In which year did the ${clean(m.en)} begin?`,src:'https://www.wikidata.org/wiki/'+m.item})}}
// Nobel Prizes (Nobel Prize API, CC0, each prize confirmed by Wikidata). Laureates of other years are wrong answers.
{const N=JSON.parse(read('scripts/duel/nobel.json')),NAME={Physics:['Fizik','Physics','bilim'],Chemistry:['Kimya','Chemistry','bilim'],'Physiology or Medicine':['Tıp','Medicine','bilim'],Literature:['Edebiyat','Literature','sanat'],Peace:['Barış','Peace','genel'],'Economic Sciences':['Ekonomi','Economics','genel']};
 const by=new Map();for(const p of N.people)for(const x of p.prizes){const k=x.cat+'|'+x.year;(by.get(k)||by.set(k,[]).get(k)).push(p)}
 for(const [k,list] of by){const [cat,year]=k.split('|'),[trc,enc,duel]=NAME[cat];if(!duel)continue;
  const winners=new Set(list.map(p=>p.q));
  for(const p of list){const pop=POP[p.q]||0;if(pop<100){skip('nobel: laureate not widely known');continue}
   const shared=list.length>1;
   cand('nobel:'+cat,{id:'nobel-'+p.id+'-'+year,cat:duel,pop,hard:2,abs:[150,100],tr:shared?`Hangisi ${year} Nobel ${trc} Ödülü'nü alanlardan biridir?`:`${year} Nobel ${trc} Ödülü'nü kim aldı?`,en:shared?`Who was one of the winners of the ${year} Nobel Prize in ${enc}?`:`Who won the ${year} Nobel Prize in ${enc}?`,answer:[p.en,p.tr],apop:pop,
    others:N.people.filter(o=>!winners.has(o.q)&&o.prizes.some(x=>x.cat===cat)).map(o=>[o.en,o.tr,POP[o.q]||0]),src:'https://www.nobelprize.org/laureate/'+p.id});
   if(!shared)break}}}
// Chemical symbols: the most common elements are giveaways.
for(const r of (W.element||[]).filter(r=>+r.links>=145))cand('rel:element',{id:'wd-element-'+r.item,cat:'bilim',pop:+r.links,hard:0,easy:.25,tr:`${clean(r.tr||r.en)} elementinin simgesi hangisidir?`,en:`What is the chemical symbol of ${clean(r.en)}?`,answer:[r.ansEn,r.ansEn],others:W.element.filter(x=>x.item!==r.item).map(x=>[x.ansEn,x.ansEn,+x.links]),apop:+r.links,src:'https://www.wikidata.org/wiki/'+r.item});
// Best Picture: other winners are wrong for that ceremony.
for(const r of W.oscar||[])cand('rel:oscar',{id:'wd-oscar-'+r.item,cat:'film',pop:+r.links,hard:0,tr:`${r.year} Oscar töreninde En İyi Film ödülünü hangi film aldı?`,en:`Which film won Best Picture at the ${r.year} Academy Awards?`,answer:[clean(r.en),clean(r.tr||r.en)],others:W.oscar.filter(x=>x.year!==r.year&&Math.abs(x.year-r.year)<=12).map(x=>[clean(x.en),clean(x.tr||x.en),+x.links]),src:'https://www.wikidata.org/wiki/'+r.item});

// Sport from Wikidata (scripts/duel/sport.json): tournament hosts and winners, Olympic hosts, club grounds and
// founding years, where sports began. Single true answers only; past editions only.
{const S=JSON.parse(read('scripts/duel/sport.json')),FIX={Q29999:['Netherlands','Hollanda'],Q174193:['United Kingdom','Birleşik Krallık'],Q15180:['Soviet Union','Sovyetler Birliği'],Q83286:['Yugoslavia','Yugoslavya']},lab=q=>{if(FIX[q])return FIX[q];const l=S.labels[q]||{};return [clean(l.en||''),clean(l.tr||l.en||'')]};
 const yearOf=(r)=>{const m=(S.labels[r.e]?.en||'').match(/\b(18|19|20)\d\d\b/);return m?+m[0]:+r.y};
 const edition=(rows,key)=>{const m=new Map();for(const r of rows){const e=m.get(r.e)||{e:r.e,n:+r.n,y:yearOf(r),v:new Set()};if(r[key])e.v.add(r[key]);m.set(r.e,e)}return [...m.values()]};
 const ALLC=W.capital.filter(r=>+r.links>=250).map(r=>[clean(r.en),clean(r.tr||r.en),+r.links]);
 const ask=(group,e,ans,others,tr,en,extra={})=>{if(e.v.size!==1){skip(group+': not one answer');return}const [a]=[...e.v],al=lab(a);if(!al[0]){skip(group+': no label');return}
  cand('sport:'+group,{id:'wd-'+group+'-'+e.e,cat:'spor',pop:e.n,hard:0,tr,en,answer:al,others:others.filter(o=>o[0]!==al[0]),src:'https://www.wikidata.org/wiki/'+e.e,...extra})};
 const winners=(rows,key='win',popKey)=>{const one=new Map();for(const r of rows)if(r[key])(one.get(r.e)||one.set(r.e,new Set()).get(r.e)).add(r[key]);return [...new Map(rows.filter(r=>r[key]&&one.get(r.e).size===1).map(r=>[r[key],[...lab(r[key]),+(r[popKey]||60)]])).values()]};
 const hosts=[...winners(S.wc,'host'),...winners(S.euro,'host')];
 const done=y=>y&&y<=2025&&![1916,1940,1944].includes(y);
 for(const e of edition(S.wc,'host'))if(done(e.y))ask('wc-host',e,0,hosts,`${e.y} FIFA Dünya Kupası hangi ülkede düzenlendi?`,`Which country hosted the ${e.y} FIFA World Cup?`);
 for(const e of edition(S.wc,'win'))if(done(e.y))ask('wc-win',e,0,winners(S.wc),`${e.y} FIFA Dünya Kupası'nı hangi ülke kazandı?`,`Which country won the ${e.y} FIFA World Cup?`);
 for(const e of edition(S.euro,'host'))if(done(e.y))ask('euro-host',e,0,hosts,`${e.y} Avrupa Futbol Şampiyonası hangi ülkede düzenlendi?`,`Which country hosted UEFA Euro ${e.y}?`);
 for(const e of edition(S.euro,'win'))if(done(e.y))ask('euro-win',e,0,winners(S.euro),`${e.y} Avrupa Futbol Şampiyonası'nı hangi ülke kazandı?`,`Which country won UEFA Euro ${e.y}?`);
 for(const [k,tr,en] of [['summer','Yaz','Summer'],['winter','Kış','Winter']])for(const e of edition(S[k],'host'))if(done(e.y))
  ask(k,e,0,winners(S[k],'host'),`${e.y} ${tr} Olimpiyatları hangi şehirde düzenlendi?`,`Which city hosted the ${e.y} ${en} Olympics?`);
 const season=e=>((S.labels[e.e]?.en||'').match(/\d{4}[–-]\d{2,4}/)||[])[0];
 for(const e of edition(S.ucl,'win')){const ss=season(e);if(!ss){skip('ucl: no season');continue}const cl=+ss.slice(0,4)>=1992;
  ask('ucl',e,0,winners(S.ucl,'win','wn'),cl?`${ss} UEFA Şampiyonlar Ligi'ni hangi kulüp kazandı?`:`${ss} Avrupa Şampiyon Kulüpler Kupası'nı hangi kulüp kazandı?`,cl?`Which club won the ${ss} UEFA Champions League?`:`Which club won the ${ss} European Cup?`)}
 for(const e of edition(S.nba,'win')){const ss=season(e);if(!ss){skip('nba: no season');continue}
  ask('nba',e,0,winners(S.nba,'win','wn'),`NBA'de ${ss} sezonunun şampiyonu hangi takımdır?`,`Which team won the ${ss} NBA championship?`)}
 for(const e of edition(S.f1,'win'))if(done(e.y))ask('f1',e,0,winners(S.f1,'win','wn'),`${e.y} Formula 1 Dünya Şampiyonu kimdir?`,`Who won the ${e.y} Formula One World Drivers' Championship?`);
 const clubs=new Map();for(const r of S.club){const c=clubs.get(r.e)||{e:r.e,n:+r.n,v:new Set(),ys:new Set()};if(r.st)c.v.add(r.st);if(r.y)c.ys.add(+r.y);clubs.set(r.e,c)}
 const grounds=[...new Map(S.club.filter(r=>r.st).map(r=>[r.st,[...lab(r.st),+r.sn]])).values()];
 for(const c of clubs.values()){const [en,tr]=lab(c.e);if(!en)continue;if(c.n<70){skip('club: not widely known');continue}
  ask('ground',c,0,grounds,`${tr} iç saha maçlarını hangi stadyumda oynuyor?`,`Which stadium is the home ground of ${en}?`,{easy:.1});
  if(c.ys.size===1&&c.n>=120)cand('sport:founded',{id:'wd-founded-'+c.e,cat:'spor',pop:c.n,hard:1,year:[...c.ys][0],tr:`${tr} hangi yılda kuruldu?`,en:`In which year was ${en} founded?`,src:'https://www.wikidata.org/wiki/'+c.e});
 }
 const origins=winners(S.origin,'c').filter(o=>countryQ.has(o[0].toLowerCase()));
 for(const e of edition(S.origin,'c'))if(e.v.size===1&&(FIX[[...e.v][0]]||COUNTRIES.has([...e.v][0])))ask('origin',e,0,origins.length>=8?origins:ALLC,`${lab(e.e)[1]} hangi ülkede ortaya çıkmıştır?`,`In which country did ${lab(e.e)[0]} originate?`);
}

// Nutrients per 100 g (USDA FoodData Central, CC0): SR Legacy and, where it has the food, Foundation Foods must agree.
{const F=JSON.parse(read('scripts/duel/fdc.json')),foods=F.foods;
 const M={protein:['protein','protein'],fat:['yağ','fat'],fiber:['lif','fibre'],vitc:['C vitamini','vitamin C'],potassium:['potasyum','potassium'],calcium:['kalsiyum','calcium'],iron:['demir','iron'],sugar:['şeker','sugar'],kcal:['kalori','calories']};
// The winner must hold a real amount, not the largest of four near-zero values.
 const FLOOR={protein:3,fat:3,fiber:2,vitc:15,potassium:250,calcium:60,iron:1.5,sugar:5,kcal:150};
 const giveaway={fat:['oliveoil','butter'],kcal:['oliveoil','butter'],sugar:['honey','date'],water:[]};
 for(const [m,[tr,en]] of Object.entries(M)){
  const r=seeded('fdc:'+m),got={2:0,3:0,4:0},seenSets=new Set();
  for(let t=0;t<3000&&(got[2]<1||got[3]<4||got[4]<4);t++){
   const pick=new Set();while(pick.size<4)pick.add(foods[Math.floor(r()*foods.length)]);const set=[...pick];
   if(set.some(f=>f.sr.v[m]==null||(giveaway[m]||[]).includes(f.id)))continue;
   const key=set.map(f=>f.id).sort().join();if(seenSets.has(key))continue;seenSets.add(key);
   set.sort((a,b)=>b.sr.v[m]-a.sr.v[m]);const ratio=set[0].sr.v[m]/Math.max(set[1].sr.v[m],.01);
   if(ratio<1.25||set[0].sr.v[m]<FLOOR[m])continue;
   // The second analysis, where present, must put the same food first by a clear margin.
   const fo=set.filter(f=>f.fo&&f.fo.v[m]!=null);if(set[0].fo&&set[0].fo.v[m]!=null&&fo.some(f=>f!==set[0]&&f.fo.v[m]*1.1>=set[0].fo.v[m]))continue;
   const level=ratio>=5?2:ratio>=2?3:4;if(got[level]>=(level===2?1:4))continue;got[level]++;
   const id='fdc-'+m+'-'+set.map(f=>f.id).sort().join('-');
   fixedQ({id,cat:'yemek',tr:m==='kcal'?'100 gramı en çok kalori veren hangisidir?':`100 gramında en çok ${tr} bulunan hangisidir?`,en:m==='kcal'?'Which has the most calories per 100 g?':`Which has the most ${en} per 100 g?`,
    answer:[set[0].en,set[0].tr],wrong:set.slice(1).map(f=>[f.en,f.tr]),src:`https://fdc.nal.usda.gov/food-details/${set[0].sr.fdcId}/nutrients`,at:F.read},level);
  }}}

// Planets (NASA NSSDC Planetary Fact Sheet; mass, diameter and orbital period agree with Wikidata).
{const N=JSON.parse(read('scripts/duel/nasa.json')),P=N.planets;
 const M={diameter:['çapı en büyüktür','çapı en küçüktür','the largest diameter','the smallest diameter'],mass:['kütlesi en büyüktür','kütlesi en küçüktür','the greatest mass','the smallest mass'],
  density:['ortalama yoğunluğu en yüksektir','ortalama yoğunluğu en düşüktür','the highest mean density','the lowest mean density'],gravity:['yüzey çekimi en güçlüdür','yüzey çekimi en zayıftır','the strongest surface gravity','the weakest surface gravity'],
  day:['bir günü en uzundur','bir günü en kısadır','the longest solar day','the shortest solar day'],period:['Güneş çevresindeki bir turu en uzun sürer','Güneş çevresindeki bir turu en kısa sürer','the longest orbit around the Sun','the shortest orbit around the Sun'],
  temp:['ortalama sıcaklığı en yüksektir','ortalama sıcaklığı en düşüktür','the highest mean temperature','the lowest mean temperature']};
 const sets=[];for(let a=0;a<8;a++)for(let b=a+1;b<8;b++)for(let c=b+1;c<8;c++)for(let d=c+1;d<8;d++)sets.push([a,b,c,d]);
 for(const [m,[trMax,trMin,enMax,enMin]] of Object.entries(M))for(const dir of [1,-1]){
  if(N.checked[m]===false)continue;const got={1:0,2:0,3:0,4:0};
  for(const s of shuffle(sets,'nasa:'+m+dir)){
   const v=s.map(i=>({p:P[i],x:N.data[m][P[i][0]]})).sort((a,b)=>dir*(b.x-a.x));
   const gap=m==='temp'?Math.abs(v[0].x-v[1].x):dir>0?v[0].x/v[1].x:v[1].x/v[0].x;
   const level=m==='temp'?(gap>=150?1:gap>=60?2:gap>=25?3:0):(gap>=3?1:gap>=1.6?2:gap>=1.2?3:gap>=1.08?4:0);
   if(!level||got[level]>=1)continue;got[level]++;
   fixedQ({id:`nasa-${m}-${dir>0?'max':'min'}-`+s.join(''),cat:'bilim',tr:`Hangi gezegenin ${dir>0?trMax:trMin}?`,en:`Which planet has ${dir>0?enMax:enMin}?`,
    answer:[v[0].p[3],v[0].p[2]],wrong:v.slice(1).map(x=>[x.p[3],x.p[2]]),src:N.source,at:N.read},level);
  }}}

// Molecular formulas (PubChem, matched with Wikidata P274).
{const C=JSON.parse(read('scripts/duel/pubchem.json')),atoms=f=>{const c={};for(const [,e,n] of f.replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).matchAll(/([A-Z][a-z]?)(\d*)/g))c[e]=(c[e]||0)+(+n||1);return JSON.stringify(Object.entries(c).sort())};
 const name=s=>s.split(' ').map((w,i)=>w.length>1&&w===w.toUpperCase()?w:w.toLocaleLowerCase('tr')).join(' ').replace(/^\p{Ll}/u,x=>x.toLocaleUpperCase('tr'));
 const cap=s=>s.replace(/^\p{Ll}/u,x=>x.toUpperCase());
 const size=f=>[...f.replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).matchAll(/[A-Z][a-z]?(\d*)/g)].reduce((a,m)=>a+(+m[1]||1),0);
 const list=C.compounds.filter(c=>c.links>=40&&size(c.formula)<=30&&c.tr&&!/[⁺⁻]/.test(c.formula)&&!/^Ca?H₂O₂$|CaH₂O₂/.test(c.formula));
 for(const c of list)cand('pubchem',{id:'pubchem-'+c.cid,cat:'bilim',pop:c.links,hard:0,easy:.1,tr:`Kapalı formülü ${c.formula} olan bileşik hangisidir?`,en:`Which compound has the molecular formula ${c.formula}?`,
  answer:[cap(c.en),name(c.tr)],apop:c.links,others:list.filter(o=>atoms(o.formula)!==atoms(c.formula)).map(o=>[cap(o.en),name(o.tr),o.links]),src:'https://pubchem.ncbi.nlm.nih.gov/compound/'+c.cid,at:C.read})}

// Album years (MusicBrainz first release, equal to Wikidata P577).
if(fs.existsSync(new URL('scripts/duel/musicbrainz.json',here))){const B=JSON.parse(read('scripts/duel/musicbrainz.json'));
 const GENERIC_ALBUM=/^(greatest hits|the best of|best of|gold|live|hits|the hits|the singles|singles|anthology|collection|the collection|unplugged|mtv unplugged|essential|the essential)\b/i;
 for(const a of B.albums.filter(a=>a.links>=40&&!GENERIC_ALBUM.test(a.en)&&a.en.toLowerCase()!==a.artistEn.toLowerCase()))cand('mb:album',{id:'mb-'+a.rg,cat:'eglence',pop:a.links,hard:1,year:a.year,tr:`“${clean(a.tr||a.en)}” albümü (${clean(a.artistTr||a.artistEn)}) hangi yıl yayımlandı?`,en:`In which year was ${clean(a.artistEn)}'s album “${clean(a.en)}” released?`,src:'https://musicbrainz.org/release-group/'+a.rg,at:B.read})}

// Levels: rank each kind by popularity, drop the giveaways at the top, split the rest into bands, then add the
// question's own hardness. Level 4 is the ceiling.
for(const [, list] of groups){
  list.sort((a,b)=>b.pop-a.pop);
  const easy=Math.floor(list.length*(list[0].easy||0));
  list.forEach((c,i)=>{
    if(i<easy){skip('giveaway: best-known of its kind');return}
    const at=(i-easy)/Math.max(1,list.length-easy);let band=0,acc=0;for(const [j,b] of BANDS.entries()){acc+=b;if(at<acc){band=j;break}}
    // The pool spans every level of fame, so its bands are absolute: below the last one a subject is too obscure.
    if(c.abs){band=c.abs.findIndex(x=>c.pop>=x);if(band<0){skip('pool: subject too obscure');return}}
    const level=band+(c.hard||0)+1;
    if(level<1){skip('giveaway: easy question about a famous subject');return}
    const L=Math.min(4,level);
    if(c.fixed){out.push({id:c.id,cat:c.cat,level:L,local:c.local||undefined,...c.fixed,src:c.src,lic:licence(c.src),at:POOL_AT});return}
    finish(c,L);
  });
}

// Turkish readers' names for clubs, channels and places. Applied to every option and the question text,
// so the right answer is written in the same style as the wrong ones.
const TR_NAMES=[['Fox Broadcasting Company','FOX'],['American Broadcasting Company','ABC'],['Columbia Broadcasting System','CBS'],['National Broadcasting Company','NBC'],
  ['Trafford (Manchester)','Manchester'],['FK Crvena zvezda','Kızılyıldız'],['Crvena zvezda','Kızılyıldız'],['FC Internazionale Milano','Inter'],['Internazionale Milano','Inter'],
  ['A.C. Milan','Milan'],['AC Milan','Milan'],['Hamburger SV','Hamburg'],['FC Bayern Münih','Bayern Münih'],['FC Bayern Munich','Bayern Münih']];
const trName=t=>{for(const [a,b] of TR_NAMES)t=t.split(a).join(b);
  return t.replace(/\b(?:FC|AFC|FK|SL|CF|SK) (?=\p{Lu})/gu,'').replace(/(\p{L}) (?:FC|AFC|CF)\b/gu,'$1')};
for(const q of out){q.tr.q=trName(q.tr.q);q.tr.o=q.tr.o.map(trName)}
// Drop repeated question texts and write the bank.
const seen=new Set(),bank=[];
for(const q of out){
  if(new Set(q.tr.o).size!==q.tr.o.length){skip('options equal after renaming');continue}
  if(['tr','en'].some(lang=>{
    const answer=q[lang].o[q.a]?.toLocaleLowerCase(lang==='tr'?'tr':'en');
    return answer?.length>=3&&q[lang].q.toLocaleLowerCase(lang==='tr'?'tr':'en').includes(answer);
  })){skip('answer appears in question');continue}
  const k=(q.tr.q+'|'+q.tr.o.slice().sort().join('|')).toLowerCase();if(seen.has(k)){skip('repeated question');continue}seen.add(k);bank.push(q)
}
const counts={};for(const c of DUEL.categories)counts[c.id]={1:0,2:0,3:0,4:0,local:0};
for(const q of bank){counts[q.cat][q.level]++;if(q.local)counts[q.cat].local++}
fs.mkdirSync(new URL('server/duel/',here),{recursive:true});
fs.writeFileSync(new URL('server/duel/bank.js',here),'// Built by scripts/duel/build-bank.mjs. Do not edit by hand. Answers stay on the server.\nexport default '+JSON.stringify(bank)+';\n');
console.log('bank',bank.length);for(const [k,v] of Object.entries(counts))console.log(k.padEnd(9),JSON.stringify(v));
if(process.argv.includes('--why'))console.log('skipped',JSON.stringify(skipped));
