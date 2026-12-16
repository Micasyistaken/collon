import {dailyStorage} from './daily-storage.js';
import {DECK_START,deal,seedDay} from './daily-deck.js?v=20261216';
import {utcDayKey,dailyIndex,dailySample} from './daily-core.js';
import {dishes} from './daily-dishes-data.js';
import {editionKey} from './daily-switch.js';
import {FOOD_START,atlasRounds} from './daily-food-decks.js';

const escapeHtml=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const language=()=>window.collonI18n?.current()==='tr'?'tr':'en';
const copy={
  en:{today:'Today’s challenge',back:'All daily games',newDay:'A new challenge starts at 00:00 UTC.',saved:'Progress stays on this browser.',check:'Check order',next:'Next round',finish:'See results',reset:'Reset',submit:'Submit trace',correct:'Correct',tryAgain:'Try again',reveal:'Reveal solution',confirmReveal:'Tap again to reveal the solution and end today’s game.',solved:'Solved',complete:'Challenge complete',tomorrow:'Come back tomorrow for a new puzzle.',score:'Score',round:'Round',of:'of',source:'Fact source',photo:'Photo',instructions:'How to play',remaining:'Attempts left',historyHelp:'Move all six sourced events into chronological order. You have three checks.',historyOrder:'Arrange from earliest to latest',historyMoveUp:'Move earlier',historyMoveDown:'Move later',historyIncorrect:'Some events are still out of order.',borderHelp:'Trace the missing border between the two countries. Drag on the map, or focus it and use arrows plus Space to draw. Score 60% in three traces. The dots mark the ends.',borderResult:'Trace accuracy',borderKeyboard:'Keyboard: arrow keys move the cursor; Space starts or stops a trace.',borderShort:'Draw at least two points before submitting.',foodHelp:'Five photos. Name the dish in the picture or the country it comes from. Each choice is final.',foodCountry:'Which country is the dish in the photo from?',foodDish:'Which dish is in the photo?',foodClose:'Which dish is in this close-up?',foodAssociation:'Cuisine association',oneHelp:'Fill each uninterrupted row and column run with 1 through the run length, once each. Walls split the runs.',oneKey:'Arrow keys move between cells; press a number to enter it. Backspace clears it.',oneInvalid:'Check every row and column segment.',oneFill:'Fill every empty cell before checking.',puttHelp:'Drag backward from the ball and release to putt. Avoid the water and finish in at most eight strokes.',puttKey:'Keyboard: arrows aim; + and − change power; Space putts.',puttShots:'Strokes',puttWater:'Water! The ball returned to its last position.',puttAim:'Aim',puttShoot:'Putt',puttPower:'Power',puttOver:'Eight strokes used. Try a new course tomorrow.',puttWin:'In the cup!'},
  tr:{today:'Günün oyunu',back:'Tüm günlük oyunlar',newDay:'Yeni oyun 00.00 UTC’de başlar.',saved:'İlerlemen bu tarayıcıda saklanır.',check:'Sıralamayı kontrol et',next:'Sonraki tur',finish:'Sonuçları gör',reset:'Sıfırla',submit:'Çizimi gönder',correct:'Doğru',tryAgain:'Tekrar dene',reveal:'Çözümü göster',confirmReveal:'Çözümü gösterip bugünkü oyunu bitirmek için tekrar dokun.',solved:'Çözüldü',complete:'Oyun tamamlandı',tomorrow:'Yeni bulmaca için yarın tekrar gel.',score:'Puan',round:'Tur',of:'/',source:'Bilgi kaynağı',photo:'Fotoğraf',instructions:'Nasıl oynanır',remaining:'Kalan hak',historyHelp:'Kaynaklı altı olayı eskiden yeniye sırala. Üç kontrol hakkın var.',historyOrder:'Eskiden yeniye sırala',historyMoveUp:'Daha eskiye taşı',historyMoveDown:'Daha yeniye taşı',historyIncorrect:'Bazı olaylar hâlâ yanlış sırada.',borderHelp:'İki ülke arasındaki eksik sınırı çiz. Haritada sürükle veya ok tuşları ve Boşluk ile çiz. Üç denemede %60’a ulaş. Noktalar sınırın uçları.',borderResult:'Çizim doğruluğu',borderKeyboard:'Klavye: oklarla imleci taşı; Boşluk ile çizmeyi başlat ya da bitir.',borderShort:'Göndermeden önce en az iki nokta çiz.',foodHelp:'Beş fotoğraf. Resimdeki yemeği ya da ait olduğu ülkeyi bul. Her turda seçimin son kararın.',foodCountry:'Fotoğraftaki yemek hangi ülkenin?',foodDish:'Fotoğraftaki yemek hangisi?',foodClose:'Yakın çekimdeki yemek hangisi?',foodAssociation:'Mutfak bağlantısı',oneHelp:'Duvarlarla ayrılan her yatay ve dikey diziyi 1’den dizi uzunluğuna kadar her sayıyı bir kez kullanarak doldur.',oneKey:'Oklarla hücreler arasında gez; sayı tuşuyla gir. Geri silme tuşu temizler.',oneInvalid:'Her yatay ve dikey diziyi kontrol et.',oneFill:'Kontrol etmeden önce boş hücreleri doldur.',puttHelp:'Topu geriye doğru çekip bırakarak vur. Sudan kaçın ve en fazla sekiz vuruşta bitir.',puttKey:'Klavye: oklarla nişan al; + ve − ile gücü değiştir; Boşluk ile vur.',puttShots:'Vuruş',puttWater:'Suya düştü! Top önceki yerine döndü.',puttAim:'Nişan',puttShoot:'Vur',puttPower:'Güç',puttOver:'Sekiz vuruş bitti. Yeni saha için yarın gel.',puttWin:'Delikte!'}
};
const titles={history:{en:'History Order',tr:'Tarih Sıralaması'},border:{en:'Border Trace',tr:'Sınırı Çiz'},'food-atlas':{en:'Food Atlas',tr:'Lezzet Atlası'},'one-up':{en:'Number Segments',tr:'Sayı Dizileri'},putt:{en:'Daily Putt',tr:'Günlük Putt'}};
const descriptions={history:'historyHelp',border:'borderHelp','food-atlas':'foodHelp','one-up':'oneHelp',putt:'puttHelp'};
const day=()=>utcDayKey();
const readJson=async path=>{const response=await fetch(path);if(!response.ok)throw Error(`Daily data unavailable: ${path}`);return response.json()};
const stateKey=(date,id)=>editionKey(`collon-daily-c-${id==='food-atlas'?'v2':'v1'}:${date}:${id}`);
function readState(key,initial){try{const parsed=JSON.parse(dailyStorage.getItem(key));return parsed&&typeof parsed==='object'&&['playing','won','lost'].includes(parsed.status)?{...initial,...parsed}:initial}catch{return initial}}
function saveState(key,state){try{dailyStorage.setItem(key,JSON.stringify(state))}catch{}}

export function selectHistory(bank,date){
  const shuffled=dailySample(bank,date,'collon-history-order',bank.length),chosen=[],years=new Set();
  for(const event of shuffled){if(years.has(event.year))continue;chosen.push(event);years.add(event.year);if(chosen.length===6)break}
  if(chosen.length<6)throw Error('History bank needs six distinct years');
  return chosen;
}
const segmentKey=(a,b)=>[a,b].map(p=>p.map(n=>Number(n).toFixed(3)).join(',')).sort().join('|');
function rings(geometry){const polys=geometry.type==='Polygon'?[geometry.coordinates]:geometry.coordinates;return polys.flatMap(poly=>poly)}
function segments(country){return rings(country.geometry).flatMap(ring=>ring.slice(1).map((end,i)=>[ring[i],end]))}
export function commonBorder(countryA,countryB){
  if(!countryA||!countryB)return [];
  const a=new Map(segments(countryA).map(segment=>[segmentKey(...segment),segment]));
  const shared=new Map();
  for(const segment of segments(countryB)){const key=segmentKey(...segment);if(a.has(key))shared.set(key,a.get(key))}
  return [...shared.values()];
}
export function scoreBorder(target,stroke){
  if(target.length===0||stroke.length<2)return 0;
  const distance=(point,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(point[0]-a[0]-t*dx,point[1]-a[1]-t*dy)};
  const targetPoints=target.flatMap(([a,b])=>[a,[a[0]*.5+b[0]*.5,a[1]*.5+b[1]*.5],b]);
  const coverage=targetPoints.filter(point=>stroke.slice(1).some((end,i)=>!end[2]&&distance(point,stroke[i],end)<18)).length/targetPoints.length;
  const precision=stroke.filter(point=>target.some(([a,b])=>distance(point,a,b)<25)).length/stroke.length;
  return Math.round((coverage*.7+precision*.3)*100);
}
import {active} from './daily-factory.js';
import {detailBorder,borderPanel} from './daily-border-v3.js?v=20261217b';
import {V3_START} from './daily-kit.js?v=20261217a';
const foodEdition='paella pad-thai sushi bibimbap tacos pho pizza schnitzel poutine moussaka pastel pierogi fondue fish-chips goulash'.split(' ');
export function planFoodRounds(records,date,count=3){
  if(date>=FOOD_START)return atlasRounds(dishes,date).slice(0,count);
  const added=active(date)?.food??[];
  const edition=date<'2026-12-14'?foodEdition.slice(0,8):foodEdition.concat(added.filter(d=>records.some(r=>r.id===d.id)).map(d=>d.id));
  const byId=new Map(records.map(r=>[r.id,r]));
  const bank=edition.map(id=>byId.get(id));
  if(bank.some(r=>!r||!r.name?.en||!r.name.tr||!r.country?.en||!r.country.tr||!/^https:\/\//.test(r.factSource)||!r.photo?.source?.startsWith('https://commons.wikimedia.org/wiki/File:')||(r.photo.file!==r.id+'.jpg'&&!added.some(a=>a.id===r.id&&a.photo.file===r.photo.file&&/^[a-f0-9]{32}\.jpg$/.test(r.photo.file)))||r.photo.licenseUrl!=='https://creativecommons.org/publicdomain/zero/1.0/'))throw Error('Invalid Food Atlas edition');
  let chosen;
  if(date<'2026-12-14')chosen=dailySample(bank,date,'collon-food-answers',3);
  else{
    // Each 15-day block puts every dish in each role exactly once.
    const n=bank.length,slot=dailyIndex(date,'food-v1',n*(n-1)*(n-2));
    const offsets=[];
    for(let a=1;a<n;a++)for(let b=1;b<n;b++)if(a!==b)offsets.push([0,a,b]);
    const shifts=dailySample(offsets,'v1','offsets',offsets.length)[Math.floor(slot/n)];
    const deck=dailySample(bank,'v1','dishes',n);
    chosen=shifts.map(delta=>deck[(slot+delta)%n]);
  }
  if(count===5)chosen.push(...dailySample(bank.filter(d=>!chosen.includes(d)),date,'extra-plates',2));
  return chosen.map((answer,index)=>({type:index%3===0?'country':index%3===1?'dish':'close',answer:answer.id,options:dailySample([answer,...dailySample(bank.filter(item=>item.id!==answer.id),date,`collon-food-distractors-${index}`,3)],date,`collon-food-options-${index}`,4).map(item=>item.id)}));
}

function oneSegments(size,walls){
  const segments=[];
  for(let k=0;k<size;k++){
    for(const vertical of [false,true]){
      const line=Array.from({length:size},(_,i)=>vertical?i*size+k:k*size+i);
      if(!walls||(vertical?walls.columns:walls.rows).includes(k))segments.push(line.slice(0,2),line.slice(2));
      else segments.push(line);
    }
  }
  return segments;
}
export function solveOneUp(puzzle,limit=2){
  const {size,givens}=puzzle,sets=oneSegments(size,puzzle.walls),cellSets=Array.from({length:size*size},(_,i)=>sets.filter(set=>set.includes(i))),board=givens.slice(),solutions=[];
  for(const set of sets){
    const values=set.map(i=>board[i]).filter(n=>n!==0);
    if(new Set(values).size!==values.length||values.some(n=>!Number.isInteger(n)||n<1||n>set.length))return [];
  }
  const dfs=()=>{if(solutions.length>=limit)return;let target=-1,candidates=[];for(let i=0;i<board.length;i++){if(board[i])continue;const used=new Set(cellSets[i].flatMap(set=>set.map(index=>board[index]).filter(Boolean)));const options=[1,2,3,4].filter(n=>n<=Math.min(...cellSets[i].map(s=>s.length))&&!used.has(n));if(!options.length)return;if(target<0||options.length<candidates.length){target=i;candidates=options;if(options.length===1)break}}if(target<0){solutions.push(board.slice());return}for(const n of candidates){board[target]=n;dfs();board[target]=0;if(solutions.length>=limit)return}};
  dfs();return solutions;
}
export const makeOneUp=date=>oneUp(date>=DECK_START?seedDay('one-up',date):date);
function oneUp(date){
  if(date>='2026-12-15'){
    const pair=axis=>dailySample([[0,1],[2,3]],date,'wall-'+axis,1)[0];
    const walls={rows:pair('row'),columns:pair('column')};
    const phase=Array.from({length:4},(_,i)=>dailySample([0,1],date,'phase'+i,1)[0]);
    // Each uninterrupted run contains both low and high pairs.
    const solution=Array.from({length:16},(_,i)=>{
      const row=i>>2,col=i%4,block=(row>>1)*2+(col>>1);
      const base=walls.rows.includes(row)||walls.columns.includes(col)?1:3;
      return base+((row+col+phase[block])%2);
    });
    const puzzle={size:4,walls,solution,givens:solution.slice()};
    for(const i of dailySample(solution.map((_,n)=>n),date,'one-trim',16)){
      puzzle.givens[i]=0;
      if(solveOneUp(puzzle).length!==1)puzzle.givens[i]=solution[i];
    }
    return puzzle;
  }
  const size=4,solution=Array.from({length:size*size},(_,i)=>{const r=Math.floor(i/size),c=i%size;const block=Math.floor(r/2)*2+Math.floor(c/2);return ((r+c+(date<'2026-12-14'?dailyIndex(date,`one-block-${block}`,2):dailySample([0,1],date,'block'+block,1)[0]))%2)+1});
  const givens=Array(size*size).fill(0),order=dailySample(Array.from({length:16},(_,i)=>i),date,'one-given-order',16);
  for(const i of order){if(solveOneUp({size,givens},2).length===1)break;givens[i]=solution[i]}
  return {size,givens,solution};
}
export function makePuttCourse(date){
  const variant=dailyIndex(date,'collon-putt',8),modern=date>='2026-12-14',gapY=modern?105+dailyIndex(date,'course',133):148+(variant%3)*30,ball={x:modern?44+dailyIndex(date,'tee',53):64,y:gapY},cup={x:636,y:gapY+(modern?dailyIndex(date,'pin',59)-29:((variant%2)*2-1)*9)};
  return {width:700,height:360,ball,cup,water:[{x:270+variant*8,y:282,w:148,h:52}],obstacles:[{x:330,y:20,w:16,h:gapY-63},{x:330,y:gapY+55,w:16,h:360-(gapY+75)},{x:475+variant*4,y:modern&&gapY<125?190:38,w:38,h:38}]};
}

const BORDER_PAIRS=[['ES','PT'],['FR','ES'],['DE','FR'],['IT','FR'],['CA','US'],['NO','SE'],['IN','PK'],['AR','CL'],['BR','AR'],['DE','PL'],['FR','BE']];
const borderCache=new WeakMap();
// Left out: borders under dispute and those of overseas regions, which the named country would not suggest. Also two that break into far-apart scraps.
const BORDER_SKIP=/PS|EH|XK|TW|CY|BR-FR|FR-SR|RU-UA|IN-PK|CN-IN|CN-RU|RO-UA/;
function allBorders(countries){
  const sorted=countries.slice().sort((a,b)=>a.code<b.code?-1:1),pairs=[];
  for(let i=0;i<sorted.length;i++)for(let j=i+1;j<sorted.length;j++){
    const a=sorted[i],b=sorted[j];if(BORDER_SKIP.test(a.code+'-'+b.code))continue;
    const line=commonBorder(a,b);if(line.length<4)continue;
    const xs=line.flat().map(p=>p[0]),ys=line.flat().map(p=>p[1]);
    if(Math.max((Math.max(...xs)-Math.min(...xs))/3,(Math.max(...ys)-Math.min(...ys))/2)>=.6)pairs.push({a,b});
  }
  return pairs;
}
export function makeBorderPuzzle(countries,date){
  const version=date>=DECK_START?2:Number(date>='2026-12-14');
  const cache=borderCache.get(countries)||[];
  if(!cache[version]){
  const byCode=new Map(countries.map(country=>[country.code,country]));
  const pairs=date<'2026-12-14'?BORDER_PAIRS:BORDER_PAIRS.concat('DE-AT DE-NL DE-CH DE-DK DE-CZ FR-CH IT-AT IT-CH AT-CH AT-HU PL-CZ PL-SK SE-FI NO-FI PT-ES RO-BG GR-TR TR-BG IN-NP IN-BD US-MX BR-PE BR-UY BR-CO BR-BO BO-PE PE-CL AR-BO AR-UY CL-BO CO-VE CO-EC TH-LA TH-MM TH-KH VN-LA MN-CN CN-IN ZA-NA ZA-BW ZA-ZW KE-TZ KE-UG AO-ZM GH-CI EG-SD DZ-TN'.split(' ').filter(s=>s!=='PT-ES').map(s=>s.split('-')));
  const candidates=version===2?allBorders(countries):pairs.map(([a,b])=>({a:byCode.get(a),b:byCode.get(b)})).filter(pair=>pair.a&&pair.b&&commonBorder(pair.a,pair.b).length>=4);
  if(!candidates.length)throw Error('No sourced borders available');
  cache[version]=candidates;
  borderCache.set(countries,cache);
  }
  const available=cache[version];
  const chosen=version===2?deal(available,date,'border')[0]:available[dailyIndex(date,'collon-border',available.length)];
  // Frame the actual shared border so overseas territories cannot shrink the puzzle map.
  const points=commonBorder(chosen.a,chosen.b).flat();
  const xs=points.map(point=>point[0]),ys=points.map(point=>point[1]);
  const bounds={minX:Math.min(...xs),maxX:Math.max(...xs),minY:Math.min(...ys),maxY:Math.max(...ys)};
  const scale=Math.min(430/Math.max(3,bounds.maxX-bounds.minX),220/Math.max(2,bounds.maxY-bounds.minY));
  const centerX=(bounds.minX+bounds.maxX)/2,centerY=(bounds.minY+bounds.maxY)/2;
  const project=point=>[350+(point[0]-centerX)*scale,180-(point[1]-centerY)*scale];
  const path=country=>rings(country.geometry).map(ring=>ring.map((point,index)=>`${index?'L':'M'}${project(point).map(n=>n.toFixed(1)).join(' ')}`).join('')+'Z').join('');
  return {a:chosen.a,b:chosen.b,pathA:path(chosen.a),pathB:path(chosen.b),target:commonBorder(chosen.a,chosen.b).map(segment=>segment.map(project))};
}

function initialState(id,puzzle,date){
  if(id==='history'){
    let order=dailySample([0,1,2,3,4,5],date,'collon-history-shuffle',6);
    if(order.every((n,i)=>n===i))order=[...order.slice(1),order[0]];
    return {status:'playing',order,checks:0,notice:''};
  }
  if(id==='border')return {status:'playing',stroke:[],attempts:0,best:0,notice:''};
  if(id==='food-atlas')return {status:'playing',round:0,answers:[],notice:''};
  if(id==='one-up')return {status:'playing',cells:puzzle.givens.slice(),notice:''};
  if(id==='putt')return {status:'playing',ball:{...puzzle.ball},shots:0,angle:0,power:65,notice:''};
  throw Error(`Unknown Group C daily game: ${id}`);
}
function checkedState(key,id,puzzle,date){
  const initial=initialState(id,puzzle,date);
  try{
    const value=JSON.parse(dailyStorage.getItem(key));
    if(!value||!['playing','won','lost'].includes(value.status))return initial;
    if(id==='history'&&Array.isArray(value.order)&&value.order.length===6&&new Set(value.order).size===6&&value.order.every(n=>Number.isInteger(n)&&n>=0&&n<6)&&Number.isInteger(value.checks)&&value.checks>=0&&value.checks<=3)return {...initial,...value,notice:''};
    if(id==='border'&&Array.isArray(value.stroke)&&value.stroke.length<=1500&&value.stroke.every(point=>Array.isArray(point)&&(point.length===2||point.length===3&&point[2]===1)&&point.every(Number.isFinite))&&Number.isInteger(value.attempts)&&value.attempts>=0&&value.attempts<=3&&Number.isFinite(value.best))return {...initial,...value,notice:''};
    if(id==='food-atlas'&&Number.isInteger(value.round)&&value.round>=0&&value.round<=5&&Array.isArray(value.answers)&&value.answers.length<=5&&value.answers.length>=value.round&&value.answers.length<=value.round+1&&value.answers.every((answer,i)=>puzzle[i].options.includes(answer))){
      const right=value.answers.filter((answer,i)=>answer===puzzle[i].answer).length;
      return {...initial,round:value.round,answers:value.answers,score:right,status:value.round<5?'playing':right>=3?'won':'lost'};
    }
    if(id==='one-up'&&Array.isArray(value.cells)&&value.cells.length===16&&value.cells.every(n=>Number.isInteger(n)&&n>=0&&n<=(puzzle.walls?4:2))&&value.cells.every((n,i)=>!puzzle.givens[i]||n===puzzle.givens[i]))return {...initial,...value,notice:''};
    if(id==='putt'&&value.ball&&Number.isFinite(value.ball.x)&&Number.isFinite(value.ball.y)&&value.ball.x>=0&&value.ball.x<=700&&value.ball.y>=0&&value.ball.y<=360&&Number.isInteger(value.shots)&&value.shots>=0&&value.shots<=8&&Number.isFinite(value.angle)&&Number.isFinite(value.power))return {...initial,...value,notice:''};
  }catch{}
  return initial;
}

export async function mountGroupC(id,element){
  if(!titles[id])throw Error(`Unknown Group C daily game: ${id}`);
  if(id==='history'&&utcDayKey()>='2026-12-16')return (await import('./daily-history-v2.js?v=20261216')).mountHistory2(element);
  if(id==='putt'&&utcDayKey()>='2026-12-16')return (await import('./daily-putt-v2.js?v=20261217a')).mountPutt2(element);
 // An open page moves to the new edition the moment its first UTC day begins.
 if(id==='history'||id==='putt'){const hop=setInterval(()=>{if(!element.isConnected)clearInterval(hop);else if(utcDayKey()>='2026-12-16'){clearInterval(hop);location.reload()}},1000)}
  let today=day(),disposed=false,raf=0,dayTimer=0,dragging=false,drawing=false,cursor={x:350,y:180};
  let bank=null,puzzle=null;
  if(id==='history')bank=await readJson('./assets/daily-extra-c-history.json');
  if(id==='food-atlas')bank=await readJson('./assets/daily-extra-c-food.json');
  let atlas=null;
  if(id==='border')[{countries:bank},atlas]=await Promise.all([readJson('./assets/daily-world.json'),readJson('./assets/daily-atlas-detail.json')]);
  const borderFor=date=>{const p=makeBorderPuzzle(bank,date),fine=date>=V3_START&&detailBorder(atlas,p.a.code,p.b.code);return fine?{...p,...fine,fine:true}:p};
  const original=bank;
  const foodFor=date=>{bank=date>=FOOD_START?dishes:original.concat(active(date)?.food??[]);return planFoodRounds(bank,date,5)};
  const makePuzzle=date=>id==='history'?selectHistory(bank,date):id==='border'?borderFor(date):id==='food-atlas'?foodFor(date):id==='one-up'?makeOneUp(date):makePuttCourse(date);
  puzzle=makePuzzle(today);
  let key=stateKey(today,id),state=checkedState(key,id,puzzle,today);
  const t=()=>copy[language()];
  const save=()=>saveState(key,state);
  const notice=()=>state.notice?`<p class="daily-c-notice" role="status">${escapeHtml(state.notice)}</p>`:'';
  const result=(label,detail='')=>`<div class="daily-c-finish" role="status"><span>${escapeHtml(label)}</span>${detail?`<strong>${escapeHtml(detail)}</strong>`:''}<p>${t().tomorrow}</p><a class="btn pri" href="#/gunluk">${t().back}</a></div>`;
  const progress=(current,total)=>`<div class="daily-game-progress"><span>${t().round} ${Math.min(current,total)} / ${total}</span><div class="daily-progress-track"><i style="width:${Math.min(100,current/total*100)}%"></i></div></div>`;
  const shell=body=>{element.dataset.dailyGame=id;element.dataset.dailyStatus=state.status;element.innerHTML=`<div class="daily-play daily-c-play"><header class="daily-play-head"><div><span class="eyebrow">${t().today} · ${today}</span><h1>${titles[id][language()]}</h1><p>${t()[descriptions[id]]}</p></div><a class="btn out" href="#/gunluk">← ${t().back}</a></header>${body}<p class="daily-fineprint">${t().saved} · ${t().newDay}</p></div>`};
  const countryName=country=>new Intl.DisplayNames([language()],[{type:'region'}][0]).of(country.code)||country.name;
  const eventTitle=event=>{
    const value=event[language()];
    return language()==='tr'?value.replace(/^(İlk Çağ'daki|Orta Çağ'daki|Osmanlı dönemindeki|Dünya savaşları kapsamındaki|Yakın dönemdeki|Avrupa tarihindeki)\s+/i,'').replace(/,\s*$/,''):
      value.replace(/^(the recent|the medieval|the|recent)\s+/i,'').replace(/\s+(in (the )?(Antiquity|Ancient Era|First Age|Middle Ages|European history)|during the Ottoman period|within the scope of (the )?[Ww]orld [Ww]ars|a part of (the )?[Ww]orld [Ww]ars),?$/i,'').replace(/,\s*$/,'');
  };
  function renderHistory(){
    const ordered=puzzle.slice().sort((a,b)=>a.year-b.year),done=state.status!=='playing';
    const rows=state.order.map((index,position)=>{const event=puzzle[index];return `<li class="${done&&event===ordered[position]?'exact':''}"><span class="daily-c-position">${position+1}</span><span class="daily-c-event">${escapeHtml(eventTitle(event))}${done?`<small>${escapeHtml(event.yearLabel)} · <a href="${escapeHtml(event.sourceUrl)}" target="_blank" rel="noopener noreferrer">${t().source}</a></small>`:''}</span>${done?'':`<span class="daily-c-movers"><button type="button" data-move="up" data-index="${position}" ${position===0?'disabled':''} aria-label="${t().historyMoveUp}: ${escapeHtml(eventTitle(event))}">↑</button><button type="button" data-move="down" data-index="${position}" ${position===5?'disabled':''} aria-label="${t().historyMoveDown}: ${escapeHtml(eventTitle(event))}">↓</button></span>`}</li>`}).join('');
    shell(`<section class="daily-c-panel"><div class="daily-c-toolbar"><strong>${t().historyOrder}</strong><span>${t().remaining}: ${3-state.checks}</span></div><ol class="daily-c-history">${rows}</ol>${done?`${result(state.status==='won'?t().solved:t().complete)}<div class="daily-c-answer"><strong>${t().correct}</strong><p>${ordered.map(event=>`${escapeHtml(event.yearLabel)} · ${escapeHtml(eventTitle(event))}`).join(' → ')}</p></div>`:`<button class="btn pri" type="button" data-action="history-check">${t().check}</button>`}${notice()}</section>`);
  }
  function renderBorder(){
    const points=puzzle.target.flat();
    const farthest=from=>points.reduce((best,p)=>Math.hypot(p[0]-from[0],p[1]-from[1])>Math.hypot(best[0]-from[0],best[1]-from[1])?p:best);
    const from=farthest(points[0]),to=farthest(from);
    const markers=[from,to].map(([x,y])=>'<circle class="trace-end" cx="'+x+'" cy="'+y+'" r="8"/>').join('');

    const done=state.status!=='playing',stroke=tracePath(),targetPath=puzzle.target.map(([a,b])=>`M${a.join(' ')}L${b.join(' ')}`).join('');
    if(puzzle.fine){shell(borderPanel(puzzle,{tr:language()==='tr',done,esc:escapeHtml,name:countryName,left:`${t().remaining}: ${3-state.attempts}`,help:`${t().borderHelp} ${t().borderKeyboard}`,markers,stroke,cursor,erase,submit:t().submit,reset:t().reset,notice:notice(),result:done?result(state.status==='won'?t().solved:t().complete,`${state.best}%`):''}));return}
    shell(`<section class="daily-c-panel"><div class="daily-c-toolbar"><strong>${escapeHtml(countryName(puzzle.a))} · ${escapeHtml(countryName(puzzle.b))}</strong><span>${t().remaining}: ${3-state.attempts}</span></div>${done?'':`<div class="grade-tabs"><button data-action="pen" aria-pressed="${!erase}">${language()==='tr'?'Kalem':'Pen'}</button><button data-action="eraser" aria-pressed="${erase}">${language()==='tr'?'Silgi':'Eraser'}</button></div>`}<svg class="daily-c-border-map"  viewBox="0 0 700 360" role="button" tabindex="${done?'-1':'0'}" aria-label="${t().borderHelp}"><rect width="700" height="360" class="daily-c-sea"/><path d="${puzzle.pathA}" class="daily-c-land"/><path d="${puzzle.pathB}" class="daily-c-land secondary"/>${done?`<path d="${targetPath}" class="daily-c-border-answer"/>`:''}${markers}<path class="daily-c-border-stroke" d="${stroke}"/><circle class="daily-c-border-cursor" cx="${cursor.x}" cy="${cursor.y}" r="5"/></svg><p class="daily-c-hint">${t().borderKeyboard}</p>${done?result(state.status==='won'?t().solved:t().complete,`${state.best}%`):`<div class="daily-c-actions"><button class="btn pri" type="button" data-action="border-submit">${t().submit}</button><button class="btn out" type="button" data-action="border-reset">${t().reset}</button></div>`}${notice()}<p class="daily-c-credit">Natural Earth · <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener noreferrer">Public domain geography</a></p></section>`);
  }
  function renderFood(){
    const done=state.status!=='playing',score=state.answers.filter((answer,index)=>answer===puzzle[index].answer).length;
    if(done){shell(`${progress(5,5)}<section class="daily-c-panel">${result(state.status==='won'?t().solved:t().complete,`${score} / 5`)}</section>`);return}
    const round=puzzle[state.round],byId=new Map(bank.map(item=>[item.id,item])),answer=byId.get(round.answer),choice=state.answers[state.round],isPhoto=true;
    const prompt=round.type==='country'?t().foodCountry:round.type==='dish'?t().foodDish:t().foodClose;
    const options=round.options.map(optionId=>{const item=byId.get(optionId),label=round.type==='country'?item.country[language()]:item.name[language()];return `<button type="button" data-food-choice="${escapeHtml(optionId)}" class="daily-c-food-option${choice===optionId?' chosen':''}" ${choice?'disabled':''}>${escapeHtml(label)}</button>`}).join('');
    const photo=isPhoto||choice?`<figure class="daily-c-food-photo${round.type==='close'?' close':''}"><img src="assets/${today>=FOOD_START?'daily-dishes':'daily-extra-c-food'}/${escapeHtml(answer.photo.file)}" alt="${choice?escapeHtml(answer.name[language()]):t().photo}" loading="eager">${choice?`<figcaption>${t().photo}: <a href="${escapeHtml(answer.photo.source)}" target="_blank" rel="noopener noreferrer">${escapeHtml(answer.photo.creator)}</a> · <a href="${escapeHtml(answer.photo.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(answer.photo.license)}</a></figcaption>`:''}</figure>`:'';
    shell(`${progress(state.round+1,5)}<section class="daily-c-panel"><div class="daily-c-food-layout">${photo}<div class="daily-c-food-task"><span class="daily-c-kicker">${t().round} ${state.round+1} / 5</span><h2>${prompt}</h2><div class="daily-c-food-options">${options}</div>${choice?`<div class="daily-feedback"><b>${choice===round.answer?t().correct:t().tryAgain}</b><span>${t().foodAssociation}: ${escapeHtml(answer.name[language()])} · ${escapeHtml(answer.country[language()])}</span></div><a class="daily-c-source" href="${escapeHtml(answer.factSource)}" target="_blank" rel="noopener noreferrer">${t().source} ↗</a><button class="btn pri" type="button" data-action="food-next">${state.round===4?t().finish:t().next}</button>`:''}${notice()}</div></div></section>`);
  }
  function renderOne(){
    const done=state.status!=='playing',cells=state.cells.map((number,index)=>`<button type="button" data-one-cell="${index}" class="daily-c-one-cell${puzzle.givens[index]?' given':''}${index%4===1&&(!puzzle.walls||puzzle.walls.rows.includes(index>>2))?' edge-right':''}${Math.floor(index/4)===1&&(!puzzle.walls||puzzle.walls.columns.includes(index%4))?' edge-bottom':''}" ${puzzle.givens[index]||done?'disabled':''} aria-label="${t().round} ${Math.floor(index/4)+1}, ${index%4+1}: ${number||'—'}">${number||''}</button>`).join('');
    shell(`<section class="daily-c-panel daily-c-one-layout"><div><div class="daily-c-one-grid" role="group" aria-label="${titles[id][language()]}">${cells}</div><p class="daily-c-hint">${t().oneKey}</p></div><div class="daily-c-one-side"><p>${t().oneHelp}</p>${done?result(state.status==='won'?t().solved:t().complete):`<div class="daily-c-actions"><button class="btn pri" type="button" data-action="one-check">${t().check}</button><button class="btn out" type="button" data-action="one-reveal">${t().reveal}</button></div>`}${notice()}</div></section>`);
  }
  function renderPutt(){
    const done=state.status!=='playing',course=puzzle;
    shell(`<section class="daily-c-panel"><div class="daily-c-toolbar"><strong>${t().puttShots}: ${state.shots} / 8</strong><span>${t().puttPower}: ${state.power}</span></div><svg class="daily-c-putt-board" viewBox="0 0 700 360" role="button" tabindex="${done?'-1':'0'}" aria-label="${t().puttHelp}"><rect x="1" y="1" width="698" height="358" rx="16" class="daily-c-putt-grass"/><path d="M40 180H660" class="daily-c-putt-fairway"/>${course.water.map(w=>`<rect x="${w.x}" y="${w.y}" width="${w.w}" height="${w.h}" rx="15" class="daily-c-putt-water"/>`).join('')}${course.obstacles.map(o=>`<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="7" class="daily-c-putt-obstacle"/>`).join('')}<circle cx="${course.cup.x}" cy="${course.cup.y}" r="13" class="daily-c-putt-cup"/><path d="M${course.cup.x} ${course.cup.y-13}v-25l20 8-20 7" class="daily-c-putt-flag"/><line class="daily-c-putt-aim" x1="${state.ball.x}" y1="${state.ball.y}" x2="${state.ball.x+Math.cos(state.angle*Math.PI/180)*Math.min(80,state.power)}" y2="${state.ball.y+Math.sin(state.angle*Math.PI/180)*Math.min(80,state.power)}"/><circle class="daily-c-putt-ball" cx="${state.ball.x}" cy="${state.ball.y}" r="10"/></svg><p class="daily-c-hint">${t().puttKey}</p>${done?result(state.status==='won'?t().puttWin:t().puttOver,`${state.shots} ${t().puttShots.toLowerCase()}`):`<div class="daily-c-putt-controls"><label>${t().puttAim}<input type="range" data-putt-angle min="-180" max="180" value="${state.angle}"></label><label>${t().puttPower}<input type="range" data-putt-power min="10" max="100" value="${state.power}"></label><button class="btn pri" type="button" data-action="putt-shoot">${t().puttShoot}</button></div>`}${notice()}</section>`);
  }
  function render(){if(disposed)return;({history:renderHistory,border:renderBorder,'food-atlas':renderFood,'one-up':renderOne,putt:renderPutt})[id]()}
  function resetDay(){const current=day();if(current===today)return;cancelAnimationFrame(raf);raf=0;today=current;puzzle=makePuzzle(today);key=stateKey(today,id);state=checkedState(key,id,puzzle,today);render()}
  function pointOn(svg,event){const point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;const mapped=point.matrixTransform(svg.getScreenCTM().inverse());return [Math.max(0,Math.min(700,mapped.x)),Math.max(0,Math.min(360,mapped.y))]}
  let erase=false;
  const tracePath=()=>state.stroke.map(([x,y,start],i)=>(!i||start?'M':'L')+x+' '+y).join(' ');
  function markPoint(point,start=false){
    if(!erase){
      if(state.stroke.length<1500)state.stroke.push(start?[...point,1]:point);
      return;
    }
    let gap=false;
    state.stroke=state.stroke.filter(p=>{
      if(Math.hypot(p[0]-point[0],p[1]-point[1])<=15){gap=true;return false}
      if(gap)p[2]=1;
      gap=false;return true;
    });
  }
  function updateBorderVisual(){const svg=element.querySelector('.daily-c-border-map');if(!svg)return;svg.querySelector('.daily-c-border-stroke')?.setAttribute('d',tracePath());svg.querySelector('.daily-c-border-cursor')?.setAttribute('cx',cursor.x);svg.querySelector('.daily-c-border-cursor')?.setAttribute('cy',cursor.y)}
  function shoot(){
    if(id!=='putt'||state.status!=='playing'||raf)return;
    const start={...state.ball};let x=start.x,y=start.y,vx=Math.cos(state.angle*Math.PI/180)*state.power*.2,vy=Math.sin(state.angle*Math.PI/180)*state.power*.2,steps=0,water=false;
    state.shots++;
    const frames=[];
    const inside=(px,py,rect)=>px>=rect.x-9&&px<=rect.x+rect.w+9&&py>=rect.y-9&&py<=rect.y+rect.h+9;
    while(steps<650){
      const oldX=x,oldY=y;x+=vx;y+=vy;vx*=.975;vy*=.975;steps++;
      if(x<10||x>690){x=Math.max(10,Math.min(690,x));vx=-vx*.75}if(y<10||y>350){y=Math.max(10,Math.min(350,y));vy=-vy*.75}
      for(const obstacle of puzzle.obstacles)if(inside(x,y,obstacle)){x=oldX;y=oldY;vx=-vx*.72;vy=-vy*.72;break}
      if(puzzle.water.some(rect=>inside(x,y,rect))){x=start.x;y=start.y;water=true;vx=0;vy=0}
      if(Math.hypot(x-puzzle.cup.x,y-puzzle.cup.y)<17){x=puzzle.cup.x;y=puzzle.cup.y;state.status='won';vx=0;vy=0}
      frames.push([x,y]);
      if(Math.hypot(vx,vy)<.12||state.status==='won')break;
    }
    // Commit the complete shot before animation so reload never costs a stroke.
    state.ball={x,y};state.notice=water?t().puttWater:'';
    if(state.status==='playing'&&state.shots>=8)state.status='lost';
    save();
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){render();return}
    let frame=0;const started=performance.now();
    const step=()=>{
      frame=Math.max(frame,Math.floor((performance.now()-started)/9));if(frame>=frames.length){raf=0;render();return}
      const [cx,cy]=frames[frame++],ball=element.querySelector('.daily-c-putt-ball');
      ball?.setAttribute('cx',cx);ball?.setAttribute('cy',cy);
      raf=requestAnimationFrame(step);
    };
    step();
  }
  function onClick(event){
    if(state.status!=='playing')return;
    const move=event.target.closest('[data-move]');
    if(id==='history'&&move){const index=Number(move.dataset.index),other=index+(move.dataset.move==='up'?-1:1);if(other<0||other>5)return;[state.order[index],state.order[other]]=[state.order[other],state.order[index]];state.notice='';save();render();const target=element.querySelector('[data-index="'+other+'"][data-move="'+move.dataset.move+'"]:enabled')||element.querySelector('[data-index="'+other+'"]:enabled');
      target?.focus({preventScroll:true});
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)target?.closest('li').animate([{transform:'translateY('+((index-other)*36)+'px)'},{transform:'none'}],{duration:190});
      return}
    const food=event.target.closest('[data-food-choice]');
    if(id==='food-atlas'&&food&&!state.answers[state.round]){state.answers[state.round]=food.dataset.foodChoice;save();render();return}
    const cell=event.target.closest('[data-one-cell]');
    if(id==='one-up'&&cell){const index=Number(cell.dataset.oneCell);if(puzzle.givens[index])return;state.cells[index]=(state.cells[index]+1)%(puzzle.walls&&!puzzle.walls.rows.includes(index>>2)&&!puzzle.walls.columns.includes(index%4)?5:3);state.notice='';save();render();element.querySelector(`[data-one-cell="${index}"]`)?.focus();return}
    const action=event.target.closest('[data-action]')?.dataset.action;
    if(action==='history-check'){
      if(state.checkedOrder===state.order.join())return;state.checkedOrder=state.order.join();state.checks++;const sorted=puzzle.map((item,index)=>({year:item.year,index})).sort((a,b)=>a.year-b.year).map(item=>item.index);
      state.status=state.order.every((value,index)=>value===sorted[index])?'won':state.checks>=3?'lost':'playing';state.notice=state.status==='playing'?t().historyIncorrect+' · '+state.order.filter((value,i)=>sorted[i]===value).length+'/6':'';save();render();return
    }
    if(action==='pen'||action==='eraser'){drawing=false;erase=action==='eraser';render();return}
    if(action==='border-reset'){drawing=false;state.stroke=[];state.notice='';save();render();return}
    if(action==='border-submit'){if(!state.stroke.some((p,i)=>i&&!p[2])){state.notice=t().borderShort;render();return}const score=scoreBorder(puzzle.target,state.stroke);state.best=Math.max(state.best,score);state.attempts++;drawing=false;state.status=score>=60?'won':state.attempts>=3?'lost':'playing';state.notice=state.status==='playing'?`${t().borderResult}: ${score}%`:'';save();render();return}
    if(action==='food-next'){
      if(!state.answers[state.round])return;
      state.score=state.answers.filter((answer,index)=>answer===puzzle[index].answer).length;
      state.round++;if(state.round>=5)state.status=state.answers.filter((answer,index)=>answer===puzzle[index].answer).length>=3?'won':'lost';state.notice='';save();render();return
    }
    if(action==='one-check'){if(state.cells.some(n=>!n))state.notice=t().oneFill;else if(state.cells.every((n,i)=>n===puzzle.solution[i])){state.status='won';state.notice=''}else state.notice=t().oneInvalid;save();render();return}
    if(action==='one-reveal'){if(state.notice!==t().confirmReveal){state.notice=t().confirmReveal;render()}else{state.status='lost';state.cells=puzzle.solution.slice();state.notice='';save();render()}return}
    if(action==='putt-shoot')shoot();
  }
  function onInput(event){if(id!=='putt'||state.status!=='playing')return;if(event.target.matches('[data-putt-angle]'))state.angle=Number(event.target.value);if(event.target.matches('[data-putt-power]'))state.power=Number(event.target.value);save();element.querySelector('.daily-c-putt-aim')?.setAttribute('x2',state.ball.x+Math.cos(state.angle*Math.PI/180)*Math.min(80,state.power));element.querySelector('.daily-c-putt-aim')?.setAttribute('y2',state.ball.y+Math.sin(state.angle*Math.PI/180)*Math.min(80,state.power));element.querySelector('.daily-c-toolbar span').textContent=`${t().puttPower}: ${state.power}`}
  function onPointerDown(event){
    if(state.status!=='playing')return;
    if(id==='border'&&event.target.closest('.daily-c-border-map')){const svg=element.querySelector('.daily-c-border-map');drawing=true;markPoint(pointOn(svg,event),true);svg.setPointerCapture(event.pointerId);save();updateBorderVisual()}
    if(id==='putt'&&!raf&&event.target.closest('.daily-c-putt-board')){dragging={x:event.clientX,y:event.clientY};element.querySelector('.daily-c-putt-board').setPointerCapture(event.pointerId)}
  }
  function onPointerMove(event){
    if(id==='border'&&drawing){const svg=element.querySelector('.daily-c-border-map'),point=pointOn(svg,event),last=state.stroke.at(-1);if(erase||!last||Math.hypot(point[0]-last[0],point[1]-last[1])>=3){markPoint(point);updateBorderVisual()}}
    if(id==='putt'&&dragging&&!raf){if(!dragging.moved&&Math.hypot(event.clientX-dragging.x,event.clientY-dragging.y)<4)return;dragging.moved=true;const svg=element.querySelector('.daily-c-putt-board'),point=pointOn(svg,event),dx=state.ball.x-point[0],dy=state.ball.y-point[1];state.angle=Math.round(Math.atan2(dy,dx)*180/Math.PI);state.power=Math.max(10,Math.min(100,Math.round(Math.hypot(dx,dy))));element.querySelector('[data-putt-angle]').value=Math.max(-180,Math.min(180,state.angle));element.querySelector('[data-putt-power]').value=state.power;onInput({target:element.querySelector('[data-putt-power]')})}
  }
  function onPointerUp(event){if(id==='border'&&drawing){drawing=false;save();render()}if(id==='putt'&&dragging){const fire=dragging.moved;dragging=false;if(fire&&event.type!=='pointercancel')shoot()}}
  function onKey(event){
    if(state.status!=='playing')return;
    const cell=event.target.closest('[data-one-cell]');
    if(id==='one-up'&&cell){const index=Number(cell.dataset.oneCell);if(['1','2',...(puzzle.walls?['3','4']:[]),'Backspace','Delete','0'].includes(event.key)){event.preventDefault();if(!puzzle.givens[index]){state.cells[index]=['Backspace','Delete','0'].includes(event.key)?0:Number(event.key);save();render();element.querySelector(`[data-one-cell="${index}"]`)?.focus()}return}const next={ArrowRight:index+1,ArrowLeft:index-1,ArrowDown:index+4,ArrowUp:index-4}[event.key];if(next!==undefined){
        event.preventDefault();
        const delta=next-index;
        for(let k=next;k>=0&&k<16;k+=delta){
          if(Math.abs(delta)===1&&(index>>2)!==(k>>2))break;
          const target=element.querySelector('[data-one-cell="'+k+'"]:enabled');
          if(target){target.focus();break}
        }
      }return}
    if(id==='border'&&event.target.closest('.daily-c-border-map')){const delta={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[event.key];if(delta){event.preventDefault();cursor={x:Math.max(0,Math.min(700,cursor.x+delta[0])),y:Math.max(0,Math.min(360,cursor.y+delta[1]))};if(drawing&&state.stroke.length<1500)markPoint([cursor.x,cursor.y]);save();updateBorderVisual()}else if(event.key===' '){event.preventDefault();drawing=!drawing;if(drawing)markPoint([cursor.x,cursor.y],true);save();updateBorderVisual()}return}
    if(id==='putt'&&!raf&&event.target.closest('.daily-c-putt-board')){if(event.key===' '){event.preventDefault();if(!event.repeat)shoot()}else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){event.preventDefault();state.angle=Math.max(-180,Math.min(180,state.angle+(event.key==='ArrowUp'||event.key==='ArrowLeft'?-5:5)));save();render();element.querySelector('.daily-c-putt-board')?.focus()}else if(event.key==='+'||event.key==='-'){event.preventDefault();state.power=Math.max(10,Math.min(100,state.power+(event.key==='+'?5:-5)));save();render();element.querySelector('.daily-c-putt-board')?.focus()}}
  }
  const onLanguage=()=>render();
  element.addEventListener('click',onClick);element.addEventListener('input',onInput);element.addEventListener('pointerdown',onPointerDown);element.addEventListener('pointermove',onPointerMove);element.addEventListener('pointerup',onPointerUp);element.addEventListener('pointercancel',onPointerUp);element.addEventListener('keydown',onKey);window.addEventListener('collon:languagechange',onLanguage);
  dayTimer=setInterval(resetDay,1000);render();
  return ()=>{disposed=true;cancelAnimationFrame(raf);clearInterval(dayTimer);window.removeEventListener('collon:languagechange',onLanguage);element.removeEventListener('click',onClick);element.removeEventListener('input',onInput);element.removeEventListener('pointerdown',onPointerDown);element.removeEventListener('pointermove',onPointerMove);element.removeEventListener('pointerup',onPointerUp);element.removeEventListener('pointercancel',onPointerUp);element.removeEventListener('keydown',onKey)};
}
