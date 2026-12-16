// Sun and Moon, third edition: the same rules on three boards. Easy needs only the plain rules, Hard is 8 × 8.
import {dailySample} from './daily-core.js';
import {generateTango,validateTango} from './daily-extra-b.js';
import {mountKit,btn} from './daily-kit.js?v=20261217a';
const lines=n=>[...Array(n).keys()].flatMap(i=>[[...Array(n).keys()].map(j=>i*n+j),[...Array(n).keys()].map(j=>j*n+i)]);
const LINES={6:lines(6),8:lines(8)};
const ROWS=Object.fromEntries([6,8].map(n=>[n,Array.from({length:2**n},(_,b)=>Array.from({length:n},(_,i)=>b>>i&1)).filter(r=>r.reduce((a,b)=>a+b)===n/2&&r.every((x,i)=>i<2||x!==r[i-1]||x!==r[i-2]))]));
/** Fills what follows from the plain rules: pairs, gaps, full lines and signs. With `deep`, also whatever every possible version of a row shares. */
export function follow(board,deep=false){
  const {size:n,constraints}=board,cells=board.givens.slice();let on=true;
  const put=(i,v)=>{if(cells[i]===null){cells[i]=v;on=true}};
  while(on){
    on=false;
    for(const {a,b,same} of constraints){if(cells[a]!==null)put(b,same?cells[a]:1-cells[a]);if(cells[b]!==null)put(a,same?cells[b]:1-cells[b])}
    for(const line of LINES[n]){
      for(let j=0;j+2<n;j++){const t=line.slice(j,j+3);for(let k=0;k<3;k++){const [x,y]=t.filter((_,q)=>q!==k);if(cells[x]!==null&&cells[x]===cells[y])put(t[k],1-cells[x])}}
      for(const v of [0,1])if(line.filter(i=>cells[i]===v).length===n/2)line.forEach(i=>put(i,1-v));
      if(deep&&!on&&line.some(i=>cells[i]===null)){const signs=constraints.filter(c=>line.includes(c.a)&&line.includes(c.b)).map(c=>[line.indexOf(c.a),line.indexOf(c.b),c.same]),fit=ROWS[n].filter(r=>r.every((v,j)=>cells[line[j]]===null||cells[line[j]]===v)&&signs.every(([a,b,same])=>(r[a]===r[b])===same));if(fit.length)line.forEach((i,j)=>{if(fit.every(r=>r[j]===fit[0][j]))put(i,fit[0][j])})}
    }
  }
  return cells;
}
const pairs=n=>{const out=[];for(let i=0;i<n*n;i++){if(i%n<n-1)out.push([i,i+1]);if(i<n*n-n)out.push([i,i+n])}return out};
function bigSolution(day){
  const n=8,rows=[],sum=Array(n).fill(0);let k=0;
  const build=r=>{if(r===n)return true;for(const row of dailySample(ROWS[n],day,'sunmoon-'+r+'-'+k++,ROWS[n].length)){if(row.some((v,c)=>sum[c]+v>4||sum[c]+v+n-r-1<4||r>1&&v===rows[r-1][c]&&v===rows[r-2][c]))continue;rows.push(row);row.forEach((v,c)=>{sum[c]+=v});if(build(r+1))return true;rows.pop();row.forEach((v,c)=>{sum[c]-=v})}return false};
  build(0);return rows.flat();
}
export function makeSunMoon(day,lang,level){
  if(level==='medium'){
    // The familiar board. Days that would need a guess get one more symbol at a time until they do not.
    const board=generateTango(day);for(let open;(open=follow(board,true).flatMap((v,i)=>v===null?[i]:[])).length;){const [i]=dailySample(open,day,'sunmoon-help-'+open.length,1);board.givens[i]=board.solution[i]}
    return board;
  }
  const size=level==='hard'?8:6,solution=size===8?bigSolution(day):generateTango(day+':easy').solution;
  const constraints=dailySample(pairs(size),day,'sunmoon-signs-'+level,size===8?14:8).map(([a,b])=>({a,b,same:solution[a]===solution[b]}));
  const board={size,solution,givens:solution.slice(),constraints},floor=size===8?0:12;let left=size*size;
  // A symbol is only taken away while the rest of the board still follows without a guess.
  for(const i of dailySample([...Array(size*size).keys()],day,'sunmoon-dig-'+level,size*size)){if(left<=floor)break;board.givens[i]=null;if(follow(board,size===8).includes(null))board.givens[i]=solution[i];else left--}
  return board;
}
export function clashes3(p,cells){
  const bad=new Set(),n=p.size;
  for(const line of LINES[n]){for(const v of [0,1]){const g=line.filter(i=>cells[i]===v);if(g.length>n/2)g.forEach(i=>bad.add(i))}for(let j=2;j<n;j++){const t=line.slice(j-2,j+1);if(cells[t[0]]!==null&&t.every(i=>cells[i]===cells[t[0]]))t.forEach(i=>bad.add(i))}}
  for(const {a,b,same} of p.constraints)if(cells[a]!==null&&cells[b]!==null&&(cells[a]===cells[b])!==same){bad.add(a);bad.add(b)}
  return bad;
}
export const sunInitial=p=>({version:3,status:'playing',moved:false,cells:p.givens.slice(),log:[],clean:true,ask:false});
const settle=(p,s)=>{if(validateTango(p,s.cells)){s.status='won';s.result={display:'',perfect:s.clean}}return s};
export function loadSun(p,raw){
  const s=sunInitial(p),n=p.size**2;if(raw?.version!==3||!Array.isArray(raw.cells)||raw.cells.length!==n||!raw.cells.every((v,i)=>[null,0,1].includes(v)&&(p.givens[i]===null||v===p.givens[i])))return s;
  Object.assign(s,{cells:raw.cells,clean:raw.clean===true,moved:raw.moved===true,log:Array.isArray(raw.log)&&raw.log.every(x=>Array.isArray(x)&&Number.isInteger(x[0])&&p.givens[x[0]]===null&&[null,0,1].includes(x[1]))?raw.log.slice(-200):[]});
  if(raw.status==='lost'){s.status='lost';s.result={display:'',perfect:false};return s}
  return settle(p,s);
}
export function playSun(p,s,act){
  if(s.status!=='playing')return false;const asked=s.ask;s.ask=false;
  if(act==='undo'){const last=s.log.pop();if(!last)return asked;s.cells[last[0]]=last[1];return settle(p,s)&&true}
  if(act==='clear'){if(!s.log.length)return asked;s.cells=p.givens.slice();s.log=[];return true}
  if(act==='reveal'){if(!asked){s.ask=true;return true}s.status='lost';s.moved=true;s.result={display:'',perfect:false};return true}
  const m=/^(c|sun|moon|none)-(\d+)$/.exec(act),i=Number(m?.[2]);if(!m||!(i<p.size**2)||p.givens[i]!==null)return asked;
  const was=s.cells[i],next=m[1]==='c'?was===null?0:was===0?1:null:{sun:0,moon:1,none:null}[m[1]];if(next===was)return asked;
  s.cells[i]=next;s.log.push([i,was]);if(s.log.length>200)s.log.shift();s.moved=true;return settle(p,s)&&true;
}
const T={
 en:{sun:'sun',moon:'moon',empty:'empty',fixed:'given',row:'row',col:'column',same:'same as',diff:'different from',right:'the one on the right',below:'the one below',rules:n=>[`${n/2} suns and ${n/2} moons in every row and column.`,'Never three of the same side by side.','Squares joined by = match. Squares joined by × differ.'],undo:'Undo',clear:'Clear',reveal:'Show the answer',sure:'Tap again to end this board',bad:'The marked squares break a rule.',full:'Something still breaks a rule.',go:'Tap once for a sun, twice for a moon.',won:'Day and night in balance',lost:'This was the answer'},
 tr:{sun:'güneş',moon:'ay',empty:'boş',fixed:'verilmiş',row:'satır',col:'sütun',same:'aynı:',diff:'farklı:',right:'sağındaki',below:'altındaki',rules:n=>[`Her satır ve sütunda ${n/2} güneş, ${n/2} ay olur.`,'Aynı sembolden üçü yan yana gelmez.','= ile bağlı kareler aynı, × ile bağlı kareler farklıdır.'],undo:'Geri al',clear:'Temizle',reveal:'Cevabı göster',sure:'Bu tahtayı bitirmek için tekrar dokun',bad:'İşaretli kareler bir kuralı bozuyor.',full:'Hâlâ bir kural bozuluyor.',go:'Bir dokunuş güneş, iki dokunuş ay.',won:'Gündüz ve gece dengede',lost:'Doğru cevap buydu'}
};
const SUN='<svg viewBox="0 0 32 32" class="sun3" aria-hidden="true"><path d="M16 3v4M16 25v4M3 16h4M25 16h4M6.800 6.800l2.800 2.800M22.400 22.400l2.800 2.800M6.800 25.200l2.800-2.800M22.400 9.600l2.800-2.800"/><circle cx="16" cy="16" r="6.200"/></svg>';
const MOON='<svg viewBox="0 0 32 32" class="moon3" aria-hidden="true"><path d="M20.500 4.500A12 12 0 1 0 27.500 20 10 10 0 0 1 20.500 4.500z"/></svg>';
export function mountSunMoon3(element){
  let fresh=null;
  return mountKit(element,{id:'tango',levels:['easy','medium','hard'],title:{en:'Sun & Moon',tr:'Güneş ve Ay'},
    help:{en:'Fill the board with suns and moons. Everything follows from three rules.',tr:'Tahtayı güneş ve aylarla doldur. Her kare üç kuraldan çıkar.'},
    key:(day,lang,level)=>`collon-daily-extra-b-v3:${day}:${level}:tango`,make:makeSunMoon,load:loadSun,
    act:(p,s,act)=>{const ok=playSun(p,s,act),m=/-(\d+)$/.exec(act);fresh=ok&&m?Number(m[1]):null;return ok},
    keys:(p,s,e)=>{
      const cell=e.target.closest?.('.sky3 [data-act]');if(!cell)return null;const i=Number(cell.dataset.act.slice(2)),n=p.size,d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n}[e.key];
      if(d){const j=i+d;if(j>=0&&j<n*n&&!(Math.abs(d)===1&&Math.floor(j/n)!==Math.floor(i/n))){e.preventDefault();element.querySelector(`.sky3 [data-act="c-${j}"]`)?.focus()}return null}
      return {1:'sun-'+i,2:'moon-'+i,Delete:'none-'+i,Backspace:'none-'+i}[e.key]||null;
    },
    view:(p,s,l)=>{
      const t=T[l],n=p.size,over=s.status!=='playing',cells=s.status==='lost'?p.solution:s.cells,bad=over?new Set():clashes3(p,cells),full=!cells.includes(null);
      const sign=(i,j)=>p.constraints.find(c=>c.a===i&&c.b===j),name=v=>v===null?t.empty:v?t.moon:t.sun,mark=(c,side)=>c?`<i class="${side} ${c.same?'is-same':''}" aria-hidden="true">${c.same?'=':'×'}</i>`:'';
      return `<div class="sky3-wrap${over?' is-over':''}"><div class="sky3" style="--n:${n}" role="group" ${n===8?'data-dense':''}>${cells.map((v,i)=>{const r=sign(i,i+1),b=sign(i,i+n),fixed=p.givens[i]!==null;return `<button type="button" data-act="c-${i}" ${over||fixed?'aria-disabled="true"':''} class="${fixed?'is-given':''}${v===null?'':v?' is-moon':' is-sun'}${bad.has(i)?' is-bad':''}${fresh===i?' is-new':''}" aria-label="${t.row} ${Math.floor(i/n)+1}, ${t.col} ${i%n+1}: ${name(v)}${fixed?', '+t.fixed:''}${r?`, ${r.same?t.same:t.diff} ${t.right}`:''}${b?`, ${b.same?t.same:t.diff} ${t.below}`:''}">${v===null?'':v?MOON:SUN}${mark(r,'right')}${mark(b,'below')}</button>`}).join('')}</div>
      <div class="sky3-side">${over?`<div class="v3-result ${s.status}" role="status"><strong>${s.status==='won'?t.won:t.lost}</strong></div>`:`<p class="sky3-note${bad.size?' is-bad':''}" role="status">${bad.size?full?t.full:t.bad:t.go}</p>`}<ul>${t.rules(n).map(x=>`<li>${x}</li>`).join('')}</ul>${over?'':`<div class="daily-e-row">${btn('undo',t.undo,{off:!s.log.length})}${btn('clear',t.clear,{off:!s.log.length})}${btn('reveal',s.ask?t.sure:t.reveal)}</div>`}</div></div>`;
    },
    after:()=>{fresh=null;return null}});
}
