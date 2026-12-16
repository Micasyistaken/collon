// Patchwork, third edition: pieces keep the direction they are dealt in. Drag them from the tray to the board and back.
import {dailySample} from './daily-core.js';
import {mountKit,btn} from './daily-kit.js?v=20261217a';
import {makePatchwork,SIZE} from './daily-patchwork-v2.js?v=20261216';

/** The v2 tiling proves the board can be filled; its pieces are dealt out as they lie there. */
export function makePatchwork3(day){
  const base=makePatchwork(day),shape=cells=>{const r=Math.min(...cells.map(i=>Math.floor(i/SIZE))),c=Math.min(...cells.map(i=>i%SIZE));return cells.map(i=>[Math.floor(i/SIZE)-r,i%SIZE-c]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])};
  const corner=cells=>Math.min(...cells.map(i=>Math.floor(i/SIZE)))*SIZE+Math.min(...cells.map(i=>i%SIZE));
  return {day,fixed:{...base.fixed,shape:shape(base.fixed.cells),at:corner(base.fixed.cells)},pieces:dailySample(base.solution,day,'patch3-tray',base.solution.length).map(x=>({kind:x.kind,shape:shape(x.cells),answer:corner(x.cells)}))};
}
export const extent=shape=>[Math.max(...shape.map(c=>c[0]))+1,Math.max(...shape.map(c=>c[1]))+1];
/** Board squares of a piece whose top left corner is at `at`, or null when it would hang over the edge. */
export function squares(shape,at){
  const r=Math.floor(at/SIZE),c=at%SIZE,[h,w]=extent(shape);
  return at<0||r+h>SIZE||c+w>SIZE?null:shape.map(([y,x])=>(r+y)*SIZE+c+x);
}
export function fits(p,at,id,spot){
  const cells=squares(p.pieces[id].shape,spot);if(!cells)return false;
  const taken=new Set(p.fixed.cells);at.forEach((v,i)=>{if(i!==id&&v!==null)squares(p.pieces[i].shape,v).forEach(x=>taken.add(x))});
  return cells.every(i=>!taken.has(i));
}
export const patchInitial=p=>({version:3,status:'playing',moved:false,at:Array(p.pieces.length).fill(null),picked:null,note:''});
export function loadPatch(p,raw){
  const s=patchInitial(p);if(raw?.version!==3||!Array.isArray(raw.at)||raw.at.length!==p.pieces.length)return s;
  for(const [i,v] of raw.at.entries()){if(v===null)continue;if(!Number.isInteger(v)||v<0||v>=SIZE*SIZE||!fits(p,s.at,i,v))return patchInitial(p);s.at[i]=v}
  s.moved=raw.moved===true;return settle(s);
}
function settle(s){if(s.at.every(v=>v!==null)){s.status='won';s.picked=null;s.result={display:s.at.length+'/'+s.at.length,perfect:true}}return s}
export function putPiece(p,s,id,spot){
  if(s.status!=='playing')return false;
  if(spot===null){if(s.at[id]===null)return false;s.at[id]=null}else{if(!fits(p,s.at,id,spot))return false;s.at[id]=spot}
  s.moved=true;s.picked=null;s.note='';settle(s);return true;
}
/** Tapping a square puts the piece down so that it covers that square, trying its middle first. */
export function spotFor(p,s,id,cell){
  const shape=p.pieces[id].shape,[h,w]=extent(shape),far=([r,c])=>Math.abs(r-(h-1)/2)+Math.abs(c-(w-1)/2);
  for(const [r,c] of shape.slice().sort((a,b)=>far(a)-far(b))){if(Math.floor(cell/SIZE)-r<0||cell%SIZE-c<0)continue;const at=cell-r*SIZE-c;if(fits(p,s.at,id,at))return at}
  return null;
}
export function playPatch(p,s,act){
  if(s.status!=='playing')return false;
  if(act==='reset'){Object.assign(s,patchInitial(p));return true}
  if(act==='home')return s.picked!==null&&putPiece(p,s,s.picked,null);
  const i=Number(act.slice(2));
  if(act.startsWith('p-')){if(!(i>=0&&i<p.pieces.length))return false;s.picked=s.picked===i?null:i;s.note='';return true}
  if(act.startsWith('c-')&&s.picked!==null){const at=spotFor(p,s,s.picked,i);if(at===null){s.note='clash';return true}return putPiece(p,s,s.picked,at)}
  return false;
}
const T={
 en:{tray:'Pieces',board:'Board',fixed:'fixed',names:{I:'Long bar',O:'Square',T:'T shape',S:'Step',L:'L shape'},inTray:'in the tray',placed:'on the board',row:'row',col:'column',full:'covered',empty:'empty',home:'Back to the tray',reset:'Start over',won:'Every square covered',hint:'Drag a piece onto the board. Drag it back to the tray to take it off.',picked:'Now tap the square where it should go.',clash:'It does not fit there.',done:'The tray is empty'},
 tr:{tray:'Parçalar',board:'Tahta',fixed:'sabit',names:{I:'Uzun çubuk',O:'Kare',T:'T şekli',S:'Basamak',L:'L şekli'},inTray:'tepside',placed:'tahtada',row:'satır',col:'sütun',full:'dolu',empty:'boş',home:'Tepsiye geri koy',reset:'Baştan başla',won:'Tahtanın tamamı doldu',hint:'Parçayı tahtaya sürükle. Çıkarmak için tepsiye geri sürükle.',picked:'Şimdi gideceği kareye dokun.',clash:'Oraya sığmıyor.',done:'Tepsi boş'}
};
function art(shape){
  const has=new Set(shape.map(String)),[h,w]=extent(shape);let edge='';
  for(const [r,c] of shape)for(const [y,x,d] of [[r-1,c,`M${c} ${r}h1`],[r+1,c,`M${c} ${r+1}h1`],[r,c-1,`M${c} ${r}v1`],[r,c+1,`M${c+1} ${r}v1`]])if(!has.has([y,x].join()))edge+=d;
  return `<svg viewBox="-.05 -.05 ${w+.1} ${h+.1}" aria-hidden="true">${shape.map(([r,c])=>`<rect x="${c-.01}" y="${r-.01}" width="1.02" height="1.02" class="f"/><rect x="${c+.13}" y="${r+.11}" width=".74" height=".2" rx=".1" class="s"/>`).join('')}<path d="${edge}" class="e"/></svg>`;
}
export function mountPatchwork3(element){
  let fresh=null,quiet=0;
  return mountKit(element,{id:'patches',title:{en:'Patchwork',tr:'Alan Parçaları'},
    help:{en:'Cover the whole board. Every piece stays in the direction you see, and they all fit.',tr:'Tahtanın tamamını kapla. Parçalar gördüğün yönde kalır ve hepsi tahtaya sığar.'},
    key:day=>`collon-daily-d-v3:${day}:shared:patches`,make:makePatchwork3,load:loadPatch,
    act:(p,s,act)=>{if(performance.now()<quiet)return false;const was=s.at.slice(),ok=playPatch(p,s,act);const moved=s.at.findIndex((v,i)=>v!==was[i]&&v!==null);if(moved>=0)fresh=moved;return ok},
    keys:(p,s,e)=>{
      if(e.key==='Escape'&&s.picked!==null)return 'p-'+s.picked;
      if((e.key==='Delete'||e.key==='Backspace')&&s.picked!==null)return 'home';
      const cell=e.target.closest?.('.patch3-grid [data-act]'),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-SIZE,ArrowDown:SIZE}[e.key];if(!cell||!d)return null;
      const i=Number(cell.dataset.act.slice(2))+d;if(i>=0&&i<36&&!(Math.abs(d)===1&&Math.floor(i/SIZE)!==Math.floor((i-d)/SIZE))){e.preventDefault();element.querySelector(`.patch3-grid [data-act="c-${i}"]`)?.focus()}return null;
    },
    view:(p,s,l)=>{
      const t=T[l],over=s.status!=='playing',covered=new Set(p.fixed.cells);s.at.forEach((v,i)=>{if(v!==null)squares(p.pieces[i].shape,v).forEach(x=>covered.add(x))});
      const piece=(x,i)=>{const [h,w]=extent(x.shape),at=s.at[i],on=at!==null&&at!==undefined;
        return `<button type="button" class="patch3-piece k-${x.kind}${s.picked===i?' is-picked':''}${fresh===i?' is-new':''}" data-act="p-${i}" data-piece-id="${i}" aria-pressed="${s.picked===i}" aria-label="${t.names[x.kind]}, ${on?t.placed:t.inTray}" ${over?'disabled':''} style="--h:${h};--w:${w};${on?`--r:${Math.floor(at/SIZE)};--c:${at%SIZE}`:''};--n:${i}">${art(x.shape)}</button>`};
      const [fh,fw]=extent(p.fixed.shape),tray=p.pieces.map((x,i)=>s.at[i]===null?piece(x,i):'').join('');
      return `<div class="patch3${over?' is-over':''}"><div class="patch3-tray" role="group" aria-label="${t.tray}">${tray||`<p>${t.done}</p>`}</div>
      <div class="patch3-board" aria-label="${t.board}" role="group"><div class="patch3-grid">${Array.from({length:36},(_,i)=>`<button type="button" data-act="c-${i}" tabindex="${i?-1:0}" ${over?'disabled':''} aria-label="${t.row} ${Math.floor(i/6)+1}, ${t.col} ${i%6+1}, ${covered.has(i)?t.full:t.empty}"></button>`).join('')}</div><span class="patch3-piece is-fixed k-${p.fixed.kind}" style="--h:${fh};--w:${fw};--r:${Math.floor(p.fixed.at/SIZE)};--c:${p.fixed.at%SIZE};--n:8" role="img" aria-label="${t.names[p.fixed.kind]}, ${t.fixed}">${art(p.fixed.shape)}</span>${p.pieces.map((x,i)=>s.at[i]!==null?piece(x,i):'').join('')}<div class="patch3-ghost" hidden></div></div>
      ${over?`<div class="v3-result won" role="status"><strong>${t.won}</strong></div>`:`<p class="v3-tip" role="status">${s.note?t[s.note]:s.picked!==null?t.picked:t.hint}</p><div class="daily-e-row v3-center">${s.picked!==null&&s.at[s.picked]!==null?btn('home',t.home):''}${btn('reset',t.reset)}</div>`}</div>`;
    },
    after:(el,p,s,api)=>{
      fresh=null;const root=el.querySelector('.patch3'),board=el.querySelector('.patch3-board'),ghost=el.querySelector('.patch3-ghost'),tray=el.querySelector('.patch3-tray');if(s.status!=='playing')return null;
      let drag=null;
      const unit=()=>board.querySelector('.patch3-grid').getBoundingClientRect();
      const spot=()=>{const g=unit(),size=g.width/SIZE,c=Math.round((drag.x-drag.dx-g.left)/size),r=Math.round((drag.y-drag.dy-g.top)/size),[h,w]=extent(p.pieces[drag.id].shape);
        if(drag.x-drag.dx<g.left-size*.7||drag.y-drag.dy<g.top-size*.7||r>SIZE-h+.6||c>SIZE-w+.6)return null;const at=Math.max(0,Math.min(SIZE-h,r))*SIZE+Math.max(0,Math.min(SIZE-w,c));return {at,ok:fits(p,s.at,drag.id,at)}};
      const move=e=>{
        if(!drag||e.pointerId!==drag.pointer)return;drag.x=e.clientX;drag.y=e.clientY;
        if(!drag.live){
          if(Math.hypot(drag.x-drag.sx,drag.y-drag.sy)<6)return;drag.live=true;
          const size=unit().width/SIZE,[h,w]=extent(p.pieces[drag.id].shape),r=drag.source.getBoundingClientRect();
          drag.dx=(drag.sx-r.left)/r.width*w*size;drag.dy=(drag.sy-r.top)/r.height*h*size;if(e.pointerType==='touch')drag.dy+=size*.9;
          drag.float=document.createElement('div');drag.float.className='patch3-float '+[...drag.source.classList].find(c=>c.startsWith('k-'));drag.float.style.cssText=`width:${w*size}px;height:${h*size}px`;drag.float.innerHTML=art(p.pieces[drag.id].shape);document.body.append(drag.float);
          drag.source.classList.add('is-lifted');root.classList.add('is-dragging');
        }
        drag.float.style.transform=`translate(${drag.x-drag.dx}px,${drag.y-drag.dy}px)`;
        const to=spot();drag.to=to;ghost.toggleAttribute('hidden',!to);tray.classList.toggle('is-target',!to&&s.at[drag.id]!==null);
        if(to){const [h,w]=extent(p.pieces[drag.id].shape);ghost.className='patch3-ghost patch3-piece '+(to.ok?'is-ok':'is-no');ghost.style.cssText=`--h:${h};--w:${w};--r:${Math.floor(to.at/SIZE)};--c:${to.at%SIZE}`;ghost.innerHTML=art(p.pieces[drag.id].shape)}
      };
      const drop=e=>{
        if(!drag||e.pointerId!==drag.pointer)return;const d=drag;drag=null;if(!d.live)return;
        quiet=performance.now()+60;d.float.remove();d.source.classList.remove('is-lifted');root.classList.remove('is-dragging');tray.classList.remove('is-target');ghost.hidden=true;
        if(e.type==='pointercancel')return;
        const landed=d.to?d.to.ok&&putPiece(p,s,d.id,d.to.at):putPiece(p,s,d.id,null);
        if(landed){fresh=d.id;api.commit()}
        else if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const r=d.source.getBoundingClientRect();d.source.animate([{transform:`translate(${d.x-d.dx-r.left}px,${d.y-d.dy-r.top}px)`},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.3,1)'})}
      };
      root.onpointerdown=e=>{const source=e.target.closest('button.patch3-piece');if(!source||e.button>0||drag)return;drag={id:Number(source.dataset.pieceId),source,pointer:e.pointerId,sx:e.clientX,sy:e.clientY};try{source.setPointerCapture(e.pointerId)}catch{}};
      root.onpointermove=move;root.onpointerup=drop;root.onpointercancel=drop;
      return ()=>{drag?.float?.remove();drag=null};
    }});
}
