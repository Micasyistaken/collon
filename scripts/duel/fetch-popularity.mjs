// node scripts/duel/fetch-popularity.mjs : number of Wikipedia language editions (sitelinks) for every Wikidata item
// behind a duel question, so the bank can keep only subjects that are known around the world. Wikidata, CC0.
import fs from 'node:fs';
const here=new URL('../../',import.meta.url),read=f=>fs.readFileSync(new URL(f,here),'utf8');
const UA='collon-duel-bank/1.0'+(process.env.WIKI_CONTACT?` (${process.env.WIKI_CONTACT})`:'');
const ids=new Set(),q=s=>{const m=String(s||'').match(/\b(Q\d+)\b/);if(m)ids.add(m[1])};
for(const x of JSON.parse(read('dist/question-pool.json')).questions)q(x.source_url);
const {general}=await import(new URL('dist/assets/daily-general.js',here));for(const g of general)for(const f of g.facts)q(f[4]);
const {famousEvents}=await import(new URL('dist/assets/daily-history-famous.js',here));for(const e of famousEvents)q(e.id);
for(const p of JSON.parse(read('scripts/duel/nobel.json')).people)q(p.q);
const {dishes}=await import(new URL('dist/assets/daily-dishes-data.js',here));for(const d of dishes)q(d.id);
const file=new URL('./popularity.json',import.meta.url),old=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')).links:{};
const out={read:new Date().toISOString().slice(0,10),links:old},list=[...ids].filter(x=>!(x in old));
for(let i=0;i<list.length;i+=250){
  const query=`SELECT ?item ?links WHERE { VALUES ?item {${list.slice(i,i+250).map(x=>'wd:'+x).join(' ')}} ?item wikibase:sitelinks ?links }`;
  const r=await fetch('https://query.wikidata.org/sparql',{method:'POST',headers:{'user-agent':UA,accept:'application/sparql-results+json','content-type':'application/x-www-form-urlencoded'},body:'query='+encodeURIComponent(query)});
  if(!r.ok){console.log(r.status,'at',i,'- retrying');await new Promise(s=>setTimeout(s,5000));i-=250;continue}
  for(const b of (await r.json()).results.bindings)out.links[b.item.value.split('/').pop()]=+b.links.value;
  await new Promise(s=>setTimeout(s,1200));
}
fs.writeFileSync(file,JSON.stringify(out));
console.log('items',list.length,'with links',Object.keys(out.links).length);
