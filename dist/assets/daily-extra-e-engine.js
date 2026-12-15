import {DECK_START,deal} from './daily-deck.js?v=20261216';
import {lexicon} from './daily-lexicon-v1.js';
import {active} from './daily-factory.js';
import {fauna} from './daily-fauna-v1.js';
import {dailyIndex,dailySample} from './daily-core.js';

const range=n=>Array.from({length:n},(_,i)=>i);
const pick=(day,salt,count)=>{let h=2166136261;for(const char of `${day}:${salt}`){h^=char.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;return (h>>>0)%count};
const ROLLS=Array.from({length:99999},(_,i)=>i+1);
export const makeDailyRoll=day=>day>=DECK_START?deal(ROLLS,day,'daily-roll')[0]:1+pick(day,'daily-roll',99999);
const ORBS={
  en:[['2 × 3','6'],['12 ÷ 4','3'],['7 + 2','9'],['5²','25'],['3³','27'],['11 − 4','7'],['√64','8'],['4 × 4','16'],['20 ÷ 2','10'],['6 + 7','13'],['15 − 3','12'],['9 × 2','18']],
  tr:[['2 × 3','6'],['12 ÷ 4','3'],['7 + 2','9'],['5²','25'],['3³','27'],['11 − 4','7'],['√64','8'],['4 × 4','16'],['20 ÷ 2','10'],['6 + 7','13'],['15 − 3','12'],['9 × 2','18']]
};
export function makeOrbs(day,lang){const pool=day<'2026-12-14'?ORBS[lang]:range(80).map(i=>{const n=i+5,a=1+pick(day,'orb'+i,n-1);return [i%3===0?(n+a)+' − '+a:i%3===1?a+' + '+(n-a):n*2+' ÷ 2',String(n)]});const pairs=dailySample(pool,day,`orbs-${lang}`,4);return {pairs,answers:dailySample(pairs.map(p=>p[1]),day,'orbs-answers',4)}}

const WEND_BANK={
  en:['LION','MOON','STAR','TREE','WAVE','MINT','BIRD','FROG','FIRE','MATH','COLD','SHIP','BLUE','DARK','WIND','GOLD','RAIN','LAKE','HOME','BOOK','GAME','HILL','ROSE','DOVE','BEAR','FISH','SAND','PEAR','TIME','GLOW'],
  tr:['KEDİ','MASA','KAPI','KARA','SARI','MAVİ','ELMA','KUZU','KAYA','DERE','YAZI','KALE','KULE','ATEŞ','AĞAÇ','ARPA','ASMA','AYAK','AYNA','AYVA','BİNA','ÇATI','DOST','ESER','GEMİ','GECE','HAVA','IŞIK','İNCİ','İPEK','LALE','NANE','OCAK','OKUL','OYUN','PARA','RÜYA','SIRA','UMUT','UYKU','ÜZÜM','YURT']
};
import {releases as wordVersions} from './manual-words.js';
function wordPool(day,lang,key){
 const extra=wordVersions.findLast(v=>v.from<=day)?.words[key]?.[lang]||[];
 return lexicon[lang][key].concat(extra);
}
export function makeWend(day,lang){const words=dailySample(day<"2026-12-14"?WEND_BANK[lang]:wordPool(day,lang,'short'),day,`wend-${lang}`,4),grid=words.flatMap((word,row)=>row%2?[...[...word].reverse()]:[...word]),routes=range(4).map(row=>range(4).map(col=>row*4+(row%2?3-col:col)));return {words,grid,routes}}
export function validWendPath(route,grid,used){return Array.isArray(route)&&route.length===4&&new Set(route).size===4&&route.every((i,n)=>Number.isInteger(i)&&i>=0&&i<grid.length&&!used.includes(i)&&(!n||Math.abs(Math.floor(route[n-1]/4)-Math.floor(i/4))+Math.abs(route[n-1]%4-i%4)===1))}

export function makeNodes(day){
  const palette=['#5DFBC2','#D7E8FA','#3B1EFF','#80A6FF'],shift=dailyIndex(day,'nodes-colors',4);
  const jitter=day<'2026-12-14'?dailyIndex:pick;const points=range(9).map(i=>[40+(i%3)*120+jitter(day,`nodes-x-${i}`,17)-8,40+Math.floor(i/3)*120+jitter(day,`nodes-y-${i}`,17)-8]);
  const faces=[];
  for(let r=0;r<2;r++)for(let c=0;c<2;c++){
    const a=r*3+c,b=a+1,d=a+3,e=d+1,slash=pick(day,`nodes-diagonal-${r}-${c}`,2);
    if(slash)faces.push([a,b,d],[b,d,e]);else faces.push([a,b,e],[a,d,e]);
  }
  return {points,faces,colors:faces.map((_,i)=>palette[(i+shift)%4])};
}
export const PLANETS=[
  {en:'Mercury',tr:'Merkür',km:4879},{en:'Venus',tr:'Venüs',km:12104},{en:'Earth',tr:'Dünya',km:12756},{en:'Mars',tr:'Mars',km:6792},
  {en:'Jupiter',tr:'Jüpiter',km:142984},{en:'Saturn',tr:'Satürn',km:120536},{en:'Uranus',tr:'Uranüs',km:51118},{en:'Neptune',tr:'Neptün',km:49528}
];
export const NASA_PLANET_SOURCE='https://nssdc.gsfc.nasa.gov/planetary/factsheet/';
export function makeMagnitude(day){const targets=dailySample(PLANETS,day,'magnitude-targets',5);return {rounds:targets.map((target,i)=>({target,reference:PLANETS[(PLANETS.indexOf(target)+3+i)%8],source:NASA_PLANET_SOURCE}))}}
export function magnitudeScore(guess,actual){if(!(guess>0&&actual>0))return 0;return Math.max(0,Math.round(100*(1-Math.min(1,Math.abs(Math.log(guess/actual))/Math.log(10)))))}

export function makeDistricts(day){
  const spiral=[0,1,2,3,7,11,15,14,13,12,8,4,5,6,10,9],spiralGroups=Array(16).fill(0);spiral.forEach((cell,i)=>{spiralGroups[cell]=Math.floor(i/4)});
  const patterns=[range(16).map(i=>Math.floor(Math.floor(i/4)/2)*2+Math.floor(i%4/2)),range(16).map(i=>Math.floor(i/4)),range(16).map(i=>i%4),spiralGroups];
  const original=patterns[pick(day,'districts-pattern',patterns.length)],turns=pick(day,'districts-turns',4),mirror=pick(day,'districts-mirror',2),solution=Array(16);
  for(let i=0;i<16;i++){let r=Math.floor(i/4),c=i%4;if(mirror)c=3-c;for(let n=0;n<turns;n++)[r,c]=[c,3-r];solution[r*4+c]=original[i]}
  const rich=dailyIndex(day,'districts-rich',4),cells=Array(16).fill('opponent');
  for(let group=0;group<4;group++)if(group!==rich){const positions=range(16).filter(i=>solution[i]===group),friendly=dailySample(positions,day,`districts-voters-${group}`,3);for(const i of friendly)cells[i]='you'}
  if(day>='2026-12-14'){
    const minority=range(16).filter(i=>solution[i]===rich);
    for(const i of dailySample(minority,day,'minority',pick(day,'extra',3)))cells[i]='you';
  }
  return {cells,solution,groups:4,perGroup:4};
}
export function checkDistricts(puzzle,assignments){if(!Array.isArray(assignments)||assignments.length!==16||assignments.some(v=>!Number.isInteger(v)||v<0||v>3))return {valid:false,seats:0};let seats=0;for(let group=0;group<4;group++){const groupCells=range(16).filter(i=>assignments[i]===group);if(groupCells.length!==4)return {valid:false,seats:0};const seen=new Set([groupCells[0]]),stack=[groupCells[0]];while(stack.length){const i=stack.pop();for(const j of [i-4,i+4,i-1,i+1])if(groupCells.includes(j)&&!seen.has(j)&&Math.abs(Math.floor(i/4)-Math.floor(j/4))+Math.abs(i%4-j%4)===1){seen.add(j);stack.push(j)}}if(seen.size!==4)return {valid:false,seats:0};if(groupCells.filter(i=>puzzle.cells[i]==='you').length>2)seats++}return {valid:true,seats,won:seats>=3}}

export const ANIMALS=[
  {en:'Lion',tr:'Aslan',species:'Panthera leo',key:5219404,genus:'Panthera',family:'Felidae',order:'Carnivora',class:'Mammalia'},
  {en:'Tiger',tr:'Kaplan',species:'Panthera tigris',key:5219416,genus:'Panthera',family:'Felidae',order:'Carnivora',class:'Mammalia'},
  {en:'Leopard',tr:'Leopar',species:'Panthera pardus',key:5219436,genus:'Panthera',family:'Felidae',order:'Carnivora',class:'Mammalia'},
  {en:'Wolf',tr:'Kurt',species:'Canis lupus',key:5219173,genus:'Canis',family:'Canidae',order:'Carnivora',class:'Mammalia'},
  {en:'Red fox',tr:'Kızıl tilki',species:'Vulpes vulpes',key:5219243,genus:'Vulpes',family:'Canidae',order:'Carnivora',class:'Mammalia'},
  {en:'Brown bear',tr:'Boz ayı',species:'Ursus arctos',key:2433433,genus:'Ursus',family:'Ursidae',order:'Carnivora',class:'Mammalia'},
  {en:'Polar bear',tr:'Kutup ayısı',species:'Ursus maritimus',key:2433451,genus:'Ursus',family:'Ursidae',order:'Carnivora',class:'Mammalia'},
  {en:'African bush elephant',tr:'Afrika fili',species:'Loxodonta africana',key:2435350,genus:'Loxodonta',family:'Elephantidae',order:'Proboscidea',class:'Mammalia'},
  {en:'House mouse',tr:'Ev faresi',species:'Mus musculus',key:7429082,genus:'Mus',family:'Muridae',order:'Rodentia',class:'Mammalia'},
  {en:'European rabbit',tr:'Avrupa tavşanı',species:'Oryctolagus cuniculus',key:2436940,genus:'Oryctolagus',family:'Leporidae',order:'Lagomorpha',class:'Mammalia'},
  {en:'Peregrine falcon',tr:'Gökdoğan',species:'Falco peregrinus',key:2481047,genus:'Falco',family:'Falconidae',order:'Falconiformes',class:'Aves'},
  {en:'Bald eagle',tr:'Ak başlı kartal',species:'Haliaeetus leucocephalus',key:2480446,genus:'Haliaeetus',family:'Accipitridae',order:'Accipitriformes',class:'Aves'}
];
const speciesDeck=dailySample([...ANIMALS,...fauna],'v1','species',ANIMALS.length+fauna.length);
export function makeAnimals(day){
  if(day<'2026-12-14')return dailySample(ANIMALS,day,'animals-list',ANIMALS.length);
  const data=active(day),added=data?.animals;
  // Finish the initial rotation before introducing new targets.
  const elapsed=(Date.parse(day)-Date.UTC(2026,11,14))/86400000;
  const deck=added?.length?dailySample([...speciesDeck,...added],'v2','species',speciesDeck.length+added.length):speciesDeck;
  const target=elapsed<speciesDeck.length?speciesDeck[dailyIndex(day,'species',speciesDeck.length)]:deck[dailyIndex(day,'species',deck.length)];
  const photo=data?.gallery.find(r=>r.species===target.species)?.photo;
  return [photo?{...target,photo}:target,...dailySample(deck.filter(a=>a!==target),day,'animals-list',11)];
}
export function animalRank(guess,target){for(const rank of ['species','genus','family','order','class'])if(guess[rank]===target[rank])return rank;return 'kingdom'}

export const MORSE=Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((c,i)=>[c,['.-','-...','-.-.','-..','.','..-.','--.','....','..','.---','-.-','.-..','--','-.','---','.--.','--.-','.-.','...','-','..-','...-','.--','-..-','-.--','--..'][i]]));
const MORSE_WORDS={en:['WAVE','STAR','BIRD','MOON','FIRE','TREE','MINT','LION'],tr:['MASA','KAPI','KARA','SARI','ELMA','KUZU','YAZI','ARMA']};
// Four-letter words plus the five-letter ones that Morse can spell without Turkish letters.
const morseDeck=lang=>morseDeck[lang]??=[...new Set([...lexicon[lang].morse,...lexicon[lang].five.filter(w=>/^[A-Z]+$/.test(w))])];
export function makeMorse(day,lang){const pool=day<"2026-12-14"?MORSE_WORDS[lang]:wordPool(day,lang,'morse'),word=day>=DECK_START?deal(morseDeck(lang),day,'morse-'+lang)[0]:pool[dailyIndex(day,`morse-${lang}`,pool.length)];return {word,code:[...word].map(ch=>MORSE[ch]).join(' '),limit:8}}

const MYSTERY_NAMES={en:['Avery','Blake','Casey'],tr:['Ada','Bora','Cem']},WEAPONS={en:['key','rope','vase'],tr:['anahtar','ip','vazo']},ROOMS={en:['library','garden','study'],tr:['kütüphane','bahçe','çalışma odası']};
export function makeMystery(day,lang){
  const modern=day>='2026-12-14',suspects=modern?dailySample([...MYSTERY_NAMES[lang],...(lang==='tr'?['Ece','Deniz','Gül','Hale']:['Drew','Ellis','Finn','Harper'])],day,'cast',3):MYSTERY_NAMES[lang],weapons=dailySample(modern?WEAPONS[lang].concat(lang==='tr'?['saat','kalem','ayna']:['clock','pen','mirror']):WEAPONS[lang],day,'mystery-weapons',3),rooms=dailySample(modern?ROOMS[lang].concat(lang==='tr'?['mutfak','salon','teras']:['kitchen','lounge','terrace']):ROOMS[lang],day,'mystery-rooms',3),culprit=modern?pick(day,'guilty-v1',3):dailyIndex(day,'mystery-culprit',3);
  if(!modern)return {suspects,weapons,rooms,culprit,clues:[{type:'weapon',person:0,value:weapons[0]},{type:'weapon',person:1,value:weapons[1]},{type:'room',person:0,value:rooms[0]},{type:'room',person:1,value:rooms[1]},{type:'killerWeapon',value:weapons[culprit]}]}
  const puzzle={suspects,weapons,rooms,culprit,clues:[]};
  const choices=[];
  for(let person=0;person<3;person++){
    choices.push({type:'weapon',person,value:weapons[person]},{type:'room',person,value:rooms[person]},
      {type:'pair',object:weapons[person],value:rooms[person]});
    for(let j=0;j<3;j++)if(j!==person)choices.push(
      {type:'notWeapon',person,value:weapons[j]},{type:'notRoom',person,value:rooms[j]});
  }
  const objectHint=pick(day,'evidence',2);
  puzzle.clues.push(objectHint?{type:'killerWeapon',value:weapons[culprit]}:{type:'killerRoom',value:rooms[culprit]});
  // Keep only constraints that remove a possible assignment, then prune redundancy.
  let remaining=solveMystery(puzzle).length;
  for(const clue of dailySample(choices,day,'case-v1',choices.length)){
    puzzle.clues.push(clue);
    const count=solveMystery(puzzle).length;
    if(count===remaining)puzzle.clues.pop();
    remaining=count;
    if(remaining===1)break;
  }
  for(let i=puzzle.clues.length-1;i>0;i--){
    const [clue]=puzzle.clues.splice(i,1);
    if(solveMystery(puzzle).length!==1)puzzle.clues.splice(i,0,clue);
  }
  return puzzle;
}
export function solveMystery({weapons,rooms,clues}){
  const possibilities=[],orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  for(let killer=0;killer<3;killer++)for(const wp of orders)for(const rp of orders){
    if(clues.every(({type,person,value,object})=>{
      switch(type){
        case 'weapon':return weapons[wp[person]]===value;
        case 'room':return rooms[rp[person]]===value;
        case 'notWeapon':return weapons[wp[person]]!==value;
        case 'notRoom':return rooms[rp[person]]!==value;
        case 'pair':return rooms[rp[wp.indexOf(weapons.indexOf(object))]]===value;
        case 'killerWeapon':return weapons[wp[killer]]===value;
        case 'killerRoom':return rooms[rp[killer]]===value;
        default:return false;
      }
    }))possibilities.push({killer,weapon:weapons[wp[killer]],room:rooms[rp[killer]]});
  }
  return possibilities;
}

// Replay trusted bounds rather than persisting an answer or trusting an old score.
export function rollGuide(target,guesses){
 if(!Array.isArray(guesses)||guesses.length>17)return null;
 let lo=1,hi=99999,status='playing',score=0;
 for(const [i,v] of guesses.entries()){
  const guess=Number(v);
  if(status!=='playing'||!Number.isInteger(guess)||String(guess)!==v||guess<lo||guess>hi)return null;
  if(guess===target){status='won';score=17-i}
  else if(guess<target)lo=guess+1;
  else hi=guess-1;
 }
 if(status==='playing'&&guesses.length===17)status='lost';
 return {lo,hi,status,score};
}
export function planetDiameters(ratio){
 const reference=Math.min(145,200/(1+ratio),145/ratio);
 return [reference,reference*ratio];
}
export function trailMatch(p,route,used){
 return validWendPath(route,p.grid,used)&&p.routes.some((r,row)=>r.every(i=>route.includes(i))&&route.map(i=>p.grid[i]).join('')===p.words[row]);
}
