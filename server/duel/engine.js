// Rules of the 1v1 medallion duel. Pure functions over plain objects: the service stores the room, passes the time
// and a random source in, and sends each player only what view() returns. Nothing here reads a clock or Math.random.
import {DUEL} from '../../dist/assets/duel-config.js';

export const TEAMS=['blue','red'];
const other=t=>t==='blue'?'red':'blue';
const CATS=DUEL.categories.map(c=>c.id);

/** A level for this player in this category: medallions held there + 1, capped. */
export const levelFor=(match,team,cat,cfg=DUEL)=>Math.min(cfg.maxLevel,(match.medals[team][cat]||0)+1);

/** Medallion totals and the two routes to a win. */
export function standing(match,team,cfg=DUEL){
  const m=match.medals[team],total=CATS.reduce((n,c)=>n+(m[c]||0),0),cats=CATS.filter(c=>m[c]>0).length;
  const every=cfg.winEvery&&cats===CATS.length,enough=total>=cfg.winTotal;
  // Match point: one more correct answer, in some category the player may choose, wins.
  const point=!every&&!enough&&((cfg.winEvery&&cats===CATS.length-1)||total===cfg.winTotal-1);
  return {total,cats,won:every||enough,route:every?'every':enough?'total':null,point};
}

/**
 * Chooses a question: the wanted level first, then the nearest harder levels, then the nearest easier ones, never
 * one already asked in this room. Turkish-only questions are used only when both players play in Turkish.
 */
export function chooseQuestion(bank,cat,level,asked,localOk,rng,cfg=DUEL){
  const order=[level];for(let l=level+1;l<=cfg.maxLevel;l++)order.push(l);for(let l=level-1;l>=1;l--)order.push(l);
  for(const l of order){
    const list=bank.byCat(cat,l).filter(q=>!asked.has(q.id)&&(localOk||!q.local));
    if(list.length)return list[rng.int(list.length)];
  }
  return null;
}

/** Index the bank once: questions by category and level. */
export function indexBank(list){
  const by=new Map(),ids=new Map();
  for(const q of list){const k=q.cat+':'+q.level;(by.get(k)||by.set(k,[]).get(k)).push(q);ids.set(q.id,q)}
  return {byCat:(c,l)=>by.get(c+':'+l)||[],get:id=>ids.get(id),size:list.length};
}

/** A new match between the two seated players: random teams, then a fair coin decides who starts. */
export function startMatch(room,now,rng,cfg=DUEL){
  const blueSeat=rng.int(2),face=rng.int(2)?'red':'blue';
  room.players.forEach((p,i)=>p.team=i===blueSeat?'blue':'red');
  room.match={no:(room.match?.no||0)+1,phase:'coin',coin:face,turn:face,until:now+cfg.coinMs,
    medals:{blue:{},red:{}},turns:0,q:null,last:null,winner:null,route:null,reason:null,rematch:{},
    // The starter's finished route waits while the second player takes a last turn (see resolve).
    pending:null,final:false,tie:null};
  room.asked=room.asked||[];
  return room.match;
}

function startPick(match,now,cfg){match.phase='pick';match.q=null;match.until=now+cfg.pickMs}

/** The player on turn chooses a category; the question is drawn at their level there. */
export function pick(room,team,cat,now,bank,rng,cfg=DUEL){
  const m=room.match;
  if(!m||m.phase!=='pick')return 'not-picking';
  if(m.turn!==team)return 'not-your-turn';
  if(!CATS.includes(cat))return 'unknown-category';
  const level=levelFor(m,team,cat,cfg),asked=new Set(room.asked),localOk=room.players.every(p=>p.lang==='tr');
  const q=chooseQuestion(bank,cat,level,asked,localOk,rng,cfg);
  if(!q)return 'no-question';
  room.asked.push(q.id);
  m.turns++;
  m.q={no:m.turns,id:q.id,cat,level,asked:level,team,at:now,given:null};
  m.phase='answer';m.until=now+cfg.answerMs;
  return null;
}

/** An answer to the open question. qno guards against a late or repeated submit. */
export function answer(room,team,qno,choice,now,bank,cfg=DUEL){
  const m=room.match;
  if(m?.phase==='tie')return tieAnswer(room,team,qno,choice,now,bank,cfg);
  if(!m||m.phase!=='answer')return 'not-answering';
  if(m.turn!==team)return 'not-your-turn';
  if(m.q.no!==qno)return 'stale';
  if(!Number.isInteger(choice)||choice<0||choice>3)return 'bad-choice';
  resolve(room,choice,now,bank,cfg);
  return null;
}

function resolve(room,choice,now,bank,cfg){
  const m=room.match,q=bank.get(m.q.id),team=m.turn,correct=choice===q.a;
  if(correct)m.medals[team][m.q.cat]=(m.medals[team][m.q.cat]||0)+1;
  m.last={no:m.q.no,team,cat:m.q.cat,level:m.q.level,id:q.id,given:choice,answer:q.a,correct,timedOut:choice==null};
  const s=standing(m,team,cfg),rival=other(team);
  if(m.final){
    // The second player's last turn: matching the starter's route leads to a tiebreak, anything else ends it.
    if(s.won)m.tie={round:0,max:cfg.tieRounds,route:s.route};
    else{m.winner=rival;m.route=m.pending.route;m.reason='medals'}
  }else if(s.won){
    // The starter has had one turn more. If one medallion could still finish a route for the second player,
    // they get one last turn; otherwise the starter wins now.
    if(cfg.lastTurn!==false&&team===m.coin&&standing(m,rival,cfg).point)m.pending={team,route:s.route};
    else{m.winner=team;m.route=s.route;m.reason='medals'}
  }
  m.phase='reveal';m.until=now+cfg.revealMs;
}

/** Tiebreak: one question at level 2 in a random category, shown to both players at once. */
function startTie(room,now,bank,rng,cfg){
  const m=room.match,cat=CATS[rng.int(CATS.length)],localOk=room.players.every(p=>p.lang==='tr');
  const q=chooseQuestion(bank,cat,cfg.tieLevel,new Set(room.asked),localOk,rng,cfg)||CATS.map(c=>chooseQuestion(bank,c,cfg.tieLevel,new Set(room.asked),localOk,rng,cfg)).find(Boolean);
  if(!q){finish(m,null,'draw',now);return}
  room.asked.push(q.id);m.turns++;m.tie.round++;
  m.q={no:m.turns,id:q.id,cat,level:q.level,asked:cfg.tieLevel,team:null,at:now,tie:true};
  m.tie.given={};m.phase='tie';m.until=now+cfg.answerMs;
}

function tieAnswer(room,team,qno,choice,now,bank,cfg){
  const m=room.match;
  if(m.q.no!==qno)return 'stale';
  if(m.tie.given[team])return 'already-answered';
  if(!Number.isInteger(choice)||choice<0||choice>3)return 'bad-choice';
  // The time the server received it settles two right answers.
  m.tie.given[team]={choice,ms:now-m.q.at};
  if(TEAMS.every(t=>m.tie.given[t]))resolveTie(room,now,bank,cfg);
  return null;
}

function resolveTie(room,now,bank,cfg){
  const m=room.match,q=bank.get(m.q.id),g=m.tie.given,right={};
  for(const t of TEAMS)right[t]=!!g[t]&&g[t].choice===q.a;
  let win=null;
  if(right.blue!==right.red)win=right.blue?'blue':'red';
  else if(right.blue&&g.blue.ms!==g.red.ms)win=g.blue.ms<g.red.ms?'blue':'red';
  m.last={no:m.q.no,tie:true,round:m.tie.round,cat:m.q.cat,level:m.q.level,id:q.id,answer:q.a,
    given:{blue:g.blue?.choice??null,red:g.red?.choice??null},ms:{blue:g.blue?.ms??null,red:g.red?.ms??null},correct:right,winner:win};
  if(win){m.winner=win;m.route='tiebreak';m.reason='tiebreak'}
  else if(m.tie.round>=m.tie.max){m.winner=null;m.route=null;m.reason='draw'}
  m.q=null;m.phase='reveal';m.until=now+cfg.revealMs;
}

/** Moves the match on when a deadline has passed: coin, pick and answer timers, the reveal, players who left. */
export function advance(room,now,bank,rng,cfg=DUEL){
  const m=room.match;if(!m||m.phase==='done')return false;
  let changed=false;
  for(let guard=0;guard<8;guard++){
    // A player not seen for awayMs has left: the other one wins.
    const gone=room.players.find(p=>now-p.seen>cfg.awayMs);
    if(gone){finish(m,other(gone.team),'left',now);return true}
    if(now<m.until)break;
    changed=true;
    // Each phase starts when the last one ran out, so a late request sees the same sequence as a punctual one.
    if(m.phase==='coin')startPick(m,m.until,cfg);
    else if(m.phase==='pick'){
      // Time ran out: a random category is chosen for the player on turn.
      const err=pick(room,m.turn,CATS[rng.int(CATS.length)],m.until,bank,rng,cfg);
      if(err)startPick(m,now,cfg);
    }
    else if(m.phase==='answer')resolve(room,null,m.until,bank,cfg);
    else if(m.phase==='tie')resolveTie(room,m.until,bank,cfg);
    else if(m.phase==='reveal'){
      if(m.winner||m.reason==='draw'){finish(m,m.winner,m.reason,now);break}
      if(m.tie){startTie(room,m.until,bank,rng,cfg);continue}
      m.turn=other(m.turn);
      if(m.pending&&!m.final)m.final=true;
      startPick(m,m.until,cfg);
    }
  }
  return changed;
}

export function finish(m,winner,reason,now){
  m.phase='done';m.winner=winner;m.reason=reason;m.until=now;m.q=null;
  if(reason!=='medals'&&reason!=='tiebreak')m.route=null;
}

/** What one player may see. The right answer of an open question is never in it. */
export function view(room,seat,now,bank,cfg=DUEL){
  const me=room.players[seat],m=room.match,lang=me?.lang==='en'?'en':'tr';
  const out={room:{id:room.id,code:room.code,kind:room.kind,status:room.status,players:room.players.map((p,i)=>({name:p.name,signed:!!p.signed,team:p.team||null,me:i===seat,online:now-p.seen<cfg.tabMs*2}))},now};
  if(!m)return out;
  const text=id=>{const q=bank.get(id);return q?{q:q[lang].q,o:q[lang].o,src:q.src}:null};
  const levels={};for(const t of TEAMS){levels[t]={};for(const c of CATS)levels[t][c]=levelFor(m,t,c,cfg)}
  out.match={no:m.no,phase:m.phase,turn:m.turn,until:m.until,coin:m.coin,medals:m.medals,levels,
    standing:{blue:standing(m,'blue',cfg),red:standing(m,'red',cfg)},turns:m.turns,winner:m.winner,route:m.route,reason:m.reason,
    rematch:Object.keys(m.rematch||{}).map(Number),starter:m.coin,
    final:m.final?{team:other(m.pending.team),route:m.pending.route}:m.pending?{team:other(m.pending.team),route:m.pending.route,next:true}:null,
    tie:m.tie?{round:m.tie.round,max:m.tie.max,answered:Object.fromEntries(TEAMS.map(t=>[t,!!m.tie.given?.[t]])),mine:m.tie.given?.[me?.team]?.choice??null}:null};
  if(m.q)out.match.q={no:m.q.no,team:m.q.team,cat:m.q.cat,level:m.q.level,tie:!!m.q.tie,...text(m.q.id),src:undefined};
  if(m.last)out.match.last={...m.last,id:undefined,...text(m.last.id)};
  return out;
}
