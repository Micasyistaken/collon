import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.window??={};
import {SCALE_REST,makeScale} from '../dist/assets/daily-scale-v2.js';
import {ANIMALS_REST,makeSafari} from '../dist/assets/daily-animals-v2.js';
const {CHAIN_REST,chainRounds}=await import('../dist/assets/daily-chain.js');
const addDays=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
const games={
  scale:{from:SCALE_REST,rest:20,items:d=>makeScale(d).rounds.map(r=>[r.reference.id,r.target.id].sort().join('~'))},
  animals:{from:ANIMALS_REST,rest:10,items:d=>makeSafari(d).rounds.map(r=>(r.subject||r.options[r.answer]).species)},
  'chain en':{from:CHAIN_REST,rest:12,items:d=>chainRounds(d,'en').map(r=>r.row[0])},
  'chain tr':{from:CHAIN_REST,rest:12,items:d=>chainRounds(d,'tr').map(r=>r.row[0])}
};
for(const [name,{from,rest,items}] of Object.entries(games))test(`${name}: 400 days without a repeated set, and what is asked rests ${rest} days`,()=>{
  const last=new Map(),sets=new Set();
  for(let i=0;i<400;i++){
    const list=items(addDays(from,i));assert.equal(new Set(list).size,list.length);sets.add([...list].sort().join('|'));
    for(const x of list){if(last.has(x))assert.ok(i-last.get(x)>=rest,`${x} after ${i-last.get(x)} days`);last.set(x,i)}
  }
  assert.equal(sets.size,400);
});
test('the boards already published for 16 December stay as they were',()=>{
  assert.deepEqual(PUBLISHED,{scale:games.scale.items('2026-12-16'),animals:games.animals.items('2026-12-16'),en:games['chain en'].items('2026-12-16'),tr:games['chain tr'].items('2026-12-16')});
});
const PUBLISHED={"scale":["leatherback~whiteshark","concorde~spermwhale","christ~milan","eiffel~shanghai","mars~mercury"],"animals":["Cygnus olor","Orcinus orca","Passer montanus","Ursus arctos","Canis latrans","Sciurus vulgaris"],"en":["apple","ship","cheese","train","cold"],"tr":["elma","gemi","peynir","tren","soğuk"]};
