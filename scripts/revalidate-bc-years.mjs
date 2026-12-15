// MÖ yıllarını Wikidata varlık kaydıyla karşılaştırır. Yalnız rapor: node scripts/revalidate-bc-years.mjs ; düzeltme: --write
// --retire: kaynağı kesin yıl vermeyen yayındaki soruları gerekçesiyle rejected yapar; bilgi kaydı ve ilişkisi kalır.
// Yalnız kaynakta yıl kesinliğinde tek değer varsa ve kayıt tam bir yıl kaymışsa düzeltir. İkinci çalıştırma değişiklik yapmaz.
import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {exportQuestionPool} from '../src/core/export.js';
import {hash,normalize,now} from '../src/core/utils.js';
const retire=process.argv.includes('--retire'),write=retire||process.argv.includes('--write'),DB=process.env.QUIZLORA_DATA_FILE||'data/quizlora-bot.json',P={'olay yılı':'P585','doğum yılı':'P569','ölüm yılı':'P570'};
const db=JSON.parse(readFileSync(DB,'utf8')),facts=db.knowledge_items.filter(k=>/^MÖ \d+$/.test(k.object)&&P[k.predicate]),live=new Set(db.questions.filter(q=>q.status==='approved').map(q=>q.knowledge_item_id));
const ids=[...new Set(facts.map(f=>f.external_id))],E={};
for(let i=0;i<ids.length;i+=50)for(let n=0;;n++){const r=await fetch('https://www.wikidata.org/w/api.php?format=json&formatversion=2&'+new URLSearchParams({action:'wbgetentities',ids:ids.slice(i,i+50).join('|'),props:'claims'}),{headers:{'User-Agent':'static-image-prep/1.0'}});if(r.status===429&&n<5){await new Promise(r=>setTimeout(r,20000));continue}if(!r.ok)throw Error('Wikidata '+r.status);Object.assign(E,(await r.json()).entities);break}
const vague=new Set(),report={},reviewed={},fix=new Map();
for(const f of facts){
  const all=(E[f.external_id]?.claims?.[P[f.predicate]]||[]).filter(c=>c.rank!=='deprecated'&&c.mainsnak.datavalue),best=all.some(c=>c.rank==='preferred')?all.filter(c=>c.rank==='preferred'):all;
  const v=best.map(c=>({y:Number(c.mainsnak.datavalue.value.time.match(/^([+-]\d+)/)[1]),p:c.mainsnak.datavalue.value.precision})),years=[...new Set(v.map(x=>x.y))],old=-Number(f.object.slice(3));
  const status=!years.length?'kaynak yok':years.length>1?'birden çok değer':v.some(x=>x.p<9)?'kaynakta kesin yıl yok':years[0]===old?'doğru':years[0]===old-1?'bir yıl kaymış':'farklı';
  const key=(live.has(f.id)?'yayında':'havuz dışı')+' · '+status;report[key]=(report[key]||0)+1;
  if(status==='bir yıl kaymış')fix.set(f.id,`MÖ ${-years[0]}`);
  if(live.has(f.id)&&status==='kaynakta kesin yıl yok')vague.add(f.id);
  if(live.has(f.id)){reviewed[f.id]={item:f.external_id,year:fix.get(f.id)||f.object,status:status==='bir yıl kaymış'?'doğru':status};if(!['doğru','bir yıl kaymış'].includes(status))console.log(`DEĞİŞMEDİ ${f.entity} · ${f.predicate} · ${f.object} · ${status}`)}
}
console.log(report);
if(write&&(fix.size||retire&&vague.size)){
  mkdirSync('artifacts/backups',{recursive:true});const stamp=now().replace(/[:.]/g,'-');copyFileSync(DB,`artifacts/backups/quizlora-bot-${stamp}.json`);copyFileSync('dist/question-pool.json',`artifacts/backups/question-pool-${stamp}.json`);
  const byId=new Map(db.knowledge_items.map(f=>[f.id,f]));
  for(const [id,year] of fix){const f=byId.get(id),key=[f.subject,f.predicate,year].map(normalize).join('|');
    Object.assign(f,{object:year,fact:`${f.subject} | ${f.predicate} | ${year}`,normalized_fact:normalize(`${f.subject} ${f.predicate} ${year}`),fact_key:key,content_hash:hash(key),verified_at:now(),updated_at:now()})}
  for(const q of db.questions.filter(q=>fix.has(q.knowledge_item_id))){
    const f=byId.get(q.knowledge_item_id);q.correct_answer=f.object;q.question_key=`${f.fact_key}|${q.question_type}`;q.updated_at=now();
    // Bir çeldirici artık doğru cevapsa, aynı kategoriden en yakın başka yılla değişir.
    q.wrong_answers=q.wrong_answers.map(w=>{if(w!==f.object)return w;const n=x=>Number(x.slice(3)),pick=facts.filter(x=>x.category_id===f.category_id&&x.predicate===f.predicate&&x.object!==f.object&&!q.wrong_answers.includes(x.object)&&Math.abs(n(x.object)-n(f.object))>2).sort((a,b)=>Math.abs(n(a.object)-n(f.object))-Math.abs(n(b.object)-n(f.object)))[0];console.log('çeldirici değişti:',q.question,w,'→',pick.object);return pick.object});
  }
  if(retire&&vague.size){
    // Günlük oyunların sabit sıralaması bu kayıtlara dayanır: havuzdan çıkar, ayrı dosyada kalır, 2026-12-16'dan itibaren seçilmez.
    const file='dist/assets/daily-retired-v1.json';let kept=[];try{kept=JSON.parse(readFileSync(file,'utf8')).questions}catch{}
    const gone=db.questions.filter(q=>q.status==='approved'&&vague.has(q.knowledge_item_id)),ids=new Set(gone.map(q=>q.id));
    kept.push(...JSON.parse(readFileSync('dist/question-pool.json','utf8')).questions.filter(q=>ids.has(q.id)));writeFileSync(file,JSON.stringify({version:1,from:'2026-12-16',questions:kept})+'\n');
    for(const q of gone){Object.assign(q,{status:'rejected',validation_issues:['source_year_imprecise'],status_reason:'Wikidata kesin yıl vermiyor, yalnız yaklaşık dönem belirtiyor; tek bir yıl doğru cevap sayılamaz.',updated_at:now()});delete reviewed[q.knowledge_item_id]}
    console.log('yayından çıkarılan soru:',gone.length);
  }
  writeFileSync(DB,JSON.stringify(db,null,2)+'\n');await exportQuestionPool({load:async()=>db});
  // Eski Tarih Sıralaması günleri aynı sorulara bağlıdır; yıl etiketi birlikte düzelir.
  const file='dist/assets/daily-extra-c-history.json',bank=JSON.parse(readFileSync(file,'utf8'));
  for(const e of bank)if(fix.has(e.sourceKnowledgeItemId)){e.yearLabel=fix.get(e.sourceKnowledgeItemId);e.year=-Number(e.yearLabel.slice(3))}
  writeFileSync(file,JSON.stringify(bank));console.log('düzeltilen bilgi:',fix.size);
}
if(write){
  // İngilizce katalogda yeni yıl etiketleri (MÖ 490 → 490 BC)
  const file='dist/assets/i18n-en.js',head='window.COLLON_TRANSLATIONS=',text=readFileSync(file,'utf8'),en=JSON.parse(text.slice(head.length).trim().replace(/;$/,'')),before=Object.keys(en.options).length;
  for(const q of JSON.parse(readFileSync('dist/question-pool.json','utf8')).questions)for(const o of q.options)if(/^MÖ \d+$/.test(o)&&!Object.hasOwn(en.options,o))en.options[o]=`${o.slice(3)} BC`;
  const added=Object.keys(en.options).length-before;if(added){writeFileSync(file,head+JSON.stringify(en)+';\n');console.log('yeni İngilizce yıl etiketi:',added)}
}
if(write){mkdirSync('test/fixtures',{recursive:true});writeFileSync('test/fixtures/bc-years.json',JSON.stringify(reviewed,null,1)+'\n')}
