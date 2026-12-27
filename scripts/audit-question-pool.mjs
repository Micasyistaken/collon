// Yayındaki soruları güncel Wikidata kayıtlarıyla karşılaştırır. Önce: node scripts/audit-fetch.mjs
// Yalnız rapor: node scripts/audit-question-pool.mjs → artifacts/audit/report.json
import {readFileSync,writeFileSync} from 'node:fs';
import {localizeHistoryLabel} from '../src/core/history-labels.js';
import {POSITIONS,placeName} from '../src/core/labels-tr.js';
import {normalize} from '../src/core/utils.js';
const E=JSON.parse(readFileSync('artifacts/audit/entities.json','utf8')),db=JSON.parse(readFileSync(process.env.QUIZLORA_DATA_FILE||'data/quizlora-bot.json','utf8'));
const F=new Map(db.knowledge_items.map(k=>[k.id,k])),pool=JSON.parse(readFileSync('dist/question-pool.json','utf8')).questions;
const P={'doğum yeri':'P19','ölüm yeri':'P20','vatandaşı olduğu ülke':'P27','oynadığı mevki':'P413','temsil ettiği millî takım':'P1532','gerçekleştiği ülke':'P17','gerçekleştiği yer':'P276','doğum yılı':'P569','ölüm yılı':'P570','olay yılı':'P585'},DATE=new Set(['P569','P570','P585']);
const year=v=>{const n=Number(v[0].match(/^([+-]\d+)/)[1]);return n<0?`MÖ ${-n}`:String(n)},same=(a,b)=>normalize(a)===normalize(b);
// Etiket → adaylar: şıkların hangi kayda ait olduğunu bulmak için
const byLabel={};
for(const f of db.knowledge_items){const p=P[f.predicate],e=E[f.external_id];if(!p||DATE.has(p)||!e)continue;for(const x of e.c[p]||[]){const o=E[x.v];if(o)for(const l of [o.tr,o.en,...o.alt])if(l)((byLabel[p]??={})[normalize(l)]??=new Set()).add(x.v)}}
const report=[];
for(const q of pool){
  const f=F.get(q.source_knowledge_item_id),p=P[f.predicate],e=E[f.external_id],answer=q.options[q.answer_index],issues=[],add=(type,detail)=>issues.push({type,...detail});
  if(q.options.some(o=>!String(o).trim()))add('boş şık',{});
  if(new Set(q.options.map(normalize)).size<4)add('yinelenen şık',{options:q.options});
  if(q.options.some(o=>/^Q\d+$/.test(o))||/\bQ\d{3,}\b/.test(q.question))add('etiketsiz kayıt',{});
  if(String(answer).length>=3&&q.question.toLocaleLowerCase('tr').includes(String(answer).toLocaleLowerCase('tr')))add('cevap soru metninde',{});
  if(p){
    if(!e)add('kaynak kaydı yok',{});
    else{
      const names=[e.tr,e.en,...e.alt].filter(Boolean);
      if(!names.some(n=>same(n,f.entity)||same(localizeHistoryLabel(n),f.entity)))add('konu adı kaynakta yok',{was:f.entity,tr:e.tr,en:e.en});
      else if(e.tr&&!same(e.tr,f.entity)&&same(e.en||'',f.entity))add('konunun Türkçe adı var',{was:f.entity,tr:e.tr});
      const all=e.c[p]||[],best=all.some(x=>x.best)?all.filter(x=>x.best):all;
      if(DATE.has(p)){const y=[...new Set(best.filter(x=>x.v[1]>=9).map(x=>year(x.v)))];if(!best.length)add('kaynakta değer yok',{});else if(!y.length)add('kaynakta kesin yıl yok',{});else if(y.length>1)add('kaynakta birden çok yıl',{y,answer});else if(y[0]!==answer)add('yıl değişmiş',{y:y[0],answer})}
      else{
        const L=id=>{const o=E[id];return [o?.tr,o?.en,...(o?.alt||[])].filter(Boolean).flatMap(n=>[n,placeName(n),...(POSITIONS[n]?[POSITIONS[n]]:[])])},hit=best.find(x=>L(x.v).some(n=>same(n,answer)));
        if(!all.length)add('kaynakta değer yok',{answer});
        else if(!hit)add(all.some(x=>L(x.v).some(n=>same(n,answer)))?'cevap tercih edilen değer değil':'cevap kaynakta yok',{answer,now:best.map(x=>E[x.v]?.tr||E[x.v]?.en)});
        // Aynı özelliğin başka bir kaynak değeri çeldirici olamaz.
        const also=q.options.filter((o,i)=>i!==q.answer_index&&all.some(x=>L(x.v).some(n=>same(n,o))));if(also.length)add('ikinci doğru şık',{also,answer});
        for(const o of q.options){const ids=[...(byLabel[p]?.[normalize(o)]||[])];if(!ids.length)continue;const tr=[...new Set(ids.map(i=>E[i].tr).filter(Boolean))];if(ids.every(i=>E[i].tr&&!same(E[i].tr,o)&&same(E[i].en||'',o)))add('şıkkın Türkçe adı var',{was:o,tr});else if(ids.every(i=>!E[i].tr)&&!ids.some(i=>E[i].tr))add('şıkkın Türkçe adı yok',{was:o})}
      }
    }
  }
  if(issues.length)report.push({id:q.id,category:q.category_name,predicate:f.predicate,question:q.question,options:q.options,answer,source:q.source_url,issues});
}
const count={};for(const r of report)for(const i of r.issues)count[i.type]=(count[i.type]||0)+1;
writeFileSync('artifacts/audit/report.json',JSON.stringify(report,null,1));console.log(pool.length,'soru,',report.length,'işaretli');console.log(count);
if(process.argv.includes('--critical'))for(const r of report.filter(x=>x.issues.some(i=>['konu adı kaynakta yok','cevap tercih edilen değer değil','cevap kaynakta yok','cevap soru metninde'].includes(i.type))))
  console.log(JSON.stringify({id:r.id,category:r.category,question:r.question,answer:r.answer,source:r.source,issues:r.issues.filter(i=>['konu adı kaynakta yok','cevap tercih edilen değer değil','cevap kaynakta yok','cevap soru metninde'].includes(i.type))}));
