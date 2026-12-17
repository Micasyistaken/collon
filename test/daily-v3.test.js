import test from 'node:test';
import assert from 'node:assert/strict';
import {SIZES,neighbours,makeField,grade,minesInitial,loadMines,playMines} from '../dist/assets/daily-mines-v3.js';
import {makeJar,jarInitial,loadJar,playJar} from '../dist/assets/daily-jar-v3.js';
import {makeGradient,gradientInitial,loadGradient,playGradient,placed,STEPS,CHECKS} from '../dist/assets/daily-gradient-v3.js';
import {loadMorse,guessMorse,canSlow,schedule,SPEEDS} from '../dist/assets/daily-morse-v3.js';
import {readFileSync} from 'node:fs';
import {detailBorder} from '../dist/assets/daily-border-v3.js';
import {makeBorderPuzzle} from '../dist/assets/daily-extra-c.js';
import {heatColor} from '../dist/assets/daily-games.js';
import {millerY,millerLat,greatCircle,litRadius} from '../dist/assets/daily-atlas.js';
import {makeSudoku9,solveSudoku,sudokuInitial,loadSudoku,playSudoku,clashes} from '../dist/assets/daily-sudoku-v3.js';
import {grade as gradeSudoku} from '../scripts/sudoku9/grade.mjs';
import {makePatchwork3,patchInitial,loadPatch,putPiece,playPatch,squares,fits} from '../dist/assets/daily-patchwork-v3.js';
import {makeHistory3,historyInitial,loadHistory,moveEvent,playHistory,famousEvents} from '../dist/assets/daily-history-v3.js';
import {makePieces3,piecesInitial,loadPieces,playPieces,boardAfter} from '../dist/assets/daily-pieces-v3.js';
import {makeMix3,mixInitial,loadMix,playMix,closeness} from '../dist/assets/daily-mix-v3.js';
import {makeSunMoon,sunInitial,loadSun,playSun,follow} from '../dist/assets/daily-sunmoon-v3.js';
import {countTangoSolutions,validateTango} from '../dist/assets/daily-extra-b.js';
import {makeWeave3,weaveInitial,loadWeave,swapLetters,playWeave,locked} from '../dist/assets/daily-weave-v3.js';
import {lexicon} from '../dist/assets/daily-lexicon-v1.js';
import {makeLadder3} from '../dist/assets/daily-ladder-v3.js';
import {oneLetterApart} from '../dist/assets/daily-extra-d-engine.js';
import {weaveBank} from '../dist/assets/daily-weave-v2.js';
import {makeTrivia3,triviaInitial,loadTrivia3,playTrivia} from '../dist/assets/daily-trivia-v3.js';
import {makeScale3,scale3Initial,loadScale3,playScale,boxes} from '../dist/assets/daily-scale-v3.js';
import {shapeOf} from '../dist/assets/daily-scale-shapes.js';
import {scaleItems} from '../dist/assets/daily-scale-data.js';
import {makePerception,perceptionInitial,loadPerception,playPerception,points as seePoints,goal,average} from '../dist/assets/daily-perception-v3.js';
import {makePopular,makePopulation,popularInitial,loadPopular,playPopular,isRight,popularSet,ALL_TIME_START} from '../dist/assets/daily-popular-v3.js';
import {popular} from '../dist/assets/daily-popular.js';
import {popularAll} from '../dist/assets/daily-popular-all-time.js';
import {outcome} from '../dist/assets/daily-records.js';
import {V3_START} from '../dist/assets/daily-kit.js';

const days=Array.from({length:365},(_,n)=>new Date(Date.parse(V3_START)+n*864e5).toISOString().slice(0,10));
const copy=v=>JSON.parse(JSON.stringify(v));

test('mines v3: every level on every day opens wide and never needs a guess',()=>{
  const seen=new Set();
  for(const [d,day] of days.entries())for(const level of Object.keys(SIZES)){
    const {w,h,mines}=SIZES[level],first=(d*37+5)%(w*h),f=makeField(day,level,first);
    assert.equal(f.mines.length,mines);assert.equal(f.counts[first],0);assert.ok(neighbours(w,h)[first].every(i=>!f.mines.includes(i)));
    assert.ok(grade(f,first)>0,`${day} ${level} needs a guess`);seen.add(level+f.mines);
  }
  assert.equal(seen.size,days.length*3);
});
test('mines v3: win, loss, flags and broken saves',()=>{
  const p={day:days[0],level:'easy',...SIZES.easy},s=minesInitial();assert.equal(outcome('mines',s),null);
  playMines(p,s,'c-40');const f=makeField(p.day,'easy',40);
  const mine=f.mines[0];playMines(p,s,'mode');playMines(p,s,'c-'+mine);assert.deepEqual(s.flags,[mine]);playMines(p,s,'c-'+mine);assert.deepEqual(s.flags,[]);playMines(p,s,'mode');
  const lost=copy(s);playMines(p,lost,'c-'+mine);assert.equal(lost.status,'lost');
  for(let i=0;i<81;i++)if(!f.mines.includes(i)&&!s.open.includes(i))playMines(p,s,'c-'+i);
  assert.equal(s.status,'won');assert.ok(outcome('mines',s));assert.equal(loadMines(p,copy(s)).status,'won');
  for(const bad of [null,{},{version:3,open:[99],flags:[],first:99},{version:3,open:[1],flags:[],first:null},{version:2,open:[],flags:[],first:null}])assert.deepEqual(loadMines(p,bad),minesInitial());
});
test('jar v3: full jars, honest references and both answers across a year',()=>{
  let more=0;const seen=new Set();
  for(const day of days){const p=makeJar(day);assert.deepEqual(p,makeJar(day));seen.add(p.rounds.map(r=>r.count+'/'+r.reference).join());
    for(const r of p.rounds){assert.equal(r.balls.length,r.count);assert.equal(r.more,r.count>r.reference);assert.notEqual(r.count,r.reference);assert.ok(r.reference>0);more+=r.more}}
  assert.ok(seen.size>360);assert.ok(Math.abs(more/1825-.5)<.06,'sides are balanced');
  const p=makeJar(days[0]),s=jarInitial();assert.equal(playJar(p,s,'more'),false);
  for(const [i,r] of p.rounds.entries()){playJar(p,s,'show');playJar(p,s,(i===0)!==r.more?'more':'fewer');assert.equal(playJar(p,s,'more'),false);playJar(p,s,'next')}
  assert.equal(outcome('jar',s).display,'4/5');assert.equal(loadJar(p,copy(s)).result.display,'4/5');
  assert.deepEqual(loadJar(p,{version:3,round:4,picks:[]}),jarInitial());assert.deepEqual(loadJar(p,{version:1}),jarInitial());
});
test('gradient v3: ends fixed, tones distinct, shuffle real, checks limited',()=>{
  const seen=new Set();
  for(const day of days){const p=makeGradient(day);assert.equal(p.start[0],0);assert.equal(p.start[STEPS-1],STEPS-1);assert.ok(placed(p.start)<=3);seen.add(JSON.stringify(p));
    const a=p.colors.map(c=>[c.l,c.c*Math.cos(c.h*Math.PI/180),c.c*Math.sin(c.h*Math.PI/180)]);
    for(let i=1;i<STEPS;i++){const d=Math.hypot(...a[i].map((v,k)=>v-a[i-1][k]));assert.ok(d>.018&&d<.04,day+' step '+d)}}
  assert.ok(seen.size>360);
  const p=makeGradient(days[0]),s=gradientInitial(p);
  for(let i=1;i<STEPS-1;i++){const j=s.order.indexOf(i);if(j!==i){playGradient(p,s,'bar-'+i);playGradient(p,s,'bar-'+j)}}
  assert.equal(playGradient(p,s,'bar-0'),false);playGradient(p,s,'check');assert.equal(s.status,'won');assert.equal(loadGradient(p,copy(s)).status,'won');
  const l=gradientInitial(p);for(let i=0;i<CHECKS;i++)playGradient(p,l,'check');assert.equal(l.status,'lost');assert.equal(playGradient(p,l,'check'),false);
  assert.deepEqual(loadGradient(p,{version:3,order:[1,0],checks:0}),gradientInitial(p));
});
test('morse v3: four guesses, one slower step per miss, tampered saves are settled again',()=>{
  const p={word:'SHIP'},s=loadMorse(p,null);assert.equal(canSlow(p,s),false);
  assert.equal(guessMorse(p,s,''),false);guessMorse(p,s,'wolf');assert.equal(canSlow(p,s),true);assert.equal(guessMorse(p,s,'WOLF'),false);
  s.slow=1;assert.equal(canSlow(p,s),false);guessMorse(p,s,'ship');assert.equal(s.status,'won');assert.equal(s.result.display,'2/4');
  assert.equal(loadMorse(p,{...copy(s),guesses:['A','B','C','D'],status:'won'}).status,'lost');assert.equal(loadMorse(p,{version:3,guesses:['A'],slow:9}).slow,1);
  assert.ok(SPEEDS.every((v,i)=>!i||v<SPEEDS[i-1]));const a=schedule('.- -',12),u=.1;assert.deepEqual(a.tones.map(t=>t.map(v=>+v.toFixed(3))),[[0,u],[.2,.3],[.8,.3]]);
});
const asset=name=>JSON.parse(readFileSync(new URL('../dist/assets/'+name,import.meta.url),'utf8'));
test('atlas: every playable country has a shape in both detail levels, on land where its label sits',()=>{
  const world=asset('daily-world.json').countries;
  for(const file of ['daily-atlas.json','daily-atlas-detail.json']){const atlas=asset(file),codes=atlas.countries.map(c=>c[0]).filter(Boolean);assert.equal(new Set(codes).size,codes.length);for(const c of world)assert.ok(codes.includes(c.code),file+' '+c.code);
    for(const [,rings] of atlas.countries)for(const ring of rings)for(const n of ring)assert.ok(atlas.arcs[n<0?~n:n]?.length>=2)}
  for(const lat of [-80,-30,0,45,84])assert.ok(Math.abs(millerLat(millerY(lat))-lat)<1e-6);
  const line=greatCircle({lon:0,lat:0},{lon:90,lat:0});assert.ok(Math.abs(line[24][0]-45)<.01&&Math.abs(line[24][1])<.01);
  assert.equal(new Set([0,900,3000,7000,15000].map(heatColor)).size,5);
});
test('border v3: 365 days of real shared borders that fit the board and stay hidden',()=>{
  const world=asset('daily-world.json').countries,atlas=asset('daily-atlas-detail.json');
  for(const day of days){const p=makeBorderPuzzle(world,day),f=detailBorder(atlas,p.a.code,p.b.code),tag=day+' '+p.a.code+p.b.code;assert.ok(f,tag);
    assert.ok(f.target.flat().every(([x,y])=>x>=100&&x<=600&&y>=50&&y<=310),tag+' fits');assert.equal(f.lands.filter(l=>l.own).length,2,tag);
    assert.ok(!f.borders.includes(f.hidden.slice(0,60)),tag+' hidden');assert.ok(f.lands.filter(l=>l.own).every(l=>l.spot),tag+' names')}
});
test('sudoku 9x9: a year of single-solution grids whose grade is what the level says',()=>{
  const rank={easy:1,medium:2,hard:3},clues={easy:[37,41],medium:[28,33],hard:[21,27]};
  for(const level of Object.keys(rank)){const seen=new Set();for(const day of days){const p=makeSudoku9(day,level),n=p.givens.filter(Boolean).length,tag=day+' '+level;
    assert.equal(solveSudoku(p.givens,2).length,1,tag);assert.equal(gradeSudoku(p.givens),rank[level],tag);assert.ok(n>=clues[level][0]&&n<=clues[level][1],tag+' '+n);assert.equal(clashes(p.solution).size,0);seen.add(p.givens.join(''))}assert.equal(seen.size,365)}
});
test('sudoku 9x9: fixed squares hold, wrong numbers show, notes clear, bad saves restart',()=>{
  const p=makeSudoku9(days[0],'easy'),s=sudokuInitial(p),free=p.givens.findIndex(v=>!v),fixed=p.givens.findIndex(Boolean);
  playSudoku(p,s,'s-'+fixed);assert.equal(playSudoku(p,s,'n-5'),false);assert.equal(outcome('mini-sudoku',s),null);
  for(let i=0;i<81;i++)if(!p.givens[i]){playSudoku(p,s,'s-'+i);playSudoku(p,s,'n-'+p.solution[i])}
  assert.equal(s.status,'won');assert.ok(outcome('mini-sudoku',s));assert.equal(loadSudoku(p,copy(s)).status,'won');assert.equal(playSudoku(p,s,'erase'),false);
  const bad=copy(sudokuInitial(p));bad.cells[fixed]=p.givens[fixed]%9+1;assert.deepEqual(loadSudoku(p,bad),sudokuInitial(p));
  const x=sudokuInitial(p);x.cells[free]=p.givens.find((v,i)=>v&&Math.floor(i/9)===Math.floor(free/9))||1;assert.ok(clashes(x.cells).size>=2||!p.givens.some((v,i)=>v&&Math.floor(i/9)===Math.floor(free/9)));
});
test('patchwork v3: every day can be filled without turning a piece',()=>{
  const seen=new Set();
  for(const day of days){const p=makePatchwork3(day),s=patchInitial(p);assert.equal(p.pieces.length,8);seen.add(JSON.stringify(p));
    for(const [i,x] of p.pieces.entries())assert.ok(putPiece(p,s,i,x.answer),day+' '+i);assert.equal(s.status,'won');assert.equal(new Set([...p.fixed.cells,...p.pieces.flatMap(x=>squares(x.shape,x.answer))]).size,36)}
  assert.equal(seen.size,365);
});
test('patchwork v3: overlaps and overhangs are refused, pieces go back, saves are checked',()=>{
  const p=makePatchwork3(days[0]),s=patchInitial(p);putPiece(p,s,0,p.pieces[0].answer);
  assert.ok(Array.from({length:36},(_,i)=>i).every(at=>!fits(p,s.at,1,at)||squares(p.pieces[1].shape,at).every(c=>!squares(p.pieces[0].shape,p.pieces[0].answer).includes(c)&&!p.fixed.cells.includes(c))));
  assert.equal(squares([[0,0],[0,1],[0,2],[0,3]],3),null);assert.equal(putPiece(p,s,1,35),false);
  assert.ok(putPiece(p,s,0,null));assert.equal(s.at[0],null);assert.equal(putPiece(p,s,0,null),false);assert.equal(playPatch(p,s,'c-3'),false);
  assert.deepEqual(loadPatch(p,{version:3,at:p.pieces.map(()=>0)}),patchInitial(p));assert.deepEqual(loadPatch(p,{version:2}),patchInitial(p));
});
test('history v3: sourced famous events, varied days, no repeats inside a month',()=>{
  for(const e of famousEvents){assert.match(e.id,/^Q\d+$/);assert.match(e.prop,/^P\d+$/);assert.ok(Number.isInteger(e.year)&&e.en&&e.tr);for(const l of ['en','tr'])assert.ok(!e[l].includes(String(Math.abs(e.year))),e[l])}
  const seen=new Set(),last=new Map();let gap=999;
  for(const [d,day] of days.entries()){const p=makeHistory3(day),years=p.events.map(e=>e.year).sort((a,b)=>a-b);assert.equal(new Set(p.events).size,6);assert.ok(years.every((y,i)=>!i||y-years[i-1]>=3),day);assert.ok(p.events.filter(e=>e.kind==='battle').length<=2,day);assert.notDeepEqual(p.start,p.rank);
    for(const e of p.events){if(last.has(e.en))gap=Math.min(gap,d-last.get(e.en));last.set(e.en,d)}seen.add(p.events.map(e=>e.en).sort().join())}
  assert.equal(seen.size,365);assert.ok(gap>=20,'shortest gap '+gap);assert.equal(last.size,famousEvents.length);
});
test('history v3: win, loss and checked saves',()=>{
  const p=makeHistory3(days[0]),s=historyInitial(p);for(let i=0;i<6;i++)moveEvent(s,s.order.indexOf(p.rank[i]),i);playHistory(p,s,'check');assert.equal(s.status,'won');assert.deepEqual(outcome('history',s),{status:'won',display:'1/3',perfect:true});assert.equal(loadHistory(p,copy(s)).status,'won');
  const l=historyInitial(p);for(let i=0;i<3;i++)playHistory(p,l,'check');assert.equal(l.status,'lost');assert.equal(moveEvent(l,0,1),false);assert.deepEqual(loadHistory(p,{version:3,order:[0,0,1,2,3,4],checks:0}),historyInitial(p));
});
test('last piece v3: every day ends with the king alone, hints and saves hold',()=>{
  for(const day of days){const p=makePieces3(day),s=piecesInitial();for(const [a,b] of p.solution){playPieces(p,s,'q-'+a);assert.ok(playPieces(p,s,'q-'+b),day)}assert.equal(s.status,'won');assert.deepEqual(boardAfter(p,s.log).filter(Boolean),['K'],day)}
  const p=makePieces3(days[0]),s=piecesInitial();while(s.status==='playing'){playPieces(p,s,'hint');const [a,b]=s.tip;playPieces(p,s,'q-'+a);playPieces(p,s,'q-'+b)}
  assert.deepEqual(outcome('captures',s),{status:'won',display:'',perfect:false});assert.equal(loadPieces(p,copy(s)).status,'won');assert.equal(loadPieces(p,{version:3,log:[[0,0]]}).log.length,0);
});
test('color mix v3: distinct colors, one extra try, score from the better try',()=>{
  const seen=new Set();for(const day of days){const {targets}=makeMix3(day);seen.add(JSON.stringify(targets));for(let i=0;i<3;i++)for(let j=0;j<i;j++)assert.ok(closeness(targets[i],targets[j])<80,day+' '+closeness(targets[i],targets[j]))}assert.equal(seen.size,365);
  assert.equal(closeness([10,50,50],[10,50,50]),100);assert.ok(closeness([10,90,90],[190,90,90])<35);
  const p=makeMix3(days[0]),s=mixInitial(p);assert.equal(playMix(p,s,'confirm'),false);
  for(let i=0;i<3;i++){playMix(p,s,'show',0);assert.equal(loadMix(p,copy(s),9e9).phase,'pick');playMix(p,s,'hide');s.pick=[(p.targets[i][0]+180)%360,60,60];playMix(p,s,'confirm');assert.equal(s.phase,'judge');playMix(p,s,'again');s.pick=p.targets[i].slice();playMix(p,s,'confirm');assert.equal(s.phase,'shown');assert.equal(playMix(p,s,'again'),false);playMix(p,s,'next')}
  assert.deepEqual(outcome('mix',s),{status:'completed',display:'300/300',perfect:true});assert.equal(loadMix(p,copy(s)).status,'completed');assert.equal(loadMix(p,{version:3,tries:[[[999,0,0]]]}).tries.length,0);
});
test('sun and moon v3: every board has one answer that follows without a guess',()=>{
  for(const level of ['easy','medium','hard']){const seen=new Set();for(const [i,day] of days.entries()){const p=makeSunMoon(day,'en',level);assert.ok(validateTango(p,p.solution),level+day);assert.deepEqual(follow(p,level!=='easy'),p.solution,level+day);if(level!=='hard'&&i%5===0)assert.equal(countTangoSolutions(p,2),1);seen.add(JSON.stringify([p.givens,p.constraints]))}assert.equal(seen.size,365,level)}
  const p=makeSunMoon(days[0],'en','hard'),s=sunInitial(p);assert.equal(playSun(p,s,'c-'+p.givens.findIndex(v=>v!==null)),false);p.solution.forEach((v,i)=>{if(p.givens[i]===null)playSun(p,s,(v?'moon-':'sun-')+i)});
  assert.deepEqual(outcome('tango',s,'hard'),{status:'won',display:'',perfect:true});assert.equal(loadSun(p,copy(s)).status,'won');const l=sunInitial(p);playSun(p,l,'reveal');assert.equal(l.status,'playing');playSun(p,l,'reveal');assert.equal(l.status,'lost');
});
test('word ladder v3: start and target share no letter, every step is a real word, no pair repeats in a year',()=>{
  const plain=w=>w.replace(/[ÇĞİÖŞÜ]/g,c=>({Ç:'C',Ğ:'G',İ:'I',Ö:'O',Ş:'S',Ü:'U'})[c]),dict=JSON.parse(readFileSync(new URL('../dist/assets/daily-ladder-words.json',import.meta.url),'utf8'));
  for(const lang of ['en','tr']){const known=new Set(lexicon[lang].short),allowed=new Set(dict[lang].map(w=>w.toLocaleUpperCase(lang))),pairs=new Set(),last=new Map();
    for(const [d,day] of days.entries()){const path=makeLadder3(day,lang),a=path[0],b=path.at(-1);
      assert.ok([...plain(b)].every(c=>!plain(a).includes(c)),day+' '+a+' '+b);assert.ok(path.length>=5&&path.length<=7);assert.equal(new Set(path).size,path.length);
      for(const [i,w] of path.entries()){assert.equal([...w].length,4);assert.ok(known.has(w)&&allowed.has(w),w);if(i)assert.ok(oneLetterApart(path[i-1],w))}
      for(const w of [a,b]){if(last.has(w))assert.ok(d-last.get(w)>=15,w+day);last.set(w,d)}pairs.add([a,b].sort().join())}
    assert.equal(pairs.size,365)}
});
test('word weave v3: a letter in its place is locked, from the start or after a swap, on every level',()=>{
  for(const lang of ['en','tr'])for(const level of ['easy','medium','hard'])for(const day of days.slice(0,60)){
    const p=makeWeave3(day,lang,level),s=weaveInitial(p),wrong=()=>p.active.filter(i=>!locked(p,s,i)),refuse=(fixed,free)=>{
      const before=JSON.stringify(s);assert.equal(swapLetters(p,s,fixed,free),false);assert.equal(swapLetters(p,s,free,fixed),false);assert.equal(playWeave(p,s,'w-'+fixed),false);assert.equal(JSON.stringify(s),before);
      playWeave(p,s,'w-'+free);assert.equal(playWeave(p,s,'w-'+fixed),false);assert.equal(s.held,free);assert.equal(s.swaps,JSON.parse(before).swaps);playWeave(p,s,'w-'+free);assert.equal(s.held,null)};
    const given=p.active.find(i=>locked(p,s,i));if(given!==undefined)refuse(given,wrong()[0]);
    const [a]=wrong(),b=wrong().find(j=>s.letters[j]===p.solution[a]);playWeave(p,s,'w-'+a);assert.equal(playWeave(p,s,'w-'+b),true);assert.ok(locked(p,s,a));assert.equal(s.swaps,1);
    if(s.status==='playing')refuse(a,wrong()[0]);
    const saved=loadWeave(p,copy(s));assert.deepEqual([saved.letters,saved.swaps,saved.status],[s.letters,s.swaps,s.status]);
  }
});
test('globe: the light follows the edge in view, so a close-up stays a ball',()=>{
  const fit=500/2*.95;assert.equal(litRadius(fit,500,500),fit);for(const k of [1.2,2,4,8,14])assert.equal(litRadius(fit*k,500,500),250);
});
test('word weave v3: three levels from reviewed words, a new board every day, always solvable in time',()=>{
  for(const lang of ['en','tr']){const known=new Set([...lexicon[lang].five,...weaveBank(lang).flat(2)]);for(const level of ['easy','medium','hard']){const seen=new Set(),last=new Map();
    for(const [d,day] of days.entries()){const p=makeWeave3(day,lang,level),s=weaveInitial(p);assert.equal(p.words.length,{easy:6,medium:8,hard:10}[level]);assert.equal(new Set(p.words).size,p.words.length);seen.add(p.words.join());
      p.lines.forEach((line,i)=>assert.equal(line.map(c=>p.solution[c]).join(''),p.words[i]));
      for(const w of p.words){assert.ok(known.has(w),w);if(level!=='medium'&&last.has(w))assert.ok(d-last.get(w)>=12,w+day);last.set(w,d)}
      for(const i of p.active)if(s.letters[i]!==p.solution[i]&&s.status==='playing'){const j=p.active.find(j=>j>i&&s.letters[j]===p.solution[i]&&s.letters[j]!==p.solution[j]);swapLetters(p,s,i,j)}
      assert.equal(s.status,'won',level+day);assert.ok(s.swaps<p.limit,level+day)}
    assert.equal(seen.size,365)}}
  const p=makeWeave3(days[0],'tr','hard'),s=weaveInitial(p),wrong=()=>p.active.filter(i=>s.letters[i]!==p.solution[i]);while(s.status==='playing'){const [a]=wrong(),b=wrong().find(j=>s.letters[j]!==s.letters[a]&&p.solution[j]!==s.letters[a]&&p.solution[a]!==s.letters[j]);swapLetters(p,s,a,b)}
  assert.deepEqual(outcome('weave',s,'hard'),{status:'lost',display:'34/34',perfect:false});assert.equal(loadWeave(p,copy(s)).status,'lost');assert.equal(loadWeave(p,{version:3,letters:p.solution.map(v=>v&&'A'),swaps:0}).swaps,0);
});
test('trivia walk v3: twelve sourced questions a day, little history, nothing back within three weeks',()=>{
  const last=new Map();
  for(const [d,day] of days.entries()){const {steps}=makeTrivia3(day);assert.equal(steps.length,12);assert.equal(steps.filter(s=>s.topic==='history').length,1);assert.ok(new Set(steps.map(s=>s.topic)).size>=8);
    assert.ok(steps.every((s,i)=>!i||s.level>=steps[i-1].level));
    for(const s of steps){assert.equal(new Set(s.options.map(String)).size,4,s.q[0]);assert.ok(s.right>=0&&s.right<4);assert.match(s.source,/^https:\/\/(www\.wikidata\.org\/wiki\/Q\d+|www\.gbif\.org\/species\/\d+)$/);assert.ok(!/\{|undefined/.test(s.q+s.options));
      if(s.from==='Wikidata'&&s.topic!=='history'){if(last.has(s.q[0]))assert.ok(d-last.get(s.q[0])>=21,s.q[0]+' '+(d-last.get(s.q[0])));last.set(s.q[0],d)}}}
});
test('trivia walk v3: score, three mistakes, the clock and saves',()=>{
  const p=makeTrivia3(days[0]),s=triviaInitial();p.steps.forEach(x=>{playTrivia(p,s,'next',0);playTrivia(p,s,'a-'+x.right,5)});assert.deepEqual(outcome('trivia-walk',s),{status:'won',display:'12/12',perfect:true});assert.equal(loadTrivia3(p,copy(s)).status,'won');
  const l=triviaInitial();assert.equal(playTrivia(p,l,'a-0',0),false);playTrivia(p,l,'next',0);playTrivia(p,l,'a-'+p.steps[0].right,60000);assert.equal(l.answers[0],-1);for(let i=1;i<3;i++){playTrivia(p,l,'next',0);playTrivia(p,l,'late',0)}assert.equal(l.status,'lost');assert.equal(outcome('trivia-walk',l).display,'0/12');
});
test('scale v3: a silhouette for everything, true proportions, checked saves',()=>{
  for(const x of scaleItems){const s=shapeOf(x);assert.ok(s.w>0&&s.h>0&&!/NaN|undefined/.test(s.d),x.id)}
  for(const day of days)for(const r of makeScale3(day).rounds)for(const guess of [1/15,1,15]){const [a,b]=boxes(r.reference,r.target,guess,320,230),k=r.target.measure==='height'?'h':'w';assert.ok(Math.abs(b[k]/a[k]/guess-1)<1e-6);assert.ok(a.w+b.w<=320&&Math.max(a.h,b.h)<=230)}
  const p=makeScale3(days[0]),s=scale3Initial();for(const r of p.rounds){s.value=Math.log(r.ratio)/Math.log(15);playScale(p,s,'lock');assert.equal(playScale(p,s,'lock'),false);playScale(p,s,'next')}
  assert.deepEqual(outcome('magnitude',s),{status:'completed',display:'500/500',perfect:true});assert.equal(loadScale3(p,copy(s)).status,'completed');assert.equal(loadScale3(p,{version:3,guesses:[9]}).guesses.length,0);
});
test('perception v3: five bounded tests a day, drawn as asked',()=>{
  for(const day of days){const p=makePerception(day);assert.deepEqual(p.targets.map(t=>t.kind),['count','track','angle','tempo','split']);assert.equal(p.dots.length,p.targets[0].answer);
    assert.ok(p.dots.every(([x,y],i)=>x>10&&x<590&&y>10&&y<390&&p.dots.every(([a,b],j)=>j<=i||Math.hypot(a-x,b-y)>=18)));
    for(const t of p.targets)assert.equal(seePoints(t,t.kind==='tempo'?0:goal(t)),100)}
});
test('perception v3: a full game, order of steps, saves',()=>{
  const p=makePerception(days[0]),s=perceptionInitial();assert.equal(playPerception(p,s,'lock'),false);
  for(const t of p.targets){if(s.phase==='idle'){playPerception(p,s,'start');assert.equal(playPerception(p,s,'lock'),false);if(['count','track'].includes(t.kind))assert.equal(loadPerception(p,copy(s)).phase,'answer');playPerception(p,s,'seen')}
    if(t.kind==='tempo')playPerception(p,s,'taps',0);else{s.value=goal(t);playPerception(p,s,'lock')}assert.equal(playPerception(p,s,'lock'),false);assert.equal(loadPerception(p,copy(s)).phase,'told');playPerception(p,s,'next')}
  assert.deepEqual(outcome('perception',s),{status:'completed',display:'100/100',perfect:true,marks:'◆ ◆ ◆ ◆ ◆'});assert.equal(average(p,loadPerception(p,copy(s))),100);
  assert.equal(loadPerception(p,{version:3,values:[500]}).values.length,0);assert.equal(seePoints(p.targets[2],(p.targets[2].answer+180)%360),0);
});
test('more or less v3: sourced views, varied chains that are never too close to call',()=>{
  const last=new Map(),day12=popular.items;assert.ok(day12.length>=600,String(day12.length));assert.equal(new Set(day12.map(x=>x.page)).size,day12.length);
  for(const l of ['en','tr'])assert.equal(new Set(day12.map(x=>x[l].toLocaleLowerCase(l))).size,day12.length,l);
  for(const x of day12)assert.ok(Number.isInteger(x.value)&&x.value>1000&&x.page&&x.en&&x.tr&&!/\(|_/.test(x.en+x.tr),x.en);
  for(const [d,day] of days.entries()){const {chain}=makePopular(day);assert.equal(new Set(chain).size,11);
    chain.forEach((x,i)=>{if(i){const r=x.value/chain[i-1].value;assert.ok(Math.max(r,1/r)>=1.25,x.en);assert.notEqual(x.kind,chain[i-1].kind)}if(last.has(x.page))assert.ok(d-last.get(x.page)>=30,x.en+' '+(d-last.get(x.page)));last.set(x.page,d)})}
});
test('more or less: all-time views start on their day, earlier boards stay as they were',()=>{
  const before=new Date(Date.parse(ALL_TIME_START)-864e5).toISOString().slice(0,10);assert.equal(popularSet(before),popular);assert.equal(popularSet(ALL_TIME_START),popularAll);
  // The chain of 16 December as it was published.
  assert.deepEqual(makePopular('2026-12-16').chain.map(x=>x.page),["Airbnb","The Matrix","Samsung","USB","Taco","Superman","Galatasaray S.K. (football)","Motorcycle","The Last of Us","Giant panda","Tea"]);
  const items=popularAll.items;assert.ok(items.length>=600,String(items.length));assert.equal(popularAll.from,'2015-07-01');assert.ok(popularAll.langs.includes('en')&&popularAll.langs.includes('tr'));
  assert.equal(new Set(items.map(x=>x.id)).size,items.length);for(const x of items)assert.match(x.id,/^Q\d+$/);
  const old=new Map(popular.items.map(x=>[x.en,x]));for(const x of items)assert.ok(x.value>old.get(x.en).value&&x.kind===old.get(x.en).kind&&x.tr===old.get(x.en).tr,x.en);
});
test('population: official figures, clear differences, full game and saves',()=>{
  for(const day of ['2026-12-16',...days]){const {chain}=makePopulation(day);assert.equal(new Set(chain).size,11);chain.forEach((x,i)=>{assert.ok(x.value>=1e6&&x.en&&x.tr);if(i){const r=x.value/chain[i-1].value;assert.ok(Math.max(r,1/r)>=1.15)}})}
  for(const [make,id] of [[makePopulation,'population'],[makePopular,'moreless']]){const p=make(days[0]),s=popularInitial();assert.equal(playPopular(p,s,'next'),false);
    for(let i=0;i<10;i++){playPopular(p,s,p.chain[i+1].value>p.chain[i].value?'more':'less');assert.ok(isRight(p,s,i));assert.equal(playPopular(p,s,'more'),false);assert.equal(loadPopular(p,copy(s)).seen,true);playPopular(p,s,'next')}
    assert.deepEqual(outcome(id,s),{status:'completed',display:'10/10',perfect:true});assert.equal(loadPopular(p,copy(s)).status,'completed');assert.equal(loadPopular(p,{version:3,answers:[2]}).answers.length,0)}
});
