// 1v1 medallion duel: lobby, room code, matchmaking, coin flip and the match itself.
// The server (api/duel) decides everything; this page only shows its state and sends the player's choices.
import {DUEL,CATEGORY} from './duel-config.js?v=20261224';

const API=()=>new URL('api/duel',document.baseURI).href;
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=()=>(window.collonI18n?.current?.()||document.documentElement.lang||'en').startsWith('tr')?'tr':'en';

const T={
  tr:{title:'1v1 Düello',lead:'Sırayla kategori seç, soruyu bil, madalyonu topla. Her kategoride madalyonu olan ya da toplam 12 madalyona ilk ulaşan kazanır.',
    as:'{n} olarak oynuyorsun',guestNote:'Misafir olarak oynuyorsun.',login:'Hesabınla gir',search:'Oyuncu ara',searchNote:'Seninle aynı anda arayan biriyle eşleşirsin.',
    create:'Oda oluştur',createNote:'Bir kod alırsın; arkadaşın bu kodla katılır.',join:'Koda katıl',code:'Oda kodu',joinBtn:'Katıl',
    rules:'Nasıl oynanır?',rule1:'Eşleşince takımlar rastgele dağıtılır; yazı turada gelen renk başlar.',rule2:'Sıra sendeyken 9 kategoriden birini seç. Doğru cevap o kategorinin madalyonunu verir.',
    rule3:'Aynı kategoriyi yeniden seçebilirsin; o kategoride her madalyon bir sonraki soruyu zorlaştırır.',rule4:'Doğru da bilsen yanlış da bilsen sıra rakibe geçer.',
    win1:'9 kategorinin hepsinde en az bir madalyon',win2:'ya da toplam 12 madalyon',practice:'Bilgisayara karşı antrenman',
    searching:'Rakip aranıyor',searchingNote:'Bu sayfayı açık tut. Biri aramaya başlayınca maç kendiliğinden başlar.',cancel:'Vazgeç',
    roomTitle:'Odan hazır',roomNote:'Kodu ya da bağlantıyı arkadaşına gönder. Katıldığında maç başlar.',copy:'Bağlantıyı kopyala',share:'Bağlantıyı paylaş',shareText:'Collon’da 1’e 1 düelloya gel! Oda kodu: ',copied:'Kopyalandı',
    blue:'Mavi',red:'Kırmızı',you:'Sen',rival:'Rakip',guest:'Misafir',account:'Hesap',turn:'Sırada',medals:'{n}/{t} madalyon',cats:'{n}/{t} kategori',point:'Maç sayısı',
    coin:'Yazı tura atılıyor',starts:'{t} başlıyor',youStart:'İlk sıra sende',theyStart:'İlk sıra rakibinde',
    pick:'Kategorini seç',pickNote:'Süre biterse rastgele bir kategori seçilir.',theyPick:'Rakibin kategori seçiyor',level:'Seviye {n}',owned:'×{n}',
    theyAnswer:'Rakibin cevaplıyor',yourQ:'Sorun',
    right:'Doğru! {c} madalyonu kazandın.',wrong:'Yanlış. Sıra rakibine geçti.',timeout:'Süre doldu. Sıra rakibine geçti.',
    theyRight:'Rakibin bildi ve {c} madalyonu kazandı.',theyWrong:'Rakibin bilemedi.',theyTimeout:'Rakibin süresi doldu.',answerWas:'Doğru cevap: {a}',source:'Kaynak',
    won:'Kazandın!',lost:'Rakibin kazandı',byEvery:'Her kategoride madalyonu tamamladı.',byTotal:'12 madalyona ulaştı.',left:'Rakibin düellodan ayrıldı.',youLeft:'Düellodan ayrıldın.',
    rematch:'Rövanş',rematchWait:'Rövanş isteğin gönderildi, rakibin bekleniyor.',rematchAsk:'Rakibin rövanş istiyor.',lobby:'Lobiye dön',leave:'Düellodan çık',leaveAsk:'Düellodan çıkarsan maçı kaybedersin. Çıkılsın mı?',
    otherTab:'Bu düello başka bir sekmede açık.',takeover:'Buradan devam et',expired:'Bu oda kapandı.',noRoom:'Bu kodla açık oda bulunamadı.',full:'Bu oda dolu.',
    offline:'Sunucuya ulaşılamıyor. Yeniden deneniyor…',capacity:'Çevrimiçi düello şu an dolu. Bu arada bilgisayara karşı antrenman yapabilirsin.',notReady:'Çevrimiçi düello bu sunucuda henüz açılmadı.',seconds:'saniye',reconnect:'Maçına geri döndün.',levelHelp:'Seviye: bu kategoride bir sonraki sorunun zorluğu',
    gone:'Rakibin bağlantısı koptu, bekleniyor…',youWord:'sen',theyWord:'rakibin',
    rule5:'Başlayan oyuncu bitirdiğinde rakibi tek madalyonla bitirebilecek durumdaysa son bir tur hakkı alır; o da bitirirse eşitlik sorusu gelir.',
    lastTurn:'Son tur hakkı',lastYou:'Rakibin bitirdi, ama ilk sıra ondaydı. Bu turu bilirsen eşitlik sorusu gelir.',lastThey:'İlk sıra sendeydi, bu yüzden rakibin son bir tur alıyor. Bilirse eşitlik sorusu gelir.',
    tie:'Eşitlik sorusu {r}/{m}',tieNote:'Aynı soru ikinize birden. Tek doğru bilen kazanır; ikiniz de bilirseniz önce cevaplayan.',tieSent:'Cevabın alındı. Rakibin bekleniyor.',tieTheyIn:'Rakibin cevapladı.',
    tieYou:'Eşitlik sorusunu sen kazandın.',tieThey:'Eşitlik sorusunu rakibin kazandı.',tieFast:'İkiniz de bildiniz; daha hızlı olan kazandı ({a} sn – {b} sn).',tieAgain:'Kazanan çıkmadı. Yeni bir eşitlik sorusu geliyor.',
    draw:'Berabere',drawWhy:'Eşitlik sorularında kazanan çıkmadı.',byTie:'Eşitlik sorusunu kazandı.',youAns:'Sen',theyAns:'Rakibin',noAns:'cevap yok'},
  en:{title:'1v1 Duel',lead:'Take turns to pick a category, answer its question and collect its medallion. First to hold a medallion in every category, or 12 in total, wins.',
    as:'Playing as {n}',guestNote:'You are playing as a guest.',login:'Sign in',search:'Find a player',searchNote:'You are matched with someone searching at the same time.',
    create:'Create a room',createNote:'You get a code; a friend joins with it.',join:'Join with a code',code:'Room code',joinBtn:'Join',
    rules:'How to play',rule1:'Teams are drawn at random; the colour that lands on the coin goes first.',rule2:'On your turn, pick one of 9 categories. A right answer wins that category\'s medallion.',
    rule3:'You can pick a category again; each medallion there makes your next question in it harder.',rule4:'Right or wrong, the turn then passes to your rival.',
    win1:'At least one medallion in all 9 categories',win2:'or 12 medallions in total',practice:'Practise against the computer',
    searching:'Looking for a rival',searchingNote:'Keep this page open. The match starts as soon as someone else searches.',cancel:'Cancel',
    roomTitle:'Your room is ready',roomNote:'Send the code or the link to a friend. The match starts when they join.',copy:'Copy link',share:'Share link',shareText:'Join my 1v1 duel on Collon! Room code: ',copied:'Copied',
    blue:'Blue',red:'Red',you:'You',rival:'Rival',guest:'Guest',account:'Account',turn:'On turn',medals:'{n}/{t} medallions',cats:'{n}/{t} categories',point:'Match point',
    coin:'Flipping the coin',starts:'{t} starts',youStart:'You go first',theyStart:'Your rival goes first',
    pick:'Pick your category',pickNote:'If time runs out, a random category is picked.',theyPick:'Your rival is picking a category',level:'Level {n}',owned:'×{n}',
    theyAnswer:'Your rival is answering',yourQ:'Your question',
    right:'Right! You won the {c} medallion.',wrong:'Wrong. Your rival is on turn.',timeout:'Time is up. Your rival is on turn.',
    theyRight:'Your rival got it and won the {c} medallion.',theyWrong:'Your rival missed it.',theyTimeout:'Your rival ran out of time.',answerWas:'Answer: {a}',source:'Source',
    won:'You win!',lost:'Your rival wins',byEvery:'A medallion in every category.',byTotal:'12 medallions reached.',left:'Your rival left the duel.',youLeft:'You left the duel.',
    rematch:'Rematch',rematchWait:'Rematch asked, waiting for your rival.',rematchAsk:'Your rival wants a rematch.',lobby:'Back to the lobby',leave:'Leave the duel',leaveAsk:'Leaving loses the match. Leave?',
    otherTab:'This duel is open in another tab.',takeover:'Continue here',expired:'This room has closed.',noRoom:'No open room has this code.',full:'This room is full.',
    offline:'Can’t reach the server. Trying again…',capacity:'Online duels are full right now. You can practise against the computer meanwhile.',notReady:'Online duels are not switched on for this server yet.',seconds:'seconds',reconnect:'You are back in your match.',levelHelp:'Level: how hard your next question in this category is',
    gone:'Your rival lost connection, waiting…',youWord:'you',theyWord:'your rival',
    rule5:'If the starter finishes and their rival could finish with one more medallion, the rival gets a last turn; if they finish too, a tiebreak question follows.',
    lastTurn:'Last turn',lastYou:'Your rival has finished, but they went first. Answer this one right and a tiebreak question follows.',lastThey:'You went first, so your rival gets a last turn. If they get it right, a tiebreak question follows.',
    tie:'Tiebreak {r}/{m}',tieNote:'The same question for both of you. The only right answer wins; if you both get it, the faster one does.',tieSent:'Answer received. Waiting for your rival.',tieTheyIn:'Your rival has answered.',
    tieYou:'You won the tiebreak.',tieThey:'Your rival won the tiebreak.',tieFast:'You both got it; the faster answer won ({a} s – {b} s).',tieAgain:'No winner yet. Another tiebreak question is coming.',
    draw:'Draw',drawWhy:'The tiebreak questions found no winner.',byTie:'Won the tiebreak.',youAns:'You',theyAns:'Your rival',noAns:'no answer'}
};

// Medallion glyphs, drawn for Collon (24×24, stroked in white on the category colour).
const GLYPH={
  genel:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  spor:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5l3.8 2.8-1.5 4.4H9.7l-1.5-4.4z"/><path d="M12 3.5v4M15.8 10.3l4-1.3M14.3 14.7l2.4 3.4M9.7 14.7l-2.4 3.4M8.2 10.3l-4-1.3"/>',
  cografya:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5S9.4 5.9 12 3.5z"/>',
  tarih:'<path d="M4 9h16L12 4zM5 20h14M6 17h12M7 9v8M10.3 9v8M13.7 9v8M17 9v8"/>',
  eglence:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  film:'<rect x="4" y="10.5" width="16" height="9.5" rx="1.5"/><path d="M3.4 7.2 18.9 3.6l.8 3.3L4.2 10.5z"/><path d="M8.3 6.1l2.4 2.8M13 5l2.4 2.8"/>',
  bilim:'<path d="M9.5 3.5h5M10.5 3.5v5.2L5.2 18a1.6 1.6 0 0 0 1.4 2.5h10.8a1.6 1.6 0 0 0 1.4-2.5l-5.3-9.3V3.5M8 14h8"/>',
  sanat:'<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7h2a4 4 0 0 0 4-4c0-4.3-3.8-7.2-8.5-7.2z"/><circle cx="7.8" cy="11" r="1.1"/><circle cx="10.5" cy="7.5" r="1.1"/><circle cx="15" cy="7.8" r="1.1"/>',
  yemek:'<path d="M7 3.5v6a2 2 0 0 0 4 0v-6M9 3.5v17M16.5 20.5V3.5c-2 1.2-3 3.4-3 6.5 0 1.6.9 2.8 3 3"/>'
};
export function medal(cat,{size=44,count=0,dim=false}={}){
  const c=CATEGORY[cat];
  return `<svg class="dm-medal${dim?' is-dim':''}" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true" style="--tone:${c.tone}">
    <circle cx="24" cy="24" r="22" class="dm-medal-rim"/><circle cx="24" cy="24" r="17.5" class="dm-medal-face"/>
    <g transform="translate(12 12)" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${GLYPH[cat]}</g></svg>`;
}
// Team marks: blue is a circle, red a diamond, so colour is never the only signal.
const teamMark=t=>t==='blue'?'<svg class="dm-mark" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/></svg>':'<svg class="dm-mark" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 14.5 8 8 14.5 1.5 8z"/></svg>';

function ids(){
  const rnd=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
  let pid=localStorage.getItem('collon-duel-pid');if(!pid){pid=rnd(18);localStorage.setItem('collon-duel-pid',pid)}
  let tab=sessionStorage.getItem('collon-duel-tab');if(!tab){tab=rnd(9);sessionStorage.setItem('collon-duel-tab',tab)}
  let guest=localStorage.getItem('collon-duel-guest');if(!guest){guest=String(1000+Math.floor(Math.random()*9000));localStorage.setItem('collon-duel-guest',guest)}
  return {pid,tab,guest};
}

/** Mounts the duel in host. hooks: user() → {name}|null, login (hash), practice(), onResult({win,route}), join (room code from the URL). */
export function mountDuel(host,hooks={}){
  const me=ids();
  let capacity=0,hiddenAt=0,waitFrom=0,state=null,mode='lobby',err='',off=0,timer=0,stopped=false,busy=false,lastKey='',seenCoin=0,failing=0,notice='',shown=new Set(JSON.parse(sessionStorage.getItem('collon-duel-done')||'[]'));
  const t=(k,v={})=>(T[lang()][k]||k).replace(/\{(\w)\}/g,(_,x)=>v[x]??'');
  const name=()=>{const u=hooks.user?.();return u?u.name:t('guest')+' '+me.guest};
  const savedRoom=()=>{try{const r=JSON.parse(localStorage.getItem('collon-duel-room')||'null');return r&&Date.now()-r.at<DUEL.doneMs+DUEL.waitMs?r.id:null}catch{return null}};
  const keepRoom=id=>id?localStorage.setItem('collon-duel-room',JSON.stringify({id,at:Date.now()})):localStorage.removeItem('collon-duel-room');

  async function send(op,extra={}){
    const body={op,pid:me.pid,tab:me.tab,name:name(),signed:!!hooks.user?.(),lang:lang(),room:state?.room?.id||savedRoom(),...extra};
    let r;
    try{const res=await fetch(API(),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});r=await res.json().catch(()=>({error:'server'}));if(res.status===404)r={error:'not-configured'}}
    catch{r={error:'offline'}}
    if(r.error==='offline'||r.error==='server'){failing++;return r}
    if(r.error==='capacity'){capacity=Date.now();return r}
    failing=0;capacity=0;
    if(r.now)off=r.now-Date.now();
    if(r.room){state=r;keepRoom(r.room.id)}
    if(r.closed||['expired','no-room','not-in-room'].includes(r.error)&&op!=='join'){state=null;keepRoom(null);if(mode!=='lobby'||op==='state')mode='lobby'}
    return r;
  }
  // Phones: the share sheet where there is one; desktops keep copying the link.
  const canShare=()=>typeof navigator.share==='function'&&matchMedia('(pointer:coarse)').matches;
  // Back from the background, a locked screen or a lost connection: ask the server at once.
  const wake=()=>{if(stopped||document.visibilityState==='hidden'||!(state||savedRoom()))return;if(polling)return;clearTimeout(timer);failing=0;poll()};let polling=false;
  document.addEventListener('visibilitychange',wake);window.addEventListener('pageshow',wake);window.addEventListener('online',wake);
  const left=until=>Math.max(0,until-(Date.now()+off));
  const secs=until=>Math.ceil(left(until)/1000);

  async function poll(){
    if(stopped||!host.isConnected){stop();return}
    if(state||savedRoom()){
      polling=true;const r=await send('state').finally(()=>{polling=false});
      if(r.error==='other-tab'){mode='other-tab'}
      else if(r.error==='not-configured'){err=t('notReady')}
      else if(r.error==='capacity'){err=t('capacity')}
      else if(err===t('capacity'))err='';
      else if(state)mode='room';
      if(['expired'].includes(r.error))err=t('expired');
      draw();
    }
    const d=delay();if(d!=null)timer=setTimeout(poll,d);
  }
  // How long until the next poll. Quick while the rival can act or a short phase ends; slower on your own turn
  // (your own action answers at once), in a long wait and after the match; rare while the page is hidden.
  function delay(){
    const base=DUEL.pollMs,jit=x=>Math.round(x*(0.85+Math.random()*0.3));
    if(document.visibilityState==='hidden'){if(!hiddenAt)hiddenAt=Date.now();return Date.now()-hiddenAt>120000?null:10000}
    hiddenAt=0;
    if(capacity)return jit(60000);
    if(failing)return jit(Math.min(30000,base*2**Math.min(failing,6)));
    const m=state?.match,mine=state?.room?.players?.find(p=>p.me)?.team;
    if(!state||state.room.status==='waiting'){if(!waitFrom)waitFrom=Date.now();return Date.now()-waitFrom>30000?jit(3000):base}
    waitFrom=0;
    if(!m)return base;
    if(m.phase==='done')return m.rematch?.length?base:jit(3000);
    if(m.phase==='coin'||m.phase==='reveal')return Math.max(base,Math.min(4000,left(m.until)+120));
    if((m.phase==='pick'||m.phase==='answer')&&m.turn===mine)return Math.max(base,Math.min(2500,left(m.until)+120));
    return base;
  }
  const tick=setInterval(()=>{if(!host.isConnected){stop();return}host.querySelectorAll('[data-until]').forEach(el=>clock(el,secs(+el.dataset.until)))},250);
  function stop(){stopped=true;clearTimeout(timer);clearInterval(tick);window.removeEventListener('collon:languagechange',redraw);document.removeEventListener('visibilitychange',wake);window.removeEventListener('pageshow',wake);window.removeEventListener('online',wake)}
  const redraw=()=>{lastKey='';draw()};window.addEventListener('collon:languagechange',redraw);

  // A countdown in the Collon style: only the digit that changes moves, unless motion is reduced.
  function clock(el,n){
    const s=String(n).padStart(2,'0');if(el.dataset.v===s)return;
    const old=el.dataset.v||'';el.dataset.v=s;el.classList.toggle('is-low',n<=5);
    el.setAttribute('aria-label',n+' '+t('seconds'));
    if(!el.children.length||reduce()){el.innerHTML=[...s].map(d=>`<span>${d}</span>`).join('');return}
    [...s].forEach((d,i)=>{const sp=el.children[i];if(!sp||old[i]===d)return;sp.textContent=d;sp.animate([{transform:'translateY(-40%)',filter:'blur(3px)',opacity:.2},{transform:'none',filter:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})});
  }
  const timerHtml=until=>`<span class="dm-clock" role="timer" data-until="${until}"></span>`;

  function draw(){
    if(!host.isConnected)return;
    const key=JSON.stringify([mode,err,notice,lang(),state&&{...state,now:0,room:{...state.room,players:state.room.players.map(p=>({...p,online:p.online}))}}]);
    if(key===lastKey){return}lastKey=key;
    const focus=document.activeElement&&host.contains(document.activeElement)?document.activeElement.dataset.focus:null;
    host.innerHTML=`<div class="dm" data-i18n-ignore>${err?`<p class="dm-alert" role="alert">${esc(err)}</p>`:''}${notice?`<p class="dm-note" role="status">${esc(notice)}</p>`:''}${body()}</div>`;
    host.querySelectorAll('[data-until]').forEach(el=>clock(el,secs(+el.dataset.until)));
    const f=focus&&host.querySelector(`[data-focus="${focus}"]`);if(f&&!f.disabled)f.focus({preventScroll:true});
    const auto=host.querySelector('[data-autofocus]');if(!f&&auto&&!auto.disabled&&auto.dataset.autofocus!==host.dataset.focused){host.dataset.focused=auto.dataset.autofocus;auto.focus({preventScroll:true})}
    coin();
    reportResult();
  }

  function body(){
    if(mode==='other-tab')return `<section class="dm-panel dm-center"><h2>${t('otherTab')}</h2><button class="dm-btn pri" data-do="takeover" data-focus="takeover">${t('takeover')}</button></section>`;
    if(!state)return lobby();
    const r=state.room,m=state.match;
    if(!m)return r.kind==='queue'?searching():waiting();
    return match();
  }

  function lobby(){
    const u=hooks.user?.();
    return `<header class="dm-head"><h1>${t('title')}</h1><p>${t('lead')}</p>
      <p class="dm-who">${u?esc(t('as',{n:u.name})):`${esc(t('as',{n:name()}))} · <a href="${hooks.login||'#/giris'}">${t('login')}</a>`}</p></header>
      <div class="dm-start">
        <section class="dm-panel"><h2>${t('search')}</h2><p>${t('searchNote')}</p><button class="dm-btn pri" data-do="queue" data-focus="queue">${t('search')}</button></section>
        <section class="dm-panel"><h2>${t('create')}</h2><p>${t('createNote')}</p><button class="dm-btn out" data-do="create" data-focus="create">${t('create')}</button>
          <form class="dm-join" data-form="join"><label for="dm-code">${t('join')}</label><div><input id="dm-code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" maxlength="5" placeholder="ABC12" value="${esc(hooks.join||'')}" data-focus="code"><button class="dm-btn out" data-focus="joinbtn">${t('joinBtn')}</button></div></form></section>
      </div>
      <section class="dm-rules"><h2>${t('rules')}</h2>
        <div class="dm-routes"><p>${medalRow()}<strong>${t('win1')}</strong></p><p><span class="dm-twelve">12</span><strong>${t('win2')}</strong></p></div>
        <ol><li>${t('rule1')}</li><li>${t('rule2')}</li><li>${t('rule3')}</li><li>${t('rule4')}</li><li>${t('rule5')}</li></ol>
        ${hooks.practice?`<button class="dm-link" data-a="duel" data-m="${u?'ranked':'guest'}">${t('practice')}</button>`:''}</section>`;
  }
  const medalRow=()=>`<span class="dm-row" aria-hidden="true">${DUEL.categories.map(c=>medal(c.id,{size:26})).join('')}</span>`;

  function searching(){
    return `<section class="dm-panel dm-center" aria-live="polite"><div class="dm-pulse" aria-hidden="true">${medal('genel',{size:56})}</div>
      <h2>${t('searching')}<span class="dm-dots" aria-hidden="true">…</span></h2><p>${t('searchingNote')}</p>
      <button class="dm-btn out" data-do="cancel" data-focus="cancel" data-autofocus="cancel">${t('cancel')}</button></section>`;
  }
  function waiting(){
    const code=state.room.code;
    return `<section class="dm-panel dm-center"><h2>${t('roomTitle')}</h2><p>${t('roomNote')}</p>
      <p class="dm-code" aria-label="${t('code')}: ${[...code].join(' ')}">${[...code].map(c=>`<span>${c}</span>`).join('')}</p>
      <div class="dm-acts"><button class="dm-btn pri" data-do="copy" data-focus="copy" data-autofocus="copy">${canShare()?t('share'):t('copy')}</button><button class="dm-btn out" data-do="cancel" data-focus="cancel">${t('cancel')}</button></div></section>`;
  }

  const mine=()=>state.room.players.find(p=>p.me)?.team;
  const catName=c=>CATEGORY[c][lang()];

  function playerCard(team){
    const m=state.match,p=state.room.players.find(x=>x.team===team),s=m.standing[team],on=['pick','answer','reveal'].includes(m.phase)&&!m.last?.tie&&m.turn===team;
    const medals=m.medals[team];
    return `<section class="dm-player is-${team}${on?' is-on':''}${s.point?' is-point':''}" aria-label="${t(team)}: ${esc(p?.name)}">
      <header><span class="dm-team">${teamMark(team)}${t(team)}</span>${on?`<span class="dm-turn">${t('turn')}</span>`:''}</header>
      <p class="dm-name">${esc(p?.name)} <small>${p?.me?t('you'):t('rival')} · ${p?.signed?t('account'):t('guest')}${p&&!p.online&&m.phase!=='done'?' · '+t('gone'):''}</small></p>
      <p class="dm-score"><b>${t('medals',{n:s.total,t:DUEL.winTotal})}</b><b>${t('cats',{n:s.cats,t:DUEL.categories.length})}</b>${s.point?`<em>${t('point')}</em>`:''}</p>
      <ul class="dm-shelf">${DUEL.categories.map(c=>{const n=medals[c.id]||0;return `<li title="${esc(c[lang()])}${n?' ×'+n:''}">${medal(c.id,{size:30,dim:!n})}${n>1?`<span>×${n}</span>`:''}<span class="sr">${esc(c[lang()])}: ${n}</span></li>`}).join('')}</ul></section>`;
  }

  function match(){
    const m=state.match,my=mine(),mineTurn=m.turn===my;
    let stage='';
    if(m.phase==='coin')stage=`<div class="dm-coinbox"><div class="dm-coin" data-face="${m.coin}" data-no="${m.no}"><span class="dm-side is-blue">${teamMark('blue')}</span><span class="dm-side is-red">${teamMark('red')}</span></div>
      <p class="dm-coin-text" aria-live="polite">${t('coin')}…</p><p class="dm-coin-result" hidden>${t('starts',{t:t(m.coin)})} · ${m.coin===my?t('youStart'):t('theyStart')}</p></div>`;
    else if(m.phase==='pick'&&mineTurn)stage=`<div class="dm-stage"><header class="dm-stage-head"><h2>${t('pick')}</h2>${timerHtml(m.until)}</header><p class="dm-sub">${t('pickNote')}</p>
      <div class="dm-cats" role="group" aria-label="${t('pick')}">${DUEL.categories.map((c,i)=>{const n=m.medals[my][c.id]||0,l=m.levels[my][c.id];
        return `<button class="dm-cat" data-pick="${c.id}" data-focus="cat-${c.id}" ${i===0?'data-autofocus="pick-'+m.turns+'"':''} style="--tone:${c.tone}">${medal(c.id,{size:40,dim:false})}<span class="dm-cat-name">${esc(c[lang()])}</span><span class="dm-cat-meta"><span title="${t('levelHelp')}">${t('level',{n:l})}</span>${n?`<span>${t('owned',{n})}</span>`:''}</span></button>`}).join('')}</div></div>`;
    else if(m.phase==='pick')stage=`<div class="dm-stage dm-center"><header class="dm-stage-head"><h2>${t('theyPick')}</h2>${timerHtml(m.until)}</header><p class="dm-sub">${medalRow()}</p></div>`;
    else if(m.phase==='answer'&&m.q)stage=question(m.q,mineTurn,null);
    else if(m.phase==='tie'&&m.q)stage=tieQuestion(m.q);
    else if(m.phase==='reveal'&&m.last?.tie)stage=tieReveal(m.last);
    else if(m.phase==='reveal'&&m.last)stage=question(m.last,m.last.team===my,m.last);
    else if(m.phase==='done')stage=done();
    // The last turn of the second player is announced while it lasts, and in the reveal that leads to it.
    const banner=m.final&&m.phase!=='done'&&!m.tie?`<p class="dm-banner" role="status"><strong>${t('lastTurn')}</strong> ${m.final.team===my?t('lastYou'):t('lastThey')}</p>`:'';
    return `<div class="dm-match"><div class="dm-players">${playerCard(my)}${playerCard(my==='blue'?'red':'blue')}</div>${banner}${stage}
      ${m.phase!=='done'?`<p class="dm-foot"><button class="dm-link" data-do="leave">${t('leave')}</button></p>`:''}</div>`;
  }

  function question(q,mineQ,res){
    const m=state.match,c=CATEGORY[q.cat];
    const head=`<header class="dm-stage-head"><p class="dm-chip" style="--tone:${c.tone}">${medal(q.cat,{size:28})}<span>${esc(c[lang()])} · ${t('level',{n:q.level})}</span></p>${res?'':timerHtml(m.until)}</header>`;
    const who=mineQ||res?'':`<p class="dm-sub">${t('theyAnswer')}</p>`;
    const opts=q.o.map((o,i)=>{
      let cls='',mark='';
      if(res){if(i===res.answer){cls=' is-right';mark='<span class="dm-tick" aria-hidden="true">✓</span>'}else if(i===res.given){cls=' is-wrong';mark='<span class="dm-tick" aria-hidden="true">✕</span>'}}
      const label=`<span class="dm-key" aria-hidden="true">${'ABCD'[i]}</span><span class="dm-opt-text">${esc(o)}</span>${mark}`;
      return mineQ&&!res?`<button class="dm-opt" data-answer="${i}" data-qno="${q.no}" data-focus="opt-${i}" ${i===0?`data-autofocus="q-${q.no}"`:''}>${label}</button>`:`<div class="dm-opt${cls}"${res&&i===res.answer?` aria-label="${esc(t('answerWas',{a:o}))}"`:''}>${label}</div>`;
    }).join('');
    let result='';
    if(res){const cn=esc(catName(res.cat));
      const line=mineQ?(res.correct?t('right',{c:cn}):res.timedOut?t('timeout'):t('wrong')):(res.correct?t('theyRight',{c:cn}):res.timedOut?t('theyTimeout'):t('theyWrong'));
      result=`<p class="dm-result ${res.correct?'is-right':'is-wrong'}" role="status">${res.correct?medal(res.cat,{size:36}):''}<span>${line}</span></p><p class="dm-src">${esc(t('answerWas',{a:q.o[res.answer]}))} · <a href="${esc(q.src)}" target="_blank" rel="noopener">${t('source')}</a></p>`}
    // After an answer the result comes first, so a phone shows it without scrolling.
    return `<div class="dm-stage">${head}${who}${result}<h2 class="dm-q">${esc(q.q)}</h2><div class="dm-opts">${opts}</div></div>`;
  }

  // Tiebreak: both answer the same question; the choice stays hidden until both have answered or time is up.
  function tieQuestion(q){
    const m=state.match,my=mine(),c=CATEGORY[q.cat],sent=m.tie.mine,they=m.tie.answered[my==='blue'?'red':'blue'];
    const head=`<header class="dm-stage-head"><p class="dm-chip" style="--tone:${c.tone}">${medal(q.cat,{size:28})}<span>${t('tie',{r:m.tie.round,m:m.tie.max})} · ${esc(c[lang()])}</span></p>${timerHtml(m.until)}</header>`;
    const opts=q.o.map((o,i)=>{const label=`<span class="dm-key" aria-hidden="true">${'ABCD'[i]}</span><span class="dm-opt-text">${esc(o)}</span>`;
      return sent==null?`<button class="dm-opt" data-answer="${i}" data-qno="${q.no}" data-focus="opt-${i}" ${i===0?`data-autofocus="q-${q.no}"`:''}>${label}</button>`:`<div class="dm-opt${i===sent?' is-chosen':''}">${label}</div>`}).join('');
    const note=sent==null?`<p class="dm-sub">${t('tieNote')}${they?' '+t('tieTheyIn'):''}</p>`:`<p class="dm-sub" role="status">${t('tieSent')}</p>`;
    return `<div class="dm-stage dm-tie">${head}${note}<h2 class="dm-q">${esc(q.q)}</h2><div class="dm-opts">${opts}</div></div>`;
  }
  function tieReveal(r){
    const my=mine(),them=my==='blue'?'red':'blue',c=CATEGORY[r.cat],sec=v=>v==null?'–':(v/1000).toFixed(1);
    const line=r.winner?(r.correct.blue&&r.correct.red?t('tieFast',{a:sec(r.ms[r.winner]),b:sec(r.ms[r.winner==='blue'?'red':'blue'])})+' ':'')+(r.winner===my?t('tieYou'):t('tieThey')):t('tieAgain');
    const who=(team,label)=>`<li class="is-${team}">${teamMark(team)}<span>${label}: ${r.given[team]==null?t('noAns'):esc(r.o[r.given[team]])} ${r.correct[team]?'✓':'✕'}${r.given[team]!=null?` · ${sec(r.ms[team])} ${t('seconds')}`:''}</span></li>`;
    return `<div class="dm-stage"><header class="dm-stage-head"><p class="dm-chip" style="--tone:${c.tone}">${medal(r.cat,{size:28})}<span>${t('tie',{r:r.round,m:state.match.tie?.max||DUEL.tieRounds})}</span></p></header>
      <p class="dm-result ${r.winner===my?'is-right':'is-wrong'}" role="status"><span>${line}</span></p>
      <ul class="dm-tie-list">${who(my,t('youAns'))}${who(them,t('theyAns'))}</ul>
      <p class="dm-src">${esc(t('answerWas',{a:r.o[r.answer]}))} · <a href="${esc(r.src)}" target="_blank" rel="noopener">${t('source')}</a></p><h2 class="dm-q">${esc(r.q)}</h2></div>`;
  }

  function done(){
    const m=state.match,my=mine(),win=m.winner===my,asked=m.rematch.includes(state.room.players.findIndex(p=>p.me)),theyAsk=m.rematch.length&&!asked;
    const why=m.reason==='draw'?t('drawWhy'):m.reason==='left'?(win?t('left'):t('youLeft')):m.reason==='tiebreak'?t('byTie'):m.route==='every'?t('byEvery'):t('byTotal');
    const rivalGone=state.room.players.some(p=>!p.me&&!p.online);
    return `<div class="dm-stage dm-center dm-done">${m.winner?`<p class="dm-win-team">${teamMark(m.winner)}${t(m.winner)}</p>`:''}<h2>${m.reason==='draw'?t('draw'):win?t('won'):t('lost')}</h2><p>${why}</p>
      ${theyAsk?`<p class="dm-note" role="status">${t('rematchAsk')}</p>`:''}
      <div class="dm-acts">${m.reason==='left'&&!win||rivalGone&&m.reason==='left'?'':`<button class="dm-btn pri" data-do="rematch" data-focus="rematch" data-autofocus="done-${m.no}" ${asked?'disabled':''}>${asked?t('rematchWait'):t('rematch')}</button>`}
      <button class="dm-btn out" data-do="lobby" data-focus="lobby">${t('lobby')}</button></div></div>`;
  }

  // The coin turns a few times and lands on the server's face. Reduced motion shows the face at once.
  function coin(){
    const el=host.querySelector('.dm-coin');if(!el)return;
    const no=+el.dataset.no,face=el.dataset.face,result=host.querySelector('.dm-coin-result'),text=host.querySelector('.dm-coin-text');
    const land=()=>{el.style.transform=face==='red'?'rotateY(180deg)':'none';result.hidden=false;text.hidden=true};
    if(seenCoin===no||reduce()){seenCoin=no;land();return}
    seenCoin=no;
    const turns=6+(face==='red'?.5:0),ms=Math.min(2600,Math.max(600,left(state.match.until)-700));
    el.animate([{transform:'rotateY(0) translateY(0)'},{transform:`rotateY(${turns*180}deg) translateY(-30%)`,offset:.5},{transform:`rotateY(${turns*360}deg) translateY(0)`}],{duration:ms,easing:'cubic-bezier(.3,.1,.3,1)'}).finished.then(land,land);
  }

  function reportResult(){
    const m=state?.match;if(!m||m.phase!=='done')return;
    const k=state.room.id+':'+m.no;if(shown.has(k))return;shown.add(k);sessionStorage.setItem('collon-duel-done',JSON.stringify([...shown].slice(-20)));
    hooks.onResult?.({win:m.winner===mine(),draw:m.reason==='draw',route:m.route,reason:m.reason});
  }

  async function act(op,extra){
    if(busy)return;busy=true;err='';notice='';
    const r=await send(op,extra);busy=false;
    if(r.error){
      const msg={'no-room':t('noRoom'),full:t('full'),expired:t('expired'),'not-configured':t('notReady'),capacity:t('capacity'),offline:t('offline'),server:t('offline')}[r.error];
      if(msg)err=msg;if(r.error==='other-tab')mode='other-tab';
    }else if(state)mode='room';
    lastKey='';draw();
    // The phase may have changed: the next poll follows the new pace.
    if(!polling&&!stopped&&state){clearTimeout(timer);const d=delay();if(d!=null)timer=setTimeout(poll,d)}
    return r;
  }

  host.addEventListener('click',async e=>{
    const b=e.target.closest('[data-do],[data-pick],[data-answer]');if(!b||b.disabled)return;
    if(b.dataset.pick){host.querySelectorAll('[data-pick]').forEach(x=>x.disabled=true);return act('pick',{cat:b.dataset.pick})}
    if(b.dataset.answer){host.querySelectorAll('[data-answer]').forEach(x=>x.disabled=true);b.classList.add('is-chosen');return act('answer',{qno:+b.dataset.qno,choice:+b.dataset.answer})}
    const d=b.dataset.do;
    if(d==='queue'||d==='create'){state=null;return act(d)}
    if(d==='cancel'){await act('cancel');state=null;keepRoom(null);mode='lobby';lastKey='';draw();return}
    if(d==='copy'){const link=location.href.split('#')[0]+'#/duello/'+state.room.code;if(canShare()){try{await navigator.share({title:'Collon',text:t('shareText')+state.room.code,url:link});return}catch(x){if(x&&x.name==='AbortError')return}}try{await navigator.clipboard.writeText(link);b.textContent=t('copied')}catch{prompt(t('copy'),link)}return}
    if(d==='leave'){if(!confirm(t('leaveAsk')))return;return act('leave')}
    if(d==='rematch')return act('rematch');
    if(d==='lobby'){if(state?.match?.phase!=='done'&&state)await send('leave');state=null;keepRoom(null);mode='lobby';err='';lastKey='';draw();return}
    if(d==='takeover'){mode='room';return act('takeover')}
  });
  host.addEventListener('focusin',e=>{if(e.target.id==='dm-code'&&matchMedia('(pointer:coarse)').matches)setTimeout(()=>e.target.scrollIntoView({block:'center',behavior:reduce()?'auto':'smooth'}),300)});
  host.addEventListener('submit',e=>{
    if(e.target.dataset.form!=='join')return;e.preventDefault();
    const code=String(new FormData(e.target).get('code')||'').toUpperCase().trim();
    if(code){state=null;act('join',{code})}
  });

  // A room from the URL, or a match this browser was in before a refresh.
  (async()=>{
    if(hooks.join&&/^[A-Z0-9]{5}$/i.test(hooks.join)){const r=await act('join',{code:hooks.join.toUpperCase()});if(!r.error)notice=''}
    else if(savedRoom()){const r=await send('state');if(r.error==='other-tab')mode='other-tab';else if(state){mode='room';if(state.match&&state.match.phase!=='done')notice=t('reconnect')}}
    draw();poll();
  })();
  draw();
  return stop;
}
