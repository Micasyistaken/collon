import test from 'node:test';
import assert from 'node:assert/strict';
import {DUEL} from '../dist/assets/duel-config.js';
import {indexBank,startMatch,pick,answer,advance,view,levelFor,standing,chooseQuestion} from '../server/duel/engine.js';
import {handle,memoryStore,bank} from '../server/duel/service.js';
import {redisStore} from '../server/duel/redis-store.js';
import {activeQuestions as questions} from '../server/duel/service.js';

const CATS=DUEL.categories.map(c=>c.id);
// A tiny bank: two questions per category and level, answer always 0, so tests control right and wrong.
const tiny=indexBank(CATS.flatMap(cat=>[1,2,3,4].flatMap(level=>[0,1].map(i=>({id:`${cat}-${level}-${i}`,cat,level,a:0,tr:{q:'S',o:['a','b','c','d']},en:{q:'Q',o:['a','b','c','d']},src:'x'})))));
const seq=(...xs)=>{let i=0;return {int:n=>xs[i++%xs.length]%n}};
const room=()=>({id:'r',players:[{id:'p0',lang:'tr',seen:0},{id:'p1',lang:'tr',seen:0}],asked:[]});
const play=(r,now,cat,right)=>{const m=r.match;r.asked=[];assert.equal(pick(r,m.turn,cat,now,tiny,seq(0)),null);assert.equal(answer(r,m.turn,m.q.no,right?0:1,now,tiny),null);advance(r,now+DUEL.revealMs+1,tiny,seq(0));r.players.forEach(p=>p.seen=now)};

test('duel: teams and the coin are random, the coin decides who starts',()=>{
  for(const [a,b] of [[0,0],[0,1],[1,0],[1,1]]){const r=room(),m=startMatch(r,0,seq(a,b));
    assert.equal(m.turn,b?'red':'blue');assert.deepEqual(r.players.map(p=>p.team),a?['red','blue']:['blue','red']);assert.equal(m.phase,'coin')}
});

test('duel: levels rise only with a right answer, per player and per category',()=>{
  const r=room(),m=startMatch(r,0,seq(0,0));advance(r,DUEL.coinMs,tiny,seq(0));
  assert.equal(m.phase,'pick');assert.equal(m.turn,'blue');
  play(r,10000,'bilim',false);
  assert.equal(levelFor(m,'blue','bilim'),1,'a wrong answer leaves the level');assert.equal(m.turn,'red','the turn passes after a wrong answer');
  play(r,20000,'bilim',true);
  assert.equal(levelFor(m,'red','bilim'),2);assert.equal(levelFor(m,'blue','bilim'),1,'the other player is not affected');assert.equal(levelFor(m,'red','spor'),1,'other categories stay at 1');
  assert.equal(m.turn,'blue','the turn passes after a right answer too');
  play(r,30000,'spor',true);play(r,40000,'bilim',true);
  assert.equal(levelFor(m,'red','bilim'),3);
  for(let i=0;i<4;i++){play(r,50000+i*20000,'tarih',true);play(r,60000+i*20000,'tarih',true)}
  assert.equal(levelFor(m,'blue','tarih'),DUEL.maxLevel,'capped at the top level');
});

test('duel: a medallion in every category wins, and so do 12 medallions',()=>{
  let r=room(),m=startMatch(r,0,seq(0,0));advance(r,DUEL.coinMs,tiny,seq(0));let now=DUEL.coinMs;
  for(const cat of CATS){play(r,now+=10000,cat,true);if(m.phase==='done')break;play(r,now+=10000,'spor',false)}
  assert.equal(m.phase,'done');assert.equal(m.winner,'blue');assert.equal(m.route,'every');assert.equal(standing(m,'blue').cats,9);
  r=room();m=startMatch(r,0,seq(0,0));advance(r,DUEL.coinMs,tiny,seq(0));now=DUEL.coinMs;
  for(let i=0;i<20&&m.phase!=='done';i++){play(r,now+=10000,i%2?'film':'yemek',true);if(m.phase==='done')break;play(r,now+=10000,'spor',false)}
  assert.equal(m.route,'total');assert.equal(standing(m,'blue').total,DUEL.winTotal);assert.equal(standing(m,'blue').cats,2);
});

test('duel: match point is shown one answer before either route',()=>{
  const m={medals:{blue:Object.fromEntries(CATS.slice(0,8).map(c=>[c,1])),red:{spor:11}}};
  assert.equal(standing(m,'blue').point,true);assert.equal(standing(m,'red').point,true);
  assert.equal(standing({medals:{blue:{spor:10}}},'blue').point,false);
});

test('duel: a used-up level falls back to harder levels, then easier ones, never a repeat',()=>{
  const asked=new Set(['bilim-2-0','bilim-2-1']);
  assert.equal(chooseQuestion(tiny,'bilim',2,asked,true,seq(0)).level,3);
  for(const id of ['bilim-3-0','bilim-3-1','bilim-4-0','bilim-4-1'])asked.add(id);
  assert.equal(chooseQuestion(tiny,'bilim',2,asked,true,seq(0)).level,1);
  for(const id of ['bilim-1-0','bilim-1-1'])asked.add(id);
  assert.equal(chooseQuestion(tiny,'bilim',2,asked,true,seq(0)),null);
  const r=room();r.asked=[...asked];startMatch(r,0,seq(0,0));advance(r,DUEL.coinMs,tiny,seq(0));
  assert.equal(pick(r,'blue','bilim',DUEL.coinMs,tiny,seq(0)),'no-question');
});

test('duel: film and history rotate question types and avoid repeated stems',()=>{
  const sample=indexBank([
    ...['wd-film-a','wd-director-b','wd-tv-c','wd-oscar-d'].map(id=>({id,cat:'film',level:1,tr:{q:id},en:{q:id}})),
    ...['wd-event-a','wd-battle-b','timeline-wd-c','q_history'].map(id=>({id,cat:'tarih',level:1,family:id.startsWith('timeline')?'timeline':undefined,tr:{q:id},en:{q:id}}))
  ]);
  const first=chooseQuestion(sample,'film',1,new Set(),true,seq(0));
  assert.equal(first.id,'wd-film-a');
  const second=chooseQuestion(sample,'film',1,new Set([first.id]),true,seq(0));
  assert.equal(second.id,'wd-tv-c','another director should not immediately follow');
  const history=chooseQuestion(sample,'tarih',1,new Set(),true,seq(0));
  assert.equal(history.id,'wd-event-a');
  assert.equal(chooseQuestion(sample,'tarih',1,new Set([history.id]),true,seq(0)).id,'timeline-wd-c');

  const repeated=indexBank([
    {id:'wd-film-a',cat:'film',level:1,tr:{q:'Aynı cümle?'},en:{q:'Same sentence?'}},
    {id:'wd-tv-b',cat:'film',level:1,tr:{q:'Aynı cümle?'},en:{q:'Same sentence?'}},
    {id:'wd-oscar-c',cat:'film',level:1,tr:{q:'Başka cümle?'},en:{q:'Another sentence?'}}
  ]);
  assert.equal(chooseQuestion(repeated,'film',1,new Set(['wd-film-a']),true,seq(0)).id,'wd-oscar-c');
});

test('duel: timers pick a category, end a question as wrong and pass the turn',()=>{
  const r=room(),m=startMatch(r,0,seq(0,0));r.players.forEach(p=>p.seen=1e9);
  advance(r,DUEL.coinMs+DUEL.pickMs+1,tiny,seq(0,0,0));
  assert.equal(m.phase,'answer');assert.ok(CATS.includes(m.q.cat));
  advance(r,m.until+1,tiny,seq(0));
  assert.equal(m.phase,'reveal');assert.equal(m.last.timedOut,true);assert.equal(m.last.correct,false);
  advance(r,m.until+1,tiny,seq(0));assert.equal(m.turn,'red');assert.equal(m.phase,'pick');
});

test('duel: only the player on turn acts, a late or repeated answer is ignored, a quiet player loses',()=>{
  const r=room(),m=startMatch(r,0,seq(0,0));r.players.forEach(p=>p.seen=0);advance(r,DUEL.coinMs,tiny,seq(0));
  assert.equal(pick(r,'red','bilim',DUEL.coinMs,tiny,seq(0)),'not-your-turn');
  assert.equal(pick(r,'blue','nope',DUEL.coinMs,tiny,seq(0)),'unknown-category');
  pick(r,'blue','bilim',DUEL.coinMs,tiny,seq(0));
  assert.equal(answer(r,'blue',m.q.no+1,0,DUEL.coinMs,tiny),'stale');
  assert.equal(answer(r,'blue',m.q.no,0,DUEL.coinMs,tiny),null);
  assert.equal(answer(r,'blue',m.last.no,0,DUEL.coinMs,tiny),'not-answering');
  r.players[1].seen=-DUEL.awayMs;advance(r,DUEL.coinMs+1,tiny,seq(0));
  assert.equal(m.phase,'done');assert.equal(m.reason,'left');assert.equal(m.winner,'blue');
});

test('duel: the open question never carries its answer to a player',()=>{
  const r=room(),m=startMatch(r,0,seq(0,0));r.players.forEach(p=>p.seen=0);advance(r,DUEL.coinMs,tiny,seq(0));
  pick(r,'blue','bilim',DUEL.coinMs,tiny,seq(0));
  for(const s of [0,1]){const v=JSON.stringify(view(r,s,DUEL.coinMs,tiny));assert.ok(!/"a":|"answer":|"src":/.test(v),v)}
  answer(r,'blue',m.q.no,2,DUEL.coinMs,tiny);
  const v=view(r,1,DUEL.coinMs,tiny);assert.equal(v.match.last.answer,0);assert.equal(v.match.last.given,2);assert.equal(v.match.last.correct,false);
});

test('duel bank: every category has every level, each question is sound and sourced',()=>{
  for(const c of CATS)for(const l of [1,2,3,4]){const n=bank.byCat(c,l).filter(q=>!q.local).length;assert.ok(n>=40,`${c} level ${l}: ${n}`)}
  const ids=new Set();
  for(const q of questions){
    assert.ok(!ids.has(q.id),q.id);ids.add(q.id);
    for(const l of ['tr','en']){
      assert.ok(q[l].q.endsWith('?'),q.id+l);assert.equal(q[l].o.length,4);
      assert.equal(new Set(q[l].o.map(o=>o.toLowerCase())).size,4,q.id+l);
      const locale=l==='tr'?'tr':'en',answer=q[l].o[q.a].toLocaleLowerCase(locale);
      if(answer.length>=3)assert.ok(!q[l].q.toLocaleLowerCase(locale).includes(answer),`${q.id}: answer appears in ${l} question`);
    }
    assert.ok(q.a>=0&&q.a<4);assert.match(q.src,/^https:\/\//);assert.ok(q.level>=1&&q.level<=DUEL.maxLevel);
  }
});

const P=n=>({pid:('player'+n).padEnd(20,'x'),tab:'tab-'+n+'aaaa',name:'P'+n,lang:'tr'});
test('duel service: rooms, codes, two tabs, rematch and expiry',async()=>{
  let now=1e12;const st=memoryStore(()=>now),A=P(1),B=P(2),C=P(3);
  const c=await handle(st,{...A,op:'create'},now);assert.ok(c.ok);assert.match(c.room.code,/^[A-Z2-9]{5}$/);
  assert.equal((await handle(st,{...B,op:'join',code:'ZZZZZ'},now)).error,'no-room');
  const j=await handle(st,{...B,op:'join',code:c.room.code.toLowerCase()},now);assert.equal(j.match.phase,'coin');
  assert.equal((await handle(st,{...C,op:'join',code:c.room.code},now)).error,'no-room','the code is freed once the room is full');
  assert.ok(!JSON.stringify(j).includes(A.pid),'player ids are never sent back');
  // Same player, second tab: refused while the first tab is active, allowed on request.
  assert.equal((await handle(st,{...A,tab:'other-tab-1',op:'state',room:c.room.id},now)).error,'other-tab');
  assert.ok((await handle(st,{...A,tab:'other-tab-1',op:'takeover',room:c.room.id},now)).ok);
  assert.equal((await handle(st,{...A,op:'state',room:c.room.id},now)).error,'other-tab');
  assert.equal((await handle(st,{...C,op:'state',room:c.room.id},now)).error,'not-in-room');
  // A leaves: B wins; both ask for a rematch only if both are still there.
  const l=await handle(st,{...A,tab:'other-tab-1',op:'leave',room:c.room.id},now);assert.equal(l.match.reason,'left');
  assert.equal((await handle(st,{...B,op:'rematch',room:c.room.id},now)).error,'opponent-left');
  // Expiry: an open room nobody joins closes.
  const w=await handle(st,{...C,op:'create'},now);now+=DUEL.waitMs+1;
  assert.equal((await handle(st,{...C,op:'state',room:w.room.id},now)).error,'expired');
});

test('duel service: matchmaking pairs two searchers, a cancel empties the queue',async()=>{
  let now=1e12;const st=memoryStore(()=>now),A=P(1),B=P(2),C=P(3);
  const a=await handle(st,{...A,op:'queue'},now);assert.equal(a.room.kind,'queue');assert.equal(a.match,undefined);
  assert.equal((await handle(st,{...A,op:'queue'},now)).room.id,a.room.id,'searching twice keeps one place');
  const b=await handle(st,{...B,op:'queue'},now+500);assert.equal(b.room.id,a.room.id);assert.equal(b.match.phase,'coin');
  const c=await handle(st,{...C,op:'queue'},now+600);assert.notEqual(c.room.id,a.room.id);
  assert.ok((await handle(st,{...C,op:'cancel',room:c.room.id},now+700)).closed);
  const d=await handle(st,{...A,pid:'fresh-player-0000000',op:'queue'},now+800);assert.notEqual(d.room.id,c.room.id,'a cancelled search is not joined');
  // A searcher who went quiet is not matched.
  const e=await handle(st,{...B,pid:'late-player-00000000',op:'queue'},now+800+DUEL.tabMs*3);assert.notEqual(e.room.id,d.room.id);
});

test('duel service: a full match through the service, rematch with new teams',async()=>{
  let now=1e12;const st=memoryStore(()=>now),A=P(1),B=P(2);
  const c=await handle(st,{...A,op:'create'},now);await handle(st,{...B,op:'join',code:c.room.code},now);
  const id=c.room.id;
  const st8=async p=>handle(st,{...p,op:'state',room:id},now);
  const rightChoice=q=>{
    const source=questions.find(x=>x.tr.q===q.q&&x.tr.o.join('|')===q.o.join('|'));
    assert.ok(source,`question missing from bank: ${q.q}`);return source.a;
  };
  now+=DUEL.coinMs+1;let v=await st8(A),guard=0;
  while(v.match.phase!=='done'&&guard++<400){
    const turnSeat=v.room.players.findIndex(p=>p.team===v.match.turn),p=turnSeat===0?A:B;
    if(v.match.phase==='pick')v=await handle(st,{...p,op:'pick',room:id,cat:CATS[guard%9]},now);
    else if(v.match.phase==='answer'){
      const right=rightChoice(v.match.q),choice=p===A?right:(right+1)%4;
      const r=await handle(st,{...p,op:'answer',room:id,qno:v.match.q.no,choice},now);assert.ok(r.ok,r.error);v=r
    }
    // A last turn can end level and go to the shared question: both answer it.
    else if(v.match.phase==='tie'){
      const right=rightChoice(v.match.q);
      for(const q of [A,B]){const r=await handle(st,{...q,op:'answer',room:id,qno:v.match.q.no,choice:q===A?right:(right+1)%4},now);assert.ok(r.ok,r.error);v=r}
    }
    else{now+=DUEL.revealMs+1;await st8(A===p?B:A);v=await st8(p)}
  }
  assert.equal(v.match.phase,'done');assert.ok(['every','total'].includes(v.match.route)||v.match.reason==='draw',JSON.stringify([v.match.route,v.match.reason]));
  await handle(st,{...A,op:'rematch',room:id},now);const r=await handle(st,{...B,op:'rematch',room:id},now);
  assert.equal(r.match.no,2);assert.equal(r.match.phase,'coin');assert.deepEqual(r.match.medals,{blue:{},red:{}});
});

test('duel redis store: get, set with expiry, delete and lock over the REST API',async()=>{
  const data=new Map(),calls=[];
  const fake=async(url,o)=>{const cmd=JSON.parse(o.body);calls.push(cmd[0]);let result=null;
    if(cmd[0]==='GET')result=data.get(cmd[1])??null;else if(cmd[0]==='DEL')data.delete(cmd[1]);else if(cmd[0]==='EVAL'){if(data.get(cmd[3])===cmd[4]){data.delete(cmd[3]);result=1}else result=0}
    else if(cmd[0]==='SET'){if(cmd.includes('NX')&&data.has(cmd[1]))result=null;else{data.set(cmd[1],cmd[2]);result='OK'}}
    return {json:async()=>({result})}};
  assert.equal(redisStore({},fake),null,'no store without settings');
  const st=redisStore({KV_REST_API_URL:'https://x',KV_REST_API_TOKEN:'t'},fake);
  await st.set('k',{a:1},1000);assert.deepEqual(await st.get('k'),{a:1});
  assert.ok(calls.includes('SET'));
  assert.equal(await st.lock('k',async()=>{assert.ok(data.has('lock:k'));return 5}),5);assert.ok(!data.has('lock:k'));
  await st.del('k');assert.equal(await st.get('k'),null);
});

test('duel: simulated matches at several strengths',()=>{
  const rows=[];
  for(const lastTurn of [false,true])for(const [pb,pr,style] of [[.5,.5,'collect'],[.7,.7,'collect'],[.85,.85,'collect'],[.7,.5,'collect'],[.7,.7,'random'],[.85,.85,'random']]){
    const cfg={...DUEL,lastTurn};
    let turns=0,routes={every:0,total:0,tiebreak:0,draw:0},firstWins=0,N=2000,s=12345;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
    const rng={int:n=>Math.floor(rnd()*n)};
    for(let g=0;g<N;g++){
      const r=room(),m=startMatch(r,0,rng,cfg);let now=DUEL.coinMs;advance(r,now,tiny,rng,cfg);r.asked=[];
      const first=m.turn;
      while(m.phase!=='done'){
        if(m.phase==='tie'){
          // Both answer the same level-2 question; the server's receive time settles two right answers.
          r.asked=[];const at=m.q.at;
          for(const team of ['blue','red'])answer(r,team,m.q.no,rnd()<(team==='blue'?pb:pr)-.08?0:1,at+Math.floor(rnd()*8000),tiny,cfg);
          r.players.forEach(x=>x.seen=now);now=Math.max(now,m.until)+DUEL.revealMs+1;advance(r,now,tiny,rng,cfg);continue;
        }
        const team=m.turn,need=CATS.filter(c=>!m.medals[team][c]);
        // A sensible player: collect missing categories, but take an easy repeat near the end of the total route.
        const cat=style==='random'?CATS[Math.floor(rnd()*CATS.length)]:need.length&&standing(m,team).total<DUEL.winTotal-2?need[Math.floor(rnd()*need.length)]:CATS.reduce((a,b)=>levelFor(m,team,a)<=levelFor(m,team,b)?a:b);
        pick(r,team,cat,now,tiny,rng,cfg);r.asked=[];
        // Harder levels lower the chance a little.
        const p=(team==='blue'?pb:pr)-.08*(m.q.level-1);
        answer(r,team,m.q.no,rnd()<p?0:1,now,tiny,cfg);r.players.forEach(x=>x.seen=now);
        now+=DUEL.revealMs+1;advance(r,now,tiny,rng,cfg);
      }
      turns+=m.turns;routes[m.reason==='draw'?'draw':m.route]++;if(m.winner===first)firstWins++;
    }
    // first: share of all matches the starter wins; firstOfDecided leaves draws out.
    rows.push({lastTurn,strength:pb+'/'+pr,style,turns:+(turns/N).toFixed(1),every:+(routes.every/N).toFixed(2),total:+(routes.total/N).toFixed(2),tiebreak:+(routes.tiebreak/N).toFixed(3),draw:+(routes.draw/N).toFixed(3),first:+(firstWins/N).toFixed(3),firstOfDecided:+(firstWins/(N-routes.draw)).toFixed(3)});
  }
  console.log(JSON.stringify(rows));
  // Starting is worth a few points (reported to the owner); this only guards against it growing.
  for(const r of rows)assert.ok(r.first<.66,'starting must not decide the match: '+r.first);
  // With the last turn the starter's edge must shrink at every strength.
  for(const r of rows.filter(x=>x.lastTurn)){const before=rows.find(x=>!x.lastTurn&&x.strength===r.strength&&x.style===r.style);assert.ok(r.firstOfDecided<before.first,`${r.strength} ${r.style}: ${r.firstOfDecided} vs ${before.first}`)}
});

// Last turn and tiebreak. near(): blue (the starter, coin 'blue') one medallion from 12, red as given.
const near=(red)=>{const r=room(),m=startMatch(r,0,seq(0,0));r.players.forEach(p=>p.seen=1e9);advance(r,DUEL.coinMs,tiny,seq(0));
  m.medals.blue={spor:DUEL.winTotal-1};m.medals.red=red;return {r,m}};
const turnOf=(r,m,cat,right,now)=>{r.asked=[];assert.equal(pick(r,m.turn,cat,now,tiny,seq(0)),null);assert.equal(answer(r,m.turn,m.q.no,right?0:1,now,tiny),null);advance(r,m.until+1,tiny,seq(0))};

test('duel last turn: the starter wins at once when the rival cannot finish with one medallion',()=>{
  const {r,m}=near({spor:5});turnOf(r,m,'spor',true,DUEL.coinMs);
  assert.equal(m.phase,'done');assert.equal(m.winner,'blue');assert.equal(m.route,'total');assert.equal(m.final,false);
});

test('duel last turn: the rival at match point gets one turn; a miss hands the starter the win',()=>{
  const {r,m}=near({spor:DUEL.winTotal-1});turnOf(r,m,'spor',true,DUEL.coinMs);
  assert.equal(m.winner,null);assert.equal(m.turn,'red');assert.equal(m.phase,'pick');assert.equal(m.final,true);
  const v=view(r,1,DUEL.coinMs,tiny);assert.equal(v.match.final.team,'red');
  turnOf(r,m,'spor',false,m.until-1);
  assert.equal(m.phase,'done');assert.equal(m.winner,'blue');assert.equal(m.route,'total');assert.equal(m.reason,'medals');
});

test('duel last turn: a rival who completes the every-category route on the last turn also forces a tiebreak',()=>{
  const red=Object.fromEntries(CATS.slice(0,8).map(c=>[c,1]));
  const {r,m}=near(red);turnOf(r,m,'spor',true,DUEL.coinMs);
  assert.equal(m.final,true);
  turnOf(r,m,CATS[8],true,m.until-1);
  assert.equal(m.phase,'tie');assert.equal(m.q.tie,true);assert.equal(m.tie.round,1);assert.equal(m.q.asked,DUEL.tieLevel);
});

test('duel last turn: the second player finishing first wins at once, no extra turn',()=>{
  const r=room(),m=startMatch(r,0,seq(0,1));r.players.forEach(p=>p.seen=1e9);advance(r,DUEL.coinMs,tiny,seq(0));
  assert.equal(m.turn,'red');turnOf(r,m,'spor',false,DUEL.coinMs);
  m.medals.blue={spor:DUEL.winTotal-1};m.medals.red={spor:DUEL.winTotal-1};
  turnOf(r,m,'spor',true,m.until-1);
  assert.equal(m.phase,'done');assert.equal(m.winner,'blue');assert.equal(m.final,false);
});

const toTie=()=>{const {r,m}=near({spor:DUEL.winTotal-1});turnOf(r,m,'spor',true,DUEL.coinMs);turnOf(r,m,'spor',true,m.until-1);assert.equal(m.phase,'tie');return {r,m}};

test('duel tiebreak: one right answer wins; answers stay hidden until both are in',()=>{
  const {r,m}=toTie(),t0=m.q.at;
  assert.equal(answer(r,'red',m.q.no,1,t0+1000,tiny),null);
  assert.equal(answer(r,'red',m.q.no,0,t0+1200,tiny),'already-answered');
  const vb=view(r,0,t0+1000,tiny),json=JSON.stringify(vb);
  assert.equal(vb.match.tie.answered.red,true);assert.equal(vb.match.tie.mine,null);assert.ok(!/"choice"/.test(json),json);
  assert.ok(!('a' in vb.match.q)&&!vb.match.q.src&&!('answer' in vb.match.q),'the open tiebreak question carries no answer');
  assert.equal(answer(r,'blue',m.q.no,0,t0+3000,tiny),null);
  assert.equal(m.phase,'reveal');assert.equal(m.last.winner,'blue');advance(r,m.until+1,tiny,seq(0));
  assert.equal(m.phase,'done');assert.equal(m.winner,'blue');assert.equal(m.reason,'tiebreak');
});

test('duel tiebreak: two right answers go to the faster one, by the time the server received them',()=>{
  const {r,m}=toTie(),t0=m.q.at;
  answer(r,'blue',m.q.no,0,t0+4000,tiny);answer(r,'red',m.q.no,0,t0+2500,tiny);
  assert.equal(m.last.winner,'red');assert.deepEqual(m.last.ms,{blue:4000,red:2500});advance(r,m.until+1,tiny,seq(0));assert.equal(m.winner,'red');
});

test('duel tiebreak: two misses or silence bring another question, and after the last one a draw',()=>{
  const {r,m}=toTie();
  answer(r,'blue',m.q.no,1,m.q.at+100,tiny);answer(r,'red',m.q.no,2,m.q.at+100,tiny);
  assert.equal(m.last.winner,null);advance(r,m.until+1,tiny,seq(0));
  assert.equal(m.phase,'tie');assert.equal(m.tie.round,2);
  // Nobody answers: the timer closes the round.
  for(let i=2;i<=DUEL.tieRounds;i++){r.asked=[];advance(r,m.until+1,tiny,seq(0));if(m.phase==='reveal')advance(r,m.until+1,tiny,seq(0))}
  assert.equal(m.phase,'done');assert.equal(m.winner,null);assert.equal(m.reason,'draw');assert.equal(m.tie.round,DUEL.tieRounds);
});

test('duel tiebreak: a player who leaves during it loses',()=>{
  const {r,m}=toTie();r.players[1].seen=m.q.at-DUEL.awayMs-1;advance(r,m.q.at+1,tiny,seq(0));
  assert.equal(m.phase,'done');assert.equal(m.reason,'left');assert.equal(m.winner,'blue');
});

// Store use: a poll that changes nothing is one read; deadlines and absences still go through the locked path.
const counted=st=>{const n={get:0,set:0,del:0,mget:0,lock:0};const w={};for(const k of Object.keys(n))w[k]=(...a)=>{n[k]++;return st[k](...a)};w.n=n;w.reset=()=>{for(const k in n)n[k]=0};return w};
async function started(now,cfg=DUEL){const st=counted(memoryStore(()=>now.t)),A=P(1),B=P(2);
  const c=await handle(st,{...A,op:'create'},now.t,cfg);await handle(st,{...B,op:'join',code:c.room.code},now.t,cfg);return {st,A,B,id:c.room.id}}

test('duel store use: a quiet poll is one read with no lock and no write; presence is written every seenMs',async()=>{
  const now={t:1e12};const slow={...DUEL,coinMs:60000},{st,A,B,id}=await started(now,slow);
  st.reset();const v=await handle(st,{...A,op:'state',room:id},now.t+100,slow);
  assert.equal(v.match.phase,'coin');assert.deepEqual(st.n,{get:0,set:0,del:0,mget:1,lock:0});
  st.reset();await handle(st,{...A,op:'state',room:id},now.t+DUEL.seenMs+200,slow);
  assert.deepEqual(st.n,{get:0,set:1,del:0,mget:1,lock:0},'presence record once seenMs has passed');
  st.reset();await handle(st,{...A,op:'state',room:id},now.t+DUEL.seenMs+900,slow);assert.equal(st.n.set,0,'not again right away');
  assert.ok(v.room.players.every(p=>p.online));void B;
});

test('duel store use: a read after a deadline never misses it; two readers at once advance it once',async()=>{
  const now={t:1e12};const {st,A,B,id}=await started(now);
  const t=now.t+DUEL.coinMs+5;st.reset();
  const [a,b]=await Promise.all([handle(st,{...A,op:'state',room:id},t),handle(st,{...B,op:'state',room:id},t)]);
  assert.equal(a.match.phase,'pick');assert.equal(b.match.phase,'pick');assert.ok(st.n.lock>=1,'the deadline goes through the lock');
  // The pick timer runs out for both readers together: one category is chosen, one question shown to both.
  const t2=a.match.until+5;const [c,d]=await Promise.all([handle(st,{...A,op:'state',room:id},t2),handle(st,{...B,op:'state',room:id},t2)]);
  assert.equal(c.match.phase,'answer');assert.equal(c.match.q.no,d.match.q.no);assert.equal(c.match.q.cat,d.match.q.cat);assert.equal(c.match.q.q,d.match.q.q);
});

test('duel store use: a double submit counts once',async()=>{
  const now={t:1e12};const {st,A,B,id}=await started(now);
  let v=await handle(st,{...A,op:'state',room:id},now.t+DUEL.coinMs+5);const t=now.t+DUEL.coinMs+50;
  const p=v.room.players.findIndex(x=>x.team===v.match.turn)===0?A:B;
  v=await handle(st,{...p,op:'pick',room:id,cat:'bilim'},t);const q=v.match.q,k=bank.get(questions.find(x=>x[p.lang||'tr']?.q===q.q&&x.tr.q===q.q)?.id)?.a??0;
  const rs=await Promise.all([1,2].map(()=>handle(st,{...p,op:'answer',room:id,qno:q.no,choice:k},t+100)));
  assert.equal(rs.filter(r=>r.ok).length,1,'one answer is taken');assert.ok(rs.some(r=>r.error));
  const team=v.match.turn,medals=Object.values(rs.find(r=>r.ok).match.medals[team]).reduce((a,b)=>a+b,0);assert.ok(medals<=1);
});

test('duel store use: presence keeps a quiet-but-polling player in; a player gone for awayMs loses, back sooner is fine',async()=>{
  const now={t:1e12};const {st,A,B,id}=await started(now);
  // A polls every 2.5 s for two minutes; B polls only now and then but within awayMs.
  let t=now.t,last;for(;t<now.t+120000;t+=2500){last=await handle(st,{...A,op:'state',room:id},t);if((t-now.t)%40000<2500)await handle(st,{...B,op:'state',room:id},t)}
  assert.notEqual(last.match.phase,'done',JSON.stringify(last.match.reason));
  // B now stays away: A's next read after awayMs ends the match for A.
  const gone=t+DUEL.awayMs+10;let r;for(let x=t;x<=gone;x+=2500)r=await handle(st,{...A,op:'state',room:id},x);
  assert.equal(r.match.phase,'done');assert.equal(r.match.reason,'left');
  assert.equal(r.room.players.find(p=>p.me).team,r.match.winner,'the player who stayed wins');
});

test('duel store use: a store request limit becomes a plain "capacity" error',async()=>{
  const {storeError}=await import('../server/duel/service.js');
  const full=memoryStore();full.mget=full.get=async()=>{throw Error('ERR max requests limit exceeded. Limit: 500000, Usage: 500000')};
  const e=await handle(full,{...P(1),op:'state',room:'abcdefgh'}).catch(x=>x);assert.equal(storeError(e),'capacity');
  assert.equal(storeError(Error('429 too many requests')),'capacity');assert.equal(storeError(Error('fetch failed')),'server');
  const st=redisStore({KV_REST_API_URL:'https://x',KV_REST_API_TOKEN:'t'},async()=>({status:429,json:async()=>({})}));
  assert.equal(storeError(await st.get('k').catch(x=>x)),'capacity');
  const many=redisStore({KV_REST_API_URL:'https://x',KV_REST_API_TOKEN:'t'},async(u,o)=>({json:async()=>({result:JSON.parse(o.body).slice(1).map(k=>k==='a'?'{"x":1}':null)})}));
  assert.deepEqual(await many.mget(['a','b']),[{x:1},null]);
});

test('practice uses the real engine, private seats, category medals, a bot turn and a rematch',async()=>{
  const store=memoryStore(), cfg={...DUEL,coinMs:100,pickMs:5000,answerMs:10000,revealMs:100,winTotal:2};
  let room;
  const call=(op,time,extra={})=>handle(store,{pid:'practice-player-123',tab:'player-tab',lang:'en',op,room,...extra},time,cfg,seq(0));
  const first=await call('practice',0);
  assert.equal(first.match?.phase,'coin');
  room=first.room.id;
  assert.equal(first.room.kind,'practice');
  assert.equal((await call('state',1,{pid:'other-player-1234'})).error,'not-in-room');
  assert.equal((await call('join',1,{code:first.room.code})).error,'no-room');
  const human=async(time)=>{
    const a=await call('pick',time,{cat:'spor'});
    assert.equal(a.match.phase,'answer');
    assert.equal(a.match.q.a,undefined);
    const q=questions.find(q=>q.en.q===a.match.q.q&&q.en.o.join()===a.match.q.o.join());
    return call('answer',time+1,{qno:a.match.q.no,choice:q.a});
  };
  const r=await human(101);
  assert.equal(r.match.medals.blue.spor,1);
  assert.equal(r.match.levels.blue.spor,2);
  assert.equal((await call('state',202)).match.turn,'red');
  const bot=await call('state',3000);
  assert.equal(bot.match.phase,'answer');
  assert.equal((await call('answer',3001,{qno:bot.match.q.no,choice:0})).error,'not-your-turn');
  const reveal=await call('state',7000);
  assert.equal(reveal.match.last.team,'red');
  assert.equal(reveal.match.last.timedOut,false);
  await call('leave',7200);
  assert.equal((await call('state',7201)).match.phase,'done');
  assert.equal((await call('rematch',7202)).match.no,2);
});

test('practice: final turn leads to a shared timed tiebreak and a clean replay',async()=>{
  const store=memoryStore(),cfg={...DUEL,coinMs:100,revealMs:100,winTotal:1};
  const body={pid:'practice-player-tie',tab:'tab-tie',lang:'tr'};
  const call=(op,time,extra={})=>handle(store,{...body,op,...extra},time,cfg,seq(0));
  const right=q=>questions.find(x=>x.tr.q===q.q&&x.tr.o.join()===q.o.join()).a;
  const first=await call('practice',0);
  body.room=first.room.id;
  assert.equal(first.room.players[1].name,'Bilgisayar');
  const {match:{q}}=await call('pick',101,{cat:'spor'});
  await call('answer',102,{choice:right(q),qno:q.no});
  assert.equal((await call('state',203)).match.final.team,'red');
  const tie=await call('state',5010);
  assert.equal(tie.match.phase,'tie');
  const ans={choice:right(tie.match.q),qno:tie.match.q.no};
  await call('answer',5200,ans);
  assert.equal((await call('answer',5300,ans)).error,'already-answered');
  const end=await call('state',9200);
  assert.equal(end.match.phase,'done');
  assert.equal(end.match.winner,'blue');
  assert.equal(end.match.reason,'tiebreak');
  const next=await call('rematch',9300);
  assert.equal(next.match.phase,'coin');
  assert.equal(next.match.standing.blue.total,0);
  assert.equal(next.match.standing.red.total,0);
});
