import test from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../scripts/daily-content-capacity.mjs';
import {deal,rested,seedDay,DECK_START} from '../dist/assets/daily-deck.js';

// Games whose content has a real ceiling below a year. Remove a line when the game gets more content.
const CEILING={border:200,'food-duel':90,'food-atlas':180};
// Shortest rest, in days, of a single event, country or card.
const REST={map:24,history:18,flag:40,orbs:40};
// Retired games, and the practice game that has no daily board.
const OFF=new Set('path queens domino nodes estimate districts lawn merge'.split(' '));
const addDays=n=>new Date(Date.parse(DECK_START)+n*864e5).toISOString().slice(0,10);

test('no daily game repeats a whole day within a year',()=>{
  for(const g of measure(730)){
    if(OFF.has(g.id))continue;
    assert.equal(g.err,null,g.id+' '+g.err);
    const first=typeof g.first==='number'?g.first:Infinity;
    assert.ok(first>=(CEILING[g.id]??365),`${g.id} ${g.l} repeats after ${first} days`);
    if(REST[g.id])assert.ok(g.minGap>=REST[g.id],`${g.id} ${g.l} brings an item back after ${g.minGap} days`);
  }
});

test('decks use every card once per pass and never twice a day',()=>{
  const cards=Array.from({length:23},(_,i)=>i),last=new Map();
  for(let n=0;n<400;n++){
    const hand=deal(cards,addDays(n),'t',3);assert.equal(new Set(hand).size,3);
    assert.deepEqual(hand,deal(cards,addDays(n),'t',3));
    for(const c of hand){if(last.has(c))assert.ok(n-last.get(c)>=5);last.set(c,n)}
  }
  assert.equal(last.size,23);
  assert.throws(()=>deal(cards,'2026-12-15','t'),RangeError);
  assert.throws(()=>deal([1,2],DECK_START,'t',3),RangeError);
  assert.throws(()=>seedDay('patches','2026-12-15'),RangeError);
});

test('rested choices do not depend on which day is asked first',()=>{
  const a=Array.from({length:40},(_,i)=>i),b=a.slice(),choose=o=>o.slice(0,4);
  const late=rested(a,addDays(90),'x',4,choose);
  for(let n=0;n<90;n++)rested(b,addDays(n),'x',4,choose);
  assert.deepEqual(rested(b,addDays(90),'x',4,choose),late);
});

test('the globe never gives away a flag, and a country rests before it returns',async()=>{
  const {readFileSync}=await import('node:fs'),{globeRound,flagRound}=await import('../dist/assets/daily-games.js');
  const world=JSON.parse(readFileSync(new URL('../dist/assets/daily-world.json',import.meta.url),'utf8')).countries,last=new Map();
  for(let n=0;n<700;n++){
    const day=addDays(n),{target,from}=globeRound(world,day);
    assert.ok(!flagRound(world,day).includes(target),day);assert.notEqual(target.code,from.code);
    if(last.has(target.code))assert.ok(n-last.get(target.code)>=120,`${day} ${target.code} ${n-last.get(target.code)}`);
    last.set(target.code,n);
  }
  assert.equal(last.size,175);assert.equal(globeRound(world,'2026-12-15').from,null);
});
