// The duel's server side: rooms, room codes, the matchmaking queue and every player action. The rules are in
// engine.js; this file only stores rooms (through a store with get/set/del/lock), checks who is asking and
// returns view() for them. The same code runs in the local test server and in the Vercel function.
import {randomInt,randomBytes,createHash} from 'node:crypto';
import {DUEL} from '../../dist/assets/duel-config.js';
import {indexBank,startMatch,pick,answer,advance,view,finish} from './engine.js';
import questions from './bank.js';

export const bank=indexBank(questions);
export const cryptoRng={int:n=>randomInt(n)};
const CODE='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ttl=cfg=>Math.max(cfg.waitMs,cfg.doneMs)+60000;
const key={room:id=>'duel:room:'+id,code:c=>'duel:code:'+c,queue:'duel:queue',seen:(id,s)=>'duel:seen:'+id+':'+s};
// Presence lives in its own small record per seat, written at most every seenMs, so a poll that changes nothing
// costs one read and no lock. A room's own seen time and the record are merged: the later one counts.
// Kept well under tabMs, so an active tab is never mistaken for a quiet one.
const seenEvery=cfg=>Math.min(cfg.seenMs||10000,cfg.tabMs/2);
/** The room and both presence records in one read where the store can. */
async function readRoom(store,id){
  if(!store.mget)return store.get(key.room(id));
  const [room,s0,s1]=await store.mget([key.room(id),key.seen(id,0),key.seen(id,1)]);
  if(room)[s0,s1].forEach((t,i)=>{const x=room.players[i];if(x&&typeof t==='number'&&t>x.seen)x.seen=t});
  return room;
}
async function withSeen(store,room){
  if(!room||!store.mget)return room;
  const seen=await store.mget(room.players.map((_,i)=>key.seen(room.id,i)));
  room.players.forEach((p,i)=>{if(typeof seen[i]==='number'&&seen[i]>p.seen)p.seen=seen[i]});return room;
}
/** True when a deadline or an absence is due, or the player's details changed: only the locked path may act then. */
function due(room,p,me,now,cfg){
  if(expired(room,now,cfg)||p.tab!==me.tab||p.name!==me.name||!!p.signed!==me.signed||p.lang!==me.lang)return true;
  const m=room.match;
  return !!m&&m.phase!=='done'&&(now>=m.until||room.players.some(x=>now-x.seen>cfg.awayMs));
}
/** Store errors: a provider's request limit becomes 'capacity' (a plain message for players), anything else 'server'. */
export const storeError=e=>/limit exceeded|max requests|quota|too many requests|\b429\b/i.test(String(e?.message||e))?'capacity':'server';
// Player ids stay secret: rooms keep only a hash of them.
const hashId=pid=>createHash('sha256').update('collon-duel:'+pid).digest('base64url').slice(0,22);

function who(body){
  const pid=String(body.pid||''),tab=String(body.tab||'');
  if(!/^[A-Za-z0-9_-]{16,64}$/.test(pid)||!/^[A-Za-z0-9_-]{6,64}$/.test(tab))return null;
  const name=String(body.name||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,24)||(body.lang==='en'?'Guest':'Misafir');
  return {id:hashId(pid),tab,name,signed:!!body.signed,lang:body.lang==='en'?'en':'tr'};
}
const seatOf=(room,id)=>room.players.findIndex(p=>p.id===id);

function newRoom(kind,player,now){
  return {id:randomBytes(9).toString('base64url'),code:Array.from({length:5},()=>CODE[randomInt(CODE.length)]).join(''),kind,created:now,status:'waiting',
    players:[{...player,seen:now}],match:null,asked:[]};
}

/** Expiry: an open room nobody joined, or a finished match nobody restarted. */
function expired(room,now,cfg){
  if(room.status==='waiting')return now-room.created>cfg.waitMs;
  if(room.match?.phase==='done')return now-(room.match.until||now)>cfg.doneMs;
  return false;
}

/**
 * Handles one request. body.op is create, join, queue, cancel, state, pick, answer, rematch, leave or takeover.
 * Returns {ok:true, ...view} or {error}.
 */
export async function handle(store,body,now=Date.now(),cfg=DUEL,rng=cryptoRng){
  const me=who(body||{});if(!me)return {error:'bad-player'};
  const op=body.op;

  if(op==='create'){
    let room;for(let i=0;i<5;i++){room=newRoom('room',me,now);if(!await store.get(key.code(room.code)))break}
    await store.set(key.room(room.id),room,ttl(cfg));await store.set(key.code(room.code),room.id,cfg.waitMs);
    return {ok:true,...view(room,0,now,bank,cfg)};
  }
  if(op==='join'){
    const code=String(body.code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
    const id=await store.get(key.code(code));if(!id)return {error:'no-room'};
    return store.lock(key.room(id),async()=>{
      const room=await store.get(key.room(id));if(!room||expired(room,now,cfg))return {error:'no-room'};
      return seat(store,room,me,now,cfg,rng);
    });
  }
  if(op==='queue'){
    return store.lock(key.queue,async()=>{
      const wait=await store.get(key.queue);
      if(wait){
        const room=await withSeen(store,await store.get(key.room(wait)));
        const host=room?.players[0];
        // Someone else is waiting and still there: start the match with them.
        if(room&&room.status==='waiting'&&host.id!==me.id&&now-host.seen<cfg.tabMs*2&&!expired(room,now,cfg)){
          await store.del(key.queue);
          return store.lock(key.room(room.id),async()=>seat(store,room,me,now,cfg,rng));
        }
        if(room&&room.status==='waiting'&&host.id===me.id)return {ok:true,...view(room,0,now,bank,cfg)};
      }
      const room=newRoom('queue',me,now);
      await store.set(key.room(room.id),room,ttl(cfg));await store.set(key.queue,room.id,cfg.waitMs);
      return {ok:true,...view(room,0,now,bank,cfg)};
    });
  }

  // Everything else acts on a room the player is in.
  const id=String(body.room||'');if(!/^[A-Za-z0-9_-]{6,20}$/.test(id))return {error:'no-room'};
  // A poll that changes nothing: one read (room and presence together), no lock, no room write.
  if(op==='state'&&store.mget){
    const room=await readRoom(store,id);if(!room)return {error:'no-room'};
    const s=seatOf(room,me.id);if(s<0)return {error:'not-in-room'};
    const p=room.players[s];
    if(!due(room,p,me,now,cfg)){
      if(now-p.seen>=seenEvery(cfg))await store.set(key.seen(id,s),now,ttl(cfg));
      p.seen=now;
      return {ok:true,...view(room,s,now,bank,cfg)};
    }
  }
  return store.lock(key.room(id),async()=>{
    const room=await readRoom(store,id);if(!room)return {error:'no-room'};
    const s=seatOf(room,me.id);if(s<0)return {error:'not-in-room'};
    const p=room.players[s];
    if(expired(room,now,cfg)){await drop(store,room);return {error:'expired'}}
    // One tab per player: another tab may take over only when asked or when this one has gone quiet.
    if(p.tab!==me.tab){
      if(op!=='takeover'&&now-p.seen<cfg.tabMs)return {error:'other-tab'};
      p.tab=me.tab;
    }
    p.seen=now;p.name=me.name;p.signed=me.signed;p.lang=me.lang;
    let err=null;
    advance(room,now,bank,rng,cfg);
    const m=room.match;
    if(op==='cancel'){
      if(room.status!=='waiting')err='started';
      else{await drop(store,room);return {ok:true,closed:true}}
    }
    else if(op==='pick')err=pick(room,p.team,String(body.cat||''),now,bank,rng,cfg);
    else if(op==='answer')err=answer(room,p.team,Number(body.qno),Number(body.choice),now,bank,cfg);
    else if(op==='leave'){
      if(m&&m.phase!=='done'){finish(m,p.team==='blue'?'red':'blue','left',now)}
      else if(room.status==='waiting'){await drop(store,room);return {ok:true,closed:true}}
      p.left=true;
    }
    else if(op==='rematch'){
      if(!m||m.phase!=='done')err='not-done';
      else if(room.players.length<2||room.players.some(x=>x.left))err='opponent-left';
      else{m.rematch[s]=true;if(m.rematch[0]&&m.rematch[1])startMatch(room,now,rng,cfg)}
    }
    else if(!['state','takeover'].includes(op))err='bad-op';
    await store.set(key.room(room.id),room,ttl(cfg));
    return err?{error:err,...view(room,s,now,bank,cfg)}:{ok:true,...view(room,s,now,bank,cfg)};
  });
}

/** Seats a second player (or welcomes back one already in the room) and starts the match. */
async function seat(store,room,me,now,cfg,rng){
  let s=seatOf(room,me.id);
  if(s<0){
    if(room.players.length>=2)return {error:'full'};
    room.players.push({...me,seen:now});s=1;
    room.status='playing';startMatch(room,now,rng,cfg);
    await store.del(key.code(room.code));
  }
  room.players[s].seen=now;room.players[s].tab=me.tab;
  await store.set(key.room(room.id),room,ttl(cfg));
  return {ok:true,...view(room,s,now,bank,cfg)};
}
async function drop(store,room){await store.del(key.room(room.id));for(let i=0;i<room.players.length;i++)await store.del(key.seen(room.id,i));await store.del(key.code(room.code));if(await store.get(key.queue)===room.id)await store.del(key.queue)}

/** In-memory store for the local server and tests. Locks run one after another per key. */
export function memoryStore(clock=()=>Date.now()){
  const data=new Map(),chains=new Map();
  return {
    async get(k){const v=data.get(k);if(!v)return null;if(v.until<clock()){data.delete(k);return null}return structuredClone(v.value)},
    async mget(ks){const out=[];for(const k of ks)out.push(await this.get(k));return out},
    async set(k,value,ms){data.set(k,{value:structuredClone(value),until:clock()+ms})},
    async del(k){data.delete(k)},
    lock(k,fn){const prev=chains.get(k)||Promise.resolve(),run=prev.then(fn,fn);chains.set(k,run.catch(()=>{}));return run},
    size:()=>data.size
  };
}
