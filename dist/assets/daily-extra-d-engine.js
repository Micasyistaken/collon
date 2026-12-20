import {lexicon} from './daily-lexicon-v1.js';
import {dailyIndex,dailySample,distinctDaily} from './daily-core.js';
import {weaveBank} from './daily-weave-v2.js';

const range=n=>Array.from({length:n},(_,i)=>i);
export const oneLetterApart=(a,b)=>a.length===b.length&&[...a].filter((letter,i)=>letter!==[...b][i]).length===1;

export function makeMines(day,first,count=6){
  const mines=distinctDaily(day,d=>dailySample(range(36).filter(i=>i!==first&&(day<'2026-12-15'||Math.max(Math.abs(i%6-first%6),Math.abs(Math.floor(i/6)-Math.floor(first/6)))>1)),d,count===6?`collon-mines-${first}`:`mines-${first}-${count}`,count).sort((a,b)=>a-b),v=>v);
  const around=i=>range(36).filter(j=>j!==i&&Math.abs(Math.floor(j/6)-Math.floor(i/6))<=1&&Math.abs(j%6-i%6)<=1);
  return {mines,counts:range(36).map(i=>around(i).filter(j=>mines.includes(j)).length)};
}
export function revealMine(puzzle,visible,index,flags=[]){
  if(flags.includes(index))return {visible,exploded:false};
  const seen=new Set(visible),stack=[index],exploded=puzzle.mines.includes(index);
  if(exploded)return {visible:[...seen,index],exploded:true};
  while(stack.length){const i=stack.pop();if(seen.has(i)||flags.includes(i))continue;seen.add(i);if(puzzle.counts[i])continue;for(const j of range(36)){if(Math.abs(Math.floor(j/6)-Math.floor(i/6))<=1&&Math.abs(j%6-i%6)<=1&&!puzzle.mines.includes(j)&&!seen.has(j))stack.push(j)}}
  return {visible:[...seen],exploded:false};
}

export function validSudoku(board){
  if(!Array.isArray(board)||board.length!==36)return false;
  const good=cells=>cells.length===6&&new Set(cells).size===6&&cells.every(n=>Number.isInteger(n)&&n>=1&&n<=6);
  for(let r=0;r<6;r++)if(!good(board.slice(r*6,r*6+6)))return false;
  for(let c=0;c<6;c++)if(!good(range(6).map(r=>board[r*6+c])))return false;
  for(let r=0;r<6;r+=2)for(let c=0;c<6;c+=3)if(!good([0,1].flatMap(dr=>[0,1,2].map(dc=>board[(r+dr)*6+c+dc]))))return false;
  return true;
}
export function countSudokuSolutions(givens,limit=2){
  const board=givens.slice();let count=0;
  const peers=i=>{const r=Math.floor(i/6),c=i%6,boxR=Math.floor(r/2)*2,boxC=Math.floor(c/3)*3,out=new Set();for(let n=0;n<6;n++){out.add(board[r*6+n]);out.add(board[n*6+c])}for(let dr=0;dr<2;dr++)for(let dc=0;dc<3;dc++)out.add(board[(boxR+dr)*6+boxC+dc]);return out};
  const search=()=>{if(count>=limit)return;let index=-1,options=[];for(let i=0;i<36;i++){if(board[i])continue;const used=peers(i),next=[1,2,3,4,5,6].filter(n=>!used.has(n));if(!next.length)return;if(index<0||next.length<options.length){index=i;options=next;if(next.length===1)break}}if(index<0){count++;return}for(const n of options){board[index]=n;search();board[index]=0;if(count>=limit)return}};
  search();return count;
}
export function makeSudoku(day,level){
  if(level){
    const seed=day+'-'+level;
    const digits=dailySample([1,2,3,4,5,6],day,'digits-'+level,6);
    const rows=[0,1,2].flatMap(r=>dailySample([r*2,r*2+1],day,seed+r,2));
    const cols=[0,1].flatMap(c=>dailySample([3*c,3*c+1,3*c+2],day,seed+c+'c',3));
    const solution=range(36).map(i=>{
      const r=rows[Math.floor(i/6)];
      return digits[(r*3+Math.floor(r/2)+cols[i%6])%6];
    });
    const givens=solution.slice(),target={easy:24,medium:18,hard:11}[level];
    for(const i of dailySample(range(36),day,seed,36)){
      if(givens.filter(Boolean).length<=target)break;
      givens[i]=0;
      if(countSudokuSolutions(givens)!==1)givens[i]=solution[i];
    }
    return {givens,solution};
  }
  const mask=new Set(dailySample(range(36),day,"given-v1",14));
  const digits=dailySample([1,2,3,4,5,6],day,'collon-sudoku-digits',6),flip=dailyIndex(day,'collon-sudoku-flip',2);
  const solution=range(36).map(i=>{const r=Math.floor(i/6),c=i%6,rr=flip?5-r:r;return digits[(rr*3+Math.floor(rr/2)+c)%6]});
  const givens=solution.map((n,i)=>day>="2026-12-14"?(mask.has(i)?n:0):dailyIndex(day,`collon-sudoku-given-${i}`,5)<2?n:0);
  for(let r=0;r<6;r++)if(givens.slice(r*6,r*6+6).filter(Boolean).length<2){givens[r*6]=solution[r*6];givens[r*6+3]=solution[r*6+3]}
  for(const i of dailySample(range(36),day,'collon-sudoku-uniqueness',36)){if(countSudokuSolutions(givens)===1)break;givens[i]=solution[i]}
  return {solution,givens};
}

// Build a repeatable rotation of distinct, solvable starting positions per difficulty.
const mergeDecks=new Map();
export function makeMerge(day,level='easy'){
  const steps=({easy:5,medium:8,hard:11})[level]||5;
  const index=((Math.floor(Date.parse(day)/86400000)%400)+400)%400;
  if(!Number.isInteger(index))throw new RangeError('Invalid merge date');
  if(!mergeDecks.has(steps))mergeDecks.set(steps,{seen:new Set(),boards:[],seed:0});
  const deck=mergeDecks.get(steps);
  while(deck.boards.length<=index){
    const board=mergeCandidate('2026-12-20',steps,'merge-'+steps+'-'+(deck.seed++)+'-');
    const key=board.tiles.join(',');
    if(board.solution.length!==steps||deck.seen.has(key))continue;
    deck.seen.add(key);
    deck.boards.push(board);
  }
  const board=deck.boards[index];
  return {...board,tiles:board.tiles.slice(),solution:board.solution.map(pair=>pair.slice())};
}
function mergeCandidate(day,steps,seed){
  const tiles=range(16).map(()=>0),start=dailyIndex(day,seed+'collon-merge-start',16);tiles[start]=16;
  const reverse=[];
  for(let step=0;step<steps;step++){
    const candidates=[];
    for(let i=0;i<16;i++)if(tiles[i]>=2)for(const j of [i-4,i+4,i-1,i+1])if(j>=0&&j<16&&!tiles[j]&&(Math.abs(Math.floor(i/4)-Math.floor(j/4))+Math.abs(i%4-j%4)===1))candidates.push([i,j]);
    if(!candidates.length)break;
    const [from,to]=day<'2026-12-14'?candidates[dailyIndex(day,seed+`collon-merge-split-${step}`,candidates.length)]:dailySample(candidates,day,seed+'split'+step,1)[0],half=tiles[from]/2;
    tiles[from]=half;tiles[to]=half;reverse.unshift([to,from]);
  }
  return {tiles,total:16,solution:reverse};
}
export function mergeTiles(tiles,from,to,size=4){
  if(from===to||from<0||to<0||from>=tiles.length||to>=tiles.length||!tiles[from]||tiles[from]!==tiles[to]||Math.abs(Math.floor(from/size)-Math.floor(to/size))+Math.abs(from%size-to%size)!==1)return null;
  const next=tiles.slice();next[to]*=2;next[from]=0;return next;
}

const WEAVE_BANK={en:[['HEART','ABUSE','TREND'],['HEART','ABUSE','TREND']],tr:[['BARIŞ','BİBER','KİTAP'],['BARIŞ','BİBER','KUTUP']]};
const WEAVE_COLUMNS={en:[['HEART','ABUSE','TREND'],['HEART','ABUSE','TREND']],tr:[['BEBEK','ROBOT','ŞARAP'],['BEBEK','ROBOT','ŞARAP']]};
export const WEAVE7_START='2026-12-16';
// From WEAVE7_START: 7x7 board, 4 row + 4 column words, 40 letters. Days walk
// the reviewed bank in order, so no board repeats until the bank is exhausted.
function makeWeave7(day,locale){
  const bank=weaveBank(locale),offset=Math.round((Date.parse(day)-Date.parse(WEAVE7_START))/86400000),[rows,cols]=bank[((offset%bank.length)+bank.length)%bank.length];
  const solution=range(49).map(i=>{const r=Math.floor(i/7),c=i%7;return r%2===0?rows[r/2][c]:c%2===0?cols[c/2][r]:' '});
  const active=range(49).filter(i=>solution[i]!==' '),start=solution.slice();
  for(let n=0;n<14;n++){const a=active[dailyIndex(day,`weave7-a-${locale}-${n}`,active.length)],options=active.filter(i=>i!==a&&start[i]!==start[a]),b=options[dailyIndex(day,`weave7-b-${locale}-${n}`,options.length)];[start[a],start[b]]=[start[b],start[a]]}
  if(start.every((v,i)=>v===solution[i]))[start[active[0]],start[active[1]]]=[start[active[1]],start[active[0]]];
  return {solution,start,active,limit:24,rows,cols,size:7};
}
export function makeWeave(day,locale){
  if(day>=WEAVE7_START)return makeWeave7(day,locale);
  const variant=dailyIndex(day,`collon-weave-${locale}`,2),[rows,cols]=day>="2026-12-14"?lexicon[locale].weave[dailyIndex(day,"weave-v1",lexicon[locale].weave.length)]:[WEAVE_BANK[locale][variant],WEAVE_COLUMNS[locale][variant]],solution=range(25).map(i=>{const r=Math.floor(i/5),c=i%5;return r%2===0?rows[r/2][c]:c%2===0?cols[c/2][r]:' '});
  const active=range(25).filter(i=>solution[i]!==' '),start=solution.slice(),swaps=[];
  for(let n=0;n<7;n++){const a=active[dailyIndex(day,`weave-a-${locale}-${n}`,active.length)],options=active.filter(i=>i!==a&&start[i]!==start[a]),b=options[dailyIndex(day,`weave-b-${locale}-${n}`,options.length)];[start[a],start[b]]=[start[b],start[a]];swaps.push([a,b])}
  if(start.every((v,i)=>v===solution[i]))[start[0],start[1]]=[start[1],start[0]];
  return {solution,start,active,limit:15,rows,cols,size:5};
}

export function makePatches(day){
  return distinctDaily(day,patchCandidate,p=>p.clues.map(v=>v.area+v.shape).sort());
}
function patchCandidate(day){
  if(day>='2026-12-14'){
    const boxes=[[0,0,6,6]];
    for(let step=1;step<6;step++){
      const options=[];
      boxes.forEach(([r,c,h,w],i)=>{
        for(let y=1;y<h;y++)options.push([i,[r,c,y,w],[r+y,c,h-y,w]]);
        for(let x=1;x<w;x++)options.push([i,[r,c,h,x],[r,c+x,h,w-x]]);
      });
      const [index,left,right]=dailySample(options,day,'patch-split-'+step,1)[0];
      boxes.splice(index,1,left,right);
    }
    const solution=boxes.map(([r,c,h,w])=>({start:r*6+c,end:(r+h-1)*6+c+w-1,area:h*w,shape:h===w?'square':h<w?'wide':'tall'}));
    return {solution,clues:dailySample(solution.map(({area,shape},id)=>({area,shape,id})),day,'patch-order',6)};
  }
  const cut=dailyIndex(day,'collon-patch-row',3)+2,cols=[2,2,2],offset=dailyIndex(day,'collon-patch-col',3);if(offset===1)cols.splice(0,3,1,3,2);if(offset===2)cols.splice(0,3,3,1,2);
  const solution=[];for(const [r0,r1] of [[0,cut],[cut,6]]){let c=0;const widths=day<"2026-12-14"?cols:dailySample([[1,1,4],[1,2,3],[2,2,2],[1,3,2],[2,1,3],[3,2,1],[3,1,2],[4,1,1],[1,4,1],[2,3,1]],day,"cuts"+r0,1)[0];for(const w of widths){const h=r1-r0;solution.push({start:r0*6+c,end:(r1-1)*6+c+w-1,area:h*w,shape:h===w?'square':w>h?'wide':'tall'});c+=w}}
  return {clues:dailySample(solution.map(({area,shape},i)=>({area,shape,id:i})),day,'collon-patch-clues',6),solution};
}
export function placePatch(puzzle,placed,a,b){
  const r0=Math.min(Math.floor(a/6),Math.floor(b/6)),r1=Math.max(Math.floor(a/6),Math.floor(b/6)),c0=Math.min(a%6,b%6),c1=Math.max(a%6,b%6),cells=[];
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)cells.push(r*6+c);
  const area=cells.length,shape=r1-r0===c1-c0?'square':c1-c0>r1-r0?'wide':'tall';
  const taken=new Set(placed.flatMap(p=>p.cells));if(cells.some(i=>taken.has(i)))return {ok:false};
  const clue=puzzle.clues.find(c=>c.area===area&&c.shape===shape&&!placed.some(p=>p.clue===c.id));
  return clue?{ok:true,patch:{cells,clue:clue.id}}:{ok:false};
}

export function makeDomino(day){
  const values=day<'2026-12-14'?null:dailySample(range(112),day,'domino-v2',16).map(n=>n%7);
  const pieces=values?range(8).map(i=>values.slice(i*2,i*2+2)):range(8).map(i=>[dailyIndex(day,`domino-a-${i}`,7),dailyIndex(day,`domino-b-${i}`,7)]),solution=range(8).map(i=>({piece:i,a:Math.floor(i/2)*4+(i%2)*2,b:Math.floor(i/2)*4+(i%2)*2+1,reverse:false}));
  const cells=range(16).map(i=>{const p=solution.find(x=>x.a===i||x.b===i);return pieces[p.piece][p.a===i?0:1]});
  const pairs=[[0,1],[5,6],[10,11],[14,15]],relations=pairs.map(([a,b],i)=>({a,b,op:i===3?'+':cells[a]===cells[b]?'=':cells[a]>cells[b]?'>':'<',value:i===3?cells[a]+cells[b]:null}));
  // Keep the puzzle but shuffle the playable tray separately from the proof.
  if(day>='2026-12-15'){
    const order=dailySample(range(8),day,'domino-tray',8);
    if(order.every((n,i)=>n===i))order.reverse();
    const mixed=order.map(i=>pieces[i]);
    pieces.splice(0,8,...mixed);
    for(const step of solution)step.piece=order.indexOf(step.piece);
  }
  return {pieces,rows:range(4).map(r=>cells.slice(r*4,r*4+4).reduce((a,b)=>a+b,0)),columns:range(4).map(c=>range(4).reduce((a,r)=>a+cells[r*4+c],0)),relations,solution};
}
export function checkDomino(puzzle,placements){
  if(!Array.isArray(placements)||placements.some(p=>!p||![p.a,p.b,p.piece].every(Number.isInteger)||!puzzle.pieces[p.piece])||placements.length!==8||new Set(placements.map(p=>p.piece)).size!==8)return false;
  const cells=Array(16).fill(null);
  for(const p of placements){if(p.a<0||p.b<0||p.a>=16||p.b>=16||cells[p.a]!==null||cells[p.b]!==null||Math.abs(Math.floor(p.a/4)-Math.floor(p.b/4))+Math.abs(p.a%4-p.b%4)!==1)return false;const values=puzzle.pieces[p.piece];cells[p.a]=values[p.reverse?1:0];cells[p.b]=values[p.reverse?0:1]}
  return puzzle.rows.every((sum,r)=>cells.slice(r*4,r*4+4).reduce((a,b)=>a+b,0)===sum)&&puzzle.columns.every((sum,c)=>range(4).reduce((a,r)=>a+cells[r*4+c],0)===sum)&&puzzle.relations.every(({a,b,op,value})=>op==='+'?cells[a]+cells[b]===value:op==='='?cells[a]===cells[b]:op==='>'?cells[a]>cells[b]:cells[a]<cells[b]);
}

// Second edition: six or seven pieces with bishops, and careless play nearly always gets stuck.
export const CAPTURES2_START='2026-12-16';
// Chance that random legal captures finish the board, and one line that does.
export function captureOdds(board,memo=new Map()){
  const key=board.map(v=>v||'.').join('');if(memo.has(key))return memo.get(key);
  if(board.filter(Boolean).length===1){const end={odds:1,line:[]};memo.set(key,end);return end}
  let total=0,count=0,line=null;
  for(let from=0;from<16;from++)if(board[from])for(let to=0;to<16;to++)if(legalCapture(board,from,to)){
    const next=board.slice();next[to]=next[from];next[from]='';const r=captureOdds(next,memo);count++;total+=r.odds;if(r.line&&!line)line=[[from,to],...r.line];
  }
  const result={odds:count?total/count:0,line};memo.set(key,result);return result;
}
function makeCaptures2(day){
  const extra=dailyIndex(day,'captures2-count',2);let best=null;
  for(let n=0;n<160;n++){
    const salt='captures2-'+n,pieces=['K',...dailySample(['R','R','N','N','N','B','B','B'],day,salt+'-kind',5+extra)],squares=dailySample(range(16),day,salt+'-at',pieces.length),board=Array(16).fill('');
    pieces.forEach((v,i)=>{board[squares[i]]=v});const {odds,line}=captureOdds(board);
    if(!line)continue;if(odds>=.015&&odds<=.1)return {version:2,board,solution:line,odds};
    if(!best||Math.abs(odds-.05)<Math.abs(best.odds-.05))best={version:2,board,solution:line,odds};
  }
  return best;
}
export function makeCaptures(day){
  if(day>=CAPTURES2_START)return makeCaptures2(day);
  const candidates=[];
  for(let king=0;king<16;king++)for(let rook=0;rook<16;rook++){
    if(king===rook||Math.abs(Math.floor(king/4)-Math.floor(rook/4))>1||Math.abs(king%4-rook%4)>1)continue;
    for(let knight=0;knight<16;knight++){
      if(knight===king||knight===rook)continue;
      const dr=Math.abs(Math.floor(knight/4)-Math.floor(rook/4)),dc=Math.abs(knight%4-rook%4);
      if(dr*dc===2)candidates.push([king,rook,knight]);
    }
  }
  const [king,rook,knight]=candidates[dailyIndex(day,'collon-captures-v2',candidates.length)],board=Array(16).fill('');
  board[king]='K';board[rook]='R';board[knight]='N';
  const solution=[[knight,rook],[king,rook]];
  if(day>='2026-12-14'){
    // Undo legal captures to construct a known solution with variable depth.
    for(let step=0;step<1+dailyIndex(day,'capture-depth',3);step++){
      const choices=[];
      for(let to=0;to<16;to++)if(board[to])for(let from=0;from<16;from++)if(!board[from]){
        const before=board.slice();before[from]=before[to];before[to]='R';
        if(legalCapture(before,from,to))choices.push([from,to]);
      }
      const [from,to]=dailySample(choices,day,'capture-'+step,1)[0];
      board[from]=board[to];board[to]=dailyIndex(day,'piece-'+step,2)?'N':'R';
      solution.unshift([from,to]);
    }
  }
  return {board,solution};
}
export function legalCapture(board,from,to){
  if(from===to||!board[from]||!board[to]||board[to]==='K')return false;
  const dr=Math.abs(Math.floor(from/4)-Math.floor(to/4)),dc=Math.abs(from%4-to%4),piece=board[from];
  if(piece==='K')return dr<=1&&dc<=1;
  if(piece==='N')return dr*dc===2;
  if(piece==='R'||piece==='B'){if(piece==='R'&&dr&&dc||piece==='B'&&dr!==dc)return false;const sr=Math.sign(Math.floor(to/4)-Math.floor(from/4)),sc=Math.sign(to%4-from%4);let r=Math.floor(from/4)+sr,c=from%4+sc;while(r!==Math.floor(to/4)||c!==to%4){if(board[r*4+c])return false;r+=sr;c+=sc}return true}
  return false;
}

export function makeLawn(day){
  return distinctDaily(day,lawnCandidate,p=>p.pond);
}
function lawnCandidate(day){
  const start=0,shed=15,candidates=[];
  if(day>='2026-12-14'){
    for(let attempt=0;attempt<32;attempt++){
      const pond=dailySample(range(14).map(i=>i+1),day,'pond-'+attempt,2+(dailyIndex(day,'pond-size',3)+attempt)%3).sort((a,b)=>a-b);
      const seen=new Set([start]);
      for(const i of seen)for(const j of [i-4,i+4,i-1,i+1])if(j>=0&&j<16&&!pond.includes(j)&&Math.abs(i%4-j%4)<=1)seen.add(j);
      if(seen.size===16-pond.length)return {size:4,pond,start,shed,grass:[...seen].filter(i=>i!==start&&i!==shed)};
    }
  }
  for(let a=1;a<15;a++)for(let b=a+1;b<15;b++){
    const pond=[a,b],seen=new Set([start]),stack=[start];
    while(stack.length){const i=stack.pop();for(const j of [i-4,i+4,i-1,i+1])if(j>=0&&j<16&&!pond.includes(j)&&!seen.has(j)&&Math.abs(Math.floor(i/4)-Math.floor(j/4))+Math.abs(i%4-j%4)===1){seen.add(j);stack.push(j)}}
    if(seen.size===14)candidates.push(pond);
  }
  const pond=candidates[dailyIndex(day,'collon-lawn-v2',candidates.length)];
  return {size:4,pond,start,shed,grass:range(16).filter(i=>i!==start&&i!==shed&&!pond.includes(i))};
}
export function moveLawn(puzzle,path,target){
  const current=path.at(-1),size=puzzle.size;
  if(target<0||target>=size*size||target===current||Math.floor(current/size)!==Math.floor(target/size)&&current%size!==target%size)return {ok:false,path};
  const step=Math.floor(current/size)===Math.floor(target/size)?Math.sign(target-current):Math.sign(target-current)*size,travel=[];
  for(let i=current+step;i!==target+step;i+=step){if(puzzle.pond.includes(i))return {ok:false,path};travel.push(i)}
  return {ok:true,path:[...path,...travel]};
}
