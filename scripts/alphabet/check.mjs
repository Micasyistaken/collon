// clues-*.txt → clues.json: every clue is held against the article it names. node scripts/alphabet/check.mjs
// Line: answer|clue|article (empty: same as the answer, "w:" for Wiktionary)|words the article must contain|level 1-3|other accepted spellings
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const here=f=>new URL(f,import.meta.url),contact=process.env.WIKI_CONTACT||'',UA='quiz-data-check/1.0'+(contact?` (${contact})`:'');
const cacheFile=here('raw-articles.json'),cache=existsSync(cacheFile)?JSON.parse(readFileSync(cacheFile,'utf8')):{},out={},bad=[];
const plain=(s,l)=>s.toLocaleLowerCase(l).replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,'$1').replace(/'{2,}/g,'').replaceAll('’',"'").normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i').replace(/&nbsp;|\s+/g,' ');
for(const l of ['tr','en']){
  if(!existsSync(here(`clues-${l}.txt`)))continue;
  const rows=readFileSync(here(`clues-${l}.txt`),'utf8').trim().split(/\r?\n/).map(x=>{const [word,clue,title,keys,level,also]=x.split('|'),wikt=title.startsWith('w:'),name=title.replace(/^w:/,'')||word;return {word,clue,site:wikt?'wiktionary':'wikipedia',name:wikt?name:name[0].toLocaleUpperCase(l)+name.slice(1),keys:keys.split(',').filter(Boolean),level:+level,also:also?also.split(','):[]}});
  for(const site of ['wikipedia','wiktionary']){
    const need=[...new Set(rows.filter(r=>r.site===site).map(r=>r.name))].filter(n=>!cache[`${l}.${site}|${n}`]);
    for(let i=0;i<need.length;i+=20){
      const part=need.slice(i,i+20),r=await (await fetch(`https://${l}.${site}.org/w/api.php?`+new URLSearchParams({action:'query',prop:'revisions',rvprop:'ids|content',rvslots:'main',redirects:'1',titles:part.join('|'),format:'json',formatversion:'2'}),{headers:{'user-agent':UA}})).json();
      const hop=new Map([...(r.query.normalized||[]),...(r.query.redirects||[])].map(x=>[x.from,x.to])),pages=new Map(r.query.pages.map(p=>[p.title,p]));
      for(const n of part){let t=n;for(let k=0;k<4&&hop.has(t);k++)t=hop.get(t);const p=pages.get(t),v=p?.revisions?.[0];if(v)cache[`${l}.${site}|${n}`]={title:t,rev:v.revid,text:v.slots.main.content}}
      writeFileSync(cacheFile,JSON.stringify(cache));await new Promise(d=>setTimeout(d,700));
    }
  }
  out[l]=[];const seen=new Set();
  for(const r of rows){
    const p=cache[`${l}.${r.site}|${r.name}`],why=[];if(!p)why.push('no article '+r.name);
    else{const t=plain(p.text,l);if(p.text.length<4000&&/\{\{\s*(anlam ayrımı|disambiguation|disambig)/i.test(p.text))why.push('disambiguation');const miss=r.keys.filter(k=>!t.includes(plain(k,l)));if(miss.length)why.push('not in article: '+miss)}
    const own=plain(r.word,l);if(plain(r.clue,l).split(/[^a-z0-9]+/).includes(own))why.push('says the answer');if(r.clue.length>135)why.push('long '+r.clue.length);if(!/\.$/.test(r.clue))why.push('no full stop');if(seen.has(own))why.push('twice');seen.add(own);
    if(why.length)bad.push(`${l} ${r.word}: ${why.join('; ')}${p?' ['+p.title+']':''}`);else out[l].push([r.word,r.clue,p.rev,r.site==='wikipedia'?'p':'k',r.level,...(r.also.length?[r.also]:[])]);
  }
  console.log(l,out[l].length,'checked of',rows.length);
}
writeFileSync(here('clues.json'),JSON.stringify(out,null,0)+'\n');console.log(bad.join('\n'));
