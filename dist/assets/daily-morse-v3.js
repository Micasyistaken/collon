// Morse Word, third edition: one brisk speed, the alphabet in view, four guesses. Each miss earns one slower step.
import {makeMorse,MORSE} from './daily-extra-e-engine.js';
import {mountKit,btn,esc} from './daily-kit.js?v=20261217a';

export const LIMIT=4,SPEEDS=[22,17,13,10];
const initial=()=>({version:3,status:'playing',moved:false,guesses:[],slow:0,volume:65});
const misses=(p,s)=>s.guesses.filter(w=>w!==p.word).length;
export function loadMorse(p,raw){
  const s=initial();if(raw?.version!==3||!Array.isArray(raw.guesses)||raw.guesses.length>LIMIT||!raw.guesses.every(w=>typeof w==='string'&&/^[A-Z]{1,24}$/.test(w)))return s;
  s.guesses=raw.guesses;s.slow=Number.isInteger(raw.slow)?Math.max(0,Math.min(raw.slow,misses(p,s),SPEEDS.length-1)):0;
  if(Number.isFinite(raw.volume))s.volume=Math.max(0,Math.min(100,raw.volume));
  return settle(p,s);
}
function settle(p,s){
  s.moved=s.guesses.length>0;s.status=s.guesses.at(-1)===p.word?'won':s.guesses.length>=LIMIT?'lost':'playing';
  if(s.status!=='playing')s.result={display:s.guesses.length+'/'+LIMIT,perfect:s.status==='won'&&s.guesses.length===1};
  return s;
}
export const canSlow=(p,s)=>s.status==='playing'&&s.slow<misses(p,s)&&s.slow<SPEEDS.length-1;
export function guessMorse(p,s,raw){
  const word=String(raw||'').toUpperCase().replace(/[^A-Z]/g,'');
  if(s.status!=='playing'||!word||s.guesses.includes(word))return false;
  s.guesses.push(word);settle(p,s);return true;
}
/** Tone times in seconds: dot 1, dash 3, gap 1, letter gap 3 units. */
export function schedule(code,wpm){
  const unit=1.2/wpm,tones=[];let at=0;
  for(const letter of code.split(' ')){for(const sign of letter){const length=(sign==='-'?3:1)*unit;tones.push([at,length]);at+=length+unit}at+=2*unit}
  return {tones,end:at};
}
const T={
 en:{play:'Play the word',stop:'Stop',volume:'Volume',slow:'Slow it down one step',speed:'Speed',word:'Your word',guess:'Guess',left:'guesses left',table:'Morse alphabet',won:'Decoded',lost:'Out of guesses',was:'The word',no:'Enter a new word.',audio:'Audio is not available here.',miss:'Not that word. You can slow the code down one step.'},
 tr:{play:'Kelimeyi dinle',stop:'Durdur',volume:'Ses',slow:'Hızı bir kademe düşür',speed:'Hız',word:'Kelimen',guess:'Tahmin et',left:'tahmin hakkı',table:'Mors alfabesi',won:'Çözdün',lost:'Tahmin hakkın bitti',was:'Kelime',no:'Yeni bir kelime gir.',audio:'Burada ses çalınamıyor.',miss:'Bu kelime değil. İstersen hızı bir kademe düşürebilirsin.'}
};
const signs=code=>[...code].map(c=>`<i class="${c==='-'?'dash':'dot'}"></i>`).join('');
export function mountMorse3(element){
  let context=null,master=null,timer=0,note='',draft='';
  const silence=()=>{clearTimeout(timer);const old=context;context=master=null;old?.close().catch(()=>{})};
  const paint=l=>{const b=element.querySelector('.morse3-play');if(!b)return;b.closest('.morse3-radio').classList.toggle('is-live',!!context);b.querySelector('span').textContent=context?T[l].stop:T[l].play};
  const sound=(p,s,l)=>{
    if(context){silence();paint(l);return false}
    try{
      context=new (window.AudioContext||window.webkitAudioContext)();master=context.createGain();master.gain.value=s.volume/100*.5;master.connect(context.destination);
      const {tones,end}=schedule(p.code,SPEEDS[s.slow]),zero=context.currentTime+.12;
      for(const [at,length] of tones){
        const o=context.createOscillator(),g=context.createGain(),a=zero+at,b=a+length;o.frequency.value=620;
        g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(1,a+.006);g.gain.setValueAtTime(1,b-.006);g.gain.linearRampToValueAtTime(0,b);
        o.connect(g).connect(master);o.start(a);o.stop(b+.01);
      }
      paint(l);timer=setTimeout(()=>{silence();paint(l)},(end+.2)*1000);return false;
    }catch{silence();note=T[l].audio;return true}
  };
  const stop=mountKit(element,{id:'morse',perLang:true,title:{en:'Morse Word',tr:'Mors Kelimesi'},
    help:{en:'Listen, then read the word with the alphabet beside it. Four guesses. After each miss you may slow the code down one step.',tr:'Dinle, yandaki alfabeyle kelimeyi çöz. Dört tahmin hakkın var. Her yanlıştan sonra hızı bir kademe düşürebilirsin.'},
    key:(day,l)=>`collon-daily-e-v3:${day}:${l}:morse`,make:(day,l)=>makeMorse(day,l),load:(p,raw)=>{silence();note='';draft='';return loadMorse(p,raw)},
    act:(p,s,act,{lang})=>{
      if(act==='play')return sound(p,s,lang);
      if(act==='slow'&&canSlow(p,s)){silence();s.slow++;note='';return true}
      return false;
    },
    view:(p,s,l)=>{
      const t=T[l],over=s.status!=='playing',level=SPEEDS.length-s.slow,slow=canSlow(p,s);
      return `<div class="morse3"><div class="morse3-main"><div class="morse3-radio"><button type="button" class="morse3-play" data-act="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M8 5.5v13l10.5-6.5z"/><path class="halt" d="M7 6h4v12H7zM13 6h4v12h-4z"/></svg><span>${t.play}</span></button><div class="morse3-wave" aria-hidden="true">${'<i></i>'.repeat(11)}</div><label class="morse3-volume">${t.volume}<input type="range" min="0" max="100" value="${s.volume}" data-volume><output>${s.volume}%</output></label><p class="morse3-speed"><span>${t.speed}</span><b role="img" aria-label="${level}/${SPEEDS.length}">${SPEEDS.map((_,i)=>`<i class="${i<level?'on':''}"></i>`).join('')}</b></p></div>
      ${over?`<div class="v3-result ${s.status}" role="status"><strong>${s.status==='won'?t.won:t.lost}</strong><p>${t.was}: <b>${esc(p.word)}</b></p><div class="morse3-solved">${[...p.word].map(c=>`<span><b>${c}</b><em>${signs(MORSE[c])}</em></span>`).join('')}</div></div>`:`<form class="morse3-form"><label for="daily-e-word">${t.word} <small>${LIMIT-s.guesses.length} ${t.left}</small></label><div><input id="daily-e-word" name="word" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(draft)}" required><button type="submit" class="daily-e-btn primary">${t.guess}</button></div><p class="v3-note" role="status">${esc(note||(slow?t.miss:''))}</p>${slow?btn('slow',t.slow):''}</form>`}
      ${s.guesses.length?`<ul class="morse3-log">${s.guesses.map(w=>`<li class="${w===p.word?'hit':'miss'}">${w===p.word?'✓':'×'} ${esc(w)}</li>`).join('')}</ul>`:''}</div>
      <section class="morse3-table" aria-label="${t.table}"><h2>${t.table}</h2><dl>${Object.entries(MORSE).map(([c,code])=>`<div><dt>${c}</dt><dd><span class="visually-hidden">${code}</span>${signs(code)}</dd></div>`).join('')}</dl></section></div>`;
    },
    after:(el,p,s,api)=>{
      paint(api.lang);
      const volume=el.querySelector('[data-volume]');
      volume.oninput=()=>{s.volume=Number(volume.value);volume.nextElementSibling.textContent=s.volume+'%';if(master)master.gain.value=s.volume/100*.5;api.save()};
      const form=el.querySelector('form');
      if(form){
        const input=form.querySelector('input');input.oninput=()=>{draft=input.value};
        form.onsubmit=e=>{e.preventDefault();note='';if(guessMorse(p,s,input.value)){draft='';silence()}else note=T[api.lang].no;api.commit();el.querySelector('#daily-e-word')?.focus({preventScroll:true})};
      }
      return null;
    }});
  return ()=>{silence();stop()};
}
