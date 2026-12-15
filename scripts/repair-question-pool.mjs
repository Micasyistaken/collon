// Denetimde bulunan hataları düzeltir. Önce: node scripts/audit-fetch.mjs && node scripts/audit-parents.mjs. Rapor: node scripts/repair-question-pool.mjs ; yazma: --write
// Soru kimliği ve şık yerleri korunur. Doğrulanamayan soru review olur; bilgi kaydı silinmez. İkinci çalıştırma değişiklik yapmaz.
import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {exportQuestionPool} from '../src/core/export.js';
import {hash,normalize,now,shuffleStable} from '../src/core/utils.js';
import {questionText} from '../src/core/questions.js';
import {POSITIONS,placeName} from '../src/core/labels-tr.js';
const write=process.argv.includes('--write'),DB=process.env.QUIZLORA_DATA_FILE||'data/quizlora-bot.json',rd=f=>JSON.parse(readFileSync(f,'utf8'));
const db=rd(DB),E=rd('artifacts/audit/entities.json'),{A,L}=rd('artifacts/audit/parents.json'),pool=rd('dist/question-pool.json').questions;
const F=new Map(db.knowledge_items.map(k=>[k.id,k])),live=db.questions.filter(q=>q.status==='approved'),same=(a,b)=>normalize(a)===normalize(b);
const P={'doğum yeri':'P19','ölüm yeri':'P20','vatandaşı olduğu ülke':'P27','oynadığı mevki':'P413','temsil ettiği millî takım':'P1532','gerçekleştiği ülke':'P17','gerçekleştiği yer':'P276'},PLACE=new Set(['P19','P20','P276']);
const bad=o=>/https?:|genid|^Q\d+$/.test(o),names=i=>[E[i]?.tr,E[i]?.en,...(E[i]?.alt||[]),...(L[i]||[])].filter(Boolean);
// 1. Elle incelenen kaynak farkları
const ENTITY={'Q1231697':'Battle of Samarra','Q315806':'Jacek Bąk'};                                  // "Driving car" Wikidata'da bir yıl duran yanlış etiketti
const ANSWER={'Q1095287|P20':'Bursa','Q174798|P19':'Manisa','Q316443|P20':'İstanbul','Q935|P569':'1642'}; // kaynağın bugünkü tercih edilen değeri
const REVIEW={'Q83275|P569':'kaynakta iki doğum yılı','Q4808954|P569':'kaynakta iki doğum yılı','Q10125|P19':'kaynağın bugünkü değeri farklı','Q77245|P19':'kaynağın bugünkü değeri farklı'};
const tag=f=>f.tags.find(t=>/^P\d+$/.test(t)),changed=new Map(),review=new Map(),en={};
const note=(q,t)=>changed.set(q.id,[...(changed.get(q.id)||[]),t]);
const local=(o,p,f)=>{const n=p==='P413'?(POSITIONS[o]||o):P[f.predicate]?placeName(o):o;if(n!==o)en[n]=o;return n};
const liveFacts=[...new Set(live.map(q=>F.get(q.knowledge_item_id)))];
const setFact=f=>{const key=[f.subject,f.predicate,f.object].map(normalize).join('|');Object.assign(f,{fact:`${f.subject} | ${f.predicate} | ${f.object}`,normalized_fact:normalize(`${f.subject} ${f.predicate} ${f.object}`),fact_key:key,content_hash:hash(key),updated_at:now()})};
for(const f of liveFacts){const p=tag(f),k=f.external_id+'|'+p,before=f.entity+'|'+f.object;
  if(ENTITY[f.external_id]){f.subject=f.subject.replace(f.entity,ENTITY[f.external_id]);f.entity=ENTITY[f.external_id]}
  if(ANSWER[k])f.object=ANSWER[k];else if(p)f.object=local(f.object,p,f);
  if(before!==f.entity+'|'+f.object)setFact(f)}
// 2. Mevkiler: spor dalı ve üst/alt ilişki
const posId={};for(const id in E)for(const x of E[id].c.P413||[])for(const n of names(x.v)){const t=POSITIONS[n]||n;(posId[t]??=new Set()).add(x.v)}
const up=i=>{const s=new Set(),go=x=>{for(const y of E[x]?.c.P279||[])if(E[y.v]?.c.P641&&!s.has(y.v)){s.add(y.v);go(y.v)}};go(i);return s};
const sport=i=>(E[i]?.c.P641||[]).map(x=>x.v),ids=(m,o)=>[...(m[o]||[])];
const kin=(a,b)=>a===b||up(a).has(b)||up(b).has(a);
const answerPos=f=>(E[f.external_id]?.c.P413||[]).map(x=>x.v).filter(i=>names(i).some(n=>same(POSITIONS[n]||n,f.object)));
// 3. Yerler: biri diğerinin içindeyse ikisi de doğru sayılabilir
const placeId={};for(const i in A)for(const n of L[i])(placeId[normalize(placeName(n))]??=new Set()).add(i);
const above=i=>{const s=new Set(),go=x=>{for(const y of A[x]||[])if(!s.has(y)){s.add(y);go(y)}};go(i);return s};
const countries=new Set(Object.values(E).flatMap(e=>[...(e.c.P17||[]),...(e.c.P27||[])].flatMap(x=>names(x.v)))),CITY=new Set(['Hamburg','Milet','Antik Atina']);
const country=o=>countries.has(o)&&!CITY.has(o);
const FAMILY=[['Antik Roma','Roma Cumhuriyeti','Roma İmparatorluğu','Batı Roma İmparatorluğu'],['Birleşik Krallık','İngiltere','Büyük Britanya Krallığı','Büyük Britanya ve İrlanda Birleşik Krallığı','İngiltere Krallığı','İskoçya Krallığı','İskoçya','Galler'],['Almanya','Nazi Almanyası','Alman İmparatorluğu','Alman Krallığı','Doğu Almanya','Batı Almanya'],['Rusya','Rus İmparatorluğu','Sovyet Sosyalist Cumhuriyetler Birliği'],['İtalya','İtalya Krallığı'],['Hollanda','Hollanda Krallığı'],['Macaristan','Macaristan Krallığı'],['Danimarka','Danimarka-Norveç','Norveç'],['Konstantinopolis','İstanbul'],['İzmir','Smyrna'],['Türkiye','Osmanlı İmparatorluğu'],['Portekiz','Portekiz Krallığı'],['Çin Halk Cumhuriyeti','Qing Hanedanı'],['Polonya','Polonya Krallığı','Polonya-Litvanya Birliği']];
const family=(a,b)=>FAMILY.some(g=>g.includes(a)&&g.includes(b));
function wrong(f,o){ // şık neden kullanılamaz?
  const p=tag(f);if(!P[f.predicate])return '';
  if(bad(o))return 'bağlantı adresi';if(same(o,f.object))return 'yinelenen';if(family(o,f.object))return 'aynı yerin başka adı';
  const values=E[f.external_id]?.c[p]||[];if(values.some(x=>names(x.v).some(n=>same(n,o)||same(POSITIONS[n]||n,o)&&p==='P413')))return 'kaynakta o da doğru';
  if(o==='Estados Unidos')return 'yanlış kayıt';
  if(p==='P413'){const a=answerPos(f),b=ids(posId,o);if(a.length&&!b.some(y=>a.some(x=>sport(y).some(s=>sport(x).includes(s)))))return 'başka spor dalı';if(a.some(x=>b.some(y=>sport(x).some(s=>sport(y).includes(s))&&kin(x,y))))return 'üst/alt mevki'}
  if(PLACE.has(p)){if(country(o)&&!country(f.object))return 'yer yerine ülke';const b=placeId[normalize(o)]||[];for(const x of values)for(const y of b)if(above(x.v).has(y)||above(y).has(x.v))return 'biri diğerinin içinde'}
  return '';
}
const choices={};for(const f of liveFacts)if(P[f.predicate])((choices[f.category_id+'|'+f.predicate]??=new Set()).add(f.object));
const any={};for(const f of liveFacts)if(P[f.predicate])((any[f.predicate]??=new Set()).add(f.object));
for(const q of live){
  const f=F.get(q.knowledge_item_id),p=tag(f);
  const why=REVIEW[f.external_id+'|'+p]||(bad(f.object)?'kaynakta değer bilinmiyor':f.object==='Estados Unidos'?'kaynak yanlış kayda bağlı':'');
  if(why){review.set(q.id,why);continue}
  const text=questionText(f);if(text!==q.question){note(q,`soru: ${q.question} → ${text}`);q.question=text}
  if(q.correct_answer!==f.object){note(q,`cevap: ${q.correct_answer} → ${f.object}`);q.correct_answer=f.object}
  if(!P[f.predicate])continue;
  q.wrong_answers=q.wrong_answers.map(o=>{const n=local(o,p,f);if(n!==o)note(q,`şık: ${o} → ${n}`);return n});
  q.wrong_answers.forEach((o,i)=>{
    const reason=wrong(f,o)||(q.wrong_answers.findIndex(x=>same(x,o))<i?'yinelenen':'');if(!reason)return;
    const ok=x=>!wrong(f,x)&&!q.wrong_answers.some(y=>same(x,y));
    const pick=[choices[f.category_id+'|'+f.predicate],any[f.predicate]].map(s=>shuffleStable([...s].filter(ok).sort(),q.id+i)[0]).find(Boolean);
    if(!pick){review.set(q.id,'uygun çeldirici yok: '+reason);return}
    note(q,`şık (${reason}): ${o} → ${pick}`);q.wrong_answers[i]=pick;
  });
  if(text.toLocaleLowerCase('tr-TR').includes(f.object.toLocaleLowerCase('tr-TR'))&&f.object.length>3)review.set(q.id,'cevap soruda geçiyor');
}
for(const id of review.keys())changed.delete(id);
const kinds={};for(const l of changed.values())for(const t of l){const k=t.split(/:| \(/)[0]+(t.match(/\((.*?)\):/)?.[1]?' · '+t.match(/\((.*?)\):/)[1]:'');kinds[k]=(kinds[k]||0)+1}
console.log('düzelen soru',changed.size,kinds);const rv={};for(const r of review.values())rv[r]=(rv[r]||0)+1;console.log('incelemeye alınan',review.size,rv);
writeFileSync('artifacts/audit/changes.json',JSON.stringify({changed:[...changed],review:[...review].map(([id,r])=>[id,r,live.find(q=>q.id===id).question])},null,1));
if(write&&(changed.size||review.size)){
  const stamp=now().replace(/[:.]/g,'-'),was=new Map(pool.map(q=>[q.id,q]));mkdirSync('artifacts/backups',{recursive:true});
  copyFileSync(DB,`artifacts/backups/quizlora-bot-${stamp}.json`);copyFileSync('dist/question-pool.json',`artifacts/backups/question-pool-${stamp}.json`);
  for(const q of live){if(changed.has(q.id)){q.question_key=`${F.get(q.knowledge_item_id).fact_key}|${q.question_type}`;q.updated_at=now()}
    if(review.has(q.id))Object.assign(q,{status:'review',validation_issues:['source_audit'],status_reason:review.get(q.id),updated_at:now()})}
  // Günlük oyunların sabit sırası bu kayıtlara dayanır: havuzdan çıkan soru ayrı dosyada kalır, `from` gününden sonra seçilmez.
  const file='dist/assets/daily-retired-v1.json',kept=rd(file);for(const id of review.keys())if(!kept.questions.some(q=>q.id===id))kept.questions.push({...was.get(id),from:'2026-12-17'});writeFileSync(file,JSON.stringify(kept)+'\n');
  writeFileSync(DB,JSON.stringify(db,null,2)+'\n');await exportQuestionPool({load:async()=>db});
  // İngilizce katalog: yeni Türkçe metin, var olan İngilizce karşılığını alır.
  const cat='dist/assets/i18n-en.js',head='window.COLLON_TRANSLATIONS=',dict=JSON.parse(readFileSync(cat,'utf8').slice(head.length).trim().replace(/;$/,'')),text=new Map();
  for(const q of live)if(changed.has(q.id)&&was.get(q.id).question!==q.question){text.set(q.id,q);dict.questionText[q.question]??=dict.questionText[was.get(q.id).question].replace('Driving Car in the Ancient Age','the Battle of Samarra in Antiquity')}
  const keep=new Set([...live.filter(q=>q.status==='approved'),...kept.questions].map(q=>q.question));for(const k of Object.keys(dict.questionText))if(!keep.has(k))delete dict.questionText[k];
  for(const [tr,label] of Object.entries(en))dict.options[tr]??=label;
  dict.options['1642']??='1642';writeFileSync(cat,head+JSON.stringify(dict)+';\n');
  const hist='dist/assets/daily-extra-c-history.json',bank=rd(hist);for(const e of bank){const q=text.get(e.questionId);if(q)e.tr=q.question.replace(/ hangi yılda gerçekleşmiştir\?$/,'')}writeFileSync(hist,JSON.stringify(bank));
  console.log('yazıldı');
}
