import {oldEdition} from './daily-switch.js';
const limits={chain:5,map:5,moreless:10,perception:5,estimate:3,jar:5,'food-duel':10};
const iso=n=>new Date(n*86400000).toISOString().slice(0,10);
const terminalArrays={
  path:['path',1,25],tango:['cells',36],queens:['marks',36],gradient:['order',9,11],
  history:['order',6],mix:['guesses',1,6],'one-up':['cells',16],'food-atlas':['answers',3,5],
  ladder:['path',2,60],'mini-sudoku':['cells',36],merge:['tiles',16],weave:['letters',25,49],
  patches:['patches',6,8],domino:['placements',8],captures:['board',16],lawn:['path',1,100000],
  mines:['visible',0,33],orbs:['matches',4],wend:['used',16],nodes:['faces',8],
  districts:['assigned',16],animals:['guesses',1,12],morse:['guesses',1,21]
};
export function outcome(id,s,level){
  if(!s||typeof s!=='object')return null;
  // Third-edition games store their own checked result.
  if(s.version===3){
    const r=s.result;
    if(!['won','lost','completed'].includes(s.status)||!r||typeof r.display!=='string'||!/^(?:\d{1,5}\/[1-9]\d{0,4})?$/.test(r.display)||r.display&&parseInt(r.display)>Number(r.display.split('/')[1]))return null;
    return {status:s.status,display:r.display,perfect:r.perfect===true,...(typeof r.marks==='string'&&/^[◆◈· ]{1,40}$/.test(r.marks)?{marks:r.marks}:{})};
  }
  if(id==='flag'&&Array.isArray(s.flags)){
    if(s.flags.length!==2||!s.flags.every(n=>Number.isInteger(n)&&n>=0&&n<=9)||!['won','lost'].includes(s.status)||!Array.isArray(s.guesses)||!s.guesses.length||s.guesses.length>9)return null;
    const results=[...s.flags,s.status==='won'?s.guesses.length:0];
    const score=results.filter(Boolean).length;
    return {status:score===3?'won':'lost',display:score+'/3',marks:results.map(x=>x?'◆':'·').join(' '),perfect:results.every(x=>x===1)};
  }
  const n=Object.hasOwn(limits,id)&&(id==='food-duel'&&s.version===2?5:limits[id]);
  if(n){
    const rows=id==='moreless'?s.answers:s.results;
    if(s.round!==n||!Array.isArray(rows)||rows.length!==n)return null;
    const field=['moreless','food-duel'].includes(id)?'correct':id==='estimate'?'ratio':'points';
    const ceiling=['map','chain'].includes(id)?1000:100;
    if(!rows.every(r=>r&&(field==='correct'?typeof r.correct==='boolean':Number.isFinite(r[field])&&r[field]>=0&&(field==='ratio'?r.ratio>=1:r[field]<=ceiling))))return null;
    const total=rows.reduce((a,r)=>a+Number(r[field]),0);
    const marks=rows.map(r=>{
      if(field==='correct')return r.correct?'◆':'·';
      if(field==='ratio')return r.ratio===1?'◆':r.ratio<=1.25?'◈':'·';
      return r.points===ceiling?'◆':r.points>=ceiling/2?'◈':'·';
    }).join(' ');
    return {status:'completed',marks,display:field==='correct'?total+'/'+n:field==='ratio'?(total>n&&total/n<1.005?'≈1.00×':(total/n).toFixed(2)+'×'):['map','chain'].includes(id)?total+'/5000':Math.round(total/n)+'/100',perfect:field==='correct'?total===n:field==='ratio'?rows.every(r=>r.ratio===1):total===n*ceiling};
  }
  if(id==='animals'&&s.version===2){
    if(s.status!=='completed'||!Array.isArray(s.answers)||s.answers.length!==6||!Number.isInteger(s.score)||s.score<0||s.score>6)return null;
    return {status:'completed',display:s.score+'/6',perfect:s.score===6};
  }
  if(!['won','lost'].includes(s.status)||Object.keys(s).length<2)return null;
  const shape=terminalArrays[id];
  if(shape){
    const [field,min,max=min]=shape;
    if(!Array.isArray(s[field])||s[field].length<min||s[field].length>max)return null;
  }
  const within=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
  if(id==='putt'&&s.version===2){
    if(!Array.isArray(s.strokes)||s.strokes.length!==3||!s.strokes.every(v=>within(v,1,6)))return null;
    return {status:s.status,display:s.strokes.reduce((a,b)=>a+b,0)+'/18',perfect:false};
  }
  if(id==='putt'&&!within(s.shots,1,8))return null;
  if(id==='border'&&(!within(s.attempts,1,3)||!within(s.best,0,100)))return null;
  if(id==='enclose'&&!within(s.score,0,49))return null;
  if(id==='trivia-walk'&&(!within(s.round,0,s.total===12?12:9)||!within(s.misses,0,3)||(s.status==='won'?s.round!==(s.total===12?12:9):s.misses!==3)))return null;
  if(id==='revealed'&&(!within(s.score,0,100)||!within(s.attempts,1,4)))return null;
  if(id==='mystery'&&(!within(s.attempts,0,3)||!s.person||!s.weapon||!s.room))return null;
  if(id==='gradient'&&![9,11].includes(s.order.length))return null;
  if(id==='food-atlas'&&(![3,5].includes(s.round)||s.answers.length!==s.round))return null;
  if(id==='rng'&&s.roll===null){
    const n=s.guesses?.length;
    if(!Array.isArray(s.guesses)||!within(n,1,17)||!s.guesses.every(g=>typeof g==='string'&&/^[1-9]\d{0,4}$/.test(g))||new Set(s.guesses).size!==n)return null;
    if(s.status==='won'?s.score!==18-n:n!==17||s.score!==0)return null;
    return {status:s.status,display:n+'/17',perfect:false};
  }
  if(id==='rng'&&(!Number.isInteger(s.roll)||s.roll<1||s.roll>99999))return null;
  if(id==='magnitude'&&(s.round!==5||!Number.isInteger(s.score)||s.score<0||s.score>500))return null;
  if(id==='five'&&(!Array.isArray(s.guesses)||s.guesses.some(w=>typeof w!=='string'||!/^\p{L}{5}$/u.test(w))))return null;
  if(['five','flag','globe'].includes(id)&&(!Array.isArray(s.guesses)||!s.guesses.length||!s.guesses.every(g=>typeof g==='string')||(id!=='globe'&&s.guesses.length>6)))return null;
  const metrics={
    five:[s.guesses?.length,6],flag:[s.guesses?.length,6],magnitude:[s.score,500],'food-atlas':[s.score,s.round],
    'trivia-walk':[Math.max(0,Math.min(s.total===12?12:9,s.round+(s.answered!==null?1:0))-s.misses),s.total===12?12:9],
    revealed:[s.score,100],border:[s.best,100],mines:[s.visible?.length-(s.status==='lost'?1:0),level==='easy'?32:level==='hard'?28:30],
    weave:[s.swaps,s.letters?.length===49?24:15],putt:[s.shots,8],mix:[s.guesses?.length,6],morse:[s.guesses?.length,s.limit===8?8:21],
    gradient:[s.lives,3],mystery:[Math.min(3,s.attempts+1),3],history:[s.checks,3]
  };
  const [value,max]=metrics[id]||[];
  const display=Number.isInteger(value)&&value>=0&&value<=max?value+'/'+max:'';
  return {status:s.status,display,perfect:['magnitude','trivia-walk','revealed','border','food-atlas'].includes(id)&&value===max};
}
export function summary(rows,day,size){
  const days=new Map(),counts=new Map();
  for(const [date,id] of rows){
    if(!/^\d{4}-\d\d-\d\d$/.test(date)||date>day||!Number.isFinite(Date.parse(date)))continue;
    const num=Date.parse(date)/86400000;
    if(iso(num)!==date)continue;
    if(!days.has(num))days.set(num,new Set());
    if(days.get(num).has(id))continue;
    days.get(num).add(id);
    counts.set(id,(counts.get(id)||0)+1);
  }
  const today=Date.parse(day)/86400000;
  let best=0,run=0,prev=-2;
  for(const d of [...days.keys()].sort((a,b)=>a-b)){
    run=d===prev+1?run+1:1;best=Math.max(best,run);prev=d;
  }
  return {today:days.get(today)||new Set(),total:[...counts.values()].reduce((a,b)=>a+b,0),variety:counts.size,streak:prev>=today-1?run:0,best,full:[...days.values()].some(s=>s.size===size),days,counts};
}
export function priorBest(id,history){
  if(id==='rng')history=history.filter(r=>typeof r?.display==='string'&&r.display.endsWith('/17'));
  // A new edition with another scale is not compared with the scores of the old one.
  const scale={'food-duel':'/5',jar:'/5',morse:'/4',gradient:'/16',mix:id==='mix'&&history.some(r=>r?.display?.endsWith('/500'))?'/500':'/300'}[id];
  if(scale&&history.some(r=>r?.display?.endsWith(scale)))history=history.filter(r=>r?.display?.endsWith(scale));
  const lower=['rng','five','flag','weave','putt','mix','morse','mystery','history'].includes(id)&&!(id==='mix'&&history.some(r=>r?.display?.endsWith(scale)));
  if(!lower&&!['map','chain','moreless','population','food-duel','magnitude','trivia-walk','revealed','border','perception','jar','animals','mix','time','tempo'].includes(id))return '';
  const scores=history.filter(r=>r&&typeof r.display==='string'&&(!lower||r.status==='won')&&/^\d{1,4}\/[1-9]\d{0,3}$/.test(r.display)&&parseInt(r.display)<=Number(r.display.split('/')[1]));
  return scores.sort((a,b)=>(parseInt(a.display)-parseInt(b.display))*(lower?1:-1))[0]?.display||'';
}
export function improves(id,old,result){
 if(old?.version!==1||!['won','lost','completed'].includes(old.status))return true;
 if(old.perfect===true)return false;
 if(result.perfect===true||old.status==='lost'&&result.status==='won')return true;
 const better=priorBest(id,[old,result]);
 return !!better&&better===result.display&&better!==old.display;
}
export function readLedger(storage,modes,day,lang,selected,level){
  const ids=new Set(modes.map(m=>m.id)),rows=[],active=new Set(),current=new Map();
  let perfect=false;
  const history=[];
  const keys=typeof storage.keys==='function'?storage.keys():Array.from({length:storage.length},(_,i)=>storage.key(i));
  for(const key of keys){
    const match=/^(collon-daily-(?:extra-b-|[acde]-|moreless-)?v[123]|collon-finish-v1):(\d{4}-\d\d-\d\d):(?:(?:(tr|en)-)?(tr|en|shared|geo|easy|medium|hard):)?([a-z-]+)$/.exec(key);
    if(!match)continue;
    const [,prefix,date,tongue,locale,id]=match;
    if(!ids.has(id)||date>day||!Number.isFinite(Date.parse(date))||iso(Date.parse(date)/86400000)!==date)continue;
    let s;
    try{s=JSON.parse(storage.getItem(key))}catch{continue}
    const saved=prefix==='collon-finish-v1';
    const result=saved?(['won','lost','completed'].includes(s?.status)&&s.version===1?s:null):outcome(id,s,locale);
    if(result){rows.push([date,id]);perfect ||= result.perfect===true}
    if(result&&date<day&&id===selected)history.push(result);
    if(saved||date!==day||tongue&&tongue!==lang||(['tr','en'].includes(locale)&&locale!==lang))continue;
    if(level&&selected===id&&level!==locale)continue;
    const old=oldEdition(key);
    if(result){if(!old||!current.has(id))current.set(id,result)}
    else if(old)continue;
    else if(s && (s.status==='playing'||s.status==null)){
      if(s.version===3){if(s.moved===true)active.add(id)}
      else if(Object.hasOwn(limits,id)){
        if(Number.isInteger(s.round)&&(s.round>0||s.tries?.length)&&s.round<limits[id])active.add(id);
      }else if(['five','flag','globe','rng','animals','morse'].includes(id)&&s.version!==2){
        if((id==='flag'&&Array.isArray(s.flags)&&s.flags.length)||(s.status==='playing'&&Array.isArray(s.guesses)&&s.guesses.length>0))active.add(id);
      }else if(id==='animals'&&s.version===2){
        if(s.answers?.length)active.add(id);
      }else if(id==='putt'&&s.version===2){
        if(s.strokes?.[0]>0)active.add(id);
      }else if(id==='orbs'){
        if(s.matches?.length||s.route?.length)active.add(id);
      }else if(id==='mines'){
        if(s.visible?.length||s.flags?.length)active.add(id);
      }else if(s.status==='playing'||(Number.isInteger(s.round)&&s.round>0))active.add(id);
    }
  }
  return {...summary(rows,day,ids.size),active,current,perfect,prior:priorBest(selected,history)};
}
