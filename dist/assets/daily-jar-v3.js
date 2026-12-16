// Count the Jar, third edition: no clock. Balls flash, then: more or fewer than the number shown?
import {dailySample,dailyIndex} from './daily-core.js';
import {mountKit,btn} from './daily-kit.js?v=20261217a';

const ROUNDS=5,SHOW=2200,GAP=[.3,.25,.2,.16,.13];
/** Counts come from five bands so a day mixes small and large jars; the reference closes in round by round. */
export function makeJar(day){
  const bands=dailySample([24,33,42,51,60],day,'jar3-bands',ROUNDS);
  return {day,rounds:bands.map((low,i)=>{
    const count=low+dailyIndex(day,'jar3-count-'+i,9),gap=Math.max(3,Math.round(count*GAP[i])),more=dailySample([0,1],day,'jar3-side-'+i,1)[0]===1;
    const balls=[];
    for(const n of dailySample(Array.from({length:37*21},(_,n)=>n),day,'jar3-ball-'+i,37*21)){
      const x=8+n%37*4,y=8+Math.floor(n/37)*4.2;
      if(balls.every(b=>Math.hypot(b[0]-x,b[1]-y)>7.6))balls.push([x,y]);
      if(balls.length===count)break;
    }
    return {count,reference:more?count-gap:count+gap,more,balls};
  })};
}
export const jarInitial=()=>({version:3,status:'playing',moved:false,round:0,picks:[],seen:false});
export function loadJar(p,raw){
  const s=jarInitial();if(raw?.version!==3||!Array.isArray(raw.picks)||raw.picks.length>ROUNDS||!raw.picks.every(v=>typeof v==='boolean')||!Number.isInteger(raw.round)||raw.round<0||raw.round>=ROUNDS||![0,1].includes(raw.picks.length-raw.round))return s;
  Object.assign(s,{round:raw.round,picks:raw.picks,seen:raw.seen===true||raw.picks.length>raw.round,moved:raw.moved===true});
  return raw.status==='completed'&&raw.picks.length===ROUNDS?finish(p,s):s;
}
const right=(p,s)=>s.picks.filter((v,i)=>v===p.rounds[i].more).length;
function finish(p,s){const n=right(p,s);s.status='completed';s.result={display:n+'/'+ROUNDS,perfect:n===ROUNDS,marks:s.picks.map((v,i)=>v===p.rounds[i].more?'◆':'·').join(' ')};return s}
export function playJar(p,s,act){
  if(s.status!=='playing')return false;
  if(act==='show'&&!s.seen&&s.picks.length===s.round){s.seen=true;s.moved=true;return true}
  if((act==='more'||act==='fewer')&&s.seen&&s.picks.length===s.round){s.picks.push(act==='more');return true}
  if(act==='next'&&s.picks.length===s.round+1){if(s.round===ROUNDS-1)finish(p,s);else{s.round++;s.seen=false}return true}
  return false;
}
const T={
 en:{round:'Round',ready:'Watch closely. The balls show for a moment.',show:'Show the balls',ask:n=>`Were there more or fewer than ${n} balls?`,more:'More',fewer:'Fewer',was:n=>`There were ${n} balls`,ref:n=>`The number was ${n}`,yes:'Correct',no:'Not quite',next:'Next round',end:'See result',right:'correct calls',stage:'Ball display'},
 tr:{round:'Tur',ready:'İyi bak. Toplar kısa bir an görünecek.',show:'Topları göster',ask:n=>`${n} toptan fazla mıydı, az mıydı?`,more:'Daha fazla',fewer:'Daha az',was:n=>`${n} top vardı`,ref:n=>`Verilen sayı ${n}`,yes:'Doğru',no:'Olmadı',next:'Sonraki tur',end:'Sonucu gör',right:'doğru karar',stage:'Top gösterimi'}
};
export function mountJar3(element){
  let flashing=false;
  return mountKit(element,{id:'jar',title:{en:'Count the Jar',tr:'Kavanozu Say'},
    help:{en:'White balls flash on the dark screen. Were there more or fewer than the number you get? Five rounds, no clock.',tr:'Beyaz toplar koyu ekranda kısa bir an görünür. Verilen sayıdan fazla mıydı, az mıydı? Beş tur, süre sınırı yok.'},
    key:day=>`collon-daily-a-v3:${day}:shared:jar`,make:makeJar,load:(p,raw)=>{flashing=false;return loadJar(p,raw)},
    act:(p,s,act)=>{if(flashing)return false;const ok=playJar(p,s,act);if(ok&&act==='show')flashing=true;return ok},
    view:(p,s,l)=>{
      const t=T[l],pips=`<ol class="v3-pips" aria-label="${t.round} ${s.round+1}/${ROUNDS}">${p.rounds.map((r,i)=>{const v=s.picks[i];return `<li class="${v===undefined?(i===s.round?'now':''):v===r.more?'hit':'miss'}">${v===undefined?i+1:v===r.more?'✓':'×'}</li>`}).join('')}</ol>`;
      const r=p.rounds[s.round],picked=s.picks[s.round],answered=picked!==undefined,ok=picked===r.more;
      const balls=answered||flashing?r.balls.map(([x,y])=>`<circle cx="${x}" cy="${y.toFixed(1)}" r="3"/>`).join(''):'';
      const inside=answered||flashing?'':`<p>${s.seen?'?':t.ready}</p>`;
      const below=s.status!=='playing'?`<div class="v3-result won" role="status"><strong>${right(p,s)} / ${ROUNDS}</strong><p>${t.right}</p></div>`
        :answered?`<div class="jar3-answer ${ok?'ok':'no'}" role="status"><strong>${ok?t.yes:t.no}</strong><span>${t.was(r.count)} · ${t.ref(r.reference)}</span></div>${btn('next',s.round===ROUNDS-1?t.end:t.next,{primary:true}).replace('<button','<button data-focus')}`
        :flashing?'<p class="jar3-ask" aria-hidden="true">&nbsp;</p>'
        :s.seen?`<h2 class="jar3-ask">${t.ask(`<b>${r.reference}</b>`)}</h2><div class="jar3-choice"><button type="button" data-act="fewer" data-focus><i aria-hidden="true">−</i>${t.fewer}</button><button type="button" data-act="more"><i aria-hidden="true">+</i>${t.more}</button></div>`
        :btn('show',t.show,{primary:true});
      return `${pips}<div class="jar3-stage${answered?' is-answer':''}"><svg viewBox="0 0 160 100" role="img" aria-label="${answered?t.was(r.count):t.stage}">${balls}</svg>${inside}</div><div class="jar3-below">${below}</div>`;
    },
    after:(el,p,s,api)=>{if(!flashing)return null;const timer=setTimeout(()=>{flashing=false;api.commit();el.querySelector('[data-focus]')?.focus({preventScroll:true})},SHOW);return ()=>clearTimeout(timer)}
  });
}
