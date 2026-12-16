// History Order, third edition: six famous events, dragged into order.
import {famousEvents} from './daily-history-famous.js?v=20261217c';
import {dailySample} from './daily-core.js';
import {rested} from './daily-deck.js?v=20261216';
import {mountKit,esc,btn,V3_START} from './daily-kit.js?v=20261217a';
export {famousEvents};
export const CHECKS=3;
const era=y=>y<1500?0:y<1800?1:y<1914?2:y<1946?3:y<1980?4:5;
/** At least three years apart, two battles and two disasters at most, and no more than two events from one era. */
export const makeHistory3=day=>{
  const events=rested(famousEvents,day,'history3',6,order=>{
    for(const loose of [2,3,6]){const six=[];for(const e of order){if(six.some(c=>Math.abs(c.year-e.year)<3)||['battle','disaster'].includes(e.kind)&&six.filter(c=>c.kind===e.kind).length===2||six.filter(c=>era(c.year)===era(e.year)).length>=loose)continue;six.push(e);if(six.length===6)return six}}
    return order.slice(0,6);
  },V3_START);
  const rank=[0,1,2,3,4,5].sort((a,b)=>events[a].year-events[b].year);let start=dailySample([0,1,2,3,4,5],day,'history3-start',6);
  if(start.filter((v,i)=>v===rank[i]).length>1)start=[...start.slice(1),start[0]];if(start.every((v,i)=>v===rank[i]))start.reverse();
  return {day,events,rank,start};
};
export const historyInitial=p=>({version:3,status:'playing',moved:false,order:p.start.slice(),checks:0,held:null,last:null});
export const inPlace=(p,s)=>s.order.filter((v,i)=>v===p.rank[i]).length;
function settle(p,s){
  const full=inPlace(p,s)===6;s.status=s.checks&&full?'won':s.checks>=CHECKS?'lost':'playing';
  if(s.status!=='playing'){s.held=null;s.result={display:s.checks+'/'+CHECKS,perfect:full&&s.checks===1}}
  return s;
}
export function loadHistory(p,raw){
  const s=historyInitial(p);if(raw?.version!==3||!Array.isArray(raw.order)||raw.order.length!==6||new Set(raw.order).size!==6||!raw.order.every(v=>Number.isInteger(v)&&v>=0&&v<6)||!Number.isInteger(raw.checks)||raw.checks<0||raw.checks>CHECKS)return s;
  Object.assign(s,{order:raw.order,checks:raw.checks,moved:raw.moved===true||raw.checks>0,last:raw.checks&&Number.isInteger(raw.last)&&raw.last>=0&&raw.last<6?raw.last:null});
  return raw.status==='playing'&&raw.checks<CHECKS?s:settle(p,s);
}
export function moveEvent(s,from,to){
  if(s.status!=='playing'||from===to||!(from>=0&&from<6&&to>=0&&to<6))return false;
  const [v]=s.order.splice(from,1);s.order.splice(to,0,v);s.moved=true;s.last=null;return true;
}
export function playHistory(p,s,act){
  if(s.status!=='playing')return false;
  if(act==='check'){s.checks++;s.held=null;s.moved=true;s.last=inPlace(p,s);settle(p,s);return true}
  if(act==='up'||act==='down'){const to=s.held+(act==='up'?-1:1);if(s.held===null||!moveEvent(s,s.held,to))return false;s.held=to;return true}
  const i=Number(act.slice(4));if(!act.startsWith('row-')||!(i>=0&&i<6))return false;
  if(s.held===null)s.held=i;else{moveEvent(s,s.held,i);s.held=null}
  return true;
}
const T={
 en:{old:'Earliest',recent:'Latest',check:'Check order',left:n=>n===1?'1 check left':`${n} checks left`,place:n=>`Place ${n} of 6`,right:n=>`${n} of 6 are in the right place.`,hint:'Drag a title to its place.',keys:' Keyboard: Enter picks it up, arrows move it.',held:'Use the arrows or choose its new place.',won:'History in order',lost:'This was the order',yours:n=>`You had it ${n}`,ok:'Right place',source:'Source',bc:y=>`${y} BC`},
 tr:{old:'En eski',recent:'En yeni',check:'Sırayı kontrol et',left:n=>`${n} kontrol hakkı`,place:n=>`${n}. sıra`,right:n=>`6 olaydan ${n} tanesi doğru yerde.`,hint:'Başlığı tutup yerine sürükle.',keys:' Klavye: Enter ile tut, oklarla taşı.',held:'Okları kullan ya da yeni yerini seç.',won:'Tarih doğru sırada',lost:'Doğru sıra buydu',yours:n=>`Senin sıran: ${n}`,ok:'Doğru yerde',source:'Kaynak',bc:y=>`MÖ ${y}`}
};
const ICON={battle:'M5 5l14 14M19 5L5 19M4 16l4 4M20 16l-4 4',treaty:'M6 3h9l4 4v14H6zM9 11h7M9 15h7',politics:'M4 20h16M6 17V9M10 17V9M14 17V9M18 17V9M3 9l9-6 9 6z',disaster:'M13 2L5 13h6l-1 9 9-12h-6z',space:'M12 2c4 3 5 8 4 13H8C7 10 8 5 12 2zM8 12l-4 5h4M16 12l4 5h-4M10 19l2 3 2-3',sport:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v5M8 21h8',culture:'M12 3l2.600 5.600 6.100.700-4.500 4.200 1.200 6L12 16.500 6.600 19.500l1.200-6L3.300 9.300l6.100-.700z'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
export function mountHistory3(element){
  let quiet=0;
  return mountKit(element,{id:'history',title:{en:'History Order',tr:'Tarih Sıralaması'},
    help:{en:'Six famous moments. Drag them into order, earliest at the top. You have three checks.',tr:'Altı ünlü olay. En eskisi üstte olacak şekilde sürükleyerek sırala. Üç kontrol hakkın var.'},
    key:day=>`collon-daily-c-v3:${day}:shared:history`,make:makeHistory3,load:loadHistory,
    act:(p,s,act)=>performance.now()<quiet?false:playHistory(p,s,act),
    keys:(p,s,e)=>s.status!=='playing'||s.held===null?null:{ArrowUp:'up',ArrowDown:'down',Escape:'row-'+s.held}[e.key]||null,
    view:(p,s,l)=>{
      const t=T[l],year=y=>y<0?t.bc(-y):String(y);
      if(s.status!=='playing')return `<div class="v3-result ${s.status}" role="status"><strong>${s.status==='won'?t.won:t.lost}</strong><p>${t.right(inPlace(p,s))}</p></div><ol class="time3 is-done">${p.rank.map((v,i)=>{const e=p.events[v],at=s.order.indexOf(v);return `<li class="${at===i?'ok':'off'}" style="--n:${i}"><b>${year(e.year)}</b><span class="time3-dot">${icon(e.kind)}</span><div><strong>${esc(e[l])}</strong><small>${at===i?'✓ '+t.ok:'× '+t.yours(at+1)} · <a href="https://www.wikidata.org/wiki/${e.id}" target="_blank" rel="noopener noreferrer">${t.source}: Wikidata</a></small></div></li>`}).join('')}</ol>`;
      return `<div class="v3-line"><span>${t.left(CHECKS-s.checks)}</span><strong role="status">${s.last!==null?t.right(s.last):''}</strong></div><p class="time3-end">${t.old}</p><ol class="time3">${s.order.map((v,i)=>{const e=p.events[v];return `<li><button type="button" data-act="row-${i}" class="${s.held===i?'is-held':''}" aria-pressed="${s.held===i}" ${s.held===i?'data-focus':''} aria-label="${t.place(i+1)}: ${esc(e[l])}"><span class="time3-dot">${icon(e.kind)}</span><span>${esc(e[l])}</span><svg class="time3-grip" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg></button></li>`}).join('')}</ol><p class="time3-end">${t.recent}</p><p class="v3-tip">${s.held!==null?t.held:t.hint+`<span class="for-mouse">${t.keys}</span>`}</p><div class="daily-e-row v3-center">${btn('check',t.check,{primary:true})}</div>`;
    },
    after:(el,p,s,api)=>{
      const list=el.querySelector('.time3:not(.is-done)');if(!list)return null;const rows=[...list.children];let drag=null;
      list.onpointerdown=e=>{const row=e.target.closest('li');if(!row||e.button>0||drag)return;const at=rows.indexOf(row),tops=rows.map(r=>r.offsetTop);drag={row,at,to:at,y:e.clientY,id:e.pointerId,tops,step:tops[1]-tops[0]};try{row.setPointerCapture(e.pointerId)}catch{}};
      list.onpointermove=e=>{
        if(!drag||e.pointerId!==drag.id)return;const dy=e.clientY-drag.y;if(!drag.live&&Math.abs(dy)<6)return;
        if(!drag.live){drag.live=true;list.classList.add('is-sorting');drag.row.classList.add('is-dragged')}
        const held=Math.max(drag.tops[0]-drag.tops[drag.at]-10,Math.min(drag.tops[5]-drag.tops[drag.at]+10,dy));drag.row.style.transform=`translateY(${held}px)`;
        // Rows can differ in height, so the target is the row whose middle has been passed.
        const mid=drag.tops[drag.at]+held+drag.row.offsetHeight/2;drag.to=rows.reduce((n,r,i)=>i===drag.at?n:n+(drag.tops[i]+r.offsetHeight/2<mid?1:0),0);
        rows.forEach((r,i)=>{if(r!==drag.row)r.style.transform=i>drag.at&&i<=drag.to?`translateY(${-drag.row.offsetHeight-8}px)`:i<drag.at&&i>=drag.to?`translateY(${drag.row.offsetHeight+8}px)`:''});
      };
      const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.live)return;quiet=performance.now()+60;rows.forEach(r=>{r.style.transform=''});list.classList.remove('is-sorting');d.row.classList.remove('is-dragged');if(e.type==='pointerup'){s.held=null;if(moveEvent(s,d.at,d.to))api.commit()}};
      list.onpointerup=drop;list.onpointercancel=drop;return null;
    }});
}
