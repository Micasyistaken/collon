import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const h=s=>createHash('sha256').update(s).digest('hex');
const bank={};
for(const [l,f] of [['en','weave-en.final.json'],['tr','weave-tr.json']]){
  const p=JSON.parse(readFileSync(f));
  // deterministic shuffle so consecutive days do not share words
  p.sort((a,b)=>h('weave7'+l+a.flat().join()).localeCompare(h('weave7'+l+b.flat().join())));
  // greedy reorder: avoid sharing any word with previous 7 days
  const out=[],rest=p.slice();
  while(rest.length){const recent=new Set(out.slice(-7).flatMap(x=>x.flat()));let i=rest.findIndex(x=>!x.flat().some(w=>recent.has(w)));if(i<0)i=0;out.push(rest.splice(i,1)[0])}
  bank[l]=out.map(([r,c])=>r.join('')+c.join('')).join('.');
  console.log(l,out.length);
}
writeFileSync('daily-weave-v2.js',`// Generated offline. 7x7 Word Weave bank: 4 row + 4 column words per day.
// Words: EN word-list (MIT), TR lemmas filtered by frequency (wordfreq) and
// morphology (zeyrek), then editorially reviewed. Each entry is 56 letters.
const raw=${JSON.stringify(bank)};
const cache={};
export function weaveBank(locale){
 return cache[locale]??=raw[locale].split('.').map(s=>{const w=[...s],word=i=>w.slice(i*7,i*7+7).join('');return [[0,1,2,3].map(word),[4,5,6,7].map(word)]});
}
`);
