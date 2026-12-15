// Patchwork v2: cover a 6x6 board with the day's tetromino inventory.
import {dailySample} from './daily-core.js';
import {seedDay} from './daily-deck.js?v=20261216';
export const PATCH2_START='2026-12-16';
export const SIZE=6;
const SHAPES={I:[[0,0],[0,1],[0,2],[0,3]],O:[[0,0],[0,1],[1,0],[1,1]],T:[[0,0],[0,1],[0,2],[1,1]],S:[[0,1],[0,2],[1,0],[1,1]],L:[[0,0],[1,0],[2,0],[2,1]]};
export const KINDS=Object.keys(SHAPES);
const normal=cells=>{
  const r=Math.min(...cells.map(c=>c[0])),c=Math.min(...cells.map(x=>x[1]));
  return cells.map(([y,x])=>[y-r,x-c]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
};
const keyOf=cells=>normal(cells).join('|');
export function orient(kind,turns=0,flip=false){
  let cells=SHAPES[kind];
  if(flip)cells=cells.map(([r,c])=>[r,-c]);
  for(let i=0;i<(turns%4+4)%4;i++)cells=cells.map(([r,c])=>[c,-r]);
  return normal(cells);
}
const ORIENTATIONS=KINDS.flatMap(kind=>{
  const seen=new Map();
  for(const flip of [false,true])for(let t=0;t<4;t++){const cells=orient(kind,t,flip);if(!seen.has(keyOf(cells)))seen.set(keyOf(cells),{kind,cells})}
  return [...seen.values()];
});
export function kindOf(cells){
  if(!Array.isArray(cells)||cells.length!==4||new Set(cells).size!==4||cells.some(i=>!Number.isInteger(i)||i<0||i>=SIZE*SIZE))return null;
  const key=keyOf(cells.map(i=>[Math.floor(i/SIZE),i%SIZE]));
  return ORIENTATIONS.find(o=>keyOf(o.cells)===key)?.kind||null;
}
// The tapped square holds the piece's most central cell; edges push it inside.
export function footprint(kind,turns,flip,at){
  const cells=orient(kind,turns,flip),h=Math.max(...cells.map(c=>c[0]))+1,w=Math.max(...cells.map(c=>c[1]))+1;
  const far=([r,c])=>Math.abs(r-(h-1)/2)+Math.abs(c-(w-1)/2),hold=cells.reduce((a,b)=>far(b)<far(a)?b:a);
  const r=Math.max(0,Math.min(SIZE-h,Math.floor(at/SIZE)-hold[0])),c=Math.max(0,Math.min(SIZE-w,at%SIZE-hold[1]));
  return cells.map(([y,x])=>(r+y)*SIZE+c+x);
}
function tile(day,attempt){
  const board=Array(SIZE*SIZE).fill(false),pieces=[];let step=0;
  const fill=()=>{
    const first=board.indexOf(false);
    if(first<0)return true;
    if(++step>4000)return false;
    for(const {kind,cells} of dailySample(ORIENTATIONS,day,`patch2-${attempt}-${step}`,ORIENTATIONS.length)){
      const r0=Math.floor(first/SIZE),c0=first%SIZE-cells[0][1];
      const spots=cells.map(([r,c])=>[r0+r,c0+c]);
      if(spots.some(([r,c])=>r>=SIZE||c<0||c>=SIZE||board[r*SIZE+c]))continue;
      const at=spots.map(([r,c])=>r*SIZE+c);
      at.forEach(i=>{board[i]=true});pieces.push({kind,cells:at});
      if(fill())return true;
      pieces.pop();at.forEach(i=>{board[i]=false});
    }
    return false;
  };
  return fill()?pieces:null;
}
const count=pieces=>Object.fromEntries(KINDS.map(k=>[k,pieces.filter(p=>p.kind===k).length]));
function candidate(day){
  for(let attempt=0;;attempt++){
    const pieces=tile(day,attempt);
    if(!pieces)continue;
    const all=count(pieces);
    if(KINDS.filter(k=>all[k]).length<4||Math.max(...Object.values(all))>4)continue;
    // One fixed piece gives the player a place to start.
    const fixed=dailySample(pieces,day,'patch2-fixed',1)[0],solution=pieces.filter(p=>p!==fixed);
    return {version:2,fixed,solution,stock:count(solution)};
  }
}
export const makePatchwork=day=>candidate(seedDay('patches',day));
export const remaining=(p,placed)=>Object.fromEntries(KINDS.map(k=>[k,p.stock[k]-placed.filter(x=>x.kind===k).length]));
export function canPlace(p,placed,kind,cells){
  if(kindOf(cells)!==kind||!(remaining(p,placed)[kind]>0))return false;
  const taken=new Set([...p.fixed.cells,...placed.flatMap(x=>x.cells)]);
  return cells.every(i=>!taken.has(i));
}
export function validPlaced(p,placed){
  return Array.isArray(placed)&&placed.every((x,i)=>x&&canPlace(p,placed.slice(0,i),x.kind,x.cells));
}
export const solved=(p,placed)=>validPlaced(p,placed)&&placed.length===p.solution.length;

const COPY={
 en:{help:'Cover the whole board with the pieces in the tray. Choose a piece, turn it if needed, tap a square to preview, then place it. Tap a placed piece to pick it up again.',left:'Left to place',tray:'Pieces',turn:'Rotate',flip:'Mirror',place:'Place piece',pick:'Choose a piece from the tray.',tap:'Tap a square to preview the piece.',ready:'It fits. Place it, or tap the preview again.',clash:'It does not fit here. Turn it or try another square.',fixed:'fixed piece',empty:'empty',preview:'preview',remain:'left',undo:'Undo',reset:'Start over',names:{I:'Long bar',O:'Square',T:'T shape',S:'Step',L:'L shape'},at:(r,c)=>`Row ${r}, column ${c}`},
 tr:{help:'Tahtanın tamamını tepsideki parçalarla kapla. Parça seç, gerekirse döndür, önizlemek için bir kareye dokun, sonra yerleştir. Yerleşen parçaya dokunarak onu geri alabilirsin.',left:'Kalan parça',tray:'Parçalar',turn:'Döndür',flip:'Aynala',place:'Parçayı yerleştir',pick:'Tepsiden bir parça seç.',tap:'Önizlemek için bir kareye dokun.',ready:'Sığıyor. Yerleştir veya önizlemeye tekrar dokun.',clash:'Buraya sığmıyor. Döndür veya başka kare dene.',fixed:'sabit parça',empty:'boş',preview:'önizleme',remain:'kaldı',undo:'Geri al',reset:'Baştan başla',names:{I:'Uzun çubuk',O:'Kare',T:'T şekli',S:'Basamak',L:'L şekli'},at:(r,c)=>`Satır ${r}, sütun ${c}`}
};
export const patchworkHelp=lang=>COPY[lang].help;
export const patchworkInitial=()=>({version:2,status:'playing',notice:'',patches:[],kind:null,turns:0,flip:false,at:null});
export function patchworkState(p,raw){
  const fresh=patchworkInitial();
  if(raw?.version!==2||!validPlaced(p,raw.patches))return fresh;
  const won=solved(p,raw.patches),kind=KINDS.includes(raw.kind)&&remaining(p,raw.patches)[raw.kind]>0?raw.kind:null;
  return {...fresh,patches:raw.patches.map(({kind,cells})=>({kind,cells})),kind,
    turns:Number.isInteger(raw.turns)?(raw.turns%4+4)%4:0,flip:raw.flip===true,
    at:kind&&Number.isInteger(raw.at)&&raw.at>=0&&raw.at<36?raw.at:null,status:won?'won':'playing'};
}
const icon=cells=>{
  const h=Math.max(...cells.map(c=>c[0]))+1,w=Math.max(...cells.map(c=>c[1]))+1;
  return `<svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">${cells.map(([r,c])=>`<rect x="${22-w*5+c*10+.5}" y="${22-h*5+r*10+.5}" width="9" height="9" rx="1.5"/>`).join('')}</svg>`;
};
export function renderPatchwork(p,s,lang){
  const t=COPY[lang],left=remaining(p,s.patches),playing=s.status==='playing',owner=Array(36).fill(null);
  p.fixed.cells.forEach(i=>{owner[i]={kind:p.fixed.kind,id:'f'}});
  s.patches.forEach((x,n)=>x.cells.forEach(i=>{owner[i]={kind:x.kind,id:n}}));
  const ghost=playing&&s.kind&&s.at!==null?footprint(s.kind,s.turns,s.flip,s.at):[],fits=ghost.length>0&&canPlace(p,s.patches,s.kind,ghost);
  const edge=i=>[[i-6,i>=6,'t'],[i+6,i<30,'b'],[i-1,i%6>0,'l'],[i+1,i%6<5,'r']].filter(([j,inside])=>!inside||owner[j]?.id!==owner[i].id).map(x=>'e'+x[2]).join(' ');
  const cells=owner.map((o,i)=>{
    const g=ghost.includes(i),label=`${t.at(Math.floor(i/6)+1,i%6+1)}: ${o?t.names[o.kind]+(o.id==='f'?', '+t.fixed:''):t.empty}${g?', '+t.preview:''}`;
    return `<button type="button" class="daily-d-cell ${o?`tetro-${o.kind} ${edge(i)} ${o.id==='f'?'is-fixed':'is-filled'}`:''} ${g?fits?'is-ghost tetro-'+s.kind:'is-clash':''}" data-cell="${i}" aria-label="${label}"></button>`;
  }).join('');
  const total=Object.values(left).reduce((a,b)=>a+b,0);
  const act=(name,label,extra='',off=false)=>`<button type="button" class="daily-d-action ${extra}" data-act="${name}" ${off?'disabled':''}>${label}</button>`;
  return `<div class="daily-d-stats"><span class="daily-d-stat"><small>${t.left}</small><strong>${total}/${p.solution.length}</strong></span></div>
  <div class="tetro-tray" role="group" aria-label="${t.tray}">${KINDS.filter(k=>p.stock[k]).map(k=>`<button type="button" data-piece="${k}" class="tetro-${k}" aria-pressed="${s.kind===k}" aria-label="${t.names[k]}: ${left[k]} ${t.remain}" ${left[k]&&playing?'':'disabled'}>${icon(orient(k,s.kind===k?s.turns:0,s.kind===k&&s.flip))}<b>×${left[k]}</b></button>`).join('')}</div>
  <div class="daily-d-grid cols-6 patches tetro" role="group">${cells}</div>
  ${playing?`<p class="tetro-hint" role="status">${!s.kind?t.pick:!ghost.length?t.tap:fits?t.ready:t.clash}</p><div class="daily-d-actions">${act('turn',t.turn,'',!s.kind)}${act('mirror',t.flip,'',!s.kind)}${act('place',t.place,'tetro-place',!fits)}</div><div class="daily-d-actions">${act('undo',t.undo,'',!s.patches.length)}${act('reset',t.reset)}</div>`:''}`;
}
// Returns true when the action changed the state.
export function playPatchwork(p,s,{act,piece,cell}){
  if(s.status!=='playing')return false;
  const left=remaining(p,s.patches);
  const commit=()=>{
    const cells=footprint(s.kind,s.turns,s.flip,s.at);
    if(!canPlace(p,s.patches,s.kind,cells))return false;
    s.patches.push({kind:s.kind,cells});s.at=null;
    if(!(remaining(p,s.patches)[s.kind]>0))s.kind=null;
    if(solved(p,s.patches))s.status='won';
    return true;
  };
  if(piece){if(!(left[piece]>0))return false;if(s.kind!==piece){s.kind=piece;s.turns=0;s.flip=false}return true}
  if(act==='undo'){if(!s.patches.length)return false;s.patches.pop();s.at=null;return true}
  if(act==='turn'&&s.kind){s.turns=(s.turns+1)%4;return true}
  if(act==='mirror'&&s.kind){s.flip=!s.flip;return true}
  if(act==='place'&&s.kind&&s.at!==null)return commit();
  if(cell===undefined||p.fixed.cells.includes(cell))return false;
  if(s.kind&&s.at!==null&&footprint(s.kind,s.turns,s.flip,s.at).includes(cell)&&commit())return true;
  const placed=s.patches.findIndex(x=>x.cells.includes(cell));
  if(placed>=0){
    const [x]=s.patches.splice(placed,1),want=keyOf(x.cells.map(i=>[Math.floor(i/6),i%6]));
    s.kind=x.kind;s.at=null;
    for(const flip of [false,true])for(let turns=0;turns<4;turns++)if(keyOf(orient(x.kind,turns,flip))===want){s.turns=turns;s.flip=flip;return true}
    return true;
  }
  if(!s.kind)return false;
  s.at=cell;return true;
}
