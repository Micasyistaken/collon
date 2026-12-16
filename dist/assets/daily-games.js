import {editionKey} from './daily-switch.js';
import {dailyStorage} from './daily-storage.js';
import {lexicon} from './daily-lexicon-v1.js';
import {DECK_START,deal,rested} from './daily-deck.js?v=20261216';
import {utcDayKey,dailyIndex,dailySample,dailyRegion,normalizeWord,evaluateFive,fiveKeyGrades,haversineKm,bearingDirection,mapScore} from './daily-core.js?v=2';
import {fiveLetterWords} from './daily-words.js';
import {chainAccepts,chainRounds} from './daily-chain.js';
import {loadAtlas,mountAtlas,newView} from './daily-atlas.js?v=20261217b';

const labels={
  en:{back:'All daily games',today:'Today’s challenge',play:'Play',round:'Round',of:'of',score:'Score',next:'Next round',finish:'See results',again:'Come back tomorrow for a new challenge.',answer:'Answer',yourGuess:'Your guess',time:'Time left',seconds:'seconds',mapHelp:'Five places, no clock. Tap the map to drop your pin, then confirm. Closer pins score more.',mapKey:'Drag to move, scroll or pinch to zoom.',mapSubmit:'Confirm pin',timeout:'Time is up',km:'km away',points:'points',globeHelp:'Find today’s hidden country. Each guess is colored by its distance: the darker the red, the closer you are.',flagHelp:'Three flags, nine guesses each. Each try reveals more of the flag and gives a direction clue.',wordHelp:'Guess the five-letter word in six tries. Green is in the right place; yellow is in the word elsewhere.',chainHelp:'Five links a day. Find the word that joins the clues. You have three tries for each link.',guess:'Guess',typeCountry:'Type a country',typeWord:'Type a five-letter word',typeAnswer:'Your connecting word',submit:'Submit guess',invalidCountry:'Choose a country from the list.',invalidWord:'Enter exactly five letters.',invalidDictionary:'That word is not in the dictionary.',already:'You already guessed that country.',correct:'Correct!',incorrect:'Not quite',lost:'No attempts left',won:'Solved',done:'Completed',progress:'Progress saved for today',two:'Find the word that links both clues',three:'One word fits all three clues',closest:'Find the synonym',share:'Copy result',copied:'Result copied',rank:'Daily games',instructions:'How to play',remaining:'Attempts left',target:'Find this place',distance:'Distance',direction:'Direction',newDay:'A new challenge starts at 00:00 UTC.',browserStore:'Progress is saved on this browser.'},
  tr:{back:'Tüm günlük oyunlar',today:'Günün oyunu',play:'Oyna',round:'Tur',of:'/',score:'Puan',next:'Sonraki tur',finish:'Sonuçları gör',again:'Yeni oyun için yarın tekrar gel.',answer:'Cevap',yourGuess:'Tahminin',time:'Kalan süre',seconds:'saniye',mapHelp:'Beş yer, süre yok. Haritaya dokunup pini bırak, sonra onayla. Ne kadar yakınsan o kadar çok puan.',mapKey:'Sürükleyerek gez, tekerlekle ya da iki parmakla yakınlaştır.',mapSubmit:'Seçimi onayla',timeout:'Süre doldu',km:'km uzakta',points:'puan',globeHelp:'Günün gizli ülkesini bul. Her tahmin uzaklığına göre boyanır: kırmızı koyulaştıkça yaklaşıyorsun.',flagHelp:'Üç bayrak, her biri için dokuz tahmin. Her tahmin bayrağın bir bölümünü ve yön ipucunu açar.',wordHelp:'Beş harfli kelimeyi altı tahminde bul. Yeşil doğru yerde, sarı kelimede başka bir yerde demektir.',chainHelp:'Günde beş bağlantı. İpuçlarını birleştiren kelimeyi bul. Her bağlantı için üç deneme hakkın var.',guess:'Tahmin et',typeCountry:'Ülke yaz',typeWord:'Beş harfli kelime yaz',typeAnswer:'Bağlantı kelimesi',submit:'Tahmini gönder',invalidCountry:'Listeden bir ülke seç.',invalidWord:'Tam olarak beş harf gir.',invalidDictionary:'Bu kelime sözlükte bulunmuyor.',already:'Bu ülkeyi zaten tahmin ettin.',correct:'Doğru!',incorrect:'Olmadı',lost:'Tahmin hakkın bitti',won:'Bildin',done:'Tamamlandı',progress:'Bugünkü ilerlemen kaydedildi',two:'İki ipucunu bağlayan kelimeyi bul',three:'Üç ipucuna da uyan tek kelimeyi bul',closest:'Eş anlamlı kelimeyi bul',share:'Sonucu kopyala',copied:'Sonuç kopyalandı',rank:'Günlük oyunlar',instructions:'Nasıl oynanır',remaining:'Kalan hak',target:'Bu yeri bul',distance:'Uzaklık',direction:'Yön',newDay:'Yeni oyun 00.00 UTC’de başlar.',browserStore:'İlerlemen bu tarayıcıda saklanır.'}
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
const gameKey=(day,id,locale)=>editionKey(`collon-daily-${id==='flag'?'v3':'v2'}:${day}:${['map','globe','flag'].includes(id)?'geo':locale}:${id}`);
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
/** Far guesses are pale yellow, near ones deepen to dark red. */
const HEAT=[[0,[110,8,38]],[800,[190,22,48]],[2500,[228,74,42]],[5500,[245,146,52]],[10000,[252,200,96]],[20000,[255,238,180]]];
export function heatColor(km){
  const i=Math.max(1,HEAT.findIndex(([d])=>km<=d)),[d0,a]=HEAT[i-1],[d1,b]=HEAT[i],t=Math.max(0,Math.min(1,(km-d0)/(d1-d0)));
  return `rgb(${a.map((v,j)=>Math.round(v+(b[j]-v)*t)).join()})`;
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
  const atlas=['map','globe'].includes(id)?await loadAtlas():null;
  let timer=null,disposed=false,crosshair={lat:0,lon:0},chart=null,view=newView();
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
  function drawAtlas(scene,label,onPick){chart?.destroy();chart=mountAtlas(element.querySelector('.atlas'),{atlas,view,scene,label,tr:language==='tr',onPick});return chart}
  const credit=()=>`<p class="atlas-credit">${language==='tr'?'Harita verisi':'Map data'}: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a></p>`;
  function renderMap(){
    const targets=mapTargets(),tr=language==='tr';if(Number.isFinite(state.pending?.lat)&&Number.isFinite(state.pending?.lon))crosshair=state.pending;
    const score=state.results.reduce((sum,row)=>sum+row.points,0);
    if(state.round>=5){shell(`${progress(t().round,5,5)}${finishBanner(false,`${score} / 5000 ${t().points}`)}`);return}
    const target=targets[state.round],result=state.results[state.round];
    shell(`${progress(t().round,state.round+1,5)}<section class="daily-puzzle daily-map"><p class="map-target"><small>${t().target}</small><strong>${esc(name(target,language))}</strong></p><div class="atlas"></div><div class="map-below">${result?`<div class="map-result" role="status"><strong>${result.timeout?t().timeout:`${Math.round(result.distance).toLocaleString(language)} km`}</strong><span>${result.timeout?'':`${tr?'uzaktasın':'away'} · `}+${result.points} ${t().points}</span></div><button class="btn pri daily-next" type="button">${state.round===4?t().finish:t().next}</button>`:`<p class="daily-map-key">${t().mapKey}<span class="for-mouse"> ${tr?'Klavye: ok tuşları, Enter.':'Keyboard: arrow keys, Enter.'}</span></p><button class="btn pri daily-map-place" type="button">${t().mapSubmit}</button>`}${message(state)}</div>${credit()}</section><p class="daily-scoreline">${t().score}: <b>${score} / 5000</b></p>`);
    const pinned=result?.pin||state.pending,scene={kind:'flat',paint:result?{[target.code]:'#12a150'}:{},marks:[],line:result?.pin?[result.pin,target]:null};
    const marks=()=>{scene.marks=[...(result?[{...target,type:'target'}]:[]),...(pinned||state.pending?[{...(result?.pin||state.pending),type:'pin'}]:[])]};marks();
    const place=()=>{if(disposed||day()!==today||state.results[state.round])return;const distance=haversineKm(crosshair.lat,crosshair.lon,target.lat,target.lon);state.results[state.round]={pin:crosshair,distance,points:mapScore(distance)};state.pending=null;save();render()};
    const confirm=element.querySelector('.daily-map-place');if(confirm)confirm.disabled=!state.pending;
    const move=point=>{crosshair=point;state.pending=point;save();confirm.disabled=false;marks();map.draw()};
    const map=drawAtlas(scene,tr?'Dünya haritası. Ok tuşları pini taşır, Enter onaylar.':'World map. Arrow keys move the pin, Enter confirms.',result?null:move);
    if(result?.pin&&fresh){const far=result.distance,mid={lon:target.lon,lat:target.lat};map.fly(mid.lon,mid.lat,Math.max(1,Math.min(6,9000/Math.max(900,far))))}
    fresh=false;
    if(!result)element.querySelector('.daily-world').addEventListener('keydown',event=>{
      const step={ArrowUp:[4,0],ArrowDown:[-4,0],ArrowLeft:[0,-4],ArrowRight:[0,4]}[event.key];
      if(step){event.preventDefault();if(!state.pending)crosshair={lat:view.lat,lon:view.lon};const k=(event.shiftKey?.25:1)/Math.max(1,view.k/1.5);move({lat:Math.max(-85,Math.min(84,crosshair.lat+step[0]*k)),lon:((crosshair.lon+step[1]*k+540)%360)-180});const p=map.at(crosshair.lon,crosshair.lat),box=element.querySelector('.daily-world');if(p&&(p[0]<30||p[1]<30||p[0]>box.clientWidth-30||p[1]>box.clientHeight-30)){view.lon=crosshair.lon;view.lat=crosshair.lat;map.draw()}}
      else if(event.key==='Enter'||event.key===' '){event.preventDefault();fresh=true;place()}
    });
    confirm?.addEventListener('click',()=>{fresh=true;place()});
    element.querySelector('.daily-next')?.addEventListener('click',()=>{state.round++;state.pending=null;view=newView();crosshair={lat:0,lon:0};save();render()});
  }
  let fresh=false;
  function renderGlobe(){
    const {target,from}=targetCountry(),tr=language==='tr',over=state.status!=='playing';
    const rows=state.guesses.map((code,i)=>{const country=countries.find(c=>c.code===code);return {country,i,km:Math.round(haversineKm(country.lat,country.lon,target.lat,target.lon))}}).sort((a,b)=>a.km-b.km);
    const paint=Object.fromEntries(rows.map(r=>[r.country.code,heatColor(r.km)]));if(over)paint[target.code]='#12a150';
    const last=state.guesses.length-1;
    shell(`<section class="daily-puzzle daily-globe"><div class="globe-view"><div class="atlas is-globe"></div>${credit()}</div><div class="daily-globe-side">${from&&!over?`<p class="globe-clue">${tr?`Gizli ülke, <b>${esc(name(from,language))}</b> merkezine <b>${Math.round(haversineKm(from.lat,from.lon,target.lat,target.lon)).toLocaleString(language)} km</b> uzakta.`:`The hidden country is <b>${Math.round(haversineKm(from.lat,from.lon,target.lat,target.lon)).toLocaleString(language)} km</b> from <b>${esc(name(from,language))}</b>.`}</p>`:''}${over?finishBanner(state.status==='won',name(target,language)):countryForm(countries,t())}${message(state)}<div class="globe-list-head"><span>${tr?'Yakından uzağa':'Closest first'}</span><span>${tr?'Tahmin':'Guess'} <b>${state.guesses.length} / 20</b></span></div>${rows.length?`<ol class="globe-list">${rows.map(r=>`<li><button type="button" data-fly="${r.country.code}" class="${r.i===last?'is-last':''}"><i style="background:${over&&r.country===target?'#12a150':heatColor(r.km)}"></i><span>${esc(name(r.country,language))}</span><b>${r.km.toLocaleString(language)} km</b></button></li>`).join('')}</ol>`:`<p class="globe-empty">${tr?'İlk tahmininle başla. Tahminlerin burada sıralanır.':'Start with any country. Your guesses line up here.'}</p>`}</div></section>`);
    const marks=[...rows.map(r=>r.country).filter(c=>small(c)).map(c=>({...c,type:'dot',color:paint[c.code]})),...(over?[{...target,type:'target'}]:[])];
    const globe=drawAtlas({kind:'globe',plain:true,paint,marks},tr?'Dünya küresi. Sürükleyerek ya da ok tuşlarıyla döndür.':'Globe. Drag or use the arrow keys to turn it.');
    if(fresh){const go=over?target:countries.find(c=>c.code===state.guesses[last]);if(go)globe.fly(go.lon,go.lat)}fresh=false;
    element.querySelector('.globe-list')?.addEventListener('click',event=>{const code=event.target.closest('[data-fly]')?.dataset.fly,c=countries.find(v=>v.code===code);if(c)globe.fly(c.lon,c.lat,Math.max(view.k,small(c)?3:1.3))});
    element.querySelector('form')?.addEventListener('submit',event=>{event.preventDefault();if(!event.currentTarget.isConnected||state.status!=='playing')return;const country=countryFromInput(element.querySelector('#daily-guess').value,countries);if(!country){state.notice=t().invalidCountry;render();element.querySelector('#daily-guess')?.focus({preventScroll:true});return}if(state.guesses.includes(country.code)){state.notice=t().already;render();element.querySelector('#daily-guess')?.focus({preventScroll:true});return}state.guesses.push(country.code);state.status=country.code===target.code?'won':state.guesses.length>=20?'lost':'playing';state.notice='';save();fresh=true;render();element.querySelector('#daily-guess')?.focus({preventScroll:true})});
  }
  const small=country=>{const ring=(country.geometry.type==='Polygon'?[country.geometry.coordinates]:country.geometry.coordinates).map(p=>p[0]).flat();const x=ring.map(p=>p[0]),y=ring.map(p=>p[1]);return Math.max(...x)-Math.min(...x)<3.5&&Math.max(...y)-Math.min(...y)<3.5};
  function renderFlag(){
    const rounds=flagRound(countries,today),round=state.flags.length,target=rounds[round],won=state.status==='won',done=state.status!=='playing',tr=language==='tr',over=done&&round===2;
    const order=dailySample([0,1,2,3,4,5,6,7,8],today,'tile-'+round,9),tries=[...state.flags,...(done?[won?state.guesses.length:0]:[])],wins=tries.filter(Boolean).length;
    const reveal=done?9:Math.min(9,state.guesses.length+1),file=c=>`assets/daily-flags/${c.code.toLowerCase()}.svg`;
    const solved=n=>n?(tr?`${n}. tahminde bildin`:`Solved in ${n}`):(tr?'Bulunamadı':'Not found');
    const turn=c=>{const r=Math.PI/180,d=(target.lon-c.lon)*r;return Math.round(Math.atan2(Math.sin(d)*Math.cos(target.lat*r),Math.cos(c.lat*r)*Math.sin(target.lat*r)-Math.sin(c.lat*r)*Math.cos(target.lat*r)*Math.cos(d))/r)};
    const way=c=>(tr?{N:'kuzey',NE:'kuzeydoğu',E:'doğu',SE:'güneydoğu',S:'güney',SW:'güneybatı',W:'batı',NW:'kuzeybatı'}:{N:'north',NE:'northeast',E:'east',SE:'southeast',S:'south',SW:'southwest',W:'west',NW:'northwest'})[bearingDirection(c.lat,c.lon,target.lat,target.lon)];
    const guessRow=code=>{const c=countries.find(v=>v.code===code),hit=code===target.code,km=Math.round(haversineKm(c.lat,c.lon,target.lat,target.lon)).toLocaleString(language);return `<li class="${hit?'is-hit':''}"><img src="${file(c)}" alt="" width="40" height="30"><b>${esc(name(c,language))}</b>${hit?`<span>${t().correct}</span>`:`<span>${km} km<i aria-hidden="true" style="transform:rotate(${turn(c)}deg)">↑</i><span class="visually-hidden">${way(c)}</span></span>`}</li>`};
    shell(`<section class="daily-puzzle daily-flag flag3"><ol class="v3-pips" aria-label="${t().round} ${round+1} / 3">${rounds.map((_,i)=>`<li class="${i<tries.length?(tries[i]?'hit':'miss'):i===round?'now':''}">${i<tries.length?(tries[i]?'✓':'×'):i+1}</li>`).join('')}</ol>
    ${over?`<div class="v3-result ${wins===3?'won':''}" role="status"><strong>${wins} / 3</strong><p>${tr?'bayrağı bildin. Yarın üç yeni bayrak.':'flags found. Three new ones tomorrow.'}</p></div><ul class="flag3-all">${rounds.map((c,i)=>`<li><img src="${file(c)}" alt="" width="320" height="240"><b>${esc(name(c,language))}</b><span>${tries[i]?'✓':'×'} ${solved(tries[i])}</span></li>`).join('')}</ul>`
    :`<div class="flag3-play"><div class="daily-flag-visual"><img src="${file(target)}" alt="${done?esc(name(target,language)):tr?'Gizli bayrak':'Hidden flag'}"><div class="daily-flag-mask" aria-hidden="true">${Array.from({length:9},(_,i)=>`<i class="${order.indexOf(i)<reveal?'open':''} ${order[reveal-1]===i&&!done?'uncover':''}"></i>`).join('')}</div></div>
    <div class="daily-flag-side">${done?`<div class="flag3-told" role="status"><strong>${esc(name(target,language))}</strong><p>${solved(tries[round])}</p><button type="button" class="btn pri" data-flag-next>${t().next} →</button></div>`
      :`<h2>${tr?'Bu hangi ülkenin bayrağı?':'Whose flag is this?'}</h2>${countryForm(countries,t())}<p class="flag3-left"><span>${t().remaining}: <b>${9-state.guesses.length}</b></span><span class="flag3-dots" aria-hidden="true">${Array.from({length:9},(_,i)=>`<i class="${i<state.guesses.length?'used':''}"></i>`).join('')}</span></p>`}${message(state)}
    ${state.guesses.length?`<ol class="flag3-guesses" aria-label="${tr?'Tahminlerin, en yenisi üstte':'Your guesses, newest first'}">${state.guesses.slice().reverse().map(guessRow).join('')}</ol>`:`<p class="flag3-tip">${tr?'Her yanlış tahmin bir parça daha açar; ok ve mesafe doğru ülkeyi gösterir.':'Every wrong guess opens another piece; the arrow and distance point to the right country.'}</p>`}</div></div>`}</section>`);
    element.dataset.dailyStatus=over?(wins===3?'won':'lost'):'playing';
    const next=element.querySelector('[data-flag-next]');
    if(next){next.focus({preventScroll:true});next.onclick=()=>{if(!next.isConnected)return;state.flags.push(won?state.guesses.length:0);state.guesses=[];state.status='playing';state.notice='';save();render();element.querySelector('#daily-guess')?.focus({preventScroll:true})}}
    element.querySelector('form')?.addEventListener('submit',event=>{event.preventDefault();if(!event.currentTarget.isConnected||state.status!=='playing')return;const country=countryFromInput(element.querySelector('#daily-guess').value,countries),again=()=>{render();element.querySelector('#daily-guess')?.focus({preventScroll:true})};if(!country){state.notice=t().invalidCountry;again();return}if(state.guesses.includes(country.code)){state.notice=t().already;again();return}state.guesses.push(country.code);state.status=country.code===target.code?'won':state.guesses.length>=9?'lost':'playing';state.notice='';save();render();element.querySelector('#daily-guess')?.focus({preventScroll:true})});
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
  function render(){if(disposed)return;language=locale();const current=day();if(current!==today){crosshair={lat:0,lon:0};view=newView();today=current;key=gameKey(today,id,language);state=readState(key,id,initialState(id))}else{const nextKey=gameKey(today,id,language);if(nextKey!==key){key=nextKey;state=readState(key,id,initialState(id))}}
    if(countries&&Array.isArray(state.guesses)&&state.guesses.some(code=>!countries.some(country=>country.code===code)))state=initialState(id);
    ({chain:renderChain,map:renderMap,globe:renderGlobe,flag:renderFlag,five:renderFive})[id]();
  }
  const onLanguage=()=>render();
  window.addEventListener('collon:languagechange',onLanguage);
  timer=setInterval(()=>{if(!disposed&&day()!==today)render()},500);
  render();
  return ()=>{disposed=true;chart?.destroy();window.removeEventListener('collon:languagechange',onLanguage);if(timer)clearInterval(timer)};
}
