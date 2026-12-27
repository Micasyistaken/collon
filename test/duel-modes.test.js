import test from 'node:test';
import assert from 'node:assert/strict';
import {DUEL,SHORT_CATS,LENGTHS} from '../dist/assets/duel-config.js';
import {answer,advance,pick,startMatch,view,vote,chooseQuestion} from '../server/duel/engine.js';
import {handle,bank,activeQuestions,memoryStore} from '../server/duel/service.js';

const rng={int:()=>0},cfg={...DUEL,answerMs:100,coinMs:10,revealMs:10,pickMs:50};
function match(mode,length=5){
 const r={mode,length,players:[{seen:0,lang:'en'},{seen:0,lang:'tr'}]};
 const m=startMatch(r,0,rng,cfg,bank),tick=()=>advance(r,m.until,bank,rng,cfg);
 tick();
 const send=(team,correct)=>answer(r,team,m.q.no,(bank.get(m.q.id).a+(correct?0:1))%4,m.q.at+1,bank,cfg);
 return {m,r,tick,send};
}
test('short: 5 different categories, no repeat or extra category, final result',()=>{
 const {r,m,tick,send}=match('short');
 assert.equal(pick(r,'blue','film',10,bank,rng,cfg),'unknown-category');
 for(const [i,cat] of SHORT_CATS.entries()){
   if(i)assert.equal(pick(r,'blue','spor',m.until-10,bank,rng,cfg),'unknown-category');
   assert.equal(pick(r,'blue',cat,m.until-10,bank,rng,cfg),null);
   assert.equal(send('blue',true),null);tick();
   if(i<4){tick();send('red',false);tick()}
 }
 assert.equal(m.winner,'blue');assert.equal(m.route,'every');
 assert.equal(m.phase,'done');
});
for(const length of LENGTHS)test('shared '+length+': concurrent questions, private guesses and deadline scoring',()=>{
 const {r,m,tick,send}=match('sync',length);
 for(let i=1;i<=length;i++){
   assert.equal(m.phase,'shared');assert.equal(m.turns,i);assert.ok(m.q.level<=2);
   const q=bank.get(m.q.id);
   assert.equal(send('blue',true),null);assert.equal(send('blue',false),'already-answered');
   const b=view(r,1,m.q.at+2,bank,cfg).match;
   assert.equal(b.mine,null);assert.equal(b.q.q,q.tr.q);assert.equal(b.q.src,undefined);assert.equal(b.last,undefined);
   assert.equal(send('red',i<length),null);assert.equal(m.phase,'shared');
   assert.equal(m.scores.blue,i-1);tick();
   assert.equal(m.phase,'reveal');assert.equal(m.last.answer,q.a);assert.equal(m.last.given.blue,q.a);
   tick();
 }
 assert.equal(new Set(r.asked).size,length);assert.equal(m.winner,'blue');assert.equal(m.scores.red,length-1);
 assert.equal(m.phase,'done');
});
for(const end of ['draw','split','timeout','golden'])test('shared tie '+end,()=>{
 const {r,m,tick,send}=match('sync');
 for(let i=0;i<5;i++){tick();tick()}
 assert.equal(m.phase,'vote');
 const cast=(team,value)=>vote(r,team,value,m.until-29999,bank,rng,cfg);
 assert.equal(cast('blue',end==='draw'?'draw':'continue'),null);
 assert.equal(cast('blue','draw'),'bad-vote');
 if(end==='timeout')tick();else cast('red',end==='golden'?'continue':'draw');
 if(end==='golden'){
  tick();assert.equal(m.phase,'shared');send('blue',true);send('red',true);tick();tick();
  assert.equal(m.phase,'shared');tick();tick();assert.equal(m.phase,'shared');
  send('red',true);tick();tick();assert.equal(m.winner,'red');assert.equal(m.reason,'golden');
 }else assert.equal(m.reason,'draw');
 assert.equal(m.phase,'done');
});
test('queues split by format and length, code joins inherit settings',async()=>{
 const store=memoryStore(),call=(id,op,extra)=>handle(store,{pid:'example-player-id-'+id,tab:'example1',op,...extra},100,cfg,rng);
 assert.equal((await call(1,'queue',{mode:'other'})).error,'bad-mode');
 assert.equal((await call(1,'queue',{mode:'sync',length:7})).error,'bad-mode');
 for(const [i,s] of [{mode:'classic'},{mode:'short'},...LENGTHS.map(length=>({mode:'sync',length}))].entries()){
   assert.equal((await call(i,'queue',s)).room.status,'waiting');
 }
 const r=await call(10,'queue',{mode:'sync',length:10});
 assert.equal(r.room.status,'playing');assert.equal(r.room.length,10);
 const c=await call(11,'create',{mode:'short'});
 assert.equal((await call(12,'join',{code:c.room.code})).room.mode,'short');
});
test('active pool and selection mix over 365 seeds',()=>{
 const count=re=>activeQuestions.filter(q=>re.test(q.id)).length;
 assert.equal(count(/^wd-heritage-/),12);assert.equal(count(/^wd-f1-/),8);
 const stats={football:0,basketball:0,other:0},ent=new Set();
 for(let d=1;d<=365;d++){
   let seed=Math.imul(d,2654435761)>>>0;
   const rng={int:n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/2**32)}};
   const recent=new Set(),kinds=new Set();
   for(let i=0;i<10;i++){
     const level=i%2+1;
     const sport=chooseQuestion(bank,'spor',level,new Set(),false,rng);
     stats[sport.sport]++;
     const q=chooseQuestion(bank,'genel',1,recent,false,rng);
     recent.add(q.id);kinds.add(q.family||q.id.split('-')[1]);
     const e=chooseQuestion(bank,'eglence',level,new Set(),false,rng,cfg,'short');
     ent.add(e.id.split('-')[1]);
   }
   assert.ok(kinds.size>=5);assert.equal(recent.size,10);
 }
 assert.ok(stats.football>stats.basketball&&stats.basketball>stats.other);
 for(const k of ['tv','film','game','song'])assert.ok(ent.has(k),k);
 console.log('Sports picks',stats);
});

test('film and history avoid repeated stems over 365 seeded selections',()=>{
 for(let day=1;day<=365;day++)for(const cat of ['film','tarih']){
  let seed=Math.imul(day,2654435761)>>>0;
  const rng={int:n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/2**32)}};
  const asked=new Set(),stems=new Set();
  for(let i=0;i<6;i++){
   const q=chooseQuestion(bank,cat,1,asked,false,rng);
   assert.ok(q,`${cat} day ${day}`);
   assert.ok(!stems.has(q.tr.q),`${cat} repeated on day ${day}: ${q.tr.q}`);
   asked.add(q.id);stems.add(q.tr.q);
  }
 }
});

test('practice answers the shared challenge on the clock and accepts a draw',async()=>{
 const store=memoryStore(),who={pid:'shared-practice-client',tab:'tab-shared',lang:'tr',mode:'sync',length:5};
 const call=(op,time,data={})=>handle(store,{...who,op,...data},time,cfg,rng);
 who.room=(await call('practice',0)).room.id;
 let v=await call('state',10);
 for(let i=1;i<=5;i++){
   const {q,until}=v.match;
   const target=activeQuestions.find(x=>x.tr.q===q.q&&x.tr.o.join()===q.o.join());
   const r=await call('answer',until-1,{choice:target.a,qno:q.no});
   assert.equal(r.match.mine,target.a);
   assert.equal(r.match.phase,'shared');assert.equal(r.match.scores.red,i-1);
   assert.equal((await call('state',until)).match.scores.red,i);
   v=await call('state',until+cfg.revealMs);
 }
 assert.equal(v.match.phase,'vote');
 const end=await call('vote',v.now+1,{vote:'draw'});
 assert.equal(end.match.reason,'draw');
 assert.equal((await call('rematch',v.now+2)).match.scores.blue,0);
});
test('history ordering and bilingual source integrity',()=>{
 const dates=new Map(activeQuestions.filter(q=>q.id.startsWith('wd-event-')).map(q=>[q.src,Number(q.en.o[q.a])]));
 for(const q of activeQuestions.filter(q=>q.family)){
  assert.ok(q.at&&q.lic&&q.src.startsWith('https://'),q.id);
  for(const l of ['en','tr'])assert.ok(q[l].o.every(x=>x&&x.trim())&&!q[l].q.includes('undefined'));
  if(q.family==='timeline'){
   const years=q.sources.map(src=>dates.get(src));
   assert.equal(years[q.a],q.en.q.includes('first')?Math.min(...years):Math.max(...years));
   assert.equal(years.filter(n=>n===years[q.a]).length,1);
  }
 }
});

test('global football: unique bilingual prompts, traceable facts and no ambiguous alternatives',async()=>{
 const {default:records}=await import('../server/duel/football-records.js');
 const added=activeQuestions.filter(q=>q.sport==='football'&&q.topic);
 assert.ok(added.length>=218);
 for(const lang of ['tr','en'])assert.equal(new Set(added.map(q=>q[lang].q)).size,added.length);
 for(const q of added){
   assert.ok(q.lic&&q.at&&[q.src,...q.refs].every(s=>/^https:\/\//.test(s)),q.id);
   const answer=q.en.o[q.a];
   if(q.topic==='leagues'&&q.en.q.startsWith('Which club')){
     const clubs=Object.values(records.leagues).find(v=>v.includes(answer));
     assert.equal(q.en.o.filter(x=>clubs.includes(x)).length,1);
   }
   if(['world-final','continental','women'].includes(q.topic)){
     const [cup,day,winner,runner]=records.finals.find(([cup,date])=>q.id.endsWith(cup+date.slice(0,4)));
     const expected=q.en.q.startsWith('Who beat')?winner:runner;
     assert.equal(answer,expected==='Germany'&&day<'1990'?'West Germany':expected,cup+day);
   }
 }
});

test('global football: topic rotation over 365 seeded matches keeps the Premier League in proportion',()=>{
 const topics=new Set();let football=0,pl=0;
 for(let n=1;n<=365;n++){
   const asked=new Set();let seed=Math.imul(n,2654435761)>>>0;
   const rng={int:k=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(k*seed/2**32)}};
   let previous;
   for(let i=0;i<14;i++){
     const q=chooseQuestion(bank,'spor',i%2+1,asked,false,rng);
     assert.ok(!asked.has(q.id));asked.add(q.id);
     if(q.sport!=='football')continue;
     football++;
     const tag=q.topic||q.id.split('-')[1];
     if(q.id.startsWith('facts-football-'))pl++;
     if(q.topic)topics.add(q.topic);
     assert.notEqual(previous,tag);previous=tag;
   }
 }
 assert.ok(pl>0&&pl<football*.12);
 assert.equal(topics.size,7);
 console.log({football,pl});
});
