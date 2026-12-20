// clues.json (written and checked clues, see check.mjs) + picks.txt + raw-*.json (dictionary entries) → dist/assets/alphabet-tr.js and alphabet-en.js. "word:2" takes the third sense of the entry; without a number, the first.
import {readFileSync,writeFileSync} from 'node:fs';
import {senses,fold} from './parse.mjs';
const here=f=>new URL(f,import.meta.url),raw=Object.fromEntries(['tr','en'].map(l=>[l,JSON.parse(readFileSync(here(`raw-${l}.json`),'utf8'))]));
// Small corrections to the source text: typing slips, and family names that give the answer away.
const FIX={davul:[/^üyük ve enlice/,'Büyük ve enlice'],hamur:['durumu durumu','durumu'],ıspanak:[/^.*?yapraklarından/,'Yapraklarından'],ıstakoz:[/^istakozlardan, s(.*) iri bir böcek$/,'S$1 iri bir deniz hayvanı'],öksürük:['zorlanmasıylı','zorlanmasıyla'],pamuk:['dilimliolan','dilimli olan'],üzüm:['sarılyan','sarılan'],oda:[/yarayan\.?$/,'yarayan bölümü'],web:[/; a spiderweb/,''],quartet:[/, particularly$/,'']};
const tidy=s=>{s=s.replace(/\s*\([A-Z][a-z]+(?: [a-z]+)+\)/g,'').replace(/,\s*Spinacia oleracea/,'').replace(/&ndash;/g,'–').replace(/[\s,.:;]+$/,'').replace(/ ,/g,',').trim();return s[0].toLocaleUpperCase(/[ğşıİ]/.test(s)?'tr':'en')+s.slice(1)+'.'};
const bank={tr:{},en:{}};
for(const line of readFileSync(here('picks.txt'),'utf8').trim().split(/\r?\n/)){
  const [l,...words]=line.trim().split(/\s+/);
  for(const pick of words){const [w,n]=pick.split(':'),entry=raw[l][w];let s=entry&&senses(entry.text,l)[Number(n||0)];if(!s)throw Error('no sense: '+pick);
    const f=l==='en'&&w!=='web'&&w!=='quartet'?null:FIX[w];if(f){const t=s.replace(f[0],f[1]);if(t===s)throw Error('fix not needed: '+w);s=t}
    s=tidy(s);if(l==='tr')s=s[0].replace('I',fold(w,'tr')&&/^i/.test(senses(entry.text,l)[Number(n||0)])?'İ':'I')+s.slice(1);
    const k=w[0].toLocaleUpperCase(l);(bank[l][k]??=[]).push([w,s,entry.rev,'k',2])}
}
// A written clue takes the place of the dictionary entry for the same word. Letters keep the order of the alphabet.
const clues=JSON.parse(readFileSync(here('clues.json'),'utf8'));
for(const l of ['tr','en']){const same=w=>w.toLocaleLowerCase(l),mine=new Set(clues[l].map(c=>same(c[0])));
  for(const k in bank[l])bank[l][k]=bank[l][k].filter(x=>!mine.has(same(x[0])));
  for(const c of clues[l])(bank[l][c[0][0].toLocaleUpperCase(l)]??=[]).push(c);
  bank[l]=Object.fromEntries(Object.entries(bank[l]).sort((a,b)=>a[0].localeCompare(b[0],l)))}
for(const l of ['tr','en'])writeFileSync(new URL(`../../dist/assets/alphabet-${l}.js`,import.meta.url),`// Harf Harf / Letter by Letter: [answer, clue, revision, site, level 1-3, other accepted spellings]. Site p: the clue was written for Collon and checked against that revision of the ${l}.wikipedia.org article. Site k: the definition comes from that revision of the ${l}.wiktionary.org entry (CC BY-SA 4.0), shortened; those lines are shared under the same licence. Built by scripts/alphabet/build.mjs.\nexport const words={\n${Object.entries(bank[l]).map(([k,a])=>`${JSON.stringify(k)}:[\n${a.map(x=>JSON.stringify(x)).join(',\n')}]`).join(',\n')}};\n`);
for(const l of ['tr','en'])console.log(l,Object.keys(bank[l]).length,'letters',Object.values(bank[l]).flat().length,'clues; per letter',Object.entries(bank[l]).map(([k,a])=>k+a.length).join(' '),'; thinnest',Math.min(...Object.values(bank[l]).map(a=>a.length)));
