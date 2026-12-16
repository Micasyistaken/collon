// Word Ladder, third edition: start and target share no letter at all, not even a look-alike (I/İ, O/Ö, S/Ş…).
// Reviewed four-letter words → shortest routes of 4–6 steps → one board per day in dist/assets/daily-ladder-v3.js.
import {writeFileSync} from 'node:fs';
import {lexicon} from '../../dist/assets/daily-lexicon-v1.js';
import {oneLetterApart} from '../../dist/assets/daily-extra-d-engine.js';
const DAYS=400,SKIP={en:'ACRE',tr:'SAND DARA PAYE BULA TALA DADA DUDA BİRE BAĞA GÖZE ŞALE TELA KUMA'},REST={en:30,tr:16};
export const plain=w=>w.replace(/[ÇĞİÖŞÜ]/g,c=>({Ç:'C',Ğ:'G',İ:'I',Ö:'O',Ş:'S',Ü:'U'})[c]);
const apart=(a,b)=>{const s=plain(a);return ![...plain(b)].some(c=>s.includes(c))};
const hash=t=>{let h=2166136261;for(const c of t){h^=c.codePointAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);return (h^h>>>13)>>>0};
function build(lang){
  const words=lexicon[lang].short.filter(w=>!SKIP[lang].split(' ').includes(w)),next=new Map(words.map(w=>[w,words.filter(v=>oneLetterApart(w,v)).sort((a,b)=>hash(w+a)-hash(w+b))])),pool=[];
  for(const start of words){
    const from=new Map([[start,null]]),queue=[start];for(const w of queue)for(const v of next.get(w))if(!from.has(v)){from.set(v,w);queue.push(v)}
    for(const target of queue)if(start<target&&apart(start,target)){const path=[target];while(from.get(path[0]))path.unshift(from.get(path[0]));if(path.length>=5&&path.length<=7)pool.push(hash(lang+start+target)%2?path:path.reverse())}
  }
  pool.sort((a,b)=>hash(a.join())-hash(b.join()));console.log(lang,words.length,'words',pool.length,'pairs');
  const used=new Map(),days=[],busy=new Map();
  for(let d=0;d<DAYS;d++){
    const steps=5+d%3,free=pool.filter(p=>!used.has(p)&&[p[0],p.at(-1)].every(w=>d-(busy.get(w)??-99)>=REST[lang]&&DAYS-d+(busy.get(w+'#')??99)>=REST[lang]));
    // The middle of the route should not look like yesterday's, and the words rarely shown so far come first.
    const recent=new Set(days.slice(-6).flatMap(p=>p.slice(1,-1))),cost=p=>Math.abs(p.length-steps)*2+p.slice(1,-1).filter(w=>recent.has(w)).length*3+((busy.get(w0(p))??0)+(busy.get(w1(p))??0));
    const pick=free.sort((a,b)=>cost(a)-cost(b))[0];if(!pick)throw Error(lang+' runs out on day '+d);
    used.set(pick,d);days.push(pick);for(const w of [pick[0],pick.at(-1)]){if(!busy.has(w+'#'))busy.set(w+'#',d);busy.set(w,d);busy.set(w+'n',(busy.get(w+'n')||0)+1)}
  }
  const h={};days.forEach(p=>h[p.length-1]=(h[p.length-1]||0)+1);console.log('steps',h,'ends',new Set(days.flatMap(p=>[p[0],p.at(-1)])).size);console.log(days.slice(0,12).map(p=>p.join('-')).join('\n'));
  return days;
  function w0(p){return p[0]+'n'}function w1(p){return p.at(-1)+'n'}
}
const text=['en','tr'].map(l=>`${l}:'${build(l).map(p=>p.join('')).join(' ')}'`).join(',\n');
writeFileSync(new URL('../../dist/assets/daily-ladder-v3.js',import.meta.url),`// Word Ladder routes by day: the first and last word share no letter. Built by scripts/ladder3/build.mjs from the reviewed words.
export const LADDER3_START='2026-12-16';
const bank={
${text}
};
const days={};
export function makeLadder3(day,lang){
  const all=days[lang]??=bank[lang].split(' ').map(r=>r.match(/.{4}/gu)),n=Math.round((Date.parse(day)-Date.parse(LADDER3_START))/864e5);
  return all[((n%all.length)+all.length)%all.length];
}
`);
