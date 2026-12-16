// Daily Mines, third edition: bigger boards, right click or press-and-hold to flag, and boards that never need a guess.
import {dailySample} from './daily-core.js';
import {mountKit,btn} from './daily-kit.js?v=20261217a';

export const SIZES={easy:{w:9,h:9,mines:10},medium:{w:12,h:14,mines:26},hard:{w:14,h:18,mines:50}};
const range=n=>Array.from({length:n},(_,i)=>i);
const neighbourhood={};
export function neighbours(w,h){
  return neighbourhood[w+'x'+h]??=range(w*h).map(i=>{const r=Math.floor(i/w),c=i%w,out=[];for(let y=Math.max(0,r-1);y<=Math.min(h-1,r+1);y++)for(let x=Math.max(0,c-1);x<=Math.min(w-1,c+1);x++)if(y!==r||x!==c)out.push(y*w+x);return out});
}
/** Opens from `first` by deduction alone. Returns 0 when stuck, 1 when single clues are enough, 2 when clues must be combined. */
export function grade(field,first){
  const {w,h,counts}=field,near=neighbours(w,h),open=new Set(),mines=new Set(),total=w*h-field.mines.length;let rank=1;
  const reveal=i=>{const stack=[i];while(stack.length){const j=stack.pop();if(open.has(j))continue;open.add(j);if(!counts[j])stack.push(...near[j])}};
  reveal(first);
  for(;;){
    if(open.size===total)return rank;
    let moved=false;const clues=[];
    for(const i of [...open]){
      if(!counts[i])continue;
      const hidden=near[i].filter(j=>!open.has(j)&&!mines.has(j));if(!hidden.length)continue;
      const left=counts[i]-near[i].filter(j=>mines.has(j)).length;
      if(left===0){hidden.forEach(reveal);moved=true}else if(left===hidden.length){hidden.forEach(j=>mines.add(j));moved=true}else clues.push({hidden,left});
    }
    if(moved)continue;
    search:for(const a of clues)for(const b of clues){
      if(a.hidden.length>=b.hidden.length||!a.hidden.every(j=>b.hidden.includes(j)))continue;
      const rest=b.hidden.filter(j=>!a.hidden.includes(j)),left=b.left-a.left;
      if(left===0)rest.forEach(reveal);else if(left===rest.length)rest.forEach(j=>mines.add(j));else continue;
      moved=true;break search;
    }
    if(!moved)return 0;
    rank=2;
  }
}
const cache=new Map();
/** The mines are laid after the first reveal, so it always opens an area. Easy boards need single clues only; the others need combined ones. */
export function makeField(day,level,first){
  const key=[day,level,first].join();if(cache.has(key))return cache.get(key);
  const {w,h,mines:count}=SIZES[level],near=neighbours(w,h),cells=range(w*h).filter(i=>i!==first&&!near[first].includes(i));let best=null,bestFit=-1;
  for(let n=0;n<600;n++){
    const mines=dailySample(cells,day,`mines3-${level}-${first}-${n}`,count).sort((a,b)=>a-b),laid=new Set(mines);
    const field={w,h,mines,counts:near.map((list,i)=>laid.has(i)?-1:list.filter(j=>laid.has(j)).length)};
    const rank=grade(field,first),fit=level==='easy'?[0,2,1][rank]:rank;
    if(fit>bestFit){best=field;bestFit=fit}
    if(fit===2)break;
  }
  cache.set(key,best);return best;
}
export function openCell(field,open,flags,index){
  if(field.mines.includes(index))return {open:[...open,index],exploded:true};
  const near=neighbours(field.w,field.h),seen=new Set(open),stack=[index];
  while(stack.length){const i=stack.pop();if(seen.has(i)||flags.includes(i))continue;seen.add(i);if(!field.counts[i])stack.push(...near[i])}
  return {open:[...seen],exploded:false};
}
export const minesInitial=()=>({version:3,status:'playing',moved:false,first:null,open:[],flags:[],flagMode:false});
export function loadMines(p,raw){
  const size=p.w*p.h,list=a=>Array.isArray(a)&&a.length<=size&&new Set(a).size===a.length&&a.every(i=>Number.isInteger(i)&&i>=0&&i<size);
  if(raw?.version!==3||!list(raw.open)||!list(raw.flags)||raw.first!==null&&!raw.open.includes(raw.first)||raw.first===null&&raw.open.length)return minesInitial();
  const s={...minesInitial(),first:raw.first,open:raw.open,flags:raw.flags.filter(i=>!raw.open.includes(i)),flagMode:raw.flagMode===true};
  return s.first===null?{...s,moved:s.flags.length>0}:settle(p,s);
}
const fieldOf=(p,s)=>s.first===null?null:makeField(p.day,p.level,s.first);
function settle(p,s){
  const field=fieldOf(p,s),hit=s.open.some(i=>field.mines.includes(i)),safe=p.w*p.h-field.mines.length,open=s.open.filter(i=>!field.mines.includes(i)).length;
  s.moved=true;s.status=hit?'lost':open===safe?'won':'playing';
  if(s.status==='playing')delete s.result;else s.result={display:open+'/'+safe,perfect:false};
  return s;
}
export function playMines(p,s,act){
  if(act==='reset'){const keep=s.flagMode;delete s.result;Object.assign(s,minesInitial(),{flagMode:keep});return true}
  if(s.status!=='playing')return false;
  if(act==='mode'){s.flagMode=!s.flagMode;return true}
  const [kind,raw]=act.split('-'),i=Number(raw);
  if(!['c','f'].includes(kind)||!(i>=0&&i<p.w*p.h))return false;
  if(s.open.includes(i)){
    // A satisfied number opens the rest of its neighbours.
    const field=fieldOf(p,s),near=neighbours(p.w,p.h)[i];
    if(kind==='f'||!field.counts[i]||near.filter(j=>s.flags.includes(j)).length!==field.counts[i])return false;
    const rest=near.filter(j=>!s.open.includes(j)&&!s.flags.includes(j));if(!rest.length)return false;
    for(const j of rest)if(!s.open.includes(j))s.open=openCell(field,s.open,s.flags,j).open;
    settle(p,s);return true;
  }
  if(kind==='f'||s.flagMode){s.flags=s.flags.includes(i)?s.flags.filter(j=>j!==i):[...s.flags,i];s.moved=true;return true}
  if(s.flags.includes(i))return false;
  if(s.first===null)s.first=i;
  s.open=openCell(fieldOf(p,s),s.open,s.flags,i).open;
  settle(p,s);return true;
}
const FLAG='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="pole" d="M7 3v18M4 21h7"/><path class="cloth" d="M8 4l11 4.5L8 13z"/></svg>';
const BOMB='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="pole" d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/><circle cx="12" cy="12" r="6.2"/></svg>';
const T={
 en:{flag:'Flag mode',on:'On',off:'Off',left:'Mines left',open:'Opened',reset:'Start over',mine:'mine',flagged:'flagged',hidden:'hidden',empty:'empty',row:'Row',col:'column',won:'Field cleared',lost:'You hit a mine',again:'“Start over” gives you this board again. A new one arrives at 00:00 UTC.',tip:'Right click to flag. Click a number to open around it once its flags are set. Keyboard: arrows, Enter, F.',tipTouch:'Tap to open, press and hold to flag. Tap a number to open around it once its flags are set.',board:'Minefield'},
 tr:{flag:'Bayrak modu',on:'Açık',off:'Kapalı',left:'Kalan mayın',open:'Açılan',reset:'Baştan başla',mine:'mayın',flagged:'bayraklı',hidden:'kapalı',empty:'boş',row:'Satır',col:'sütun',won:'Tarla temizlendi',lost:'Mayına bastın',again:'“Baştan başla” ile bu tahtayı yeniden deneyebilirsin. Yenisi 00.00 UTC’de gelir.',tip:'Sağ tık bayrak koyar. Bayrakları tamam olan sayıya tıklayınca çevresi açılır. Klavye: oklar, Enter, F.',tipTouch:'Dokununca açılır, basılı tutunca bayrak konur. Bayrakları tamam olan sayıya dokununca çevresi açılır.',board:'Mayın tarlası'}
};
function view(p,s,l){
  const t=T[l],field=fieldOf(p,s),open=new Set(s.open),flags=new Set(s.flags),over=s.status!=='playing',mines=new Set(over?field.mines:[]),count=SIZES[p.level].mines;
  const cells=range(p.w*p.h).map(i=>{
    const at=`${t.row} ${Math.floor(i/p.w)+1}, ${t.col} ${i%p.w+1}: `,n=field?.counts[i];
    if(open.has(i)&&n<0)return `<button type="button" data-act="c-${i}" class="is-hit" aria-label="${at+t.mine}">${BOMB}</button>`;
    if(open.has(i))return `<button type="button" data-act="c-${i}" class="is-open n${n}" aria-label="${at+(n||t.empty)}">${n||''}</button>`;
    if(s.status==='lost'&&mines.has(i)&&!flags.has(i))return `<button type="button" data-act="c-${i}" class="is-mine" aria-label="${at+t.mine}">${BOMB}</button>`;
    const flag=flags.has(i)||s.status==='won';
    return `<button type="button" data-act="c-${i}" class="${flag?'is-flag':''}${over&&flags.has(i)&&!mines.has(i)?' is-wrong':''}" aria-label="${at+(flag?t.flagged:t.hidden)}">${flag?FLAG:''}</button>`;
  }).join('');
  const safe=p.w*p.h-count,done=s.open.filter(i=>field.counts[i]>=0).length;
  return `<div class="mines3-bar"><p><small>${t.left}</small><b>${s.status==='won'?0:count-s.flags.length}</b></p><p><small>${t.open}</small><b>${done}/${safe}</b></p><button type="button" class="mines3-flag" data-act="mode" aria-pressed="${s.flagMode}" ${over?'disabled':''}>${FLAG}<span>${t.flag}</span><em>${s.flagMode?t.on:t.off}</em></button></div>
  <div class="mines3-scroll"><div class="mines3-board ${p.level}${over?' is-over':''}" data-dense role="group" aria-label="${t.board} ${p.w} × ${p.h}" style="--w:${p.w}">${cells}</div></div>
  ${over?`<div class="v3-result ${s.status}" role="status"><strong>${s.status==='won'?t.won:t.lost}</strong><p>${t.again}</p></div>`:`<p class="v3-tip"><span class="for-mouse">${t.tip}</span><span class="for-touch">${t.tipTouch}</span></p>`}
  <div class="daily-e-row v3-center">${btn('reset',t.reset)}</div>`;
}
export function mountMines3(element){
  let quiet=0,scroll=0,shown='';
  return mountKit(element,{id:'mines',levels:['easy','medium','hard'],title:{en:'Daily Mines',tr:'Mayın Tarlası'},
    help:{en:'Open every safe square. Numbers show how many mines touch a square. Your first square is always safe, and you never have to guess.',tr:'Bütün güvenli kareleri aç. Sayılar, o kareye değen mayınları gösterir. İlk kare her zaman güvenlidir, hiçbir tahtada şansa kalmazsın.'},
    key:(day,_,level)=>`collon-daily-d-v3:${day}:${level}:mines`,make:(day,_,level)=>({...SIZES[level],day,level}),load:loadMines,view,
    act:(p,s,act)=>{if(act.startsWith('c-')&&performance.now()<quiet)return false;if(act==='reset')scroll=0;return playMines(p,s,act)},
    keys:(p,s,e)=>{
      const cell=e.target.closest?.('.mines3-board [data-act]');if(!cell)return null;
      const i=Number(cell.dataset.act.slice(2));
      if(/^f$/i.test(e.key))return 'f-'+i;
      const d={ArrowLeft:i%p.w?-1:0,ArrowRight:(i+1)%p.w?1:0,ArrowUp:-p.w,ArrowDown:p.w}[e.key];
      if(d){const next=element.querySelector(`[data-act="c-${i+d}"]`);if(next){e.preventDefault();next.focus()}}
      return null;
    },
    after:(el,p,s,api)=>{
      const board=el.querySelector('.mines3-board'),frame=el.querySelector('.mines3-scroll'),id=p.day+p.level;
      if(shown!==id){shown=id;scroll=0}
      frame.scrollLeft=scroll;frame.onscroll=()=>{scroll=frame.scrollLeft};
      let hold=0,type='',from=null;
      const stop=()=>{clearTimeout(hold);hold=0};
      const flag=button=>{if(button&&playMines(p,s,'f-'+button.dataset.act.slice(2))){button.focus({preventScroll:true});api.commit();return true}};
      board.onpointerdown=e=>{
        type=e.pointerType;if(type==='mouse')return;
        const button=e.target.closest('[data-act]');from=[e.clientX,e.clientY];stop();
        hold=setTimeout(()=>{quiet=performance.now()+700;if(flag(button))navigator.vibrate?.(25)},380);
      };
      board.onpointermove=e=>{if(hold&&Math.hypot(e.clientX-from[0],e.clientY-from[1])>9)stop()};
      board.onpointerup=board.onpointercancel=board.onpointerleave=stop;
      board.oncontextmenu=e=>{e.preventDefault();if(type==='mouse'||!type)flag(e.target.closest('[data-act]'))};
      return stop;
    }});
}
