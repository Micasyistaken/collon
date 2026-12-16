// More or Less: Wikipedia page views (English + Turkish) over twelve full months. node scripts/popular3/fetch.mjs
// Wikimedia Pageviews API, CC0. Anonymous clients may ask ten times a minute, so this takes about two hours. Finished titles are kept in cache.json, so a stopped run goes on where it was.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const FROM='20251201',TO='20261130',here=f=>new URL(f,import.meta.url),cache=existsSync(here('cache.json'))?JSON.parse(readFileSync(here('cache.json'),'utf8')):{titles:{},views:{}};
const save=()=>writeFileSync(here('cache.json'),JSON.stringify(cache)),wait=ms=>new Promise(d=>setTimeout(d,ms));
const get=async url=>{for(let n=0;n<9;n++){const r=await fetch(url,{headers:{'user-agent':'quiz-data-check/1.0'}});if(r.ok)return r.json();if(r.status===404)return null;if(r.status!==429&&r.status<500)throw Error(r.status+' '+url.slice(0,90));await wait(1000*Math.max(10,Number(r.headers.get('retry-after'))||0))}throw Error('still busy')};
const picks=readFileSync(here('picks.txt'),'utf8').trim().split(/\r?\n/).flatMap(l=>{const k=l.indexOf(':');return l.slice(k+1).split(';').map(t=>({kind:l.slice(0,k),title:t.trim()}))});
const todo=[...new Set(picks.map(p=>p.title))].filter(t=>!cache.titles[t]);
for(let i=0;i<todo.length;i+=40){
  const part=todo.slice(i,i+40),pages=new Map(),step=new Map();let more={};
  do{const r=await get('https://en.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',titles:part.join('|'),redirects:'1',prop:'langlinks|pageprops',ppprop:'wikibase_item|disambiguation',lllang:'tr',lllimit:'500',format:'json',formatversion:'2',...more}));for(const x of [...(r.query.normalized||[]),...(r.query.redirects||[])])step.set(x.from,x.to);for(const p of r.query.pages)pages.set(p.title,{...pages.get(p.title),...p,langlinks:p.langlinks||pages.get(p.title)?.langlinks});more=r.continue||null}while(more);
  for(const t of part){let x=t;for(let n=0;n<4&&step.has(x);n++)x=step.get(x);const p=pages.get(x);if(p&&!p.missing&&!('disambiguation' in (p.pageprops||{})))cache.titles[t]={en:x,tr:p.langlinks?.[0]?.title||null,id:p.pageprops?.wikibase_item};else console.log('no article',t)}
  save();await wait(6300);
}
const jobs=[...new Set(picks.flatMap(p=>{const t=cache.titles[p.title];return t?['en|'+t.en,...(t.tr?['tr|'+t.tr]:[])]:[]}))].filter(k=>!(k in cache.views));console.log(picks.length,'picks',jobs.length,'series to read');
for(const [n,k] of jobs.entries()){const [lang,title]=k.split('|'),r=await get(`https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${lang}.wikipedia/all-access/user/${encodeURIComponent(title.replaceAll(' ','_'))}/monthly/${FROM}00/${TO}00`);cache.views[k]=r?[r.items.reduce((a,x)=>a+x.views,0),r.items.length]:[0,0];if(n%10===0)save();await wait(6300)}
save();console.log('done');
