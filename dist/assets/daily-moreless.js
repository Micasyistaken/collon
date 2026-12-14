import {dailyStorage} from './daily-storage.js';
import {active,comparisons,labels} from './daily-factory.js';
import {dailySample,utcDayKey} from './daily-core.js';
import {PLANETS,NASA_PLANET_SOURCE} from './daily-extra-e-engine.js';

const DISTANCE=[57.9,108.2,149.6,228.0,778.5,1432.0,2867.0,4515.0];
const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const locale=()=>window.collonI18n?.current()==='tr'?'tr':'en';
const key=day=>`collon-daily-moreless-v1:${day}:moreless`;
const fresh=()=>({round:0,answers:[]});

export function makeMoreLess(day){
  const metrics=[
    {id:'diameter',items:PLANETS.map(planet=>({...planet,value:planet.km})),unit:'km'},
    {id:'distance',items:PLANETS.map((planet,index)=>({...planet,value:DISTANCE[index]})),unit:'million-km'}
  ];
  const classic=metrics.flatMap(metric=>{
    const picks=dailySample(metric.items,day,`moreless-${metric.id}`,6);
    return picks.slice(1).map((right,index)=>({metric:metric.id,unit:metric.unit,left:picks[index],right,source:NASA_PLANET_SOURCE}));
  });
  const data=active(day);
  if(!data)return classic;
  const rounds=comparisons(day,data);
  const cycle=Math.floor(Date.parse(day)/86400000)%4;
  return cycle<2?[...classic.slice(cycle*5,cycle*5+5),...rounds.slice(5)]:rounds;
}

function readState(day){
  try{
    const state=JSON.parse(dailyStorage.getItem(key(day)));
    if(!state||!Number.isInteger(state.round)||state.round<0||state.round>10||!Array.isArray(state.answers)||state.answers.length>10||state.answers.length<state.round||state.answers.length>state.round+1)return fresh();
    if(!state.answers.every(answer=>answer&&['more','less'].includes(answer.choice)&&typeof answer.correct==='boolean'))return fresh();
    return state;
  }catch{return fresh()}
}

const COPY={
  en:{back:'All daily games',today:'Today’s challenge',title:'More or Less',lead:'Which planet has the larger number? Compare diameters and distances using sourced NASA data.',diameter:'Planet diameter',distance:'Distance from the Sun',unitKm:'km',unitMillion:'million km',question:'Will the next value be more or less?',more:'More',less:'Less',next:'Next comparison',results:'See results',correct:'Correct',incorrect:'Not quite',score:'Correct answers',done:'Today’s comparisons complete',newDay:'A new set of comparisons arrives at 00:00 UTC.',saved:'Progress is saved on this device.',source:'NASA Planetary Fact Sheet'},
  tr:{back:'Tüm günlük oyunlar',today:'Günün oyunu',title:'Daha mı fazla, daha mı az?',lead:'Hangi gezegenin değeri daha büyük? NASA verileriyle çapları ve Güneş’e uzaklıkları karşılaştır.',diameter:'Gezegen çapı',distance:'Güneş’e uzaklık',unitKm:'km',unitMillion:'milyon km',question:'Sıradaki değer daha fazla mı, daha az mı?',more:'Daha fazla',less:'Daha az',next:'Sonraki karşılaştırma',results:'Sonuçları gör',correct:'Doğru',incorrect:'Bu kez değil',score:'Doğru cevap',done:'Bugünün karşılaştırmaları tamamlandı',newDay:'Yeni karşılaştırmalar 00.00 UTC’de gelir.',saved:'İlerleme bu cihazda saklanır.',source:'NASA Gezegen Bilgi Tablosu'}
};

export function mountMoreLess(id,element){
  if(id!=='moreless')throw Error(`Unknown daily game: ${id}`);
  let day=utcDayKey(),rounds=makeMoreLess(day),state=readState(day),disposed=false;
  const save=()=>{try{dailyStorage.setItem(key(day),JSON.stringify(state))}catch{}};
  const format=(round,value,language)=>`${Number(value).toLocaleString(language==='tr'?'tr-TR':'en-US',{maximumFractionDigits:1})} ${round.unit==='km'?COPY[language].unitKm:COPY[language].unitMillion}`;
  const render=()=>{
    if(disposed||!element.isConnected)return;
    const language=locale(),t=COPY[language],finished=state.round>=rounds.length,round=rounds[state.round],answer=state.answers[state.round];
    element.dataset.dailyStatus=finished?'completed':'playing';const count=state.answers.filter(item=>item.correct).length;
    const tr=language==='tr',label=round?.year&&labels[round.metric];
    const heading=label?label[+tr]+' · '+round.year:round?.metric==='diameter'?t.diameter:t.distance;
    const intro=active(day)?(tr?'Ülke ve gezegen verilerini karşılaştır. Her turda ölçüte dikkat et.':'Compare countries and planets. Check the measure in each round.'):t.lead;
    const card=(item,hidden=false)=>{
      const art=label?`<span class="daily-ml-code" aria-hidden="true">${item.code}</span>`:`<span class="daily-ml-planet planet-${item.en.toLowerCase()}" aria-hidden="true"></span>`;
      const value=label?item.value.toLocaleString(tr?'tr-TR':'en-US',{maximumFractionDigits:1})+' '+label[tr?3:2]:format(round,item.value,language);
      return `<div class="daily-ml-card${hidden?' is-hidden':''}"><span class="daily-ml-name">${escapeHtml(item[language])}</span>${art}<strong>${hidden?'?':escapeHtml(value)}</strong></div>`;
    };
    element.innerHTML=`<div class="daily-ml-shell"><a class="daily-ml-back" href="#/gunluk">← ${t.back}</a><header class="daily-ml-head"><span>${t.today} · ${day}</span><h1>${t.title}</h1><p>${intro}</p></header><div class="daily-ml-panel">${finished?`<div class="daily-ml-result" role="status"><span>${t.done}</span><strong>${count} / ${rounds.length}</strong><div>${state.answers.map(a=>a.correct?'✓':'×').join(' ')}</div><p>${t.newDay}</p><a class="daily-ml-link" href="#/gunluk">${t.back} →</a></div>`:`<div class="daily-ml-progress"><span>${state.round+1} / ${rounds.length}</span><span>${t.score}: ${count}</span></div><div class="daily-ml-track"><i style="width:${state.answers.length/rounds.length*100}%"></i></div><h2>${escapeHtml(heading)}</h2><p class="daily-ml-question">${t.question}</p><div class="daily-ml-pair">${card(round.left)}${card(round.right,!answer)}</div>${answer?`<div class="daily-ml-feedback" role="status"><strong>${answer.correct?'✓ '+t.correct:'× '+t.incorrect} · ${round.right.value>round.left.value?t.more:t.less}</strong><a href="${round.source}" target="_blank" rel="noopener noreferrer">${label?'World Bank · WDI · CC BY 4.0':t.source} ↗</a></div><button type="button" class="daily-ml-action" data-ml-next>${state.round===rounds.length-1?t.results:t.next}</button>`:`<div class="daily-ml-actions"><button type="button" data-ml-choice="more">${t.more} ↑</button><button type="button" data-ml-choice="less">${t.less} ↓</button></div>`}`}</div><p class="daily-ml-foot">${t.saved} ${t.newDay}</p></div>`;
  };
  const onClick=event=>{
    const choice=event.target.closest('[data-ml-choice]')?.dataset.mlChoice;
    if(choice&&state.round<rounds.length&&!state.answers[state.round]){
      const round=rounds[state.round];state.answers.push({choice,correct:choice===(round.right.value>round.left.value?'more':'less')});save();render();element.querySelector('[data-ml-next]')?.focus({preventScroll:true});return;
    }
    if(event.target.closest('[data-ml-next]')&&state.answers[state.round]){state.round++;save();render();element.querySelector('[data-ml-choice]')?.focus({preventScroll:true})}
  };
  const onLanguage=()=>render();
  const timer=setInterval(()=>{const current=utcDayKey();if(current!==day){day=current;rounds=makeMoreLess(day);state=readState(day);render()}},30000);
  element.addEventListener('click',onClick);window.addEventListener('collon:languagechange',onLanguage);render();
  return()=>{disposed=true;clearInterval(timer);element.removeEventListener('click',onClick);window.removeEventListener('collon:languagechange',onLanguage)};
}
