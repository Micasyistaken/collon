// node scripts/duel/fetch-nobel.mjs : Nobel Prize laureates from the Nobel Prize API v2.1 (CC0, terms read 2026-12-24:
// https://www.nobelprize.org/about/terms-of-use-for-api-nobelprize-org-and-data-nobelprize-org/), cross-checked with
// Wikidata P166 (award received, with its year). Only prizes both sources agree on are kept.
import fs from 'node:fs';
const UA='collon-duel-bank/1.0'+(process.env.WIKI_CONTACT?` (${process.env.WIKI_CONTACT})`:'');
const get=async u=>{const r=await fetch(u,{headers:{'user-agent':UA,accept:'application/json'}});if(!r.ok)throw Error(r.status+' '+u);return r.json()};
const people=[];
for(let off=0;;off+=100){
  const j=await get(`https://api.nobelprize.org/2.1/laureates?limit=100&offset=${off}`);
  for(const l of j.laureates){if(!l.knownName?.en||!l.wikidata?.id)continue;people.push({id:l.id,q:l.wikidata.id,en:l.knownName.en,prizes:(l.nobelPrizes||[]).map(p=>({year:+p.awardYear,cat:p.category.en}))})}
  if(j.laureates.length<100)break;await new Promise(s=>setTimeout(s,700));
}
const CAT={Q38104:'Physics',Q44585:'Chemistry',Q80061:'Physiology or Medicine',Q37922:'Literature',Q35637:'Peace',Q47170:'Economic Sciences'};
const q=`SELECT ?p ?award ?year ?tr WHERE { VALUES ?award {${Object.keys(CAT).map(x=>'wd:'+x).join(' ')}} ?p p:P166 ?s. ?s ps:P166 ?award; pq:P585 ?t. BIND(YEAR(?t) AS ?year) OPTIONAL{?p rdfs:label ?tr FILTER(lang(?tr)='tr')} }`;
const r=await fetch('https://query.wikidata.org/sparql',{method:'POST',headers:{'user-agent':UA,accept:'application/sparql-results+json','content-type':'application/x-www-form-urlencoded'},body:'query='+encodeURIComponent(q)});
const wd=new Set(),tr={};for(const b of (await r.json()).results.bindings){const p=b.p.value.split('/').pop();wd.add(p+'|'+CAT[b.award.value.split('/').pop()]+'|'+b.year.value);if(b.tr)tr[p]=b.tr.value}
let kept=0,dropped=0;
for(const p of people){p.tr=tr[p.q]||p.en;p.prizes=p.prizes.filter(x=>{const ok=wd.has(p.q+'|'+x.cat+'|'+x.year);ok?kept++:dropped++;return ok})}
fs.writeFileSync(new URL('./nobel.json',import.meta.url),JSON.stringify({read:new Date().toISOString().slice(0,10),licence:'CC0 1.0 (Nobel Prize API; Wikidata)',source:'https://api.nobelprize.org/2.1/laureates',people:people.filter(p=>p.prizes.length)}));
console.log('laureates',people.length,'prizes kept',kept,'dropped (Wikidata disagrees or has no year)',dropped);
