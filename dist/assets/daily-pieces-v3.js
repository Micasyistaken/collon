// Last Piece, third edition: one army, clear pieces, and every square a piece can take is shown.
import {makeCaptures,legalCapture,captureOdds} from './daily-extra-d-engine.js';
import {mountKit,btn} from './daily-kit.js?v=20261217a';
export const makePieces3=day=>makeCaptures(day);
export const boardAfter=(p,log)=>{const board=p.board.slice();for(const [a,b] of log){board[b]=board[a];board[a]=''}return board};
export const captures=(board,from)=>board.map((_,to)=>to).filter(to=>legalCapture(board,from,to));
export const piecesInitial=()=>({version:3,status:'playing',moved:false,log:[],held:null,clean:true,tip:null});
function settle(p,s){if(boardAfter(p,s.log).filter(Boolean).length===1){s.status='won';s.held=null;s.tip=null;s.result={display:'',perfect:s.clean}}return s}
export function loadPieces(p,raw){
  const s=piecesInitial();if(raw?.version!==3||!Array.isArray(raw.log)||raw.log.length>7)return s;
  for(const m of raw.log){if(!Array.isArray(m)||m.length!==2||!m.every(n=>Number.isInteger(n)&&n>=0&&n<16)||!legalCapture(boardAfter(p,s.log),...m))return piecesInitial();s.log.push([m[0],m[1]])}
  s.clean=raw.clean===true;s.moved=raw.moved===true||s.log.length>0;return settle(p,s);
}
export function playPieces(p,s,act){
  if(s.status!=='playing')return false;s.invalid=false;const board=boardAfter(p,s.log);
  if(act==='undo'||act==='reset'){if(!s.log.length)return false;if(act==='undo')s.log.pop();else s.log=[];s.held=null;s.tip=null;s.clean=false;return true}
  if(act==='hint'){const line=captureOdds(board).line;s.clean=false;s.moved=true;s.held=null;s.tip=line?.length?line[0]:'dead';return true}
  if(act==='drop'){if(s.held===null)return false;s.held=null;return true}
  if(!/^q-(?:[0-9]|1[0-5])$/.test(act))return false;
  const i=Number(act.slice(2));
  if(s.held!==null&&legalCapture(board,s.held,i)){s.log.push([s.held,i]);s.held=null;s.tip=null;s.moved=true;settle(p,s);return true}
  if(s.held!==null&&s.held!==i&&board[i]&&captures(board,s.held).length){s.invalid=true;return true}
  const next=board[i]&&s.held!==i?i:null;if(next===s.held)return false;s.held=next;s.tip=null;return true;
}
const T={
 en:{K:'King',R:'Rook',B:'Bishop',N:'Knight',how:{K:'one square, any direction',R:'straight lines',B:'diagonal lines',N:'an L: two squares, then one'},left:n=>n===1?'1 piece left':`${n} pieces left`,empty:'empty',row:'row',col:'column',can:'can be taken',tip:'Pick any piece. It can only move by taking another one.',held:'Now take one of the ringed pieces.',none:n=>`This ${n} can’t take anything from here. Pick another piece.`,stuck:'No piece can take another. Undo a move.',dead:'This position can’t be finished. Undo a move.',hinted:(a,b)=>`Try this: the ${a} takes the ${b}.`,undo:'Undo',reset:'Start over',hint:'Hint',won:'Only the king is left',moves:'How each piece moves'},
 tr:{K:'Şah',R:'Kale',B:'Fil',N:'At',how:{K:'her yöne bir kare',R:'düz çizgide',B:'çaprazda',N:'L şeklinde: iki kare, sonra bir'},left:n=>`${n} taş kaldı`,empty:'boş',row:'satır',col:'sütun',can:'alınabilir',tip:'İstediğin taşı seç. Taşlar yalnız başka bir taşı alarak hareket eder.',held:'Şimdi halkalı taşlardan birini al.',none:n=>`Bu taş (${n}) buradan kimseyi alamıyor. Başka bir taş seç.`,stuck:'Hiçbir taş diğerini alamıyor. Bir hamle geri al.',dead:'Bu dizilişten bitirilemiyor. Bir hamle geri al.',hinted:(a,b)=>`Şunu dene: ${a}, ${b} taşını alsın.`,undo:'Geri al',reset:'Baştan başla',hint:'İpucu',won:'Yalnız şah kaldı',moves:'Taşlar nasıl gider'}
};
const FOOT='<path d="M11 42h26v-4l-3-3H14l-3 3z"/>';
const ART={
  K:FOOT+'<path d="M15 35l-4-14c5-3 9-1 13 3 4-4 8-6 13-3l-4 14z"/><path d="M24 23V6M19 11h10" class="l"/>',
  R:FOOT+'<path d="M16 35l1.500-16h13L32 35z"/><path d="M13 19V8h5v4h3.500V8h5v4H30V8h5v11z"/>',
  B:FOOT+'<path d="M17 35c0-3 1.500-5 1.500-7C13 22 17 14 24 9c7 5 11 13 5.500 19 0 2 1.500 4 1.500 7z"/><circle cx="24" cy="7" r="2.600"/><path d="M25 22l4.500-5.500" class="l"/>',
  N:FOOT+'<path d="M15 35c0-7 7-9 7-14-3 0-4 3-8 4l-4-4c2-6 5-9 8-11l1-5 4 3c8 1 12 8 12 16 0 5-2 7-2 11z"/><circle cx="20" cy="14.500" r="1.300" class="d"/>'
};
const art=k=>`<svg viewBox="0 0 48 48" class="chess3" aria-hidden="true">${ART[k]}</svg>`;
export function mountPieces3(element){
  let fresh=null,quiet=0;
  const go=(p,s,act)=>{const n=s.log.length,ok=playPieces(p,s,act);if(s.log.length>n)fresh=s.log.at(-1);return ok};
  return mountKit(element,{id:'captures',title:{en:'Last Piece',tr:'Son Taş'},
    help:{en:'Play both colours. Pick a piece, then take a marked target. Only the king must remain.',tr:'İki renk de senin. Bir taş seç, işaretli hedeflerden birini al. Sonda yalnız şah kalmalı.'},
    key:day=>`collon-daily-d-v3:${day}:shared:captures`,make:makePieces3,load:loadPieces,
    act:(p,s,act)=>performance.now()<quiet?false:go(p,s,act),
    keys:(p,s,e)=>{
      if(e.key==='Escape')return 'drop';const cell=e.target.closest?.('.last3-board [data-act]'),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key];if(!cell||!d)return null;
      const from=Number(cell.dataset.act.slice(2)),i=from+d;if(i>=0&&i<16&&!(Math.abs(d)===1&&i>>2!==from>>2)){e.preventDefault();element.querySelector(`.last3-board [data-act="q-${i}"]`)?.focus()}return null;
    },
    view:(p,s,l)=>{
      const t=T[l],board=boardAfter(p,s.log),over=s.status!=='playing',targets=s.held===null?[]:captures(board,s.held),any=board.some((v,i)=>v&&captures(board,i).length),tip=Array.isArray(s.tip)?s.tip:null;
      const square=i=>'ABCD'[i%4]+(4-(i>>2)),name=i=>t[board[i]]+' '+square(i);
      const stuck=!over&&(!any||!captureOdds(board).line);
      const note=stuck?t.dead:tip?name(tip[0])+' → '+name(tip[1]):
        s.held===null?t.tip:!targets.length?t.none(t[board[s.held]]):
        (s.invalid?(l==='tr'?'Geçersiz hedef. Seçimi kaldırmak için tekrar dokun. ':'Invalid target. Tap the selected piece to deselect. '):'')+name(s.held)+' → '+targets.map(name).join(' / ');
      const last=s.log.at(-1);
      return `<div class="last3"><div><div class="v3-line"><strong>${t.left(board.filter(Boolean).length)}</strong><span>${last?square(last[0])+' → '+square(last[1]):'4 × 4'}</span></div><div class="last3-board" role="group" aria-label="${element.dataset.level||'4 × 4'}">${board.map((v,i)=>`<button type="button" data-act="q-${i}" class="${((i>>2)+i)%2?'is-dark':''}${s.held===i?' is-held':''}${targets.includes(i)?' is-target':''}${tip?.[0]===i?' is-held is-tip':tip?.[1]===i?' is-target is-tip':''}${v==='K'?' royal':''}${v&&captures(board,i).length?' mobile-piece':''}" aria-pressed="${s.held===i}" ${over?'disabled':''} aria-label="${t.row} ${(i>>2)+1}, ${t.col} ${i%4+1}: ${v?t[v]:t.empty}${targets.includes(i)?', '+t.can:''}">${v?art(v):''}<small aria-hidden="true">${square(i)}</small></button>`).join('')}</div></div>
      <div class="last3-side">${over?`<div class="v3-result won" role="status"><strong>${t.won}</strong></div>`:`<p class="last3-note ${stuck?'is-stuck':''}" role="status">${note}</p><div class="daily-e-row">${btn('undo',t.undo,{off:!s.log.length})}${btn('hint',t.hint)}${btn('reset',t.reset,{off:!s.log.length})}</div>`}<h2>${t.moves}</h2><ul class="last3-moves">${['R','B','N','K'].map(k=>`<li class="${s.held!==null&&board[s.held]===k?'is-now':''}">${art(k)}<span><b>${t[k]}</b> ${t.how[k]}</span></li>`).join('')}</ul></div></div>`;
    },
    after:(el,p,s,api)=>{
      const root=el.querySelector('.last3-board'),cells=[...root.children],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(fresh&&!calm){const [a,b]=fresh.map(i=>cells[i].getBoundingClientRect());cells[fresh[1]].querySelector('svg')?.animate([{transform:`translate(${a.x-b.x}px,${a.y-b.y}px)`},{transform:'none'}],{duration:230,easing:'cubic-bezier(.2,.8,.3,1)'})}
      fresh=null;if(s.status!=='playing')return null;let drag=null;
      const under=e=>cells.findIndex(c=>{const r=c.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom});
      root.onpointerdown=e=>{const i=cells.indexOf(e.target.closest('button'));if(e.isPrimary===false||i<0||!cells[i].querySelector('svg')||e.button>0||drag)return;drag={i,x:e.clientX,y:e.clientY,id:e.pointerId,svg:cells[i].querySelector('svg')};try{cells[i].setPointerCapture(e.pointerId)}catch{}};
      root.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.live){if(Math.hypot(dx,dy)<7)return;drag.live=true;cells[drag.i].classList.add('is-lifted');const reach=captures(boardAfter(p,s.log),drag.i);cells.forEach((c,i)=>{c.classList.toggle('is-target',reach.includes(i));c.classList.toggle('is-held',i===drag.i)})}drag.svg.style.transform=`translate(${dx}px,${dy}px)`};
      const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.live)return;quiet=performance.now()+60;s.held=d.i;const to=e.type==='pointerup'?under(e):-1;if(to>=0&&legalCapture(boardAfter(p,s.log),d.i,to))playPieces(p,s,'q-'+to);else s.tip=null;s.invalid=false;api.commit()};
      root.onpointerup=drop;root.onpointercancel=drop;return null;
    }});
}
