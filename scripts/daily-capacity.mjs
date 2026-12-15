import {walk,arrange,eligible,withRetired,dailyPool} from '../dist/assets/daily-trivia.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {dailyIndex,dailySample,dailyRegion} from '../dist/assets/daily-core.js';
import {lexicon} from '../dist/assets/daily-lexicon-v1.js';
import {chainRounds} from '../dist/assets/daily-chain.js';
import * as a from '../dist/assets/daily-extra-a.js';
import * as b from '../dist/assets/daily-extra-b.js';
import * as c from '../dist/assets/daily-extra-c.js';
import * as d from '../dist/assets/daily-extra-d-engine.js';
import * as e from '../dist/assets/daily-extra-e-engine.js';
import {makeMoreLess} from '../dist/assets/daily-moreless.js';
import {active,extras,comparable} from '../dist/assets/daily-factory.js';
const facts=new Set(),animalsSeen=new Set(),dishes=new Set(),newWalk=new Set(),newClue=new Set(),pairs=new Set();
const read=f=>JSON.parse(fs.readFileSync('dist/'+f+'.json'));
const countries=read('assets/daily-world').countries,food=read('assets/daily-extra-c-food'),history=read('assets/daily-extra-c-history');
globalThis.window={};await import('../dist/assets/i18n-en.js');
const dict=window.COLLON_TRANSLATIONS;
const pool=withRetired(read('question-pool').questions,read('assets/daily-retired-v1'),read('assets/daily-ids-v1'),dict);
const levels=['easy','medium','hard'].map(k=>dailyPool(pool,'2026-12-14').filter(q=>q.difficulty===k));
export function simulate(cycles=365,start=Date.UTC(2026,11,14),check=()=>{}){
const sets={};
const last=new Map(),repeats={},distribution={},questions=new Set(),lastAsked=new Map();
function record(id,data){
 assert.ok(data!=null,id);
 const key=JSON.stringify(data);
 if(last.get(id)===key)repeats[id]=(repeats[id]||0)+1;
 last.set(id,key);
 (sets[id]??=new Set()).add(key);
}
for(const [l,x] of Object.entries(lexicon)){
 for(const path of x.ladder)assert.ok(path.slice(1).every((w,i)=>d.oneLetterApart(w,path[i])));
 for(const [rows,cols] of x.weave)for(let i=0;i<3;i++)for(let j=0;j<3;j++)assert.equal(rows[i][2*j],cols[j][2*i]);
 for(const w of x.five)assert.match(w,l==='en'?/^[A-Z]{5}$/:/^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{5}$/);
}
for(let i=0;i<cycles;i++){
 if(i%10===0)check();
 const day=new Date(start+86400000*i).toISOString().slice(0,10);
 const pick=(arr,key)=>arr[dailyIndex(day,key,arr.length)];
 for(const l of ['en','tr']){
 const x=lexicon[l];
 record('five-'+l,pick(x.five,'five-'+l));
 const chain=chainRounds(day,l).map(r=>r.row[0]);assert.equal(new Set(chain).size,5);record('chain-'+l,chain);
 record('ladder-'+l,pick(x.ladder,'collon-ladder-'+l));
 const word=d.makeWeave(day,l);assert.notDeepEqual(word.start,word.solution);record('weave-'+l,word.solution);
 const morse=e.makeMorse(day,l);assert.equal(morse.code.split(' ').filter(Boolean).length,4);record('morse-'+l,morse.word);
 const trail=e.makeWend(day,l);assert.ok(trail.routes.every(r=>e.validWendPath(r,trail.grid,[])));record('wend-'+l,trail.grid);
 const mystery=e.makeMystery(day,l),who=mystery.culprit;
 assert.deepEqual(e.solveMystery(mystery),[{killer:who,weapon:mystery.weapons[who],room:mystery.rooms[who]}]);
 record('mystery-'+l,mystery);
 const pairs=e.makeOrbs(day,l);assert.equal(new Set(pairs.answers).size,4);record('orbs-'+l,pairs.pairs);
 }
 for(const id of ['flag','globe'])record(id,dailyRegion(day,id,countries).code);
 assert.notEqual(last.get('flag'),last.get('globe'));
 record('map',dailySample(countries,day,'map',5).map(v=>v.code));
 const duel=a.foodPairs(day);assert.equal(duel.length,day<'2026-12-17'?10:5,day);
 assert.ok(duel.every(([x,y])=>x.ingredients.length!==y.ingredients.length));
 record('food-duel',duel);
 record('estimate',a.estimateSet(day));record('perception',a.perceptionTargets(day));record('jar',a.jarTargets(day));record('gradient',a.gradientPuzzle(day));
 const mix=b.generateMix(day);assert.equal(b.mixScore(mix.sources,mix.sources),3);record('mix',mix.hex);
 const field=b.generateEnclosure(day);
 assert.ok(b.scoreEnclosure(field,[-field.size,-1,1,field.size].map(n=>n+field.horse))>0);
 record('enclose',field);
 for(const k of ['Path','Queens','Tango']){
 const board=b['generate'+k](day);assert.equal(b['count'+(k==='Queens'?'Queen':k)+'Solutions'](board),1,k+day);record(k.toLowerCase(),board)}
 const events=c.selectHistory(history,day);assert.equal(new Set(events.map(v=>v.year)).size,6);record('history',events);
 const border=c.makeBorderPuzzle(countries,day);assert.ok(border.target.length);record('border',border.a.code+border.b.code);
 const release=active(day);
 const meal=c.planFoodRounds(food.concat(release?.food??[]),day);
 for(const r of meal){
  assert.ok(new Set(r.options).size===4&&r.options.includes(r.answer));dishes.add(r.answer);
 }
 record('food-atlas',meal.map(r=>r.answer));
 const one=c.makeOneUp(day);assert.equal(c.solveOneUp(one).length,1);record('one-up',one.givens);
 const course=c.makePuttCourse(day);
 const angle=Math.round(Math.atan2(course.cup.y-course.ball.y,course.cup.x-course.ball.x)*180/Math.PI)*Math.PI/180;
 let x=course.ball.x,y=course.ball.y,speed=16;
 while(speed>=.12&&Math.hypot(x-course.cup.x,y-course.cup.y)>=17){
   x+=speed*Math.cos(angle);y+=speed*Math.sin(angle);speed*=.975;
   assert.ok([...course.obstacles,...course.water].every(r=>x<r.x-9||x>r.x+r.w+9||y<r.y-9||y>r.y+r.h+9),day);
 }
 assert.ok(Math.hypot(x-course.cup.x,y-course.cup.y)<17,day);
 record('putt',course);
 const mines=d.makeMines(day,0);assert.ok(!mines.mines.includes(0));record('mines',mines.mines);
 const su=d.makeSudoku(day);assert.equal(d.countSudokuSolutions(su.givens),1);record('mini-sudoku',su.givens);
 const m=d.makeMerge(day);assert.equal(m.solution.reduce((tiles,[x,y])=>d.mergeTiles(tiles,x,y),m.tiles).filter(Boolean).length,1);record('merge',m.tiles);
 const domino=d.makeDomino(day);assert.ok(d.checkDomino(domino,domino.solution));record('domino',domino.pieces);
 const patch=d.makePatches(day),placed=[];
 for(const r of patch.solution){const move=d.placePatch(patch,placed,r.start,r.end);assert.ok(move.ok);placed.push(move.patch)}
 assert.equal(new Set(placed.flatMap(r=>r.cells)).size,36);
 record('patches',patch.clues.map(v=>v.area+v.shape).sort());
 const cap=d.makeCaptures(day),board=cap.board.slice();
 for(const [from,to] of cap.solution){assert.ok(d.legalCapture(board,from,to));board[to]=board[from];board[from]=''}
 assert.equal(board.filter(Boolean).join(''),'K');
 record('captures',cap.board);
 const lawn=d.makeLawn(day),reachable=new Set([lawn.start]);
 for(const start of reachable)for(let target=0;target<16;target++)if(d.moveLawn(lawn,[start],target).ok)reachable.add(target);
 assert.ok(lawn.grass.every(cell=>reachable.has(cell))&&reachable.has(lawn.shed));record('lawn',lawn.pond);
 const run=walk(pool,day);
 assert.equal(new Set(run.map(q=>q.id)).size,9);
 for(const level of ['easy','medium','hard'])assert.equal(run.filter(q=>q.difficulty===level).length,3);
 for(const q of run){
   if(q.factory)newWalk.add(q.id);
   assert.ok(!lastAsked.has(q.id)||i-lastAsked.get(q.id)>=7,q.id);
   lastAsked.set(q.id,i);questions.add(q.id);
   distribution[q.category_name]=(distribution[q.category_name]||0)+1;
 }
 record('trivia-walk',run.map(q=>q.id));
 const clue=arrange(pool,day);if(clue.factory)newClue.add(clue.id);record('revealed',clue.id);
 const secret=e.makeDailyRoll(day),moves=[];
 let guide=e.rollGuide(secret,moves);
 while(guide?.status==='playing'&&moves.length<17){
  moves.push(String(Math.floor((guide.lo+guide.hi)/2)));
  guide=e.rollGuide(secret,moves);
 }
 assert.equal(guide?.status,'won');
 record('rng',secret);record('nodes',e.makeNodes(day).points);record('magnitude',e.makeMagnitude(day).rounds.map(r=>r.target.en));
 const district=e.makeDistricts(day);assert.ok(e.checkDistricts(district,district.solution).won);record('districts',district.cells);
 const animal=e.makeAnimals(day);
 assert.equal(new Set(animal.map(r=>r.species)).size,12);
 animalsSeen.add(animal[0].species);record('animals',animal[0].species);
 const metrics=makeMoreLess(day);assert.equal(metrics.length,10);
 const seenPairs=new Set();
 for(const {left,right,metric,year} of metrics){
  if(!year)continue;
  assert.ok(comparable(left,right));
  const pair=metric+[left.code,right.code].sort().join('/');
  assert.ok(!seenPairs.has(pair));seenPairs.add(pair);pairs.add(pair);
  for(const item of [left,right])facts.add(metric+item.code);
 }
 assert.ok(metrics.every(({left,right})=>left.value>0&&right.value>0&&left.value!==right.value));record('moreless',metrics.map(v=>v.right.value));
}
if(cycles===1825)assert.deepEqual(repeats,{});
const lastDay=new Date(start+86400000*(cycles-1)).toISOString().slice(0,10);
return {cycles,factory:{eligible:extras(active(lastDay)).length,walk:newWalk.size,clue:newClue.size,observations:facts.size,pairs:pairs.size,animals:animalsSeen.size,food:dishes.size},pool:pool.length,levels:levels.map(v=>v.length),consecutiveRepeats:repeats,walkQuestions:questions.size,distribution,unique:Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,v.size]))};
}
if(process.argv[1]?.endsWith('daily-capacity.mjs'))console.log(JSON.stringify(simulate(Number(process.argv[2]||365))));
