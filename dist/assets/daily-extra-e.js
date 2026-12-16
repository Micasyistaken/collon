import {board as board1,select,groupView} from './word-groups.js';
import {GROUPS2_START,board2} from './word-groups-v2.js?v=20261216';
import {dailyStorage} from './daily-storage.js';
import {loadTrivia,arrange} from './daily-trivia.js?v=20261216';
import {localText} from './daily-factory.js';
import {utcDayKey,dailyIndex} from './daily-core.js';
import {MORSE,rollGuide,planetDiameters,trailMatch,makeOrbs,makeDailyRoll,makeWend,validWendPath,makeNodes,makeMagnitude,magnitudeScore,makeDistricts,checkDistricts,makeAnimals,animalRank,makeMorse,makeMystery} from './daily-extra-e-engine.js?v=8';

const board=(day,l)=>day>=GROUPS2_START?board2(day,l):board1(day,l);
const IDS=['orbs','rng','wend','nodes','magnitude','districts','revealed','animals','morse','mystery'];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=()=>window.collonI18n?.current()==='tr'?'tr':'en';
const copy={
 en:{back:'All daily games',today:'Today’s challenge',saved:'Progress is saved on this device.',tomorrow:'New challenge at 00:00 UTC.',reset:'Start over',check:'Check',try:'Try again',next:'Next',complete:'Completed',loss:'Today’s challenge is over',source:'Source',of:'of',wrong:'Not quite',names:{orbs:'Daily Pairs',rng:'Daily Roll',wend:'Word Trail',nodes:'Node Canvas',magnitude:'Planet Scale',districts:'District Map',revealed:'Clue Reveal',animals:'Animal Trivia',morse:'Morse Word',mystery:'Daily Mystery'},help:{orbs:'Select four words with a hidden link, then check. Find all four groups.',rng:'Find the secret number in 17 guesses. Type a guess or tap the ruler; each hint narrows the range.',wend:'Read each row in either direction. Tap four letters to trace its word. Each tile can be used only once.',nodes:'Select three connected points to fill a triangle. Complete all eight faces.',magnitude:'Estimate the right planet’s diameter as a multiple of the left planet. Each of five rounds is worth 100 points.',districts:'Assign every voter to one of four connected districts of four squares. Win three districts with at least three solid dots ● in each. Tap again to erase.',revealed:'Reveal a sourced question in stages. Answer early to earn more points.',animals:'Guess an animal. Work back from the shared rank to find the species in as few guesses as possible.',morse:'Listen to the Morse sequence and guess the word in eight tries.',mystery:'Each suspect has a different object and room. Identify the culprit and both matches in three tries. Tick off clues as you go.'}},
 tr:{back:'Tüm günlük oyunlar',today:'Günün oyunu',saved:'İlerleme bu cihazda saklanır.',tomorrow:'Yeni oyun 00.00 UTC’de gelir.',reset:'Baştan başla',check:'Kontrol et',try:'Tekrar dene',next:'Sonraki',complete:'Tamamlandı',loss:'Bugünkü oyun bitti',source:'Kaynak',of:'/',wrong:'Henüz değil',names:{orbs:'Günlük Eşleştirme',rng:'Günün Sayısı',wend:'Kelime Yolu',nodes:'Düğüm Sanatı',magnitude:'Gezegen Ölçeği',districts:'Bölge Haritası',revealed:'Açılan İpucu',animals:'Hayvan Bilgisi',morse:'Mors Kelimesi',mystery:'Günün Vakası'},help:{orbs:'Ortak bir bağı olan dört kelimeyi seç ve kontrol et. Dört grubu da bul.',rng:'Gizli sayıyı 17 tahminde bul. Tahminini yaz ya da cetvele dokun; her ipucu aralığı daraltır.',wend:'Her satırı iki yönde de oku. Dört harfe sırayla dokunarak kelimeyi oluştur. Her kare yalnız bir kez kullanılır.',nodes:'Üç bitişik noktayı seçip üçgeni boya. Sekiz yüzü tamamla.',magnitude:'Sağdaki gezegenin çapının soldakinin kaç katı olduğunu tahmin et. Beş turun her biri 100 puan.',districts:'Her seçmeni dörder karelik dört bitişik bölgeye ayır. Üç bölgede en az üçer dolu nokta ● topla. Silmek için yeniden dokun.',revealed:'Kaynaklı soruyu aşamalı aç. Erken doğru cevap daha çok puan kazandırır.',animals:'Bir hayvan tahmin et. Sonuç en yakın ortak taksonomi basamağını gösterir.',morse:'Mors dizisini dinle ve sekiz denemede kelimeyi bul.',mystery:'Her kişinin nesnesi ve odası farklı. Suçluyu, nesnesini ve odasını üç denemede bul. Kullandığın ipuçlarını işaretle.'}}
};
const button=(act,label,primary=false,disabled=false)=>`<button type="button" class="daily-e-btn${primary?' primary':''}" data-action="${act}" ${disabled?'disabled':''}>${esc(label)}</button>`;
const badge=(name,value)=>`<span class="daily-e-stat">${esc(name)} <strong>${esc(value)}</strong></span>`;
const feedback=(text,good=false)=>`<p class="daily-e-feedback ${good?'good':'bad'}" role="status">${esc(text)}</p>`;
// Ruler for the open range: round steps, at most five labels, none close enough to the edge to be cut.
export function rollRuler(lo,hi){
 const span=hi-lo+1;let step=1,lead=1;for(const s of [0,1,2,3,4].flatMap(k=>[1,2,5].map(m=>[m*10**k,m]))){[step,lead]=s;if(span/step<=5)break}
 const part=step/(lead===2?4:5),small=Number.isInteger(part)?part:step===1?1:step/2,out=[];
 for(let v=Math.ceil(lo/small)*small;v<=hi;v+=small){const at=100*(v-lo+.5)/span,big=v%step===0;out.push({v,big,at:+at.toFixed(3),label:big&&at>=10&&at<=90})}
 return out;
}
const baseState=id=>({notes:[],status:'playing',notice:'',matches:[],pick:null,roll:null,route:[],used:[],faces:[],round:0,score:0,value:0,assigned:Array(16).fill(null),group:0,reveals:0,attempts:0,guesses:[],person:'',weapon:'',room:''});
function loadState(key,id){
 try{
  const s=JSON.parse(dailyStorage.getItem(key));
  const indexes=(a,max)=>Array.isArray(a)&&a.length<=max&&a.every(n=>Number.isInteger(n)&&n>=0&&n<max);
  const strings=(a,max)=>Array.isArray(a)&&a.length<=max&&a.every(v=>typeof v==='string'&&v.length<=80);
  if(!s||typeof s!=='object'||!['playing','won','lost'].includes(s.status)||typeof s.notice!=='string'||s.notice.length>300||!(s.pick===null||Number.isInteger(s.pick)&&s.pick>=0&&s.pick<4)||!indexes(s.matches,4)||!indexes(s.route,id==='nodes'?9:16)||!indexes(s.used,16)||!indexes(s.faces,8)||!strings(s.guesses,21)||!Array.isArray(s.assigned)||s.assigned.length!==16||s.assigned.some(v=>v!==null&&(!Number.isInteger(v)||v<0||v>3))||!Number.isInteger(s.round)||s.round<0||s.round>5||!Number.isInteger(s.score)||s.score<0||s.score>500||!Number.isInteger(s.reveals)||s.reveals<0||s.reveals>3||!Number.isInteger(s.attempts)||s.attempts<0||s.attempts>21||!Number.isInteger(s.group)||s.group<0||s.group>3||typeof s.value!=='number'||s.value< -2||s.value>2||!(s.roll===null||Number.isInteger(s.roll)&&s.roll>=1&&s.roll<=99999))return baseState(id);
  if(id==='magnitude'&&(s.round===5)!==(s.status==='won'))return baseState(id);
  if(id==='revealed'&&s.incorrect&&(!indexes(s.incorrect,4)||new Set(s.incorrect).size!==s.incorrect.length))return baseState(id);
  if(!['matches','route','used','faces','guesses'].every(k=>new Set(s[k]).size===s[k].length))return baseState(id);
  if(id==='rng'&&s.roll===null){
   const guide=rollGuide(makeDailyRoll(key.split(':')[1]),s.guesses);
   if(!guide)return baseState(id);
   s.status=guide.status;s.score=guide.score;
  }
  if(id==='nodes'&&s.route.length>2||id==='wend'&&(s.route.length>4||s.used.length%4))return baseState(id);
  if(id==='orbs'&&(s.route.length>4||s.route.some(i=>s.matches.includes(i>>2))||s.score!==25*s.matches.length||(s.matches.length===4)!==(s.status==='won')))return baseState(id);
  if(!Number.isInteger(s.speed)||s.speed<12||s.speed>30)s.speed=18;
  if(!Number.isInteger(s.volume)||s.volume<0||s.volume>100)s.volume=65;
  if(!indexes(s.notes,24))s.notes=[];
  return {...baseState(id),...s};
 }catch{return baseState(id)}
}
function showComplete(s,t){return s.status==='playing'?'':feedback(`${s.status==='won'?t.complete:t.loss}${Number.isFinite(s.score)&&s.score?` · ${s.score}`:''}`,s.status==='won')}
function animalPhoto(a,l){
 const photo=a.photo;
 if(!photo)return '';
 return `<figure class="daily-species"><img src="assets/daily-extra-c-food/${esc(photo.file)}" alt="${esc(a[l])}" width="${photo.width}" height="${photo.height}" loading="lazy"><figcaption>${esc(a.species)} · <a href="${esc(photo.source)}" target="_blank" rel="noopener noreferrer">${esc(photo.creator)} · CC0</a></figcaption></figure>`;
}
function renderBody(id,p,s,t,l){
 if(id==='orbs')return groupView(p,s,t,l);
 if(id==='rng'){
  const tr=l==='tr',target=makeDailyRoll(p.day),g=rollGuide(target,s.guesses),num=v=>Number(v).toLocaleString(tr?'tr-TR':'en-US');
  const log=`<div class="roll-log">${s.guesses.slice().reverse().map(v=>`<span>${num(v)} ${+v===target?'✓':+v<target?'↑':'↓'}</span>`).join('')}</div>`;
  if(s.status!=='playing')return '<div class="daily-e-number">'+num(target)+'</div>'+badge(tr?'Tahmin':'Guesses',s.guesses.length||'—')+log;
  const last=s.guesses.at(-1),ruler=rollRuler(g.lo,g.hi),labels=ruler.filter(x=>x.label);
  return `<div class="roll-range"><b>${num(g.lo)}</b><span aria-hidden="true">–</span><b>${num(g.hi)}</b></div>
   <p class="roll-hint" role="status">${last?`${num(last)} ${+last<target?(tr?'küçük kaldı, daha büyüğünü dene ↑':'is too low, go higher ↑'):(tr?'büyük kaldı, daha küçüğünü dene ↓':'is too high, go lower ↓')}`:(tr?'Sayı bu aralıkta.':'The number is in this range.')}</p>
   <div class="roll-ruler" data-lo="${g.lo}" data-hi="${g.hi}" aria-hidden="true">${ruler.map(x=>`<i class="${x.big?'big':''}" style="left:${x.at}%"></i>${x.label?`<b${labels.indexOf(x)%2?' class="alt"':''} style="left:${x.at}%">${num(x.v)}</b>`:''}`).join('')}<div class="roll-mark" hidden></div></div>
   <div class="roll-map" aria-hidden="true"><i style="left:${100*(g.lo-1)/99999}%;width:${100*(g.hi-g.lo+1)/99999}%"></i></div>
   <div class="roll-map-label"><span>1</span><strong>${num(g.hi-g.lo+1)} ${tr?'olasılık':g.hi===g.lo?'possibility':'possibilities'}</strong><span>${num(99999)}</span></div>
   <form data-form="roll"><label for="daily-e-roll">${tr?'Tahmin':'Guess'} · ${s.guesses.length+1}/17</label>
    <div class="daily-e-row"><input id="daily-e-roll" inputmode="numeric" type="number" min="${g.lo}" max="${g.hi}" required autocomplete="off"><button class="daily-e-btn primary" data-action="roll" type="submit">${t.check}</button></div>
   </form>${log}`;
 }
 if(id==='wend'){const word=s.route.map(i=>p.grid[i]).join('');return `<div class="daily-e-row">${badge(l==='tr'?'Bulunan':'Found',`${s.used.length/4}/4`)}${badge(l==='tr'?'İz':'Trace',word||'—')}</div><div class="daily-e-grid">${p.grid.map((letter,i)=>`<button class="daily-e-cell ${s.used.includes(i)?'done':''}" data-cell="${i}" aria-label="${i+1}: ${letter}" aria-pressed="${s.route.includes(i)}" ${s.used.includes(i)?'disabled':''}>${letter}</button>`).join('')}</div><div class="daily-e-row">${button('clear',l==='tr'?'İzi sil':'Clear trace')}${button('word',l==='tr'?'Kelimeyi ekle':'Add word',true,s.route.length!==4)}</div><p class="daily-e-muted">${s.used.length?`${l==='tr'?'Bulunan':'Found'}: ${Array.from({length:s.used.length/4},(_,n)=>s.used.slice(4*n,4*n+4).map(i=>p.grid[i]).join('')).join(' · ')}`:''}</p>`}
 if(id==='nodes'){const points=p.points;return `<div class="daily-e-row">${badge(l==='tr'?'Üçgen':'Triangles',`${s.faces.length}/8`)}</div><svg class="daily-e-canvas" viewBox="0 0 320 320" role="group" aria-label="${l==='tr'?'Üçgen çizimi':'Triangle canvas'}">${p.faces.map((face,i)=>`<polygon class="${s.faces.includes(i)?'filled':''}" points="${face.map(j=>points[j].join(',')).join(' ')}" fill="${s.faces.includes(i)?p.colors[i]:'transparent'}"/>`).join('')}${s.route.length===2?`<polyline class="pencil" points="${s.route.map(i=>points[i].join(',')).join(' ')}"/>`:''}${points.map(([x,y],i)=>`<circle class="node-hit ${s.route.includes(i)?'selected':''}" aria-pressed="${s.route.includes(i)}" data-node="${i}" role="button" tabindex="0" aria-label="${l==='tr'?'Nokta':'Point'} ${i+1}" cx="${x}" cy="${y}" r="30"/><circle class="point ${s.route.includes(i)?'selected':''}" cx="${x}" cy="${y}" r="14" aria-hidden="true"/><text x="${x}" y="${y+5}" aria-hidden="true">${i+1}</text>`).join('')}</svg><div class="daily-e-row">${button('clear',l==='tr'?'Seçimi sil':'Clear selection')}</div>`}
 if(id==='magnitude'){if(s.round>=5)return `<div class="daily-e-number">${s.score}/500</div>`;const r=p.rounds[s.round],ratio=10**Number(s.value||0),[left,right]=planetDiameters(ratio);return `<div class="daily-e-row">${badge(l==='tr'?'Tur':'Round',`${s.round+1}/5`)}${badge(l==='tr'?'Puan':'Score',s.score)}</div><h2>${esc(r.reference[l])} → ${esc(r.target[l])}</h2><p class="daily-e-muted">${esc(r.reference[l])}: ${r.reference.km.toLocaleString(l==='tr'?'tr-TR':'en-US')} km · ${l==='tr'?'ekvator çapı':'equatorial diameter'}</p><div class="daily-e-scale-stage"><div class="daily-e-reference planet-${r.reference.en.toLowerCase()}" style="width:${left}px;height:${left}px" aria-hidden="true"></div><div class="daily-e-target planet-${r.target.en.toLowerCase()}" style="width:${right}px;height:${right}px" aria-hidden="true"></div></div><label for="daily-e-range">${l==='tr'?'Tahmini oran':'Estimated ratio'}: <strong class="daily-e-ratio">${ratio.toFixed(2)}×</strong></label><input id="daily-e-range" class="daily-e-range" type="range" min="-2" max="2" step="0.01" value="${s.value}" aria-label="${l==='tr'?'Boyut oranı':'Size ratio'}"><div class="daily-e-row">${button('lock',l==='tr'?'Tahmini kilitle':'Lock estimate',true)}</div><a class="daily-e-muted" href="${r.source}" target="_blank" rel="noopener noreferrer">${t.source}: NASA ↗</a>`}
 if(id==='districts'){const report=checkDistricts(p,s.assigned);return `<div class="daily-e-row">${badge(l==='tr'?'Dolu kare':'Assigned',`${s.assigned.filter(x=>x!==null).length}/16`)}${badge(l==='tr'?'Kazanılan':'Seats',report.seats)}</div><div class="daily-e-row">${[0,1,2,3].map(g=>`<button class="daily-e-btn" data-group="${g}" aria-pressed="${s.group===g}">${l==='tr'?'Bölge':'District'} ${g+1} · ${s.assigned.filter(v=>v===g).length}/4</button>`).join('')}</div><div class="daily-e-grid">${p.cells.map((side,i)=>`<button class="daily-e-cell ${s.assigned[i]!==null?'done region-'+s.assigned[i]:''}" data-cell="${i}" aria-label="${i+1}: ${side==='you'?(l==='tr'?'senin seçmenin':'your voter'):(l==='tr'?'rakip seçmen':'opponent voter')}, ${s.assigned[i]===null?(l==='tr'?'atanmadı':'unassigned'):s.assigned[i]+1}" style="border-bottom:5px solid ${s.assigned[i]===null?'transparent':['#5DFBC2','#3B1EFF','#D7E8FA','#9698AB'][s.assigned[i]]}">${side==='you'?'●':'○'}<small>${s.assigned[i]===null?'':s.assigned[i]+1}</small></button>`).join('')}</div><div class="daily-e-row">${button('district-check',t.check,true)}${button('clear',l==='tr'?'Haritayı sil':'Clear map')}</div>`}
 if(id==='revealed'){const q=p,full=localText(q,q.question,l),words=full.split(/\s+/),shown=Math.ceil(words.length*[.2,.42,.7,1][Math.min(3,s.reveals)]);return `<div class="daily-e-row">${badge(l==='tr'?'Açılan':'Revealed',`${Math.min(4,s.reveals+1)}/4`)}${badge(l==='tr'?'Olası puan':'Points in play',s.status==='playing'?Math.max(25,100-s.reveals*20-s.attempts*10):s.score)}</div><div class="daily-e-muted">${l==='tr'?'Kalan deneme':'Attempts left'} · ${3-s.attempts}</div><h2>${esc(words.map((word,i)=>i<shown?word:'▰'.repeat(Math.max(2,Math.min(word.length,8)))).join(' '))}</h2><div class="daily-e-row">${button('reveal',l==='tr'?'Bir ipucu daha aç':'Reveal more',false,s.reveals>=3||s.status!=='playing')}</div><div class="daily-e-options">${q.options.map((o,i)=>`<button class="daily-e-option" data-answer="${i}" ${s.status!=='playing'||s.incorrect?.includes(i)?'disabled':''}>${s.incorrect?.includes(i)?'× ':''}${esc(localText(q,o,l))}</button>`).join('')}</div>${s.status!=='playing'?`<p class="daily-e-muted">${esc(full)}</p><p><strong>${l==='tr'?'Doğru cevap':'Correct answer'}:</strong> ${esc(localText(q,q.options[q.answer_index],l))}</p><a href="${esc(q.source_url)}" target="_blank" rel="noopener noreferrer">${t.source} ↗</a>`:''}`}
 if(id==='animals'){const options=p.filter(a=>!s.guesses.includes(a.species)).sort((a,b)=>a[l].localeCompare(b[l],l));return `<div class="daily-e-row">${badge(l==='tr'?'Tahmin':'Guesses',`${s.guesses.length}/${p.length}`)}</div><div class="daily-e-row"><select class="daily-e-select" id="daily-e-animal" aria-label="${l==='tr'?'Hayvan seç':'Choose animal'}"><option value="">${l==='tr'?'Hayvan seç':'Choose an animal'}</option>${options.map(a=>`<option value="${esc(a.species)}">${esc(a[l])}</option>`).join('')}</select>${button('guess-animal',l==='tr'?'Tahmin et':'Guess',true)}</div><div class="daily-e-list">${s.guesses.slice().reverse().map(species=>{const a=p.find(x=>x.species===species),rank=animalRank(a,p[0]);return `<div><strong>${esc(a[l])}</strong> · ${esc(({species:l==='tr'?'Doğru tür':'Exact species',genus:l==='tr'?'Aynı cins':'Same genus',family:l==='tr'?'Aynı familya':'Same family',order:l==='tr'?'Aynı takım':'Same order',class:l==='tr'?'Aynı sınıf':'Same class',kingdom:l==='tr'?'Hayvanlar âlemi':'Animal kingdom'})[rank])}</div>`}).join('')}</div>${s.status!=='playing'?`${animalPhoto(p[0],l)}<p>${esc(p[0][l])} · <a href="https://www.gbif.org/species/${p[0].key}" target="_blank" rel="noopener noreferrer">GBIF ↗</a> · GBIF Secretariat · <a href="https://doi.org/10.15468/39omei">Backbone Taxonomy</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>`:''}`}
 if(id==='morse')return `<div class="daily-e-row">${badge(l==='tr'?'Tahmin':'Guesses',`${s.guesses.length}/${p.limit}`)}</div><div class="signal-mixer">
    <label>${l==='tr'?'Hız':'Speed'} <output>${s.speed||18} WPM</output><input type="range" min="12" max="30" value="${s.speed||18}" data-audio="speed"></label>
    <label>${l==='tr'?'Ses':'Volume'} <output>${s.volume??65}%</output><input type="range" min="0" max="100" value="${s.volume??65}" data-audio="volume"></label>
    </div><div class="daily-e-row">${button('play-morse',l==='tr'?'Mors kodunu dinle':'Play Morse',true)}
    ${s.reveals?badge(l==='tr'?'Harf sayısı':'Letters',p.word.length):s.guesses.length>=4&&s.status==='playing'?button('morse-hint',l==='tr'?'İpucu':'Hint'):''}</div><form class="daily-e-form" data-form="morse"><label for="daily-e-word">${l==='tr'?'Kelime':'Word'}</label><div class="daily-e-row"><input id="daily-e-word" name="word" type="text" maxlength="24" autocomplete="off" required ${s.status!=='playing'?'disabled':''}><button type="submit" class="daily-e-btn primary" ${s.status!=='playing'?'disabled':''}>${l==='tr'?'Tahmin et':'Guess'}</button></div></form><div class="daily-e-list">${s.guesses.map(w=>`<div>${esc(w)}</div>`).join('')}</div>${s.status!=='playing'?`<p>${esc(p.word)}</p>`:''}`;
 if(id==='mystery'){
  const clues=p.clues.map(({type,person,value,object})=>{
    const who=p.suspects[person],tr=l==='tr';
    switch(type){
      case 'weapon':return tr?who+' şu nesneyi taşıyordu: '+value+'.':who+' carried the '+value+'.';
      case 'room':return tr?who+' şu konumdaydı: '+value+'.':who+' was in the '+value+'.';
      case 'notWeapon':return tr?who+' şu nesneyi taşımıyordu: '+value+'.':who+' did not carry the '+value+'.';
      case 'notRoom':return tr?who+' şu konumda değildi: '+value+'.':who+' was not in the '+value+'.';
      case 'pair':return tr?'Nesne ve bulunduğu yer: '+object+' — '+value+'.':'The person with the '+object+' was in the '+value+'.';
      case 'killerRoom':return tr?'Suçlunun bulunduğu yer: '+value+'.':'The culprit was in the '+value+'.';
      case 'killerWeapon':return tr?'Suçlunun taşıdığı nesne: '+value+'.':'The culprit carried the '+value+'.';
    }
  });
  const select=(name,values)=>`<div class="daily-e-field"><label for="daily-e-${name}">${esc(name==='person'?l==='tr'?'Şüpheli':'Suspect':name==='weapon'?l==='tr'?'Nesne':'Object':l==='tr'?'Oda':'Room')}</label><select id="daily-e-${name}" data-select="${name}"><option value="">—</option>${values.slice().sort((a,b)=>a.localeCompare(b,l)).map(v=>`<option value="${esc(v)}" ${s[name]===v?'selected':''}>${esc(v)}</option>`).join('')}</select></div>`;
  const culprit=p.culprit;
  const solution=s.status==='playing'?'':`<p class="daily-e-solution" role="status"><strong>${l==='tr'?'Çözüm':'Solution'}:</strong> ${esc(p.suspects[culprit])} · ${esc(p.weapons[culprit])} · ${esc(p.rooms[culprit])}</p>`;
  return `<div class="daily-e-list">${clues.map((c,i)=>`<label class="daily-e-clue"><input type="checkbox" data-note="${i}" ${s.notes.includes(i)?'checked':''}> ${esc(c)}</label>`).join('')}</div><div class="daily-e-options">${select('person',p.suspects)}${select('weapon',p.weapons)}${select('room',p.rooms)}</div><div class="daily-e-row" style="margin-top:18px">${badge(l==='tr'?'Kalan deneme':'Attempts left',3-s.attempts)}${button('solve',l==='tr'?'Vakayı çöz':'Solve case',true,s.status!=='playing')}</div>${solution}`;
 }
 return '';
}
async function questionFor(day){
 const valid=await loadTrivia();
 return day>='2026-12-14'?arrange(valid,day):valid[dailyIndex(day,'collon-revealed-v1',valid.length)];
}
function beepMorse(code,wpm,volume){const AudioContext=window.AudioContext||window.webkitAudioContext;if(!AudioContext)throw Error('Audio');const ctx=new AudioContext(),unit=1.2/wpm,master=ctx.createGain();master.gain.value=volume/100;master.connect(ctx.destination);let at=ctx.currentTime+.07;for(const symbol of code){if(symbol===' '){at+=unit*2;continue}const length=symbol==='.'?unit:unit*3,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=660;gain.gain.setValueAtTime(0.0001,at);gain.gain.exponentialRampToValueAtTime(.12,at+.005);gain.gain.setValueAtTime(.12,at+length-.005);gain.gain.exponentialRampToValueAtTime(.0001,at+length);osc.connect(gain).connect(master);osc.start(at);osc.stop(at+length);at+=length+unit}const timer=setTimeout(()=>ctx.close(),Math.max(0,(at-ctx.currentTime+1)*1000));return ()=>{clearTimeout(timer);if(ctx.state!=='closed')ctx.close()}}
export async function mountGroupE(id,element){
 if(!IDS.includes(id))throw Error(`Unknown daily game: ${id}`);
 if(id==='animals'&&utcDayKey()>='2026-12-16')return (await import('./daily-animals-v2.js?v=20261217g')).mountAnimals2(element);
 if(id==='magnitude'&&utcDayKey()>='2026-12-16')return (await import('./daily-scale-v2.js?v=20261216')).mountScale2(element);
 // An open page moves to the new edition the moment its first UTC day begins.
 if(id==='animals'||id==='magnitude'){const hop=setInterval(()=>{if(!element.isConnected)clearInterval(hop);else if(utcDayKey()>='2026-12-16'){clearInterval(hop);location.reload()}},1000)}
 let day=utcDayKey(),l=lang(),p=id==='orbs'?board(day,l):id==='wend'?makeWend(day,l):id==='nodes'?makeNodes(day):id==='magnitude'?makeMagnitude(day):id==='districts'?makeDistricts(day):id==='animals'?makeAnimals(day):id==='morse'?makeMorse(day,l):id==='mystery'?makeMystery(day,l):id==='revealed'?await questionFor(day):{day};
 const key=()=>`collon-daily-e-${id==='orbs'&&day>=GROUPS2_START?'v3':['morse','orbs','wend','nodes','districts'].includes(id)?'v2':'v1'}:${day}:${['orbs','wend','morse','mystery'].includes(id)?l:'shared'}:${id}`;
 let s=loadState(key(),id),disposed=false,silence;
 if(id==='animals'&&s.guesses.some(species=>!p.some(a=>a.species===species)))s=baseState(id);
 const persist=()=>{try{dailyStorage.setItem(key(),JSON.stringify(s))}catch{}};
 const render=()=>{if(disposed||!element.isConnected)return;element.dataset.dailyStatus=s.status;const t=copy[l];element.innerHTML=`<div class="daily-e-shell e-${id}"><a class="daily-e-back" href="#/gunluk">← ${t.back}</a><header class="daily-e-head"><span class="daily-e-kicker">${t.today} · ${day}</span><h1>${t.names[id]}</h1><p>${t.help[id]}</p></header><div class="daily-e-panel">${renderBody(id,p,s,t,l)}${s.notice?feedback(s.notice,id==='magnitude'):''}${showComplete(s,t)}</div><p class="daily-e-foot">${t.saved} ${t.tomorrow}</p></div>`};
 const update=()=>{
  const active=element.contains(document.activeElement)?document.activeElement:null;
  const attribute=['data-node','data-cell','data-group','data-left','data-right','data-action','data-answer','data-select'].find(name=>active?.hasAttribute(name));
  const selector=attribute?`[${attribute}="${CSS.escape(active.getAttribute(attribute))}"]`:active?.id?`#${CSS.escape(active.id)}`:active?.matches('button[type="submit"]')?'button[type="submit"]':null;
  persist();render();
  const next=selector?element.querySelector(selector):null;
  if(next&&!next.disabled)next.focus({preventScroll:true});
  else if(active)element.querySelector('.daily-e-cell:not(:disabled),.daily-e-option:not(:disabled),.daily-e-btn:not(:disabled)')?.focus({preventScroll:true});
 };
 const adjust=e=>{
   const field=e.target.dataset.audio;
   if(!['speed','volume'].includes(field))return;
   s[field]=e.target.valueAsNumber;
   e.target.previousElementSibling.value=s[field]+(field==='speed'?' WPM':'%');
   persist();
 };
 element.addEventListener('input',adjust);
 const onClick=event=>{
  if(!element.contains(event.target)||event.detail>1&&event.target.closest('[data-action=solve],[data-action=lock]'))return;
  const ruler=event.target.closest('.roll-ruler');if(ruler){const r=ruler.getBoundingClientRect(),lo=+ruler.dataset.lo,hi=+ruler.dataset.hi;element.querySelector('#daily-e-roll').value=Math.min(hi,Math.max(lo,lo+Math.floor((event.clientX-r.left)/r.width*(hi-lo+1))));markRoll();return}
  const node=event.target.closest('[data-node]'),left=event.target.closest('[data-left]'),right=event.target.closest('[data-right]'),cell=event.target.closest('[data-cell]'),group=event.target.closest('[data-group]'),answer=event.target.closest('[data-answer]'),action=event.target.closest('[data-action]')?.dataset.action;
  if(action==='play-morse'){silence?.();try{silence=beepMorse(p.code,s.speed||18,s.volume??65)}catch{s.notice=l==='tr'?'Ses kullanılamıyor.':'Audio unavailable.';update()}return}if(action==='morse-hint'&&s.guesses.length>=4){s.reveals=1;update();return}
  if(action==='reset'){s=baseState(id);update();return}if(s.status!=='playing')return;s.notice='';
  if(id==='orbs'){if(left||action==='clear'||action==='check'){select(s,left?p.order[Number(left.dataset.left)]:action,l);update()}return}

  if(id==='wend'){if(cell){const i=Number(cell.dataset.cell),previous=s.route.at(-1);if(s.route.includes(i)){s.route=s.route.slice(0,s.route.indexOf(i));update();return}if(!s.used.includes(i)&&(!s.route.length||Math.floor(i/4)===Math.floor(previous/4))&&(!s.route.length||Math.abs(Math.floor(previous/4)-Math.floor(i/4))+Math.abs(previous%4-i%4)===1)&&s.route.length<4)s.route.push(i);else s.notice=l==='tr'?'Aynı satırda yan yana harfler seç.':'Choose adjacent letters in the same row.';update();return}if(action==='clear'){s.route=[];update();return}if(action==='word'&&validWendPath(s.route,p.grid,s.used)){const word=s.route.map(i=>p.grid[i]).join('');if(trailMatch(p,s.route,s.used)){s.used.push(...s.route);s.route=[];if(s.used.length===16)s.status='won'}else s.notice=copy[l].wrong;update();return}}
  if(id==='nodes'){if(action==='clear'){s.route=[];update();return}if(node){const i=Number(node.dataset.node);if(s.route.includes(i)){s.route=s.route.filter(j=>j!==i);update();return}s.route.push(i);if(s.route.length===3){const ordered=s.route.slice().sort((a,b)=>a-b).join(','),face=p.faces.findIndex(f=>f.slice().sort((a,b)=>a-b).join(',')===ordered);if(face>=0&&!s.faces.includes(face)){s.faces.push(face);if(s.faces.length===8)s.status='won'}else s.notice=copy[l].wrong;s.route=[]}update();return}}
  if(id==='magnitude'&&action==='lock'){const r=p.rounds[s.round],guess=r.reference.km*10**Number(s.value),points=magnitudeScore(guess,r.target.km);s.score+=points;s.notice=`${r.target[l]} · ${r.target.km.toLocaleString(l==='tr'?'tr-TR':'en-US')} km · +${points}`;s.round++;s.value=0;if(s.round>=5)s.status='won';update();return}
  if(id==='districts'){if(group){s.group=Number(group.dataset.group);update();return}if(cell){const i=Number(cell.dataset.cell);if(s.assigned[i]!==s.group&&s.assigned.filter(v=>v===s.group).length===4)s.notice=l==='tr'?'Bölge dolu. Başka bir bölge seç.':'District full. Choose another district.';else s.assigned[i]=s.assigned[i]===s.group?null:s.group;update();return}if(action==='clear'){s.assigned=Array(16).fill(null);update();return}if(action==='district-check'){const result=checkDistricts(p,s.assigned);if(result.valid&&result.won)s.status='won';else s.notice=result.valid?`${result.seats}/4 · ${copy[l].wrong}`:l==='tr'?'Her bölge dört bitişik kare içermeli.':'Each district needs four connected squares.';update();return}}
  if(id==='revealed'){if(action==='reveal'){s.reveals=Math.min(3,s.reveals+1);update();return}if(answer){const chosen=Number(answer.dataset.answer);s.incorrect??=[];if(s.incorrect.includes(chosen))return;if(chosen!==p.answer_index)s.incorrect.push(chosen);s.attempts++;if(chosen===p.answer_index){s.score=Math.max(25,100-s.reveals*20-(s.attempts-1)*10);s.status='won'}else if(s.attempts>=3){s.status='lost'}else s.notice=copy[l].wrong;update();return}}
  if(id==='animals'&&action==='guess-animal'){const species=element.querySelector('#daily-e-animal')?.value;if(!species||!p.some(a=>a.species===species)||s.guesses.includes(species)){s.notice=l==='tr'?'Önce bir hayvan seç.':'Choose an animal first.';update();return}s.guesses.push(species);if(species===p[0].species){s.status='won';s.score=p.length+1-s.guesses.length}else if(s.guesses.length>=p.length)s.status='lost';update();return}
  if(id==='mystery'&&action==='solve'){if(!s.person||!s.weapon||!s.room){s.notice=l==='tr'?'Üç alanı da doldur.':'Complete all three fields.';update();return}const culprit=p.culprit;if(s.person===p.suspects[culprit]&&s.weapon===p.weapons[culprit]&&s.room===p.rooms[culprit])s.status='won';else{s.attempts++;s.notice=copy[l].wrong;if(s.attempts>=3)s.status='lost'}update()}
 };
 const markRoll=()=>{const r=element.querySelector('.roll-ruler'),v=element.querySelector('#daily-e-roll')?.valueAsNumber,m=r?.querySelector('.roll-mark');if(!m)return;const lo=+r.dataset.lo,hi=+r.dataset.hi;m.hidden=!(v>=lo&&v<=hi);if(!m.hidden)m.style.left=100*(v-lo+.5)/(hi-lo+1)+'%'};
 const onInput=event=>{
  if(id==='rng'&&event.target.id==='daily-e-roll'){markRoll();return}
  if(s.status!=='playing')return;
  if(id==='mystery'&&event.target.hasAttribute('data-note')){
   const i=Number(event.target.dataset.note);s.notes=s.notes.filter(n=>n!==i);
   if(event.target.checked)s.notes.push(i);persist();return;
  }
  if(id==='magnitude'&&event.target.id==='daily-e-range'){s.value=Number(event.target.value);const ratio=10**s.value;element.querySelector('.daily-e-ratio').textContent=`${ratio.toFixed(2)}×`;const [left,size]=planetDiameters(ratio);const reference=element.querySelector('.daily-e-reference');reference.style.width=reference.style.height=left+'px';const target=element.querySelector('.daily-e-target');target.style.width=`${size}px`;target.style.height=`${size}px`;persist()}if(id==='mystery'&&event.target.dataset.select){s[event.target.dataset.select]=event.target.value;persist()}};
 const onSubmit=event=>{
  if(id==='rng'){
   event.preventDefault();if(s.status!=='playing'||!element.contains(event.target))return;
   const input=element.querySelector('#daily-e-roll');
   const guesses=[...s.guesses,String(input.valueAsNumber)],guide=rollGuide(makeDailyRoll(day),guesses);
   if(!guide)return;
   s.guesses=guesses;s.status=guide.status;s.score=guide.score;s.attempts=guesses.length;
   update();element.querySelector('#daily-e-roll')?.focus({preventScroll:true});return;
  }
  if(id!=='morse'||event.target.dataset.form!=='morse')return;event.preventDefault();if(s.status!=='playing')return;const word=String(event.target.elements.word.value||'').toUpperCase().replace(/[^A-Z]/g,'');if(!word||s.guesses.includes(word)){s.notice=l==='tr'?'Yeni bir kelime gir.':'Enter a new word.';update();element.querySelector('#daily-e-word')?.focus();return}s.notice='';s.limit=8;s.guesses.push(word);if(word===p.word){s.status='won';silence?.()}else if(s.guesses.length>=p.limit)s.status='lost';else s.notice=copy[l].wrong;update();if(s.status==='playing')element.querySelector('#daily-e-word')?.focus({preventScroll:true})};
 const onKey=event=>{if(id==='nodes'&&(event.key==='Enter'||event.key===' ')&&event.target.matches('[data-node]')){event.preventDefault();onClick({target:event.target})}};
 const onLang=async()=>{const next=lang();if(next===l)return;silence?.();l=next;if(['orbs','wend','morse','mystery'].includes(id)){p=id==='orbs'?board(day,l):id==='wend'?makeWend(day,l):id==='morse'?makeMorse(day,l):makeMystery(day,l);s=loadState(key(),id)}render()};
 const timer=setInterval(()=>{if(!disposed&&utcDayKey()!==day){disposed=true;clearInterval(timer);window.dispatchEvent(new HashChangeEvent('hashchange'))}},1000);
 element.addEventListener('click',onClick);element.addEventListener('input',onInput);element.addEventListener('change',onInput);element.addEventListener('submit',onSubmit);element.addEventListener('keydown',onKey);window.addEventListener('collon:languagechange',onLang);render();
 return ()=>{disposed=true;silence?.();clearInterval(timer);window.removeEventListener('collon:languagechange',onLang);element.removeEventListener('input',adjust);element.removeEventListener('click',onClick);element.removeEventListener('input',onInput);element.removeEventListener('change',onInput);element.removeEventListener('submit',onSubmit);element.removeEventListener('keydown',onKey)};
}
