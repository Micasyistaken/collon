import {dailySample} from './daily-core.js';
import {skipped} from './daily-seeds.js?v=20261216';

// Content for a day comes from decks that start here. Earlier days keep their original selection code.
export const DECK_START='2026-12-16';
const DAY=86400000,ordinal=day=>Math.round(Date.parse(day)/DAY);
const addDays=(day,n)=>new Date((ordinal(day)+n)*DAY).toISOString().slice(0,10);

/**
 * Deals `count` cards a day from a shuffled deck. Every card appears once per pass; between passes only
 * neighbouring quarters are reshuffled, so a card rests for at least three quarters of a pass.
 */
export function deal(items,day,key,count=1,from=DECK_START){
  const size=items.length,quarter=Math.ceil(size/4);
  if(size<count||count<1)throw new RangeError('Not enough cards');
  const deck=dailySample(items,'deck',key,size),passes=new Map();
  const card=n=>{
    const pass=Math.floor(n/size),at=n%size,block=Math.floor(at/quarter),id=pass+':'+block;
    if(!passes.has(id)){const part=deck.slice(block*quarter,(block+1)*quarter);passes.set(id,pass?dailySample(part,'pass'+id,key,part.length):part)}
    return passes.get(id)[at%quarter];
  };
  const first=(ordinal(day)-ordinal(from))*count;
  if(!(first>=0))throw new RangeError('Deck has not started');
  return Array.from({length:count},(_,i)=>card(first+i));
}

const histories=new Map();
/**
 * For games with rules about what fits together. `choose(order,day)` gets all items, longest rested first,
 * and returns the ones used that day. The run is replayed from `from`, so every browser agrees.
 */
export function rested(items,day,key,count,choose,from=DECK_START){
  const n=ordinal(day)-ordinal(from);if(!(n>=0))throw new RangeError('Deck has not started');
  let run=histories.get(key);if(!run||run.items!==items){run={items,last:new Map(),days:[],sets:new Set()};histories.set(key,run)}
  const cycle=items.length/count;
  while(run.days.length<=n){
    const at=run.days.length,today=addDays(from,at);
    // A little noise keeps the same company from meeting again every pass.
    const noise=new Map(dailySample(items,today,key,items.length).map((item,i)=>[item,i/items.length]));
    const due=item=>run.last.has(item)?run.last.get(item)+noise.get(item)*cycle/4:noise.get(item)*cycle-cycle;
    const order=items.map(item=>[due(item),item]).sort((a,b)=>a[0]-b[0]).map(pair=>pair[1]);
    let chosen,set;
    // The same company never meets twice: if it would, the longest-rested item waits one more day.
    for(let skip=0;skip<9;skip++){chosen=choose(order.slice(skip),today);set=chosen.map(item=>items.indexOf(item)).sort((a,b)=>a-b).join();if(count===1||!run.sets.has(set))break}
    run.sets.add(set);chosen.forEach(item=>run.last.set(item,at));run.days.push(chosen);
  }
  return run.days[n];
}

/** The day whose generated board is used today: days that would repeat an earlier board are skipped. */
export function seedDay(game,day,from=DECK_START){
  let n=ordinal(day)-ordinal(from);if(!(n>=0))throw new RangeError('Deck has not started');
  for(const gap of skipped[game])if(gap<=n)n++;else break;
  return addDays(from,n);
}
