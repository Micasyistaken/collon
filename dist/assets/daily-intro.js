// The screen shown before a daily game: short rules, a looping demonstration and the play button.
import {DEMOS} from './daily-intro-demos.js?v=20261217i';
import {oldEdition} from './daily-switch.js';
import {dailyStorage} from './daily-storage.js';
const T={en:{play:'Play',how:'How to play',close:'Close',demo:'Example of play'},tr:{play:'Oyna',how:'Nasıl oynanır',close:'Kapat',demo:'Oynanış örneği'}};
const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const key=id=>'collon-intro:'+id;
export const introLabel=lang=>T[lang].how;
// The rules describe the third editions, so the screen starts on their first day.
export const INTRO_START='2026-12-16';
export const hasIntro=(id,day=INTRO_START)=>day>=INTRO_START&&Object.hasOwn(DEMOS,id);
/** Shown once a day, and not over a game that already has progress today. */
export function needsIntro(storage,day,id){
  if(!hasIntro(id,day)||storage.getItem(key(id))===day)return false;
  return !storage.keys().some(k=>k?.startsWith('collon-daily-')&&k.split(':')[1]===day&&k.endsWith(':'+id)&&!oldEdition(k));
}
export const passIntro=(storage,day,id)=>storage.setItem(key(id),day);
const PEN='M0 0L0 19L5 15L9 23L13 21L9 13L15 13z';
/** Runs the frames in a loop; with reduced motion only the last frame is drawn. */
export function playDemo(box,id,lang){
  const frames=DEMOS[id].play(lang),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.innerHTML=`<svg viewBox="0 0 320 200" role="img" aria-label="${T[lang].demo}"><g class="intro-scene"></g><g class="intro-hand is-off" style="transform:translate(160px,190px)"><circle r="13"/><path d="${PEN}"/></g></svg>`;
  const scene=box.querySelector('.intro-scene'),hand=box.querySelector('.intro-hand');let n=0,timer=0;
  const draw=i=>{const f=frames[i];scene.innerHTML=f.d;hand.classList.toggle('is-off',f.x===undefined||still);if(f.x!==undefined)hand.style.transform=`translate(${f.x}px,${f.y}px)`;hand.classList.remove('is-tap');if(f.x!==undefined&&f.tap){hand.getBoundingClientRect();hand.classList.add('is-tap')}};
  if(still){draw(frames.length-1);return ()=>{}}
  // The hand travels first, the board answers when it arrives.
  const step=()=>{if(!box.isConnected)return;const f=frames[n];if(f.x!==undefined&&!document.hidden){hand.classList.remove('is-off');hand.style.transform=`translate(${f.x}px,${f.y}px)`}timer=setTimeout(()=>{draw(n);const last=n===frames.length-1;n=(n+1)%frames.length;timer=setTimeout(step,last?1900:750)},f.x===undefined?0:380)};
  draw(0);n=1%frames.length;timer=setTimeout(step,1100);
  return ()=>clearTimeout(timer);
}
const body=(id,lang)=>`<div class="intro-demo"></div><div class="intro-say">${DEMOS[id].say[lang].map(x=>`<p>${esc(x)}</p>`).join('')}</div>`;
export function mountIntro(host,{id,day,title,lang,onPlay}){
  host.innerHTML=`<section class="intro" aria-labelledby="intro-title"><h1 id="intro-title">${esc(title(lang))}</h1>${body(id,lang)}<button type="button" class="btn pri intro-play">${T[lang].play}</button></section>`;
  let stop=playDemo(host.querySelector('.intro-demo'),id,lang);
  const button=host.querySelector('.intro-play');
  const again=()=>{lang=window.collonI18n.current()==='tr'?'tr':'en';stop();host.querySelector('h1').textContent=title(lang);host.querySelector('.intro-say').innerHTML=DEMOS[id].say[lang].map(x=>`<p>${esc(x)}</p>`).join('');button.textContent=T[lang].play;stop=playDemo(host.querySelector('.intro-demo'),id,lang)};
  window.addEventListener('collon:languagechange',again);
  const end=()=>{stop();window.removeEventListener('collon:languagechange',again)};
  button.onclick=()=>{passIntro(dailyStorage,new Date().toISOString().slice(0,10),id);end();onPlay()};
  return end;
}
/** The same explanation over a running game. */
export function openHelp({id,title,lang}){
  const box=document.createElement('dialog');box.className='intro-dialog';box.setAttribute('aria-labelledby','intro-help');
  box.innerHTML=`<h2 id="intro-help">${esc(title(lang))}</h2>${body(id,lang)}<button type="button" class="btn pri intro-play">${T[lang].close}</button>`;
  document.body.append(box);box.showModal();const stop=playDemo(box.querySelector('.intro-demo'),id,lang);
  box.querySelector('.intro-play').onclick=()=>box.close();box.onclick=e=>{if(e.target===box)box.close()};
  // Keys pressed here must not play the game behind.
  box.onkeydown=e=>e.stopPropagation();
  const leave=()=>box.close();window.addEventListener('hashchange',leave);
  box.onclose=()=>{stop();window.removeEventListener('hashchange',leave);box.remove()};
}
