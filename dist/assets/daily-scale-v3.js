// Scale, third edition: one-colour silhouettes on one ground line, always drawn to the same scale.
import {makeScale,scaleScore} from './daily-scale-v2.js?v=20261217c';
import {shapeOf} from './daily-scale-shapes.js';
import {mountKit,esc,btn} from './daily-kit.js?v=20261217a';
export const makeScale3=day=>makeScale(day);
const LIMIT=15,ratioOf=v=>LIMIT**v;
export const scale3Initial=()=>({version:3,status:'playing',moved:false,guesses:[],value:0,seen:false});
export const points=(p,s,i)=>scaleScore(ratioOf(s.guesses[i]),p.rounds[i].ratio);
const total=(p,s)=>s.guesses.reduce((n,_,i)=>n+points(p,s,i),0);
function settle(p,s){if(s.guesses.length===5&&!s.seen){const n=total(p,s);s.status='completed';s.result={display:n+'/500',perfect:n===500}}return s}
export function loadScale3(p,raw){
  const s=scale3Initial(),ok=v=>typeof v==='number'&&v>=-1&&v<=1;if(raw?.version!==3||!Array.isArray(raw.guesses)||raw.guesses.length>5||!raw.guesses.every(ok))return s;
  Object.assign(s,{guesses:raw.guesses,value:ok(raw.value)?raw.value:0,seen:raw.seen===true&&raw.guesses.length>0,moved:raw.moved===true||raw.guesses.length>0});return settle(p,s);
}
export function playScale(p,s,act){
  if(s.status!=='playing')return false;
  if(act==='next'&&s.seen){s.seen=false;s.value=0;settle(p,s);return true}
  if(s.seen)return false;
  if(act==='lock'){s.guesses.push(s.value);s.seen=true;s.moved=true;return true}
  if(act==='minus'||act==='plus'){s.value=Math.max(-1,Math.min(1,Math.round((s.value+(act==='plus'?.02:-.02))*1000)/1000));s.moved=true;return true}
  return false;
}
const T={
 en:{round:n=>`${n} / 5`,score:n=>`${n} points`,ask:x=>`Guess the size: ${x}`,measure:{length:'long',height:'tall',diameter:'across'},slide:'Size',lock:'Lock it in',next:'Next',end:'See the result',truth:'It is really',yours:'You said',points:n=>`+${n} points`,done:'out of 500',minus:'Smaller',plus:'Bigger',source:'Source',tip:'Both are drawn to the same scale. Drag until it looks right.',ghost:'The dashed outline is your guess.'},
 tr:{round:n=>`${n} / 5`,score:n=>`${n} puan`,ask:x=>`Boyutunu tahmin et: ${x}`,measure:{length:'uzunluk',height:'yükseklik',diameter:'çap'},slide:'Boyut',lock:'Kilitle',next:'Sıradaki',end:'Sonucu gör',truth:'Gerçek boyut',yours:'Senin tahminin',points:n=>`+${n} puan`,done:'500 üzerinden',minus:'Küçült',plus:'Büyüt',source:'Kaynak',tip:'İkisi de aynı ölçekte çizilir. Doğru görünene kadar sürükle.',ghost:'Kesik çizgi senin tahminin.'}
};
const cap=(x,l)=>x.charAt(0).toLocaleUpperCase(l)+x.slice(1);
export function sizeText(v,unit,measure,l){const n=unit==='km'?Number(v.toPrecision(3)):v<100?Math.round(v*10)/10:Math.round(v),s=n.toLocaleString(l==='tr'?'tr-TR':'en-US',{maximumFractionDigits:1})+' '+unit;return l==='tr'?s:s+' '+T.en.measure[measure]}
const art=(x,cls)=>{const s=shapeOf(x);return `<svg class="${cls}" viewBox="0 0 ${s.w} ${s.h}" aria-hidden="true"><path d="${s.d}" fill-rule="${s.rule}"/></svg>`};
/** Pixel boxes of both objects: one factor for everything, so the proportion on screen is the true one. */
export function boxes(a,b,ratio,W,H){
  const real=(x,size)=>{const s=shapeOf(x),k=x.measure==='height'?size/s.h:size/s.w;return {w:s.w*k,h:s.h*k}},A=real(a,1),B=real(b,ratio),k=Math.min((W-28)/(A.w+B.w),(H-10)/Math.max(A.h,B.h));
  return [A,B].map(o=>({w:o.w*k,h:o.h*k}));
}
export function mountScale3(element){
  return mountKit(element,{id:'magnitude',title:{en:'Scale',tr:'Ölçek'},
    help:{en:'You know the size of one. Set the size of the other. Five rounds, from animals to planets.',tr:'Birinin boyutu belli, diğerininkini sen ayarla. Hayvanlardan gezegenlere beş tur.'},
    key:day=>`collon-daily-e-v3:${day}:shared:magnitude`,make:makeScale3,load:loadScale3,act:playScale,
    view:(p,s,l)=>{
      const t=T[l];
      if(s.status!=='playing')return `<div class="v3-result won" role="status"><strong>${total(p,s)}</strong><p>${t.done}</p></div><ol class="size3-end">${p.rounds.map((r,i)=>{const b=r.target,a=r.reference;return `<li><span class="size3-mini">${art(a,'is-a')}${art(b,'is-b')}</span><div><b>${esc(cap(b[l],l))}</b><span>${t.truth}: ${sizeText(b.size,b.unit,b.measure,l)} · ${t.yours}: ${sizeText(a.size*ratioOf(s.guesses[i]),b.unit,b.measure,l)}</span><a href="${esc(b.source)}" target="_blank" rel="noopener noreferrer">${t.source}: ${esc(b.sourceName)}</a></div><strong>${points(p,s,i)}</strong></li>`}).join('')}</ol>`;
      const i=s.seen?s.guesses.length-1:s.guesses.length,{reference:a,target:b,ratio}=p.rounds[i],v=s.seen?s.guesses[i]:s.value,guess=a.size*ratioOf(v),said=sizeText(guess,b.unit,b.measure,l);
      return `<div class="v3-line"><strong>${t.round(i+1)}</strong><span>${t.score(total(p,s))}</span></div><h2 class="size3-ask">${esc(t.ask(b[l]))}</h2>
      <div class="size3-stage is-${b.measure}${s.seen?' is-seen':''}"><div class="size3-thing is-a">${art(a,'size3-art')}</div><div class="size3-thing is-b">${art(b,'size3-art')}${s.seen?'<i class="size3-ghost"></i>':''}</div></div>
      <div class="size3-names"><p><b>${esc(cap(a[l],l))}</b><span>${sizeText(a.size,a.unit,a.measure,l)}</span></p><p><b>${esc(cap(b[l],l))}</b><span class="size3-now">${s.seen?sizeText(b.size,b.unit,b.measure,l):said}</span></p></div>
      ${s.seen?`<div class="size3-told" role="status"><strong>${t.points(points(p,s,i))}</strong><p>${t.truth}: <b>${sizeText(b.size,b.unit,b.measure,l)}</b> · ${t.yours}: <b>${said}</b>. ${t.ghost}</p><p>${t.source}: ${[a,b].map(x=>`<a href="${esc(x.source)}" target="_blank" rel="noopener noreferrer">${esc(x[l])} (${esc(x.sourceName)})</a>`).join(' · ')}</p>${btn('next',i===4?t.end:t.next,{primary:true}).replace('data-act="next"','data-act="next" data-focus')}</div>`
      :`<p class="v3-tip">${t.tip}</p><div class="size3-control">${btn('minus','−')}<input type="range" min="-1" max="1" step="0.005" value="${s.value}" aria-label="${t.slide}: ${esc(b[l])}" aria-valuetext="${said}">${btn('plus','+')}</div><div class="daily-e-row v3-center">${btn('lock',t.lock,{primary:true})}</div>`}`.replace('data-act="minus"',`data-act="minus" aria-label="${t.minus}"`).replace('data-act="plus"',`data-act="plus" aria-label="${t.plus}"`);
    },
    after:(el,p,s,{lang,save})=>{
      const stage=el.querySelector('.size3-stage');if(!stage)return null;
      const i=s.seen?s.guesses.length-1:s.guesses.length,{reference:a,target:b,ratio}=p.rounds[i],input=el.querySelector('.size3-control input'),A=stage.querySelector('.is-a'),B=stage.querySelector('.is-b'),ghost=stage.querySelector('.size3-ghost');
      const draw=()=>{
        const r=s.seen?ratio:ratioOf(s.value),said=s.seen?ratioOf(s.guesses[i]):r,[x,y]=boxes(a,b,Math.max(r,said),stage.clientWidth,stage.clientHeight),k=r/Math.max(r,said);
        A.style.cssText=`width:${x.w}px;height:${x.h}px`;B.style.cssText=`width:${y.w*k}px;height:${y.h*k}px`;
        if(ghost){const g=said/r*100;ghost.style.cssText=`width:${g}%;height:${g}%`}
        if(input){const text=sizeText(a.size*r,b.unit,b.measure,lang);el.querySelector('.size3-now').textContent=text;input.setAttribute('aria-valuetext',text)}
      };
      if(input){input.oninput=()=>{s.value=Number(input.value);s.moved=true;draw()};input.onchange=save}
      const watch=new ResizeObserver(draw);watch.observe(stage);draw();return ()=>watch.disconnect();
    }});
}
