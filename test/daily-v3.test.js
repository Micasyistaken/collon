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
import {millerY,millerLat,greatCircle} from '../dist/assets/daily-atlas.js';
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
