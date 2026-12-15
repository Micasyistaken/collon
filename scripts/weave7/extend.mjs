// Bankayı yalnız zaten incelenmiş kelimelerle büyütür: node scripts/weave7/extend.mjs [hedef tahta]
// Var olan tahtalar ve sıraları değişmez; yenileri sona eklenir. Yeni tahta, hiçbir tahtayla üçten (Türkçede dörtten) çok kelime paylaşmaz
// ve son 10 tahtadaki kelimeleri kullanmaz.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const file='dist/assets/daily-weave-v2.js',source=readFileSync(file,'utf8'),raw=JSON.parse(source.match(/const raw=(\{.*?\});/)[1]);
const target=Number(process.argv[2]||1100),P=[0,2,4,6],GAP=10,BUDGET=900000;
for(const lang of ['en','tr']){
  const SHARE=lang==='tr'?4:3; // Türkçe incelenmiş kelime sayısı daha az
  let seed=createHash('sha256').update('weave7-extend-'+lang).digest().readUInt32LE();
  const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const mix=list=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const boards=raw[lang].split('.').map(s=>{const l=[...s];return Array.from({length:8},(_,i)=>l.slice(i*7,i*7+7).join(''))});
  const words=[...new Set(boards.flat())],key=w=>{const l=[...w];return P.map(i=>l[i])};
  const trie={},where=new Map(),had=boards.length;
  for(const w of words){let n=trie;for(const ch of key(w))n=n[ch]??={};(n.$??=[]).push(w)}
  const index=(b,i)=>b.forEach(w=>{if(!where.has(w))where.set(w,[]);where.get(w).push(i)});boards.forEach(index);
  const fresh=b=>{const n=new Map();for(const w of b)for(const i of where.get(w)||[]){const v=(n.get(i)||0)+1;if(v>SHARE)return false;n.set(i,v)}return true};
  const find=ban=>{
    const pool=mix(words.filter(w=>!ban.has(w))).sort((a,b)=>(where.get(a)?.length||0)-(where.get(b)?.length||0));let steps=0;
    const down=(rows,nodes)=>{
      if(++steps>4000)return null;
      if(rows.length===4){const cols=[];for(const n of nodes){const w=mix(n.$).find(x=>!ban.has(x)&&!rows.includes(x)&&!cols.includes(x));if(!w)return null;cols.push(w)}const b=[...rows,...cols];return fresh(b)?b:null}
      for(const w of rows.length?mix(pool).slice(0,400):pool.slice(Math.floor(rnd()*pool.length*.6)).slice(0,60)){
        if(rows.includes(w))continue;const next=key(w).map((ch,i)=>nodes[i][ch]);if(next.some(n=>!n))continue;
        const hit=down([...rows,w],next);if(hit)return hit;if(steps>4000)return null;
      }
      return null;
    };
    return down([],P.map(()=>trie));
  };
  const start=Date.now();
  while(boards.length<target&&Date.now()-start<BUDGET){const b=find(new Set(boards.slice(-GAP).flat()));if(b){index(b,boards.length);boards.push(b)}}
  raw[lang]=boards.map(b=>b.join('')).join('.');console.log(lang,words.length+' kelime',had+' → '+boards.length,(Date.now()-start)/1000+' s');
}
writeFileSync(file,source.replace(/const raw=\{.*?\};/,()=>'const raw='+JSON.stringify(raw)+';'));
