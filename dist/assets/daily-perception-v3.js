// Perception Five, third edition: the same five tests, answered directly on one stage.
import {perceptionTargets} from './daily-extra-a.js?v=20261217a';
import {dailySample,dailyIndex} from './daily-core.js';
import {mountKit,esc,btn} from './daily-kit.js?v=20261217a';
export const KINDS=['count','track','angle','tempo','split'],MAX={count:100,track:100,angle:359,split:100},STUDY=1900,FLIGHT=1900,HIDE=.55,TAPS=8;
export function makePerception(day){
  const targets=perceptionTargets(day);
  const dots=dailySample(Array.from({length:100},(_,i)=>i),day,'perception-dots',targets[0].answer).map(n=>[48+n%10*56+dailyIndex(day,'dot-x'+n,23)-11,32+Math.floor(n/10)*37+dailyIndex(day,'dot-y'+n,15)-7]);
  return {day,targets,dots};
}
// What the player has to reach, in the direction the control runs.
export const goal=t=>t.kind==='split'&&t.fromRight?100-t.answer:t.answer;
export function points(target,value){
  const d=Math.abs(value-goal(target)),off=target.kind==='angle'?Math.min(d,360-d):d,room={count:target.answer*.4,track:35,angle:45,tempo:160,split:22}[target.kind];
  return Math.max(0,Math.round(100*(1-(target.kind==='tempo'?value:off)/room)));
}
export const perceptionInitial=()=>({version:3,status:'playing',moved:false,values:[],phase:'idle',value:50});
export const average=(p,s)=>Math.round(s.values.reduce((n,v,i)=>n+points(p.targets[i],v),0)/5);
const open=kind=>['angle','split'].includes(kind)?'answer':'idle';
const mark=n=>n===100?'◆':n>=50?'◈':'·';
function settle(p,s){if(s.values.length===5&&s.phase!=='told'){const all=s.values.map((v,i)=>points(p.targets[i],v));s.status='completed';s.result={display:average(p,s)+'/100',perfect:all.every(n=>n===100),marks:all.map(mark).join(' ')}}return s}
export function loadPerception(p,raw){
  const s=perceptionInitial(),ok=(v,i)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=(p.targets[i].kind==='tempo'?100000:MAX[p.targets[i].kind]);
  if(raw?.version!==3||!Array.isArray(raw.values)||raw.values.length>5||!raw.values.every(ok))return s;
  s.values=raw.values;s.moved=raw.moved===true||raw.values.length>0;
  const told=raw.phase==='told'&&raw.values.length>0,now=p.targets[raw.values.length];
  // A study phase that was cut short is not shown twice; the beat can be heard again.
  s.phase=told?'told':!now?'idle':['count','track'].includes(now.kind)&&['show','answer'].includes(raw.phase)?'answer':open(now.kind);
  if(now&&ok(raw.value,raw.values.length)&&now.kind!=='tempo')s.value=raw.value;
  return settle(p,s);
}
export function playPerception(p,s,act,value){
  if(s.status!=='playing')return false;
  const told=s.phase==='told',t=p.targets[s.values.length];
  if(act==='next'){if(!told)return false;s.value=50;s.phase=t?open(t.kind):'idle';settle(p,s);return true}
  if(told||!t)return false;
  if(act==='start'&&s.phase==='idle'){s.phase='show';s.moved=true;return true}
  if(act==='seen'&&s.phase==='show'){s.phase='answer';return true}
  if(act==='taps'&&t.kind==='tempo'&&s.phase==='answer'&&Number.isFinite(value)&&value>=0){s.values.push(Math.round(value));s.phase='told';return true}
  if(t.kind==='tempo'||s.phase!=='answer')return false;
  if(act==='less'||act==='more'){s.value=Math.max(0,Math.min(MAX[t.kind],s.value+(act==='more'?1:-1)));s.moved=true;return true}
  if(act==='lock'){s.values.push(s.value);s.phase='told';s.moved=true;return true}
  return false;
}
const T={
 en:{name:{count:'Count',track:'Track',angle:'Angle',tempo:'Tempo',split:'Split'},
  ask:{count:'How many dots are there?',track:'Where will the ball land?',angle:t=>`Turn the line to ${t.answer}°`,tempo:'Keep the beat',split:t=>`Fill ${t.answer}% from the ${t.fromRight?'right':'left'}`},
  tip:{count:'They stay for two seconds. Do not count, estimate.',track:'It disappears halfway. Mark the spot where it comes down.',angle:'0° points right and the angle grows counterclockwise. Drag the line.',tempo:'You hear or see four beats. Carry on without a break and tap eight more.',split:'Drag the edge.'},
  go:{count:'Show the dots',track:'Throw the ball',tempo:'Start the beat'},lock:'Lock it in',next:'Next test',end:'See the result',sound:'Sound',tap:'Tap',less:'Less',more:'More',ctl:{count:'Number of dots',track:'Landing spot',angle:'Angle',split:'Filled part'},
  told:(t,v)=>t.kind==='tempo'?`On average you were ${v} ms off the beat.`:t.kind==='count'?`There were ${t.answer} dots, you said ${v}.`:t.kind==='track'?`You were ${Math.abs(v-t.answer)}% of the field away.`:t.kind==='angle'?`You set ${v}°. The marked line is ${t.answer}°.`:`You filled ${t.fromRight?100-v:v}%. The marked line is ${t.answer}%.`,done:'average over five tests',pts:n=>`${n} points`,test:'Test'},
 tr:{name:{count:'Say',track:'İzle',angle:'Açı',tempo:'Ritim',split:'Böl'},
  ask:{count:'Kaç nokta var?',track:'Top nereye düşecek?',angle:t=>`Çizgiyi ${t.answer}° yap`,tempo:'Ritmi sürdür',split:t=>`${t.fromRight?'Sağdan':'Soldan'} %${t.answer} doldur`},
  tip:{count:'İki saniye görünürler. Tek tek sayma, tahmin et.',track:'Yolun ortasında kaybolur. Yere ineceği noktayı işaretle.',angle:'0° sağı gösterir, açı saat yönünün tersine büyür. Çizgiyi sürükle.',tempo:'Dört vuruş gelir. Ara vermeden aynı hızda sekiz kez daha dokun.',split:'Kenarı sürükle.'},
  go:{count:'Noktaları göster',track:'Topu fırlat',tempo:'Ritmi başlat'},lock:'Kilitle',next:'Sıradaki test',end:'Sonucu gör',sound:'Ses',tap:'Dokun',less:'Azalt',more:'Artır',ctl:{count:'Nokta sayısı',track:'Düşeceği yer',angle:'Açı',split:'Dolu kısım'},
  told:(t,v)=>t.kind==='tempo'?`Ritimden ortalama ${v} ms saptın.`:t.kind==='count'?`${t.answer} nokta vardı, sen ${v} dedin.`:t.kind==='track'?`Sapma: alan genişliğinin %${Math.abs(v-t.answer)} kadarı.`:t.kind==='angle'?`Sen ${v}° yaptın. İşaretli çizgi ${t.answer}°.`:`Sen %${t.fromRight?100-v:v} doldurdun. İşaretli çizgi %${t.answer}.`,done:'beş testin ortalaması',pts:n=>`${n} puan`,test:'Test'}
};
const ICON={count:'<circle cx="6" cy="7" r="2.2"/><circle cx="17" cy="6" r="2.2"/><circle cx="12" cy="13" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="18" r="2.2"/>',track:'<path d="M3 19C6 3 15 3 18 15"/><circle cx="19" cy="18" r="2.2"/>',angle:'<path d="M20 19H4L15 5M10 19a7 7 0 0 0-2-5"/>',tempo:'<path d="M3 12h3l3-7 4 14 3-9 2 2h3"/>',split:'<path d="M3 8h18v8H3zM13 4v16"/>'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
// Stage geometry, in drawing units.
const X=v=>30+v*5.4,GROUND=350,flight=(end,t)=>[30+(X(end)-30)*t,230-560*t+680*t*t];
const trail=(end,from,to)=>'M'+Array.from({length:25},(_,i)=>flight(end,from+(to-from)*i/24).map(v=>v.toFixed(1)).join(' ')).join('L');
const ray=(deg,r=165)=>{const a=deg*Math.PI/180;return [200+r*Math.cos(a),200-r*Math.sin(a)]};
const line=(deg,cls,r)=>{const [x,y]=ray(deg,r);return `<line class="${cls}" x1="200" y1="200" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`};
function stage(p,s,t,v,told){
  const k=t.kind,show=s.phase==='show';
  if(s.phase==='idle'&&k!=='tempo')return `<div class="sense-preview" aria-hidden="true">${icon(k)}</div>`;
  if(k==='count')return `<svg viewBox="0 0 600 400" aria-hidden="true">${show||told?p.dots.map(([x,y])=>`<circle class="see5-dot" cx="${x}" cy="${y}" r="9"/>`).join(''):s.phase==='answer'?`<text class="see5-big" x="300" y="200">${v}</text>`:''}</svg>`;
  if(k==='track')return `<svg viewBox="0 0 600 400" aria-hidden="true"><path class="see5-ground" d="M20 ${GROUND+13}H580"/>${s.phase==='idle'?'':`<path class="see5-trail" d="${s.phase==='show'?'':trail(t.answer,0,told?1:HIDE)}"/>`}<circle class="see5-ball" cx="30" cy="230" r="12" ${s.phase==='answer'?'visibility="hidden"':''}/>${s.phase==='answer'||told?`<g class="see5-pin" transform="translate(${X(v)} ${GROUND+13})"><path d="M0 0L-13-24A15 15 0 1 1 13-24z"/></g>`:''}${told?`<circle class="see5-ball" cx="${X(t.answer)}" cy="${GROUND}" r="12"/>`:''}</svg>`;
  if(k==='angle')return `<svg viewBox="0 0 400 400" aria-hidden="true"><circle class="see5-dial" cx="200" cy="200" r="180"/><path class="see5-zero" d="M200 200H380"/><text class="see5-label" x="352" y="188">0°</text>${told?line(t.answer,'see5-true',178):''}${line(v,'see5-ray')}<circle class="see5-knob" cx="${ray(v)[0]}" cy="${ray(v)[1]}" r="15"/><circle class="see5-hub" cx="200" cy="200" r="8"/></svg>`;
  if(k==='split'){const x=30+v*5.4,y=30+goal(t)*5.4;return `<svg viewBox="0 0 600 400" aria-hidden="true"><rect class="see5-bar" x="30" y="140" width="540" height="120"/><rect class="see5-fill" x="${t.fromRight?x:30}" y="140" width="${t.fromRight?570-x:x-30}" height="120"/><line class="see5-edge" x1="${x}" y1="122" x2="${x}" y2="278"/>${told?`<line class="see5-true" x1="${y}" y1="104" x2="${y}" y2="296"/>`:''}</svg>`}
  return `<div class="see5-beat"><ol class="see5-beats" aria-hidden="true">${Array.from({length:4+TAPS},(_,i)=>`<li class="${i<4?'is-lead':''}${told?' is-on':''}"></li>`).join('')}</ol><button type="button" class="see5-pad" ${s.phase==='answer'?'data-focus':'disabled'}></button></div>`;
}
export function mountPerception3(element){
  let sound=false;
  return mountKit(element,{id:'perception',title:{en:'Perception Five',tr:'Beş Algı Oyunu'},
    help:{en:'Five quick tests for your eye and your sense of time. Each is worth up to 100 points.',tr:'Gözün ve zaman duygun için beş kısa test. Her biri en fazla 100 puan.'},
    key:day=>`collon-daily-a-v3:${day}:shared:perception`,make:makePerception,load:loadPerception,
    act:(p,s,act)=>playPerception(p,s,act),
    view:(p,s,l)=>{
      const t=T[l],told=s.phase==='told',at=told?s.values.length-1:s.values.length;
      if(s.status!=='playing')return `<div class="see5-end" role="status"><strong>${average(p,s)}</strong><p>${t.done}</p></div><ol class="see5-list">${p.targets.map((x,i)=>{const n=points(x,s.values[i]);return `<li>${icon(x.kind)}<div><b>${t.name[x.kind]}</b><span>${t.told(x,s.values[i])}</span><i aria-hidden="true"><em style="width:${n}%"></em></i></div><strong>${n}</strong></li>`}).join('')}</ol>`;
      const now=p.targets[at],k=now.kind,v=told?s.values[at]:s.value,ask=t.ask[k],got=told?points(now,v):0;
      return `<div class="sense-progress"><b>${at+1} / 5 · ${t.name[k]}</b><span>${s.values.reduce((sum,val,j)=>sum+points(p.targets[j],val),0)} / 500</span></div><ol class="see5-tabs">${p.targets.map((x,i)=>{const n=i<s.values.length?points(x,s.values[i]):null;return `<li class="${i===at?'is-now':n!==null?'is-done':''}" ${i===at?'aria-current="step"':''}>${icon(x.kind)}<span>${t.name[x.kind]}</span><b>${n??''}</b></li>`}).join('')}</ol>
      <div class="see5-ask"><h2>${esc(typeof ask==='function'?ask(now):ask)}</h2><p>${t.tip[k]}</p></div>
      <div class="see5-stage is-${k} is-${s.phase}">${stage(p,s,now,v,told).replace(/(<button[^>]*class="see5-pad"[^>]*>)[^<]*/,'$1'+t.tap)}</div>
      ${told?`<div class="see5-told" role="status"><strong>${t.pts(got)}</strong><p>${t.told(now,v)}</p></div><div class="daily-e-row v3-center">${btn('next',at===4?t.end:t.next,{primary:true}).replace('data-act','data-focus data-act')}</div>`
      :s.phase==='idle'?`<div class="daily-e-row v3-center">${k==='tempo'?`<label class="see5-sound"><input type="checkbox" ${sound?'checked':''}> ${t.sound}</label>`:''}${btn('start',t.go[k],{primary:true}).replace('data-act','data-focus data-act')}</div>`
      :s.phase==='answer'&&k!=='tempo'?`<div class="size3-control"><output class="sense-value">${v}${k==='angle'?'°':k==='count'?'':'%'}</output>${btn('less','−').replace('data-act',`aria-label="${t.less}" data-act`)}<input type="range" data-focus min="0" max="${MAX[k]}" value="${v}" aria-label="${t.ctl[k]}">${btn('more','+').replace('data-act',`aria-label="${t.more}" data-act`)}</div><div class="daily-e-row v3-center">${btn('lock',t.lock,{primary:true})}</div>`:'<div class="see5-hold" aria-hidden="true"></div>'}`;
    },
    after:(el,p,s,{save,commit})=>{
      const t=p.targets[s.phase==='told'?s.values.length-1:s.values.length],box=el.querySelector('.see5-stage');if(!box||!t)return null;
      const timers=[];let frame=0,stopped=false;const later=(f,ms)=>timers.push(setTimeout(f,ms)),done=()=>{if(!stopped&&playPerception(p,s,'seen'))commit()};
      el.querySelector('.see5-sound input')?.addEventListener('change',e=>{sound=e.target.checked});
      const input=el.querySelector('.size3-control input');
      if(input){
        const svg=box.querySelector('svg'),paint=()=>{const n=document.createElement('div');n.innerHTML=stage(p,s,t,s.value,false);svg.innerHTML=n.firstElementChild.innerHTML};
        const set=v=>{s.value=Math.max(0,Math.min(MAX[t.kind],Math.round(v)));s.moved=true;input.value=s.value;el.querySelector('.sense-value').value=s.value+(t.kind==='angle'?'°':t.kind==='count'?'':'%');paint()};
        input.oninput=()=>set(Number(input.value));input.onchange=save;
        if(t.kind!=='count'){
          const move=e=>{const r=svg.getBoundingClientRect(),w=svg.viewBox.baseVal.width,x=(e.clientX-r.left)/r.width*w,y=(e.clientY-r.top)/r.height*400;set(t.kind==='angle'?(Math.atan2(200-y,x-200)*180/Math.PI+360)%360%359.5:(x-30)/5.4)};
          box.onpointerdown=e=>{if(e.button)return;e.preventDefault();box.setPointerCapture(e.pointerId);move(e);box.onpointermove=move};
          box.onpointerup=box.onpointercancel=()=>{box.onpointermove=null;save()};
        }
      }
      if(s.phase==='show'&&t.kind==='count')later(done,STUDY);
      if(s.phase==='show'&&t.kind==='track'){
        const ball=box.querySelector('.see5-ball'),path=box.querySelector('.see5-trail'),from=performance.now();
        const step=()=>{if(stopped)return;const k=Math.min(HIDE,(performance.now()-from)/FLIGHT),[x,y]=flight(t.answer,k);ball.setAttribute('cx',x);ball.setAttribute('cy',y);path.setAttribute('d',trail(t.answer,0,k));if(k<HIDE)frame=requestAnimationFrame(step);else done()};frame=requestAnimationFrame(step);
      }
      if(t.kind==='tempo'&&s.phase==='show'){
        const gap=t.answer,beats=box.querySelectorAll('.see5-beats li'),pad=box.querySelector('.see5-pad'),from=performance.now(),taps=[];let audio=null;
        if(sound)try{audio=new (window.AudioContext||window.webkitAudioContext)()}catch{}
        const beep=()=>{if(!audio)return;const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=660;g.gain.setValueAtTime(.08,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.08);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.09)};
        for(let i=0;i<4;i++)later(()=>{beats[i].classList.add('is-on');pad.classList.add('is-beat');beep();later(()=>pad.classList.remove('is-beat'),140)},i*gap);
        // The pad opens right after the fourth beat, without a new drawing, so that no tap is lost.
        later(()=>{s.phase='answer';pad.disabled=false;pad.focus({preventScroll:true});box.classList.add('is-answer')},3*gap+170);
        const tap=()=>{if(stopped||s.phase!=='answer'||taps.length>=TAPS)return;taps.push(performance.now());beats[3+taps.length].classList.add('is-on');pad.classList.add('is-beat');later(()=>pad.classList.remove('is-beat'),90);
          if(taps.length===TAPS){const off=taps.reduce((n,at,i)=>n+Math.abs(at-from-(4+i)*gap),0)/TAPS;playPerception(p,s,'taps',Math.min(off,99999));commit()}};
        pad.onpointerdown=e=>{if(!e.button){e.preventDefault();pad.focus({preventScroll:true});tap()}};pad.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();tap()}};
        timers.push({close:()=>audio?.close?.()});
      }
      return ()=>{stopped=true;cancelAnimationFrame(frame);timers.forEach(x=>x?.close&&typeof x!=='number'?x.close():clearTimeout(x))};
    }});
}
