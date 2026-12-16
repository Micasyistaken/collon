import {dailyStorage} from './daily-storage.js';
import {estimates} from './daily-quality-v1.js';
import {utcDayKey,dailyIndex,dailySample} from './daily-core.js';
import {editorialRecipes,ingredientNames,verifiedEvents} from './daily-extra-a-data.js';
import {foodPhotos} from './daily-foods-data.js?v=20261216';
import {recipes,ingredientList} from './daily-recipes-data.js';
import {editionKey} from './daily-switch.js';
import {FOOD_START,recipePairs} from './daily-food-decks.js';

const IDS=new Set(['food-duel','perception','estimate','gradient','jar']);
const title={
  'food-duel':['Food Faceoff','Yemek Düellosu'],perception:['Perception Five','Beş Algı Oyunu'],
  estimate:['Estimate Three','Üç Tahmin'],gradient:['Gradient Order','Renk Sırası'],jar:['Count the Jar','Kavanozu Say']
};
const copy={
  en:{daily:'Today’s challenge',all:'All daily games',round:'Round',next:'Next round',results:'See results',done:'Completed',tomorrow:'A new puzzle starts at 00:00 UTC.',saved:'Progress saved in this browser.',correct:'Correct',wrong:'Not quite',score:'Score',start:'Start round',submit:'Submit',choose:'Choose',tryAgain:'Try again tomorrow',foodIntro:'Choose the dish with more distinct ingredients in Collon’s own editorial recipes. These are not public ratings or universal recipes.',foodMetric:'Collon recipe ingredient count',ingredients:'ingredients',recipe:'Recipe ingredients',perceptionIntro:'Five small tests of visual and timing judgement. Each round scores up to 100 points.',count:'Count',track:'Track',angle:'Angle',tempo:'Tempo',split:'Split',countHelp:'Study the dots before they disappear, then estimate how many you saw.',trackHelp:'Watch the moving marker. Predict where it would land on the lower line.',angleHelp:'Set the ray to the requested angle.',tempoHelp:'Follow four reference beats, then tap eight times at the same pace. Sound is optional.',sound:'Play sound',splitHelp:'Mark the requested fraction of the line.',dots:'How many dots?',landing:'Landing position',degrees:'degrees',tap:'Tap to the beat',taps:'taps',fraction:'from the left',right:'from the right',estimateIntro:'Make three numeric estimates about sourced historical events. Enter elapsed whole calendar years; we reveal the verified event year and your error ratio.',years:'Subtract the year of this event from today’s year',yearsUnit:'years',source:'Verified source',ratio:'error ratio',lower:'Lower is better. 1× is exact. ≈ means nearly.',gradientIntro:'Restore the color ramp. Select two bars to swap them, then check your order. You have three checks.',checks:'checks left',check:'Check order',positions:'bars in the right place',select:'Select bar',gradientWon:'Ramp restored',gradientLost:'No checks left',jarIntro:'Watch the objects fall into the jar. When they are hidden, estimate how many there were. Five rounds, fifteen seconds per guess.',jarGuess:'How many objects?',time:'Time left',seconds:'seconds',zero:'Time is up',invalid:'Enter a whole number above zero.',review:'Review answer'},
  tr:{daily:'Günün oyunu',all:'Tüm günlük oyunlar',round:'Tur',next:'Sonraki tur',results:'Sonuçları gör',done:'Tamamlandı',tomorrow:'Yeni bulmaca 00.00 UTC’de başlar.',saved:'İlerleme bu tarayıcıda saklanır.',correct:'Doğru',wrong:'Olmadı',score:'Puan',start:'Turu başlat',submit:'Gönder',choose:'Seç',tryAgain:'Yeni oyun için yarın gel',foodIntro:'Collon’un kendi editoryal tariflerinde daha fazla farklı malzeme içeren yemeği seç. Bunlar topluluk puanı veya evrensel tarif değildir.',foodMetric:'Collon tarifi malzeme sayısı',ingredients:'malzeme',recipe:'Tarif malzemeleri',perceptionIntro:'Görme ve zamanlama sezgini ölçen beş kısa deneme. Her tur en fazla 100 puan getirir.',count:'Say',track:'İzle',angle:'Açı',tempo:'Ritim',split:'Böl',countHelp:'Noktalar kaybolmadan incele, sonra kaç tane gördüğünü tahmin et.',trackHelp:'Hareket eden işareti izle. Alttaki çizgide nereye varacağını tahmin et.',angleHelp:'Çizgiyi istenen açıya getir.',tempoHelp:'Dört örnek vuruşu izle; aynı hızda sekiz kez dokun. Ses isteğe bağlıdır.',sound:'Ses çal',splitHelp:'Çizginin istenen kesrini işaretle.',dots:'Kaç nokta?',landing:'Varış konumu',degrees:'derece',tap:'Ritme dokun',taps:'dokunuş',fraction:'soldan itibaren',right:'sağdan itibaren',estimateIntro:'Kaynaklı tarihi olaylar için üç sayısal tahmin yap. Üzerinden geçen tam takvim yılını gir; doğrulanmış olay yılı ve hata oranı gösterilir.',years:'Bu olayın yılını bu yıldan çıkar:',yearsUnit:'yıl',source:'Doğrulanmış kaynak',ratio:'hata oranı',lower:'Düşük daha iyi. 1× tam isabet. ≈ işareti yaklaşık değeri gösterir.',gradientIntro:'Renk geçişini düzelt. İki çubuğu seçerek yerlerini değiştir, sonra sırayı kontrol et. Üç kontrol hakkın var.',checks:'kontrol hakkı',check:'Sırayı kontrol et',positions:'çubuk doğru yerde',select:'Çubuğu seç',gradientWon:'Renk sırası tamam',gradientLost:'Kontrol hakkın bitti',jarIntro:'Nesnelerin kavanoza düşüşünü izle. Gizlendiklerinde kaç tane olduklarını tahmin et. Beş tur, tahmin başına on beş saniye.',jarGuess:'Kaç nesne vardı?',time:'Kalan süre',seconds:'saniye',zero:'Süre doldu',invalid:'Sıfırdan büyük tam sayı gir.',review:'Cevabı gör'}
};
const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const locale=()=>window.collonI18n?.current()==='tr'?'tr':'en';
const storageKey=(id,day)=>editionKey(`collon-daily-a-${id==='gradient'?'v2':'v1'}:${day}:${id}`);

export function foodPairs(day){
  if(day>=FOOD_START)return recipePairs(recipes,day);
  const available=dailySample(editorialRecipes,day,'collon-recipes',editorialRecipes.length);
  const pairs=[];
  while(available.length>=2&&pairs.length<10){
    const left=available.shift();
    const index=available.findIndex(recipe=>recipe.ingredients.length!==left.ingredients.length);
    if(index<0)break;
    pairs.push([left,available.splice(index,1)[0]]);
  }
  return pairs;
}

export function perceptionTargets(day){
  return [
    {kind:'count',answer:35+dailyIndex(day,'perception-count',36)},
    {kind:'track',answer:15+dailyIndex(day,'perception-track',71)},
    {kind:'angle',answer:15+dailyIndex(day,'perception-angle',331)},
    {kind:'tempo',answer:500+dailyIndex(day,'perception-tempo',201)},
    {kind:'split',answer:15+dailyIndex(day,'perception-split',71),fromRight:dailyIndex(day,'perception-side',2)===1}
  ];
}

export function estimateSet(day){return dailySample(day<"2026-12-14"?verifiedEvents:estimates,day,'verified-event-estimates',3)}
export function scoreEstimate(guess,answer){
  if(!Number.isFinite(guess)||guess<=0||!Number.isFinite(answer)||answer<=0)return Infinity;
  return Math.max(guess/answer,answer/guess);
}
const ratioLabel=n=>n>1&&n<1.005?'≈1.00':n.toFixed(2);
export function jarPhase(now,deadline){
 if(!Number.isFinite(deadline)||deadline>now+17300)return 'idle';
 return now>=deadline?'expired':now<deadline-15000?'show':'answer';
}
export function gradientPuzzle(day,size=9){
  const order=dailySample(Array.from({length:size},(_,i)=>i),day,'gradient-order',size);
  if(order.every((value,index)=>value===index))[order[0],order[1]]=[order[1],order[0]];
  return order;
}
export function jarTargets(day){return dailySample(Array.from({length:46},(_,i)=>i+25),day,'jar-counts',5)}

function initialState(id,day){return id==='gradient'?{order:gradientPuzzle(day,11),lives:3,status:'playing',notice:''}:{round:0,results:[],notice:'',...(id==='food-duel'&&day>=FOOD_START?{version:2}:{})}}
function loadState(id,day){
  const fallback=initialState(id,day);
  try{
    const value=JSON.parse(dailyStorage.getItem(storageKey(id,day)));
    if(!value||typeof value!=='object')return fallback;
    if(id==='gradient'){
      if(!Array.isArray(value.order)||value.order.length!==11||new Set(value.order).size!==11||!value.order.every(x=>Number.isInteger(x)&&x>=0&&x<11)||!Number.isInteger(value.lives)||value.lives<0||value.lives>3||!['playing','won','lost'].includes(value.status))return fallback;
      return {...fallback,...value,notice:''};
    }
    const limit=id==='food-duel'?(day>=FOOD_START?5:10):id==='estimate'?3:5;
    if(!Array.isArray(value.results)||value.results.length<value.round||value.results.length>value.round+1||
      value.results.some(r=>!r||(id==='food-duel'?typeof r.correct!=='boolean':id==='estimate'?!Number.isFinite(r.ratio)||r.ratio<1:!Number.isFinite(r.points)||r.points<0||r.points>100)))return fallback;
    if(!Number.isInteger(value.round)||value.round<0||value.round>limit||!Array.isArray(value.results)||value.results.length>limit||value.results.some(row=>!row||typeof row!=='object'))return fallback;
    return {...fallback,...value,notice:''};
  }catch{return fallback}
}
function saveState(id,day,state){try{dailyStorage.setItem(storageKey(id,day),JSON.stringify(state))}catch{}}
const numeric=value=>Number.isInteger(value)&&value>0&&value<=1000000;

export function mountGroupA(id,element){
  if(!IDS.has(id))throw Error(`Unknown Group A game: ${id}`);
  let today=utcDayKey(),language=locale(),state=loadState(id,today),phase='idle',selected=-1,notice='',disposed=false;
  let timers=[],pulse=0,tapTimes=[],firstTap=0,tempoInterval=0,jarDeadline=0,audioContext=null,audioEnabled=false;
  const t=()=>copy[language];
  const save=()=>saveState(id,today,state);
  const schedule=(fn,delay)=>{const timer=setTimeout(fn,delay);timers.push(timer);return timer};
  const clear=()=>{timers.forEach(clearTimeout);timers=[];if(pulse){clearInterval(pulse);pulse=0}};
  const resetTransient=()=>{clear();audioContext?.close().catch(()=>{});audioContext=null;phase='idle';selected=-1;tapTimes=[];firstTap=0;jarDeadline=0};
  const issue=message=>`<p class="daily-notice" role="status">${esc(message)}</p>`;
  const header=()=>`<div class="daily-play-head"><div><span class="eyebrow">${t().daily} · ${today}</span><h1>${title[id][language==='tr'?1:0]}</h1><p>${esc(id==='food-duel'&&today>=FOOD_START?(language==='tr'?'İki tariften hangisinde daha fazla farklı malzeme var? Malzeme listeleri Wikibooks Yemek Kitabı’ndaki tariflerden gelir.':'Which of the two recipes lists more different ingredients? The lists come from the Wikibooks Cookbook.'):t()[{ 'food-duel':'foodIntro',perception:'perceptionIntro',estimate:'estimateIntro',gradient:'gradientIntro',jar:'jarIntro'}[id]])}</p></div><a class="btn out" href="#/gunluk">← ${t().all}</a></div>`;
  const progress=(step,total)=>`<div class="daily-game-progress"><span>${t().round} ${Math.min(step,total)} / ${total}</span><div class="daily-progress-track"><i style="width:${Math.min(100,step/total*100)}%"></i></div></div>`;
  const shell=content=>{element.innerHTML=`<div class="daily-play daily-a">${header()}${content}<p class="daily-fineprint">${t().saved} · ${t().tomorrow}</p></div>`};
  const finish=value=>`<div class="daily-finish" role="status"><span>${t().done}</span><strong>${esc(value)}</strong><p>${t().tryAgain}</p><a class="btn pri" href="#/gunluk">${t().all}</a></div>`;
  const next=limit=>{state.round++;state.notice='';resetTransient();save();render()};
  const bindNext=()=>element.querySelector('.a-next')?.addEventListener('click',next);
  const feedback=(body,nextLabel=t().next)=>`<div class="daily-feedback">${body}</div><button class="btn pri a-next" type="button">${nextLabel}</button>`;

  function renderFood(){
    const pairs=foodPairs(today),max=pairs.length;
    if(state.round>=max){const wins=state.results.filter(row=>row.correct).length;shell(`${progress(max,max)}<section class="daily-puzzle a-food">${finish(`${wins} / ${max}`)}</section>`);return}
    const [a,b]=pairs[state.round],result=state.results[state.round];
    const deck=today>=FOOD_START,photoOf=recipe=>deck?recipe.photo:foodPhotos[recipe.en],folder=deck?'assets/daily-recipes/':'assets/daily-foods/';
    const names=recipe=>recipe.ingredients.map(key=>(deck?ingredientList:ingredientNames)[key][language==='tr'?1:0]).sort((x,y)=>x.localeCompare(y,language));
    const more=a.ingredients.length>b.ingredients.length?0:1;
    const dish=(recipe,side)=>{const photo=photoOf(recipe);return `<button type="button" class="a-food-choice${result&&result.pick===side?' picked':''}${result&&side===more?' is-more':''}" data-side="${side}" ${result?'disabled':''}><img src="${folder}${photo.file}" width="${photo.width}" height="${photo.height}" alt="" decoding="async"><strong>${esc(recipe[language])}</strong><small>${result?`${result.pick===side?(result.correct?'✓ ':'× '):''}${recipe.ingredients.length} ${t().ingredients}`:t().choose}</small></button>`};
    const list=recipe=>`<div class="a-food-list"><h3>${esc(recipe[language])} <span>${recipe.ingredients.length}</span></h3><ul>${names(recipe).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${deck?`<a class="a-food-source" href="${esc(recipe.recipe)}" target="_blank" rel="noopener noreferrer">${language==='tr'?'Tarif':'Recipe'}: Wikibooks, CC BY-SA 4.0 ↗</a>`:''}</div>`;
    const credit=[a,b].map(recipe=>{const photo=photoOf(recipe);return `<a href="${esc(photo.source)}" target="_blank" rel="noopener noreferrer">${esc(recipe[language])}: ${esc(photo.creator)}, ${esc(photo.license)}</a>`}).join(' · ');
    const reveal=result?`<div class="a-food-reveal" role="status"><p><b>${result.correct?t().correct:t().wrong}.</b> ${language==='tr'?`Daha fazla malzeme: ${esc([a,b][more].tr)}.`:`More ingredients: ${esc([a,b][more].en)}.`}</p><div class="a-food-lists">${list(a)}${list(b)}</div></div><button class="btn pri a-next" type="button">${state.round===max-1?t().results:t().next}</button>`:'';
    shell(`${progress(state.round+1,max)}<section class="daily-puzzle a-food"><h2 class="a-food-ask">${language==='tr'?'Hangi tarifte daha fazla malzeme var?':'Which recipe has more ingredients?'}</h2><div class="a-food-options">${dish(a,0)}${dish(b,1)}</div>${reveal}<p class="a-food-credit">${language==='tr'?'Fotoğraflar temsilidir.':'Photos are illustrative.'} ${credit}</p></section>`);
    const upcoming=pairs[state.round+1];if(upcoming)upcoming.forEach(recipe=>{new Image().src=folder+photoOf(recipe).file});
    element.querySelectorAll('[data-side]').forEach(button=>button.addEventListener('click',()=>{if(result)return;const pick=Number(button.dataset.side),correct=pick===(a.ingredients.length>b.ingredients.length?0:1);state.results[state.round]={pick,correct};save();render();element.querySelector('.a-next')?.focus({preventScroll:true})}));
    bindNext();
  }

  function renderEstimate(){
    const items=estimateSet(today),max=items.length;
    if(state.round>=max){const avg=state.results.reduce((sum,row)=>sum+row.ratio,0)/max;shell(`${progress(max,max)}<section class="daily-puzzle a-estimate">${finish(`${ratioLabel(avg)}×`)}</section>`);return}
    const event=items[state.round],answer=Number(today.slice(0,4))-event.year,result=state.results[state.round];
    const reveal=result?feedback(`<b>${ratioLabel(result.ratio)}× ${t().ratio}</b><span>${answer} ${t().yearsUnit} · ${event.year}<br>${language==='tr'?'Tahminin':'Your estimate'} · ${esc(result.guess)} (${result.guess-answer>0?'+':''}${result.guess-answer})<br><a href="${esc(event.source)}" target="_blank" rel="noopener noreferrer">${t().source} ↗</a></span>`,state.round===max-1?t().results:t().next):`<form class="a-answer-form"><label for="a-number">${t().yearsUnit}</label><input id="a-number" type="number" min="1" max="1000000" step="1" inputmode="numeric" required><button class="btn pri" type="submit">${t().submit}</button></form>${state.notice?issue(state.notice):''}`;
    shell(`${progress(state.round+1,max)}<section class="daily-puzzle a-estimate"><span class="daily-kicker">${t().lower}</span><div class="a-era"><span>${result?event.year:'?'}</span><i></i><span>${today.slice(0,4)}</span></div><h2>${t().years} <em>${esc(event[language])}</em></h2>${reveal}</section>`);
    element.querySelector('form')?.addEventListener('submit',eventSubmit=>{eventSubmit.preventDefault();const guess=Number(element.querySelector('#a-number').value);if(!numeric(guess)){state.notice=t().invalid;render();return}state.results[state.round]={guess,ratio:scoreEstimate(guess,answer)};state.notice='';save();render()});
    bindNext();
  }

  function renderGradient(){
    const order=state.order,solved=state.status==='won',lost=state.status==='lost';
    const hue=today<'2026-12-15'?205+dailyIndex(today,'gradient-hue',30):dailyIndex(today,'gradient-hue',360),sat=62+dailyIndex(today,'gradient-saturation',18),light=36+dailyIndex(today,'gradient-lightness',10);
    const swatch=index=>`hsl(${hue-index*6} ${sat}% ${Math.min(78,light+index*3.3)}%)`;
    const bars=order.map((index,slot)=>`<button type="button" class="a-gradient-bar${selected===slot?' is-selected':''}" style="background:${swatch(index)}" data-slot="${slot}" aria-label="${t().select} ${slot+1}, ${swatch(index)}" aria-pressed="${selected===slot}" ${solved||lost?'disabled':''}></button>`).join('');
    const solution=lost?`<div class="a-gradient-solution"><span>${t().review}</span><div>${Array.from({length:11},(_,i)=>`<i style="background:${swatch(i)}"></i>`).join('')}</div></div>`:'';
    shell(`<section class="daily-puzzle a-gradient"><p class="a-subtle">${state.lives} ${t().checks}</p><div class="a-endpoints"><span style="--stop:${swatch(0)}">${language==='tr'?'Başlangıç':'Start'}</span><span style="--stop:${swatch(10)}">${language==='tr'?'Bitiş':'End'}</span></div><div class="a-gradient-bars" role="group" aria-label="${t().gradientIntro}">${bars}</div>${state.notice?issue(state.notice):''}${solved||lost?finish(solved?t().gradientWon:t().gradientLost):`<button type="button" class="btn pri a-gradient-check">${t().check}</button>`}${solution}</section>`);
    element.querySelectorAll('[data-slot]').forEach(button=>button.addEventListener('click',()=>{const slot=Number(button.dataset.slot);
      const refresh=()=>{render();element.querySelectorAll('[data-slot]')[slot]?.focus({preventScroll:true})};
      if(selected<0){selected=slot;refresh();return}if(selected!==slot){[state.order[selected],state.order[slot]]=[state.order[slot],state.order[selected]];state.notice='';save()}selected=-1;refresh()}));
    element.querySelector('.a-gradient-check')?.addEventListener('click',()=>{const correct=state.order.filter((index,slot)=>index===slot).length;if(correct===11){state.status='won';state.notice=t().gradientWon}else{state.lives--;state.status=state.lives===0?'lost':'playing';state.notice=`${correct} / 11 ${t().positions}`}save();render()});
  }

  function scorePerception(kind,value,target){
    const difference=kind==='angle'?Math.min(Math.abs(value-target.answer),360-Math.abs(value-target.answer)):Math.abs(value-target.answer);
    const tolerance={count:target.answer*.4,track:35,angle:45,tempo:160,split:22}[kind];
    return Math.max(0,Math.round(100*(1-difference/tolerance)));
  }
  function renderPerception(){
    const targets=perceptionTargets(today),max=5;
    if(state.round>=max){const avg=Math.round(state.results.reduce((sum,row)=>sum+row.points,0)/max);shell(`${progress(max,max)}<section class="daily-puzzle a-perception">${finish(`${avg} / 100`)}</section>`);return}
    const target=targets[state.round],result=state.results[state.round],kind=target.kind;
    const kindLabel=t()[kind],help=t()[`${kind}Help`];
    let play='';
    if(result){play=feedback(`<b>${result.points} / 100</b><span>${t().review}: ${kind==='tempo'?`${target.answer} ms`:kind==='angle'?`${target.answer}°`:kind==='count'?target.answer:`${kind==='split'&&target.fromRight?100-target.answer:target.answer}%`}</span>`,state.round===4?t().results:t().next)}
    else if(kind==='count'){
      const dots=dailySample(Array.from({length:100},(_,i)=>i),today,'perception-dots',target.answer).map(n=>`<i style="left:${7+(n%10)*9}%;top:${8+Math.floor(n/10)*9}%"></i>`).join('');
      play=`${phase==='show'?`<div class="a-dotfield" aria-hidden="true">${dots}</div>`:''}${phase==='answer'?numberForm(t().dots):phase==='idle'?`<button class="btn pri a-start">${t().start}</button>`:''}`;
    }else if(kind==='track'){
      play=`${phase==='show'?`<div class="a-track-field" aria-hidden="true"><i style="--end:${target.answer}%"></i><span></span></div>`:''}${phase==='answer'?rangeForm(t().landing,0,100):phase==='idle'?`<button class="btn pri a-start">${t().start}</button>`:''}`;
    }else if(kind==='angle'){
      play=`<div class="a-angle-demo" role="img" aria-label="${language==='tr'?'Açı çizgisi':'Angle ray'}"><span class="a-angle-guess" style="transform:rotate(-50deg)"></span></div>${rangeForm(`${target.answer}°`,0,359)}`;
    }else if(kind==='tempo'){
      play=`<div class="a-tempo"><span class="a-tempo-pulse${phase==='show'?' is-beating':''}" aria-hidden="true">${phase==='show'?'1':'♪'}</span><p>${phase==='answer'?`${tapTimes.length} / 8 ${t().taps}`:''}</p>${phase==='idle'?`<label class="a-sound"><input type="checkbox" id="a-sound"> ${t().sound}</label><button class="btn pri a-start">${t().start}</button>`:phase==='answer'?`<button class="btn pri a-tap">${t().tap}</button>`:''}</div>`;
    }else{
      play=`<div class="a-split-demo${target.fromRight?' is-right':''}" role="img" aria-label="${language==='tr'?'Seçilen oran çizgisi':'Selected fraction line'}"><span style="width:50%"></span></div>${rangeForm(`${target.fromRight?100-target.answer:target.answer}% ${target.fromRight?t().right:t().fraction}`,0,100)}`;
    }
    shell(`${progress(state.round+1,max)}<section class="daily-puzzle a-perception" data-task="${kind}"><ol class="a-sequence">${targets.map((v,i)=>`<li${i===state.round?' aria-current="step"':''}>${t()[v.kind]}</li>`).join('')}</ol><span class="daily-kicker">${kindLabel}</span><p>${help}</p>${play}${state.notice?issue(state.notice):''}</section>`);
    bindNext();
    element.querySelector('.a-start')?.addEventListener('click',()=>{
      audioEnabled=kind==='tempo'&&Boolean(element.querySelector('#a-sound')?.checked);
      if(audioEnabled)try{audioContext=new (window.AudioContext||window.webkitAudioContext)()}catch{audioEnabled=false}
      phase='show';tapTimes=[];render();
      if(kind==='count'||kind==='track')schedule(()=>{phase='answer';render()},1900);
      if(kind==='tempo')startTempo(target.answer);
    });
    element.querySelector('form')?.addEventListener('submit',event=>{event.preventDefault();const input=element.querySelector('input'),guess=Number(input.value);if(!Number.isFinite(guess)||guess<0||guess>1000000){state.notice=t().invalid;render();return}const actual=kind==='split'&&target.fromRight?100-guess:guess;completePerception(kind,actual,target)});
    element.querySelector('#a-range')?.addEventListener('input',event=>{element.querySelector('output').textContent=event.target.value;if(kind==='angle')element.querySelector('.a-angle-guess').style.transform=`rotate(-${event.target.value}deg)`;if(kind==='split')element.querySelector('.a-split-demo span').style.width=`${event.target.value}%`});
    element.querySelector('.a-tap')?.addEventListener('click',()=>{tapTimes.push(performance.now());if(tapTimes.length===8){const errors=tapTimes.map((time,index)=>Math.abs(time-(firstTap+index*tempoInterval)));const mae=errors.reduce((a,b)=>a+b,0)/8;completePerception('tempo',target.answer+mae,target)}else element.querySelector('.a-tempo p').textContent=tapTimes.length+' / 8 '+t().taps});
  }
  function numberForm(label){return `<form class="a-answer-form"><label for="a-number">${label}</label><input id="a-number" type="number" min="0" max="1000000" step="1" inputmode="numeric" required><button class="btn pri" type="submit">${t().submit}</button></form>`}
  function rangeForm(label,min,max){return `<form class="a-range-form"><label for="a-range">${label}</label><input id="a-range" type="range" min="${min}" max="${max}" value="50"><output>50</output><button class="btn pri" type="submit">${t().submit}</button></form>`}
  function completePerception(kind,value,target){const points=scorePerception(kind,value,target);state.results[state.round]={value,points};state.notice='';clear();phase='idle';save();render()}
  function startTempo(interval){
    tempoInterval=interval;
    const started=performance.now();firstTap=started+4*interval;
    for(let i=0;i<4;i++)schedule(()=>{const pulseNode=element.querySelector('.a-tempo-pulse');if(pulseNode){pulseNode.textContent=String(i+1);pulseNode.classList.add('is-active');schedule(()=>pulseNode.classList.remove('is-active'),150)}if(audioEnabled&&audioContext){const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();oscillator.type='sine';oscillator.frequency.value=660;gain.gain.setValueAtTime(.08,audioContext.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.08);oscillator.connect(gain).connect(audioContext.destination);oscillator.start();oscillator.stop(audioContext.currentTime+.09)}},i*interval);
    schedule(()=>{phase='answer';render()},3*interval+180);
  }

  function renderJar(){
    const counts=jarTargets(today),max=5;
    if(state.round>=max){const avg=Math.round(state.results.reduce((sum,row)=>sum+row.points,0)/max);shell(`${progress(max,max)}<section class="daily-puzzle a-jar">${finish(`${avg} / 100`)}</section>`);return}
    const answer=counts[state.round],result=state.results[state.round];
    if(!result&&jarPhase(Date.now(),state.deadline)==='expired'){completeJar(0);return}
    const dots=dailySample(Array.from({length:100},(_,i)=>i),today,`jar-layout-${state.round}`,answer).map((n,i)=>{
      const jitter=axis=>dailyIndex(today,'flash-'+state.round+'-'+i+axis,41)/10-2;
      return `<circle cx="${5+n%10*10+jitter('x')}" cy="${5+Math.floor(n/10)*10+jitter('y')}" r="2.25" fill="white"/>`;
    }).join('');
    const art=`<div style="background:black;display:grid;place-items:center"><svg aria-hidden="true" viewBox="0 0 100 100" style="width:min(100%,340px)">${phase==='show'||result?dots:''}</svg></div>`;
    const controls=result?feedback(`<b>${result.points} / 100</b><span>${t().review}: ${answer} · ${t().jarGuess} ${esc(result.guess)}</span>`,state.round===max-1?t().results:t().next):phase==='idle'?`<button class="btn pri a-start">${t().start}</button>`:phase==='answer'?`${numberForm(t().jarGuess)}<p class="a-subtle">${t().time}: <b data-time>${Math.max(0,Math.ceil((jarDeadline-Date.now())/1000))}</b> ${t().seconds}</p>`:'';
    shell(`${progress(state.round+1,max)}<section class="daily-puzzle a-jar">${art}<div class="a-jar-controls">${controls}${state.notice?issue(state.notice):''}</div></section>`);
    bindNext();
    element.querySelector('.a-start')?.addEventListener('click',()=>{state.deadline=Date.now()+17300;save();restoreJar()});
    element.querySelector('form')?.addEventListener('submit',event=>{event.preventDefault();const guess=Number(element.querySelector('#a-number').value);if(Date.now()>=jarDeadline){completeJar(0);return}if(!numeric(guess)){state.notice=t().invalid;render();return}completeJar(guess)});
  }
  function restoreJar(){
    clear();
    jarDeadline=state.deadline;
    phase=jarPhase(Date.now(),jarDeadline);
    if(phase==='expired'){completeJar(0);return}
    render();
    if(phase==='show')schedule(restoreJar,Math.max(1,jarDeadline-Date.now()-15000));
    if(phase==='answer'){
      element.querySelector('#a-number')?.focus({preventScroll:true});
      pulse=setInterval(()=>{
        const left=Math.max(0,Math.ceil((jarDeadline-Date.now())/1000));
        const node=element.querySelector('[data-time]');
        if(node)node.textContent=String(left);
        if(!left)completeJar(0);
      },200);
    }
  }
  function completeJar(guess){if(state.results[state.round])return;delete state.deadline;const answer=jarTargets(today)[state.round],points=guess===0?0:Math.max(0,Math.round(100*(1-Math.abs(guess-answer)/answer)));state.results[state.round]={guess,points};state.notice=guess===0?t().zero:'';clear();phase='idle';save();render()}

  function render(){if(disposed)return;language=locale();element.dataset.dailyGame=id;element.dataset.dailyStatus=id==='gradient'?state.status:state.round>=(id==='food-duel'?(today>=FOOD_START?5:10):id==='estimate'?3:5)?'completed':'playing';({ 'food-duel':renderFood,perception:renderPerception,estimate:renderEstimate,gradient:renderGradient,jar:renderJar})[id]()}
  const onLanguage=()=>{resetTransient();if(id==='jar')restoreJar();else render()};
  window.addEventListener('collon:languagechange',onLanguage);
  const dayTimer=setInterval(()=>{const current=utcDayKey();if(current!==today){today=current;state=loadState(id,today);onLanguage()}},1000);
  if(id==='jar')restoreJar();else render();
  return ()=>{disposed=true;resetTransient();clearInterval(dayTimer);window.removeEventListener('collon:languagechange',onLanguage)};
}
