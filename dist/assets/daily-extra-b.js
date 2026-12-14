import {dailyStorage} from './daily-storage.js';
import {utcDayKey,dailyIndex,dailySample,distinctDaily} from './daily-core.js';

const PALETTE=[
  {en:'Coral',tr:'Mercan',hex:'#EE786B'},
  {en:'Mint',tr:'Nane',hex:'#5DFBC2'},
  {en:'Cobalt',tr:'Kobalt',hex:'#5278F2'},
  {en:'Amber',tr:'Kehribar',hex:'#F3BC57'},
  {en:'Lilac',tr:'Leylak',hex:'#AF83E7'},
  {en:'Teal',tr:'Turkuaz',hex:'#49BFC3'},
  {en:'Plum',tr:'Mürdüm',hex:'#773565'},
  {en:'Lemon',tr:'Limon',hex:'#E7F361'},
  {en:'Sky',tr:'Gök',hex:'#88CDFF'},
  {en:'Ink',tr:'Mürekkep',hex:'#25253F'}
];
const hash=text=>{let value=2166136261;for(const char of text){value^=char.codePointAt(0);value=Math.imul(value,16777619)}return value>>>0};
const randomizer=text=>{let seed=hash(text);return()=>{seed=(seed+0x6D2B79F5)|0;let value=Math.imul(seed^(seed>>>15),1|seed);value^=value+Math.imul(value^(value>>>7),61|value);return ((value^(value>>>14))>>>0)/4294967296}};
const shuffle=(items,random)=>{const out=items.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};
const edge=(a,b)=>a<b?`${a}:${b}`:`${b}:${a}`;

export function generateMix(day){
  return distinctDaily(day,mixCandidate,p=>p.hex);
}
function mixCandidate(day){
  const palette=day<'2026-12-14'?PALETTE.slice(0,6):PALETTE;
  const sources=dailySample(palette.map((_,i)=>i),day,'collon-mix',3);
  return {sources,hex:blendedHex(palette,sources),palette};
}
export function blendedHex(palette,sources){
  const weights=[.5,.3,.2],channels=[0,1,2].map(channel=>Math.round(sources.reduce((sum,index,slot)=>sum+parseInt(palette[index].hex.slice(1+channel*2,3+channel*2),16)*weights[slot],0)));
  return '#'+channels.map(channel=>channel.toString(16).padStart(2,'0')).join('').toUpperCase();
}
export function mixScore(guess,sources){return guess.reduce((score,value,index)=>score+(value===sources[index]?1:0),0)}

export function generateEnclosure(day){
  const size=7,horse=day<"2026-12-14"?24:dailySample([16,17,18,23,24,25,30,31,32],day,"pasture",1)[0],boundary=[];
  for(let index=0;index<size*size;index++){const r=Math.floor(index/size),c=index%size;if(r===0||c===0||r===size-1||c===size-1)boundary.push(index)}
  return {size,horse,water:dailySample(boundary,day,'collon-enclose-water',4).sort((a,b)=>a-b),budget:9};
}
export function scoreEnclosure(board,walls){
  const blocked=new Set([...board.water,...walls]);if(blocked.has(board.horse))return 0;
  const seen=new Set([board.horse]),queue=[board.horse];let escaped=false;
  for(let head=0;head<queue.length;head++){
    const index=queue[head],r=Math.floor(index/board.size),c=index%board.size;
    if(r===0||c===0||r===board.size-1||c===board.size-1)escaped=true;
    for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){const nr=r+dr,nc=c+dc;if(nr<0||nc<0||nr>=board.size||nc>=board.size)continue;const next=nr*board.size+nc;if(!blocked.has(next)&&!seen.has(next)){seen.add(next);queue.push(next)}}
  }
  return escaped?0:seen.size;
}

export function generatePath(day){
  const size=5,random=randomizer(`${day}:collon-path`),rotation=Math.floor(random()*4),flip=random()<.5;
  const transform=(r,c)=>{if(flip)c=size-1-c;for(let i=0;i<rotation;i++)[r,c]=[c,size-1-r];return r*size+c};
  const solution=[];for(let r=0;r<size;r++)for(let k=0;k<size;k++)solution.push(transform(r,r%2?size-1-k:k));
  if(day>='2026-12-14'){
    // Reverse a tail at an adjacent cell. Every step preserves a Hamiltonian path.
    for(let step=0;step<60;step++){
      const end=solution.at(-1);
      const cuts=solution.flatMap((v,i)=>i<solution.length-2&&Math.abs(v%size-end%size)+Math.abs(Math.floor(v/size)-Math.floor(end/size))===1?[i]:[]);
      if(cuts.length)solution.push(...solution.splice(cuts[Math.floor(random()*cuts.length)]+1).reverse());
      if(random()<.5)solution.reverse();
    }
  }
  const open=new Set();for(let i=1;i<solution.length;i++)open.add(edge(solution[i-1],solution[i]));
  const walls=[];for(let r=0;r<size;r++)for(let c=0;c<size;c++){const index=r*size+c;if(c<size-1&&!open.has(edge(index,index+1)))walls.push(edge(index,index+1));if(r<size-1&&!open.has(edge(index,index+size)))walls.push(edge(index,index+size))}
  const checkpoints=[0,6,12,18,24].map((step,i)=>({index:solution[step],number:i+1}));
  // Introduce real forks. Only remove walls when the resulting puzzle still has exactly one route.
  const board={size,solution,checkpoints,walls};
  if(day>='2026-12-15'){
    for(const wall of shuffle(walls,random).slice(0,8)){
      const next=board.walls.filter(w=>w!==wall);
      if(countPathSolutions({...board,walls:next})===1)board.walls=next;
    }
  }
  return board;
}
export function isPathMove(board,from,to){if([from,to].some(i=>!Number.isInteger(i)||i<0||i>=board.size**2))return false;const size=board.size,fr=Math.floor(from/size),fc=from%size,tr=Math.floor(to/size),tc=to%size;return Math.abs(fr-tr)+Math.abs(fc-tc)===1&&!board.walls.includes(edge(from,to))}
export function countPathSolutions(board,limit=2){
  const total=board.size**2,numberAt=new Map(board.checkpoints.map(item=>[item.index,item.number]));let count=0;
  const visit=(path,seen,nextNumber)=>{if(count>=limit)return;const last=path.at(-1);if(path.length===total){if(numberAt.get(last)===board.checkpoints.length)count++;return}for(let to=0;to<total;to++){if(seen.has(to)||!isPathMove(board,last,to))continue;const marker=numberAt.get(to);if(marker!==undefined&&marker!==nextNumber)continue;seen.add(to);visit([...path,to],seen,marker===nextNumber?nextNumber+1:nextNumber);seen.delete(to)}};
  const start=board.checkpoints[0].index;visit([start],new Set([start]),2);return count;
}

const validRows=Array.from({length:64},(_,bits)=>Array.from({length:6},(_,i)=>(bits>>i)&1)).filter(row=>row.reduce((sum,x)=>sum+x,0)===3&&row.every((_,i)=>i<2||!(row[i]===row[i-1]&&row[i]===row[i-2])));
function tangoCandidates(board,rowIndex,previous,previous2,colCounts){
  const {size,givens,constraints}=board;
  return validRows.filter(row=>{
    for(let c=0;c<size;c++){const fixed=givens[rowIndex*size+c];if(fixed!==null&&fixed!==row[c])return false;if(colCounts[c]+row[c]>size/2||colCounts[c]+row[c]+size-rowIndex-1<size/2)return false;if(rowIndex>=2&&previous[c]===row[c]&&previous2[c]===row[c])return false}
    for(const constraint of constraints){const ar=Math.floor(constraint.a/size),br=Math.floor(constraint.b/size);if(Math.max(ar,br)!==rowIndex)continue;const a=ar===rowIndex?row[constraint.a%size]:previous[constraint.a%size],b=br===rowIndex?row[constraint.b%size]:previous[constraint.b%size];if((a===b)!==constraint.same)return false}
    return true;
  });
}
export function countTangoSolutions(board,limit=2){
  let count=0;const rows=[];const counts=Array(board.size).fill(0);
  const visit=r=>{if(count>=limit)return;if(r===board.size){if(counts.every(x=>x===board.size/2))count++;return}for(const row of tangoCandidates(board,r,rows[r-1],rows[r-2],counts)){rows.push(row);row.forEach((value,c)=>counts[c]+=value);visit(r+1);row.forEach((value,c)=>counts[c]-=value);rows.pop();if(count>=limit)break}};
  visit(0);return count;
}
export function validateTango(board,cells){
  const n=board.size;if(!Array.isArray(cells)||cells.length!==n*n||cells.some(value=>value!==0&&value!==1))return false;
  for(let i=0;i<n*n;i++)if(board.givens[i]!==null&&board.givens[i]!==cells[i])return false;
  for(let r=0;r<n;r++){let sum=0;for(let c=0;c<n;c++){sum+=cells[r*n+c];if(c>=2&&cells[r*n+c]===cells[r*n+c-1]&&cells[r*n+c]===cells[r*n+c-2])return false}if(sum!==n/2)return false}
  for(let c=0;c<n;c++){let sum=0;for(let r=0;r<n;r++){sum+=cells[r*n+c];if(r>=2&&cells[r*n+c]===cells[(r-1)*n+c]&&cells[r*n+c]===cells[(r-2)*n+c])return false}if(sum!==n/2)return false}
  return board.constraints.every(({a,b,same})=>(cells[a]===cells[b])===same);
}
export function generateTango(day){
  const size=6,random=randomizer(`${day}:collon-tango`),rows=[],counts=Array(size).fill(0);
  const build=r=>{if(r===size)return counts.every(x=>x===size/2);for(const row of shuffle(validRows,random)){if(row.some((value,c)=>counts[c]+value>3||counts[c]+value+size-r-1<3||r>=2&&value===rows[r-1][c]&&value===rows[r-2][c]))continue;rows.push(row);row.forEach((value,c)=>counts[c]+=value);if(build(r+1))return true;row.forEach((value,c)=>counts[c]-=value);rows.pop()}return false};
  if(!build(0))throw Error('Could not generate Tango board');
  const solution=rows.flat(),pairs=[];for(let r=0;r<size;r++)for(let c=0;c<size;c++){const index=r*size+c;if(c<size-1)pairs.push([index,index+1]);if(r<size-1)pairs.push([index,index+size])}
  const constraints=shuffle(pairs,random).slice(0,9).map(([a,b])=>({a,b,same:solution[a]===solution[b]}));
  const givens=solution.slice(),board={size,solution,givens,constraints};
  for(const index of shuffle(Array.from({length:size*size},(_,i)=>i),random)){const old=givens[index];givens[index]=null;if(countTangoSolutions(board,2)!==1)givens[index]=old}
  return board;
}

function queenPlacements(size){const result=[];const visit=(row,used,cols)=>{if(row===size){result.push(cols.slice());return}for(let col=0;col<size;col++){if(used.has(col)||row>0&&Math.abs(cols[row-1]-col)<=1)continue;used.add(col);cols.push(col);visit(row+1,used,cols);cols.pop();used.delete(col)}};visit(0,new Set(),[]);return result}
export function validateQueens(board,cols){
  if(!Array.isArray(cols)||cols.length!==board.size||new Set(cols).size!==board.size)return false;
  if(cols.some((col,row)=>!Number.isInteger(col)||col<0||col>=board.size||board.givens[row]!==null&&board.givens[row]!==col||row>0&&Math.abs(cols[row-1]-col)<=1))return false;
  return new Set(cols.map((col,row)=>board.regions[row*board.size+col])).size===board.size;
}
export function countQueenSolutions(board,limit=2){
  let count=0;const usedCols=new Set(),usedRegions=new Set(),cols=[];
  const visit=row=>{if(count>=limit)return;if(row===board.size){count++;return}for(let col=0;col<board.size;col++){if(board.givens[row]!==null&&board.givens[row]!==col||usedCols.has(col)||row>0&&Math.abs(cols[row-1]-col)<=1)continue;const region=board.regions[row*board.size+col];if(usedRegions.has(region))continue;cols.push(col);usedCols.add(col);usedRegions.add(region);visit(row+1);usedCols.delete(col);usedRegions.delete(region);cols.pop();if(count>=limit)break}};
  visit(0);return count;
}
export function generateQueens(day){
  const size=6,random=randomizer(`${day}:collon-queens`),placements=queenPlacements(size);
  let best=null,bestCount=Infinity;
  for(let attempt=0;attempt<200;attempt++){
    const solution=placements[Math.floor(random()*placements.length)],regions=Array(size*size).fill(-1);
    for(let row=0;row<size;row++)regions[row*size+solution[row]]=row;
    while(regions.some(region=>region===-1)){
      const frontier=[];for(let index=0;index<regions.length;index++){if(regions[index]!==-1)continue;const r=Math.floor(index/size),c=index%size;const options=[];for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){const nr=r+dr,nc=c+dc;if(nr>=0&&nr<size&&nc>=0&&nc<size&&regions[nr*size+nc]!==-1)options.push(regions[nr*size+nc])}for(const region of options)frontier.push({index,region})}
      const choice=frontier[Math.floor(random()*frontier.length)];regions[choice.index]=choice.region;
    }
    const board={size,solution,regions,givens:Array(size).fill(null)},count=countQueenSolutions(board,2);
    if(count===1)return board;if(count<bestCount){best=board;bestCount=count}
  }
  for(const row of shuffle(Array.from({length:size},(_,i)=>i),random)){best.givens[row]=best.solution[row];if(countQueenSolutions(best,2)===1)break}
  return best;
}

export function queenConflicts(board,marks){
  const queens=marks.flatMap((n,i)=>n===2?[i]:[]),conflicts=new Set(),n=board.size;
  for(const a of queens)for(const b of queens){
    if(a===b)continue;
    const dr=Math.abs(Math.floor(a/n)-Math.floor(b/n)),dc=Math.abs(a%n-b%n);
    if(!dr||!dc||dr+dc===2||board.regions[a]===board.regions[b])conflicts.add(a);
  }
  return conflicts;
}
function tangoConflicts(puzzle,cells){
  const bad=new Set(),n=puzzle.size;
  for(let i=0;i<n;i++){
    for(const line of [Array.from({length:n},(_,j)=>i*n+j),Array.from({length:n},(_,j)=>j*n+i)]){
      for(const v of [0,1]){
        const group=line.filter(j=>cells[j]===v);
        if(group.length>3)group.forEach(j=>bad.add(j));
      }
      for(let j=2;j<n;j++){
        const run=line.slice(j-2,j+1);
        if(cells[line[j]]!==null&&run.every(k=>cells[k]===cells[line[j]]))run.forEach(k=>bad.add(k));
      }
    }
  }
  for(const {a,b,same} of puzzle.constraints)if(cells[a]!==null&&cells[b]!==null&&(cells[a]===cells[b])!==same){bad.add(a);bad.add(b)}
  return bad;
}
const COPY={
  en:{back:'All daily games',today:'Today’s challenge',newDay:'New puzzle at 00:00 UTC',saved:'Progress saved in this browser',play:'Play',submit:'Submit',check:'Check board',clear:'Clear',undo:'Undo',giveUp:'Reveal answer',confirmGiveUp:'Tap again to reveal and end today’s game',won:'Solved',lost:'Finished',tomorrow:'Come back tomorrow for a new puzzle.',invalid:'That move is not allowed.',exact:'in the right slot',present:'in the mix',remaining:'tries left',walls:'walls left',area:'enclosed tiles',escape:'The horse can reach the edge.',score:'Score',steps:'cells covered',constraints:'Equals must match; × must differ.',fillAll:'Fill every open cell first.',notYet:'The board does not satisfy all rules yet.',good:'The board satisfies every rule.',queensPlaced:'queens placed',mixTitle:'Color Mix',mixHelp:'Find the three colors behind today’s shade in six guesses. The slots blend at 50%, 30% and 20%. A color can be used once.',encloseTitle:'Fence the Field',encloseHelp:'Place up to nine walls. Seal the horse inside before you submit; a larger enclosed field scores higher. Water also blocks movement.',pathTitle:'Number Path',pathHelp:'Start at 1, visit every square once, pass numbered checkpoints in order and finish at 5. Walls block movement.',tangoTitle:'Sun & Moon',tangoHelp:'Each row and column needs three suns and three moons. Never place three identical symbols in a row; obey = and × clues.',queensTitle:'Queen Regions',queensHelp:'Place one queen in every row, column and region. Queens may not touch diagonally. Tap cycles empty, mark and queen.',select:'Select three colors in order',horse:'Horse',water:'Water',grass:'Grass',wall:'Wall',checkpoint:'Checkpoint',empty:'Empty',sun:'Sun',moon:'Moon',queen:'Queen',mark:'Mark',fixed:'Fixed',region:'Region',row:'Row',column:'column',mixAnswer:'Today’s mix',surrendered:'Answer revealed',notAvailable:'No more attempts today.'},
  tr:{back:'Tüm günlük oyunlar',today:'Günün oyunu',newDay:'Yeni bulmaca 00.00 UTC’de',saved:'İlerleme bu tarayıcıda saklanır',play:'Oyna',submit:'Gönder',check:'Tahtayı kontrol et',clear:'Temizle',undo:'Geri al',giveUp:'Cevabı göster',confirmGiveUp:'Cevabı gösterip bugünkü oyunu bitirmek için tekrar dokun',won:'Çözüldü',lost:'Bitti',tomorrow:'Yeni bulmaca için yarın tekrar gel.',invalid:'Bu hamle geçerli değil.',exact:'doğru yerde',present:'karışımda',remaining:'hak kaldı',walls:'duvar kaldı',area:'çevrili kare',escape:'At, tahtanın kenarına ulaşabiliyor.',score:'Puan',steps:'kare doldu',constraints:'Eşitlik aynı; × farklı sembol demek.',fillAll:'Önce tüm boş kareleri doldur.',notYet:'Tahta henüz bütün kuralları sağlamıyor.',good:'Tahta tüm kuralları sağlıyor.',queensPlaced:'vezir yerleştirildi',mixTitle:'Renk Karışımı',mixHelp:'Günün rengini oluşturan üç rengi altı tahminde bul. Yuvalar %50, %30 ve %20 oranında karışır. Bir renk bir kez kullanılabilir.',encloseTitle:'Alanı Çevir',encloseHelp:'En fazla dokuz duvar koy. Göndermeden önce atı içeride tut; daha geniş çevrili alan daha fazla puan getirir. Su da geçişi engeller.',pathTitle:'Sayı Yolu',pathHelp:'1’den başla, her kareyi bir kez ziyaret et, numaralı noktalardan sırayla geç ve 5’te bitir. Duvarlardan geçemezsin.',tangoTitle:'Güneş ve Ay',tangoHelp:'Her satır ve sütunda üç güneş ve üç ay olmalı. Aynı sembolden üçü yan yana gelmez; = ve × ipuçlarına uy.',queensTitle:'Vezir Bölgeleri',queensHelp:'Her satıra, sütuna ve bölgeye bir vezir koy. Vezirler çapraz komşu olamaz. Dokunarak boş, işaret ve vezir arasında geç.',select:'Üç rengi sırayla seç',horse:'At',water:'Su',grass:'Çimen',wall:'Duvar',checkpoint:'Kontrol noktası',empty:'Boş',sun:'Güneş',moon:'Ay',queen:'Vezir',mark:'İşaret',fixed:'Sabit',region:'Bölge',row:'Satır',column:'sütun',mixAnswer:'Günün karışımı',surrendered:'Cevap gösterildi',notAvailable:'Bugünkü hakkın bitti.'}
};
const titles={mix:'mixTitle',enclose:'encloseTitle',path:'pathTitle',tango:'tangoTitle',queens:'queensTitle'};
const helps={mix:'mixHelp',enclose:'encloseHelp',path:'pathHelp',tango:'tangoHelp',queens:'queensHelp'};
const escapeHtml=value=>String(value).replace(/[&<>'"]/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
const puzzleFor=(id,day)=>({mix:generateMix,enclose:generateEnclosure,path:generatePath,tango:generateTango,queens:generateQueens})[id](day);
function initialFor(id,puzzle){
  if(id==='mix')return {status:'playing',selected:[],guesses:[],notice:''};
  if(id==='enclose')return {status:'playing',walls:[],score:0,notice:''};
  if(id==='path')return {status:'playing',path:[puzzle.checkpoints[0].index],notice:''};
  if(id==='tango')return {status:'playing',cells:puzzle.givens.slice(),notice:''};
  if(id==='queens')return {status:'playing',marks:Array.from({length:puzzle.size*puzzle.size},(_,index)=>puzzle.givens[Math.floor(index/puzzle.size)]===index%puzzle.size?2:0),notice:''};
  throw Error(`Unknown daily game: ${id}`);
}
function loadState(key,id,puzzle){
  const initial=initialFor(id,puzzle);
  try{
    const state=JSON.parse(dailyStorage.getItem(key));if(!state||!['playing','won','lost'].includes(state.status))return initial;
    const validIndex=value=>Number.isInteger(value)&&value>=0&&value<puzzle.size**2;
    if(id==='mix'&&Array.isArray(state.selected)&&state.selected.length<=3&&state.selected.every(index=>Number.isInteger(index)&&index>=0&&index<puzzle.palette.length)&&new Set(state.selected).size===state.selected.length&&Array.isArray(state.guesses)&&state.guesses.length<=6&&state.guesses.every(guess=>Array.isArray(guess)&&guess.length===3&&guess.every(index=>Number.isInteger(index)&&index>=0&&index<puzzle.palette.length)&&new Set(guess).size===3))return {...initial,...state,notice:''};
    if(id==='enclose'&&Array.isArray(state.walls)&&state.walls.length<=puzzle.budget&&state.walls.every(validIndex)&&new Set(state.walls).size===state.walls.length&&Number.isFinite(state.score))return {...initial,...state,notice:''};
    if(id==='path'&&Array.isArray(state.path)&&state.path.length>=1&&state.path.length<=puzzle.size**2&&state.path[0]===puzzle.checkpoints[0].index&&state.path.every(validIndex)&&new Set(state.path).size===state.path.length&&state.path.every((cell,index)=>index===0||isPathMove(puzzle,state.path[index-1],cell)))return {...initial,...state,notice:''};
    if(id==='tango'&&Array.isArray(state.cells)&&state.cells.length===puzzle.size**2&&state.cells.every(value=>value===null||value===0||value===1)&&state.cells.every((value,index)=>puzzle.givens[index]===null||value===puzzle.givens[index]))return {...initial,...state,notice:''};
    if(id==='queens'&&Array.isArray(state.marks)&&state.marks.length===puzzle.size**2&&state.marks.every(value=>[0,1,2].includes(value))&&puzzle.givens.every((col,row)=>col===null||state.marks[row*puzzle.size+col]===2))return {...initial,...state,notice:''};
  }catch{}
  return initial;
}
const saveState=(key,state)=>{try{dailyStorage.setItem(key,JSON.stringify(state))}catch{}};

export function mountGroupB(id,element){
  if(!titles[id])throw Error(`Unknown Group B daily game: ${id}`);
  let today=utcDayKey(),puzzle=puzzleFor(id,today),key=`collon-daily-extra-b-v1:${today}:${id}`,state=loadState(key,id,puzzle),dragging=false,disposed=false;
  const locale=()=>window.collonI18n?.current()==='tr'?'tr':'en';
  const copy=()=>COPY[locale()];
  const notice=()=>state.notice?`<p class="daily-b-notice" role="status">${escapeHtml(state.notice)}</p>`:'';
  const finish=(answer='')=>`<div class="daily-b-finish" role="status"><span>${state.status==='won'?copy().won:copy().lost}</span><strong>${escapeHtml(answer)}</strong><p>${copy().tomorrow}</p><a class="btn pri" href="#/gunluk">${copy().back}</a></div>`;
  const shell=content=>{element.dataset.dailyGame=id;element.dataset.dailyStatus=state.status;element.innerHTML=`<div class="daily-play daily-b-play"><header class="daily-play-head"><div><span class="eyebrow">${copy().today} · ${today}</span><h1>${copy()[titles[id]]}</h1><p>${copy()[helps[id]]}</p></div><a class="btn out" href="#/gunluk">← ${copy().back}</a></header><section class="daily-b-panel">${content}</section><p class="daily-fineprint">${copy().saved} · ${copy().newDay}</p></div>`};
  const save=()=>saveState(key,state);
  const lang=()=>locale();
  const conflictText=bad=>!bad.size||state.status!=='playing'?'':`<p role="status" class="b-alert">${lang()==='tr'?'Çakışan hücreler':'Conflicting cells'} · ${bad.size}</p>`;
  const quitControl=()=>state.status==='playing'?`<button class="btn out daily-b-give-up" data-action="give-up" type="button">${copy().giveUp}</button>`:'';
  function renderMix(){
    const names=puzzle.palette,done=state.status!=='playing';
    const preview=state.selected.length===3?blendedHex(names,state.selected):null;
    shell(`<div class="daily-b-mix-layout"><div><div class="daily-b-target" style="--target:${puzzle.hex};--preview:${preview||puzzle.hex}" aria-label="${copy().mixAnswer}: ${puzzle.hex}"><span>${copy().mixAnswer} · ${puzzle.hex}</span>${preview?`<span>${lang()==='tr'?'Karışımın':'Your mix'} · ${preview}</span>`:''}</div><div class="daily-b-slot-list" aria-label="${copy().select}">${Array.from({length:3},(_,slot)=>{const index=state.selected[slot],color=names[index];return `<button type="button" data-slot="${slot}" class="daily-b-slot" ${done?'disabled':''} aria-label="${slot+1}: ${color?escapeHtml(color[lang()]):copy().empty}"><span>${slot===0?'50':slot===1?'30':'20'}%</span><b style="${color?`--swatch:${color.hex}`:''}">${color?escapeHtml(color[lang()]):'+'}</b></button>`}).join('')}</div><div class="daily-b-palette">${names.map((color,index)=>`<button type="button" data-swatch="${index}" ${done||state.selected.includes(index)?'disabled':''} class="daily-b-swatch" aria-label="${escapeHtml(color[lang()])}"><i style="--swatch:${color.hex}"></i><span>${escapeHtml(color[lang()])}</span></button>`).join('')}</div>${done?finish(puzzle.sources.map(index=>names[index][lang()]).join(' · ')):`<div class="daily-b-actions"><button type="button" data-action="mix-submit" class="btn pri" ${state.selected.length!==3?'disabled':''}>${copy().submit} · ${6-state.guesses.length} ${copy().remaining}</button><button type="button" data-action="mix-clear" class="btn out">${copy().clear}</button></div>`}${notice()}</div><div class="daily-b-history"><h2>${lang()==='tr'?'Karışım günlüğü':'Mix log'}</h2>${!state.guesses.length?`<p>${lang()==='tr'?'Üç renk seç. Sağda karışımını kontrol et, sonra gönder.':'Pick three colors. Preview the blend on the right before submitting.'}</p>`:''}${state.guesses.map((guess,index)=>`<div class="daily-b-mix-guess"><span>${index+1}</span><div>${guess.map(color=>`<i style="--swatch:${names[color].hex}" role="img" aria-label="${escapeHtml(names[color][lang()])}" title="${escapeHtml(names[color][lang()])}"></i>`).join('')}</div><small>${mixScore(guess,puzzle.sources)} ${copy().exact} · ${guess.filter(color=>puzzle.sources.includes(color)).length-mixScore(guess,puzzle.sources)} ${copy().present}</small></div>`).join('')}</div></div>`);
  }
  function renderEnclose(){
    const water=new Set(puzzle.water),walls=new Set(state.walls),done=state.status!=='playing',area=scoreEnclosure(puzzle,state.walls);
    shell(`<div class="daily-b-duo"><div class="daily-b-board daily-b-enclose" role="group" aria-label="${copy().encloseTitle}">${Array.from({length:puzzle.size**2},(_,index)=>{const kind=index===puzzle.horse?'horse':water.has(index)?'water':walls.has(index)?'wall':'grass';return `<button type="button" data-cell="${index}" class="daily-b-field ${kind}" ${done||kind==='horse'||kind==='water'?'disabled':''} aria-label="${copy().row} ${Math.floor(index/puzzle.size)+1}, ${copy().column} ${index%puzzle.size+1}: ${copy()[kind]}"><span aria-hidden="true">${kind==='horse'?'♞':kind==='water'?'≈':kind==='wall'?'▦':''}</span></button>`}).join('')}</div><div class="daily-b-side"><div class="daily-b-stat"><strong>${puzzle.budget-state.walls.length}</strong><span>${copy().walls}</span></div><div class="daily-b-stat"><strong>${area}</strong><span>${copy().area}</span></div>${done?finish(`${state.score} ${copy().area}`):`<p>${area?`${area} ${copy().area}`:copy().escape}</p><button type="button" data-action="enclose-submit" class="btn pri">${copy().submit}</button>`}${notice()}</div></div>`);
  }
  function renderPath(){
    const numbered=new Map(puzzle.checkpoints.map(item=>[item.index,item.number])),route=state.status==='lost'?puzzle.solution:state.path,visited=new Map(route.map((cell,index)=>[cell,index])),done=state.status!=='playing';
    shell(`<div class="daily-b-duo"><div class="daily-b-board daily-b-path" role="group" aria-label="${copy().pathTitle}">${Array.from({length:puzzle.size**2},(_,index)=>{const r=Math.floor(index/puzzle.size),c=index%puzzle.size,right=c<puzzle.size-1&&puzzle.walls.includes(edge(index,index+1)),bottom=r<puzzle.size-1&&puzzle.walls.includes(edge(index,index+puzzle.size)),number=numbered.get(index),step=visited.get(index);return `<button type="button" data-cell="${index}" class="daily-b-path-cell${right?' wall-right':''}${bottom?' wall-bottom':''}${step!==undefined?' visited':''}${route.at(-1)===index?' active':''}" ${done?'disabled':''} aria-label="${copy().row} ${r+1}, ${copy().column} ${c+1}${number?`, ${copy().checkpoint} ${number}`:''}${step!==undefined?`, ${copy().steps} ${step+1}`:''}">${number||''}${step!==undefined?`<small>${step+1}</small>`:''}</button>`}).join('')}</div><div class="daily-b-side"><div class="daily-b-stat"><strong>${route.length}/${puzzle.size**2}</strong><span>${copy().steps}</span></div><ol class="daily-b-checkpoints">${puzzle.checkpoints.map(item=>`<li class="${visited.has(item.index)?'done':''}">${item.number}</li>`).join('')}</ol>${done?finish(state.status==='won'?`${puzzle.size**2}/${puzzle.size**2}`:copy().surrendered):`<button type="button" data-action="path-undo" class="btn out" ${state.path.length<=1?'disabled':''}>${copy().undo}</button><button type="button" data-action="path-clear" class="btn out">${copy().clear}</button>${quitControl()}`}${notice()}</div></div>`);
  }
  function renderTango(){
    const bad=tangoConflicts(puzzle,state.cells),done=state.status!=='playing',cells=state.status==='lost'?puzzle.solution:state.cells,markers=new Map();
    for(const constraint of puzzle.constraints){const direction=constraint.b-constraint.a===1?'right':'bottom';markers.set(`${constraint.a}:${direction}`,constraint.same?'=':'×')}
    shell(`<div class="daily-b-duo"><div class="daily-b-board daily-b-tango" role="group" aria-label="${copy().tangoTitle}">${cells.map((value,index)=>{const r=Math.floor(index/6),c=index%6,fixed=puzzle.givens[index]!==null;return `<button type="button" data-cell="${index}" aria-invalid="${!done&&bad.has(index)}" class="daily-b-tango-cell${fixed?' fixed':''}${value===0?' sun':value===1?' moon':''}" ${done||fixed?'disabled':''} aria-label="${copy().row} ${r+1}, ${copy().column} ${c+1}: ${fixed?copy().fixed+' ':''}${value===null?copy().empty:value===0?copy().sun:copy().moon}${['right','bottom'].map((side,i)=>{const code=markers.get(index+':'+side);return code?', '+(lang()==='tr'?['sağ','alt']:['right','below'])[i]+' '+(code==='='?(lang()==='tr'?'aynı':'same'):(lang()==='tr'?'farklı':'different')):''}).join('')}"><span aria-hidden="true">${value===null?'':value===0?'☼':'☾'}</span>${markers.has(`${index}:right`)?`<i class="right" aria-hidden="true">${markers.get(`${index}:right`)}</i>`:''}${markers.has(`${index}:bottom`)?`<i class="bottom" aria-hidden="true">${markers.get(`${index}:bottom`)}</i>`:''}</button>`}).join('')}</div><div class="daily-b-side"><div class="b-daylight" aria-label="${copy().sun} / ${copy().moon}"><b>☼ ${cells.filter(x=>x===0).length}/18</b> <b>☾ ${cells.filter(x=>x===1).length}/18</b></div><p>${copy().constraints}</p>${conflictText(bad)}${done?finish(state.status==='won'?copy().good:copy().surrendered):`<button type="button" data-action="tango-check" class="btn pri">${copy().check}</button>${quitControl()}`}${notice()}</div></div>`);
  }
  function renderQueens(){
    const bad=queenConflicts(puzzle,state.marks),done=state.status!=='playing',marks=state.status==='lost'?puzzle.solution.map((col,row)=>col):state.marks,placed=state.marks.filter(value=>value===2).length;
    shell(`<div class="daily-b-duo"><div class="daily-b-board daily-b-queens" role="group" aria-label="${copy().queensTitle}">${Array.from({length:puzzle.size**2},(_,index)=>{const r=Math.floor(index/puzzle.size),c=index%puzzle.size,region=puzzle.regions[index],fixed=puzzle.givens[r]===c,mark=state.status==='lost'?(puzzle.solution[r]===c?2:0):marks[index];return `<button type="button" data-cell="${index}" aria-invalid="${!done&&bad.has(index)}" class="daily-b-queen-cell region-${region}${mark===2?' queen':''}${fixed?' fixed':''}" ${done||fixed?'disabled':''} aria-label="${copy().row} ${r+1}, ${copy().column} ${c+1}, ${copy().region} ${String.fromCharCode(65+region)}: ${fixed?copy().fixed+' ':''}${mark===2?copy().queen:mark===1?copy().mark:copy().empty}"><small aria-hidden="true">${String.fromCharCode(65+region)}</small><span aria-hidden="true">${mark===2?'♛':mark===1?'×':''}</span></button>`}).join('')}</div><div class="daily-b-side"><div class="daily-b-stat"><strong>${placed}/${puzzle.size}</strong><span>${copy().queensPlaced}</span></div>${conflictText(bad)}${done?finish(state.status==='won'?copy().good:copy().surrendered):`<button type="button" data-action="queens-check" class="btn pri">${copy().check}</button>${quitControl()}`}${notice()}</div></div>`);
  }
  function render(){
    if(disposed)return;
    const active=element.contains(document.activeElement)?document.activeElement:null;
    const attr=['data-cell','data-swatch','data-slot','data-action'].find(a=>active?.hasAttribute(a));
    const value=attr&&active.getAttribute(attr);
    ({mix:renderMix,enclose:renderEnclose,path:renderPath,tango:renderTango,queens:renderQueens})[id]();
    if(attr&&/^[a-z0-9-]+$/.test(value)){
      const node=element.querySelector(`[${attr}="${value}"]`);
      const focus=node?.disabled&&attr==='data-swatch'?element.querySelector('[data-action="mix-submit"]:enabled,[data-swatch]:enabled'):node;
      focus?.focus({preventScroll:true});
      if(attr==='data-cell')node?.classList.add('b-changed');
    }
  }
  function pathCell(index,focus=false){
    if(index===state.path.at(-1))return;
    const previous=state.path.at(-2);if(index===previous){state.path.pop();state.notice='';save();render();if(focus)element.querySelector(`[data-cell="${index}"]`)?.focus();return}
    const last=state.path.at(-1),marker=puzzle.checkpoints.find(item=>item.index===index),next=puzzle.checkpoints.find(item=>!state.path.includes(item.index))?.number;
    if(marker?.number===puzzle.checkpoints.length&&state.path.length!==puzzle.size**2-1||state.path.includes(index)||!isPathMove(puzzle,last,index)||marker&&marker.number!==next){state.notice=copy().invalid;render();return}
    state.path.push(index);state.notice='';if(state.path.length===puzzle.size**2&&marker?.number===puzzle.checkpoints.length)state.status='won';save();render();if(focus)element.querySelector(`[data-cell="${index}"]`)?.focus();
  }
  function onClick(event){
    const action=event.target.closest('[data-action]')?.dataset.action,cell=event.target.closest('[data-cell]'),swatch=event.target.closest('[data-swatch]'),slot=event.target.closest('[data-slot]');
    if(!element.contains(event.target)||state.status!=='playing')return;
    if(swatch&&id==='mix'){const index=Number(swatch.dataset.swatch);if(state.selected.length<3&&!state.selected.includes(index)){state.selected.push(index);state.notice='';save();render()}return}
    if(slot&&id==='mix'){state.selected.splice(Number(slot.dataset.slot),1);save();render();return}
    if(cell){const index=Number(cell.dataset.cell);if(id==='enclose'){if(index===puzzle.horse||puzzle.water.includes(index))return;state.notice='';const at=state.walls.indexOf(index);if(at>=0)state.walls.splice(at,1);else if(state.walls.length<puzzle.budget)state.walls.push(index);else state.notice=copy().walls;save();render()}
      if(id==='path')pathCell(index);
      if(id==='tango'&&puzzle.givens[index]===null){state.cells[index]=state.cells[index]===null?0:state.cells[index]===0?1:null;state.notice='';if(validateTango(puzzle,state.cells))state.status='won';save();render()}
      if(id==='queens'&&puzzle.givens[Math.floor(index/puzzle.size)]!==index%puzzle.size){state.marks[index]=(state.marks[index]+1)%3;state.notice='';const cols=Array.from({length:puzzle.size},(_,row)=>{const found=[];for(let col=0;col<puzzle.size;col++)if(state.marks[row*puzzle.size+col]===2)found.push(col);return found.length===1?found[0]:null});if(cols.every(col=>col!==null)&&validateQueens(puzzle,cols))state.status='won';save();render()}return}
    if(action==='mix-clear'){state.selected=[];save();render()}
    if(action==='mix-submit'&&state.selected.length===3){
      if(state.guesses.some(g=>g.every((x,i)=>state.selected[i]===x))){state.notice=lang()==='tr'?'Bu karışımı zaten denedin.':'You already tried this blend.';render();return}
      state.guesses.push(state.selected.slice());state.status=mixScore(state.selected,puzzle.sources)===3?'won':state.guesses.length>=6?'lost':'playing';state.selected=[];save();render()}
    if(action==='enclose-submit'){state.score=scoreEnclosure(puzzle,state.walls);
      const confirm=lang()==='tr'?'Alan açık. Sıfır puanla bitirmek için tekrar gönder.':'The field is open. Submit again to finish with zero points.';
      if(!state.score&&state.notice!==confirm){state.notice=confirm;render();return}
      state.notice='';state.status=state.score>0?'won':'lost';save();render()}
    if(action==='path-undo'&&state.path.length>1){state.path.pop();save();render()}
    if(action==='path-clear'){state.path=[puzzle.checkpoints[0].index];save();render()}
    if(action==='tango-check'){state.notice=state.cells.includes(null)?copy().fillAll:validateTango(puzzle,state.cells)?copy().good:copy().notYet;render()}
    if(action==='queens-check'){state.notice=state.marks.filter(m=>m===2).length<6?(lang()==='tr'?'Önce altı vezir yerleştir.':'Place all six queens first.'):copy().notYet;render()}
    if(action==='give-up'){if(state.notice!==copy().confirmGiveUp){state.notice=copy().confirmGiveUp;render()}else{state.status='lost';state.notice='';save();render()}}
  }
  function onKey(event){if(id!=='path'||state.status!=='playing'||!event.target.closest('.daily-b-path'))return;if(event.key==='Backspace'){event.preventDefault();if(state.path.length>1){state.path.pop();save();render();element.querySelector(`[data-cell="${state.path.at(-1)}"]`)?.focus()}return}const moves={ArrowUp:-puzzle.size,ArrowDown:puzzle.size,ArrowLeft:-1,ArrowRight:1};if(!(event.key in moves))return;const last=state.path.at(-1),next=last+moves[event.key];if(next>=0&&next<puzzle.size**2&&isPathMove(puzzle,last,next)){event.preventDefault();pathCell(next,true)}}
  function onPointerDown(event){
    if(id==='path'&&state.status==='playing'&&event.target.closest('[data-cell]')&&event.isPrimary){
      dragging=true;
      if(event.target.hasPointerCapture?.(event.pointerId))event.target.releasePointerCapture(event.pointerId);
    }
  }
  const endDrag=()=>{dragging=false};
  function onPointerMove(event){if(!dragging||id!=='path'||state.status!=='playing')return;const cell=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-cell]');if(cell&&element.contains(cell)){const index=Number(cell.dataset.cell);if(index!==state.path.at(-1)&&!state.path.includes(index)&&isPathMove(puzzle,state.path.at(-1),index))pathCell(index)}}
  const onLanguage=()=>render();
  const timer=setInterval(()=>{if(disposed)return;const current=utcDayKey();if(current!==today){today=current;puzzle=puzzleFor(id,today);key=`collon-daily-extra-b-v1:${today}:${id}`;state=loadState(key,id,puzzle);render()}},1000);
  element.addEventListener('click',onClick);element.addEventListener('keydown',onKey);element.addEventListener('pointerdown',onPointerDown);element.addEventListener('pointermove',onPointerMove);window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag);window.addEventListener('blur',endDrag);window.addEventListener('collon:languagechange',onLanguage);
  render();
  return()=>{disposed=true;clearInterval(timer);element.removeEventListener('click',onClick);element.removeEventListener('keydown',onKey);element.removeEventListener('pointerdown',onPointerDown);element.removeEventListener('pointermove',onPointerMove);window.removeEventListener('pointerup',endDrag);window.removeEventListener('pointercancel',endDrag);window.removeEventListener('blur',endDrag);window.removeEventListener('collon:languagechange',onLanguage)};
}
