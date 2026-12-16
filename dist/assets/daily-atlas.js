// World map for Map and Globe: a flat Miller view or a turning globe, drawn on a canvas from Natural Earth borders.
// Drag, wheel, pinch and keyboard all move the same small view object, which the game keeps between renders.
const RAD=Math.PI/180,TOP=114.7,FLOOR=-112,calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export const millerY=lat=>1.25*Math.log(Math.tan(Math.PI/4+.4*Math.max(-90,Math.min(90,lat))*RAD))/RAD;
export const millerLat=y=>(2.5*Math.atan(Math.exp(.8*y*RAD))-.625*Math.PI)/RAD;
const wrap=lon=>((lon+180)%360+360)%360-180;
const ARID=new Set('DZ LY EG SA AE OM YE IQ IR JO KW QA BH MR ML NE TD SD EH DJ ER SO TM UZ KZ AF PK MN NA BW AU IL PS SY'.split(' ')),COLD=new Set('CA RU NO SE FI IS EE LV LT BY'.split(' ')),WARM=new Set('BR CO VE GY SR GF EC PE BO CG CD GA CM GQ CF UG ID MY PG PH TH MM LA VN KH LK BN SG CR PA NI HN GT BZ LR SL CI GH NG BJ TG GN MG SB FJ VU'.split(' '));
const climate=code=>code==='AQ'||code==='GL'?'ice':ARID.has(code)?'arid':COLD.has(code)?'cold':WARM.has(code)?'warm':'mild';
const COLORS={
  light:{sea:'#a6d3e8',deep:'#7db9d8',border:'rgba(58,72,56,.62)',coast:'rgba(45,104,134,.75)',plain:'#dde5c6',ice:'#f3f7f9',arid:'#ead9a8',cold:'#b3cdaa',warm:'#95c283',mild:'#bdd49b',ring:'#16242e'},
  dark:{sea:'#24516e',deep:'#173a54',border:'rgba(14,28,30,.75)',coast:'rgba(10,32,46,.85)',plain:'#a9b592',ice:'#d5dee3',arid:'#b9a674',cold:'#7d9c78',warm:'#5f9359',mild:'#89a76c',ring:'#eaf4ff'}
};
const files={};
/** level 0 is the whole world; level 1 the close-up, fetched on the first zoom. */
export function loadAtlas(level=0){
  return files[level]??=fetch(level?'./assets/daily-atlas-detail.json?v=20261217b':'./assets/daily-atlas.json?v=20261217b').then(r=>{if(!r.ok)throw Error('Map data unavailable');return r.json()}).then(prepare).catch(error=>{delete files[level];throw error});
}
/** Turns packed arcs into coordinates, unit vectors and flat paths. */
function prepare(data){
  const arcs=data.arcs.map(packed=>{
    const n=packed.length/2,flat=new Float32Array(n*2),unit=new Float32Array(n*3);let x=0,y=0;
    for(let i=0;i<n;i++){x+=packed[i*2];y+=packed[i*2+1];const lon=x/data.unit,lat=y/data.unit,c=Math.cos(lat*RAD);flat[i*2]=lon;flat[i*2+1]=millerY(lat);unit.set([c*Math.cos(lon*RAD),c*Math.sin(lon*RAD),Math.sin(lat*RAD)],i*3)}
    return {n,flat,unit,used:0};
  });
  const seam=(a,i)=>Math.abs(a.flat[i*2])>179.95&&Math.abs(a.flat[i*2+2])>179.95||a.flat[i*2+1]<-125;
  const shapes=data.countries.map(([code,rings])=>{
    const path=new Path2D(),centre=[0,0,0];
    // Rings that cross the 180th meridian carry on past it; one that goes all the way round is closed below the pole.
    for(const ring of rings){
      let first=null,last=0,turn=0;
      for(const r of ring){const a=arcs[r<0?~r:r];a.used++;for(let k=first===null?0:1;k<a.n;k++){const i=(r<0?a.n-1-k:k)*2,lon=a.flat[i];if(first===null){path.moveTo(lon,-a.flat[i+1]);first=last=lon;continue}if(lon-last>180)turn-=360;else if(last-lon>180)turn+=360;last=lon;path.lineTo(lon+turn,-a.flat[i+1])}}
      if(Math.abs(last+turn-first)>180){path.lineTo(last+turn,140);path.lineTo(first,140)}path.closePath();
    }
    for(const r of rings[0]){const a=arcs[r<0?~r:r];for(let i=0;i<a.n;i++)for(let j=0;j<3;j++)centre[j]+=a.unit[i*3+j]}
    const size=Math.hypot(...centre)||1;centre.forEach((v,j)=>centre[j]=v/size);
    let reach=1;for(const ring of rings)for(const r of ring){const a=arcs[r<0?~r:r];for(let i=0;i<a.n;i+=4)reach=Math.min(reach,a.unit[i*3]*centre[0]+a.unit[i*3+1]*centre[1]+a.unit[i*3+2]*centre[2])}
    return {code,rings,path,centre,reach:Math.acos(Math.max(-1,reach))+.03};
  });
  const trace=list=>{const path=new Path2D();for(const a of list)for(let i=0,pen=false;i<a.n-1;i++){if(seam(a,i)||Math.abs(a.flat[i*2+2]-a.flat[i*2])>180){pen=false;continue}if(!pen)path.moveTo(a.flat[i*2],-a.flat[i*2+1]);path.lineTo(a.flat[i*2+2],-a.flat[i*2+3]);pen=true}return path};
  const borders=arcs.filter(a=>a.used>1),coasts=arcs.filter(a=>a.used<2);
  return {arcs,shapes,borders,coasts,borderPath:trace(borders),coastPath:trace(coasts),seam};
}
/** Great circle between two places, as [lon,lat] steps. */
export function greatCircle(a,b,steps=48){
  const v=p=>[Math.cos(p.lat*RAD)*Math.cos(p.lon*RAD),Math.cos(p.lat*RAD)*Math.sin(p.lon*RAD),Math.sin(p.lat*RAD)],p=v(a),q=v(b),w=Math.acos(Math.max(-1,Math.min(1,p[0]*q[0]+p[1]*q[1]+p[2]*q[2])));
  if(w<1e-6||Math.PI-w<1e-6)return [[a.lon,a.lat],[b.lon,b.lat]];
  return Array.from({length:steps+1},(_,i)=>{const s=Math.sin((1-i/steps)*w)/Math.sin(w),t=Math.sin(i/steps*w)/Math.sin(w),r=p.map((n,j)=>n*s+q[j]*t);return [Math.atan2(r[1],r[0])/RAD,Math.asin(Math.max(-1,Math.min(1,r[2])))/RAD]});
}
/** Radius the globe is lit to: its own edge while that is in view, then the edge of the round window, so a close-up stays a ball. */
export const litRadius=(R,W,H)=>Math.min(R,Math.min(W,H)/2);
export const newView=(lon=12,lat=24)=>({lon,lat,k:0});
/**
 * frame: the .atlas element. scene: {kind,paint:{code:color},plain,marks:[{lon,lat,type}],line:[a,b]}.
 * view: {lon,lat,k}, changed in place. onPick(point) makes a tap place a pin. Returns {draw,fly,zoom,destroy}.
 */
export function mountAtlas(frame,{atlas,view,scene,label,tr,onPick}){
  const globe=scene.kind==='globe',icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  frame.innerHTML=`<canvas class="daily-world" tabindex="0" role="${onPick?'application':'img'}" aria-label="${label}"></canvas><div class="atlas-tools"><button type="button" data-zoom="in" aria-label="${tr?'Yakınlaştır':'Zoom in'}">${icon('M12 5v14M5 12h14')}</button><button type="button" data-zoom="out" aria-label="${tr?'Uzaklaştır':'Zoom out'}">${icon('M5 12h14')}</button><button type="button" data-zoom="all" aria-label="${tr?'Bütün dünya':'Whole world'}">${icon('M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4')}</button></div>`;
  const canvas=frame.firstChild,ctx=canvas.getContext('2d');let data=atlas,W=0,H=0,ratio=1,queued=0,flight=0,gone=false;
  const fit=()=>globe?Math.min(W,H)/2*.95:W/360;
  const floor=()=>globe?1:1,start=()=>globe?1:Math.max(1,H/(W/360*(TOP-millerY(-58))));
  const scale=()=>fit()*view.k;
  function tidy(){
    if(!W)return;
    view.k=Math.max(floor(),Math.min(globe?14:26,view.k));view.lon=wrap(view.lon);
    if(globe)view.lat=Math.max(-88,Math.min(88,view.lat));
    else{const half=H/2/scale(),y=millerY(view.lat),top=TOP-half,low=FLOOR+half;view.lat=millerLat(top<low?(TOP+millerY(-58))/2:Math.max(low,Math.min(top,y)))}
    if(view.k>2.4&&data===atlas)loadAtlas(1).then(d=>{if(!gone&&data===atlas){data=d;draw()}}).catch(()=>{});
  }
  // Screen position of a place, or null on the far side of the globe.
  function at(lon,lat){
    if(!globe){const s=scale();let dx=lon-view.lon;dx-=Math.round(dx/360)*360;return [W/2+dx*s,H/2-(millerY(lat)-millerY(view.lat))*s]}
    const d=(lon-view.lon)*RAD,f=lat*RAD,c=view.lat*RAD,z=Math.sin(c)*Math.sin(f)+Math.cos(c)*Math.cos(f)*Math.cos(d);
    return z<0?null:[W/2+scale()*Math.cos(f)*Math.sin(d),H/2-scale()*(Math.cos(c)*Math.sin(f)-Math.sin(c)*Math.cos(f)*Math.cos(d))];
  }
  function place(x,y){
    if(!globe){const s=scale();return {lon:wrap(view.lon+(x-W/2)/s),lat:Math.max(-90,Math.min(90,millerLat(millerY(view.lat)-(y-H/2)/s)))}}
    const u=(x-W/2)/scale(),v=(H/2-y)/scale(),r=Math.hypot(u,v);if(r>1)return null;
    const z=Math.sqrt(1-r*r),c=view.lat*RAD;return {lon:wrap(view.lon+Math.atan2(u,z*Math.cos(c)-v*Math.sin(c))/RAD),lat:Math.asin(z*Math.sin(c)+v*Math.cos(c))/RAD};
  }
  const tone=(shape,palette)=>scene.paint?.[shape.code]||(scene.plain?palette.plain:palette[climate(shape.code)]);
  function drawFlat(palette){
    const s=scale(),y=millerY(view.lat);ctx.fillStyle=palette.sea;ctx.fillRect(0,0,W,H);
    for(const turn of [-360,0,360]){
      const x=W/2+(turn-view.lon)*s;if(x+540*s<0||x-540*s>W)continue;
      ctx.save();ctx.translate(x,H/2+y*s);ctx.scale(s,s);ctx.lineJoin='round';
      for(const shape of data.shapes){ctx.fillStyle=tone(shape,palette);ctx.fill(shape.path,'evenodd')}
      ctx.lineWidth=.7/s;ctx.strokeStyle=palette.coast;ctx.stroke(data.coastPath);ctx.lineWidth=(view.k>4?1.1:.8)/s;ctx.strokeStyle=palette.border;ctx.stroke(data.borderPath);
      ctx.restore();
    }
  }
  function drawGlobe(palette){
    const R=scale(),L=litRadius(R,W,H),cx=W/2,cy=H/2,cl=Math.cos(view.lon*RAD),sl=Math.sin(view.lon*RAD),cp=Math.cos(view.lat*RAD),sp=Math.sin(view.lat*RAD);
    const front=[cp*cl,cp*sl,sp],seen=Math.hypot(W,H)/2>=R?Math.PI/2:Math.asin(Math.hypot(W,H)/2/R);
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,L,0,7);ctx.clip();
    const sea=ctx.createRadialGradient(cx-L*.35,cy-L*.4,L*.1,cx,cy,L);sea.addColorStop(0,palette.sea);sea.addColorStop(1,palette.deep);ctx.fillStyle=sea;ctx.fillRect(0,0,W,H);
    for(const a of data.arcs)a.ready=false;
    const project=a=>{
      if(a.ready)return;a.ready=true;a.xy??=new Float32Array(a.n*2);a.z??=new Float32Array(a.n);
      for(let i=0;i<a.n;i++){
        const vx=a.unit[i*3],vy=a.unit[i*3+1],vz=a.unit[i*3+2],f=vx*cl+vy*sl,x=vy*cl-vx*sl,y=cp*vz-sp*f,z=sp*vz+cp*f;a.z[i]=z;
        // Points behind the horizon are pushed straight out, so half-hidden countries still fill cleanly inside the disc.
        const out=z<0?3/(Math.hypot(x,y)||1):1;a.xy[i*2]=cx+x*out*R;a.xy[i*2+1]=cy-y*out*R;
      }
    };
    const shown=data.shapes.filter(s=>Math.acos(Math.max(-1,Math.min(1,s.centre[0]*front[0]+s.centre[1]*front[1]+s.centre[2]*front[2])))<seen+s.reach),lines=new Set();
    for(const shape of shown){
      ctx.beginPath();
      for(const ring of shape.rings){
        let visible=false;for(const r of ring){const a=data.arcs[r<0?~r:r];project(a);if(!visible)for(let i=0;i<a.n;i++)if(a.z[i]>=0){visible=true;break}}
        if(!visible)continue;let first=true;
        for(const r of ring){const a=data.arcs[r<0?~r:r];lines.add(a);for(let k=first?0:1;k<a.n;k++){const i=(r<0?a.n-1-k:k)*2;if(first){ctx.moveTo(a.xy[i],a.xy[i+1]);first=false}else ctx.lineTo(a.xy[i],a.xy[i+1])}}
        ctx.closePath();
      }
      ctx.fillStyle=tone(shape,palette);ctx.fill('evenodd');
    }
    for(const border of [false,true]){
      ctx.beginPath();for(const a of lines)if(a.used>1===border)for(let i=0,pen=false;i<a.n-1;i++){if(a.z[i]<0||a.z[i+1]<0||data.seam(a,i)){pen=false;continue}if(!pen)ctx.moveTo(a.xy[i*2],a.xy[i*2+1]);ctx.lineTo(a.xy[i*2+2],a.xy[i*2+3]);pen=true}
      ctx.lineJoin='round';ctx.lineWidth=border?.9:.7;ctx.strokeStyle=border?palette.border:palette.coast;ctx.stroke();
    }
    const shade=ctx.createRadialGradient(cx-L*.25,cy-L*.3,L*.55,cx,cy,L);shade.addColorStop(0,'rgba(8,24,40,0)');shade.addColorStop(1,'rgba(8,24,40,.3)');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
    // The surface turns away at the limb; the middle stays clear so heat colours keep their exact tone.
    const limb=ctx.createRadialGradient(cx,cy,L*.72,cx,cy,L);for(const [at,dark] of [[0,0],[.45,.05],[.75,.14],[1,.3]])limb.addColorStop(at,`rgba(8,24,40,${dark})`);ctx.fillStyle=limb;ctx.fillRect(0,0,W,H);
    ctx.restore();ctx.beginPath();ctx.arc(cx,cy,L-.75,0,7);ctx.lineWidth=1.5;ctx.strokeStyle=palette.coast;ctx.stroke();
  }
  function drawMarks(palette){
    if(scene.line){
      ctx.beginPath();let last=null;for(const [lon,lat] of greatCircle(...scene.line)){const p=at(lon,lat);if(!p){last=null;continue}if(!last||Math.abs(p[0]-last[0])>W*.6)ctx.moveTo(...p);else ctx.lineTo(...p);last=p}
      ctx.lineCap='round';ctx.lineWidth=5;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.stroke();ctx.lineWidth=2.5;ctx.setLineDash([7,6]);ctx.strokeStyle='#16242e';ctx.stroke();ctx.setLineDash([]);
    }
    for(const m of scene.marks||[]){
      const p=at(m.lon,m.lat);if(!p)continue;const [x,y]=p;
      if(m.type==='pin'){
        ctx.beginPath();ctx.ellipse(x,y+1,6,2.5,0,0,7);ctx.fillStyle='rgba(10,25,35,.4)';ctx.fill();
        ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-3,y-9,x-11,y-13,x-11,y-22);ctx.arc(x,y-22,11,Math.PI,0);ctx.bezierCurveTo(x+11,y-13,x+3,y-9,x,y);ctx.fillStyle='#d7263d';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();ctx.beginPath();ctx.arc(x,y-22,4,0,7);ctx.fillStyle='#fff';ctx.fill();
      }else{
        const r=m.type==='dot'?5:9;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=m.color||'#12a150';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#fff';ctx.stroke();ctx.beginPath();ctx.arc(x,y,r+2,0,7);ctx.lineWidth=1.5;ctx.strokeStyle='#16242e';ctx.stroke();
      }
    }
  }
  function paintNow(){
    queued=0;if(gone||!W)return;const palette=COLORS[document.documentElement.dataset.theme==='dark'?'dark':'light'];
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);(globe?drawGlobe:drawFlat)(palette);drawMarks(palette);
    const all=frame.querySelector('[data-zoom=out]');all.toggleAttribute('disabled',view.k<=floor()+.001);
  }
  function draw(){if(!queued&&!gone){tidy();queued=requestAnimationFrame(paintNow)}}
  const size=new ResizeObserver(()=>{const r=canvas.getBoundingClientRect();if(!r.width||Math.abs(r.width-W)<1&&Math.abs(r.height-H)<1)return;W=r.width;H=r.height;ratio=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);if(!view.k)view.k=start();cancelAnimationFrame(queued);queued=0;tidy();paintNow()});
  size.observe(canvas);
  const theme=new MutationObserver(draw);theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  /** Keeps the place under (x,y) where it is while the scale changes. */
  function zoom(to,x=W/2,y=H/2){
    cancelAnimationFrame(flight);const held=place(x,y);view.k=to;tidy();const now=held&&place(x,y);
    if(now){view.lon+=wrap(held.lon-now.lon);view.lat=globe?view.lat+held.lat-now.lat:millerLat(millerY(view.lat)+millerY(held.lat)-millerY(now.lat))}draw();
  }
  function fly(lon,lat,k=view.k){
    cancelAnimationFrame(flight);const from={lon:view.lon,lat:view.lat,k:view.k||1},turn=wrap(lon-from.lon),began=performance.now();
    if(calm()){Object.assign(view,{lon,lat,k});draw();return}
    const step=now=>{if(gone)return;const t=Math.min(1,Math.max(0,(now-began)/750)),e=t<.5?4*t**3:1-(2-2*t)**3/2;view.lon=from.lon+turn*e;view.lat=from.lat+(lat-from.lat)*e;view.k=from.k+(k-from.k)*e;draw();if(t<1)flight=requestAnimationFrame(step)};
    flight=requestAnimationFrame(step);
  }
  function pan(dx,dy){const s=scale();if(globe){view.lon-=dx/s/RAD/Math.max(.35,Math.cos(view.lat*RAD));view.lat+=dy/s/RAD}else{view.lon-=dx/s;view.lat=millerLat(Math.max(FLOOR,Math.min(TOP,millerY(view.lat)+dy/s)))}draw()}
  // One finger or the left button drags, two fingers pinch; a press that barely moves is a tap.
  const touches=new Map();let moved=0,many=false;
  canvas.onpointerdown=e=>{if(e.button>0)return;cancelAnimationFrame(flight);try{canvas.setPointerCapture(e.pointerId)}catch{}touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===1){moved=0;many=false}else many=true};
  canvas.onpointermove=e=>{
    const last=touches.get(e.pointerId);if(!last)return;const now=[e.clientX,e.clientY],dx=now[0]-last[0],dy=now[1]-last[1];
    if(touches.size===1){moved+=Math.hypot(dx,dy);if(moved<6&&!many){return}frame.classList.add('is-dragging');touches.set(e.pointerId,now);pan(dx,dy);return}
    if(touches.size===2){const other=[...touches].find(([id])=>id!==e.pointerId)[1],gap=p=>Math.hypot(p[0]-other[0],p[1]-other[1]),r=canvas.getBoundingClientRect();touches.set(e.pointerId,now);pan(dx/2,dy/2);zoom(view.k*gap(now)/Math.max(1,gap(last)),(now[0]+other[0])/2-r.left,(now[1]+other[1])/2-r.top)}
  };
  const lift=e=>{const tap=touches.size===1&&!many&&moved<6&&e.type==='pointerup'&&touches.has(e.pointerId);touches.delete(e.pointerId);if(!touches.size)frame.classList.remove('is-dragging');if(tap&&onPick){const r=canvas.getBoundingClientRect(),p=place(e.clientX-r.left,e.clientY-r.top);if(p)onPick(p)}};
  canvas.onpointerup=lift;canvas.onpointercancel=lift;
  canvas.addEventListener('wheel',e=>{e.preventDefault();const r=canvas.getBoundingClientRect();zoom(view.k*Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0022),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  canvas.addEventListener('keydown',e=>{
    if(e.key==='+'||e.key==='='){e.preventDefault();zoom(view.k*1.4)}else if(e.key==='-'){e.preventDefault();zoom(view.k/1.4)}
    else if(!onPick){const d={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];if(d){e.preventDefault();pan(...d)}}
  });
  frame.querySelector('.atlas-tools').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.zoom==='all')fly(view.lon,globe?view.lat:24,start());else{const k=view.k*(b.dataset.zoom==='in'?1.6:1/1.6);fly(view.lon,view.lat,Math.max(floor(),Math.min(globe?14:26,k)))}};
  return {draw,fly,zoom,place,at,view,destroy(){gone=true;cancelAnimationFrame(queued);cancelAnimationFrame(flight);size.disconnect();theme.disconnect()}};
}
