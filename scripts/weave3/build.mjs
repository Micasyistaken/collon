// Word Weave, Easy and Hard boards: node scripts/weave3/build.mjs
// Only words already reviewed for Daily Five (5 letters) and the 7 × 7 board (7 letters). A word rests at least REST boards.
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {lexicon} from '../../dist/assets/daily-lexicon-v1.js';
import {weaveBank} from '../../dist/assets/daily-weave-v2.js';
const COUNT=400,out={easy:{},hard:{}},P=[0,2,4,6];
const maker=text=>{let seed=createHash('sha256').update(text).digest().readUInt32LE();return ()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
for(const lang of ['en','tr']){
  const rnd=maker('weave3-'+lang),mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  // Easy: 5 × 5, six words. The least used boards first.
  const five=new Set(lexicon[lang].five),used=new Map(),last=new Map(),boards=lexicon[lang].weave.map(b=>b.flat()).filter(b=>new Set(b).size===6&&b.every(w=>five.has(w)));
  const pick=[],left=new Set(mix(boards));
  while(pick.length<COUNT&&left.size){let best=null,low=1e9;for(const b of left){const rest=Math.min(...b.map(w=>last.has(w)?pick.length-last.get(w):99));if(rest<15)continue;const score=b.reduce((a,w)=>a+(used.get(w)||0)**2,0);if(score<low){low=score;best=b}}if(!best)break;left.delete(best);best.forEach(w=>{used.set(w,(used.get(w)||0)+1);last.set(w,pick.length)});pick.push(best)}
  out.easy[lang]=pick.map(b=>b.join('')).join('.');console.log(lang,'easy',boards.length,'→',pick.length,used.size,'words, most used',Math.max(...used.values()));
  // Hard: 9 × 9, five rows and five columns of seven letters, each line pushed to one end.
  const words=[...new Set(weaveBank(lang).flat(2))],trie={},use=new Map(),seen=new Map(),hard=[];
  for(const w of words){let n=trie;for(const i of P)n=n[[...w][i]]??={};(n.$??=[]).push(w)}
  const reach=(n,pat,d=0)=>d===4?true:pat[d]?n[pat[d]]?reach(n[pat[d]],pat,d+1):false:Object.keys(n).some(ch=>ch!=='$'&&reach(n[ch],pat,d+1));
  const all=(n,pat,d=0)=>d===4?n.$:pat[d]?n[pat[d]]?all(n[pat[d]],pat,d+1):[]:Object.keys(n).filter(c=>c!=='$').flatMap(ch=>all(n[ch],pat,d+1));
  const make=()=>{
    const a=[0,1,2,3,4].map(()=>rnd()<.5?0:1),b=[0,1,2,3,4].map(()=>rnd()<.5?0:1);if(new Set(a).size<2||new Set(b).size<2)return null;let steps=0;
    const free=w=>!seen.has(w)||hard.length-seen.get(w)>=12,order=l=>mix(l.filter(free)).sort((x,y)=>(use.get(x)||0)-(use.get(y)||0));
    // Letters of column c fixed by the rows so far; a = 1 starts a row at the third square.
    const column=(rows,c)=>[0,1,2,3].map(k=>{const r=b[c]+k,w=rows[r];if(!w)return null;const i=(c-a[r])*2;return i>=0&&i<=6?[...w][i]:null});
    const go=rows=>{
      if(++steps>4000)return null;const r=rows.length;
      if(r===5){const cols=[];for(let c=0;c<5;c++){const w=order(all(trie,column(rows,c))).find(x=>!rows.includes(x)&&!cols.includes(x));if(!w)return null;cols.push(w)}return [...rows,...cols]}
      const cells=P.map((_,k)=>k+a[r]),ok=cells.map(c=>r>=b[c]&&r<=b[c]+3?column(rows,c):null);
      const options=(n,d=0)=>d===4?n.$:Object.keys(n).filter(ch=>{if(ch==='$')return false;if(!ok[d])return true;const pat=ok[d].slice();pat[r-b[cells[d]]]=ch;return reach(trie,pat)}).flatMap(ch=>options(n[ch],d+1));
      for(const w of order(options(trie)).slice(0,r?25:6)){if(rows.includes(w))continue;const hit=go([...rows,w]);if(hit||steps>4000)return hit}return null;
    };
    const w=go([]);return w&&{a,b,w};
  };
  const start=Date.now();while(hard.length<COUNT&&Date.now()-start<240000){const x=make();if(!x)continue;x.w.forEach(w=>{use.set(w,(use.get(w)||0)+1);seen.set(w,hard.length)});hard.push(x.a.join('')+x.b.join('')+x.w.join(''))}
  out.hard[lang]=hard.join('.');console.log(lang,'hard',words.length,'→',hard.length,use.size,'words, most used',Math.max(...use.values()),(Date.now()-start)/1000+'s');
}
writeFileSync(new URL('../../dist/assets/daily-weave-more.js',import.meta.url),`// Word Weave boards made by scripts/weave3/build.mjs from the reviewed word lists. Easy: 3 rows + 3 columns of 5 letters.\n// Hard: where each of the 5 rows and 5 columns starts (0 or 1 = first or third square), then 10 words of 7 letters.\nexport const weaveMore=${JSON.stringify(out)};\n`);
