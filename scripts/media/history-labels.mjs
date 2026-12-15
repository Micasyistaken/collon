// Tarih bankasındaki olayların Wikidata EN/TR adları ve tarihi → artifacts/media/history.json
import {readFileSync,writeFileSync} from 'node:fs';
const UA={'User-Agent':'static-image-prep/1.0'},wait=ms=>new Promise(r=>setTimeout(r,ms));
const bank=JSON.parse(readFileSync('dist/assets/daily-extra-c-history.json','utf8')),ids=[...new Set(bank.map(x=>x.sourceUrl.split('/').pop()))],out={};
for(let i=0;i<ids.length;i+=50){
  for(let n=0;;n++){const r=await fetch('https://www.wikidata.org/w/api.php?format=json&formatversion=2&'+new URLSearchParams({action:'wbgetentities',ids:ids.slice(i,i+50).join('|'),props:'claims|labels|sitelinks',languages:'en|tr'}),{headers:UA});
    if(r.status===429&&n<5){await wait((Number(r.headers.get('retry-after'))||20)*1000);continue}
    for(const e of Object.values((await r.json()).entities))out[e.id]={en:e.labels?.en?.value,tr:e.labels?.tr?.value,wiki:e.sitelinks?.trwiki?.title,links:Object.keys(e.sitelinks||{}).length,years:['P585','P580','P582'].flatMap(p=>(e.claims?.[p]||[]).map(c=>p+':'+c.mainsnak.datavalue?.value.time.match(/^([+-]\d+)/)[1]*1))};
    break}
  await wait(800);
}
writeFileSync('artifacts/media/history.json',JSON.stringify(out));
