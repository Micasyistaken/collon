// Rules of the 1v1 medallion duel. Pure functions over plain objects: the service stores the room, passes the time
// and a random source in, and sends each player only what view() returns. Nothing here reads a clock or Math.random.
import {DUEL,SHORT_CATS} from '../../dist/assets/duel-config.js';

export const TEAMS=['blue','red'];
const other=t=>t==='blue'?'red':'blue';
const CATS=DUEL.categories.map(c=>c.id);

const categories=m=>m.mode==='short'?SHORT_CATS:CATS;
const available=m=>categories(m).filter(c=>m.mode!=='short'||!m.medals[m.turn][c]);

/** A level for this player in this category: medallions held there + 1, capped. */
export const levelFor=(match,team,cat,cfg=DUEL)=>Math.min(cfg.maxLevel,(match.medals[team][cat]||0)+1);

/** Medallion totals and the two routes to a win. */
export function standing(match,team,cfg=DUEL){
  const ids=categories(match),m=match.medals[team],total=ids.reduce((n,c)=>n+(m[c]||0),0),cats=ids.filter(c=>m[c]>0).length;
  const every=cfg.winEvery&&cats===ids.length,enough=match.mode!=="short"&&total>=cfg.winTotal;
  // Match point: one more correct answer, in some category the player may choose, wins.
  const point=!every&&!enough&&((cfg.winEvery&&cats===ids.length-1)||(match.mode!=="short"&&total===cfg.winTotal-1));
  return {total,cats,won:every||enough,route:every?'every':enough?'total':null,point};
}

/**
 * Chooses a question: the wanted level first, then the nearest harder levels, then the nearest easier ones, never
 * one already asked in this room. Turkish-only questions are used only when both players play in Turkish.
 */
function family(q){
  if(q.family)return q.family;
  if(q.cat==='film')return q.id.startsWith('wd-tv-')?'tv':'film';
  if(q.cat==='eglence')return /^wd-(game|developer)-/.test(q.id)?'game':'music';
  return q.id.startsWith('wd-')?q.id.split('-')[1]:q.id.split('-')[0];
}
export function selectionFamily(q){
  if(q.cat==='tarih'){
    if(q.family==='timeline')return 'timeline';
    if(/^wd-(event|battle)-/.test(q.id))return 'year';
    if(q.id.startsWith('q_'))return 'pool';
  }
  if(q.cat==='film'){
    if(/^wd-(film|director)-/.test(q.id))return 'director';
    if(q.id.startsWith('wd-tv-'))return 'television';
    if(q.id.startsWith('wd-oscar-'))return 'award';
    if(q.id.startsWith('q_'))return 'pool';
  }
  if(q.cat==='yemek'&&/^(dish-|wd-(drink|cheese|origin)-)/.test(q.id))return 'origin';
  return family(q);
}
export function chooseQuestion(bank,cat,level,asked,localOk,rng,cfg=DUEL,mode='classic'){
  const order=[level];for(let l=level+1;l<=cfg.maxLevel;l++)order.push(l);for(let l=level-1;l>=1;l--)order.push(l);
  for(const l of order){
    const mix=mode==='short'&&cat==='eglence';
    const pool=mix?bank.byCat(cat,l).concat(bank.byCat('film',l)):bank.byCat(cat,l);
    let list=pool.filter(q=>!asked.has(q.id)&&(localOk||!q.local));
    // Bank levels rank popularity within a subject. Specialist families can still be
    // obscure at level 1, so reserve technical formulas and dates for later rounds.
    if(l<=2){
      const core=list.filter(q=>!/^pubchem-|^mb-|^wd-(origin|founded|highpoint|discovery)-/.test(q.id));
      if(core.length)list=core;
    }
    // Identical stems with different answer options still feel like a repeated question.
    // Keep the old pool as a fallback so a long match never runs out of questions.
    const prior=[...asked].map(id=>bank.get(id)).filter(Boolean);
    const stemsTr=new Set(prior.map(q=>q.tr?.q).filter(Boolean));
    const stemsEn=new Set(prior.map(q=>q.en?.q).filter(Boolean));
    const fresh=list.filter(q=>!stemsTr.has(q.tr?.q)&&!stemsEn.has(q.en?.q));
    if(fresh.length)list=fresh;
    if(cat==='spor'&&list.length){
      const roll=rng.int(100),sport=roll<60?'football':roll<85?'basketball':'other';
      const preferred=list.filter(q=>q.sport===sport);
      if(sport==='football'&&preferred.length){
        // Give each subject a chance, independent of the number of seasons imported.
        const topic=q=>q.topic||(q.id.startsWith('q_')?'stars':q.family==='football'?'premier':
          ({stadium:'grounds',ground:'grounds',winner:'cups',wc:'cups',euro:'cups'}[q.id.split('-')[1]]||q.id.split('-')[1]));
        const groups=new Map();
        for(const q of preferred){
          const k=topic(q);
          if(!groups.has(k))groups.set(k,[]);
          groups.get(k).push(q);
        }
        const recent=[...asked].reverse().map(id=>bank.get(id)).filter(q=>q?.sport==='football').map(topic);
        const excluded=recent.slice(0,Math.min(3,groups.size-1));
        const topics=[...groups.keys()].filter(k=>!excluded.includes(k));
        // Individual domestic competitions are a smaller part of a global quiz.
        if(topics.length>1&&topics.includes('premier')&&rng.int(2))topics.splice(topics.indexOf('premier'),1);
        const batch=groups.get(topics[rng.int(topics.length)]);
        return batch[rng.int(batch.length)];
      }
      if(sport==='other'&&l<=2){
        const stars=preferred.filter(q=>q.id.startsWith('wd-athlete-'));
        if(stars.length&&rng.int(3)!==0)return stars[rng.int(stars.length)];
      }
      if(preferred.length){
        const group=q=>q.family||q.id.split('-')[1];
        const last=[...asked].reverse().map(id=>bank.get(id)).find(q=>q?.sport===sport);
        const fresh=last?preferred.filter(q=>group(q)!==group(last)):[];
        const options=fresh.length?fresh:preferred;
        return options[rng.int(options.length)];
      }
    }
    if(list.length&&(cat==='genel'||mix||cat==='eglence'||cat==='tarih'||cat==='film')){
      const groups=new Map();
      for(const q of list){const k=selectionFamily(q);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(q)}
      const recent=prior.reverse().filter(q=>q.cat===cat||(mix&&q.cat==='film')).map(selectionFamily);
      const keys=[...groups.keys()].filter(k=>!recent.slice(0,Math.min(4,groups.size-1)).includes(k));
      if(keys.length>1&&keys.includes('heritage')&&rng.int(4)!==0)keys.splice(keys.indexOf('heritage'),1);
      const batch=groups.get(keys[rng.int(keys.length)]);
      return batch[rng.int(batch.length)];
    }
    if(list.length)return list[rng.int(list.length)];
  }
  return null;
}

/** Index the bank once: questions by category and level. */
export function indexBank(list,legacy=[]){
  const by=new Map(),ids=new Map(legacy.map(q=>[q.id,q]));
  for(const q of list){const k=q.cat+':'+q.level;(by.get(k)||by.set(k,[]).get(k)).push(q);ids.set(q.id,q)}
  return {byCat:(c,l)=>by.get(c+':'+l)||[],get:id=>ids.get(id),size:list.length};
}

/** A new match between the two seated players: random teams, then a fair coin decides who starts. */
export function startMatch(room,now,rng,cfg=DUEL,bank){
  const blueSeat=rng.int(2),face=rng.int(2)?'red':'blue';
  room.players.forEach((p,i)=>p.team=i===blueSeat?'blue':'red');
  room.match={mode:room.mode||'classic',no:(room.match?.no||0)+1,phase:'coin',coin:face,turn:face,until:now+cfg.coinMs,
    medals:{blue:{},red:{}},turns:0,q:null,last:null,winner:null,route:null,reason:null,rematch:{},
    // The starter's finished route waits while the second player takes a last turn (see resolve).
    pending:null,final:false,tie:null};
  room.asked=room.asked||[];
  if(room.mode==='sync'){
    Object.assign(room.match,{length:room.length,scores:{blue:0,red:0},turn:null,coin:null,golden:false,phase:'ready'});
  }
  return room.match;
}

function startPick(match,now,cfg){match.phase='pick';match.q=null;match.until=now+cfg.pickMs}

/** The player on turn chooses a category; the question is drawn at their level there. */
export function pick(room,team,cat,now,bank,rng,cfg=DUEL){
  const m=room.match;
  if(!m||m.phase!=='pick')return 'not-picking';
  if(m.turn!==team)return 'not-your-turn';
  if(!available(m).includes(cat))return 'unknown-category';
  const level=levelFor(m,team,cat,cfg),asked=new Set(room.asked),localOk=room.players.every(p=>p.lang==='tr');
  const q=chooseQuestion(bank,cat,level,asked,localOk,rng,cfg,m.mode);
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
  if(m?.phase==='shared'){
    if(qno!==m.q.no)return 'stale';
    if(m.given[team]!=null)return 'already-answered';
    if(!Number.isInteger(choice)||choice<0||choice>3)return 'bad-choice';
    m.given[team]=choice;
    return null; // even two early answers stay hidden until the common deadline
  }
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
function nextShared(room,now,bank,rng,cfg){
  const m=room.match,local=room.players.every(p=>p.lang==='tr');
  const order=CATS.filter(c=>c!==m.last?.cat);
  while(order.length){
    const cat=order.splice(rng.int(order.length),1)[0];
    const q=chooseQuestion(bank,cat,1+rng.int(2),new Set(room.asked),local,rng,{...cfg,maxLevel:2});
    if(!q)continue;
    room.asked.push(q.id);
    m.phase='shared';m.until=now+cfg.answerMs;m.given={};m.votes=null;m.last=null;
    m.q={id:q.id,cat,level:q.level,at:now,no:++m.turns,team:null};
    return;
  }
  finish(m,null,'draw',now);
}
function revealShared(m,bank){
  const q=bank.get(m.q.id),correct={};
  for(const team of TEAMS){
    correct[team]=m.given[team]===q.a;
    if(correct[team])m.scores[team]++;
  }
  m.last={id:q.id,cat:q.cat,no:m.turns,answer:q.a,correct,given:m.given,shared:true};
  m.q=null;m.phase='reveal';
}
export function vote(room,team,value,now,bank,rng,cfg=DUEL){
  const m=room.match;
  if(m?.phase!=='vote')return 'not-voting';
  if(!['draw','continue'].includes(value)||m.votes[team])return 'bad-vote';
  m.votes[team]=value;
  if(room.kind==='practice')m.votes[room.players[1].team]=value;
  if(TEAMS.every(t=>m.votes[t])){
    if(TEAMS.every(t=>m.votes[t]==='continue')){m.golden=true;m.phase='ready';m.until=now+cfg.coinMs}
    else finish(m,null,'draw',now);
  }
  return null;
}

function startTie(room,now,bank,rng,cfg){
  const m=room.match,ids=categories(m),cat=ids[rng.int(ids.length)],localOk=room.players.every(p=>p.lang==='tr');
  const q=chooseQuestion(bank,cat,cfg.tieLevel,new Set(room.asked),localOk,rng,cfg,m.mode)||ids.map(c=>chooseQuestion(bank,c,cfg.tieLevel,new Set(room.asked),localOk,rng,cfg,m.mode)).find(Boolean);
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
    if(m.mode==='sync'){
      if(m.phase==='ready')nextShared(room,now,bank,rng,cfg);
      else if(m.phase==='shared'){revealShared(m,bank);m.until=now+cfg.revealMs}
      else if(m.phase==='vote')finish(m,null,'draw',now);
      else if(m.turns>=m.length&&m.scores.blue!==m.scores.red){
        finish(m,m.scores.blue>m.scores.red?'blue':'red',m.golden?'golden':'score',now);
      }else if(m.turns===m.length){m.phase='vote';m.votes={};m.until=now+30000}
      else nextShared(room,now,bank,rng,cfg);
      break;
    }
    if(m.phase==='coin')startPick(m,m.until,cfg);
    else if(m.phase==='pick'){
      // Time ran out: a random category is chosen for the player on turn.
      const opts=available(m);const err=pick(room,m.turn,opts[rng.int(opts.length)],m.until,bank,rng,cfg);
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
  const out={room:{id:room.id,code:room.code,kind:room.kind,mode:room.mode||'classic',length:room.length,status:room.status,players:room.players.map((p,i)=>({name:p.name,signed:!!p.signed,team:p.team||null,me:i===seat,online:now-p.seen<cfg.tabMs*2}))},now};
  if(!m)return out;
  const text=id=>{const q=bank.get(id);return q?{q:q[lang].q,o:q[lang].o,src:q.src}:null};
  const levels={};for(const t of TEAMS){levels[t]={};for(const c of CATS)levels[t][c]=levelFor(m,t,c,cfg)}
  out.match={no:m.no,phase:m.phase,turn:m.turn,until:m.until,coin:m.coin,medals:m.medals,levels,
    standing:{blue:standing(m,'blue',cfg),red:standing(m,'red',cfg)},turns:m.turns,winner:m.winner,route:m.route,reason:m.reason,
    rematch:Object.keys(m.rematch||{}).map(Number),starter:m.coin,
    final:m.final?{team:other(m.pending.team),route:m.pending.route}:m.pending?{team:other(m.pending.team),route:m.pending.route,next:true}:null,
    tie:m.tie?{round:m.tie.round,max:m.tie.max,answered:Object.fromEntries(TEAMS.map(t=>[t,!!m.tie.given?.[t]])),mine:m.tie.given?.[me?.team]?.choice??null}:null};
  if(m.mode==='sync')Object.assign(out.match,{scores:m.scores,golden:m.golden,
    mine:m.phase==='shared'?m.given[me.team]??null:null,vote:m.votes?.[me.team]||null});
  if(m.q)out.match.q={no:m.q.no,team:m.q.team,cat:m.q.cat,level:m.q.level,tie:!!m.q.tie,...text(m.q.id),src:undefined};
  if(m.last)out.match.last={...m.last,id:undefined,...text(m.last.id)};
  return out;
}
