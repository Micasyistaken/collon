// Gradient Order, third edition: sixteen close tones between two fixed ends.
import {dailySample,dailyIndex} from './daily-core.js';
import {mountKit,btn} from './daily-kit.js?v=20261217a';

export const STEPS=16,CHECKS=3;
/** Each step moves lightness and hue a little, about two just-noticeable differences. Ends stay in place. */
export function makeGradient(day){
  const hue=dailyIndex(day,'gradient3-hue',360)*47%360,turn=dailySample([1,-1],day,'gradient3-turn',1)[0];
  const span=dailySample([46,51,56,61,66],day,'gradient3-span',1)[0],top=dailySample([.82,.8,.78,.76],day,'gradient3-top',1)[0],chroma=dailySample([.1,.11,.12,.13],day,'gradient3-chroma',1)[0];
  const colors=Array.from({length:STEPS},(_,i)=>({l:top-i*.0185,c:chroma,h:((hue+turn*i*span/(STEPS-1))%360+360)%360}));
  const inner=Array.from({length:STEPS-2},(_,i)=>i+1);let start;
  for(let n=0;;n++){start=[0,...dailySample(inner,day,'gradient3-order-'+n,STEPS-2),STEPS-1];if(placed(start)<=3)break}
  return {colors,start};
}
export const css=c=>`oklch(${c.l.toFixed(4)} ${c.c.toFixed(3)} ${c.h.toFixed(1)})`;
export const placed=order=>order.filter((v,i)=>v===i).length;
export const gradientInitial=p=>({version:3,status:'playing',moved:false,order:p.start.slice(),checks:0,picked:null,note:null});
export function loadGradient(p,raw){
  const s=gradientInitial(p);if(raw?.version!==3||!Array.isArray(raw.order)||raw.order.length!==STEPS||raw.order.slice().sort((a,b)=>a-b).some((v,i)=>v!==i)||raw.order[0]!==0||raw.order[STEPS-1]!==STEPS-1||!Number.isInteger(raw.checks)||raw.checks<0||raw.checks>CHECKS)return s;
  Object.assign(s,{order:raw.order,checks:raw.checks,moved:raw.moved===true,note:Number.isInteger(raw.note)?raw.note:null});
  if(raw.status==='won'&&placed(s.order)===STEPS&&s.checks||s.checks===CHECKS)finish(s);
  return s;
}
function finish(s){const won=placed(s.order)===STEPS;s.status=won?'won':'lost';s.result={display:placed(s.order)+'/'+STEPS,perfect:won&&s.checks===1}}
export function playGradient(p,s,act){
  if(s.status!=='playing')return false;
  if(act==='check'){s.checks++;s.picked=null;s.moved=true;s.note=placed(s.order);if(s.note===STEPS||s.checks>=CHECKS)finish(s);return true}
  const i=Number(act.slice(4));if(!act.startsWith('bar-')||!(i>0&&i<STEPS-1))return false;
  if(s.picked===null)s.picked=i;
  else{if(s.picked!==i){[s.order[s.picked],s.order[i]]=[s.order[i],s.order[s.picked]];s.moved=true;s.note=null}s.picked=null}
  return true;
}
const T={
 en:{check:'Check order',left:'checks left',place:n=>`${n} of ${STEPS} in place`,won:'Smooth from end to end',lost:'No checks left',yours:'Your order',right:'Correct order',bar:'Bar',fixed:'fixed',hint:'Pick two bars to swap them. Both ends are fixed.'},
 tr:{check:'Sırayı kontrol et',left:'kontrol hakkı',place:n=>`${STEPS} renkten ${n} tanesi yerinde`,won:'Geçiş kusursuz',lost:'Kontrol hakkın bitti',yours:'Senin sıran',right:'Doğru sıra',bar:'Çubuk',fixed:'sabit',hint:'Yerini değiştirmek için iki çubuk seç. İki uç sabittir.'}
};
export function mountGradient3(element){
  return mountKit(element,{id:'gradient',title:{en:'Gradient Order',tr:'Renk Sırası'},
    help:{en:'Sixteen close tones, one smooth ramp. Put them in order between the two fixed ends. You have three checks.',tr:'Birbirine çok yakın on altı ton, tek bir yumuşak geçiş. İki sabit ucun arasını sırala. Üç kontrol hakkın var.'},
    key:day=>`collon-daily-a-v3:${day}:shared:gradient`,make:makeGradient,load:loadGradient,act:playGradient,
    keys:(p,s,e)=>{const bar=e.target.closest?.('.grad3 [data-act]');if(!bar)return null;const i=Number(bar.dataset.act.slice(4)),d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(d){e.preventDefault();element.querySelector(`[data-act="bar-${i+d}"]`)?.focus()}return null},
    view:(p,s,l)=>{
      const t=T[l],over=s.status!=='playing';
      const bars=s.order.map((v,i)=>i===0||i===STEPS-1?`<span class="is-end" style="background:${css(p.colors[v])}" role="img" aria-label="${t.bar} ${i+1}, ${t.fixed}"></span>`:`<button type="button" data-act="bar-${i}" style="background:${css(p.colors[v])}" aria-pressed="${s.picked===i}" aria-label="${t.bar} ${i+1}" ${over?'disabled':''}></button>`).join('');
      const answer=s.status==='lost'?`<p class="grad3-label">${t.right}</p><div class="grad3 is-answer" aria-hidden="true">${p.colors.map(c=>`<span style="background:${css(c)}"></span>`).join('')}</div>`:'';
      return `<div class="v3-line"><span>${CHECKS-s.checks} ${t.left}</span><strong role="status">${s.note===null?'':t.place(s.note)}</strong></div>${answer?`<p class="grad3-label">${t.yours}</p>`:''}<div class="grad3${s.picked===null?'':' is-picking'}" data-dense role="group" aria-label="${t.hint}">${bars}</div>${answer}
      ${over?`<div class="v3-result ${s.status}"><strong>${s.status==='won'?t.won:t.lost}</strong></div>`:`<p class="v3-tip">${t.hint}</p><div class="daily-e-row v3-center">${btn('check',t.check,{primary:true})}</div>`}`;
    }});
}
