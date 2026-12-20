// Harf Harf / Letter by Letter: one clue for every letter, five minutes for all of them. A passed letter comes round again.
import {deal} from './daily-deck.js?v=20261216';
import {utcDayKey} from './daily-core.js';
import {dailyStorage} from './daily-storage.js';
export const SECONDS=300,RUN_START='2026-12-20';
const LETTERS={tr:[...'ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ'],en:[...'ABCDEFGHIJKLMNOPQRSTUVWYZ']};
export const lettersOf=lang=>LETTERS[lang];
const row=(letter,[word,clue,rev,site,,also=[]])=>({letter,word,clue,rev,site,also});
const size=word=>[...word].filter(c=>c!==' ').length;
/** The day's run: the same clues for everyone, and a word rests until most words of its letter have been used. */
export const dailyRun=(words,lang,day)=>LETTERS[lang].map(k=>row(k,deal(words[k],day,'alphabet2:'+lang+k,1,RUN_START)[0]));
export const freeRun=(words,lang,random=Math.random)=>LETTERS[lang].map(k=>row(k,words[k][Math.floor(random()*words[k].length)]));
/** Case, accents and spaces do not matter, so a keyboard without Turkish letters works too. */
export const bare=(text,lang)=>String(text).toLocaleLowerCase(lang).replaceAll('ı','i').normalize('NFD').replace(/[^a-z]/g,'');
export const fresh=()=>({version:1,status:'ready',left:SECONDS,at:0,marks:{},said:{},passed:{}});
export function load(run,raw){
  const s=fresh(),n=run.length;if(raw?.version!==1||!['ready','playing','done'].includes(raw.status)||!Number.isFinite(raw.left)||raw.left<0||raw.left>SECONDS||!Number.isInteger(raw.at)||raw.at<0||raw.at>=n)return s;
  for(const {letter} of run){const m=raw.marks?.[letter];if(m==='ok'||m==='no'){s.marks[letter]=m;if(m==='no')s.said[letter]=String(raw.said?.[letter]??'').slice(0,40)}else if(raw.passed?.[letter]===true)s.passed[letter]=true}
  s.status=raw.status;s.left=raw.left;s.at=raw.at;
  if(s.status==='playing'&&s.marks[run[s.at].letter])move(run,s);
  return s;
}
function move(run,s){
  for(let i=1;i<=run.length;i++){const k=(s.at+i)%run.length;if(!s.marks[run[k].letter]){s.at=k;return}}
  s.status='done';
}
export const start=s=>s.status==='ready'&&(s.status='playing',true);
export function answer(run,s,text,lang){
  const given=bare(text,lang);if(s.status!=='playing'||!given)return null;
  const q=run[s.at],good=[q.word,...q.also].some(w=>given===bare(w,lang));s.marks[q.letter]=good?'ok':'no';if(!good)s.said[q.letter]=String(text).trim().slice(0,40);
  move(run,s);return good;
}
export const pass=(run,s)=>s.status==='playing'&&(s.passed[run[s.at].letter]=true,move(run,s),true);
export function tick(s,seconds){if(s.status!=='playing')return false;s.left=Math.max(0,s.left-seconds);if(!s.left)s.status='done';return s.status==='done'}
export const score=s=>Object.values(s.marks).filter(m=>m==='ok').length;
export const saveKey=(day,lang)=>`collon-alphabet-v2:${day}:${lang}`;

const T={
 en:{title:'Letter by Letter',lead:n=>`${n} letters, five minutes. Each answer starts with its letter.`,rules:['Read the clue and type the answer: a name, a place, a term or a word.','Not sure? Pass: the letter comes back after the others.','A wrong answer closes the letter.'],today:'Today’s run',free:'Free run',start:'Start',resume:'Carry on',paused:'Your run is waiting. The clock starts when you carry on.',label:(k,n)=>`Answer starting with ${k}, ${n} letters`,letters:n=>`${n} letters`,send:'Answer',pass:'Pass',end:'Finish',yes:w=>`Correct: ${w}`,no:(g,w)=>`“${g}” is wrong. It was ${w}.`,passed:k=>`${k} passed, it will come back.`,left:'Time left',done:(a,n)=>`${a} of ${n}`,all:'Every letter found!',spare:t=>`with ${t} to spare`,again:'New free run',daily:'Go to today’s run',copy:'Copy result',copied:'Copied',answers:'All answers',you:'you',open:'not answered',source:'Each answer links to its source: Wikipedia, or English Wiktionary (CC BY-SA 4.0, some shortened).',modes:'Modes',tomorrow:'A new run opens at 00:00 UTC. Free runs have no limit and are not saved.',state:{ok:'correct',no:'wrong',now:'current',pass:'passed',wait:'open'},fail:'The game could not load. Please try again.'},
 tr:{title:'Harf Harf',lead:n=>`${n} harf, beş dakika. Her cevap kendi harfiyle başlar.`,rules:['İpucunu oku, cevabı yaz: özel isim, yer, terim veya kelime olabilir.','Emin değilsen pas geç; harf diğerlerinden sonra geri gelir.','Yanlış cevap harfi kapatır.'],today:'Bugünün turu',free:'Serbest tur',start:'Başla',resume:'Devam et',paused:'Turun seni bekliyor. Devam edince süre yeniden işler.',label:(k,n)=>`${k} ile başlayan ${n} harfli cevap`,letters:n=>`${n} harfli`,send:'Cevapla',pass:'Pas',end:'Bitir',yes:w=>`Doğru: ${w}`,no:(g,w)=>`“${g}” yanlış. Cevap: ${w}.`,passed:k=>`${k} pas geçildi, sonra geri gelecek.`,left:'Kalan süre',done:(a,n)=>`${n} harfte ${a} doğru`,all:'Bütün harfleri bildin!',spare:t=>`${t} süre kaldı`,again:'Yeni serbest tur',daily:'Bugünün turuna git',copy:'Sonucu kopyala',copied:'Kopyalandı',answers:'Bütün cevaplar',you:'sen',open:'cevaplanmadı',source:'Her cevap kaynağına bağlanır: Vikipedi veya Vikisözlük (CC BY-SA 4.0, bazıları kısaltıldı).',modes:'Modlar',tomorrow:'Yeni tur 00.00 UTC’de açılır. Serbest turlar sınırsızdır ve kaydedilmez.',state:{ok:'doğru',no:'yanlış',now:'sıradaki',pass:'pas geçildi',wait:'açık'},fail:'Oyun yüklenemedi. Lütfen tekrar dene.'}
};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const clock=s=>{const n=Math.ceil(s);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
/** Only the digits that change move, downwards as time runs out; the colon stays where it is. */
function showClock(box,text){
  if(box.children.length!==text.length){box.innerHTML=[...text].map(c=>`<span class="${c===':'?'is-colon':''}"><i>${c}</i></span>`).join('');return}
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  [...text].forEach((c,i)=>{const cell=box.children[i],now=cell.lastElementChild;if(now.textContent===c)return;
    if(still||!now.animate){cell.innerHTML=`<i>${c}</i>`;return}
    const old=document.createElement('i');old.className='is-old';old.textContent=now.textContent;now.textContent=c;cell.querySelector('.is-old')?.remove();cell.prepend(old);
    const how={duration:260,easing:'cubic-bezier(.2,.7,.2,1)'};old.animate([{transform:'none',opacity:1,filter:'blur(0)'},{transform:'translateY(60%)',opacity:0,filter:'blur(3px)'}],how).onfinish=()=>old.remove();
    now.animate([{transform:'translateY(-60%)',opacity:0,filter:'blur(3px)'},{transform:'none',opacity:1,filter:'blur(0)'}],how)});
}
export async function mountAlphabet(host){
  const langNow=()=>window.collonI18n?.current()==='tr'?'tr':'en',banks={};
  let lang=langNow(),day=utcDayKey(),free=false,run,s,held=false,note='',timer=0,last=0,saved=0,gone=false;
  const bank=async l=>banks[l]??=(await import(l==='tr'?'./alphabet-tr.js?v=20261221':'./alphabet-en.js?v=20261221')).words;
  const save=()=>{if(!free)dailyStorage.setItem(saveKey(day,lang),JSON.stringify(s))};
  const openDaily=async()=>{const l=lang,words=await bank(l);if(gone||l!==lang)return;free=false;day=utcDayKey();run=dailyRun(words,lang,day);let raw=null;try{raw=JSON.parse(dailyStorage.getItem(saveKey(day,lang)))}catch{}s=load(run,raw);held=s.status==='playing';note='';render()};
  const openFree=async()=>{const l=lang,words=await bank(l);if(gone||l!==lang)return;free=true;run=freeRun(words,lang);s=fresh();start(s);held=false;note='';render(true)};
  // The letters stand in a ring; its middle holds what matters now: the letter and the clock, or the result.
  const ring=middle=>`<div class="abc-ring"><ol class="abc-strip" style="--n:${run.length}">${run.map((q,i)=>{const now=s.status==='playing'&&i===s.at,m=s.marks[q.letter]||(now?'now':s.passed[q.letter]?'pass':'wait');return `<li class="is-${m}" style="--i:${i}"${now?' aria-current="step"':''}><span aria-hidden="true">${q.letter}</span><span class="visually-hidden">${q.letter}: ${T[lang].state[m]}</span></li>`}).join('')}</ol><div class="abc-mid">${middle}</div></div>`;
  const render=focus=>{
    if(gone||!host.isConnected)return;stop();const t=T[lang],n=run.length,q=run[s.at],playing=s.status==='playing'&&!held;
    const tabs=`<div class="abc-tabs" role="group" aria-label="${t.title}"><button type="button" data-abc="daily" aria-pressed="${!free}">${t.today}</button><button type="button" data-abc="free" aria-pressed="${free}">${t.free}</button></div>`;
    const head=`<header class="abc-head"><h1>${t.title}</h1>${playing?'':`<p>${t.lead(n)}</p>`}</header>${playing?'':tabs}`;
    let body;
    if(playing)body=`${ring(`<strong aria-hidden="true">${q.letter}</strong><span class="abc-clock" role="timer" aria-label="${t.left}"></span><b>${t.done(score(s),n)}</b>`)}<div class="abc-side"><p class="abc-note" role="status">${esc(note)}</p>
      <form class="abc-form" autocomplete="off"><p class="abc-clue" id="abc-clue">${esc(q.clue)}</p><label for="abc-word">${t.label(q.letter,size(q.word))}</label><input id="abc-word" type="text" maxlength="40" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-describedby="abc-clue"><div class="abc-do"><button class="btn pri">${t.send}</button><button type="button" class="btn out" data-abc="pass">${t.pass}</button><button type="button" class="abc-end" data-abc="end">${t.end}</button></div></form></div>`;
    else if(s.status==='done'){const good=score(s),text=`${t.title} ${free?t.free:day} · ${good}/${n} · ${clock(s.left)}\n${run.map(x=>s.marks[x.letter]==='ok'?'🟩':s.marks[x.letter]==='no'?'🟥':'⬜').join('')}`;
      body=`${ring(`<strong aria-hidden="true">${good}</strong><b aria-hidden="true">/ ${n}</b>`)}<div class="abc-side"><div class="abc-result" role="status" tabindex="-1" data-abc-focus><strong>${good===n?t.all:t.done(good,n)}</strong>${s.left>0?`<span>${t.spare(clock(s.left))}</span>`:''}</div><div class="abc-do"><button type="button" class="btn pri" data-abc="free">${t.again}</button><button type="button" class="btn out" data-abc="copy" data-text="${esc(text)}">${t.copy}</button></div></div>
      <div class="abc-all"><h2>${t.answers}</h2><ol class="abc-answers">${run.map(x=>{const m=s.marks[x.letter];return `<li class="is-${m||'wait'}"><b><a href="https://${lang}.${x.site==='p'?'wikipedia':'wiktionary'}.org/w/index.php?oldid=${x.rev}" target="_blank" rel="noopener noreferrer">${esc(x.word)}</a></b><span>${m==='ok'?'✓ '+t.state.ok:m==='no'?`× ${t.you}: ${esc(s.said[x.letter])}`:'– '+t.open}</span><p>${esc(x.clue)}</p></li>`}).join('')}</ol></div>`}
    else body=`${ring(`<span class="abc-clock">${clock(s.left)}</span>${held?`<b>${t.done(score(s),n)}</b>`:''}`)}<div class="abc-side">${held?`<p class="abc-note">${t.paused}</p>`:`<ul class="abc-rules">${t.rules.map(x=>`<li>${x}</li>`).join('')}</ul>`}<div class="abc-do"><button type="button" class="btn pri" data-abc="start">${held?t.resume:t.start}</button></div></div>`;
    host.innerHTML=`<section class="abc" data-i18n-ignore data-abc-status="${held?'held':s.status}">${head}<div class="abc-board">${body}</div><p class="abc-foot">${t.tomorrow} ${t.source}</p></section>`;
    fit();if(playing){showClock(host.querySelector('.abc-clock'),clock(s.left));last=performance.now();timer=setInterval(beat,200)}
    if(focus)host.querySelector(playing?'#abc-word':'[data-abc-focus],[data-abc=start]')?.focus({preventScroll:!playing&&s.status!=='done'||!!host.querySelector('.is-typing')});
  };
  const stop=()=>{clearInterval(timer);timer=0};
  // With the phone's keyboard up the ring folds into one line, so the clock, the clue and the box stay in view together.
  const view=window.visualViewport;
  const fit=()=>{const box=host.querySelector('.abc');if(!box||!view)return;const low=innerWidth<=600&&view.scale<=1.05&&innerHeight-view.height>150&&s.status==='playing'&&!held;box.classList.toggle('is-typing',low);if(low){const top=[...document.querySelectorAll('header')].filter(h=>!host.contains(h)&&/fixed|sticky/.test(getComputedStyle(h).position)).reduce((n,h)=>Math.max(n,h.offsetHeight),0);scrollTo({top:scrollY+host.querySelector('.abc-board').getBoundingClientRect().top-top-6,behavior:'instant'})}};
  const beat=()=>{const now=performance.now(),over=tick(s,(now-last)/1000);last=now;if(over){save();render(true);return}const text=clock(s.left),box=host.querySelector('.abc-clock');if(box){showClock(box,text);box.classList.toggle('is-low',s.left<=30)}if(Math.abs(saved-s.left)>=1){saved=s.left;save()}};
  const go=()=>{save();render(true)};
  const onClick=e=>{const b=e.target.closest('[data-abc]');if(!b)return;const act=b.dataset.abc;
    if(act==='daily')openDaily().then(()=>host.querySelector('[data-abc=daily]')?.focus({preventScroll:true}));
    else if(act==='free')openFree();
    else if(act==='start'){if(!held&&!free&&day!==utcDayKey()){openDaily();return}start(s);held=false;go()}
    else if(act==='pass'){const k=run[s.at].letter;if(pass(run,s)){note=T[lang].passed(k);go()}}
    else if(act==='end'){s.status='done';go()}
    else if(act==='copy')navigator.clipboard?.writeText(b.dataset.text).then(()=>{b.textContent=T[lang].copied}).catch(()=>{})};
  const onSubmit=e=>{e.preventDefault();const input=host.querySelector('#abc-word'),q=run[s.at],good=answer(run,s,input.value,lang);if(good===null){input.focus();return}note=good?T[lang].yes(q.word):T[lang].no(input.value.trim(),q.word);go()};
  // Another language means other words: a daily run is kept and waits, a free run ends.
  const onLang=()=>{const next=langNow();if(next===lang)return;stop();if(s?.status==='playing')save();lang=next;openDaily().catch(fail)};
  const roll=setInterval(()=>{if(run&&!free&&s.status!=='playing'&&day!==utcDayKey())openDaily().catch(fail)},5000);
  const fail=error=>{console.error('Letter by Letter:',error);if(!gone)host.innerHTML=`<div class="card empty" role="alert" data-i18n-ignore>${T[lang].fail}</div>`};
  host.addEventListener('click',onClick);host.addEventListener('submit',onSubmit);window.addEventListener('collon:languagechange',onLang);view?.addEventListener('resize',fit);
  await openDaily().catch(fail);
  return ()=>{gone=true;stop();clearInterval(roll);if(s?.status==='playing')save();host.removeEventListener('click',onClick);host.removeEventListener('submit',onSubmit);window.removeEventListener('collon:languagechange',onLang);view?.removeEventListener('resize',fit)};
}
