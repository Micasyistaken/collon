// Small shell shared by the second-edition daily games: save, language, focus, UTC rollover.
import {dailyStorage} from './daily-storage.js';
import {utcDayKey} from './daily-core.js';
export const V3_START='2026-12-16';
const GRADES={en:{easy:'Easy',medium:'Medium',hard:'Hard'},tr:{easy:'Kolay',medium:'Orta',hard:'Zor'}};
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const locale=()=>window.collonI18n?.current()==='tr'?'tr':'en';
const COMMON={en:{back:'All daily games',today:'Today’s challenge',foot:'Progress is saved on this device. New challenge at 00:00 UTC.'},tr:{back:'Tüm günlük oyunlar',today:'Günün oyunu',foot:'İlerleme bu cihazda saklanır. Yeni oyun 00.00 UTC’de gelir.'}};
export const btn=(act,label,{primary=false,off=false,extra=''}={})=>`<button type="button" class="daily-e-btn${primary?' primary':''} ${extra}" data-act="${act}" ${off?'disabled':''}>${esc(label)}</button>`;
// game: {id, title, help, key(day,lang,level), make(day,lang,level), load(puzzle,raw), view(puzzle,state,lang), act(puzzle,state,act,ctx), after?(element,puzzle,state,api)}
// Optional: levels ['easy','medium','hard'] for a daily board per grade, perLang when the board depends on the language.
export function mountKit(element,game){
  let day=utcDayKey(),lang=locale(),level='',puzzle,disposed=false,stop;
  const preference=()=>'collon-level:'+day+':'+game.id;
  const pickLevel=()=>{if(!game.levels)return;const saved=dailyStorage.getItem(preference());level=game.levels.includes(saved)?saved:game.levels[0]};
  pickLevel();puzzle=game.make(day,lang,level);
  const read=()=>{let raw=null;try{raw=JSON.parse(dailyStorage.getItem(game.key(day,lang,level)))}catch{}return game.load(puzzle,raw)};
  let state=read();
  const save=()=>{try{dailyStorage.setItem(game.key(day,lang,level),JSON.stringify(state))}catch{}};
  const render=()=>{
    if(disposed||!element.isConnected)return;
    stop?.();stop=null;
    element.dataset.dailyGame=game.id;element.dataset.dailyStatus=state.status;
    if(level)element.dataset.level=level;
    const t=COMMON[lang],tabs=level?`<div class="grade-tabs" role="group" aria-label="${lang==='tr'?'Zorluk':'Difficulty'}">${game.levels.map(x=>{let won=false;try{won=JSON.parse(dailyStorage.getItem(game.key(day,lang,x)))?.status==='won'}catch{}return `<button type="button" data-act="grade-${x}" aria-pressed="${x===level}">${GRADES[lang][x]}${won?' ✓':''}</button>`}).join('')}</div>`:'';
    element.innerHTML=`<div class="daily-e-shell v2 v2-${game.id}"><a class="daily-e-back" href="#/gunluk">← ${t.back}</a><header class="daily-e-head"><span class="daily-e-kicker">${t.today} · ${day}</span><h1>${esc(game.title[lang])}</h1><p>${esc(game.help[lang])}</p></header><div class="daily-e-panel">${tabs}${game.view(puzzle,state,lang)}</div><p class="daily-e-foot">${t.foot}</p></div>`;
    stop=game.after?.(element,puzzle,state,{lang,save,commit})||null;
  };
  const commit=()=>{
    const active=element.contains(document.activeElement)?document.activeElement.getAttribute('data-act'):null;
    save();render();
    const want=element.querySelector('[data-focus]')||(active&&element.querySelector(`[data-act="${CSS.escape(active)}"]:not(:disabled)`));
    if(active!==null)want?.focus({preventScroll:true});
  };
  const reload=()=>{puzzle=game.make(day,lang,level);state=read()};
  const onClick=e=>{const act=e.target.closest('[data-act]');if(act&&level&&act.dataset.act.startsWith('grade-')){level=act.dataset.act.slice(6);dailyStorage.setItem(preference(),level);reload();render();element.querySelector(`[data-act="grade-${level}"]`)?.focus({preventScroll:true});return}if(act&&!act.disabled&&game.act(puzzle,state,act.dataset.act,{lang,element})!==false)commit()};
  const onKey=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||!element.isConnected||e.target.closest?.('input,select,textarea'))return;
    const act=game.keys?.(puzzle,state,e);if(!act)return;
    e.preventDefault();if(game.act(puzzle,state,act,{lang,element})!==false){if(!element.contains(document.activeElement))element.querySelector('[data-act]')?.focus({preventScroll:true});commit()}
  };
  const onLang=()=>{const next=locale();if(next!==lang){lang=next;if(game.perLang)reload();render()}};
  const roll=()=>{const now=utcDayKey();if(now===day||disposed)return;day=now;pickLevel();reload();render()};
  const timer=setInterval(roll,5000);
  element.addEventListener('click',onClick);document.addEventListener('keydown',onKey);document.addEventListener('visibilitychange',roll);window.addEventListener('collon:languagechange',onLang);
  render();
  return ()=>{disposed=true;stop?.();clearInterval(timer);element.removeEventListener('click',onClick);document.removeEventListener('keydown',onKey);document.removeEventListener('visibilitychange',roll);window.removeEventListener('collon:languagechange',onLang)};
}
