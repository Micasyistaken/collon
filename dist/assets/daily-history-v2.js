// History Order v2: six dated events on one timeline. Pick an event, then place it.
import {historyEvents} from './daily-history-data.js?v=20261216';
import {dailySample} from './daily-core.js';
import {rested} from './daily-deck.js?v=20261216';
import {mountKit,esc,btn} from './daily-kit.js?v=20261216';
export const HISTORY2_START='2026-12-16',CHECKS=3;
export {historyEvents};
// Six events at least three years apart, no more than three battles, so every day mixes subjects.
export function makeHistory(day){
  const chosen=rested(historyEvents,day,'history2',6,order=>{
    const six=[];let battles=0;
    for(const e of order){
      if(six.some(c=>Math.abs(c.year-e.year)<3)||e.kind==='battle'&&battles===3)continue;
      six.push(e);if(e.kind==='battle')battles++;if(six.length===6)break;
    }
    return six;
  });
  const rank=chosen.map((_,i)=>i).sort((a,b)=>chosen[a].year-chosen[b].year);
  let start=dailySample([0,1,2,3,4,5],day,'history2-start',6);
  if(start.filter((v,i)=>v===rank[i]).length>2)start=[...start.slice(1),start[0]];
  return {events:chosen,rank,start};
}
export const historyInitial=p=>({version:2,status:'playing',order:p.start.slice(),checks:0,pick:null,last:null,keyed:false});
export const placed=(p,s)=>s.order.filter((v,i)=>v===p.rank[i]).length;
export function historyState(p,raw){
  const fresh=historyInitial(p);
  if(raw?.version!==2||!Array.isArray(raw.order)||raw.order.length!==6||new Set(raw.order).size!==6||!raw.order.every(v=>Number.isInteger(v)&&v>=0&&v<6)||!Number.isInteger(raw.checks)||raw.checks<0||raw.checks>CHECKS)return fresh;
  const s={...fresh,order:raw.order.slice(),checks:raw.checks},full=placed(p,s)===6;
  if(raw.status==='won'&&full&&s.checks>0)s.status='won';
  else if(s.checks===CHECKS){if(full)return fresh;s.status='lost'}
  else{if(Number.isInteger(raw.pick)&&raw.pick>=0&&raw.pick<6)s.pick=raw.pick;if(s.checks&&Number.isInteger(raw.last)&&raw.last>=0&&raw.last<6)s.last=raw.last}
  return s;
}
export function historyAct(p,s,act){
  if(s.status!=='playing')return false;
  const move=(from,to)=>{const [v]=s.order.splice(from,1);s.order.splice(to,0,v);s.last=null};
  if(act.startsWith('row-')){
    const i=Number(act.slice(4));if(!(i>=0&&i<6))return false;s.keyed=false;
    if(s.pick===null)s.pick=i;else{if(s.pick!==i)move(s.pick,i);s.pick=null}
    return true;
  }
  const step=/^k?(up|down)$/.exec(act)?.[1];
  if(step){const to=s.pick+(step==='up'?-1:1);if(s.pick===null||to<0||to>5)return false;s.keyed=act[0]==='k';move(s.pick,to);s.pick=to;return true}
  if(act==='check'){
    s.pick=null;s.keyed=false;s.checks++;const n=placed(p,s);s.last=null;
    if(n===6)s.status='won';else if(s.checks>=CHECKS)s.status='lost';else s.last=n;
    return true;
  }
  return false;
}
const T={
 en:{old:'Earliest',recent:'Latest',left:'Checks left',check:'Check order',up:'Move earlier',down:'Move later',place:n=>`Place ${n} of 6`,right:n=>`${n} of 6 events are in the right place.`,hint:'Tap an event to pick it up, then tap where it belongs.',held:'Tap its new place, or use the arrows.',won:'You put history in order',lost:'This was the right order',yours:n=>`You placed it ${n}`,ok:'Right place',source:'Source',bc:y=>`${y} BC`},
 tr:{old:'En eski',recent:'En yeni',left:'Kalan hak',check:'Sıralamayı kontrol et',up:'Daha eskiye taşı',down:'Daha yeniye taşı',place:n=>`${n}. sıra`,right:n=>`6 olaydan ${n} tanesi doğru yerde.`,hint:'Bir olaya dokunup al, sonra ait olduğu yere dokun.',held:'Yeni yerine dokun ya da okları kullan.',won:'Tarihi doğru sıraya dizdin',lost:'Doğru sıra buydu',yours:n=>`Senin sıran: ${n}`,ok:'Doğru yerde',source:'Kaynak',bc:y=>`MÖ ${y}`}
};
const ICON={battle:'M5 5l14 14M19 5L5 19M4 16l4 4M20 16l-4 4',treaty:'M6 3h9l4 4v14H6zM9 11h7M9 15h7',politics:'M4 20h16M6 17V9M10 17V9M14 17V9M18 17V9M3 9l9-6 9 6z',disaster:'M13 2L5 13h6l-1 9 9-12h-6z',space:'M12 2c4 3 5 8 4 13H8C7 10 8 5 12 2zM8 12l-4 5h4M16 12l4 5h-4M10 19l2 3 2-3',sport:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v5M8 21h8',culture:'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
export const yearText=(y,l)=>y<0?T[l].bc(-y):String(y);
export function historyView(p,s,l){
  const t=T[l];
  if(s.status!=='playing')return `<h2>${s.status==='won'?t.won:t.lost}</h2><p class="daily-e-muted">${t.right(placed(p,s))}</p><ol class="hist-line done">${p.rank.map((v,i)=>{const e=p.events[v],at=s.order.indexOf(v);return `<li class="${at===i?'ok':'off'}"><span class="hist-node">${icon(e.kind)}</span><div><b class="hist-year">${yearText(e.year,l)}</b><span class="hist-name">${esc(e[l])}</span><small>${at===i?'✓ '+t.ok:t.yours(at+1)} · <a href="https://www.wikidata.org/wiki/${e.id}" target="_blank" rel="noopener noreferrer">${t.source}: Wikidata</a></small></div></li>`}).join('')}</ol>`;
  return `<div class="hist-top"><span>${t.left}</span><strong>${CHECKS-s.checks}</strong></div><p class="hist-end">${t.old}</p><ol class="hist-line${s.pick===null?'':' picking'}">${s.order.map((v,i)=>{const e=p.events[v],on=s.pick===i;return `<li class="${on?'held':''}"><span class="hist-node">${icon(e.kind)}</span><button type="button" class="hist-card" data-act="row-${i}" aria-pressed="${on}" aria-label="${t.place(i+1)}: ${esc(e[l])}" ${on&&s.keyed?'data-focus':''}>${esc(e[l])}</button>${on?`<span class="hist-move"><button type="button" data-act="up" aria-label="${t.up}" aria-disabled="${i===0}">↑</button><button type="button" data-act="down" aria-label="${t.down}" aria-disabled="${i===5}">↓</button></span>`:''}</li>`}).join('')}</ol><p class="hist-end">${t.recent}</p><p class="hist-note" role="status">${s.last!==null?t.right(s.last):s.pick===null?t.hint:`${t.place(s.pick+1)} · ${t.held}`}</p><div class="daily-e-row">${btn('check',t.check,{primary:true})}</div>`;
}
export const mountHistory2=element=>mountKit(element,{id:'history',title:{en:'History Order',tr:'Tarih Sıralaması'},
  help:{en:'Put six events in order, earliest at the top. You have three checks.',tr:'Altı olayı en eskisi üstte olacak şekilde sırala. Üç kontrol hakkın var.'},
  key:day=>`collon-daily-c-v2:${day}:history`,make:makeHistory,load:historyState,view:historyView,act:historyAct,
  keys:(p,s,e)=>s.status==='playing'&&s.pick!==null?({ArrowUp:'kup',ArrowDown:'kdown'})[e.key]:null});
