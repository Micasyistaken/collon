// Trivia Walk, third edition: twelve steps of general knowledge, one of them history.
import {general} from './daily-general.js';
import {famousEvents} from './daily-history-famous.js?v=20261217c';
import {species,groupName} from './daily-animals-v2.js?v=20261216';
import {dailyIndex,dailySample} from './daily-core.js';
import {rested} from './daily-deck.js?v=20261216';
import {mountKit,esc,btn,V3_START} from './daily-kit.js?v=20261217a';
export const STEPS=12,LIVES=3,TIME=20000;
const PLAN={art:2,film:2,science:2,geography:2,sport:1,life:1};
const ASK={
  painter:['Who painted “{}”?','“{}” adlı resmi kim yaptı?'],author:['Who wrote “{}”?','“{}” kimin eseridir?'],composer:['Who composed “{}”?','“{}” hangi bestecinin eseridir?'],
  director:['Who directed “{}”?','“{}” filmini kim yönetti?'],band:['Whose album is “{}”?','“{}” kimin albümüdür?'],symbol:['What is the chemical symbol for {}?','Hangisi {} elementinin sembolüdür?'],
  inventor:['Who is credited with {}?','Bu keşif ya da icat kime ait: {}?'],moon:['Which planet does the moon {} orbit?','{} hangi gezegenin uydusudur?'],unit:['What does this unit measure: {}?','Hangisi “{}” birimiyle ölçülür?'],
  capital:['What is the capital of {}?','{} ülkesinin başkenti hangisidir?'],landmark:['Which country is {} in?','{} hangi ülkededir?'],continent:['Which continent is this in: {}?','{} hangi kıtadadır?'],
  athlete:['Which sport is {} known for?','{} hangi sporla tanınır?'],stadium:['Which city is this stadium in: {}?','{} stadyumu hangi şehirdedir?'],winner:['Which team won the {}?','Bu turnuvayı kim kazandı: {}?'],
  brand:['Which country does the brand {} come from?','{} hangi ülkenin markasıdır?'],founder:['Who is a founder of {}?','Hangisi {} kurucularındandır?'],breed:['Where does this breed come from: {}?','Bu ırkın anavatanı neresidir: {}?'],developer:['Which studio made {}?','{} hangi stüdyonun oyunudur?']
};
const TOPIC={art:['Art and books','Sanat ve kitap'],film:['Film and music','Sinema ve müzik'],science:['Science','Bilim'],geography:['Geography','Coğrafya'],sport:['Sport','Spor'],life:['Daily life','Gündelik hayat'],nature:['Nature','Doğa'],history:['History','Tarih']};
export const topicName=(k,l)=>TOPIC[k][l==='tr'?1:0];
// A name that already says the answer (Norwegian Forest Cat) is not a question.
const says=(set,[en,tr,a])=>[en,tr].some((q,l)=>q.toLowerCase().includes(set.answers[a][l].toLowerCase().slice(0,set.key==='breed'?4:99)));
const facts=general.flatMap(set=>set.facts.filter(f=>set.key==='symbol'||!says(set,f)).map(f=>({set,f,topic:set.topic}))),byTopic={};
for(const x of facts)(byTopic[x.topic]??=[]).push(x);
const fill=(k,f)=>ASK[k].map((t,i)=>t.replace('{}',f[i]));
function fromFact({set,f,topic},day){
  const [en,tr,right,level,item,also=[]]=f,wrong=dailySample(set.answers.map((_,i)=>i).filter(i=>i!==right&&!also.includes(i)),day,'walk3-w-'+en,3),order=dailySample([right,...wrong],day,'walk3-o-'+en,4);
  return {topic,level,q:fill(set.key,[en,tr]),options:order.map(i=>set.answers[i]),right:order.indexOf(right),source:'https://www.wikidata.org/wiki/'+item,from:'Wikidata'};
}
function firstOf(day){
  const four=rested(famousEvents,day,'walk3-history',4,order=>{const s=[];for(const e of order){if(s.every(c=>Math.abs(c.year-e.year)>=12))s.push(e);if(s.length===4)break}return s},V3_START),first=four.reduce((a,b)=>b.year<a.year?b:a),order=dailySample(four,day,'walk3-first',4);
  return {topic:'history',level:2,q:['Which of these happened first?','Bunlardan hangisi daha önce oldu?'],options:order.map(e=>[e.en,e.tr]),right:order.indexOf(first),source:'https://www.wikidata.org/wiki/'+first.id,from:'Wikidata'};
}
const classes=[...new Set(species.map(s=>s.class))].filter(c=>groupName(c,'en')&&species.filter(s=>s.class===c).length>=4);
const KIND={Mammalia:['mammal','memeli'],Aves:['bird','kuş'],Insecta:['insect','böcek'],Amphibia:['amphibian','amfibi'],Reptilia:['reptile','sürüngen'],Squamata:['lizard or snake','kertenkele veya yılan'],Testudines:['turtle','kaplumbağa']};
function animalOf(day){
  const pool=species.filter(s=>classes.includes(s.class)&&KIND[s.class]),one=rested(pool,day,'walk3-animal',1,order=>[order[0]],V3_START)[0],others=dailySample(pool.filter(s=>s.class!==one.class),day,'walk3-others',3),order=dailySample([one,...others],day,'walk3-zoo',4),k=KIND[one.class];
  return {topic:'nature',level:1,q:[`Which of these is ${/^[aeiou]/.test(k[0])?'an':'a'} ${k[0]}?`,`Bunlardan hangisi ${k[1]} türüdür?`],options:order.map(s=>[s.en,s.tr]),right:order.indexOf(one),source:'https://www.gbif.org/species/'+one.key,from:'GBIF'};
}
export function makeTrivia3(day){
  const steps=Object.entries(PLAN).flatMap(([topic,n])=>rested(byTopic[topic],day,'walk3-'+topic,n,order=>{const s=[];for(const x of order){if(s.every(c=>c.set!==x.set))s.push(x);if(s.length===n)break}return s},V3_START).map(x=>fromFact(x,day)));
  const n=Math.round((Date.parse(day)-Date.parse(V3_START))/864e5);
  steps.push(firstOf(day),n%3===1?fromFact(rested(byTopic.nature,day,'walk3-breed',1,o=>[o[0]],V3_START)[0],day):animalOf(day));
  // Easier steps first; inside a level the topics are shuffled.
  return {day,steps:dailySample(steps,day,'walk3-order',STEPS).sort((a,b)=>a.level-b.level)};
}
export const triviaInitial=()=>({version:3,status:'playing',moved:false,phase:'ready',answers:[],until:0});
export const misses=(p,s)=>s.answers.filter((a,i)=>a!==p.steps[i].right).length;
function settle(p,s){const bad=misses(p,s),over=bad>=LIVES||s.answers.length===STEPS;if(over){const good=s.answers.length-bad;s.status=bad>=LIVES?'lost':'won';s.phase='told';s.result={display:good+'/'+STEPS,perfect:good===STEPS}}return s}
export function loadTrivia3(p,raw,now=Date.now()){
  const s=triviaInitial();if(raw?.version!==3||!Array.isArray(raw.answers)||raw.answers.length>STEPS||!raw.answers.every(a=>Number.isInteger(a)&&a>=-1&&a<4))return s;
  s.answers=raw.answers;s.phase=['ready','ask','told'].includes(raw.phase)?raw.phase:'ready';if(s.phase==='told'&&!s.answers.length)s.phase='ready';s.moved=s.phase!=='ready'||s.answers.length>0;
  s.until=Number.isFinite(raw.until)?Math.min(raw.until,now+TIME):0;return settle(p,s);
}
export function playTrivia(p,s,act,now=Date.now()){
  if(s.status!=='playing')return false;
  if(act==='next'&&s.phase!=='ask'){s.phase='ask';s.until=now+TIME;s.moved=true;return true}
  const m=/^a-([0-3])$|^late$/.exec(act);if(!m||s.phase!=='ask')return false;
  s.answers.push(act==='late'||now>s.until+400?-1:Number(m[1]));s.phase='told';settle(p,s);return true;
}
const T={
 en:{start:'Start walking',ready:'Twelve steps, twenty seconds each. Three mistakes end the walk.',step:n=>`Step ${n}`,lives:n=>n===1?'1 mistake left':`${n} mistakes left`,yes:'Correct',no:'Not this one',late:'Time is up',answer:'Answer',next:'Next step',source:'Source',won:'You reached the end',lost:'The walk ends here',score:n=>`${n} of 12 correct`,time:n=>`${n} seconds`,path:'Your walk',all:'See every question'},
 tr:{start:'Yürüyüşe başla',ready:'On iki adım, her biri yirmi saniye. Üç yanlışta yürüyüş biter.',step:n=>`${n}. adım`,lives:n=>`${n} yanlış hakkı`,yes:'Doğru',no:'Bu değil',late:'Süre doldu',answer:'Cevap',next:'Sonraki adım',source:'Kaynak',won:'Yolun sonuna vardın',lost:'Yürüyüş burada bitti',score:n=>`12 sorudan ${n} doğru`,time:n=>`${n} saniye`,path:'Yürüyüşün',all:'Bütün soruları gör'}
};
const ICON={art:'M4 20c4 0 5-2 5-4l9-11 2 2-10 10M9 14l3 3',film:'M4 6h16v12H4zM8 6v12M16 6v12M4 10h4M4 14h4M16 10h4M16 14h4',science:'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8',geography:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',sport:'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v5M8 21h8',life:'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3',nature:'M5 19C5 9 10 5 20 4c0 11-5 15-13 15M5 21c2-6 5-9 9-11',history:'M4 20h16M6 17V9M10 17V9M14 17V9M18 17V9M3 9l9-6 9 6z'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
// Two rows of six on phones, one gentle wave on wide screens; the order is always the reading order.
const trail=(p,s,t,l)=>`<ol class="walk3-path" aria-label="${t.path}">${p.steps.map((x,i)=>{const a=s.answers[i],now=s.status==='playing'&&i===s.answers.length-(s.phase==='told'?1:0);return `<li class="${a===undefined?'':a===x.right?'is-ok':'is-no'}${now?' is-now':''}" aria-label="${t.step(i+1)}, ${topicName(x.topic,l)}${a===undefined?'':a===x.right?', '+t.yes:', '+t.no}">${a===undefined?icon(x.topic):a===x.right?'✓':'×'}</li>`}).join('')}</ol>`;
export function mountTrivia3(element){
  return mountKit(element,{id:'trivia-walk',title:{en:'Trivia Walk',tr:'Bilgi Yolu'},
    help:{en:'Twelve questions from science, art, sport, nature and more. They get harder as you go.',tr:'Bilimden sanata, spordan doğaya on iki soru. İlerledikçe zorlaşır.'},
    key:day=>`collon-daily-d-v3:${day}:shared:trivia-walk`,make:makeTrivia3,load:loadTrivia3,act:playTrivia,
    keys:(p,s,e)=>s.phase==='ask'&&/^[1-4]$/.test(e.key)?'a-'+(e.key-1):null,
    view:(p,s,l)=>{
      const t=T[l],n=l==='tr'?1:0,good=s.answers.length-misses(p,s),path=trail(p,s,t,l);
      if(s.phase==='ready'&&!s.answers.length)return path+`<div class="walk3-start"><p>${t.ready}</p>${btn('next',t.start,{primary:true})}</div>`;
      const told=s.phase==='told',i=told?s.answers.length-1:s.answers.length,x=p.steps[i],a=s.answers[i],ok=a===x.right,left=Math.max(0,Math.ceil((s.until-Date.now())/1000)),over=s.status!=='playing';
      const card=`<div class="walk3-q"><p class="walk3-topic">${icon(x.topic)} ${topicName(x.topic,l)}</p><h2 ${over?'':'tabindex="-1"'}>${esc(x.q[n])}</h2><div class="walk3-options">${x.options.map((o,j)=>`<button type="button" data-act="a-${j}" ${told?'disabled':''} class="${told?j===x.right?'is-ok':j===a?'is-no':'is-off':''}"><kbd>${j+1}</kbd><span>${esc(o[n])}</span></button>`).join('')}</div>${told?`<div class="walk3-told" role="status"><strong>${ok?t.yes:a<0?t.late:t.no}</strong> <span>${ok?'':t.answer+': '+esc(x.options[x.right][n])}</span> <a href="${esc(x.source)}" target="_blank" rel="noopener noreferrer">${t.source}: ${x.from}</a>${over?'':btn('next',t.next,{primary:true,extra:'walk3-next'}).replace('data-act="next"','data-act="next" data-focus')}</div>`:''}</div>`;
      if(over)return `<div class="v3-result ${s.status}" role="status"><strong>${s.status==='won'?t.won:t.lost}</strong><p>${t.score(good)}</p></div>${path}<details class="walk3-all"><summary>${t.all}</summary><ol>${p.steps.slice(0,s.answers.length).map((q,k)=>`<li><b>${esc(q.q[n])}</b> ${s.answers[k]===q.right?'✓':'×'} ${esc(q.options[q.right][n])} <a href="${esc(q.source)}" target="_blank" rel="noopener noreferrer">${q.from}</a></li>`).join('')}</ol></details>`;
      return path+`<div class="v3-line"><strong>${t.step(i+1)} / 12</strong><span>${t.lives(LIVES-misses(p,s))}</span>${told?'':`<span class="walk3-clock" role="timer" aria-label="${t.time(left)}"><b aria-hidden="true">${String(left).padStart(2,'0').split('').map(d=>`<i>${d}</i>`).join('')}</b></span>`}</div>${card}`;
    },
    after:(el,p,s,api)=>{
      if(s.phase!=='ask')return null;const clock=el.querySelector('.walk3-clock'),digits=[...clock.querySelectorAll('i')],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(element.contains(document.activeElement)||document.activeElement===document.body)el.querySelector('.walk3-q h2')?.focus({preventScroll:true});
      const tick=()=>{
        const ms=s.until-Date.now();if(ms<=0){if(playTrivia(p,s,'late'))api.commit();return}
        const text=String(Math.ceil(ms/1000)).padStart(2,'0');clock.classList.toggle('is-low',ms<=5000);
        digits.forEach((d,i)=>{if(d.textContent===text[i])return;d.textContent=text[i];if(!calm)d.animate([{transform:'translateY(-55%)',filter:'blur(3px)',opacity:.2},{transform:'none',filter:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})});
        if(Math.ceil(ms/1000)%5===0)clock.setAttribute('aria-label',T[api.lang].time(Math.ceil(ms/1000)));
      };
      tick();const timer=setInterval(tick,200);return ()=>clearInterval(timer);
    }});
}
