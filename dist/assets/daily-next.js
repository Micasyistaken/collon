import {playDemo,hasIntro} from './daily-intro.js?v=20261217m';

export function nextGames(modes,today,active,id){
  return modes.filter(m=>m.id!==id&&!today.has(m.id))
    .sort((a,b)=>Number(active.has(b.id))-Number(active.has(a.id))).slice(0,3);
}

export function showNextGames(root,choices,active,label,lang,colors){
  const tr=lang==='tr';
  const dialog=document.createElement('dialog');
  dialog.className='next-games';
  dialog.setAttribute('aria-labelledby','next-title');
  dialog.setAttribute('data-i18n-ignore','');
  dialog.style.setProperty('--rows',choices.length||1);
  dialog.innerHTML=`<header><h2 id="next-title">${tr?'Sıradaki oyununu seç':'Choose your next game'}</h2>
    <button type="button">${tr?'Sonuca dön':'Back to result'} ×</button></header>
    <div class="next-list"></div>`;
  const list=dialog.querySelector('.next-list');
  const stops=[];
  for(const [i,mode] of choices.entries()){
    const resumed=active.has(mode.id);
    const stripe=document.createElement('a');
    stripe.className='next-stripe';
    stripe.href='#/gunluk/'+mode.id;
    stripe.style.setProperty('--stripe',colors[mode.id]?.[0]||'#509aff');
    stripe.style.setProperty('--delay',i*125+'ms');
    stripe.innerHTML=`<div class="next-content"><div class="next-copy">
      <h3>${label(mode)}</h3>
      <p>${resumed?(tr?'Devam ediyor':'In progress'):(tr?'Oynanmadı':'Not played')}</p>
      <span>${resumed?(tr?'Devam et':'Resume'):(tr?'Oyunu başlat':'Start game')} →</span>
      </div><div class="intro-demo" aria-hidden="true"></div></div>`;
    list.append(stripe);
  }
  if(!choices.length){
    dialog.querySelector('h2').textContent=tr?'Bugünlük hepsi tamam!':'All done for today!';
    list.innerHTML=`<a href="#/gunluk" class="next-done">${tr?'Günlük oyunlara dön':'Back to daily games'} →</a>`;
  }
  root.append(dialog);
  dialog.querySelector('button').onclick=()=>dialog.close();
  function dispose(){
    stops.splice(0).forEach(stop=>stop());
    if(dialog.open)dialog.close();
    dialog.remove();
  }
  dialog.addEventListener('close',dispose,{once:true});
  dialog.showModal();
  choices.forEach((mode,i)=>{
    if(hasIntro(mode.id))stops.push(playDemo(list.children[i].querySelector('.intro-demo'),mode.id,lang));
  });
  return dispose;
}
