import {edit} from './editor.js';
import {budget,rawPath,read,root,write} from './io.js';
import {observation} from '../sources/factory.js';

const terms=[['SP.POP.TOTL','population','nüfus'],['AG.LND.TOTL.K2','land area','kara alanı'],['EN.POP.DNST','population density','nüfus yoğunluğu']];
// One wording pair per metric, grounded in an actual set of comparable distractors.
export function samples(content){
 const tasks=[];
 for(const [metric,en,tr] of terms){
  const values=new Map(content.series[metric]);
  const row=content.quiz.find(([m,,codes])=>m===metric&&new Set(codes.map(c=>values.get(c))).size===4);
  if(!row)continue;
  const support={year:content.year,values:row[2].map(code=>[code,values.get(code)])};
  for(const language of ['en','tr'])tasks.push({id:metric+'-'+row[1],language,term:language==='en'?en:tr,support});
 }
 return tasks;
}
export function prompts(){
 const records=[];
 for(const [metric,en,tr] of terms){
  const {data,digest}=read(rawPath(metric));
  const support=['TR','DE','AU','CA'].map(c=>observation(data[1].find(r=>r.country.id===c),metric,'2022'));
  for(const language of ['en','tr'])records.push({id:metric,language,term:language==='en'?en:tr,support:{version:digest.slice(0,10),year:2022,unit:support[0].unit,values:support.map(r=>[r.code,r.value])}});
 }
 return records;
}
export async function benchmark(limits){
 const result=await edit(prompts(),budget({...limits,invocations:Math.min(6,limits.invocations)}));
 if(result.generated)write(root+'benchmark.json',result);
 return result;
}
