// node scripts/duel/fetch-wikidata.mjs : reads the Wikidata statements behind the duel's questions (CC0 1.0).
// For every statement it also keeps how many Wikipedia language editions cover the subject and the answer
// (sitelinks). build-bank.mjs uses those counts as a popularity floor and to set the level.
import fs from 'node:fs';
const UA='collon-duel-bank/1.0'+(process.env.WIKI_CONTACT?` (${process.env.WIKI_CONTACT})`:'');
// item: the subject, ans: the answer item. Only subjects with at least `min` language editions are read.
const rel=(match,min,extra='')=>`SELECT ?item ?en ?tr ?ans ?ansEn ?ansTr ?links ?alinks WHERE {
  ${match} ?item wikibase:sitelinks ?links. FILTER(?links>=${min}) ?ans wikibase:sitelinks ?alinks. ${extra}
  ?item rdfs:label ?en FILTER(lang(?en)='en') OPTIONAL{?item rdfs:label ?tr FILTER(lang(?tr)='tr')}
  ?ans rdfs:label ?ansEn FILTER(lang(?ansEn)='en') OPTIONAL{?ans rdfs:label ?ansTr FILTER(lang(?ansTr)='tr')} }`;
// Literal answers (a chemical symbol or formula) are the same in both languages.
const lit=(match,min)=>`SELECT ?item ?en ?tr ?ansEn ?links WHERE { ${match} ?item wikibase:sitelinks ?links. FILTER(?links>=${min})
  ?item rdfs:label ?en FILTER(lang(?en)='en') OPTIONAL{?item rdfs:label ?tr FILTER(lang(?tr)='tr')} }`;
const Q={
  film:rel('?item wdt:P31 wd:Q11424; wdt:P57 ?ans.',45,'FILTER NOT EXISTS{?item wdt:P136 wd:Q185867}'),
  tv:rel('?item wdt:P31 wd:Q5398426; wdt:P449 ?ans.',30),
  oscar:`SELECT ?item ?en ?tr ?year ?links WHERE { ?item wdt:P31 wd:Q11424; p:P166 ?s; wikibase:sitelinks ?links. ?s ps:P166 wd:Q102427; pq:P585 ?t. BIND(YEAR(?t) AS ?year) FILTER(?year>=1960)
    ?item rdfs:label ?en FILTER(lang(?en)='en') OPTIONAL{?item rdfs:label ?tr FILTER(lang(?tr)='tr')} }`,
  battle:`SELECT ?item ?en ?tr ?year ?links WHERE { VALUES ?k {wd:Q178561 wd:Q198 wd:Q124734} ?item wdt:P31 ?k; wikibase:sitelinks ?links. FILTER(?links>=45)
    {?item wdt:P585 ?t} UNION {?item wdt:P580 ?t} BIND(YEAR(?t) AS ?year)
    ?item rdfs:label ?en FILTER(lang(?en)='en') OPTIONAL{?item rdfs:label ?tr FILTER(lang(?tr)='tr')} }`,
  album:rel('?item wdt:P31 wd:Q482994; wdt:P175 ?ans.',30),
  song:rel('VALUES ?k {wd:Q7366 wd:Q134556} ?item wdt:P31 ?k; wdt:P175 ?ans.',30),
  game:rel('?item wdt:P31 wd:Q7889; wdt:P178 ?ans.',35),
  capital:rel('?item wdt:P31 wd:Q6256; wdt:P36 ?ans.',60),
  city:rel('?item wdt:P31 wd:Q1549591; wdt:P17 ?ans.',90),
  island:rel('?item wdt:P31 wd:Q23442; wdt:P17 ?ans.',60),
  highpoint:rel('?item wdt:P31 wd:Q6256; wdt:P610 ?ans.',60),
  currency:rel('?item wdt:P31 wd:Q6256; wdt:P38 ?ans.',60),
  heritage:rel('?item wdt:P1435 wd:Q9259; wdt:P17 ?ans.',50),
  company:rel('VALUES ?k {wd:Q4830453 wd:Q891723 wd:Q6881511 wd:Q167037} ?item wdt:P31 ?k; wdt:P17 ?ans.',70),
  person:rel('?item wdt:P31 wd:Q5; wdt:P106 wd:Q82955; wdt:P27 ?ans.',150),
  element:lit('?item wdt:P31 wd:Q11344; wdt:P246 ?ansEn.',60),
  formula:lit('?item wdt:P274 ?ansEn. FILTER NOT EXISTS{?item wdt:P31 wd:Q11344}',90),
  discovery:rel('?item wdt:P61 ?ans. ?ans wdt:P31 wd:Q5.',80),
  painting:rel('?item wdt:P31 wd:Q3305213; wdt:P170 ?ans.',45),
  book:rel('?item wdt:P31 wd:Q7725634; wdt:P50 ?ans.',50),
  opera:rel('?item wdt:P86 ?ans. ?ans wdt:P106 wd:Q36834. FILTER NOT EXISTS{VALUES ?no {wd:Q11424 wd:Q5398426 wd:Q7889 wd:Q24862 wd:Q506240 wd:Q202866 wd:Q229390 wd:Q1259759 wd:Q21191270 wd:Q24856} ?item wdt:P31 ?no}',40,'FILTER(?alinks>=40)'),
  building:rel('?item wdt:P84 ?ans.',70),
  drink:rel('?item wdt:P31/wdt:P279* wd:Q40050; wdt:P495 ?ans.',25),
  cheese:rel('?item wdt:P31/wdt:P279* wd:Q10943; wdt:P495 ?ans.',20)
};
const file=new URL('./wikidata.json',import.meta.url);
const out=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{};
out.read=new Date().toISOString().slice(0,10);out.licence='CC0 1.0 (Wikidata)';
const only=process.argv.slice(2);
for(const [k,q] of Object.entries(Q)){
  if(only.length&&!only.includes(k))continue;
  const r=await fetch('https://query.wikidata.org/sparql',{method:'POST',headers:{'user-agent':UA,accept:'application/sparql-results+json','content-type':'application/x-www-form-urlencoded'},body:'query='+encodeURIComponent(q)});
  if(!r.ok){console.log(k,'failed',r.status);continue}
  out[k]=(await r.json()).results.bindings.map(b=>Object.fromEntries(Object.entries(b).map(([n,v])=>[n,v.type==='uri'?v.value.split('/').pop():v.value])));
  console.log(k,out[k].length);await new Promise(s=>setTimeout(s,1500));
}
fs.writeFileSync(file,JSON.stringify(out));
