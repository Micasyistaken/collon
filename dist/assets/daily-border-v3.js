// Border Trace, third edition: the pair comes from the daily deck, the land from Natural Earth 1:10m.
// Both countries are one piece of land until the game ends; neighbours keep their borders as a guide.
const W=700,H=360;
function unpack(atlas){
  return atlas.points??=atlas.arcs.map(packed=>{const line=[];for(let i=0,x=0,y=0;i<packed.length;i+=2)line.push([(x+=packed[i])/atlas.unit,(y+=packed[i+1])/atlas.unit]);return line});
}
const ids=shape=>new Set(shape[1].flat().map(r=>r<0?~r:r));
const gap=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)};
export function detailBorder(atlas,codeA,codeB){
  const arcs=unpack(atlas),find=code=>atlas.countries.find(c=>c[0]===code),a=find(codeA),b=find(codeB),ofB=ids(b),shared=[...ids(a)].filter(i=>ofB.has(i));
  if(!shared.length)return null;
  const points=shared.flatMap(i=>arcs[i]),span=k=>[Math.min(...points.map(p=>p[k])),Math.max(...points.map(p=>p[k]))],[x0,x1]=span(0),[y0,y1]=span(1),mid=[(x0+x1)/2,(y0+y1)/2],flat=Math.cos(mid[1]*Math.PI/180);
  const scale=Math.min(400/Math.max(1.2,(x1-x0)*flat),215/Math.max(.9,y1-y0)),project=p=>[W/2+(p[0]-mid[0])*flat*scale,H/2-(p[1]-mid[1])*scale],near=40/scale,view=[mid[0]-W/2/scale/flat-near,mid[0]+W/2/scale/flat+near,mid[1]-H/2/scale-near,mid[1]+H/2/scale+near];
  const edge=p=>[Math.max(-60,Math.min(W+60,p[0])),Math.max(-60,Math.min(H+60,p[1]))],text=list=>{let out='',last='';list.forEach((p,i)=>{const q=edge(p).map(v=>+v.toFixed(1)).join(' ');if(q!==last)out+=(i?'L':'M')+q;last=q});return out};
  const ring=r=>r.flatMap((n,i)=>{const line=n<0?arcs[~n].slice().reverse():arcs[n];return i?line.slice(1):line});
  const inView=line=>{let l=999,r=-999,d=999,u=-999;for(const [x,y] of line){l=Math.min(l,x);r=Math.max(r,x);d=Math.min(d,y);u=Math.max(u,y)}return r>view[0]&&l<view[1]&&u>view[2]&&d<view[3]};
  const lands=[],edges=new Set();
  for(const shape of atlas.countries){
    const rings=shape[1].map(r=>({r,line:ring(r)})).filter(x=>inView(x.line));if(!rings.length)continue;
    const lines=rings.map(x=>x.line.map(project)),own=shape===a||shape===b;
    // The name goes to the roomiest spot of the visible land.
    let spot=null,room=0;
    for(let x=34;x<W-30;x+=22)for(let y=24;y<H-14;y+=18){
      let hit=false,free=Math.min((x+10)*.6,(W-x+10)*.6,y+8,H-y+8);
      for(const line of lines)for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i];if((p[1]>y)!==(q[1]>y)&&x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0])hit=!hit;if(free>room&&Math.min(Math.abs(p[0]-x),Math.abs(p[1]-y))<free)free=Math.min(free,gap([x,y],p,q))}
      if(hit&&free>room){room=free;spot=[x,y]}
    }
    lands.push({code:shape[0],own,path:lines.map(l=>text(l)+'Z').join(''),spot,room});
    for(const x of rings)for(const n of x.r)edges.add(n<0?~n:n);
  }
  const secret=new Set(shared),target=shared.flatMap(i=>{const line=arcs[i].map(project);return line.slice(1).map((p,k)=>[line[k],p])});
  const owners=new Map();for(const shape of atlas.countries)for(const i of ids(shape))owners.set(i,(owners.get(i)||0)+1);
  const draw=keep=>[...edges].filter(i=>!secret.has(i)&&inView(arcs[i])&&(owners.get(i)>1)===keep).map(i=>text(arcs[i].map(project))).join('');
  return {lands,target,hidden:shared.map(i=>text(arcs[i].map(project))).join(''),borders:draw(true),coasts:draw(false)};
}
const PEN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16.5 3.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L9 19zM14 6l4 4"/></svg>',RUBBER='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 19.5l-5-5a1.8 1.8 0 0 1 0-2.5l8-8a1.8 1.8 0 0 1 2.5 0l6 6a1.8 1.8 0 0 1 0 2.5l-7 7zM8 8l8 8M8.500 19.500h12"/></svg>';
/** The whole panel. `x` carries what the shared Border Trace code already keeps. */
export function borderPanel(p,x){
  const {tr,done,esc,name}=x,label=(land,big)=>land.spot&&land.code&&(big||land.room>17)?`<text x="${land.spot[0]}" y="${land.spot[1]}" class="${big?'is-pair':''}">${esc(name({code:land.code}))}</text>`:'';
  const tool=(action,text,icon,on)=>`<button type="button" data-action="${action}" aria-pressed="${on}" aria-label="${text}" title="${text}">${icon}</button>`;
  return `<section class="daily-c-panel trace3"><div class="trace3-bar"><strong>${esc(name(p.a))} – ${esc(name(p.b))}</strong><span>${x.left}</span></div>
  <div class="trace3-map"><svg class="daily-c-border-map" viewBox="0 0 ${W} ${H}" role="${done?'img':'application'}" tabindex="${done?-1:0}" aria-label="${esc(x.help)}"><rect width="${W}" height="${H}" class="t-sea"/>${p.lands.filter(l=>!l.own).map(l=>`<path d="${l.path}" class="t-land"/>`).join('')}${p.lands.filter(l=>l.own).map(l=>`<path d="${l.path}" class="t-pair"/>`).join('')}<path d="${p.hidden}" class="t-cover"/><path d="${p.coasts}" class="t-coast"/><path d="${p.borders}" class="t-border"/>${p.lands.map(l=>label(l,l.own)).join('')}${done?`<path d="${p.hidden}" class="t-answer"/>`:''}${x.markers}<path class="daily-c-border-stroke" d="${x.stroke}"/><circle class="daily-c-border-cursor" cx="${x.cursor.x}" cy="${x.cursor.y}" r="5"/></svg></div>
  ${done?`<p class="trace3-key"><span><i class="yours"></i>${tr?'Senin çizgin':'Your line'}</span><span><i class="real"></i>${tr?'Gerçek sınır':'Real border'}</span></p>${x.result}`:`<div class="trace3-tools"><div role="group" aria-label="${tr?'Çizim aracı':'Drawing tool'}">${tool('pen',tr?'Kalem':'Pen',PEN,!x.erase)}${tool('eraser',tr?'Silgi':'Eraser',RUBBER,x.erase)}</div><button class="btn out" type="button" data-action="border-reset">${x.reset}</button><button class="btn pri" type="button" data-action="border-submit">${x.submit}</button></div>`}${x.notice}<p class="atlas-credit">${tr?'Harita verisi':'Map data'}: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a></p></section>`;
}
