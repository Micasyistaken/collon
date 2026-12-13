import {releases} from './daily-editions.js';
import {dailySample,dailyIndex} from './daily-core.js';
export function active(day,list=releases){
 return list.findLast(entry=>entry.from<=day)?.content;
}
export const labels={
 'SP.POP.TOTL':['population','nüfus','people','kişi'],
 'AG.LND.TOTL.K2':['land area','kara alanı','km²','km²'],
 'EN.POP.DNST':['population density','nüfus yoğunluğu','people/km²','kişi/km²']
};
export function comparable(a,b){
 if(a.metric!==b.metric||a.unit!==b.unit||a.year!==b.year||a.code===b.code)return false;
 const margin=x=>Math.max(x.value*.05,x.uncertainty??0,.051);
 return [a,b].every(x=>Number.isFinite(x.value)&&x.value>0)&&Math.abs(a.value-b.value)>margin(a)+margin(b);
}
export const sourceFor=metric=>'https://data.worldbank.org/indicator/'+metric;
const cache=new WeakMap();
export function observations(data){
 if(!cache.has(data)){
  const groups=Object.entries(data.series).map(([metric,rows])=>rows.map(([code,value])=>({
   code,value,year:data.year,metric,unit:labels[metric][2],...data.names[code]
  })));
  cache.set(data,groups);
 }
 return cache.get(data);
}
export function comparisons(day,data){
 const groups=observations(data),first=dailyIndex(day,'wdi',groups.length);
 return [0,1].flatMap(n=>{
  const items=groups[(first+n)%groups.length],metric=items[0].metric;
  const deck=dailySample(items,day,metric,items.length),used=new Set(),rounds=[];
  let left=deck.shift();
  used.add(left.code);
  for(const right of deck){
   if(!comparable(left,right)||used.has(right.code))continue;
   used.add(right.code);
   rounds.push({metric,year:left.year,unit:left.unit,left,right,source:sourceFor(metric)});
   if(rounds.length===5)break;
   left=right;
  }
  if(rounds.length!==5)throw Error('Incomplete comparison deck');
  return rounds;
 });
}
export function localText(q,text,lang){
 if(lang==='tr')return text;
 if(!q.factory)return window.collonI18n.english(text);
 return text===q.question?q.english:q.answers[q.options.indexOf(text)];
}
const questions=new WeakMap();
export function extras(data){
 if(!data)return [];
 if(questions.has(data))return questions.get(data);
 const result=data.quiz.map(([metric,index,codes,answer_index,difficulty])=>{
  const [en,tr,unit,unitTr]=labels[metric];
  const item=data.series[metric][index],value=item[1];
  const fmt=l=>value.toLocaleString(l,{maximumFractionDigits:1});
  return {factory:true,id:'wdi-'+metric+'-'+item[0]+'-'+data.year,category_name:'Coğrafya',difficulty,answer_index,
   question:data.year+' Dünya Bankası verilerinde yaklaşık '+fmt('tr-TR')+' '+unitTr+' ('+tr+') hangi ülkeye aittir?',
   english:'Which country recorded a '+en+' of about '+fmt('en-US')+' '+unit+' in '+data.year+'?',
   options:codes.map(c=>data.names[c].tr),answers:codes.map(c=>data.names[c].en),source_url:sourceFor(metric)};
 });
 for(const [id,name,answers,answer_index] of data.sports){
  result.push({factory:true,id:'birth-'+id,category_name:'Spor',difficulty:'hard',answer_index,
   question:name+' hangi yılda doğdu?',english:'In which year was '+name+' born?',
   options:answers,answers,source_url:'https://www.wikidata.org/wiki/'+id});
 }
 const spread=dailySample(result,'mixed','factory',result.length);
 questions.set(data,spread);return spread;
}
