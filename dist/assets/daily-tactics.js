import {Chess} from './chess-1.4.0.js';
import bank from './daily-tactics-bank.js';
import {dailyIndex} from './daily-core.js';
import {mountKit,btn} from './daily-kit.js?v=20261217a';

export function puzzle(day){
 const [id,fen,line]=bank[dailyIndex(day,'collon-tactics-1',bank.length)];
 return {id,fen,line,side:fen.split(' ')[1]};
}
export function position(p,s){
 const g=new Chess(p.fen);
 for(const m of s.moves)g.move(m);
 return g;
}
export function restore(p,raw){
 const s={version:3,id:p.id,moves:[],status:'playing',moved:false,errors:0,hints:0,hint:0};
 if(raw?.id!==p.id||!Array.isArray(raw.moves)||raw.moves.length>p.line.length)return s;
 const saved=raw.moves;
 if(saved.some((m,i)=>typeof m!=='string'||(m!==p.line[i]&&i!==p.line.length-1)))return s;
 if(saved.length===p.line.length){
  const g=new Chess(p.fen);
  try{for(const m of saved)g.move(m)}catch{return s}
  if(!g.isCheckmate())return s;
 }
 s.moves=saved.slice();
 for(const k of ['hints','errors','hint'])if(Number.isSafeInteger(raw[k])&&raw[k]>0)s[k]=raw[k];
 s.moved=!!(s.moves.length||s.errors||s.hints);
 finish(p,s);return s;
}
function finish(p,s){
 if(s.moves.length!==p.line.length)return;
 s.status='won';s.hint=0;
 s.result={display:'',perfect:!s.hints&&!s.errors};
}
export function action(p,s,act){
 if(s.status!=='playing')return false;
 const i=s.moves.length,move=p.line[i];
 if(i%2){
  if(act!=='reply')return false;
  s.moves.push(move);s.message='reply';return true;
 }
 if(act==='hint'){
  if(s.hint>=2)return false;
  s.hint++;s.hints++;s.moved=true;s.from=move.slice(0,2);s.message='hint';return true;
 }
 if(act==='clear'){s.from=null;s.message='';return true}
 if(!/^sq-[a-h][1-8]$/.test(act))return false;
 const to=act.slice(3),g=position(p,s);
 if(g.get(to)?.color===p.side){s.from=s.from===to?null:to;s.message='';return true}
 if(!s.from)return false;
 const legal=g.moves({square:s.from,verbose:true}).find(m=>m.to===to&&(!m.promotion||m.promotion==='q'));
 if(!legal){s.message='illegal';return true}
 const uci=legal.lan;
 g.move(uci);s.moved=true;s.from=null;
 if(uci!==move&&!(i===p.line.length-1&&g.isCheckmate())){
  s.errors++;s.message='wrong';return true;
 }
 s.moves.push(uci);s.hint=0;s.message='good';finish(p,s);return true;
}
const glyph={p:'♟',r:'♜',n:'♞',b:'♝',q:'♛',k:'♚'};
const names={tr:{p:'piyon',r:'kale',n:'at',b:'fil',q:'vezir',k:'şah',w:'Beyaz',bSide:'Siyah'},en:{p:'pawn',r:'rook',n:'knight',b:'bishop',q:'queen',k:'king',w:'White',bSide:'Black'}};
function render(p,s,l){
 const t=(en,tr)=>l==='tr'?tr:en,n=names[l],side=c=>c==='w'?n.w:n.bSide;
 const g=position(p,s),i=s.moves.length,over=s.status==='won',waiting=!over&&i%2;
 const order=g.board().flat().map((piece,j)=>({piece,key:'abcdefgh'[j%8]+(8-(j>>3)),dark:(j+(j>>3))%2}));
 if(p.side==='b')order.reverse();
 const targets=new Set(s.from?g.moves({square:s.from,verbose:true}).map(x=>x.to):[]);
 const last=s.moves.at(-1)||'',hint=p.line[i]||'';
 const message=over?t('Checkmate!','Şah mat!'):waiting?t('Correct! Opponent moving…','Doğru! Rakip oynuyor…'):
 s.message==='wrong'?t('Not the solution. Try again.','Bu hamle çözüm değil. Tekrar dene.'):
 s.message==='illegal'?t('Illegal move. Choose a marked square.','Geçersiz hamle. İşaretli bir kare seç.'):
 s.message==='hint'?s.hint===2?hint.slice(0,2)+' → '+hint.slice(2):t('Move the highlighted piece.','İşaretli taşı oynat.'):
 s.from?targets.size?t('Choose a target.','Hedef kareyi seç.'):t('No legal moves for this piece.','Bu taş hareket edemiyor.'):
 s.message==='reply'?t('Your turn again.','Tekrar sıra sende.'):t('Find the best move.','En iyi hamleyi bul.');
 return `<div class="tactic"><div><div class="tactic-top"><b>${side(p.side)} · ${t('You','Sen')}</b><span>${over?t('Solved','Çözüldü'):t('Mate in ','')+Math.ceil((p.line.length-i)/2)+t('',' hamlede mat')}</span></div>
 <div class="tactic-board" role="group" aria-label="${t('Chessboard','Satranç tahtası')}">${order.map(({piece:v,key:k,dark},j)=>{
 const name=v?side(v.color)+' '+n[v.type]:t('empty','boş');
 const target=targets.has(k);
 return `<button class="${dark?'dark':''} ${last.includes(k)?'last':''} ${s.from===k?'selected':''} ${target?'target':''} ${s.hint===2&&hint.slice(2)===k?'hint':''} ${v&&v.type==='k'&&g.turn()===v.color&&g.inCheck()?'check':''}" data-act="sq-${k}" aria-label="${k} · ${name}${target?t(', legal target',', geçerli hedef'):''}" aria-pressed="${s.from===k}" ${over||waiting?'disabled':''}>
 ${v?`<span class="man ${v.color}" aria-hidden="true">${glyph[v.type]}︎</span>`:''}${j%8===0?`<small>${k[1]}</small>`:''}${j>=56?`<small class="file">${k[0]}</small>`:''}</button>`;
 }).join('')}</div></div>
 <div class="tactic-info"><strong role="status" class="${over?'won':''}">${message}</strong>
 <div class="tactic-log">${g.history().map((m,j)=>`<span>${j%2?'':Math.floor(j/2)+1+'. '}${m}</span>`).join('')}</div>
 <p>${t('Mistakes','Hata')} ${s.errors} · ${t('Hints','İpucu')} ${s.hints}</p>
 ${over?`<a href="https://lichess.org/training/${p.id}" target="_blank" rel="noopener">Lichess ↗</a>`:btn('hint',t('Hint','İpucu'),{off:!!waiting||s.hint>=2})}</div></div>`;
}
export function mountTactics(el){
 return mountKit(el,{id:'captures',title:{en:'Last Piece',tr:'Son Taş'},
 help:{en:'Play the side nearest you. Find the forced mate. Your opponent replies automatically.',tr:'Sana yakın tarafta oyna. Mat dizisini bul. Rakip otomatik karşılık verir.'},
 key:day=>`collon-daily-a-v3:${day}:shared:captures`,make:puzzle,load:restore,view:render,act:action,
 keys:(p,s,e)=>{
  const cell=e.target.closest?.('.tactic-board button');if(!cell)return null;
  if(e.key==='Escape')return 'clear';
  const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:8,ArrowUp:-8}[e.key];
  if(step){e.preventDefault();const list=[...cell.parentNode.children],j=list.indexOf(cell);
   if(Math.abs(step)>1||Math.floor(j/8)===Math.floor((j+step)/8))list[j+step]?.focus()}
 },
 after:(root,p,s,api)=>{
  if(s.status==='won')return;
  const board=root.querySelector('.tactic-board');
  if(s.moves.length%2){
   const timer=setTimeout(()=>{if(board.isConnected&&action(p,s,'reply')){api.commit();root.querySelector('.tactic-board button')?.focus({preventScroll:true})}},550);
   return ()=>clearTimeout(timer);
  }
  let drag;
  board.onpointerdown=e=>{
   const cell=e.target.closest('button');
   if(!cell||!cell.querySelector('.man.'+p.side)||e.button||!e.isPrimary)return;
   drag={cell,x:e.clientX,y:e.clientY,pointer:e.pointerId};cell.setPointerCapture(e.pointerId);
  };
  board.onpointermove=e=>{
   if(!drag||drag.pointer!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.live&&Math.hypot(dx,dy)<7)return;
   drag.live=true;drag.cell.classList.add('moving');
   drag.cell.querySelector('.man').style.transform=`translate(${dx}px,${dy}px)`;
  };
  board.onpointerup=board.onpointercancel=e=>{
   if(!drag||drag.pointer!==e.pointerId)return;
   const d=drag;drag=null;if(!d.live)return;
   const to=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tactic-board button');
   s.from=d.cell.dataset.act.slice(3);
   if(e.type==='pointerup'&&to&&to!==d.cell)action(p,s,to.dataset.act);
   api.commit();
  };
 }});
}
