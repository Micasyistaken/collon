// Builds the two detail levels of the world map used by Map, Globe and Border Trace.
// Source: Natural Earth 1:10m admin-0 countries (public domain), packed as TopoJSON in world-atlas 2.0.2 (ISC).
// Usage: npm pack world-atlas@2.0.2 && tar -xzf world-atlas-2.0.2.tgz && node scripts/media/build-atlas.mjs package/countries-10m.json
import {readFileSync,writeFileSync} from 'node:fs';
const topo=JSON.parse(readFileSync(process.argv[2],'utf8')),out=new URL('../../dist/assets/',import.meta.url);
const world=JSON.parse(readFileSync(new URL('daily-world.json',out),'utf8')).countries;
const {scale,translate}=topo.transform;
const arcs=topo.arcs.map(arc=>{let x=0,y=0;return arc.map(([dx,dy])=>[(x+=dx)*scale[0]+translate[0],(y+=dy)*scale[1]+translate[1]])});
const off=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],k=Math.cos(p[1]*Math.PI/180),l=dx*dx*k*k+dy*dy,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*dx*k*k+(p[1]-a[1])*dy)/l)):0;return Math.hypot((p[0]-a[0]-t*dx)*k,p[1]-a[1]-t*dy)};
function thin(points,limit){
  const keep=new Set([0,points.length-1]),closed=points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1],todo=[];
  if(closed&&points.length>3){let far=1;points.forEach((p,i)=>{if(Math.hypot(p[0]-points[0][0],p[1]-points[0][1])>Math.hypot(points[far][0]-points[0][0],points[far][1]-points[0][1]))far=i});keep.add(far);todo.push([0,far],[far,points.length-1])}else todo.push([0,points.length-1]);
  while(todo.length){const [a,b]=todo.pop();let far=-1,most=limit;for(let i=a+1;i<b;i++){const d=off(points[i],points[a],points[b]);if(d>most){most=d;far=i}}if(far>0){keep.add(far);todo.push([a,far],[far,b])}}
  return [...keep].sort((a,b)=>a-b).map(i=>points[i]);
}
const ringPoints=ring=>ring.flatMap((n,i)=>{const p=n<0?arcs[~n].slice().reverse():arcs[n];return i?p.slice(1):p});
const area=points=>Math.abs(points.slice(1).reduce((s,p,i)=>s+(p[0]-points[i][0])*(p[1]+points[i][1])/2,0))*Math.cos(points[0][1]*Math.PI/180);
const inside=(x,y,points)=>points.reduce((hit,p,i)=>{const q=points[i?i-1:points.length-1];return (p[1]>y)!==(q[1]>y)&&x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0]?!hit:hit},false);
const shapes=topo.objects.countries.geometries.map(g=>({name:g.properties.name,rings:(g.type==='Polygon'?[g.arcs]:g.type==='MultiPolygon'?g.arcs:[]).flat().map(ring=>({ring,points:ringPoints(ring)})).map(r=>({...r,size:area(r.points)})).sort((a,b)=>b.size-a.size)})).filter(s=>s.rings.length);
for(const c of world){
  const holds=s=>s.rings.reduce((hit,r)=>inside(c.lon,c.lat,r.points)?!hit:hit,false);
  const hit=shapes.find(s=>s.name===c.name)||shapes.find(holds);if(!hit||hit.code)throw Error('No single shape for '+c.code+' '+c.name+(hit?' / '+hit.name+' '+hit.code:''));
  hit.code=c.code;if(hit.name!==c.name)console.log(c.code,c.name,'→',hit.name);
}
for(const [file,limit,unit,least] of [['daily-atlas.json',.09,100,.05],['daily-atlas-detail.json',.016,500,.0012]]){
  const used=new Map(),list=[],pack=n=>{const i=n<0?~n:n;if(!used.has(i))used.set(i,used.size);return n<0?~used.get(i):used.get(i)};
  const countries=shapes.map(s=>[s.code||'',s.rings.filter((r,i)=>i===0||r.size>=least).map(r=>r.ring.map(pack))]);
  for(const i of used.keys()){let x=0,y=0;const line=[];for(const p of thin(arcs[i],limit)){const u=Math.round(p[0]*unit),v=Math.round(p[1]*unit);if(line.length&&u===x&&v===y)continue;line.push(u-x,v-y);x=u;y=v}list.push(line)}
  const text=JSON.stringify({source:'https://www.naturalearthdata.com/ (admin-0 countries 1:10m, v4.1, via world-atlas 2.0.2)',license:'Public domain',unit,arcs:list,countries});
  writeFileSync(new URL(file,out),text);console.log(file,text.length,'bytes',list.reduce((n,a)=>n+a.length/2,0),'points',countries.length);
}
