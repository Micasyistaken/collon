import {dailyStorage} from './daily-storage.js';
import {lexicon} from './daily-lexicon-v1.js';
import {DECK_START,deal,rested} from './daily-deck.js?v=20261216';
import {utcDayKey,dailyIndex,dailySample,dailyRegion,normalizeWord,evaluateFive,fiveKeyGrades,haversineKm,bearingDirection,mapScore} from './daily-core.js?v=2';
import {fiveLetterWords} from './daily-words.js';
import {chainAccepts,chainRounds} from './daily-chain.js';

const labels={
  en:{back:'All daily games',today:'Today’s challenge',play:'Play',round:'Round',of:'of',score:'Score',next:'Next round',finish:'See results',again:'Come back tomorrow for a new challenge.',answer:'Answer',yourGuess:'Your guess',time:'Time left',seconds:'seconds',mapHelp:'Tap to move your pin, then confirm. Drag to pan. You have 25 seconds for each of five rounds.',mapKey:'Keyboard: focus the map, move with arrow keys and press Enter to place your pin.',mapSubmit:'Confirm pin',timeout:'Time is up',km:'km away',points:'points',globeHelp:'Guess today’s hidden country. Every guess colors that country by distance from the answer. Warmer means closer.',flagHelp:'Three flags, nine guesses each. Each try reveals more of the flag and gives a direction clue.',wordHelp:'Guess the five-letter word in six tries. Green is in the right place; yellow is in the word elsewhere.',chainHelp:'Five links a day. Find the word that joins the clues. You have three tries for each link.',guess:'Guess',typeCountry:'Type a country',typeWord:'Type a five-letter word',typeAnswer:'Your connecting word',submit:'Submit guess',invalidCountry:'Choose a country from the list.',invalidWord:'Enter exactly five letters.',invalidDictionary:'That word is not in the dictionary.',already:'You already guessed that country.',correct:'Correct!',incorrect:'Not quite',lost:'No attempts left',won:'Solved',done:'Completed',progress:'Progress saved for today',two:'Find the word that links both clues',three:'One word fits all three clues',closest:'Find the synonym',share:'Copy result',copied:'Result copied',rank:'Daily games',instructions:'How to play',remaining:'Attempts left',target:'Find this place',distance:'Distance',direction:'Direction',newDay:'A new challenge starts at 00:00 UTC.',browserStore:'Progress is saved on this browser.'},
  tr:{back:'Tüm günlük oyunlar',today:'Günün oyunu',play:'Oyna',round:'Tur',of:'/',score:'Puan',next:'Sonraki tur',finish:'Sonuçları gör',again:'Yeni oyun için yarın tekrar gel.',answer:'Cevap',yourGuess:'Tahminin',time:'Kalan süre',seconds:'saniye',mapHelp:'Pini yerleştir, ardından onayla. Sürükleyerek haritayı kaydır. Beş turun her biri için 25 saniyen var.',mapKey:'Klavye: haritaya odaklan, ok tuşlarıyla hareket et ve Enter ile işaretle.',mapSubmit:'Seçimi onayla',timeout:'Süre doldu',km:'km uzakta',points:'puan',globeHelp:'Günün gizli ülkesini bul. Her tahminde ülkenin rengi hedefe uzaklığına göre değişir. Daha sıcak renk daha yakın demektir.',flagHelp:'Üç bayrak, her biri için dokuz tahmin. Her tahmin bayrağın bir bölümünü ve yön ipucunu açar.',wordHelp:'Beş harfli kelimeyi altı tahminde bul. Yeşil doğru yerde, sarı kelimede başka bir yerde demektir.',chainHelp:'Günde beş bağlantı. İpuçlarını birleştiren kelimeyi bul. Her bağlantı için üç deneme hakkın var.',guess:'Tahmin et',typeCountry:'Ülke yaz',typeWord:'Beş harfli kelime yaz',typeAnswer:'Bağlantı kelimesi',submit:'Tahmini gönder',invalidCountry:'Listeden bir ülke seç.',invalidWord:'Tam olarak beş harf gir.',invalidDictionary:'Bu kelime sözlükte bulunmuyor.',already:'Bu ülkeyi zaten tahmin ettin.',correct:'Doğru!',incorrect:'Olmadı',lost:'Tahmin hakkın bitti',won:'Bildin',done:'Tamamlandı',progress:'Bugünkü ilerlemen kaydedildi',two:'İki ipucunu bağlayan kelimeyi bul',three:'Üç ipucuna da uyan tek kelimeyi bul',closest:'Eş anlamlı kelimeyi bul',share:'Sonucu kopyala',copied:'Sonuç kopyalandı',rank:'Günlük oyunlar',instructions:'Nasıl oynanır',remaining:'Kalan hak',target:'Bu yeri bul',distance:'Uzaklık',direction:'Yön',newDay:'Yeni oyun 00.00 UTC’de başlar.',browserStore:'İlerlemen bu tarayıcıda saklanır.'}
};
const titles={chain:{en:'Daily Word Chain',tr:'Günlük Kelime Zinciri'},map:{en:'Daily Map',tr:'Günlük Harita'},globe:{en:'Daily Globe',tr:'Günlük Dünya'},flag:{en:'Daily Flag',tr:'Günlük Bayrak'},five:{en:'Daily Five',tr:'Günlük Beş Harf'}};
const descriptions={chain:'chainHelp',map:'mapHelp',globe:'globeHelp',flag:'flagHelp',five:'wordHelp'};
const esc=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const normalizeCountry=value=>String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').toLocaleLowerCase('en').replace(/[^a-z]/g,'');
export const flagRound=(countries,day)=>day>=DECK_START?deal(countries,day,'flag',3):dailySample(countries,day,'flags-v3',3);
// The globe's country never matches one of the day's flags. A far-off reference country gives the opening distance,
// so a country that returns after months starts from a different clue.
export function globeRound(countries,day){
  if(day<DECK_START)return {target:dailyRegion(day,'globe',countries),from:null};
  const [target]=rested(countries,day,'globe',1,(order,today)=>{const flags=flagRound(countries,today);return [order.find(c=>!flags.includes(c))]});
  const far=countries.filter(c=>haversineKm(c.lat,c.lon,target.lat,target.lon)>1500);
  const step=Math.floor((Date.parse(day)-Date.parse(DECK_START))/864e5/100);
  return {target,from:dailySample(far,'globe-from',target.code,far.length)[step%far.length]};
}
export const mapRound=(countries,day)=>day>=DECK_START?deal(countries,day,'map',5):dailySample(countries,day,'map',5);
const gameKey=(day,id,locale)=>`collon-daily-${id==='flag'?'v3':'v2'}:${day}:${['map','globe','flag'].includes(id)?'geo':locale}:${id}`;
function readState(key,id,initial){
  try{
    const value=JSON.parse(dailyStorage.getItem(key));
    if(!value||typeof value!=='object')return initial;
    if(id==='chain'||id==='map'){
      if(!Array.isArray(value.results)||value.results.length<value.round||value.results.length>value.round+1)return initial;
      if(!Number.isInteger(value.round)||value.round<0||value.round>5||!Array.isArray(value.results)||value.results.length>5)return initial;
      if(value.results.some(row=>!row||!Number.isFinite(row.points)||row.points<0||row.points>1000))return initial;
      if(id==='chain'&&(!Array.isArray(value.tries)||value.tries.length>2||value.tries.some(word=>typeof word!=='string')))value.tries=[];
      if(id==='map'&&value.results.some(row=>row?.pin&&(!Number.isFinite(row.pin.lat)||!Number.isFinite(row.pin.lon))))return initial;
      if(id==='map'&&value.deadline!=null&&(!Number.isFinite(value.deadline)||value.deadline>Date.now()+25000))value.deadline=Date.now();
      return {...initial,...value,notice:''};
    }
    if(!Array.isArray(value.guesses)||value.guesses.some(guess=>typeof guess!=='string')||!['playing','won','lost'].includes(value.status))return initial;
    if(id==='five'&&(value.guesses.length>6||value.guesses.some(guess=>[...guess].length!==5)))return initial;
    if(id==='flag'&&(value.guesses.length>9||!Array.isArray(value.flags)||value.flags.length>2||value.flags.some(r=>!Number.isInteger(r)||r<0||r>9)))return initial;
    return {...initial,...value,notice:''};
  }catch{return initial}
}
function storeState(key,state){try{dailyStorage.setItem(key,JSON.stringify(state))}catch{}}
const locale=()=>window.collonI18n?.current()==='tr'?'tr':'en';
const day=()=>utcDayKey();
let worldPromise;
let dictionaryPromise;
async function world(){
  worldPromise||=fetch('./assets/daily-world.json').then(response=>{if(!response.ok)throw Error('World data unavailable');return response.json()}).then(({countries})=>{
    const validRing=ring=>Array.isArray(ring)&&ring.length>=3&&ring.every(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]));
    const validPolygon=p=>Array.isArray(p)&&p.length>0&&p.every(validRing);
    if(!Array.isArray(countries)||countries.length<175||new Set(countries.map(c=>c.code)).size!==countries.length||
      !countries.every(({code,name,lon,lat,geometry:g})=>/^[A-Z]{2}$/.test(code)&&typeof name==='string'&&Number.isFinite(lon)&&Number.isFinite(lat)&&
        (g?.type==='Polygon'?validPolygon(g.coordinates):g?.type==='MultiPolygon'&&Array.isArray(g.coordinates)&&g.coordinates.length>0&&g.coordinates.every(validPolygon))))throw Error('Invalid region data');
    return countries;
  });
  try{return await worldPromise}catch(error){worldPromise=null;throw error}
}
async function dictionary(){
  dictionaryPromise||=fetch('./assets/daily-allowed-words.json').then(response=>{if(!response.ok)throw Error('Word dictionary unavailable');return response.json()}).then(data=>{
    const allowed={};
    for(const lang of ['en','tr']){
      if(!Array.isArray(data[lang])||!data[lang].every(w=>typeof w==='string'&&/^\p{L}{5}$/u.test(w)))throw Error('Invalid word data');
      allowed[lang]=new Set(data[lang].map(w=>normalizeWord(w,lang)));
      if(!lexicon[lang].five.every(w=>allowed[lang].has(w)))throw Error('Incomplete word data');
    }
    return allowed;
  });
  try{return await dictionaryPromise}catch(error){dictionaryPromise=null;throw error}
}
function name(country,language){
  try{return new Intl.DisplayNames([language],{type:'region'}).of(country.code)||country.name}catch{return country.name}
}
export function countryFromInput(input,countries){
  const key=normalizeCountry(input);
  if(!key||/[^\p{L}\p{M}\s.’'()-]/u.test(input))return;
  const codes={holland:'NL',southkorea:'KR',northkorea:'KP',usa:'US',uk:'GB',uae:'AE',abd:'US',bae:'AE',turkiye:'TR',turkey:'TR',
    unitedstatesofamerica:'US',greatbritain:'GB',britain:'GB',czechrepublic:'CZ',
    republicofkorea:'KR',dprk:'KP',ivorycoast:'CI',drc:'CD',drcongo:'CD',
    democraticrepublicofthecongo:'CD',republicofthecongo:'CG',easttimor:'TL',
    caboverde:'CV',russianfederation:'RU',vietnam:'VN',newzealand:'NZ'};
  if(Object.hasOwn(codes,key))return countries.find(c=>c.code===codes[key]);
  const matches=countries.filter(country=>[country.code,country.name,name(country,'en'),name(country,'tr')].some(label=>normalizeCountry(label)===key));
  if(matches.length===1)return matches[0];
}
function pathRing(ring){
  let parts=[],segment=[];
  for(const [lon,lat] of ring){
    if(segment.length&&Math.abs(lon-segment.at(-1)[0])>180){if(segment.length>2)parts.push(segment);segment=[]}
    segment.push([lon,lat]);
  }
  if(segment.length>2)parts.push(segment);
  return parts.map(points=>`M${points.map(([x,y])=>`${((x+180)*2.5).toFixed(1)},${((90-y)*2.5).toFixed(1)}`).join('L')}Z`).join('');
}
function pathOf(geometry){
  const polys=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;
  return polys.map(poly=>poly.map(pathRing).join('')).join('');
}
function mapSvg(countries,{heat={},target=null,pin=null,crosshair=null,interactive=false}={}){
  const paths=countries.map(country=>`<path d="${pathOf(country.geometry)}" fill="${heat[country.code]||'var(--daily-land)'}" data-country="${country.code}"/>`).join('');
  const marker=(point,type)=>point?`<circle class="daily-map-${type}" cx="${(point.lon+180)*2.5}" cy="${(90-point.lat)*2.5}" r="${type==='crosshair'?7:5}"/>`:'';
  return `<svg class="daily-world" viewBox="0 0 900 450" role="${interactive?'button':'img'}" aria-label="${locale()==='tr'?'Dünya haritası':'World map'}" ${interactive?'tabindex="0"':''}><rect width="900" height="450" fill="var(--daily-sea)"/>${paths}${marker(target,'target')}${marker(pin,'pin')}${marker(crosshair,'crosshair')}</svg>`;
}
function progress(id,step,total){return `<div class="daily-game-progress"><span>${esc(id)} ${step} ${total===undefined?'':`/ ${total}`}</span><div class="daily-progress-track"><i style="width:${Math.min(100,step/Math.max(1,total||step)*100)}%"></i></div></div>`}
function countryList(countries,language){return `<datalist id="daily-countries">${countries.map(c=>`<option value="${esc(name(c,language))}"></option>`).join('')}</datalist>`}
function countryForm(countries,t,value=''){
  return `<form class="daily-guess-form"><label class="visually-hidden" for="daily-guess">${t.typeCountry}</label><input id="daily-guess" list="daily-countries" autocomplete="off" value="${esc(value)}" placeholder="${t.typeCountry}" required><button class="btn pri" type="submit">${t.guess}</button></form>${countryList(countries,locale())}`;
}
function message(state){return state.notice?`<p class="daily-notice" role="status">${esc(state.notice)}</p>`:''}

export async function mountDailyGame(id,element){
  if(!titles[id])throw Error('Unknown daily game');
  const countries=['map','globe','flag'].includes(id)?await world():null;
  const allowed=id==='five'?await dictionary():null;
  let language=locale(),today=day(),key=gameKey(today,id,language);
  let state=readState(key,id,initialState(id));
  if(countries&&Array.isArray(state.guesses)&&state.guesses.some(code=>!countries.some(country=>country.code===code)))state=initialState(id);
  let timer=null,disposed=false,crosshair={lat:0,lon:0};
  const t=()=>labels[language];
  const save=()=>storeState(key,state);
  function initialState(kind){if(kind==='flag')return {flags:[],guesses:[],status:'playing',notice:''};return kind==='chain'||kind==='map'?{round:0,results:[],notice:''}:{guesses:[],status:'playing',notice:''}}
  function targetCountry(){return globeRound(countries,today)}
  function mapTargets(){return mapRound(countries,today)}
  function finishBanner(won,answer){return `<div class="daily-finish" role="status"><span>${won?t().won:t().done}</span>${answer?`<strong>${esc(answer)}</strong>`:''}<p>${t().again}</p><a class="btn pri" href="#/gunluk">${t().back}</a></div>`}
  function shell(content){
    element.dataset.dailyStatus=['chain','map'].includes(id)?(state.round===5?'completed':'playing'):state.status;element.innerHTML=`<div class="daily-play"><div class="daily-play-head"><div><span class="eyebrow">${t().today} · ${today}</span><h1>${titles[id][language]}</h1><p>${t()[descriptions[id]]}</p></div><a class="btn out" href="#/gunluk">← ${t().back}</a></div>${content}<p class="daily-fineprint">${t().progress} · ${t().newDay}</p></div>`;
  }
  function renderChain(){
    const rounds=chainRounds(today,language);
    const score=state.results.reduce((sum,row)=>sum+row.points,0);
    if(state.round>=5){shell(`${progress(t().round,5,5)}${finishBanner(false,`${score} / 5000 ${t().points}`)}`);return}
    const current=rounds[state.round],answered=state.results[state.round],clues=current.row.slice(1),tries=state.tries||[];
    shell(`${progress(t().round,state.round+1,5)}<section class="daily-puzzle daily-chain"><span class="daily-kicker">${t()[current.kind]}</span><ol class="chain-strip" aria-label="${t().round}">${rounds.map((_,i)=>`<li class="${state.results[i]?(state.results[i].points?"hit":"miss"):i===state.round?"now":""}">${state.results[i]?(state.results[i].points?"✓":"×"):i+1}</li>`).join("")}</ol><div class="daily-clues${answered?' is-joined':''}">${clues.map(clue=>`<span>${esc(clue)}</span>`).join('<b aria-hidden="true">+</b>')}</div>${answered?`<div class="chain-answer ${answered.points?'is-right':'is-wrong'}" role="status"><span class="visually-hidden">${answered.points?t().correct:t().incorrect} ${t().answer}:</span><strong>${esc(current.row[0])}</strong>${answered.points?'<i></i>'.repeat(10):''}</div><p class="chain-points">${answered.points?t().correct:t().incorrect} · +${answered.points} ${t().points}</p><button class="btn pri daily-next" type="button">${state.round===4?t().finish:t().next}</button>`:`<form class="daily-guess-form"><label class="visually-hidden" for="daily-guess">${t().typeAnswer}</label><input id="daily-guess" maxlength="32" autocomplete="off" placeholder="${t().typeAnswer}" required><button class="btn pri" type="submit">${t().submit}</button></form><div class="chain-tries"><span>${t().remaining}: <b>${3-tries.length}</b></span><span aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<tries.length?'used':''}"></i>`).join('')}</span>${tries.length?`<em>${tries.map(word=>`<s>${esc(word)}</s>`).join(' ')}</em>`:''}</div>`}${message(state)}</section><p class="daily-scoreline">${t().score}: <b>${score} / 5000</b></p>`);
    element.querySelector('form')?.addEventListener('submit',event=>{
      event.preventDefault();
      const guess=element.querySelector('#daily-guess')?.value.trim();
      if(!guess||state.results[state.round])return;
      const right=chainAccepts(guess,current.row[0],language),same=word=>normalizeWord(word,language)===normalizeWord(guess,language);
      if(!right&&tries.some(same)){state.notice=language==='tr'?'Bunu zaten denedin.':'You already tried that.';render();element.querySelector('#daily-guess')?.focus({preventScroll:true});return}
      if(!right&&tries.length<2){
        state.tries=[...tries,guess];state.notice=t().incorrect;save();render();
        element.querySelector('#daily-guess')?.focus({preventScroll:true});return;
      }
      state.results[state.round]={guess,points:right?[1000,750,500][tries.length]:0};state.tries=[];state.notice='';save();render();
      joinClues();element.querySelector('.daily-next')?.focus({preventScroll:true});
    });
    element.querySelector('.daily-next')?.addEventListener('click',()=>{state.round++;state.tries=[];save();render();element.querySelector('#daily-guess')?.focus({preventScroll:true})});
  }
  // The clue tiles slide from their old places into one joined row; the answer then drops out below.
  function joinClues(){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const row=element.querySelector('.daily-clues'),tiles=[...row.querySelectorAll('span')],centre=row.getBoundingClientRect().left+row.clientWidth/2;
    tiles.forEach(tile=>{const box=tile.getBoundingClientRect(),away=Math.max(-70,Math.min(70,(box.left+box.width/2-centre)*.45));tile.animate([{transform:`translateX(${away}px)`},{transform:`translateX(${-away*.08}px)`,offset:.8},{transform:'none'}],{duration:420,easing:'cubic-bezier(.3,.7,.3,1)'})});
    element.querySelector('.chain-answer').classList.add('is-new');
  }
  function mapPoint(svg,event){
    const point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
    const transformed=point.matrixTransform(svg.getScreenCTM().inverse());
    return {lon:Math.max(-180,Math.min(180,transformed.x/2.5-180)),lat:Math.max(-90,Math.min(90,90-transformed.y/2.5))};
  }
  const view={x:0,y:0,k:1};
  function explore(svg,pick){
    const tools=document.createElement('div');
    tools.className='geo-tools';
    tools.innerHTML='<button type="button" aria-label="'+(language==='tr'?'Uzaklaştır':'Zoom out')+'">−</button><button type="button">1×</button><button type="button" aria-label="'+(language==='tr'?'Yakınlaştır':'Zoom in')+'">+</button>';
    svg.after(tools);
    const clamp=(n,max)=>Math.max(0,Math.min(n,max));
    function draw(){
      const w=900/view.k,h=450/view.k;
      view.x=clamp(view.x,900-w);view.y=clamp(view.y,450-h);
      svg.setAttribute('viewBox',[view.x,view.y,w,h].join(' '));
      svg.style.touchAction=view.k===1?'pan-y':'none';
      svg.querySelectorAll('circle').forEach(c=>c.setAttribute('r',6/view.k));
    }
    function zoom(to,x=.5,y=.5){
      const k=Math.min(10,Math.max(1,to)),diff=1/view.k-1/k;
      view.x+=900*x*diff;view.y+=450*y*diff;view.k=k;draw();
    }
    [...tools.children].forEach((b,i)=>b.onclick=()=>zoom([view.k/1.5,1,view.k*1.5][i]));
    svg.addEventListener('wheel',e=>{
      if(e.ctrlKey)return;
      const r=svg.getBoundingClientRect();
      e.preventDefault();zoom(view.k*(e.deltaY<0?1.25:.8),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    },{passive:false});
    let start;
    svg.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      svg.setPointerCapture(e.pointerId);
      start={x:e.clientX,y:e.clientY,u:view.x,v:view.y};
    };
    svg.onpointermove=e=>{
      if(!start||!e.isPrimary)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      if(Math.hypot(dx,dy)<5&&!start.drag)return;
      start.drag=true;
      const scale=900/svg.getBoundingClientRect().width/view.k;
      view.x=start.u-dx*scale;view.y=start.v-dy*scale;draw();
    };
    svg.onpointercancel=()=>{start=null};
    svg.onpointerup=e=>{if(!e.isPrimary)return;if(start&&!start.drag&&pick)pick(mapPoint(svg,e));start=null};
    draw();
  }
  function renderMap(){
    const targets=mapTargets();if(Number.isFinite(state.pending?.lat)&&Number.isFinite(state.pending?.lon))crosshair=state.pending;
    const score=state.results.reduce((sum,row)=>sum+row.points,0);
    if(state.round>=5){shell(`${progress(t().round,5,5)}${finishBanner(false,`${score} / 5000 ${t().points}`)}`);return}
    const target=targets[state.round],result=state.results[state.round];
    if(!result&&!state.deadline){state.deadline=Date.now()+25000;save()}
    const remaining=Math.max(0,Math.ceil(((state.deadline||0)-Date.now())/1000));
    shell(`${progress(t().round,state.round+1,5)}<section class="daily-puzzle daily-map"><div class="daily-map-top"><span>${t().target}: <b>${esc(name(target,language))}</b></span><span class="daily-timer">${t().time}: <b data-time>${result?'—':remaining}</b></span></div><div class="chart-frame">${mapSvg(countries,{target:result?target:null,pin:result?.pin,crosshair:result?null:crosshair,interactive:!result})}</div><p class="daily-map-key">${t().mapKey} ${language==="tr"?"Shift + ok ile ince ayar.":"Shift + arrows for fine control."}</p>${result?`<div class="daily-feedback"><b>${result.timeout?t().timeout:`${Math.round(result.distance)} ${t().km}`}</b><span>+${result.points} ${t().points}</span></div><button class="btn pri daily-next" type="button">${state.round===4?t().finish:t().next}</button>`:`<button class="btn out daily-map-place" type="button">${t().mapSubmit}</button>`}${message(state)}</section><p class="daily-scoreline">${t().score}: <b>${score} / 5000</b></p>`);
    const svg=element.querySelector('.daily-world');
    if(result?.pin){
      const line=document.createElementNS('http://www.w3.org/2000/svg','path');
      let x=(result.pin.lon+180)*2.5,y=(90-result.pin.lat)*2.5,dx=(target.lon-result.pin.lon)*2.5;
      if(Math.abs(dx)>450)dx-=Math.sign(dx)*900;
      line.setAttribute('d',[0,900,-900].map(delta=>'M'+(x+delta)+' '+y+' l'+dx+' '+((result.pin.lat-target.lat)*2.5)).join(' '));
      line.classList.add('chart-course');svg.append(line);
    }
    const place=pin=>{if(disposed||!svg.isConnected||day()!==today||state.results[state.round])return;if(Date.now()>=state.deadline){state.results[state.round]={timeout:true,points:0};save();render();return}const distance=haversineKm(pin.lat,pin.lon,target.lat,target.lon);state.results[state.round]={pin,distance,points:mapScore(distance)};save();render()};
    const confirm=element.querySelector('.daily-map-place');
    if(confirm)confirm.disabled=!state.pending;
    explore(svg,result?null:point=>{
      crosshair=point;state.pending=point;save();
      const dot=svg.querySelector('.daily-map-crosshair');
      dot.setAttribute('cx',(point.lon+180)*2.5);dot.setAttribute('cy',(90-point.lat)*2.5);
      confirm.disabled=false;
    });
    svg.addEventListener('keydown',event=>{const move={ArrowUp:[5,0],ArrowDown:[-5,0],ArrowLeft:[0,-5],ArrowRight:[0,5]}[event.key];if(result)return;if(move){event.preventDefault();crosshair={lat:Math.max(-90,Math.min(90,crosshair.lat+move[0]*(event.shiftKey ? 0.2 : 1))),lon:Math.max(-180,Math.min(180,crosshair.lon+move[1]*(event.shiftKey ? 0.2 : 1)))};state.pending=crosshair;save();confirm.disabled=false;svg.querySelector('.daily-map-crosshair')?.setAttribute('cx',(crosshair.lon+180)*2.5);svg.querySelector('.daily-map-crosshair')?.setAttribute('cy',(90-crosshair.lat)*2.5)}else if(event.key==='Enter'||event.key===' '){event.preventDefault();place(crosshair)}});
    element.querySelector('.daily-map-place')?.addEventListener('click',()=>place(crosshair));
    element.querySelector('.daily-next')?.addEventListener('click',()=>{state.round++;state.pending=null;Object.assign(view,{x:0,y:0,k:1});crosshair={lat:0,lon:0};state.deadline=null;save();render()});
  }
  function renderGlobe(){
    const {target,from}=targetCountry(),won=state.status==='won';
    const nearest=Math.round(Math.min(...state.guesses.map(code=>{const c=countries.find(v=>v.code===code);return haversineKm(c.lat,c.lon,target.lat,target.lon)})));
    const heat=Object.fromEntries(state.guesses.map(code=>{const c=countries.find(item=>item.code===code);const km=haversineKm(c.lat,c.lon,target.lat,target.lon);return [code,`hsl(${Math.min(210,Math.round(km/100))} 85% 54%)`]}));
    shell(`<section class="daily-puzzle daily-globe">${mapSvg(countries,{heat,target:state.status!=="playing"?target:null})}<div class="daily-globe-side">${progress(t().remaining,20-state.guesses.length,20)}${from?`<p class="daily-globe-clue"><small>${language==='tr'?'Başlangıç ipucu':'Opening clue'}</small>${language==='tr'?`${esc(name(from,language))} ile arası`:`Distance from ${esc(name(from,language))}`}: <b>${Math.round(haversineKm(from.lat,from.lon,target.lat,target.lon)).toLocaleString(language)} km</b></p>`:''}<div class="locator"><small>${language==="tr"?"En yakın tahmin":"Closest approach"}</small><b>${state.guesses.length?nearest.toLocaleString(language):"—"} km</b><div class="heatScale">${language==="tr"?"Uzak":"Cold"} <span></span> ${language==="tr"?"Yakın":"Hot"}</div></div>${state.status==='playing'?countryForm(countries,t()):finishBanner(won,name(target,language))}${message(state)}<div class="daily-guess-list">${state.guesses.slice().reverse().map(code=>{const country=countries.find(c=>c.code===code),km=Math.round(haversineKm(country.lat,country.lon,target.lat,target.lon));return `<div><b>${esc(name(country,language))}</b><span>${km===nearest?"★ ":""}${km} ${t().km}</span></div>`}).join('')}</div></div></section>`);
    explore(element.querySelector('.daily-world'));
    element.querySelector('form')?.addEventListener('submit',event=>{event.preventDefault();if(!event.currentTarget.isConnected||state.status!=='playing')return;const country=countryFromInput(element.querySelector('#daily-guess').value,countries);if(!country){state.notice=t().invalidCountry;render();return}if(state.guesses.includes(country.code)){state.notice=t().already;render();return}state.guesses.push(country.code);state.status=country.code===target.code?'won':state.guesses.length>=20?'lost':'playing';state.notice='';save();render();element.querySelector('#daily-guess')?.focus({preventScroll:true})});
  }
  function renderFlag(){
    const round=state.flags.length, target=flagRound(countries,today)[round],won=state.status==='won',done=state.status!=='playing';
    const order=dailySample([0,1,2,3,4,5,6,7,8],today,'tile-'+round,9);
    const wins=state.flags.filter(Boolean).length+Number(won);
    element.dataset.dailyStatus='playing';
    const reveal=done?9:Math.min(9,state.guesses.length+1);
    shell(`${progress(t().round,round+1,3)}<section class="daily-puzzle daily-flag"><div class="daily-flag-visual"><img src="assets/daily-flags/${target.code.toLowerCase()}.svg" alt="${done?esc(name(target,language)):language==='tr'?'Gizli bayrak':'Hidden flag'}"><div class="daily-flag-mask">${Array.from({length:9},(_,i)=>`<i aria-hidden="true" class="${order.indexOf(i)<reveal?'open':''} ${order[reveal-1]===i&&!done?'uncover':''}">${i+1}</i>`).join('')}</div></div><div class="daily-flag-side">${done?'':`<p>${t().remaining}: <b>${9-state.guesses.length}</b></p>`}${done?finishBanner(won,name(target,language)):countryForm(countries,t())}${message(state)}<div class="daily-guess-list">${state.guesses.slice().reverse().map(code=>{const c=countries.find(item=>item.code===code),km=Math.round(haversineKm(c.lat,c.lon,target.lat,target.lon));return `<div><b>${esc(name(c,language))}</b><span>${code===target.code?t().correct:`${km} ${t().km} · ${bearingDirection(c.lat,c.lon,target.lat,target.lon)}`}</span></div>`}).join('')}</div></div></section>`);
    if(done&&round<2){
      element.dataset.dailyStatus='playing';
      const next=document.createElement('button');next.className='btn pri';next.textContent=t().next+' →';
      next.onclick=()=>{if(!next.isConnected)return;state.flags.push(won?state.guesses.length:0);state.guesses=[];state.status='playing';state.notice='';save();render()};
      element.querySelector('.daily-flag-side').prepend(next);
    }else if(done){
      element.dataset.dailyStatus=wins===3?'won':'lost';
      const tally=document.createElement('strong');tally.textContent=t().score+' · '+wins+'/3';
      element.querySelector('.daily-flag-side').prepend(tally);
    }
    element.querySelector('form')?.addEventListener('submit',event=>{event.preventDefault();if(!event.currentTarget.isConnected||state.status!=='playing')return;const country=countryFromInput(element.querySelector('#daily-guess').value,countries);if(!country){state.notice=t().invalidCountry;render();return}if(state.guesses.includes(country.code)){state.notice=t().already;render();return}state.guesses.push(country.code);state.status=country.code===target.code?'won':state.guesses.length>=9?'lost':'playing';state.notice='';save();render();element.querySelector('#daily-guess')?.focus({preventScroll:true})});
  }
  function renderFive(){
    const bank=today>="2026-12-14"?lexicon[language].five:fiveLetterWords[language],answer=bank[dailyIndex(today,`five-${language}`,bank.length)],done=state.status!=='playing';
    const keyRows=language==='tr'?['ERTYUIOPĞÜ','ASDFGHJKLŞİ','ZCVBNMÖÇ']:['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];
    const keyGrades=fiveKeyGrades(state.guesses,answer,language);
    const a11y={correct:language==='tr'?'Doğru yerde':'Correct place',present:language==='tr'?'Kelime içinde':'In the word',absent:language==='tr'?'Kelime içinde yok':'Not in the word'};
    const rows=Array.from({length:6},(_,row)=>{
      const guess=state.guesses[row];const grade=guess?evaluateFive(guess,answer,language):[];
      return `<div class="daily-five-row${guess&&row===state.guesses.length-1&&!state.notice?' latest':''}" role="row">${Array.from({length:5},(_,col)=>`<span class="${grade[col]||''}" role="cell" aria-label="${esc(guess?.[col]||'')} ${grade[col]?a11y[grade[col]]:''}">${esc(guess?.[col]||'')}</span>`).join('')}</div>`;
    }).join('');
    const keyButton=letter=>`<button class="daily-five-key ${keyGrades[letter]||''}" type="button" data-five-key="${letter}" aria-label="${letter}${keyGrades[letter]?` — ${a11y[keyGrades[letter]]}`:''}" ${done?'disabled':''}>${letter}</button>`;
    const keyboard=`<div class="daily-five-keyboard" role="group" aria-label="${language==='tr'?'Harf klavyesi':'Letter keyboard'}">${keyRows.map((row,index)=>`<div class="daily-five-key-row">${index===2?`<button class="daily-five-key daily-five-key-wide" type="button" data-five-key="Enter" ${done?'disabled':''}>${language==='tr'?'Gir':'Enter'}</button>`:''}${[...row].map(keyButton).join('')}${index===2?`<button class="daily-five-key daily-five-key-wide" type="button" data-five-key="Backspace" aria-label="${language==='tr'?'Sil':'Delete'}" ${done?'disabled':''}>⌫</button>`:''}</div>`).join('')}</div>`;
    shell(`<section class="daily-puzzle daily-five"><div class="daily-five-board" role="grid" aria-label="${language==='tr'?'Beş harf tahminleri':'Five-letter guesses'}">${rows}</div>${done?finishBanner(state.status==='won',state.status==='lost'?normalizeWord(answer,language):''):`<form class="daily-guess-form"><label class="visually-hidden" for="daily-guess">${t().typeWord}</label><input id="daily-guess" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" placeholder="${t().typeWord}" required><button class="btn pri" type="submit">${t().submit}</button></form>`}${message(state)}${keyboard}<p class="daily-five-legend"><span class="correct">■</span> ${language==='tr'?'Doğru yerde':'Correct place'} <span class="present">■</span> ${language==='tr'?'Kelime içinde, yanlış yerde':'In the word, wrong place'}</p></section>`);
    const focusGuess=()=>element.querySelector('#daily-guess')?.focus({preventScroll:true});
    const draftInput=element.querySelector('#daily-guess');
    if(draftInput){
      const row=element.querySelectorAll('.daily-five-row')[state.guesses.length];
      if(row){
        row.classList.add('current');
        draftInput.addEventListener('input',()=>{
          const letters=[...normalizeWord(draftInput.value,language)];
          Array.from(row.children).forEach((cell,i)=>{
            cell.textContent=letters[i]||'';
            cell.setAttribute('aria-label',cell.textContent);
          });
        });
      }
    }
    element.querySelector('form')?.addEventListener('submit',event=>{event.preventDefault();if(!event.currentTarget.isConnected||state.status!=='playing')return;const draft=element.querySelector('#daily-guess').value;const guess=normalizeWord(draft,language);const alphabet=language==='tr'?/^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{5}$/u:/^[A-Z]{5}$/;if(!alphabet.test(guess)||(!allowed[language].has(guess)&&!bank.includes(guess))){state.notice=!alphabet.test(guess)?t().invalidWord:t().invalidDictionary;render();const input=element.querySelector('#daily-guess');if(input){input.value=draft;input.dispatchEvent(new Event('input'));focusGuess()}return}state.guesses.push(guess);state.status=guess===normalizeWord(answer,language)?'won':state.guesses.length>=6?'lost':'playing';state.notice='';save();render();if(state.status==='playing')focusGuess()});
    element.querySelectorAll('[data-five-key]').forEach(button=>button.addEventListener('click',()=>{
      const input=element.querySelector('#daily-guess');if(!input)return;
      const key=button.dataset.fiveKey;
      if(key==='Enter'){input.closest('form').requestSubmit();return}
      if(key==='Backspace')input.value=[...input.value].slice(0,-1).join('');
      else if([...input.value].length<5)input.value+=key;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      if(!matchMedia('(pointer:coarse)').matches)focusGuess();
    }));
  }
  function render(){if(disposed)return;language=locale();const current=day();if(current!==today){crosshair={lat:0,lon:0};Object.assign(view,{x:0,y:0,k:1});today=current;key=gameKey(today,id,language);state=readState(key,id,initialState(id))}else{const nextKey=gameKey(today,id,language);if(nextKey!==key){key=nextKey;state=readState(key,id,initialState(id))}}
    if(countries&&Array.isArray(state.guesses)&&state.guesses.some(code=>!countries.some(country=>country.code===code)))state=initialState(id);
    ({chain:renderChain,map:renderMap,globe:renderGlobe,flag:renderFlag,five:renderFive})[id]();
  }
  const onLanguage=()=>render();
  window.addEventListener('collon:languagechange',onLanguage);
  timer=setInterval(()=>{if(disposed)return;if(day()!==today){render();return}if(id!=='map'||state.results[state.round]||state.round>=5)return;const left=Math.max(0,Math.ceil((state.deadline-Date.now())/1000));const display=element.querySelector('[data-time]');if(display)display.textContent=left;if(left===0){state.results[state.round]={timeout:true,points:0};save();render()}},id==='map'?250:1000);
  render();
  return ()=>{disposed=true;window.removeEventListener('collon:languagechange',onLanguage);if(timer)clearInterval(timer)};
}
