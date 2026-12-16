// Writes dist/assets/daily-sudoku-bank.js: 400 graded grids per level. node scripts/sudoku9/build-bank.mjs
import {writeFileSync} from 'node:fs';
import {grade} from './grade.mjs';
const out=new URL('../../dist/assets/daily-sudoku-bank.js',import.meta.url);
writeFileSync(out,'export const SUDOKU_BANK={};\n');
const {solveSudoku}=await import('../../dist/assets/daily-sudoku-v3.js');
let seed=20261217;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const full=()=>{const g=Array(81).fill(0);mix([1,2,3,4,5,6,7,8,9]).forEach((v,k)=>g[k]=v);for(let b=1;b<3;b++){const d=mix([1,2,3,4,5,6,7,8,9]);const t=g.slice();d.forEach((v,k)=>t[(b*3+(k/3|0))*9+b*3+k%3]=v);if(solveSudoku(t)[0])t.forEach((v,k)=>g[k]=v)}return solveSudoku(g)[0]};
// Clues go in facing pairs. Easy keeps 38-41 and needs singles only; medium 29-33 with pairs; hard 23-27 with triples or wings.
const want={easy:[38,41,r=>r===1],medium:[29,33,r=>r===2],hard:[22,27,r=>r===3]},bank={easy:[],medium:[],hard:[]},SIZE=400;
for(const [level,[low,high,fits]] of Object.entries(want))for(let tries=0;bank[level].length<SIZE;tries++){
  const g=full();let clues=81;
  for(const i of mix(Array.from({length:41},(_,i)=>i))){if(clues<=low)break;const pair=[...new Set([i,80-i])],keep=pair.map(k=>g[k]);pair.forEach(k=>g[k]=0);if(solveSudoku(g,2).length!==1||level==='easy'&&grade(g)!==1)pair.forEach((k,n)=>g[k]=keep[n]);else clues-=pair.length}
  if(clues<=high&&fits(grade(g)))bank[level].push(g.map(v=>v||'.').join(''));
  if(tries%2000===1999)console.log(level,tries+1,bank[level].length);
}
writeFileSync(out,'// Built by scripts/sudoku9/build-bank.mjs. Every grid: one solution, solvable by logic at its grade.\nexport const SUDOKU_BANK='+JSON.stringify(bank).replaceAll('],','],\n')+';\n');
console.log(Object.values(bank).map(b=>b.length));
