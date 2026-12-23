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
function finish(c,level){
  // Year questions: wrong years close to the right one, closer at higher levels.
  if(c.year!=null){
    const y=c.year,span=Math.round((y<0?80:y<1500?40:y<1900?16:8)*[2,1.4,1,.6][level-1]),r=seeded(c.id+':y'),got=new Set([y]);
    const show=v=>v<0?[`${-v} BC`,`MÖ ${-v}`]:[String(v),String(v)];
    c.answer=show(y);c.others=[];
    while(c.others.length<3){const v=y+(r()<.5?-1:1)*(1+Math.floor(r()*span));if(got.has(v)||(y>0&&v<=0)||v>2026)continue;got.add(v);c.others.push([...show(v),50])}
  }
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
  out.push({id:c.id,cat:c.cat,level,local:c.local||undefined,tr:{q:c.tr,o:opts.map(o=>o[1])},en:{q:c.en,o:opts.map(o=>o[0])},a,src:c.src});
}

// 1) The verified pool, with its English catalogue. Turkish league and Turkish history questions only go to
//    matches where both players play in Turkish.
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
  if(cat==='tarih'&&/(nerede (doğmuştur|ölmüştür)|vatandaşıdır)\?$/.test(q.question)){skip('pool: place of birth or death, or a modern citizenship for a historical figure');continue}
  // Kept whole: options and answer are the pool's own, already verified.
  cand('pool:'+q.category_name,{id:q.id,cat,local,pop:POP[qid(q.source_url)]||0,hard:(HARD[q.difficulty]??0)+(vital?2:0),abs:local?[70,45,30,20]:cat==='spor'?[100,65,45,30]:[120,80,50,32],fixed:{tr:{q:q.question,o:q.options},en:{q:en,o:eo},a:q.answer_index},src:q.source_url});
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
  cand('dish',{id:'dish-'+d.id,cat:'yemek',pop:POP[d.id]||0,hard:0,tr:`${d.name.tr} hangi ülkenin mutfağından çıkmıştır?`,en:`Which country's cuisine does ${d.name.en} come from?`,answer:[c.en,c.tr],apop:countryPop.get(c.en),others:countries.filter(x=>x[0]!==c.en),src:d.factSource});
}

// 4) Statements from scripts/duel/wikidata.json. One true answer only; wrong answers come from the same statement kind.
const REL={
  film:{cat:'film',tr:'“{}” filmini kim yönetti?',en:'Who directed “{}”?',min:50},
  tv:{cat:'film',tr:'“{}” dizisi ilk olarak hangi kanalda ya da platformda yayımlandı?',en:'Which channel or service first aired “{}”?',min:36,uses:3},
  album:{cat:'eglence',tr:'“{}” albümü kime aittir?',en:'Whose album is “{}”?',min:32},
  song:{cat:'eglence',tr:'“{}” şarkısını kim seslendirdi?',en:'Who recorded “{}”?',min:32},
  game:{cat:'eglence',tr:'“{}” oyununu hangi stüdyo geliştirdi?',en:'Which studio developed “{}”?',min:38,uses:2},
  capital:{cat:'cografya',tr:'{} ülkesinin başkenti neresidir?',en:'What is the capital of {}?',min:0,by:'ans',easy:.12},
  city:{cat:'cografya',tr:'{} hangi ülkenin şehridir?',en:'Which country is the city of {} in?',min:120,easy:.1},
  island:{cat:'cografya',tr:'{} hangi ülkeye bağlıdır?',en:'Which country does {} belong to?',min:62},
  highpoint:{cat:'cografya',tr:'{} ülkesinin en yüksek noktası hangisidir?',en:'What is the highest point of {}?',min:0,amin:30,by:'ans'},
  currency:{cat:'genel',tr:'{} ülkesinin para birimi hangisidir?',en:'What is the currency of {}?',min:0,by:'ans',easy:.1},
  heritage:{cat:'genel',tr:'UNESCO Dünya Mirası {} hangi ülkededir?',en:'In which country is the World Heritage Site {}?',min:52},
  discovery:{cat:'bilim',tr:'{} kimin keşfi ya da icadı olarak bilinir?',en:'Who is credited with discovering or inventing {}?',min:85,amin:60},
  book:{cat:'sanat',tr:'“{}” adlı eseri kim yazdı?',en:'Who wrote “{}”?',min:55},
  building:{cat:'sanat',tr:'{} yapısının mimarı kimdir?',en:'Who was the architect of {}?',min:72,amin:20},
  drink:{cat:'yemek',tr:'{} hangi ülkenin içeceğidir?',en:'Which country does the drink {} come from?',min:28,countries:true},
  cheese:{cat:'yemek',tr:'{} peyniri hangi ülkeden çıkmıştır?',en:'Which country does {} cheese come from?',min:22,countries:true}
};
// Origins must be sovereign countries (the subjects of the capital statements), not regions.
const COUNTRIES=new Set(W.capital.map(r=>r.item));
for(const [key,o] of Object.entries(REL)){
  const items=new Map();
  for(const r of W[key]||[]){const m=items.get(r.item)||{...r,ans:new Map()};m.ans.set(r.ans,[clean(r.ansEn),clean(r.ansTr||r.ansEn),+r.alinks||0]);items.set(r.item,m)}
  const uses=new Map();for(const m of items.values())for(const k of m.ans.keys())uses.set(k,(uses.get(k)||0)+1);
  const answers=new Map();for(const m of items.values())for(const [k,v] of m.ans)answers.set(k,v);
  for(const m of items.values()){
    if(m.ans.size!==1){skip(key+': more than one true answer');continue}
    const [k,answer]=[...m.ans][0];
    if(+m.links<o.min||answer[2]<(o.amin||0)){skip(key+': below the popularity floor');continue}
    if((uses.get(k)||0)<(o.uses||1)){skip(key+': rare answer');continue}
    if(o.countries&&!COUNTRIES.has(k)){skip(key+': answer is not a country');continue}
    if(key==='book'&&/Epistle|Gospel|Book of|Psalm|Acts of|Revelation|Beatitudes|Quran|Bible/.test(m.en)){skip('book: scripture');continue}
    if([answer[0],m.en].some(x=>/^Q\d+$/.test(x))){skip(key+': no label');continue}
    cand('rel:'+key,{id:'wd-'+key+'-'+m.item,cat:o.cat,pop:o.by==='ans'?answer[2]:+m.links,hard:0,easy:o.easy,tr:o.tr.replace('{}',clean(m.tr||m.en)),en:o.en.replace('{}',clean(m.en)),answer:answer.slice(0,2),apop:answer[2],others:[...answers].filter(([x])=>x!==k&&(uses.get(x)||0)>=(o.uses||1)).map(([,v])=>v),src:'https://www.wikidata.org/wiki/'+m.item});
  }
}
// Famous events with their year (Wikidata, Trivia Walk's history set) and well-known battles and wars.
const {famousEvents}=await import(new URL('dist/assets/daily-history-famous.js',here));
const KIND={battle:'tarih',politics:'tarih',treaty:'tarih',disaster:'tarih',space:'bilim',culture:'genel',sport:'spor'};
for(const e of famousEvents)cand('event:'+KIND[e.kind],{id:'wd-event-'+e.id,cat:KIND[e.kind],pop:POP[e.id]||0,hard:0,year:e.year,tr:`${clean(e.tr)} hangi yılda gerçekleşti?`,en:`In which year did this happen: ${clean(e.en)}?`,src:'https://www.wikidata.org/wiki/'+e.id});
{const years=new Map();for(const r of W.battle||[]){const m=years.get(r.item)||{...r,ys:new Set()};m.ys.add(+r.year);years.set(r.item,m)}
 for(const m of years.values()){if(m.ys.size!==1){skip('battle: more than one year');continue}const y=[...m.ys][0];if(y>=2014){skip('battle: recent or ongoing');continue}
  cand('rel:battle',{id:'wd-battle-'+m.item,cat:'tarih',pop:+m.links,hard:0,year:y,tr:`${clean(m.tr||m.en)} hangi yılda başladı?`,en:`In which year did the ${clean(m.en)} begin?`,src:'https://www.wikidata.org/wiki/'+m.item})}}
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
for(const r of W.element||[])cand('rel:element',{id:'wd-element-'+r.item,cat:'bilim',pop:+r.links,hard:0,easy:.25,tr:`${clean(r.tr||r.en)} elementinin simgesi hangisidir?`,en:`What is the chemical symbol of ${clean(r.en)}?`,answer:[r.ansEn,r.ansEn],others:W.element.filter(x=>x.item!==r.item).map(x=>[x.ansEn,x.ansEn,+x.links]),apop:+r.links,src:'https://www.wikidata.org/wiki/'+r.item});
// Best Picture: other winners are wrong for that ceremony.
for(const r of W.oscar||[])cand('rel:oscar',{id:'wd-oscar-'+r.item,cat:'film',pop:+r.links,hard:0,tr:`${r.year} Oscar töreninde En İyi Film ödülünü hangi film aldı?`,en:`Which film won Best Picture at the ${r.year} Academy Awards?`,answer:[clean(r.en),clean(r.tr||r.en)],others:W.oscar.filter(x=>x.year!==r.year).map(x=>[clean(x.en),clean(x.tr||x.en),+x.links]),src:'https://www.wikidata.org/wiki/'+r.item});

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
    if(c.fixed){out.push({id:c.id,cat:c.cat,level:L,local:c.local||undefined,...c.fixed,src:c.src});return}
    finish(c,L);
  });
}

// Drop repeated question texts and write the bank.
const seen=new Set(),bank=[];
for(const q of out){const k=q.tr.q.toLowerCase();if(seen.has(k)){skip('repeated question');continue}seen.add(k);bank.push(q)}
const counts={};for(const c of DUEL.categories)counts[c.id]={1:0,2:0,3:0,4:0,local:0};
for(const q of bank){counts[q.cat][q.level]++;if(q.local)counts[q.cat].local++}
fs.mkdirSync(new URL('server/duel/',here),{recursive:true});
fs.writeFileSync(new URL('server/duel/bank.js',here),'// Built by scripts/duel/build-bank.mjs. Do not edit by hand. Answers stay on the server.\nexport default '+JSON.stringify(bank)+';\n');
console.log('bank',bank.length);for(const [k,v] of Object.entries(counts))console.log(k.padEnd(9),JSON.stringify(v));
if(process.argv.includes('--why'))console.log('skipped',JSON.stringify(skipped));
