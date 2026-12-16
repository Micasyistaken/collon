// Trivia Walk facts: every picked pair is checked against Wikidata, unconfirmed pairs are left out.
// node scripts/trivia3/build.mjs · Line: Name{English Wikipedia title}~Turkish|Answer{title}~Turkish|level 1-3
import {readFileSync,writeFileSync} from 'node:fs';
const get=async url=>{for(let n=0;n<8;n++){const r=await fetch(url,{headers:{'user-agent':'quiz-data-check/1.0'}});if(r.ok)return r.json();if(r.status!==429&&r.status<500)throw Error(r.status+' '+url.slice(0,60));await new Promise(d=>setTimeout(d,1000*Math.max(15,Number(r.headers.get('retry-after'))||0)))}throw Error('still busy')};
const pause=()=>new Promise(d=>setTimeout(d,6300));
const name=t=>{const en=/\{en:([^}]+)\}/.exec(t)?.[1],rest=t.replace(/\{en:[^}]+\}/,''),title=/\{([^}]+)\}/.exec(rest)?.[1],[a,tr]=rest.replace(/\{[^}]+\}/,'').split('~');return {title:title||a.trim(),en:(en||a).trim(),tr:(tr||a).trim()}};
const sets=[];for(const f of ['picks-art.txt','picks-world.txt'])for(const line of readFileSync(new URL(f,import.meta.url),'utf8').split(/\r?\n/)){if(line.startsWith('# ')){const [key,topic,prop]=line.slice(2).split('|').map(x=>x.trim());sets.push({key,topic,prop,rows:[]})}else if(line.trim()){const [q,a,level]=line.split('|');sets.at(-1).rows.push({q:name(q),a:name(a),level:Number(level)})}}
const kept=sets.filter(s=>s.key!=='currency'),titles=[...new Set(kept.flatMap(s=>s.rows.flatMap(r=>s.prop==='P246'?[r.q.title]:[r.q.title,r.a.title])))],id=new Map();
for(let i=0;i<titles.length;i+=45){const part=titles.slice(i,i+45),r=await get('https://en.wikipedia.org/w/api.php?'+new URLSearchParams({action:'query',titles:part.join('|'),redirects:'1',prop:'pageprops',ppprop:'wikibase_item',format:'json',formatversion:'2'}));
  const step=new Map([...(r.query.normalized||[]),...(r.query.redirects||[])].map(x=>[x.from,x.to])),page=new Map(r.query.pages.map(p=>[p.title,p.pageprops?.wikibase_item]));for(const t of part){let x=t;for(let n=0;n<4&&step.has(x);n++)x=step.get(x);if(page.get(x))id.set(t,page.get(x))}await pause()}
const claims=new Map(),load=async ids=>{ids=[...new Set(ids)].filter(x=>x&&!claims.has(x));for(let i=0;i<ids.length;i+=40){const r=await get('https://www.wikidata.org/w/api.php?'+new URLSearchParams({action:'wbgetentities',ids:ids.slice(i,i+40).join('|'),props:'claims',format:'json'}));for(const k of ids.slice(i,i+40))claims.set(k,r.entities[k]?.claims||{});await pause()}};
const values=(q,p)=>(claims.get(q)?.[p]||[]).filter(c=>c.rank!=='deprecated'&&c.mainsnak.datavalue).map(c=>c.mainsnak.datavalue.value).map(v=>typeof v==='string'?v:v.id);
await load(kept.flatMap(s=>s.rows.map(r=>id.get(r.q.title))));
const out=[],missing=[];
for(const s of kept){
  const answers=[...new Map(s.rows.map(r=>[r.a.en,r.a])).values()],code=a=>s.prop==='P246'?a.en:id.get(a.title),facts=[];
  for(const r of s.rows){
    const q=id.get(r.q.title);let found=values(q,s.prop);
    // A stadium is listed under its district, so the places around it count too.
    if(s.prop==='P131'){let near=found;for(let n=0;n<4&&near.length;n++){await load(near);near=near.flatMap(x=>values(x,'P131')).filter(x=>!found.includes(x));found=found.concat(near)}}
    // A river or mountain range without its own continent takes the one all its countries share.
    if(s.prop==='P30'&&!found.length){const lands=values(q,'P17');await load(lands);const on=lands.map(x=>values(x,'P30'));if(on.length)found=on[0].filter(x=>on.every(l=>l.includes(x)))}
    const also=answers.flatMap((a,i)=>found.includes(code(a))&&a.en!==r.a.en?[i]:[]);
    if(q&&found.includes(code(r.a)))facts.push([r.q.en,r.q.tr,answers.findIndex(a=>a.en===r.a.en),r.level,q,...(also.length?[also]:[])]);else missing.push(`${s.key} | ${r.q.en} | ${r.a.en} | ${q||'no entity'} ${found.slice(0,6).join(' ')} (${code(r.a)})`);
  }
  out.push({key:s.key,topic:s.topic,prop:s.prop,answers:answers.map(a=>[a.en,a.tr]),facts});
}
const read=new Date().toISOString().slice(0,10);
writeFileSync(new URL('../../dist/assets/daily-general.js',import.meta.url),`// General knowledge for Trivia Walk. Each fact is a Wikidata statement (CC0), read ${read}: [English, Turkish, answer, level, item, other true answers].\nexport const general=${JSON.stringify(out).replaceAll('],["','],\n["')};\n`);
console.log(out.map(s=>s.key+':'+s.facts.length).join(' '),'total',out.reduce((a,s)=>a+s.facts.length,0));console.log(missing.join('\n'));
