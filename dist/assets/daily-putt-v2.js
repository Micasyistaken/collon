// Daily Putt v2: three holes a day with real rolling, banks, sand and water.
import {PUTT2_START,W,H,BALL,CUP,LIMIT,HOLES,buildHole,simulate,guide} from './daily-putt-engine.js?v=20261216';
import {bank} from './daily-putt-bank.js?v=20261216';
import {mountKit,esc,btn} from './daily-kit.js?v=20261216';
export {PUTT2_START};
export function makeCourse(day){
  const n=Math.max(0,Math.round((Date.parse(day)-Date.parse(PUTT2_START))/86400000));
  return bank.map((list,tier)=>{const [seed,par,proof]=list[n%list.length];return {...buildHole(tier,seed),par,seed,proof}});
}
const fresh=course=>({version:2,status:'playing',hole:0,strokes:[0,0,0],over:null,ball:{...course[0].tee},angle:-90,power:55,note:''});
export const puttInitial=fresh;
export function puttState(course,raw){
  const base=fresh(course);if(raw?.version!==2)return base;
  const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,b=raw.ball;
  const ok=int(raw.hole,0,2)&&Array.isArray(raw.strokes)&&raw.strokes.length===3&&raw.strokes.every((v,i)=>int(v,0,LIMIT)&&(i<raw.hole?v>0:i>raw.hole?v===0:true))&&b&&[b.x,b.y].every(Number.isFinite)&&b.x>=0&&b.x<=W&&b.y>=0&&b.y<=H&&Array.isArray(raw.missed)===false&&[null,'cup','limit'].includes(raw.over)&&int(raw.misses??0,0,3);
  if(!ok||!['playing','won','lost'].includes(raw.status)||raw.status!=='playing'&&(raw.hole!==2||!raw.over))return base;
  return {...base,hole:raw.hole,strokes:raw.strokes.slice(),over:raw.over,ball:{x:b.x,y:b.y},angle:Number.isFinite(raw.angle)?Math.max(-180,Math.min(180,Math.round(raw.angle))):-90,power:int(raw.power,10,100)?raw.power:55,misses:raw.misses||0,status:raw.status==='playing'?'playing':raw.misses?'lost':'won'};
}
// Applies one stroke to the saved state and returns the animation path.
export function stroke(course,s){
  if(s.status!=='playing'||s.over)return null;
  const hole=course[s.hole],r=simulate(hole,s.ball,s.angle,s.power);
  s.strokes[s.hole]++;s.ball={x:r.x,y:r.y};s.note=r.result==='water'?'water':'';
  if(r.result==='cup')s.over='cup';
  else if(s.strokes[s.hole]>=LIMIT){s.over='limit';s.misses=(s.misses||0)+1}
  if(s.over&&s.hole===HOLES-1)s.status=s.misses?'lost':'won';
  return r;
}
export function nextHole(course,s){
  if(s.status!=='playing'||!s.over||s.hole>=HOLES-1)return false;
  s.hole++;s.over=null;s.ball={...course[s.hole].tee};s.angle=-90;s.power=55;s.note='';return true;
}
const T={
 en:{hole:'Hole',par:'Par',strokes:'Strokes',total:'Total',aim:'Direction',power:'Power',putt:'Putt',next:'Next hole',water:'Splash! Back to your last spot, the stroke counts.',cup:n=>`In the cup in ${n}.`,limit:'Six strokes used. On to the next hole.',limitEnd:'Six strokes used on the last hole.',done:'Course finished',diff:d=>d===0?'Level par':d<0?`${-d} under par`:`${d} over par`,board:'Putting green. Arrow keys aim, plus and minus set power, Space putts.',keys:'Keyboard: ← → aim, ↑ ↓ power, Space putts.',card:'Scorecard',missed:'missed'},
 tr:{hole:'Delik',par:'Par',strokes:'Vuruş',total:'Toplam',aim:'Yön',power:'Güç',putt:'Vur',next:'Sonraki delik',water:'Suya düştü! Top önceki yerine döndü, vuruş sayılır.',cup:n=>`${n} vuruşta delikte.`,limit:'Altı vuruş bitti. Sonraki deliğe geç.',limitEnd:'Son delikte altı vuruş bitti.',done:'Saha tamamlandı',diff:d=>d===0?'Par ile aynı':d<0?`Parın ${-d} altında`:`Parın ${d} üstünde`,board:'Mini golf sahası. Sol ve sağ ok yönü, yukarı ve aşağı ok gücü ayarlar, Boşluk vurur.',keys:'Klavye: ← → yön, ↑ ↓ güç, Boşluk vurur.',card:'Skor kartı',missed:'girmedi'}
};
const rect=(r,cls,rx)=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${rx}" class="${cls}"/>`;
const aimLine=(hole,s)=>{const g=guide(hole,s.ball,s.angle,40+s.power*2.2);return `M${s.ball.x} ${s.ball.y}L${g.x.toFixed(1)} ${g.y.toFixed(1)}`};
function board(hole,s,t){
  return `<svg class="putt-green" viewBox="0 0 ${W} ${H}" data-act="green" tabindex="${s.over?-1:0}" role="application" aria-label="${esc(t.board)}">
  <defs><pattern id="putt-mow" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#3f8a4d"/><rect width="80" height="40" fill="#47955a"/></pattern><pattern id="putt-sand" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#ecd9a0"/><circle cx="3" cy="4" r="1" fill="#c9ae6a"/><circle cx="9" cy="9" r="1" fill="#c9ae6a"/></pattern></defs>
  <rect width="${W}" height="${H}" fill="url(#putt-mow)"/>
  ${hole.sand.map(r=>rect(r,'p-sand',20)).join('')}${hole.water.map(r=>rect(r,'p-water',18)+`<path class="p-wave" d="M${r.x+14} ${r.y+r.h/2-6}q8-6 16 0t16 0M${r.x+r.w-52} ${r.y+r.h/2+10}q8-6 16 0t16 0"/>`).join('')}
  <circle cx="${hole.tee.x}" cy="${hole.tee.y}" r="17" class="p-tee"/>
  <circle cx="${hole.cup.x}" cy="${hole.cup.y}" r="${CUP}" class="p-cup"/>
  ${hole.walls.map(r=>rect({...r,y:r.y+5},'p-shade',4)+rect(r,'p-wall',4)).join('')}${hole.posts.map(o=>`<circle cx="${o.x}" cy="${o.y+4}" r="${o.r}" class="p-shade"/><circle cx="${o.x}" cy="${o.y}" r="${o.r}" class="p-post"/>`).join('')}
  <path class="p-pole" d="M${hole.cup.x} ${hole.cup.y}v-44"/><path class="p-flag" d="M${hole.cup.x} ${hole.cup.y-44}l26 9-26 9z"/>
  ${s.over?'':`<path class="p-aim" d="${aimLine(hole,s)}"/>`}
  ${s.over==='cup'?'':`<circle class="p-ball" cx="${s.ball.x}" cy="${s.ball.y}" r="${BALL}"/>`}</svg>`;
}
export function puttView(course,s,l){
  const t=T[l],hole=course[s.hole],n=s.strokes[s.hole],total=s.strokes.reduce((a,b)=>a+b,0);
  const card=`<table class="putt-card"><caption class="visually-hidden">${t.card}</caption><thead><tr><th scope="col">${t.hole}</th>${course.map((_,i)=>`<th scope="col" ${i===s.hole&&s.status==='playing'?'aria-current="true"':''}>${i+1}</th>`).join('')}<th scope="col">${t.total}</th></tr></thead><tbody><tr><th scope="row">${t.par}</th>${course.map(h=>`<td>${h.par}</td>`).join('')}<td>${course.reduce((a,h)=>a+h.par,0)}</td></tr><tr><th scope="row">${t.strokes}</th>${s.strokes.map(v=>`<td>${v||'–'}</td>`).join('')}<td>${total||'–'}</td></tr></tbody></table>`;
  const message=s.over==='cup'?t.cup(n):s.over==='limit'?(s.hole===2?t.limitEnd:t.limit):s.note==='water'?t.water:'';
  return `${card}<div class="putt-stage">${board(hole,s,t)}<div class="putt-side"><p class="putt-note" role="status">${esc(message)}</p>${s.status!=='playing'?`<h2>${t.done}</h2><p class="putt-total">${total} <small>${t.strokes.toLowerCase()} · ${t.diff(total-course.reduce((a,h)=>a+h.par,0))}</small></p>`:s.over?btn('next',t.next,{primary:true}).replace('<button','<button data-focus'):`
    <label>${t.aim}<input type="range" data-putt="angle" min="-180" max="180" step="1" value="${s.angle}"></label>
    <label>${t.power} <output>${s.power}</output><input type="range" data-putt="power" min="10" max="100" step="1" value="${s.power}"></label>
    ${btn('putt',t.putt,{primary:true,extra:'putt-shoot'})}<p class="daily-e-muted putt-keys">${t.keys}</p>`}</div></div>`;
}
export function mountPutt2(element){
  let rolling=false,frame=0,pull=null;
  const paint=(course,s)=>{
    element.querySelector('.p-aim')?.setAttribute('d',aimLine(course[s.hole],s));
    for(const k of ['angle','power']){const input=element.querySelector(`[data-putt="${k}"]`);if(input)input.value=s[k]}
    const out=element.querySelector('.putt-side output');if(out)out.textContent=s.power;
  };
  const shoot=(course,s,api)=>{
    if(rolling)return;const path=stroke(course,s)?.frames;if(!path)return;
    api.save();
    const ball=element.querySelector('.p-ball'),green=element.querySelector('.putt-green'),svgFocused=document.activeElement===green;
    const finish=()=>{rolling=false;if(element.isConnected){api.commit();if(svgFocused&&!s.over)element.querySelector('.putt-green')?.focus({preventScroll:true})}};
    if(!ball||matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}
    rolling=true;element.querySelector('.p-aim')?.remove();element.querySelectorAll('.putt-side button,.putt-side input').forEach(x=>{x.disabled=true});
    let i=0,last=0;
    const tick=now=>{
      if(!element.isConnected||!ball.isConnected){rolling=false;return}
      // Two physics steps per 16 ms keeps speed equal on 60 and 120 Hz screens.
      if(!last)last=now;const due=Math.floor((now-last)/8);if(due>0){i=Math.min(path.length-1,i+due);last+=due*8}
      ball.setAttribute('cx',path[i][0]);ball.setAttribute('cy',path[i][1]);
      if(i<path.length-1)frame=requestAnimationFrame(tick);else finish();
    };
    frame=requestAnimationFrame(tick);
  };
  let current;
  const stop=mountKit(element,{id:'putt',title:{en:'Daily Putt',tr:'Günlük Putt'},
    help:{en:'Three holes. Pull back anywhere on the green and release to putt; the dotted line shows your direction. Use the walls, sand slows the ball, water costs a stroke. Six strokes per hole.',tr:'Üç delik. Sahada geriye doğru çekip bırakarak vur; noktalı çizgi yönü gösterir. Duvarlardan sektir, kum topu yavaşlatır, su bir vuruşa mal olur. Delik başına altı vuruş.'},
    key:day=>`collon-daily-c-v2:${day}:shared:putt`,make:makeCourse,load:puttState,view:puttView,
    act:(course,s,act)=>{
      if(rolling)return false;
      if(act==='next')return nextHole(course,s);
      if(act==='putt'){shoot(course,s,current);return false}
      return false;
    },
    keys:(course,s,e)=>{
      if(rolling||s.status!=='playing'||s.over||!e.target.closest?.('.putt-green'))return null;
      if(e.key===' '||e.key==='Enter')return e.repeat?null:'putt';
      const d={ArrowLeft:['angle',-3],ArrowRight:['angle',3],ArrowUp:['power',4],ArrowDown:['power',-4],'+':['power',4],'-':['power',-4]}[e.key];
      if(!d)return null;
      if(d[0]==='angle')s.angle=((s.angle+d[1]+540)%360)-180;else s.power=Math.max(10,Math.min(100,s.power+d[1]));
      paint(course,s);current.save();return 'aim';
    },
    after:(el,course,s,api)=>{
      current=api;const svg=el.querySelector('.putt-green');if(!svg||s.over)return null;
      const scale=()=>W/svg.getBoundingClientRect().width;
      svg.onpointerdown=e=>{if(rolling||e.button>0)return;pull={x:e.clientX,y:e.clientY,live:false,angle:s.angle,power:s.power};svg.setPointerCapture(e.pointerId)};
      svg.onpointermove=e=>{
        if(!pull||rolling)return;const k=scale(),dx=(pull.x-e.clientX)*k,dy=(pull.y-e.clientY)*k,d=Math.hypot(dx,dy);
        if(!pull.live&&d<12)return;pull.live=true;
        s.angle=Math.round(Math.atan2(dy,dx)*180/Math.PI);s.power=Math.max(10,Math.min(100,Math.round(d/1.8)));paint(course,s);
      };
      // A pull that returns to the start is a cancelled stroke.
      svg.onpointerup=e=>{if(!pull)return;const k=scale(),far=Math.hypot(pull.x-e.clientX,pull.y-e.clientY)*k>=12,live=pull.live,back=pull;pull=null;if(live&&far)shoot(course,s,api);else if(live){s.angle=back.angle;s.power=back.power;paint(course,s)}};
      svg.onpointercancel=()=>{if(pull){s.angle=pull.angle;s.power=pull.power;pull=null;paint(course,s)}};
      el.querySelectorAll('[data-putt]').forEach(input=>{input.oninput=()=>{s[input.dataset.putt]=Number(input.value);paint(course,s);api.save()}});
      return ()=>{pull=null};
    }});
  return ()=>{cancelAnimationFrame(frame);rolling=false;stop()};
}
