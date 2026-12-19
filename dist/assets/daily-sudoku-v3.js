// Sudoku, third edition: 9×9 in three grades. Grids come from a reviewed bank (scripts/sudoku9): one solution each, no guessing.
import {dailyIndex,dailySample} from './daily-core.js';
import {mountKit,btn,V3_START} from './daily-kit.js?v=20261217a';
import {SUDOKU_BANK} from './daily-sudoku-bank.js';

const range=n=>Array.from({length:n},(_,i)=>i),box=i=>Math.floor(i/27)*3+Math.floor(i%9/3);
const sees=(a,b)=>a!==b&&(Math.floor(a/9)===Math.floor(b/9)||a%9===b%9||box(a)===box(b));
export function solveSudoku(givens,limit=1){
  const row=Array(9).fill(0),col=Array(9).fill(0),sq=Array(9).fill(0),cells=givens.slice(),found=[];
  for(let i=0;i<81;i++)if(cells[i]){const b=1<<cells[i];if((row[i/9|0]|col[i%9]|sq[box(i)])&b)return found;row[i/9|0]|=b;col[i%9]|=b;sq[box(i)]|=b}
  const walk=()=>{
    let best=-1,least=10,mask=0;
    for(let i=0;i<81;i++)if(!cells[i]){const free=1022&~(row[i/9|0]|col[i%9]|sq[box(i)]);let n=0;for(let m=free;m;m&=m-1)n++;if(n<least){least=n;best=i;mask=free;if(n<2)break}}
    if(best<0){found.push(cells.slice());return found.length>=limit}
    for(let d=1;d<10;d++)if(mask>>d&1){const b=1<<d;cells[best]=d;row[best/9|0]|=b;col[best%9]|=b;sq[box(best)]|=b;const stop=walk();cells[best]=0;row[best/9|0]&=~b;col[best%9]&=~b;sq[box(best)]&=~b;if(stop)return true}
    return false;
  };
  walk();return found;
}
/** Each bank grid is used once per pass; the digits are relabelled by day so a later pass looks new. */
export function makeSudoku9(day,level){
  const bank=SUDOKU_BANK[level],at=((Math.round((Date.parse(day)-Date.parse(V3_START))/864e5)%bank.length)+bank.length)%bank.length,names=dailySample(range(9),day,'sudoku9-'+level,9);
  const givens=[...bank[at]].map(c=>c==='.'?0:names[Number(c)-1]+1);
  return {day,level,givens,solution:solveSudoku(givens)[0]};
}
export const sudokuInitial=p=>({version:3,status:'playing',moved:false,cells:p.givens.slice(),notes:Array(81).fill(0),picked:null,pencil:false});
export const clashes=cells=>new Set(range(81).filter(i=>cells[i]&&range(81).some(j=>cells[j]===cells[i]&&sees(i,j))));
export function loadSudoku(p,raw){
  const s=sudokuInitial(p);
  if(raw?.version!==3||!Array.isArray(raw.cells)||raw.cells.length!==81||raw.cells.some((v,i)=>!Number.isInteger(v)||v<0||v>9||p.givens[i]&&v!==p.givens[i])||!Array.isArray(raw.notes)||raw.notes.length!==81||raw.notes.some(v=>!Number.isInteger(v)||v<0||v>1022))return s;
  Object.assign(s,{cells:raw.cells,notes:raw.notes,moved:raw.moved===true,pencil:raw.pencil===true,picked:Number.isInteger(raw.picked)&&raw.picked>=0&&raw.picked<81?raw.picked:null});
  return settle(s);
}
function settle(s){
  if(s.cells.every(Boolean)&&!clashes(s.cells).size){s.status='won';s.result={display:'81/81',perfect:true}}
  return s;
}
export function playSudoku(p,s,act){
  if(s.status!=='playing')return false;
  if(act.startsWith('s-')){s.picked=Number(act.slice(2));return true}
  if(act==='ink'){s.pencil=false;return true}
  if(act==='pencil'){s.pencil=!s.pencil;return true}
  if(act==='restart'){Object.assign(s,sudokuInitial(p),{picked:s.picked,pencil:s.pencil});return true}
  const i=s.picked;if(i===null||p.givens[i])return false;
  if(act==='erase'){if(!s.cells[i]&&!s.notes[i])return false;s.cells[i]=0;s.notes[i]=0;s.moved=true;return true}
  const n=Number(act.slice(2));if(!act.startsWith('n-')||!(n>0&&n<10))return false;
  s.moved=true;
  if(s.pencil){if(s.cells[i])return false;s.notes[i]^=1<<n;return true}
  s.cells[i]=s.cells[i]===n?0:n;
  if(s.cells[i]){s.notes[i]=0;for(let j=0;j<81;j++)if(sees(i,j))s.notes[j]&=~(1<<n)}
  settle(s);return true;
}
const T={
 en:{board:'Sudoku grid',row:'row',col:'column',empty:'empty',given:'fixed',wrong:'repeats',notes:'Notes',ink:'Answer',tip:'Choose possible numbers. Tap again to remove a note.',blank:'Select an empty square to add notes.',erase:'Erase',restart:'Start over',won:'Solved',left:'left',pick:'Pick a square, then a number.',keys:'Keyboard: arrows, 1–9, N for notes, Backspace to erase.'},
 tr:{board:'Sudoku tahtası',row:'satır',col:'sütun',empty:'boş',given:'sabit',wrong:'tekrar ediyor',notes:'Notlar',ink:'Cevap',tip:'Olası rakamları seç. Notu kaldırmak için aynı rakama tekrar bas.',blank:'Not eklemek için boş bir kare seç.',erase:'Sil',restart:'Baştan başla',won:'Çözdün',left:'kaldı',pick:'Bir kare seç, sonra rakama bas.',keys:'Klavye: ok tuşları, 1–9, not için N, silmek için Backspace.'}
};
export function mountSudoku3(element){
  return mountKit(element,{id:'mini-sudoku',levels:['easy','medium','hard'],title:{en:'Daily Sudoku',tr:'Günlük Sudoku'},
    help:{en:'Fill every row, column and 3×3 box with the numbers 1 to 9, each once. Every grid has one answer and never needs a guess.',tr:'Her satırı, sütunu ve 3×3 kutuyu 1’den 9’a kadar rakamlarla, hiçbirini tekrar etmeden doldur. Her tahtanın tek çözümü var, tahmin gerekmez.'},
    key:(day,_,level)=>`collon-daily-d-v3:${day}:${level}:mini-sudoku`,make:(day,_,level)=>makeSudoku9(day,level),load:loadSudoku,act:playSudoku,
    keys:(p,s,e)=>{
      if(s.status!=='playing'||e.target.closest?.('button:not(.sudoku9-wrap button)'))return null;
      const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key];
      if(d){const i=s.picked??40;if(s.picked===null)return 's-40';return d===-1&&i%9===0||d===1&&i%9===8||i+d<0||i+d>80?null:'s-'+(i+d)}
      if(/^[1-9]$/.test(e.key))return 'n-'+e.key;
      return {Backspace:'erase',Delete:'erase','0':'erase',n:'pencil',N:'pencil'}[e.key]||null;
    },
    view:(p,s,l)=>{
      const t=T[l],over=s.status!=='playing',bad=clashes(s.cells),pick=over?null:s.picked,value=pick===null?0:s.cells[pick],count=range(10).map(n=>s.cells.filter(v=>v===n).length);
      const cells=s.cells.map((v,i)=>{
        const given=!!p.givens[i],cls=[given?'is-given':'',i===pick?'is-pick':pick!==null&&sees(i,pick)?'is-near':'',value&&v===value&&i!==pick?'is-same':'',bad.has(i)?'is-bad':'',over?'is-done':''].filter(Boolean).join(' ');
        const candidates=range(9).map(n=>n+1).filter(n=>s.notes[i]&(1<<n));
        const says=`${t.row} ${(i/9|0)+1}, ${t.col} ${i%9+1}, ${v||(candidates.length?t.notes+' '+candidates.join(', '):t.empty)}${given?', '+t.given:''}${bad.has(i)?', '+t.wrong:''}`;
        return `<button type="button" data-act="s-${i}" class="${cls}" aria-label="${says}" ${i===pick?'data-focus aria-current="true"':''} tabindex="${i===(pick??40)?0:-1}" style="--d:${(i/9|0)+i%9}">${v||(s.notes[i]?`<small aria-hidden="true">${range(9).map(n=>`<i>${s.notes[i]>>n+1&1?n+1:''}</i>`).join('')}</small>`:'')}</button>`}).join('');
      const pad=range(9).map(n=>`<button type="button" data-act="n-${n+1}" ${count[n+1]>=9||s.pencil&&(pick===null||value)?'disabled':''} ${s.pencil?`aria-pressed="${!!(s.notes[pick]&(1<<(n+1)))}"`:''} aria-label="${n+1}, ${9-count[n+1]} ${t.left}"><b>${n+1}</b><small>${Math.max(0,9-count[n+1])}</small></button>`).join('');
      return `<div class="sudoku9-wrap"><div class="sudoku9" data-dense role="group" aria-label="${t.board}">${cells}</div>${over?`<div class="v3-result won" role="status"><strong>${t.won}</strong></div>`:`<div class="sudoku9-side"><div class="sudoku9-tools"><button type="button" data-act="ink" aria-pressed="${!s.pencil}">${t.ink}</button><button type="button" data-act="pencil" aria-pressed="${s.pencil}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16.500 3.500a2.100 2.100 0 0 1 3 0l1 1a2.100 2.100 0 0 1 0 3L9 19z"/></svg>${t.notes}</button><button type="button" data-act="erase"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-6-6zM12 9.500l5 5m0-5l-5 5"/></svg>${t.erase}</button></div><div class="sudoku9-pad${s.pencil?' is-pencil':''}">${pad}</div><p class="v3-tip" role="status">${s.pencil?(pick===null||value?t.blank:t.tip):t.pick}<span class="for-mouse"> ${t.keys}</span></p><div class="daily-e-row v3-center">${btn('restart',t.restart)}</div></div>`}</div>`;
    }});
}
