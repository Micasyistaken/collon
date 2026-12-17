// More or Less: Wikipedia page views since July 2015, summed over up to ten editions. node scripts/popular3/fetch-all-time.mjs [en,tr,...]
// Wikimedia Pageviews API, CC0. Articles are pinned by the Wikidata item found in fetch.mjs (cache.json), never by a title guessed per language.
// Every finished series is appended to all-time.jsonl, so a stopped run goes on where it was.
// Anonymous clients may ask 10 times a minute. With a contact address in WIKI_CONTACT the documented limit is 200; this stays at 150.
import {readFileSync,writeFileSync,appendFileSync,existsSync} from 'node:fs';
export const LANGS=['en','tr','es','de','fr','ja','ru','pt','it','zh'],FROM='20150701',TO='20261130';
const here=f=>new URL(f,import.meta.url),contact=process.env.WIKI_CONTACT||'',gap=contact?400:6300,UA='quiz-data-check/1.0'+(contact?` (${contact})`:'');
let next=0,bytes=0;const wait=ms=>new Promise(d=>setTimeout(d,ms));
const get=async url=>{
  for(let n=0;n<30;n++){
    const at=Math.max(Date.now(),next);next=at+gap;await wait(at-Date.now());let r;
    try{r=await fetch(url,{headers:{'user-agent':UA},signal:AbortSignal.timeout(60000)});if(r.ok){const t=await r.text();bytes+=t.length;return JSON.parse(t)}}catch(e){console.log('network',e.message);next=Date.now()+Math.min(300000,5000*(n+1));continue}
    if(r.status===404)return null;if(r.status!==429&&r.status<500)throw Error(r.status+' '+url.slice(0,140));
    next=Math.max(next,Date.now()+1000*Math.max(10,Number(r.headers.get('retry-after'))||0));
  }
  throw Error('still busy');
};
const langs=(process.argv[2]||LANGS.join()).split(','),old=JSON.parse(readFileSync(here('cache.json'),'utf8')).titles;
const links=existsSync(here('sitelinks.json'))?JSON.parse(readFileSync(here('sitelinks.json'),'utf8')):{};
const ids=[...new Set(Object.values(old).map(x=>x.id).filter(Boolean))],need=ids.filter(id=>!links[id]);
for(let i=0;i<need.length;i+=50){
  const r=await get('https://www.wikidata.org/w/api.php?'+new URLSearchParams({action:'wbgetentities',ids:need.slice(i,i+50).join('|'),props:'sitelinks',sitefilter:LANGS.map(l=>l+'wiki').join('|'),format:'json'}));
  for(const [id,e] of Object.entries(r.entities))links[id]=Object.fromEntries(Object.entries(e.sitelinks||{}).map(([k,v])=>[k.replace(/wiki$/,''),v.title]));
  writeFileSync(here('sitelinks.json'),JSON.stringify(links));
}
const file=here('all-time.jsonl'),lines=existsSync(file)?readFileSync(file,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l)):[],series=new Map(lines.map(x=>[x.k,x.v]));
const wiki=ids.flatMap(id=>langs.filter(l=>links[id]?.[l]).map(l=>l+'|'+links[id][l])),t0=Date.now();let n=0;
const readAll=async keys=>{
  const jobs=[...new Set(keys)].filter(k=>!series.has(k));console.log(jobs.length,'series to read, gap',gap,'ms');
  const work=async()=>{while(jobs.length){
    const k=jobs.shift(),cut=k.indexOf('|'),r=await get(`https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${k.slice(0,cut)}.wikipedia/all-access/user/${encodeURIComponent(k.slice(cut+1).replaceAll(' ','_'))}/monthly/${FROM}00/${TO}00`);
    const v=Object.fromEntries((r?.items||[]).map(x=>[x.timestamp.slice(0,6),x.views]));series.set(k,v);appendFileSync(file,JSON.stringify({k,v})+'\n');
    if(++n%50===0)console.log(n,'read',jobs.length,'left',Math.round((Date.now()-t0)/60000),'min',Math.round(bytes/1e6),'MB');
  }};
  await Promise.all(Array.from({length:contact?3:1},work));
};
await readAll(wiki);
// Views are counted under the title a page had at the time. A series that starts late or jumps tenfold and stays there points to a moved
// article; the busiest redirects to it are read too, and one that carried the article before the jump is added to it.
const months=[];for(let y=2015,m=7;y*100+m<=202611;m===12?(y++,m=1):m++)months.push(String(y*100+m));
const median=a=>[...a].sort((x,y)=>x-y)[a.length>>1]||0;
export const jump=v=>{const a=months.map(m=>v[m]||0);let best=0,rate=10;for(let i=1;i<a.length-2;i++){const before=median(a.slice(Math.max(0,i-6),i)),after=median(a.slice(i,i+6)),r=after/Math.max(10,before);if(after>=300&&r>=rate){rate=r;best=i}}return best};
const former=existsSync(here('former-titles.json'))?JSON.parse(readFileSync(here('former-titles.json'),'utf8')):{},checked=existsSync(here('redirects.json'))?JSON.parse(readFileSync(here('redirects.json'),'utf8')):{};
const odd=wiki.filter(k=>jump(series.get(k)));console.log(odd.length,'series with a jump');
for(const k of odd.filter(k=>!checked[k])){
  const l=k.slice(0,k.indexOf('|')),views=new Map();let more={};
  for(let page=0;page<6&&more;page++){const r=await get(`https://${l}.wikipedia.org/w/api.php?`+new URLSearchParams({action:'query',generator:'redirects',titles:k.slice(l.length+1),grdlimit:'500',grdnamespace:'0',prop:'pageviews',format:'json',formatversion:'2',...more}));for(const p of r.query?.pages||[])if(p.pageviews)views.set(p.title,Object.values(p.pageviews).reduce((a,b)=>a+(b||0),0));more=r.continue||null}
  checked[k]=[...views].filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);writeFileSync(here('redirects.json'),JSON.stringify(checked));
}
await readAll(odd.flatMap(k=>checked[k].map(t=>k.slice(0,k.indexOf('|')+1)+t)));
for(const k of odd){
  const at=jump(series.get(k)),early=v=>months.slice(0,at).reduce((a,m)=>a+(v[m]||0),0),own=early(series.get(k));
  const found=checked[k].filter(t=>{const v=early(series.get(k.slice(0,k.indexOf('|')+1)+t));return v>=3000&&v>=3*own});
  if(found.length){former[k]=found;console.log('moved',k,'←',found.join(', '),'from',months[at])}else delete former[k];
}
writeFileSync(here('former-titles.json'),JSON.stringify(former,null,1)+'\n');
console.log('done',n,Math.round(bytes/1e6),'MB');
