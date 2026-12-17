// Alphabet Run: reads the Wiktionary entries of the words picked in words-tr.txt and words-en.txt. node scripts/alphabet/fetch.mjs
// Turkish and English Wiktionary, CC BY-SA 4.0; fifty entries per request, one request every seven seconds. raw-*.json is kept out of git.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const here=f=>new URL(f,import.meta.url),wait=ms=>new Promise(d=>setTimeout(d,ms));
for(const l of ['tr','en']){
  const file=here(`raw-${l}.json`),raw=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
  const words=[...new Set(readFileSync(here(`words-${l}.txt`),'utf8').trim().split(/\r?\n/).flatMap(x=>x.slice(x.indexOf(':')+1).split(',').map(w=>w.trim())))].filter(w=>!(w in raw));
  for(let i=0;i<words.length;i+=50){
    const part=words.slice(i,i+50),r=await fetch(`https://${l}.wiktionary.org/w/api.php`,{method:'POST',headers:{'user-agent':'quiz-data-check/1.0'},body:new URLSearchParams({action:'query',prop:'revisions',rvprop:'ids|content',rvslots:'main',titles:part.join('|'),format:'json',formatversion:'2'})});
    if(!r.ok){console.log(r.status);await wait(1000*Math.max(20,Number(r.headers.get('retry-after'))||0));i-=50;continue}
    const q=(await r.json()).query;for(const w of part)raw[w]=null;
    for(const p of q.pages)if(!p.missing)raw[p.title]={rev:p.revisions[0].revid,text:p.revisions[0].slots.main.content};
    writeFileSync(file,JSON.stringify(raw));await wait(7000);
  }
  console.log(l,Object.keys(raw).length,'read; missing:',Object.keys(raw).filter(w=>!raw[w]).join(', ')||'none');
}
