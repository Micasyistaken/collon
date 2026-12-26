import {mountKit,btn} from './daily-kit.js?v=20261217a';
import {dailyIndex} from './daily-core.js';
import {css,closeness} from './daily-mix-v3.js';

const titles={mix:{en:'Color Mix',tr:'Renk Karışımı'},time:{en:'Time Echo',tr:'Zamanı Yakala'},tempo:{en:'Tempo',tr:'Tempo'}};
const rules={
 mix:{en:'Study each colour for five seconds. Use the three sliders to match it from memory.',tr:'Rengi beş saniye incele. Ardından üç sürgüyle aynı rengi oluşturmaya çalış.'},
 time:{en:'Watch the ring fill. Then hold the pad or space bar for the same amount of time.',tr:'Halkanın doluşunu izle. Ardından düğmeye veya boşluk tuşuna aynı süre boyunca basılı tut.'},
 tempo:{en:'Tap the pad or press space as each dot crosses the centre line. Five rhythms, eight beats each.',tr:'Her nokta orta çizgiyi geçerken düğmeye dokun veya boşluğa bas. Beş ritim, her birinde sekiz vuruş.'}
};
export function challenge(day,id){
 const pick=(k,n)=>dailyIndex(day,id+'-'+k+':'+day,1000003)%n,base=pick('base',360);
 const rounds=Array.from({length:5},(_,i)=>{
  if(id==='mix')return [(base+i*144+pick('h'+i,39))%360,34+pick('s'+i,64),42+pick('b'+i,58)];
  if(id==='time')return 900+((i*2+base)%5)*700+pick('t'+i,700);
  const bpm=78+i*12+pick('b'+i,11),step=60000/bpm;
  let at=1350;
  return {bpm,beats:Array.from({length:8},(_,j)=>{
   if(j)at+=step*(i>0&&pick(i+'gap'+j,5)<i?[.5,1.5][pick(i+'skip'+j,2)]:1);
   return Math.round(at);
  })};
 });
 return {id,rounds};
}
const rgbValid=a=>Array.isArray(a)&&a.length===3&&a.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=(i?100:359));
const valid=(id,a)=>id==='mix'?rgbValid(a):id==='time'?Number.isFinite(a)&&a>=0&&a<=10000:
 Array.isArray(a)&&a.length<=40&&a.every((v,i)=>Number.isFinite(v)&&v>=0&&v<=12000&&(!i||v>=a[i-1]));
export function score(id,r,a){
 if(id==='mix')return closeness(a,r);
 if(id==='time')return Math.max(0,100-Math.round(140*Math.abs(a-r)/r));
 const {total,extra}=measureBeats(r,a);
 return Math.max(0,Math.round(total*12.5-extra*5));
}
function measureBeats(r,a){
 const left=[...a];let total=0;
 for(const t of r.beats){
  const i=left.findIndex(v=>Math.abs(v-t)<190);
  if(i>=0)total+=Math.min(1,(190-Math.abs(left.splice(i,1)[0]-t))/135);
 }
 return {total,extra:left.length,matched:a.length-left.length};
}
function settle(p,s){
 if(s.log.length===5&&s.phase==='ready'){
  const points=s.log.map((a,i)=>score(p.id,p.rounds[i],a)),sum=points.reduce((a,b)=>a+b,0);
  s.status='completed';s.result={display:sum+'/500',perfect:sum===500,marks:points.map(v=>v===100?'◆':v>=50?'◈':'·').join(' ')};
 }
 return s;
}
export function restore(p,raw){
 const s={version:3,format:'pulse',status:'playing',phase:'ready',log:[],moved:false,pick:[180,50,75]};
 if(raw?.format!=='pulse'||!Array.isArray(raw.log)||raw.log.length>5||!raw.log.every(x=>valid(p.id,x)))return s;
 s.sound=raw.sound===true;s.log=raw.log;s.moved=!!(raw.moved||s.log.length);
 if(raw.phase==='review'&&s.log.length)s.phase='review';
 if(p.id==='mix'&&s.log.length<5&&['show','pick'].includes(raw.phase)&&rgbValid(raw.pick)){
  s.pick=raw.pick;s.until=raw.until;s.phase=raw.phase==='show'&&raw.until>Date.now()&&raw.until<=Date.now()+5000?'show':'pick';
 }
 return settle(p,s);
}
export function play(p,s,act,value){
 if(s.status!=='playing')return false;
 if(act==='start'&&s.phase==='ready'){s.phase='show';s.moved=true;s.until=Date.now()+5000;return true}
 if(act==='hide'&&s.phase==='show'&&p.id!=='tempo'){s.phase='pick';return true}
 if(act==='confirm'&&s.phase===(p.id==='tempo'?'show':'pick')){
  const a=p.id==='mix'?s.pick:value;if(!valid(p.id,a))return false;
  s.log.push(a);s.phase='review';return true;
 }
 if(act==='next'&&s.phase==='review'){s.phase='ready';s.pick=[180,50,75];settle(p,s);return true}
 return false;
}
const sec=(x,l)=>(x/1000).toFixed(2).replace('.',l==='tr'?',':'.')+' s';
// A short unpitched click for the centre crossing. Silence is always available.
function clickTrack(){
 let audio,noise;
 try{
  audio=new AudioContext();
  noise=audio.createBuffer(1,Math.round(audio.sampleRate*.04),audio.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=(Math.random()-.5)*.46*Math.exp(-8*i/samples.length);
 }catch{audio?.close();return null}
 return {beat(){if(audio.state!=='running')return;
  const click=audio.createBufferSource();click.buffer=noise;click.connect(audio.destination);click.start();
 },close(){audio.close()}};
}
const primary=(id,label)=>btn(id,label,{primary:true}).replace('data-act','data-focus data-act');
function view(p,s,l){
 const t=(en,tr)=>l==='tr'?tr:en,id=p.id,review=s.phase==='review',i=s.log.length-Number(review),r=p.rounds[i],a=s.log[i];
 const scores=s.log.map((x,j)=>score(id,p.rounds[j],x));
 const header=`<div class="pulse-progress" aria-label="${t('Rounds','Turlar')}">${p.rounds.map((_,j)=>`<span class="${j===i?'now':''}">${scores[j]??'–'}</span>`).join('')}</div>`;
 let body='';
 if(s.result)body=`<div class="pulse-end" role="status">${t('Final score','Toplam puan')}<strong>${s.result.display}</strong></div>`;
 else if(review){
  const values=id==='mix'?[r,a]:id==='time'?[sec(r,l),sec(a,l)]:[r.bpm+' BPM',measureBeats(r,a).matched+' / 8 '+t('hits','isabet')];
  body=`<div class="pulse-pair">${values.map((v,j)=>`<div>${j?t('Yours','Senin'):t('Target','Hedef')}${id==='mix'?`<i style="background:${css(v)}"></i><b>${v.join(' · ')}</b>`:`<b>${v}</b>`}</div>`).join('')}</div>
    <strong role="status">${scores[i]} / 100</strong>${id==='time'?`<span>${a===r?t('Exact match','Tam isabet'):sec(Math.abs(a-r),l)+' '+(a>r?t('too long','fazla'):t('too short','eksik'))}</span>`:''}${primary('next',i===4?t('Results','Sonuçlar'):t('Next round','Sıradaki tur'))}`;
 }else if(s.phase==='ready'){
  body=`<div class="pulse-cue"><svg viewBox="0 0 200 72" aria-hidden="true">${id==='mix'?
    ['#fe805f','#fdc149','#53d8bd','#708af4','#ba82ea'].map((c,j)=>`<rect x="${26+j*30}" y="9" rx="10" width="28" height="54" fill="${c}"/>`).join(''):
    id==='time'?'<g fill="none" stroke="currentColor" stroke-width="4"><circle cx="100" cy="36" r="29"/><path d="M100 15V36L115 46"/></g>':
    [9,20,34,18,45,63,30,42,14,28,7].map((h,j)=>`<rect x="${26+j*14}" y="${36-h/2}" rx="4" width="9" height="${h}" fill="currentColor"/>`).join('')}</svg><b>${id==='mix'?'5 s':id==='time'?t('Hold','Basılı tut'):r.bpm+' BPM'}</b>${t('Round','Tur')} ${i+1} / 5</div>${id==='tempo'?`<label class="pulse-audio"><input type="checkbox" ${s.sound?'checked':''}> ${t('Beat clicks','Vuruş sesi')}</label>`:''}${primary('start',t('Start','Başla'))}`;
 }else if(id==='mix'){
  body=`<div class="pulse-colour" style="background:${css(s.phase==='show'?r:s.pick)}"></div>`+
   (s.phase==='show'?`<progress max="5000" value="5000" aria-label="${t('Time left','Kalan süre')}"></progress>`:
   [t('Hue','Ton'),t('Saturation','Doygunluk'),t('Brightness','Parlaklık')].map((label,j)=>`<label>${label}<input class="pulse-slider" type="range" min="0" max="${j?100:359}" value="${s.pick[j]}" ${j?'':'data-focus'}><output>${s.pick[j]}</output></label>`).join('')+primary('confirm',t('Check colour','Rengi kontrol et')));
 }else if(id==='time'&&s.phase==='show'){
  body=`<svg viewBox="0 0 110 110" class="pulse-ring"><circle cx="55" cy="55" r="47"/><circle cx="55" cy="55" r="47" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>${t('Watch','İzle')}`;
 }else{
  body=(id==='tempo'?`<div class="pulse-lane"><b></b>${r.beats.map(()=>'<i></i>').join('')}</div>`:'')+
   `<button class="pulse-pad" type="button" data-focus>${id==='time'?t('Hold & release','Basılı tut ve bırak'):t('Tap','Vur')}</button>`;
 }
 return `<section class="pulse pulse-${id}">${header}${body}</section>`;
}
function after(el,p,s,api){
 const $=q=>el.querySelector(q),r=p.rounds[s.log.length],pad=$('.pulse-pad');
 // Keep the active control and the target in view when the mobile panel changes height.
 const panel=$('.pulse');
 if(s.moved&&panel.getBoundingClientRect().bottom>innerHeight-12)panel.scrollIntoView({block:'center',behavior:'instant'});
 if(s.phase==='pick'&&p.id==='mix'){
  const sliders=[...el.querySelectorAll('.pulse-slider')];
  const paint=()=>{
   const [h,sat]=s.pick;$('.pulse-colour').style.background=css(s.pick);
   sliders[1].style.background=`linear-gradient(90deg,white,${css([h,100,100])})`;
   sliders[2].style.background=`linear-gradient(90deg,black,${css([h,sat,100])})`;
  };
  sliders.forEach((x,i)=>x.oninput=()=>{s.pick[i]=+x.value;x.nextElementSibling.value=x.value;paint();api.save()});paint();sliders[0].focus({preventScroll:true});return;
 }
 const sound=$('.pulse-audio input');
 if(sound)sound.onchange=()=>{s.sound=sound.checked;api.save()};
 if(!pad&&s.phase!=='show')return;
 const audio=p.id==='tempo'&&s.sound?clickTrack():null;
 let frame,active=null;const start=performance.now(),hits=[],dots=el.querySelectorAll('.pulse-lane i');
 const apply=(act,value)=>{if(play(p,s,act,value))api.commit()};
 if(pad){
  const down=key=>{
   if(active!==null||!pad.isConnected)return;
   active={key,at:performance.now()};pad.classList.add('pressed');
   if(p.id==='tempo'&&hits.length<40){
    const now=active.at-start;if(now>r.beats.at(-1)+350)return;hits.push(now);
    const j=r.beats.findIndex((v,i)=>Math.abs(v-now)<190&&!dots[i].classList.contains('hit'));
    if(j>=0)dots[j].classList.add('hit');
   }
  };
  const up=(key,cancel=false)=>{
   if(active?.key!==key)return;
   const ms=performance.now()-active.at;active=null;pad.classList.remove('pressed');
   if(!cancel&&p.id==='time')apply('confirm',Math.min(10000,Math.round(ms)));
  };
  pad.onpointerdown=e=>{if(e.isPrimary&&e.button===0){pad.setPointerCapture(e.pointerId);down(e.pointerId)}};
  pad.onpointerup=e=>up(e.pointerId);pad.onpointercancel=e=>up(e.pointerId,true);
  pad.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)down(e.key)}};
  pad.onkeyup=e=>up(e.key);pad.onblur=()=>{if(active)up(active.key,true)};
  pad.focus({preventScroll:true});
 }
 if(p.id==='time'&&pad)return;
 let sounded=-1;
 const step=()=>{
  if(!el.isConnected||!panel.isConnected)return;
  const elapsed=performance.now()-start;
  if(p.id==='tempo'){
   const beat=r.beats.findLastIndex(t=>elapsed>=t);
   if(beat>sounded){sounded=beat;audio?.beat();$('.pulse-lane b').classList.toggle('even',beat%2===0)}
   if(elapsed>r.beats.at(-1)+350)return apply('confirm',hits);
   dots.forEach((dot,i)=>{dot.style.left=50+(r.beats[i]-elapsed)/25+'%'});
  }else{
   const left=p.id==='mix'?s.until-Date.now():r-Math.max(0,elapsed-500);
   if(left<=0)return apply('hide');
   if(p.id==='mix')$('progress').value=left;
   else $('.pulse-ring circle:last-child').style.strokeDashoffset=left/r;
  }
  frame=requestAnimationFrame(step);
 };
 frame=requestAnimationFrame(step);return ()=>{cancelAnimationFrame(frame);audio?.close()};
}
function mount(element,id){
 return mountKit(element,{id,title:titles[id],help:rules[id],key:day=>`collon-daily-a-v3:${day}:shared:${id}`,
  make:day=>challenge(day,id),load:restore,view,act:(p,s,a)=>play(p,s,a),after});
}
export const mountTime=el=>mount(el,'time');
export const mountTempo=el=>mount(el,'tempo');
export const mountColour=el=>mount(el,'mix');
