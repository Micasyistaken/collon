// animal-picks.mjs → GBIF Backbone sınıflandırması (scripts/media/animal-taxonomy.json) + Wikidata adlarıyla karşılaştırma.
import {writeFileSync} from 'node:fs';
import {picks} from './animal-picks.mjs';
const UA={'User-Agent':'static-image-prep/1.0'},wait=ms=>new Promise(r=>setTimeout(r,ms));
const get=async url=>{for(let n=0;n<6;n++){const r=await fetch(url,{headers:UA}).catch(()=>null);if(r?.ok)return r.json();await wait((Number(r?.headers.get('retry-after'))||5*(n+1))*1000)}throw Error(url)};
const out={};
for(const p of picks){
  const g=await get('https://api.gbif.org/v1/species/match?kingdom=Animalia&strict=true&name='+encodeURIComponent(p.species));
  if(g.rank!=='SPECIES'||g.matchType!=='EXACT'||!g.class||!g.order||!g.family){console.log('GBIF?',p.species,g.matchType,g.status,g.class,g.order,g.family);continue}
  out[p.species]={key:g.acceptedUsageKey||g.usageKey,accepted:g.species,class:g.class,order:g.order,family:g.family,genus:g.genus};
  if(g.species!==p.species)console.log('EŞ AD',p.species,'→',g.species);
}
const names={};
for(let i=0;i<picks.length;i+=80){
  const q=`SELECT ?n ?en ?tr WHERE{VALUES ?n {${picks.slice(i,i+80).map(p=>JSON.stringify(p.species)).join(' ')}} ?x wdt:P225 ?n. OPTIONAL{?x rdfs:label ?en FILTER(lang(?en)="en")} OPTIONAL{?x rdfs:label ?tr FILTER(lang(?tr)="tr")}}`;
  for(const b of (await get('https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(q))).results.bindings)names[b.n.value]??=[b.en?.value,b.tr?.value];
}
const low=s=>(s||'').toLocaleLowerCase('tr');
for(const p of picks){const [en,tr]=names[p.species]||[];if(low(tr)!==low(p.tr)||low(en)!==low(p.en))console.log(p.species,'|',p.en,'~',en,'|',p.tr,'~',tr)}
writeFileSync('scripts/media/animal-taxonomy.json',JSON.stringify(out,null,1)+'\n');
const g={};for(const v of Object.values(out)){(g[v.class+'/'+v.order]??=new Set()).add(v.family)}
for(const k in g)console.log(k,[...g[k]].join(','));console.log(Object.keys(out).length);
