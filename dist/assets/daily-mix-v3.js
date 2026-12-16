// Color Mix, third edition: remember three colours and rebuild each one in a full colour picker.
import {dailyIndex} from './daily-core.js';
import {mountKit,btn} from './daily-kit.js?v=20261217a';
export const SHOW=3000,ROUNDS=3;
/** Three clearly different hues a day, none of them too dark or too grey to remember. */
export const makeMix3=day=>{
  const base=dailyIndex(day,'mix3-hue',360),turn=dailyIndex(day,'mix3-turn',2)?1:-1;
  return {day,targets:Array.from({length:ROUNDS},(_,i)=>[((base+turn*i*120+dailyIndex(day,'mix3-h'+i,31)-15)%360+360)%360,40+dailyIndex(day,'mix3-s'+i,56),45+dailyIndex(day,'mix3-v'+i,51)]),open:[0,1,2].map(i=>dailyIndex(day,'mix3-open'+i,360))};
};
export function toRgb([h,s,v]){const c=n=>{const k=(n+h/60)%6;return v/100*(1-s/100*Math.max(0,Math.min(k,4-k,1)))};return [c(5),c(3),c(1)]}
export const css=hsv=>'rgb('+toRgb(hsv).map(x=>Math.round(x*255)).join(' ')+')';
// OKLab, so that the distance follows what the eye sees.
function lab(hsv){const [r,g,b]=toRgb(hsv).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
export function closeness(a,b){const A=lab(a),B=lab(b),d=Math.hypot(...A.map((x,i)=>x-B[i]));return d<=.015?100:Math.max(0,Math.min(99,Math.round(100*(1-(d-.015)/.335))))}
const valid=c=>Array.isArray(c)&&c.length===3&&c.every(Number.isFinite)&&c[0]>=0&&c[0]<360&&c[1]>=0&&c[1]<=100&&c[2]>=0&&c[2]<=100;
const opening=(p,i)=>[p.open[i],50,75];
export const mixInitial=p=>({version:3,status:'playing',moved:false,phase:'ready',until:0,tries:[],current:[],pick:opening(p,0)});
export const bestOf=(p,i,tries)=>Math.max(...tries.map(t=>closeness(t,p.targets[i])));
export function loadMix(p,raw,now=Date.now()){
  const s=mixInitial(p);if(raw?.version!==3||!Array.isArray(raw.tries)||raw.tries.length>ROUNDS||!raw.tries.every(r=>Array.isArray(r)&&r.length>=1&&r.length<=2&&r.every(valid)))return s;
  s.tries=raw.tries;s.moved=raw.moved===true||s.tries.length>0;
  if(s.tries.length===ROUNDS){finish(p,s);if(raw.phase==='shown'&&raw.status==='playing'){s.status='playing';s.phase='shown';delete s.result}else s.phase='done';return s}
  if(raw.phase==='shown'&&s.tries.length){s.phase='shown';return s}
  if(!['show','pick','judge'].includes(raw.phase))return s;
  s.current=Array.isArray(raw.current)&&raw.current.length<=1&&raw.current.every(valid)?raw.current:[];s.pick=valid(raw.pick)?raw.pick:opening(p,s.tries.length);s.phase=raw.phase==='judge'&&!s.current.length?'pick':raw.phase;s.until=Number(raw.until)||0;s.moved=true;
  if(s.phase==='show'&&!(s.until>now&&s.until-now<=SHOW))s.phase='pick';
  return s;
}
function finish(p,s){const total=s.tries.reduce((a,t,i)=>a+bestOf(p,i,t),0);s.status='completed';s.result={display:total+'/300',perfect:total===300}}
export function playMix(p,s,act,now=Date.now()){
  if(s.status!=='playing')return false;const i=s.tries.length;
  if(act==='show'&&s.phase==='ready'){s.phase='show';s.until=now+SHOW;s.moved=true;return true}
  if(act==='hide'&&s.phase==='show'){s.phase='pick';return true}
  if(act==='confirm'&&s.phase==='pick'){s.current.push(s.pick.slice());if(s.current.length===2||closeness(s.pick,p.targets[i])===100){s.tries.push(s.current);s.current=[];s.phase='shown'}else s.phase='judge';return true}
  if(act==='again'&&s.phase==='judge'){s.phase='pick';return true}
  if(act==='keep'&&s.phase==='judge'){s.tries.push(s.current);s.current=[];s.phase='shown';return true}
  if(act==='next'&&s.phase==='shown'){if(i===ROUNDS){finish(p,s);s.phase='done'}else{s.phase='ready';s.pick=opening(p,i)}return true}
  return false;
}
const T={
 en:{round:n=>`Color ${n} of 3`,show:'Show the color',ready:'You will see one color for three seconds.',look:'Remember this color',yours:'Your color',target:'Target',confirm:'Confirm',again:'Use your extra try',keep:'Keep this answer',close:n=>`${n}% close`,second:'Last try for this color',next:'Next color',end:'See the result',hue:'Hue',sv:'Saturation and brightness',svv:(a,b)=>`Saturation ${a}%, brightness ${b}%`,total:n=>`${n} out of 300`,avg:n=>`${n}% close on average`,help:'Drag the ring for the hue and the square for how strong and bright it is.'},
 tr:{round:n=>`${n}. renk / 3`,show:'Rengi göster',ready:'Bir rengi üç saniye göreceksin.',look:'Bu rengi aklında tut',yours:'Senin rengin',target:'Hedef',confirm:'Onayla',again:'Ekstra hakkını kullan',keep:'Bu cevap kalsın',close:n=>`%${n} yakın`,second:'Bu renk için son denemen',next:'Sıradaki renk',end:'Sonucu gör',hue:'Ton',sv:'Doygunluk ve parlaklık',svv:(a,b)=>`Doygunluk %${a}, parlaklık %${b}`,total:n=>`300 üzerinden ${n}`,avg:n=>`Ortalama %${n} yakın`,help:'Tonu halkadan, doygunluk ve parlaklığı kareden sürükleyerek seç.'}
};
export function mountMix3(element){
  return mountKit(element,{id:'mix',title:{en:'Color Mix',tr:'Renk Karışımı'},
    help:{en:'Remember the color, then rebuild it. Three colors, with one extra try for each.',tr:'Rengi aklında tut, sonra yeniden oluştur. Üç renk var ve her biri için bir ekstra hakkın bulunuyor.'},
    key:day=>`collon-daily-extra-b-v3:${day}:shared:mix`,make:makeMix3,load:loadMix,act:playMix,
    view:(p,s,l)=>{
      const t=T[l],pair=(a,b)=>`<div class="mix3-pair"><span style="background:${css(a)}"><b>${t.yours}</b></span><span style="background:${css(b)}"><b>${t.target}</b></span></div>`,best=i=>{const r=s.tries[i],n=bestOf(p,i,r);return {n,c:r.find(x=>closeness(x,p.targets[i])===n)}};
      if(s.status!=='playing'){const total=s.tries.reduce((a,_,i)=>a+best(i).n,0);return `<div class="v3-result won" role="status"><strong>${t.total(total)}</strong><p>${t.avg(Math.round(total/3))}</p></div><ol class="mix3-end">${s.tries.map((_,i)=>`<li>${pair(best(i).c,p.targets[i])}<strong>${t.close(best(i).n)}</strong></li>`).join('')}</ol>`}
      const round=s.phase==='shown'?s.tries.length:s.tries.length+1,head=`<div class="v3-line"><strong>${t.round(round)}</strong><span>${s.current.length&&s.phase==='pick'?t.second:''}</span></div>`;
      if(s.phase==='ready')return head+`<div class="mix3-stage is-empty"><p>${t.ready}</p>${btn('show',t.show,{primary:true,extra:'mix3-go'})}</div>`;
      if(s.phase==='show')return head+`<div class="mix3-stage" style="background:${css(p.targets[s.tries.length])}" role="status"><p class="mix3-look">${t.look}</p><i class="mix3-time" style="--left:${Math.max(0,s.until-Date.now())}ms;--at:${Math.min(1,Math.max(0,s.until-Date.now())/SHOW)}"></i></div>`;
      if(s.phase==='shown'){const i=s.tries.length-1,b=best(i);return head+`<div class="mix3-judge">${pair(b.c,p.targets[i])}<p role="status"><strong>${t.close(b.n)}</strong></p><div class="daily-e-row v3-center">${btn('next',s.tries.length===ROUNDS?t.end:t.next,{primary:true})}</div></div>`}
      if(s.phase==='judge'){const c=s.current[0];return head+`<div class="mix3-judge"><div class="mix3-pair"><span style="background:${css(c)}"><b>${t.yours}</b></span></div><p role="status"><strong>${t.close(closeness(c,p.targets[s.tries.length]))}</strong></p><div class="daily-e-row v3-center">${btn('again',t.again,{primary:true})}${btn('keep',t.keep)}</div></div>`}
      return head+`<div class="mix3-pick"><div class="mix3-wheel"><div class="mix3-ring"></div><button type="button" class="mix3-knob is-hue" role="slider" aria-label="${t.hue}" aria-valuemin="0" aria-valuemax="359"></button><div class="mix3-sv"></div><button type="button" class="mix3-knob is-sv" role="slider" aria-label="${t.sv}" aria-valuemin="0" aria-valuemax="100"></button></div><div class="mix3-side"><div class="mix3-now" role="img" aria-label="${t.yours}"></div>${s.current.length?`<p>${t.close(closeness(s.current[0],p.targets[s.tries.length]))} <i style="background:${css(s.current[0])}"></i></p>`:`<p>${t.help}</p>`}${btn('confirm',t.confirm,{primary:true})}</div></div>`;
    },
    after:(el,p,s,api)=>{
      if(s.phase==='show'){const timer=setTimeout(()=>{if(playMix(p,s,'hide'))api.commit()},Math.max(0,s.until-Date.now()));return ()=>clearTimeout(timer)}
      const wheel=el.querySelector('.mix3-wheel');if(!wheel)return null;
      const sv=wheel.querySelector('.mix3-sv'),hue=wheel.querySelector('.is-hue'),dot=wheel.querySelector('.is-sv'),now=el.querySelector('.mix3-now'),t=T[api.lang];
      const paint=()=>{const [h,a,b]=s.pick,w=h*Math.PI/180;wheel.style.setProperty('--hue',css([h,100,100]));hue.style.left=50+44*Math.sin(w)+'%';hue.style.top=50-44*Math.cos(w)+'%';dot.style.left=24+a*.52+'%';dot.style.top=76-b*.52+'%';hue.style.background=css([h,100,100]);dot.style.background=now.style.background=css(s.pick);hue.setAttribute('aria-valuenow',Math.round(h));dot.setAttribute('aria-valuenow',Math.round(a));dot.setAttribute('aria-valuetext',t.svv(Math.round(a),Math.round(b)))};
      let hold=null;const clamp=x=>Math.max(0,Math.min(100,x));
      const move=e=>{const r=wheel.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;if(hold==='hue')s.pick[0]=(Math.atan2(x-50,50-y)*180/Math.PI+360)%360;else{s.pick[1]=clamp((x-24)/.52);s.pick[2]=clamp((76-y)/.52)}paint()};
      wheel.onpointerdown=e=>{if(e.button>0)return;const r=wheel.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)/r.width;hold=e.target===hue||e.target!==dot&&e.target!==sv&&d>.37?'hue':'sv';try{wheel.setPointerCapture(e.pointerId)}catch{}e.preventDefault();(hold==='hue'?hue:dot).focus({preventScroll:true});move(e)};
      wheel.onpointermove=e=>{if(hold)move(e)};wheel.onpointerup=wheel.onpointercancel=()=>{if(hold){hold=null;api.save()}};
      wheel.onkeydown=e=>{const n=e.shiftKey?10:2,d={ArrowLeft:[-n,0],ArrowRight:[n,0],ArrowUp:[0,n],ArrowDown:[0,-n]}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();if(e.target===hue)s.pick[0]=(s.pick[0]+d[0]+d[1]+360)%360;else{s.pick[1]=clamp(s.pick[1]+d[0]);s.pick[2]=clamp(s.pick[2]+d[1])}paint();api.save()};
      paint();return null;
    }});
}
