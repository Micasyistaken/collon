// Planet Scale v2: compare sourced sizes from sea turtles to Jupiter, always in one unit per round.
import {scaleItems} from './daily-scale-data.js?v=20261216';
import {dailySample} from './daily-core.js';
import {rested} from './daily-deck.js?v=20261216';
import {mountKit,esc,btn} from './daily-kit.js?v=20261216';
export const SCALE2_START='2026-12-16',LIMIT_RATIO=15,MIN_RATIO=1.25,MAX_RATIO=12;
// From this day the objects that rested longest are asked first. Earlier boards keep the original draw.
export const SCALE_REST='2026-12-16';
export {scaleItems};
const PLAN=[['animal','animal'],['animal','craft'],['tower','tower'],['tower','tower'],['world','world']];
const fits=(a,b,[from,to],used)=>{
  if(a===b||a.kind!==from||b.kind!==to||used.has(a.id)||used.has(b.id)||a.measure!==b.measure||a.unit!==b.unit)return false;
  const r=b.size/a.size;return Math.max(r,1/r)>=MIN_RATIO&&Math.max(r,1/r)<=MAX_RATIO;
};
// The same pairing has to stay away longer than its objects.
const PAIR_REST=25,met=new Map(),pairKey=(a,b)=>[a.id,b.id].sort().join('~');
const restedPairs=(order,day)=>{
  const recent=new Set(Array.from({length:PAIR_REST},(_,i)=>met.get(new Date(Date.parse(day)-(i+1)*86400000).toISOString().slice(0,10))||[]).flat());
  const used=new Set(),rank=new Map(order.map((x,i)=>[x,i])),at=x=>rank.get(x)??scaleItems.length,cost=([a,b])=>at(a)+at(b)+(recent.has(pairKey(a,b))?1000:0);
  const items=PLAN.flatMap((plan,n)=>{
    const all=scaleItems.flatMap(a=>scaleItems.filter(b=>fits(a,b,plan,used)).map(b=>[a,b])),pairs=dailySample(all,day,'scale3-'+n,all.length);
    const pair=pairs.reduce((best,p)=>cost(p)<cost(best)?p:best);
    pair.forEach(x=>used.add(x.id));return pair;
  });
  met.set(day,PLAN.map((_,n)=>pairKey(items[n*2],items[n*2+1])));return items;
};
// Boards before the resting deck were drawn from the first 44 objects.
const first=scaleItems.slice(0,44);
export function makeScale(day){
  if(day>=SCALE_REST){
    const items=rested(scaleItems,day,'scale',PLAN.length*2,restedPairs,SCALE_REST);
    return {rounds:PLAN.map((_,n)=>{const [reference,target]=items.slice(n*2,n*2+2);return {reference,target,ratio:target.size/reference.size}})};
  }
  const used=new Set();
  const rounds=PLAN.map(([from,to],n)=>{
    const pairs=[];
    for(const a of first)for(const b of first){
      if(a===b||a.kind!==from||b.kind!==to||used.has(a.id)||used.has(b.id)||a.measure!==b.measure||a.unit!==b.unit)continue;
      const r=b.size/a.size;if(Math.max(r,1/r)<MIN_RATIO||Math.max(r,1/r)>MAX_RATIO)continue;
      pairs.push([a,b]);
    }
    const [reference,target]=dailySample(pairs,day,'scale2-'+n,1)[0];used.add(reference.id).add(target.id);
    return {reference,target,ratio:target.size/reference.size};
  });
  return {rounds};
}
// Full marks for an exact ratio, none once the guess is off by a factor of four.
export const scaleScore=(guess,actual)=>guess>0&&actual>0?Math.max(0,Math.round(100*(1-Math.abs(Math.log(guess/actual))/Math.log(4)))):0;
export const ratioOf=v=>LIMIT_RATIO**v;
const total=(p,s)=>s.guesses.reduce((n,v,i)=>n+scaleScore(ratioOf(v),p.rounds[i].ratio),0);
export const scaleInitial=()=>({version:2,status:'playing',round:0,guesses:[],value:0,seen:false,score:0});
export function scaleState(p,raw){
  const fresh=scaleInitial(),ok=v=>typeof v==='number'&&v>=-1&&v<=1;
  if(raw?.version!==2||!Array.isArray(raw.guesses)||raw.guesses.length>5||!raw.guesses.every(ok))return fresh;
  const seen=raw.seen===true&&raw.guesses.length>0,round=raw.guesses.length-(seen?1:0),s={...fresh,guesses:raw.guesses.slice(),seen,round,value:ok(raw.value)?raw.value:0};
  s.score=total(p,s);if(round===5)s.status='won';return s;
}
export function scaleAct(p,s,act){
  if(s.status!=='playing')return false;
  if(act==='lock'&&!s.seen&&s.round<5){s.guesses.push(s.value);s.seen=true;s.score=total(p,s);return true}
  if(act==='next'&&s.seen){s.seen=false;s.round++;s.value=0;if(s.round===5)s.status='won';return true}
  return false;
}
// Photos stay readable: the small side never drops under its floor. The bars below keep the true ratio.
export function frames(a,b,ratio,box){
  const wide=x=>x.measure==='height'?x.photo.width/x.photo.height:x.measure==='length'?x.photo.width/x.photo.height:1,floor=56;
  const along=a.measure==='height'?box.h:Math.min(box.w,box.h*1.35);
  let big=along;const small=r=>Math.max(floor,big/r);
  const span=ratio>=1?[small(ratio),big]:[big,small(1/ratio)];
  const size=(x,v)=>x.measure==='height'?{w:v*wide(x),h:v}:x.measure==='length'?{w:v,h:v/wide(x)}:{w:v,h:v};
  let out=[size(a,span[0]),size(b,span[1])];
  // Fit both frames: same factor for each, so the comparison is kept.
  const k=Math.min(1,...out.map(o=>Math.min(box.w/o.w,box.h/o.h)));
  out=out.map(o=>({w:Math.round(o.w*k),h:Math.round(o.h*k)}));
  return {a:out[0],b:out[1],limited:Math.max(ratio,1/ratio)>big/floor};
}
const T={
 en:{round:'Round',score:'Score',measure:{length:'length',height:'height',diameter:'diameter'},ask:(b,a)=>`Size up ${b} against ${a}`,times:'Your estimate',bigger:n=>`${n}× as big`,smaller:n=>`${n}× smaller`,same:'the same size',lock:'Lock estimate',next:'Next comparison',end:'See results',truth:'Actual ratio',yours:'Your estimate',limited:'Photos are kept readable; the bars show the true proportion.',bars:'Proportion',source:'Source',done:'Sizes compared today',km:'km',m:'m',points:'points',credit:'Photo credits',minus:'Smaller',plus:'Bigger'},
 tr:{round:'Tur',score:'Puan',measure:{length:'uzunluk',height:'yükseklik',diameter:'çap'},ask:(b,a)=>`${a} ile kıyasla: ${b} ne kadar büyük?`,times:'Tahminin',bigger:n=>`${n} kat büyük`,smaller:n=>`${n} kat küçük`,same:'aynı boyda',lock:'Tahmini kilitle',next:'Sonraki karşılaştırma',end:'Sonuçları gör',truth:'Gerçek oran',yours:'Tahminin',limited:'Fotoğraflar okunur boyutta tutulur; gerçek oranı çubuklar gösterir.',bars:'Oran',source:'Kaynak',done:'Bugün karşılaştırılan boyutlar',km:'km',m:'m',points:'puan',credit:'Fotoğraf kaynakları',minus:'Küçült',plus:'Büyüt'}
};
const cap=(x,l)=>x.charAt(0).toLocaleUpperCase(l)+x.slice(1);
const num=(v,l,d)=>v.toLocaleString(l==='tr'?'tr-TR':'en-US',{maximumFractionDigits:d});
export function ratioText(r,l){
  const t=T[l],n=Math.max(r,1/r);if(n<1.015)return t.same;
  const s=num(n,l,n<10?2:1);return r>1?t.bigger(s):t.smaller(s);
}
const sizeText=(x,l)=>`${num(x.size,l,x.unit==='km'?0:1)} ${T[l][x.unit]}`;
const photo=(x,cls)=>`<img class="${cls}" src="assets/daily-scale/${x.photo.file}" width="${x.photo.width}" height="${x.photo.height}" alt="" decoding="async">`;
const credit=(x,l)=>`<li>${esc(cap(x[l],l))} · <a href="${esc(x.photo.source)}" target="_blank" rel="noopener noreferrer">${esc(x.photo.creator)}, ${esc(x.photo.license)}</a></li>`;
const bars=(a,b,ratio,l)=>{const big=Math.max(1,ratio),w=v=>Math.max(.6,v/big*100).toFixed(2);return `<div class="scale-bars"><div><span>${esc(cap(a[l],l))}</span><i data-bar="a" style="width:${w(1)}%"></i></div><div><span>${esc(cap(b[l],l))}</span><i data-bar="b" style="width:${w(ratio)}%"></i></div></div>`};
export function scaleView(p,s,l){
  const t=T[l];
  if(s.status!=='playing')return `<div class="daily-e-number">${s.score}/500</div><h2>${t.done}</h2><ol class="scale-log">${p.rounds.map((r,i)=>`<li><b>${esc(cap(r.reference[l],l))} → ${esc(r.target[l])}</b><span>${t.truth}: ${esc(ratioText(r.ratio,l))} · ${t.yours}: ${esc(ratioText(ratioOf(s.guesses[i]),l))}</span><strong>${scaleScore(ratioOf(s.guesses[i]),r.ratio)} ${t.points}</strong></li>`).join('')}</ol>`;
  const r=p.rounds[s.round],{reference:a,target:b}=r,guess=ratioOf(s.value),shown=s.seen?r.ratio:guess,m=t.measure[a.measure];
  const card=(x,hidden)=>`<figcaption><b>${esc(cap(x[l],l))}</b><span>${m}: ${hidden?'?':sizeText(x,l)}</span></figcaption>`;
  return `<div class="daily-e-row between"><span class="daily-e-stat">${t.round} <strong>${s.round+1}/5</strong></span><span class="daily-e-stat">${t.score} <strong>${s.score}</strong></span></div>
  <h2>${esc(cap(t.ask(b[l],a[l]),l))}</h2>
  <div class="scale-stage" data-ratio="${shown}"><figure><div class="scale-slot">${photo(a,'scale-a')}</div>${card(a)}</figure><figure><div class="scale-slot">${photo(b,'scale-b')}</div>${card(b,!s.seen)}</figure></div>
  <p class="scale-limited daily-e-muted" hidden>${t.limited}</p>${bars(a,b,shown,l)}
  ${s.seen?`<div class="safari-answer" role="status"><strong>${t.truth}: ${esc(ratioText(r.ratio,l))}</strong><p>${t.yours}: ${esc(ratioText(ratioOf(s.guesses[s.round]),l))} · +${scaleScore(ratioOf(s.guesses[s.round]),r.ratio)} ${t.points}</p><p>${t.source}: ${[a,b].map(x=>`<a href="${esc(x.source)}" target="_blank" rel="noopener noreferrer">${esc(x[l])} (${esc(x.sourceName)})</a>`).join(' · ')}</p></div><div class="daily-e-row">${btn('next',s.round===4?t.end:t.next,{primary:true}).replace('<button','<button data-focus')}</div>`
  :`<label class="scale-label" for="scale-range">${t.times}: <output class="scale-ratio">${esc(ratioText(guess,l))}</output></label><div class="scale-control"><button type="button" class="daily-e-btn" data-act="minus" aria-label="${t.minus}">−</button><input id="scale-range" type="range" min="-1" max="1" step="0.005" value="${s.value}" aria-valuetext="${esc(ratioText(guess,l))}"><button type="button" class="daily-e-btn" data-act="plus" aria-label="${t.plus}">+</button></div><div class="daily-e-row">${btn('lock',t.lock,{primary:true})}</div>`}
  <details class="safari-credit"><summary>${t.credit}</summary><ul>${credit(a,l)}${credit(b,l)}</ul></details>`;
}
export const mountScale2=element=>mountKit(element,{id:'magnitude',title:{en:'Planet Scale',tr:'Gezegen Ölçeği'},
  help:{en:'From sea turtles to Jupiter: you know one size, estimate the other. Move the slider until the two look right, then lock it in. Five rounds, 100 points each.',tr:'Deniz kaplumbağasından Jüpiter’e: birinin boyutu belli, diğerini sen tahmin et. Kaydırıcıyı iki görsel doğru görünene kadar oynat, sonra kilitle. Beş tur, her biri 100 puan.'},
  key:day=>`collon-daily-e-v2:${day}:shared:magnitude`,make:makeScale,load:scaleState,view:scaleView,
  act:(p,s,act)=>{if(act==='minus'||act==='plus'){if(s.seen)return false;s.value=Math.max(-1,Math.min(1,Math.round((s.value+(act==='plus'?.02:-.02))*1000)/1000));return true}return scaleAct(p,s,act)},
  after:(el,p,s,{lang,save})=>{
    const stage=el.querySelector('.scale-stage');if(!stage)return null;const r=p.rounds[s.round],input=el.querySelector('#scale-range');
    const draw=()=>{
      const ratio=s.seen?r.ratio:ratioOf(s.value),gap=12,box={w:(stage.clientWidth-gap)/2,h:Math.min(260,Math.max(170,stage.clientWidth*.42))},f=frames(r.reference,r.target,ratio,box);
      stage.style.setProperty('--slot',Math.round(box.h)+'px');
      for(const k of ['a','b']){const i=el.querySelector('.scale-'+k);i.style.width=f[k].w+'px';i.style.height=f[k].h+'px'}
      el.querySelector('.scale-limited').hidden=!f.limited;const big=Math.max(1,ratio);
      el.querySelector('[data-bar=a]').style.width=Math.max(.6,100/big)+'%';el.querySelector('[data-bar=b]').style.width=Math.max(.6,ratio/big*100)+'%';
      if(input){const text=ratioText(ratio,lang);el.querySelector('.scale-ratio').textContent=text;input.setAttribute('aria-valuetext',text)}
    };
    if(input)input.oninput=()=>{s.value=Number(input.value);draw();save()};
    const watch=new ResizeObserver(draw);watch.observe(stage);draw();return ()=>watch.disconnect();
  }});
