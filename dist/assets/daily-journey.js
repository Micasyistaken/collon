import {dailyStorage} from './daily-storage.js';
import {readLedger,improves} from './daily-records.js?v=20261216b';
const utc=()=>new Date().toISOString().slice(0,10);
export function journey(root,modes,id,title,refresh,colors={}){
  const day=utc(),lang=window.collonI18n.current(),t=(en,tr)=>lang==='tr'?tr:en;
  const host=root.querySelector('.daily-game-host'),panel=document.createElement('section');
  const warning=document.createElement('aside');
  warning.className='daily-save-warning';
  warning.setAttribute('role','alert');
  const note=document.createElement('span'),retrySave=document.createElement('button');
  retrySave.type='button';retrySave.className='btn out';
  retrySave.textContent=t('Retry saving','Tekrar kaydet');
  retrySave.onclick=()=>dailyStorage.flush();
  warning.append(note,retrySave);
  (host||root.querySelector('.daily-board')).before(warning);
  function showWarning(){
    warning.hidden=!dailyStorage.pending;
    retrySave.hidden=dailyStorage.conflict;
    note.textContent=dailyStorage.conflict
      ?t('Another tab changed a save. Unsaved moves stay in this tab until you reload.','Başka bir sekme kaydı değiştirdi. Kaydedilmeyen hamleler sayfayı yenileyene kadar bu sekmede kalır.')
      :t('Could not save to this device. Keep this tab open and retry before reloading.','Cihaza kaydedilemedi. Bu sekmeyi açık tut ve sayfayı yenilemeden önce tekrar kaydet.');
  }
  showWarning();
  panel.className='dj';panel.hidden=true;
  if(host)host.after(panel);else root.querySelector('.daily-intro').after(panel);
  const mode=modes.find(m=>m.id===id);
  if(!host){
    const filters=root.querySelector('.daily-filter');
    for(const [state,label] of [['resume',t('In progress','Devam eden')],['done',t('Finished','Tamamlanan')]]){
      const button=document.createElement('button');
      button.type='button';button.dataset.dailyFilter=state;
      button.setAttribute('aria-pressed','false');button.textContent=label;
      filters.append(button);
    }
  }
  const previousTitle=document.title;
  document.title=(mode?title(mode):t('Daily games','Günlük oyunlar'))+' · Collon';
  const label=m=>title(m).replaceAll('&','&amp;').replaceAll('<','&lt;');
  const dayNo=Date.parse(day)/86400000;
  const ordered=modes.slice(dayNo%modes.length).concat(modes.slice(0,dayNo%modes.length));
  const unit=({rng:t('attempts','deneme'),history:t('checks','kontrol'),weave:t('swaps','hamle'),putt:t('strokes','vuruş'),gradient:t('lives left','kalan hak'),mines:t('safe cells','güvenli kare'),mystery:t('attempts','deneme'),mix:t('attempts','deneme'),five:t('attempts','deneme'),flag:t('attempts','deneme'),morse:t('attempts','deneme')})[id]||'';
  let pending,disposeNext,finished=false,disposed=false;
  function draw(){
    if(!root.isConnected||day!==utc())return;
    // No history scan on each move, typed guess or drag.
    if(host?.dataset.dailyStatus==='playing'){panel.hidden=true;return}
    let stats;
    try{stats=readLedger(dailyStorage,modes,day,lang,id,host?.dataset.level)}catch{panel.hidden=false;panel.textContent=t('Local history unavailable','Cihaz geçmişi kullanılamıyor');return}
    const {today,active,current,total,streak,best,days}=stats;
    const result=current.get(id);
    const scale=result?.display?.split('/')[1],shown=id==='gradient'&&scale==='16'?t('in place','yerinde'):id==='mix'&&scale==='300'||id==='mini-sudoku'&&scale==='81'?'':unit;
    const metric=result?.display?[result.display,shown].filter(Boolean).join(' '):'';
    const pattern=id==='five'&&result?Array.from(host.querySelectorAll('.daily-five-row'),row=>
      Array.from(row.querySelectorAll('span.correct,span.present,span.absent'),el=>
        el.classList.contains('correct')?'🟩':el.classList.contains('present')?'🟨':'⬜').join('')
    ).filter(Boolean).join('\n'):result?.marks;
    if(host&&!result){panel.hidden=true;return}
    if(result){
      try{const key='collon-finish-v1:'+day+':'+id;
        const previous=dailyStorage.getItem(key);
        let old;
        try{old=JSON.parse(previous)}catch{old=null}
        if(improves(id,old,result))dailyStorage.setItem(key,JSON.stringify({...result,version:1}));
      }catch{}
    }
    const remaining=ordered.filter(m=>m.id!==id&&(!today.has(m.id)||active.has(m.id)));
    const next=remaining.find(m=>active.has(m.id))||remaining[0];
    if(host&&result&&!finished){
      finished=true;
      const picker=import('./daily-next.js');
      const open=async()=>{
        clearTimeout(pending);
        const {nextGames,showNextGames}=await picker;
        if(disposed||!root.isConnected||day!==utc()||host.dataset.dailyStatus==='playing')return;
        disposeNext?.();
        const latest=readLedger(dailyStorage,modes,day,lang,id,host.dataset.level);
        const choices=nextGames(ordered,latest.today,latest.active,id);
        disposeNext=showNextGames(root,choices,latest.active,label,lang,colors);
      };
      panel.addEventListener('click',event=>{
        clearTimeout(pending);
        if(event.target.closest('[data-next-games]'))open();
      });
      pending=setTimeout(open,2200);
    }
    const count=today.size;
    const badges=[
      ['first',t('First finish','İlk oyun'),total,1,t('games finished','oyun tamamla')],
      ['perfect',t('Flawless','Tam isabet'),stats.perfect?1:0,1,t('perfect scores in a scored game','puanlı oyunda tam puan')],
      ['explorer',t('Explorer','Kaşif'),stats.variety,10,t('different games','farklı oyun')],
      ['sweep',t('Full house','Tam tur'),stats.full?1:0,1,t('days with every game finished','gün tüm oyunları tamamla')],
      ...[3,7,30,100,365].map(n=>['run-'+n,t(n+' in a row',n+' günlük seri'),best,n,t('consecutive days','ardışık gün')])
    ];
    const week=Array.from({length:7},(_,i)=>{
      const d=dayNo-6+i,done=days.get(d)?.size||0;
      return '<span class="'+(done?'played':'')+'">'+new Date(d*86400000).toLocaleDateString(lang,{timeZone:'UTC',weekday:'short'})+'<b>'+done+'</b></span>';
    }).join('');
    const status=(id==='rng'&&!metric)||id==='magnitude'?t('Completed','Tamamlandı'):result?.status==='won'?t('Solved','Çözüldü'):result?.status==='lost'?t('Round over','Tur bitti'):t('Completed','Tamamlandı');
    const expanded=panel.querySelector('details')?.open;
    panel.hidden=false;panel.dataset.outcome=result?.status||'hub';
    panel.innerHTML=`<div class="dj-line"><div><strong>${result?status+' '+metric:count===modes.length?t('All done for today','Bugünün tüm oyunları bitti'):count+' / '+modes.length+' '+t('finished','tamamlandı')}</strong>
      ${result&&stats.prior?'<p>'+t('Previous best','Önceki rekor')+' · '+stats.prior+' '+unit+'</p>':''}
      <p>${result?count+'/'+modes.length+' · ':''}${streak} ${t('day streak','günlük seri')} · ${t('Best','Rekor')} ${best} · ${t('Reset','Yenilenme')} 00:00 UTC</p></div>
      ${!host?'<div class="dj-week dj-preview">'+week+'</div>':''}
      ${result?'<button class="btn" type="button">'+t('Share result','Sonucu paylaş')+'</button>':''}
      ${host&&result?`<button class="btn pri" type="button" data-next-games>${t("Next games","Sıradaki oyunlar")} →</button>`:next?`<a class="btn pri" href="#/gunluk/${next.id}">${active.has(next.id)?t('Resume','Devam et'):t('Play','Oyna')} · ${label(next)} →</a>`:host?'<a class="btn pri" href="#/gunluk">'+t('Daily games','Günlük oyunlar')+'</a>':''}</div>
      ${result?.marks?'<div class="dj-marks" aria-hidden="true">'+result.marks+'</div>':''}
      <progress aria-label="${t('Today','Bugün')}" value="${count}" max="${modes.length}"></progress>
      <details ${expanded?'open':''}><summary>${t('My week','Haftam')} · ${badges.filter(b=>b[2]>=b[3]).length}/${badges.length} ${t('achievements','başarım')}</summary>
      <div class="dj-week">${week}</div><p>${total} ${t('finishes on this browser. Each game counts once per UTC day, including losses.','oyun bu tarayıcıda tamamlandı. Kayıplar dahil her oyun UTC gününde bir kez sayılır.')}</p>
      ${mode?`<p>${label(mode)} · ${stats.counts.get(id)||0} ${t('days completed','gün oynandı')}</p>`:''}
      ${badges.map(([key,name,val,max,desc])=>`<div class="dj-row" data-award="${key}"><b>${val>=max?'✓ ':''}${name}</b><span>${Math.min(max,val)}/${max} ${desc}</span></div>`).join('')}</details><output></output>`;
    if(result){
      const share=panel.querySelector('button'),out=panel.querySelector('output');
      share.onclick=async()=>{
        const text='Collon · '+title(mode)+' · '+day+'\n'+(result.status==='won'?'◆ ':'◇ ')+[status,metric].filter(Boolean).join(' ')+(pattern?'\n'+pattern:'')+'\nhttps://collon.vercel.app/#/gunluk/'+id;
        try{if(navigator.share){await navigator.share({text});return}}catch(e){if(e.name==='AbortError')return}
        try{await navigator.clipboard.writeText(text);out.textContent=t('Copied','Kopyalandı')}catch{const el=document.createElement('textarea');el.readOnly=true;el.value=text;el.setAttribute('aria-label',t('Copy result','Sonucu kopyala'));out.replaceChildren(el);el.select()}
      };
    }else updateCards(root.querySelectorAll('.daily-tile'),today,active,t);
    if(!host){
      for(const key of ['resume','done']){
        const filter=root.querySelector('[data-daily-filter="'+key+'"]');
        filter.hidden=!root.querySelector('[data-state="'+key+'"]');
        if(filter.getAttribute('aria-pressed')==='true'){
          (filter.hidden?root.querySelector('[data-daily-filter=all]'):filter).click();
        }
      }
    }
  }
  const observer=new MutationObserver(()=>{
    if(host.querySelector('.daily-stage[role=alert]')){
      panel.hidden=true;
      const retry=root.querySelector('[data-daily-retry]');
      retry.textContent=t('Reload game','Oyunu tekrar yükle');
      retry.setAttribute('aria-label',retry.textContent);
      return;
    }
    draw();
  });
  if(host)observer.observe(host,{childList:true});
  const sync=e=>{if(!root.isConnected||e.oldValue===e.newValue)return;if(e.key?.startsWith('collon-daily-')&&id&&e.key.endsWith(':'+id)&&e.key.includes(day))refresh();else if(!id&&e.key?.startsWith('collon-'))draw()};
  const tick=()=>{if(root.isConnected&&day!==utc())refresh()};
  const translate=()=>queueMicrotask(()=>{if(root.isConnected&&window.collonI18n.current()!==lang)refresh()});
  window.addEventListener('collon:languagechange',translate);
  window.addEventListener('collon:daily-storage',showWarning);
  const timer=setInterval(tick,10000);
  window.addEventListener('storage',sync);document.addEventListener('visibilitychange',tick);
  if(!host||host.querySelector('h1'))draw();
  return ()=>{disposed=true;clearTimeout(pending);disposeNext?.();document.title=previousTitle;observer.disconnect();clearInterval(timer);window.removeEventListener('storage',sync);window.removeEventListener('collon:daily-storage',showWarning);window.removeEventListener('collon:languagechange',translate);document.removeEventListener('visibilitychange',tick)};
}

function updateCards(tiles,today,active,t){
  for(const tile of tiles){
      const key=tile.hash.split('/').pop(),arrow=tile.querySelector('.daily-tile-arrow');
      const done=today.has(key),started=active.has(key);
      tile.querySelector('.daily-tile-top span').textContent=started?t('Resume','Devam et'):done?t('Finished','Tamamlandı'):tile.dataset.label;
      arrow.textContent=started?'◐':done?'✓':'→';
      tile.dataset.state=started?'resume':done?'done':'new';
      const progress=started?t('In progress','Devam ediyor'):done?t('Completed','Tamamlandı'):t('Not played','Oynanmadı');
      const badge=tile.querySelector('.game-progress');
      if(badge)badge.textContent=progress;
      tile.setAttribute('aria-label',tile.querySelector('h2').textContent+' · '+progress);
    }

}
export function homeProgress(tiles,modes,tr){
  const {today,active}=readLedger(dailyStorage,modes,utc(),tr?'tr':'en');
  updateCards(tiles,today,active,(en,turkish)=>tr?turkish:en);
}
