// cache.json → dist/assets/daily-popular.js. names.json holds the display names that the article titles do not give: {"pick":["en","tr"]}.
// PARTIAL=1 builds from an unfinished download, for trying the game out.
import {readFileSync,writeFileSync} from 'node:fs';
const here=f=>new URL(f,import.meta.url),read=f=>JSON.parse(readFileSync(here(f),'utf8')),{titles,views}=read('cache.json'),names=read('names.json'),FROM='2025-12-01',TO='2026-11-30';
const picks=readFileSync(here('picks.txt'),'utf8').trim().split(/\r?\n/).flatMap(l=>{const k=l.indexOf(':');return l.slice(k+1).split(';').map(t=>({kind:l.slice(0,k),title:t.trim()}))});
const plain=t=>t.replace(/ \([^)]*\)$/,''),items=[],ids=new Set(),left=[],waiting=[];
for(const {kind,title} of picks){
  const a=titles[title];if(!a||ids.has(a.id)){left.push(title+(a?' (same article)':' (no article)'));continue}
  const en=views['en|'+a.en],tr=a.tr?views['tr|'+a.tr]:[0,12];
  if(!en||!tr){waiting.push(title);continue}
  // A series must cover all twelve months, otherwise the totals cannot be compared.
  if(en[1]!==12||a.tr&&tr[1]!==12&&tr[1]!==0){left.push(`${title} (${en[1]}/${tr[1]} months)`);continue}
  ids.add(a.id);const [e,t]=names[title]||[plain(title),a.tr?plain(a.tr):null];
  items.push({kind,en:e,tr:t||e,value:en[0]+tr[0],page:a.en,...(a.tr?{trPage:a.tr}:{}),...(t?{}:{check:true})});
}
if(waiting.length&&!process.env.PARTIAL)throw Error(waiting.length+' titles still wait for their views');
for(const l of ['en','tr']){const seen=new Map();for(const x of items){const k=x[l].toLocaleLowerCase(l);if(seen.has(k))console.log('same name',l,x[l]);seen.set(k,x)}}
console.log('without a Turkish name:',items.filter(x=>x.check).map(x=>x.en).join('; ')||'none');console.log('left out:',left.join('; ')||'none');
const rows=items.map(({check,...x})=>JSON.stringify(x)).join(',\n');
writeFileSync(new URL('../../dist/assets/daily-popular.js',import.meta.url),`// Wikipedia page views, English and Turkish editions together, people only (no bots), ${FROM} to ${TO}. Wikimedia Pageviews API, CC0, read 2026-12-16. Built by scripts/popular3/build.mjs.\nexport const popular={from:'${FROM}',to:'${TO}',items:[\n${rows}\n]};\n`);
console.log(items.length,'things written');
