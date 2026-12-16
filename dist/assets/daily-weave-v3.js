// Word Weave, third edition: three levels. Medium is the 7 × 7 board everyone already knows.
import {dailyIndex} from './daily-core.js';
import {makeWeave} from './daily-extra-d-engine.js';
import {weaveMore} from './daily-weave-more.js';
import {mountKit,V3_START} from './daily-kit.js?v=20261217a';
const bank={},boards=(level,lang)=>bank[level+lang]??=weaveMore[level][lang].split('.');
/** Lines of the board as lists of squares, rows first. */
function build(level,text){
  const list=[...text],size=level==='hard'?9:5,n=level==='hard'?7:5,half=level==='hard'?5:3,at=level==='hard'?list.splice(0,10).map(x=>Number(x)*2):Array(6).fill(0);
  const words=Array.from({length:half*2},(_,i)=>list.slice(i*n,i*n+n).join('')),lines=words.map((_,i)=>Array.from({length:n},(_,k)=>i<half?i*2*size+at[i]+k:(at[i]+k)*size+(i-half)*2));
  const solution=Array(size*size).fill(' ');lines.forEach((line,i)=>line.forEach((c,k)=>{const ch=[...words[i]][k];if(solution[c]!==' '&&solution[c]!==ch)throw Error('broken weave');solution[c]=ch}));
  return {size,words,lines,solution};
}
export function makeWeave3(day,lang,level){
  if(level==='medium'){const p=makeWeave(day,lang),words=[...p.rows,...p.cols];return {size:7,words,lines:words.map((_,i)=>Array.from({length:7},(_,k)=>i<4?i*14+k:k*7+(i-4)*2)),solution:p.solution,start:p.start,active:p.active,limit:p.limit}}
  const all=boards(level,lang),n=Math.round((Date.parse(day)-Date.parse(V3_START))/864e5),p=build(level,all[((n%all.length)+all.length)%all.length]);
  const active=p.solution.flatMap((v,i)=>v===' '?[]:[i]),start=p.solution.slice(),salt=`weave3-${level}-${lang}-`;
  for(let k=0;k<(level==='hard'?21:6);k++){const a=active[dailyIndex(day,salt+'a'+k,active.length)],to=active.filter(i=>start[i]!==start[a]),b=to[dailyIndex(day,salt+'b'+k,to.length)];[start[a],start[b]]=[start[b],start[a]]}
  if(active.filter(i=>start[i]!==p.solution[i]).length<4){const a=active[0],b=active.find(i=>start[i]!==start[a]);[start[a],start[b]]=[start[b],start[a]]}
  return {...p,start,active,limit:level==='hard'?34:14};
}
export const weaveInitial=p=>({version:3,status:'playing',moved:false,letters:p.start.slice(),swaps:0,held:null});
function settle(p,s){const won=p.solution.every((v,i)=>v===s.letters[i]);s.status=won?'won':s.swaps>=p.limit?'lost':'playing';if(s.status!=='playing'){s.held=null;s.result={display:s.swaps+'/'+p.limit,perfect:false}}return s}
export function loadWeave(p,raw){
  const s=weaveInitial(p);if(raw?.version!==3||!Array.isArray(raw.letters)||raw.letters.length!==p.solution.length||!Number.isInteger(raw.swaps)||raw.swaps<0||raw.swaps>p.limit||raw.letters.slice().sort().join()!==p.solution.slice().sort().join()||!raw.letters.every((v,i)=>(v===' ')===(p.solution[i]===' ')))return s;
  Object.assign(s,{letters:raw.letters,swaps:raw.swaps,moved:raw.swaps>0});return settle(p,s);
}
/** A letter in its place is fixed, whether it started there or was moved there. */
export const locked=(p,s,i)=>s.letters[i]===p.solution[i];
export function swapLetters(p,s,a,b){
  if(s.status!=='playing'||a===b||!p.active.includes(a)||!p.active.includes(b)||locked(p,s,a)||locked(p,s,b)||s.letters[a]===s.letters[b])return false;
  [s.letters[a],s.letters[b]]=[s.letters[b],s.letters[a]];s.swaps++;s.moved=true;s.held=null;settle(p,s);return true;
}
export function playWeave(p,s,act){
  const i=Number(act.slice(2));if(s.status!=='playing'||!/^w-\d+$/.test(act)||!p.active.includes(i)||locked(p,s,i))return false;
  if(s.held===null)s.held=i;else if(!swapLetters(p,s,s.held,i))s.held=s.held===i?null:i;return true;
}
/** Yellow: this letter belongs to a word through the square, but in another place. */
export function nearby(p,s,i){
  const v=s.letters[i];if(v===p.solution[i])return false;
  return p.lines.some(line=>line.includes(i)&&line.filter(j=>s.letters[j]!==p.solution[j]&&p.solution[j]===v).length>line.filter(j=>j<i&&s.letters[j]===v&&p.solution[j]!==v).length);
}
const T={
 en:{left:n=>n===1?'1 swap left':`${n} swaps left`,found:(a,b)=>`${a} of ${b} words`,ok:'in place, locked',near:'in this word, wrong place',tip:'Drag one letter onto another to swap them, or tap both.',held:'Now tap the letter to swap it with.',green:'in its place, locked',yellow:'belongs to a word through this square',won:n=>`Every word found in ${n} swaps`,lost:'Out of swaps',words:'The words',row:'row',col:'column'},
 tr:{left:n=>`${n} hamle kaldı`,found:(a,b)=>`${b} kelimeden ${a} tanesi`,ok:'yerinde, sabit',near:'bu kelimede, yeri yanlış',tip:'Bir harfi diğerinin üstüne sürükle ya da ikisine dokun; yerleri değişir.',held:'Şimdi yer değiştireceği harfe dokun.',green:'doğru yerde, sabit',yellow:'bu kareden geçen bir kelimede, yeri başka',won:n=>`Bütün kelimeler ${n} hamlede tamam`,lost:'Hamleler bitti',words:'Kelimeler',row:'satır',col:'sütun'}
};
export function mountWeave3(element){
  let fresh=[],quiet=0;
  return mountKit(element,{id:'weave',levels:['easy','medium','hard'],perLang:true,title:{en:'Word Weave',tr:'Kelime Örgüsü'},
    help:{en:'Swap letters until every word across and down is right.',tr:'Harflerin yerini değiştirerek yatay ve dikey bütün kelimeleri tamamla.'},
    key:(day,lang,level)=>`collon-daily-d-v3:${day}:${lang}-${level}:weave`,make:makeWeave3,load:loadWeave,
    act:(p,s,act)=>{if(performance.now()<quiet)return false;const was=s.letters.slice(),ok=playWeave(p,s,act);fresh=s.letters.flatMap((v,i)=>v!==was[i]?[i]:[]);return ok},
    keys:(p,s,e)=>{
      const cell=e.target.closest?.('.weave3 [data-act]');if(!cell)return null;const i=Number(cell.dataset.act.slice(2)),n=p.size;if(e.key==='Escape'&&s.held!==null)return 'w-'+s.held;
      const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n}[e.key];if(!d)return null;e.preventDefault();
      for(let j=i+d;j>=0&&j<n*n&&(Math.abs(d)>1||Math.floor(j/n)===Math.floor(i/n));j+=d)if(p.active.includes(j)){element.querySelector(`.weave3 [data-act="w-${j}"]`)?.focus();break}return null;
    },
    view:(p,s,l)=>{
      const t=T[l],over=s.status!=='playing',n=p.size,done=p.lines.filter(x=>x.every(i=>s.letters[i]===p.solution[i])).length;
      const board=`<div class="weave3 is-${n}" style="--n:${n}" role="group" ${n===5?'':'data-dense'}>${s.letters.map((v,i)=>{if(v===' ')return '<span></span>';const ok=v===p.solution[i],near=!ok&&!over&&nearby(p,s,i);return `<button type="button" data-act="w-${i}" ${over?'disabled':ok?'aria-disabled="true"':`aria-pressed="${s.held===i}"`} class="${ok?'is-ok':near?'is-near':''}${s.held===i?' is-held':''}${fresh.includes(i)?' is-new':''}" aria-label="${t.row} ${Math.floor(i/n)+1}, ${t.col} ${i%n+1}: ${v}${ok?', '+t.ok:near?', '+t.near:''}">${v}</button>`}).join('')}</div>`;
      return `<div class="v3-line"><strong>${t.left(p.limit-s.swaps)}</strong><span>${t.found(done,p.lines.length)}</span></div>${over?`<div class="v3-result ${s.status}" role="status"><strong>${s.status==='won'?t.won(s.swaps):t.lost}</strong>${s.status==='lost'?`<p>${p.words.join(' · ')}</p>`:''}</div>`:''}${board}${over?'':`<p class="v3-tip" role="status">${s.held!==null?t.held:t.tip}</p><p class="weave3-key"><i class="is-ok"></i> ${t.green}<i class="is-near"></i> ${t.yellow}</p>`}`;
    },
    after:(el,p,s,api)=>{
      fresh=[];const root=el.querySelector('.weave3');if(s.status!=='playing')return null;let drag=null;
      const under=e=>{const c=[...root.querySelectorAll('button')].find(b=>{if(b===drag.cell||b.matches('[aria-disabled=true]'))return false;const r=b.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom});return c||null};
      root.onpointerdown=e=>{const cell=e.target.closest('button');if(!cell||cell.matches('[aria-disabled=true]')||e.button>0||drag)return;drag={cell,x:e.clientX,y:e.clientY,id:e.pointerId};try{cell.setPointerCapture(e.pointerId)}catch{}};
      root.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.live){if(Math.hypot(dx,dy)<6)return;drag.live=true;drag.cell.classList.add('is-lifted')}drag.cell.style.transform=`translate(${dx}px,${dy}px) scale(1.1)`;const to=under(e);if(to!==drag.to){drag.to?.classList.remove('is-target');to?.classList.add('is-target');drag.to=to}};
      const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag,to=d.live&&e.type==='pointerup'?under(e):null;drag=null;if(!d.live)return;quiet=performance.now()+60;d.cell.style.transform='';d.cell.classList.remove('is-lifted');d.to?.classList.remove('is-target');const a=Number(d.cell.dataset.act.slice(2)),b=to?Number(to.dataset.act.slice(2)):-1;if(b>=0&&swapLetters(p,s,a,b)){fresh=[a,b];api.commit()}};
      root.onpointerup=drop;root.onpointercancel=drop;return null;
    }});
}
