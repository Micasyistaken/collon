// Verified facts only. Display text and distractors are generated locally, never scraped quizzes.
import football from './football.js';
import languages from './language-codes.js';
import {boot,mvp} from './awards.js';
const facts=[];
const at='2026-12-24';
function generate(family,src,rows,tr,en,cat='genel'){
  rows.forEach(([key,subject,turkish,answer,trAnswer=answer,level=1])=>{
    const id='facts-'+family+'-'+key;
    let seed=Array.from(id).reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261);
    const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
    const opts=[[answer,trAnswer]],pool=rows.slice();
    while(pool.length&&opts.length<4){
      const [,,,a,b=a]=pool.splice(random(pool.length),1)[0];
      if(!opts.some(([x,y])=>x===a||y===b))opts.push([a,b]);
    }
    if(opts.length!==4)throw Error(id);
    const a=random(4);[opts[a],opts[0]]=[opts[0],opts[a]];
    facts.push({id,cat,level,family,tr:{q:tr.replace('{}',turkish),o:opts.map(x=>x[1])},
      en:{q:en.replace('{}',subject),o:opts.map(x=>x[0])},a,src:src.replace('{id}',key),at,lic:family==='people'?'CC0 1.0 · Nobel Prize API':'Factual metadata · original questions'});
  });
}
const books=[
 ['Pride and Prejudice','Gurur ve Önyargı','Jane Austen'],['Alice in Wonderland','Alice Harikalar Diyarında','Lewis Carroll'],
 ['Moby Dick','Moby Dick','Herman Melville'],['A Christmas Carol','Bir Noel Şarkısı','Charles Dickens'],
 ['The Adventures of Sherlock Holmes','Sherlock Holmes’un Maceraları','Arthur Conan Doyle'],['Frankenstein','Frankenstein','Mary Shelley'],
 ['War and Peace','Savaş ve Barış','Leo Tolstoy'],['Dracula','Drakula','Bram Stoker'],
 ['The Wonderful Wizard of Oz','Oz Büyücüsü','L. Frank Baum'],['The Brothers Karamazov','Karamazov Kardeşler','Fyodor Dostoyevsky'],
 ['The War of the Worlds','Dünyalar Savaşı','H. G. Wells'],['Les Misérables','Sefiller','Victor Hugo'],
 ['Jane Eyre','Jane Eyre','Charlotte Brontë'],['The Picture of Dorian Gray','Dorian Gray’in Portresi','Oscar Wilde'],
 ['Don Quixote','Don Kişot','Miguel de Cervantes'],['Gulliver’s Travels','Gulliver’in Gezileri','Jonathan Swift'],
 ['The Phantom of the Opera','Operadaki Hayalet','Gaston Leroux'],['Meditations','Kendime Düşünceler','Marcus Aurelius']
];
generate('books','https://www.gutenberg.org/browse/scores/top',books.map(([en,tr,a],i)=>[en,en,tr,a,a,1+i%2]),'“{}” adlı eserin yazarı kimdir?','Who wrote “{}”?');
generate('language','https://www.loc.gov/standards/iso639-2/php/code_list.php',
 languages.map(([code,,en,tr],i)=>[code,code,code,en,tr,i<12?1:i<24?2:3]),'Dil menüsündeki “{}” kodu hangi dili gösterir?','Which language does the ISO code “{}” identify?');
const days=[
 ['World Braille Day','Dünya Braille Günü',1],['International Day of Education','Uluslararası Eğitim Günü',1],
 ['World Radio Day','Dünya Radyo Günü',2],['International Mother Language Day','Uluslararası Ana Dil Günü',2],
 ['World Water Day','Dünya Su Günü',3],['World Poetry Day','Dünya Şiir Günü',3],['World Health Day','Dünya Sağlık Günü',4],
 ['International Jazz Day','Uluslararası Caz Günü',4],['World Bee Day','Dünya Arı Günü',5],['World Press Freedom Day','Dünya Basın Özgürlüğü Günü',5],
 ['World Environment Day','Dünya Çevre Günü',6],['World Oceans Day','Dünya Okyanuslar Günü',6],['World Chess Day','Dünya Satranç Günü',7],
 ['International Day of Peace','Uluslararası Barış Günü',9],['World Food Day','Dünya Gıda Günü',10],['Human Rights Day','İnsan Hakları Günü',12]
];
const month=(n,l)=>new Date(Date.UTC(2024,n-1,1)).toLocaleString(l,{month:'long',timeZone:'UTC'});
generate('calendar','https://www.un.org/en/observances/list-days-weeks',days.map(([en,tr,n],i)=>[en,en,tr,month(n,'en'),month(n,'tr'),i%2+3]),
 '{} hangi ay kutlanır?','In which month is {} observed?');
const units=[['mass','kütle','kilogram'],['length','uzunluk','metre'],['time','zaman','second','saniye'],['temperature','sıcaklık','kelvin'],['electric current','elektrik akımı','ampere','amper'],['amount of substance','madde miktarı','mole','mol'],['luminous intensity','ışık şiddeti','candela','kandela']];
generate('units','https://www.nist.gov/pml/owm/metric-si/si-units',units.map(([en,tr,a,b],i)=>[en,en,tr,a,b,i<5?1:2]),'SI sisteminde {} için kullanılan temel birim hangisidir?','What is the SI base unit for {}?');
const planets=['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'];
const trPlanets=['Merkür','Venüs','Dünya','Mars','Jüpiter','Satürn','Uranüs','Neptün'];
generate('orbit','https://science.nasa.gov/solar-system/planets/',planets.map((a,i)=>[a,i+1,i+1,a,trPlanets[i],i<5?1:2]),'Güneş’e yakınlık sıralamasında {}. gezegen hangisidir?','Counting outwards from the Sun, which planet is number {}?');
const clubs={ARS:'Arsenal',CHE:'Chelsea',MUN:'Manchester United',MCI:'Manchester City',TOT:'Tottenham Hotspur',LIV:'Liverpool',LEI:'Leicester City'};
generate('football','https://www.premierleague.com/en/news/1206108',boot.map(([season,name,c,goals],i)=>[season,season+' · '+goals+' goals for '+clubs[c],season+' · '+clubs[c]+' ile '+goals+' gol',name,name,i<6?3:2]),
 'Premier League’de bu performansla gol kralı olan kimdi ({})?','Who won the Premier League Golden Boot ({})?','spor');
generate('basketball','https://www.nba.com/news/history-mvp-award-winners',mvp.map(([year,name,club])=>[year,year+' · '+name,year+' · '+name,club,club,Number(year.slice(0,4))<2000?3:1]),
 'NBA normal sezon MVP’si olduğu yıl hangi takımdaydı ({})?','Which team did this NBA regular season MVP play for ({})?','spor');
const people=[
 ['26','the photoelectric effect','fotoelektrik etki','Albert Einstein'],
 ['625','The Old Man and the Sea','Yaşlı Adam ve Deniz','Ernest Hemingway'],
 ['914','children’s right to education','çocukların eğitim hakkı','Malala Yousafzai'],
 ['524','the nonviolent campaign for African American civil rights','ABD’de siyahların sivil hakları için şiddetsiz mücadele','Martin Luther King Jr.'],
 ['555','the peaceful end of apartheid in South Africa','Güney Afrika’da apartheid rejiminin barışçıl yollarla sona ermesi','Nelson Mandela'],
 ['339','the discovery of penicillin','penisilinin keşfi','Alexander Fleming'],
 ['4','the discovery of spontaneous radioactivity','kendiliğinden radyoaktivitenin keşfi','Henri Becquerel'],
 ['819','public awareness of human-caused climate change','insan kaynaklı iklim değişikliği konusunda farkındalık','Al Gore']
];
generate('people','https://api.nobelprize.org/2.1/laureate/{id}',people.map(([id,en,tr,name],i)=>[id,en,tr,name,name,i%2+1]),
 'Nobel ödülünün gerekçesinde “{}” konusu geçen kişi hangisidir?','Whose Nobel Prize citation relates to {}?');
export default facts;

// Reuse sourced event dates for timeline questions. Distractors are other real events,
// spaced apart by decades. Keep the original identifiers for already active rooms.
export function curate(raw){
  const events=raw.filter(q=>q.cat==='tarih'&&q.id.startsWith('wd-event-')&&q.level<=2&&!q.local&&
    q.en.q.startsWith('In which year did this happen: ')&&q.tr.q.endsWith(' hangi yılda gerçekleşti?')&&/^\d{4}$/.test(q.en.o[q.a]));
  const year=q=>Number(q.en.o[q.a]);
  const history=[];
  for(const [i,q] of events.entries()){
    const earlier=i%2===0;
    const pool=events.filter(x=>earlier?year(x)-year(q)>=25:year(q)-year(x)>=25);
    if(pool.length<3)continue;
    const choices=[...Array(3)].map((_,j)=>pool.splice((i*17+7*j)%pool.length,1)[0]);
    const a=(Math.imul(i+17,2654435761)>>>29)%4;
    choices.splice(a,0,q);
    history.push({...q,id:'timeline-'+q.id,family:'timeline',a,sources:choices.map(x=>x.src),
      tr:{q:earlier?'Hangisi diğerlerinden önce gerçekleşti?':'Hangisi en yakın tarihte gerçekleşti?',o:choices.map(x=>x.tr.q.split(' hangi yılda')[0])},
      en:{q:earlier?'Which happened first?':'Which happened most recently?',o:choices.map(x=>x.en.q.slice('In which year did this happen: '.length,-1))}});
  }
  let unesco=0,f1=0;
  const active=raw.filter(q=>{
    if(q.id.startsWith('wd-heritage-'))return ++unesco<=12;
    if(q.id.startsWith('wd-f1-'))return ++f1<=8;
    return true;
  });
  return active.concat(facts,history,football).map(q=>{
    if(q.cat!=='spor')return q;
    const sport=q.family||(/^wd-nba-/.test(q.id)||q.tr.o[q.a]==='basketbol'?'basketball':
      /^(q_|wd-(wc|euro|winner|ucl|ground|founded|stadium)-)/.test(q.id)?'football':'other');
    return {...q,sport};
  });
}
