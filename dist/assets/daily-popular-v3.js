// More or Less, third edition: is the next thing more popular, or less? Also the smaller population version.
import {popular} from './daily-popular.js';
import {popularAll} from './daily-popular-all-time.js';
import {active} from './daily-factory.js';
import {rested} from './daily-deck.js?v=20261216';
import {mountKit,esc,btn,V3_START} from './daily-kit.js?v=20261217a';
export const ROUNDS=10;
const ratio=(a,b)=>Math.max(a.value,b.value)/Math.max(1,Math.min(a.value,b.value));
/** From this UTC day on, popularity is all views since July 2015. Earlier days keep the twelve-month figures they were played with. */
export const ALL_TIME_START='2026-12-18';
export const popularSet=day=>day<ALL_TIME_START?popular:popularAll;
let before;
/** Eleven things in a chain. Neighbours come from different worlds and are never too close to call. */
export function makePopular(day){
  const data=popularSet(day),all=data===popularAll;
  // What the last twelve-month boards showed rests for its thirty days too.
  if(all&&!before){before=new Map();for(let t=Date.parse(V3_START);t<Date.parse(ALL_TIME_START);t+=864e5)for(const x of makePopular(new Date(t).toISOString().slice(0,10)).chain)before.set(x.page,t)}
  const chain=rested(data.items,day,all?'popularAll':'popular3',ROUNDS+1,(order,today)=>{
    if(all)order=order.filter(x=>!(Date.parse(today)-before.get(x.page)<30*864e5));
    const out=[],count={};
    while(out.length<=ROUNDS){const last=out.at(-1),next=order.find(x=>!out.includes(x)&&(count[x.kind]||0)<2&&(!last||x.kind!==last.kind&&ratio(x,last)>=1.25))||order.find(x=>!out.includes(x)&&ratio(x,last)>=1.25);count[next.kind]=(count[next.kind]||0)+1;out.push(next)}
    return out;
  },all?ALL_TIME_START:V3_START);
  return {day,chain,data};
}
let lands;
export function makePopulation(day){
  const data=active(day);lands??=data.series['SP.POP.TOTL'].filter(([c,v])=>data.names[c]&&Number(v)>=1e6).map(([code,v])=>({kind:code,en:data.names[code].en,tr:data.names[code].tr,value:Number(v)}));
  const chain=rested(lands,day,'population3',ROUNDS+1,order=>{const out=[];while(out.length<=ROUNDS)out.push(order.find(x=>!out.includes(x)&&(!out.length||ratio(x,out.at(-1))>=1.15)));return out},'2026-12-16');
  return {day,chain,year:data.year};
}
export const popularInitial=()=>({version:3,status:'playing',moved:false,answers:[],seen:false});
export const isRight=(p,s,i)=>(p.chain[i+1].value>p.chain[i].value)===(s.answers[i]===1);
const settle=(p,s)=>{if(s.answers.length===ROUNDS&&!s.seen){const n=s.answers.filter((_,i)=>isRight(p,s,i)).length;s.status='completed';s.result={display:n+'/'+ROUNDS,perfect:n===ROUNDS}}return s};
export function loadPopular(p,raw){
  const s=popularInitial();if(raw?.version!==3||!Array.isArray(raw.answers)||raw.answers.length>ROUNDS||!raw.answers.every(a=>a===0||a===1))return s;
  s.answers=raw.answers;s.seen=raw.seen===true&&s.answers.length>0;s.moved=s.answers.length>0;return settle(p,s);
}
export function playPopular(p,s,act){
  if(s.status!=='playing')return false;
  if(act==='next'&&s.seen){s.seen=false;settle(p,s);return true}
  if((act==='more'||act==='less')&&!s.seen){s.answers.push(act==='more'?1:0);s.seen=true;s.moved=true;return true}
  return false;
}
const KIND={food:['Food and drink','Yiyecek içecek'],person:['Person','Kişi'],game:['Game','Oyun'],film:['Film and TV','Film ve dizi'],brand:['Brand','Marka'],animal:['Animal','Hayvan'],place:['Place','Yer'],object:['Object','Nesne'],science:['Science and nature','Bilim ve doğa'],culture:['Culture','Kültür']};
const ICON={food:'M4 10h16a8 8 0 0 1-16 0zM9 6c0-2 2-1 2-3M14 6c0-2 2-1 2-3M7 21h10',person:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-5 3.500-7 8-7s8 2 8 7',game:'M7 7h10a5 5 0 0 1 5 5.500c0 4-3 6-5 3l-1-1.500H8L7 15.500c-2 3-5 1-5-3A5 5 0 0 1 7 7zM7 9.500v3M5.500 11h3M16 11h.01M18 10h.01',film:'M4 8h16v12H4zM4 8l2-4 14 0-2 4M10 4L8 8M15 4l-2 4',brand:'M4 4h8l8 8-8 8-8-8zM8 8h.01',animal:'M12 12c3 0 5 3 5 5s-2 3-5 3-5-1-5-3 2-5 5-5zM6 11a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4zM18 11a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4zM10 7a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4zM14.500 7a1.500 2 0 1 0 0-4 1.500 2 0 0 0 0 4z',place:'M12 21c-5-6-7-9-7-12a7 7 0 0 1 14 0c0 3-2 6-7 12zM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',object:'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',science:'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8',culture:'M12 3l2.600 5.600 6.100.700-4.500 4.200 1.200 6L12 16.500 6.600 19.500l1.200-6L3.300 9.300l6.100-.700z'};
const T={
 en:{is:'Is this one',more:'More popular',less:'Less popular',bigger:'More people',smaller:'Fewer people',next:'Next',end:'See the result',yes:'Correct',no:'Not this time',round:n=>`${n} / 10`,score:n=>`${n} correct`,views:'views',people:'people',done:n=>`${n} out of 10`,chain:'Today’s chain',times:(a,b,x)=>`${a} gets ${x} times as many views as ${b}.`,timesP:(a,b,x)=>`${a} has ${x} times as many people as ${b}.`,source:'See the source',pages:'all language editions'},
 tr:{is:'Peki bu',more:'Daha popüler',less:'Daha az popüler',bigger:'Daha kalabalık',smaller:'Daha az nüfuslu',next:'Sıradaki',end:'Sonucu gör',yes:'Doğru',no:'Bu kez olmadı',round:n=>`${n} / 10`,score:n=>`${n} doğru`,views:'görüntülenme',people:'kişi',done:n=>`10 üzerinden ${n}`,chain:'Bugünün zinciri',times:(a,b,x)=>`${a}, şununkinin ${x} katı görüntüleniyor: ${b}.`,timesP:(a,b,x)=>`${a}, şununkinin ${x} katı nüfusa sahip: ${b}.`,source:'Kaynağı gör',pages:'bütün dil sürümleri'}
};
const link=(x,data,l='en')=>'https://pageviews.wmcloud.org/?project='+l+'.wikipedia.org&platform=all-access&agent=user&redirects=0&start='+data.from+'&end='+data.to+'&pages='+encodeURIComponent((l==='tr'?x.trPage:x.page).replaceAll(' ','_'));
const mount=o=>element=>{
  const last=new WeakMap();
  return mountKit(element,{id:o.id,title:o.title,help:o.help,key:o.key,make:o.make,load:loadPopular,act:playPopular,
    keys:(p,s,e)=>s.seen?null:{ArrowUp:'more',ArrowDown:'less'}[e.key]||null,
    view:(p,s,l)=>{
      const t=T[l],n=l==='tr'?1:0,num=x=>x.toLocaleString(l==='tr'?'tr-TR':'en-US'),unit=o.people?t.people:t.views,good=s.answers.filter((_,i)=>isRight(p,s,i)).length;
      const head=x=>o.people?`<img class="pop-flag" alt="" src="assets/daily-flags/${x.kind.toLowerCase()}.svg">`:`<span class="pop3-kind"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[x.kind]}"/></svg>${KIND[x.kind][n]}</span>`,note=`<p class="pop3-note">${o.note(p)[n]}${o.people?` <a href="https://data.worldbank.org/indicator/SP.POP.TOTL" target="_blank" rel="noopener noreferrer">${t.source}</a>`:''}</p>`;
      const dots=`<ol class="pop3-dots" aria-hidden="true">${Array.from({length:ROUNDS},(_,i)=>`<li class="${i<s.answers.length?isRight(p,s,i)?'is-ok':'is-no':''}"></li>`).join('')}</ol>`;
      if(s.status!=='playing'){const top=Math.max(...p.chain.map(x=>x.value));return `<div class="v3-result ${good===ROUNDS?'won':''}" role="status"><strong>${t.done(good)}</strong></div>${dots}<h2 class="pop3-h">${t.chain}</h2><ol class="pop3-chain">${p.chain.map((x,i)=>`<li><span>${i?isRight(p,s,i-1)?'✓ ':'× ':''}${esc(x[l])}${o.people?'':`<small>${['en',...(x.trPage?['tr']:[])].map(k=>`<a href="${esc(link(x,p.data,k))}" target="_blank" rel="noopener noreferrer" aria-label="${esc(x[l])}: ${t.source} (${k})">${k.toUpperCase()}</a>`).join('')}${x.id?`<a href="https://www.wikidata.org/wiki/${x.id}#sitelinks-wikipedia" target="_blank" rel="noopener noreferrer" aria-label="${esc(x[l])}: ${t.pages}">Wikidata</a>`:''}</small>`}</span><b>${num(x.value)}</b><i style="--w:${Math.max(.5,x.value/top*100)}%"></i></li>`).join('')}</ol>${note}`}
      const i=s.seen?s.answers.length-1:s.answers.length,a=p.chain[i],b=p.chain[i+1],ok=s.seen&&isRight(p,s,i),big=a.value>b.value?a:b,small=big===a?b:a,times=(big.value/small.value).toLocaleString(l==='tr'?'tr-TR':'en-US',{maximumFractionDigits:big.value/small.value<10?1:0}),top=Math.max(a.value,b.value);
      return `<div class="v3-line"><strong>${t.round(i+1)}</strong>${dots}<span>${t.score(good)}</span></div><div class="pop3"><section class="pop3-card is-known">${head(a)}<h2>${esc(a[l])}</h2><p class="pop3-value"><b>${num(a.value)}</b> ${unit}</p>${s.seen?`<i class="pop3-bar" style="--w:${a.value/top}"></i>`:''}</section>
      <section class="pop3-card is-asked${s.seen?ok?' is-ok':' is-no':''}">${head(b)}<h2>${esc(b[l])}</h2>${s.seen?`<p class="pop3-value"><b data-count="${b.value}">${num(b.value)}</b> ${unit}</p><i class="pop3-bar" style="--w:${b.value/top}"></i>`:`<div class="pop3-choice">${btn('more','▲ '+(o.people?t.bigger:t.more),{primary:true})}${btn('less','▼ '+(o.people?t.smaller:t.less),{primary:true})}</div>`}</section></div>
      ${s.seen?`<div class="pop3-told" role="status"><strong>${ok?'✓ '+t.yes:'× '+t.no}</strong><p>${(o.people?t.timesP:t.times)(esc(big[l]),esc(small[l]),times)}</p>${btn('next',s.answers.length===ROUNDS?t.end:t.next,{primary:true}).replace('data-act="next"','data-act="next" data-focus')}</div>`:''}${note}`;
    },
    after:(el,p,s,api)=>{
      const b=el.querySelector('[data-count]');if(!b||last.get(s)===s.answers.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;last.set(s,s.answers.length);
      const to=Number(b.dataset.count),text=b.textContent,from=performance.now();let frame;const step=now=>{const k=Math.min(1,(now-from)/650);b.textContent=k===1?text:Math.round(to*(1-(1-k)**3)).toLocaleString(api.lang==='tr'?'tr-TR':'en-US');if(k<1)frame=requestAnimationFrame(step)};frame=requestAnimationFrame(step);return ()=>cancelAnimationFrame(frame);
    }});
};
const month=(iso,l)=>new Date(iso+'T00:00:00Z').toLocaleDateString(l,{month:'long',year:'numeric',timeZone:'UTC'});
export const mountPopular3=mount({id:'moreless',make:makePopular,title:{en:'More or Less',tr:'Daha mı fazla, daha mı az?'},
  help:{en:'You see how popular the first one is. Is the next one more popular, or less?',tr:'İlkinin ne kadar popüler olduğunu görüyorsun. Sıradaki daha mı popüler, daha mı az?'},
  key:day=>`collon-daily-moreless-v3:${day}:shared:moreless`,
  note:p=>p.data===popularAll?[`Popularity: Wikipedia views since ${month(popularAll.from,'en-GB')} (${popularAll.langs.length} languages). Through ${month(popularAll.to,'en-GB')}.`,`Popülerlik: ${popularAll.from.slice(0,4)}'ten bu yana Wikipedia görüntülenmesi (${popularAll.langs.length} dil). ${month(popularAll.from,'tr-TR')} – ${month(popularAll.to,'tr-TR')}.`]:[`Popularity here means Wikipedia page views in the last 12 months (${month(popular.from,'en-GB')} to ${month(popular.to,'en-GB')}), English and Turkish editions together.`,`Popülerlik: son 12 ayda Wikipedia görüntülenmesi (${month(popular.from,'tr-TR')} – ${month(popular.to,'tr-TR')}), İngilizce ve Türkçe sürümlerin toplamı.`]});
export const mountPopulation=mount({id:'population',people:true,make:makePopulation,title:{en:'Population Check',tr:'Nüfus Karşılaştırma'},
  help:{en:'Does the next country have more people, or fewer?',tr:'Sıradaki ülkenin nüfusu daha mı fazla, daha mı az?'},
  key:day=>`collon-daily-c-v3:${day}:shared:population`,
  note:p=>[`Population in ${p.year}, World Bank (CC BY 4.0).`,`${p.year} nüfusu, Dünya Bankası (CC BY 4.0).`]});
