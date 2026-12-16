// Checks every picked event against Wikidata and writes the ones whose year is confirmed there.
// node scripts/history3/build.mjs · Line format: English Wikipedia title|year|kind|en|tr|(other title to try)
import {readFileSync,writeFileSync} from 'node:fs';
const here=new URL('./',import.meta.url),picks=readFileSync(new URL('picks.txt',here),'utf8').trim().split(/\r?\n/).map(l=>{const [title,year,kind,en,tr,other]=l.split('|');return {title,year:Number(year),kind,en,tr,other}});
// Waits as long as the server asks when it is busy.
const get=async url=>{for(let n=0;n<6;n++){const r=await fetch(url,{headers:{'user-agent':'quiz-data-check/1.0'}});if(r.ok)return r.json();if(r.status!==429&&r.status<500)throw Error(r.status+' '+url.slice(0,60));await new Promise(d=>setTimeout(d,1000*Math.max(15,Number(r.headers.get('retry-after'))||0)))}throw Error('still busy')};
const PROPS=['P585','P580','P1619','P619','P571','P577','P569','P1191'],entity=new Map();
const ask=async titles=>{for(let i=0;i<titles.length;i+=40){
  const url='https://www.wikidata.org/w/api.php?'+new URLSearchParams({action:'wbgetentities',sites:'enwiki',titles:titles.slice(i,i+40).join('|'),props:'claims|sitelinks',sitefilter:'enwiki',redirects:'yes',format:'json'});
const json=await get(url);
  for(const e of Object.values(json.entities||{}))if(e.id&&e.sitelinks?.enwiki)entity.set(e.sitelinks.enwiki.title,e);await new Promise(d=>setTimeout(d,6300))}};
// Redirected titles are resolved by Wikipedia first.
const real=new Map(),all=[...new Set(picks.flatMap(p=>[p.other,p.title]).filter(Boolean))];
for(let i=0;i<all.length;i+=40){const r=await get('https://en.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',titles:all.slice(i,i+40).join('|'),redirects:'1',format:'json',formatversion:'2'}));
  const step=new Map([...(r.query.normalized||[]),...(r.query.redirects||[])].map(x=>[x.from,x.to])),gone=new Set(r.query.pages.filter(p=>p.missing).map(p=>p.title));for(const t of all.slice(i,i+40)){let x=t;for(let n=0;n<4&&step.has(x);n++)x=step.get(x);if(!gone.has(x))real.set(t,x)}await new Promise(d=>setTimeout(d,6300))}
await ask([...new Set(real.values())]);
const years=e=>PROPS.flatMap(p=>(e.claims?.[p]||[]).filter(c=>c.rank!=='deprecated'&&c.mainsnak.datavalue).map(c=>{const v=c.mainsnak.datavalue.value,m=/^([+-])0*(\d+)-/.exec(v.time);return {p,year:(m[1]==='-'?-1:1)*Number(m[2]),precision:v.precision}})).filter(x=>x.precision>=9);
const out=[],missing=[];
for(const p of picks){
  let done=false;const notes=[];
  for(const t of [p.other,p.title]){const e=entity.get(real.get(t));if(!e)continue;const found=years(e),hit=found.find(x=>x.year===p.year);notes.push(e.id+' '+found.map(x=>x.p+':'+x.year).join(' '));if(hit){out.push({id:e.id,prop:hit.p,kind:p.kind,year:p.year,en:p.en,tr:p.tr});done=true;break}}
  if(!done)missing.push(p.title+' | '+p.year+' | '+(notes.join(' ; ')||'no entity'));
}
out.sort((a,b)=>a.year-b.year);if(new Set(out.map(e=>e.en)).size!==out.length)throw Error('duplicate');
const read=new Date().toISOString().slice(0,10);
writeFileSync(new URL('../../dist/assets/daily-history-famous.js',here),`// Famous events. Years confirmed against Wikidata (CC0), read ${read}; \`prop\` is the statement used. Negative years are BC.\nexport const famousEvents=${JSON.stringify(out).replaceAll('},{','},\n{')};\n`);
console.log(out.length,'confirmed',Object.entries(out.reduce((a,e)=>(a[e.kind]=(a[e.kind]||0)+1,a),{})).join(' '));console.log(missing.join('\n'));
