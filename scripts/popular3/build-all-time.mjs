// all-time.jsonl → dist/assets/daily-popular-all-time.js. LANGS=en,tr limits the editions; every item is summed over the same list.
// PARTIAL=1 leaves out items whose series are not all downloaded yet, for trying the game out.
import {readFileSync,writeFileSync} from 'node:fs';
const here=f=>new URL(f,import.meta.url),read=f=>JSON.parse(readFileSync(here(f),'utf8'));
const LANGS=(process.env.LANGS||'en,tr,es,de,fr,ja,ru,pt,it,zh').split(','),FROM='2015-07-01',TO='2026-11-30';
const {titles}=read('cache.json'),links=read('sitelinks.json'),series=new Map(readFileSync(here('all-time.jsonl'),'utf8').split('\n').filter(Boolean).map(l=>{const x=JSON.parse(l);return [x.k,x.v]}));
// Former titles of moved articles (former-titles.json: {"en|New": ["Old"]}) belong to the same article; their views are added.
let former={};try{former=read('former-titles.json')}catch{}
// Redirects that were about something else before the move, so their views are not the article's.
const OTHER=new Set(['es|The Henry Stickmin Collection','de|Grand-Canyon-Nationalpark','es|Half-Life: Source','fr|Half-Life: Uplink','fr|Half-Life: Source','zh|半条命：起源','en|Drake discography','ja|フォース (スター・ウォーズ)','ja|アニメ化','pt|Pilha','es|Rap','it|Musica rap','it|Storia del rap','fr|Date de consommation recommandée','zh|模因','ru|Старшие арканы','it|Razze equine','it|Giumenta','en|Swimmer']);
// Left out after looking at the yearly figures, because a total would mislead.
const OUT={'Bible':'English views rose about thirtyfold from 2019 to 2022, which does not look like human interest','Cleopatra':'views rose many times over in several languages from 2020 to 2025, which does not look like human interest','Wikipedia':'counts visits to the site about itself','Overwatch':'the item is the series, not the game','Toast':'views before 2021 are under a title that now means something else','Hip-hop':'views before December 2024 are under a title that could not be told apart','Balloon':'only four editions','Van cat':'only four editions'};
const {popular}=await import('../../dist/assets/daily-popular.js'),items=[],waiting=[],left=[];
for(const x of popular.items){
  if(OUT[x.en]){left.push(x.en+' ('+OUT[x.en]+')');continue}
  const id=Object.values(titles).find(t=>t.en===x.page)?.id,site=links[id];if(!site){left.push(x.en+' (no Wikidata item)');continue}
  const keys=LANGS.filter(l=>site[l]).map(l=>l+'|'+site[l]),all=keys.flatMap(k=>[k,...(former[k]||[]).map(t=>k.slice(0,3)+t).filter(t=>!OTHER.has(t))]);
  if(all.some(k=>!series.has(k))){waiting.push(x.en);continue}
  const value=all.reduce((n,k)=>n+Object.values(series.get(k)).reduce((a,b)=>a+b,0),0);
  if(!site.en||value<1000){left.push(x.en+' ('+value+')');continue}
  items.push({kind:x.kind,en:x.en,tr:x.tr,value,id,page:site.en,...(site.tr?{trPage:site.tr}:{}),...(keys.length<LANGS.length?{editions:keys.length}:{})});
}
if(waiting.length&&!process.env.PARTIAL)throw Error(waiting.length+' items still wait for their views');
console.log('left out:',left.join('; ')||'none','| waiting:',waiting.length,'| not in every edition:',items.filter(x=>x.editions).length);
writeFileSync(new URL('../../dist/assets/daily-popular-all-time.js',import.meta.url),`// Wikipedia page views since July 2015 (the first month the API has), people only (no bots), summed over the editions in langs. Wikimedia Pageviews API, CC0, read 2026-12-17. Built by scripts/popular3/build-all-time.mjs.\nexport const popularAll={from:'${FROM}',to:'${TO}',langs:${JSON.stringify(LANGS)},items:[\n${items.map(x=>JSON.stringify(x)).join(',\n')}\n]};\n`);
console.log(items.length,'things written');
