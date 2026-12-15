import {readFileSync,writeFileSync} from 'node:fs';
const cand=JSON.parse(readFileSync('cand.json','utf8'));
const block=new Set(JSON.parse(readFileSync('block.json','utf8')));
const [lang,N,target,cap,secs]=[process.argv[2],+process.argv[3],+process.argv[4],+process.argv[5]||4,+process.argv[6]||200];
const L=lang==='tr'?'tr':'en';
const words=cand[lang].filter(w=>!block.has(w)).slice(0,N).map(w=>w.toLocaleUpperCase(L));
const P=[0,2,4,6];
// trie over key letters
const trie={};for(const w of words){let n=trie;for(const i of P){n=n[w[i]]??={}}(n.$??=[]).push(w)}
const prefix=n=>{const s=new Set();for(const w of words)s.add(P.slice(0,n).map(i=>w[i]).join(''));return s};
const pre=[null,prefix(1),prefix(2),prefix(3),prefix(4)];
// enumerate words whose key letter j satisfies allowed(j,letter)
function* match(ok){function* rec(n,d){if(d===4){yield* n.$;return}for(const ch in n)if(ch!=='$'&&ok(d,ch))yield* rec(n[ch],d+1)}yield* rec(trie,0)}
const use=new Map(),out=[],seen=new Set(),t0=Date.now();
const can=w=>(use.get(w)||0)<cap;
outer: for(const r0 of words){ if(!can(r0))continue;
  if(!P.every(c=>pre[1].has(r0[c])))continue;
  r2loop: for(const r2 of match((d,ch)=>pre[2].has(r0[P[d]]+ch))){ if(r2===r0||!can(r2))continue;
    for(const r4 of match((d,ch)=>pre[3].has(r0[P[d]]+r2[P[d]]+ch))){ if(r4===r0||r4===r2||!can(r4))continue;
      for(const r6 of match((d,ch)=>pre[4].has(r0[P[d]]+r2[P[d]]+r4[P[d]]+ch))){ if([r0,r2,r4].includes(r6)||!can(r6))continue;
        const rows=[r0,r2,r4,r6],cols=[];
        for(const c of P){let n=trie;for(const r of rows)n=n?.[r[c]];const w=n?.$?.find(x=>!rows.includes(x)&&!cols.includes(x)&&can(x));if(!w)break;cols.push(w)}
        if(cols.length<4)continue;
        const all=[...rows,...cols];all.forEach(w=>use.set(w,(use.get(w)||0)+1));out.push([rows,cols]);
        if(out.length>=target||Date.now()-t0>secs*1000)break outer;
        if(!can(r0))continue outer; continue r2loop;
      }
    }
  }
}
console.log(lang,'pool',words.length,'puzzles',out.length,'distinct',use.size,'s',(Date.now()-t0)/1000);
writeFileSync(`weave-${lang}.json`,JSON.stringify(out));
