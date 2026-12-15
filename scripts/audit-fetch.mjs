// Soru havuzu denetimi için güncel Wikidata kayıtlarını indirir: node scripts/audit-fetch.mjs → artifacts/audit/entities.json
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
const file='artifacts/audit/entities.json',wait=ms=>new Promise(r=>setTimeout(r,ms)),PROPS=['P19','P20','P27','P413','P1532','P17','P276','P131','P569','P570','P585','P31','P279','P641'];
mkdirSync('artifacts/audit',{recursive:true});
const out=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
async function load(ids){
  ids=[...new Set(ids)].filter(id=>/^Q\d+$/.test(id)&&!out[id]);
  for(let i=0;i<ids.length;i+=50){
    const q=new URLSearchParams({action:'wbgetentities',format:'json',formatversion:'2',ids:ids.slice(i,i+50).join('|'),props:'labels|aliases|claims|info',languages:'tr|en|mul'});
    for(let n=0;;n++){
      const r=await fetch('https://www.wikidata.org/w/api.php?'+q,{headers:{'User-Agent':'static-image-prep/1.0'}}).catch(()=>null);
      if(!r?.ok){if(n>8)throw Error('Wikidata '+r?.status);await wait((Number(r?.headers.get('retry-after'))||10)*1000);continue}
      for(const [id,e] of Object.entries((await r.json()).entities)){
        const c={};for(const p of PROPS){const all=(e.claims?.[p]||[]).filter(x=>x.rank!=='deprecated'&&x.mainsnak.datavalue);if(all.length)c[p]=all.map(x=>{const v=x.mainsnak.datavalue.value;return {v:v.id||[v.time,v.precision],...(x.rank==='preferred'?{best:1}:{})}})}
        out[id]={to:e.redirects?.to,tr:e.labels?.tr?.value,en:e.labels?.en?.value||e.labels?.mul?.value,alt:[...(e.aliases?.tr||[]),...(e.aliases?.en||[])].map(a=>a.value),c};
      }
      break;
    }
    if(i%500===0)writeFileSync(file,JSON.stringify(out));await wait(400);
  }
  writeFileSync(file,JSON.stringify(out));
}
const pool=JSON.parse(readFileSync('dist/question-pool.json','utf8')).questions,subjects=pool.map(q=>q.source_url.match(/wikidata\.org\/wiki\/(Q\d+)$/)?.[1]).filter(Boolean);
await load(subjects);
await load(subjects.flatMap(id=>['P19','P20','P27','P413','P1532','P17','P276'].flatMap(p=>(out[id]?.c[p]||[]).map(x=>x.v))));
console.log(Object.keys(out).length+' kayıt');
