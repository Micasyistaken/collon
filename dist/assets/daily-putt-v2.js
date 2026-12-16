// Daily Putt v2: three holes a day with real rolling, banks, sand and water.
import {PUTT2_START,W,H,BALL,CUP,LIMIT,HOLES,buildHole,simulate,guide} from './daily-putt-engine.js?v=20261217a';
import {bank} from './daily-putt-bank.js?v=20261217a';
import {mountKit,esc,btn} from './daily-kit.js?v=20261217a';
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
 en:{hole:'Hole',par:'Par',strokes:'Strokes',total:'Total',next:'Next hole',water:'Splash! Back to your last spot, the stroke counts.',cup:n=>n===1?'Hole in one!':`In the cup in ${n}.`,limit:'Six strokes used. On to the next hole.',limitEnd:'Six strokes used on the last hole.',pull:'Pull back from the ball, then let go.',done:'Course finished',diff:d=>d===0?'Level par':d<0?`${-d} under par`:`${d} over par`,board:'Putting green. Pull back from the ball and release. Keyboard: left and right aim, up and down set strength, Space putts.',card:'Scorecard'},
 tr:{hole:'Delik',par:'Par',strokes:'Vuruş',total:'Toplam',next:'Sonraki delik',water:'Suya düştü! Top önceki yerine döndü, vuruş sayılır.',cup:n=>n===1?'Tek vuruşta delik!':`${n} vuruşta delikte.`,limit:'Altı vuruş bitti. Sonraki deliğe geç.',limitEnd:'Son delikte altı vuruş bitti.',pull:'Toptan geriye çek, sonra bırak.',done:'Saha tamamlandı',diff:d=>d===0?'Par ile aynı':d<0?`Parın ${-d} altında`:`Parın ${d} üstünde`,board:'Mini golf sahası. Toptan geriye çekip bırak. Klavye: sol ve sağ ok yönü, yukarı ve aşağı ok gücü ayarlar, Boşluk vurur.',card:'Skor kartı'}
};
const PULL=1.8,GRAB=52;
const rect=(r,cls,rx)=>`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${rx}" class="${cls}"/>`;
// Aim: dots run ahead of the ball, a band stretches back to the hand. Both grow with strength.
function aimArt(hole,s){
  const end=guide(hole,s.ball,s.angle,40+s.power*2.2),dx=end.x-s.ball.x,dy=end.y-s.ball.y,far=Math.hypot(dx,dy),dots=[];
  for(let d=20;d<far;d+=15)dots.push(`<circle cx="${(s.ball.x+dx/far*d).toFixed(1)}" cy="${(s.ball.y+dy/far*d).toFixed(1)}" r="${(3.4-d/far*1.6).toFixed(1)}"/>`);
  const a=s.angle*Math.PI/180,back=14+s.power*.62,hx=s.ball.x-Math.cos(a)*back,hy=s.ball.y-Math.sin(a)*back;
  return `<g class="p-dots">${dots.join('')}</g><path class="p-band" style="--pull:${s.power}%" d="M${(s.ball.x-Math.sin(a)*7).toFixed(1)} ${(s.ball.y+Math.cos(a)*7).toFixed(1)}L${hx.toFixed(1)} ${hy.toFixed(1)}L${(s.ball.x+Math.sin(a)*7).toFixed(1)} ${(s.ball.y-Math.cos(a)*7).toFixed(1)}Z"/><circle class="p-hand" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="6"/>`;
}
// Wide screens lay the hole on its side: tee on the left, cup on the right.
const onSide=()=>matchMedia('(min-width:760px)').matches;
function board(hole,s,t,wide){
  const turn=wide?` transform="matrix(0 1 -1 0 ${H} 0)"`:'',flag=wide?`rotate(-90 ${hole.cup.x} ${hole.cup.y})`:'';
  return `<svg class="putt-green${wide?' is-wide':''}" viewBox="0 0 ${wide?`${H} ${W}`:`${W} ${H}`}" tabindex="${s.over?-1:0}" role="application" aria-label="${esc(t.board)}">
  <defs><pattern id="putt-mow" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#3d8b4c"/><rect width="80" height="40" fill="#489a58"/></pattern><pattern id="putt-sand" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#efdca6"/><circle cx="3" cy="4" r="1" fill="#cfb26c"/><circle cx="10" cy="10" r="1" fill="#cfb26c"/></pattern><radialGradient id="putt-ball" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f1f4f7"/><stop offset="1" stop-color="#b9c4cf"/></radialGradient><radialGradient id="putt-cup"><stop offset="0" stop-color="#05140a"/><stop offset=".8" stop-color="#0d2415"/><stop offset="1" stop-color="#1c4327"/></radialGradient></defs>
  <g${turn}><rect width="${W}" height="${H}" fill="url(#putt-mow)"/>
  ${hole.sand.map(r=>rect({x:r.x-3,y:r.y-3,w:r.w+6,h:r.h+6},'p-lip',23)+rect(r,'p-sand',20)).join('')}${hole.water.map(r=>rect({x:r.x-3,y:r.y-3,w:r.w+6,h:r.h+6},'p-bank',21)+rect(r,'p-water',18)+`<path class="p-wave" d="M${r.x+14} ${r.y+r.h/2-6}q8-6 16 0t16 0M${r.x+r.w-52} ${r.y+r.h/2+10}q8-6 16 0t16 0"/>`).join('')}
  <circle cx="${hole.tee.x}" cy="${hole.tee.y}" r="17" class="p-tee"/><circle cx="${hole.cup.x}" cy="${hole.cup.y}" r="${CUP+3}" class="p-rim"/><circle cx="${hole.cup.x}" cy="${hole.cup.y}" r="${CUP}" class="p-cup"/>
  ${hole.walls.map(r=>rect({...r,x:wide?r.x+5:r.x,y:wide?r.y:r.y+5},'p-shade',4)+rect(r,'p-wall',4)).join('')}${hole.posts.map(o=>`<circle cx="${wide?o.x+4:o.x}" cy="${wide?o.y:o.y+4}" r="${o.r}" class="p-shade"/><circle cx="${o.x}" cy="${o.y}" r="${o.r}" class="p-post"/><circle cx="${o.x}" cy="${o.y}" r="${o.r*.5}" class="p-cap"/>`).join('')}
  <g class="p-marker" transform="${flag}"><path class="p-pole" d="M${hole.cup.x} ${hole.cup.y}v-48"/><path class="p-flag" d="M${hole.cup.x} ${hole.cup.y-48}l28 9.5-28 9.5z"/></g>
  <g class="p-trail"></g><g class="p-aim" hidden></g>
  ${s.over==='cup'?'':`<g class="p-ball-set" transform="translate(${s.ball.x} ${s.ball.y})"><ellipse class="p-ball-shade" cx="${wide?3:2}" cy="3" rx="${BALL}" ry="${BALL-1}"/><circle class="p-ball" r="${BALL}"/>${s.over?'':`<circle class="p-ring" r="15"/><circle class="p-grab" r="${GRAB}"/>`}</g>`}</g></svg>`;
}
export function puttView(course,s,l){
  const t=T[l],hole=course[s.hole],n=s.strokes[s.hole],total=s.strokes.reduce((a,b)=>a+b,0),par=course.reduce((a,h)=>a+h.par,0);
  const card=`<table class="putt-card"><caption class="visually-hidden">${t.card}</caption><thead><tr><th scope="col">${t.hole}</th>${course.map((_,i)=>`<th scope="col" ${i===s.hole&&s.status==='playing'?'aria-current="true"':''}>${i+1}</th>`).join('')}<th scope="col">${t.total}</th></tr></thead><tbody><tr><th scope="row">${t.par}</th>${course.map(h=>`<td>${h.par}</td>`).join('')}<td>${par}</td></tr><tr><th scope="row">${t.strokes}</th>${s.strokes.map(v=>`<td>${v||'–'}</td>`).join('')}<td>${total||'–'}</td></tr></tbody></table>`;
  const message=s.over==='cup'?t.cup(n):s.over==='limit'?(s.hole===2?t.limitEnd:t.limit):s.note==='water'?t.water:t.pull;
  return `<div class="putt-stage">${board(hole,s,t,onSide())}<div class="putt-below"><p class="putt-note" role="status">${esc(message)}</p>${s.status==='playing'&&s.over?btn('next',t.next,{primary:true}).replace('<button','<button data-focus'):''}${s.status!=='playing'?`<div class="v3-result ${s.status}"><strong>${t.done}</strong><p>${total} ${t.strokes.toLocaleLowerCase(l)} · ${t.diff(total-par)}</p></div>`:''}</div></div>${card}`;
}
export function mountPutt2(element){
  let rolling=false,frame=0,pull=null,current,redraw=()=>{};
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const aim=(course,s,on=true)=>{const g=element.querySelector('.p-aim');if(!g)return;g.toggleAttribute('hidden',!on);g.innerHTML=on?aimArt(course[s.hole],s):''};
  const puff=(x,y,cls)=>{const layer=element.querySelector('.p-trail');if(!layer)return;const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',cls==='p-dust'?3:9);c.setAttribute('class',cls);layer.append(c);c.addEventListener('animationend',()=>c.remove())};
  const shoot=(course,s,api)=>{
    if(rolling)return;const hit=stroke(course,s),path=hit?.frames;if(!path)return;
    api.save();
    const ball=element.querySelector('.p-ball-set'),green=element.querySelector('.putt-green'),focused=document.activeElement===green;
    const finish=()=>{rolling=false;if(element.isConnected){api.commit();if(focused&&!s.over)element.querySelector('.putt-green')?.focus({preventScroll:true})}};
    if(!ball||calm()){finish();return}
    rolling=true;aim(course,s,false);green.classList.add('is-rolling');
    let i=0,last=0,way=null;
    const tick=now=>{
      if(!element.isConnected||!ball.isConnected){rolling=false;return}
      // Two physics steps per 16 ms keeps speed equal on 60 and 120 Hz screens.
      if(!last)last=now;const due=Math.floor((now-last)/8),from=i;if(due>0){i=Math.min(path.length-1,i+due);last+=due*8}
      for(let k=from+1;k<=i;k++){
        const step=[path[k][0]-path[k-1][0],path[k][1]-path[k-1][1]],size=Math.hypot(...step);
        if(size>.4){const next=Math.atan2(step[1],step[0]);if(way!==null&&Math.abs(Math.atan2(Math.sin(next-way),Math.cos(next-way)))>.25)puff(...path[k],'p-bump');way=next}
        if(k%7===0&&size>2)puff(...path[k],'p-dust');
      }
      ball.setAttribute('transform',`translate(${path[i][0]} ${path[i][1]})`);
      if(i<path.length-1){frame=requestAnimationFrame(tick);return}
      if(hit.result==='rest'){finish();return}
      ball.classList.add(hit.result==='cup'?'is-in':'is-sunk');
      if(hit.result==='cup')for(let n=0;n<3;n++)setTimeout(()=>puff(...path[i],'p-cheer'),n*110);else puff(...path[i],'p-splash');
      setTimeout(finish,hit.result==='cup'?620:520);
    };
    frame=requestAnimationFrame(tick);
  };
  const stop=mountKit(element,{id:'putt',title:{en:'Daily Putt',tr:'Günlük Putt'},
    help:{en:'Three holes. Grab the ball, pull back and let go: the further you pull, the harder it rolls. Sand slows it, water costs a stroke. Six strokes per hole.',tr:'Üç delik. Topu tut, geriye çek ve bırak: ne kadar çekersen o kadar hızlı gider. Kum yavaşlatır, su bir vuruşa mal olur. Delik başına altı vuruş.'},
    key:day=>`collon-daily-c-v2:${day}:shared:putt`,make:makeCourse,load:puttState,view:puttView,
    act:(course,s,act)=>{
      if(rolling)return false;
      if(act==='next')return nextHole(course,s);
      if(act==='putt')shoot(course,s,current);
      return false;
    },
    keys:(course,s,e)=>{
      if(rolling||s.status!=='playing'||s.over||!e.target.closest?.('.putt-green'))return null;
      if(e.key===' '||e.key==='Enter')return e.repeat?'wait':'putt';
      const d={ArrowLeft:['angle',-3],ArrowRight:['angle',3],ArrowUp:['power',4],ArrowDown:['power',-4],'+':['power',4],'-':['power',-4]}[e.key];
      if(!d)return null;
      if(d[0]==='angle')s.angle=((s.angle+d[1]+540)%360)-180;else s.power=Math.max(10,Math.min(100,s.power+d[1]));
      aim(course,s);current.save();return 'aim';
    },
    after:(el,course,s,api)=>{
      current=api;redraw=api.commit;const svg=el.querySelector('.putt-green'),grab=el.querySelector('.p-grab');if(!svg||!grab)return null;
      const wide=svg.classList.contains('is-wide');
      // Screen movement to course movement; the wide board is turned a quarter.
      const course2=e=>{const k=(wide?H:W)/svg.getBoundingClientRect().width,x=(pull.x-e.clientX)*k,y=(pull.y-e.clientY)*k;return wide?[y,-x]:[x,y]};
      svg.onfocus=()=>{if(svg.matches(':focus-visible'))aim(course,s)};svg.onblur=()=>{if(!pull)aim(course,s,false)};
      grab.onpointerdown=e=>{if(rolling||e.button>0||!e.isPrimary)return;e.preventDefault();pull={x:e.clientX,y:e.clientY,live:false,angle:s.angle,power:s.power};grab.setPointerCapture(e.pointerId);svg.classList.add('is-pulling')};
      grab.onpointermove=e=>{
        if(!pull||rolling)return;const [dx,dy]=course2(e),d=Math.hypot(dx,dy);
        pull.live=d>=12;if(!pull.live){aim(course,s,false);return}
        s.angle=Math.round(Math.atan2(dy,dx)*180/Math.PI);s.power=Math.max(10,Math.min(100,Math.round(d/PULL)));aim(course,s);
      };
      // Letting go close to where the pull began cancels the stroke.
      const release=fire=>{const was=pull;pull=null;svg.classList.remove('is-pulling');aim(course,s,false);if(fire&&was?.live)shoot(course,s,api);else if(was){s.angle=was.angle;s.power=was.power}};
      grab.onpointerup=()=>{if(pull)release(true)};
      grab.onpointercancel=()=>{if(pull)release(false)};
      return ()=>{pull=null};
    }});
  const side=matchMedia('(min-width:760px)'),flip=()=>{if(!rolling&&!pull)redraw()};
  side.addEventListener('change',flip);
  return ()=>{side.removeEventListener('change',flip);cancelAnimationFrame(frame);rolling=false;stop()};
}
