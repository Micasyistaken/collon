// Şıklardaki yerlerin bağlı olduğu üst yerleri indirir (P131, dört basamak). Önce: node scripts/audit-fetch.mjs
import {readFileSync,writeFileSync} from 'node:fs';
const E=JSON.parse(readFileSync('artifacts/audit/entities.json','utf8')),A={};const wait=ms=>new Promise(r=>setTimeout(r,ms));
let next=[];for(const id in E)for(const pr of ['P19','P20','P276'])for(const x of E[id].c[pr]||[])next.push(x.v);
for(let level=0;level<4;level++){next=[...new Set(next)].filter(i=>!A[i]);const need=next.filter(i=>!E[i]);console.error(level,next.length,need.length);
 for(let i=0;i<need.length;i+=50)for(let n=0;n<9;n++){const r=await fetch('https://www.wikidata.org/w/api.php?'+new URLSearchParams({action:'wbgetentities',format:'json',formatversion:'2',ids:need.slice(i,i+50).join('|'),props:'labels|claims',languages:'tr|en|mul'}),{headers:{'User-Agent':'static-image-prep/1.0'}}).catch(()=>null);if(!r?.ok){await wait(8000);continue}for(const [id,e] of Object.entries((await r.json()).entities))E[id]={tr:e.labels?.tr?.value,en:e.labels?.en?.value||e.labels?.mul?.value,alt:[],c:{P131:(e.claims?.P131||[]).filter(c=>c.rank!=='deprecated'&&c.mainsnak.datavalue).map(c=>({v:c.mainsnak.datavalue.value.id}))},up:1};await wait(300);break}
 const up=[];for(const i of next){A[i]=(E[i]?.c.P131||[]).map(x=>x.v);up.push(...A[i])}next=up}
writeFileSync('artifacts/audit/parents.json',JSON.stringify({A,L:Object.fromEntries(Object.keys(A).map(i=>[i,[E[i]?.tr,E[i]?.en,...(E[i]?.alt||[])].filter(Boolean)]))}));
