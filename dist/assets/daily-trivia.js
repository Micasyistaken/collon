import {dailySample,dailyIndex} from './daily-core.js';
import {active,extras} from './daily-factory.js';
import {quarantine} from './daily-quality-v1.js';
import {duplicateIds,reviewIds} from './daily-holds-v1.js';
const hold=new Set([...duplicateIds,...reviewIds]);
export const dailyPool=(pool,day)=>day<'2026-12-14'?pool:pool.filter(q=>!hold.has(q.id));
const blocked=new Set(quarantine);
export function edition(records,ids){
 const byId=new Map(records.map(q=>[q.id,q]));
 if(!Array.isArray(ids)||ids.length===0||new Set(ids).size!==ids.length)throw Error('Invalid daily edition');
 return ids.map(id=>{
   const q=byId.get(id);
   if(!q)throw Error('Missing daily record');
   return q;
 });
}
// Retired records keep their place so every other day's questions stay put, but are never dealt from RETIRE_START on.
export const RETIRE_START='2026-12-16';
export function withRetired(questions,old,ids,dict){
 const live=new Set(questions.map(q=>q.id)),extra=old.questions.filter(q=>!live.has(q.id)).map(q=>({...q,retired:true}));
 return edition(eligible(questions.concat(extra),dict),ids);
}
const open=(q,day)=>!q.retired||day<(q.from||RETIRE_START);
export async function loadTrivia(){
 const responses=await Promise.all([fetch('./question-pool.json'),fetch('./assets/daily-ids-v1.json'),fetch('./assets/daily-retired-v1.json')]);
 if(responses.some(r=>!r.ok))throw Error('Daily content unavailable');
 const [pool,ids,old]=await Promise.all(responses.map(r=>r.json()));
 return withRetired(pool.questions,old,ids,window.COLLON_TRANSLATIONS);
}
export function eligible(records,dict){
 return records.filter(q=>q&&typeof q.question==='string'&&q.source_knowledge_item_id&&!blocked.has(q.id)&&/^https:\/\/(?:www\.wikidata\.org\/wiki\/Q\d+$|github\.com\/mledoze\/countries\/blob\/master\/countries\.json#[A-Z]{3}$)/.test(q.source_url)&&Number.isInteger(q.answer_index)&&q.answer_index>=0&&q.answer_index<4&&Array.isArray(q.options)&&q.options.length===4&&new Set(q.options).size===4&&dict.questionText[q.question]&&q.options.every(o=>typeof o==='string'&&(dict.options[o]||dict.ui[o])));
}
export function arrange(pool,day){
 const extra=extras(active(day)),ordinal=Math.floor(Date.parse(day)/86400000);
 if(extra.length&&ordinal%3===0)return extra[(Math.floor(ordinal/3)+31)%extra.length];
 pool=dailyPool(pool,day);
 const grouped=new Map();
 for(const q of pool){
 if(!grouped.has(q.category_name))grouped.set(q.category_name,[]);
 grouped.get(q.category_name).push(q);
 }
 const decks=Array.from(grouped.values(),g=>dailySample(g,'edition1',g[0].category_name,g.length));
 const sequence=[];
 for(let i=0;sequence.length<pool.length;i++)for(const deck of decks)if(deck[i])sequence.push(deck[i]);
 // A retired record is replaced by the one whose own day is half a cycle away, so nothing comes back early.
 const on=shift=>sequence[dailyIndex(new Date(Date.parse(day)+shift*86400000).toISOString().slice(0,10),'revealed-edition-1',sequence.length)];
 let shift=0;
 while(!open(on(shift),day))shift=shift?shift+1:Math.floor(sequence.length/2);
 return on(shift);
}
export function walk(valid,date,size=3){
 valid=dailyPool(valid,date);
 if(size===4)valid=valid.filter(q=>!/(Süper Lig|Osmanlı|Türkiye Cumhuriyeti|Tarihi şahsiyetler|Yakın dönem)/i.test(q.category_name)&&!/Baykal|Türkiye|Osmanlı|Türk |İstanbul/i.test(q.question));
 const seen=new Set();
 const run=['easy','medium','hard'].flatMap(difficulty=>{
 const group=valid.filter(q=>q.difficulty===difficulty);
 if(date<'2026-12-14')return dailySample(group,date,'collon-trivia-'+difficulty,3);
 // A record belongs to a single UTC weekday. Category skips can never
 // push the same question into the next day's hand.
 const ordinal=Math.floor(Date.parse(date)/86400000);
 const deck=dailySample(group,'walk-1',difficulty,group.length).filter((_,i)=>i%7===ordinal%7);
 const stride=[17,19,23,29,31,1].find(n=>deck.length%n!==0)||1;
 const start=Math.floor(ordinal/7)*stride%deck.length;
 const ordered=deck.slice(start).concat(deck.slice(0,start)).filter(q=>open(q,date));
 const selected=[];
 for(const q of ordered)if(!seen.has(q.category_name)){
 selected.push(q);seen.add(q.category_name);if(selected.length===size)break;
 }
 for(const q of ordered)if(selected.length<size&&!selected.includes(q))selected.push(q);
 if(selected.length!==size)throw Error('Missing trivia rounds');
 return selected;
 });
 const extra=extras(active(date));
 if(size===3&&extra.length){
  const addition=extra[dailyIndex(date,'new-trivia',extra.length)];
  const index=run.findIndex(q=>q.difficulty===addition.difficulty);
  if(index>=0)run[index]=addition;
 }
 return run;
}
