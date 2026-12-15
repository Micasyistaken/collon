import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {SCALE2_START,MIN_RATIO,MAX_RATIO,LIMIT_RATIO,scaleItems,makeScale,scaleState,scaleInitial,scaleAct,scaleScore,frames,ratioText} from '../dist/assets/daily-scale-v2.js';
import {outcome} from '../dist/assets/daily-records.js';
const addDays=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
test('scale items have sourced sizes and licensed photos',()=>{
  assert.equal(new Set(scaleItems.map(x=>x.id)).size,scaleItems.length);
  for(const x of scaleItems){
    assert.ok(x.size>0&&x.en&&x.tr);assert.match(x.source,/^https:\/\/(www\.fisheries\.noaa\.gov\/species\/|www\.wikidata\.org\/wiki\/Q\d+$|nssdc\.gsfc\.nasa\.gov\/)/);
    assert.ok(existsSync(new URL('../dist/assets/daily-scale/'+x.photo.file,import.meta.url)),x.id);
    assert.match(x.photo.license,/^(CC0|Public domain|CC BY(-SA)? \d|No restrictions)/i);assert.match(x.photo.source,/^https:\/\/commons\.wikimedia\.org\//);assert.ok(x.photo.creator);
  }
});
test('planet scale: 365 distinct days, same unit, bounded ratio, no repeat in a day',()=>{
  const days=new Set();
  for(let d=0;d<365;d++){
    const day=addDays(SCALE2_START,d),p=makeScale(day);assert.equal(p.rounds.length,5);assert.equal(new Set(p.rounds.flatMap(r=>[r.reference.id,r.target.id])).size,10,day);
    for(const r of p.rounds){assert.equal(r.reference.unit,r.target.unit);assert.equal(r.reference.measure,r.target.measure);const k=Math.max(r.ratio,1/r.ratio);assert.ok(k>=MIN_RATIO&&k<=MAX_RATIO&&k<LIMIT_RATIO)}
    days.add(p.rounds.map(r=>r.reference.id+r.target.id).join());assert.deepEqual(makeScale(day),p);
  }
  assert.equal(days.size,365);
});
test('planet scale: scoring, photo sizes and saves',()=>{
  assert.equal(scaleScore(2,2),100);assert.equal(scaleScore(8,2),0);assert.equal(scaleScore(4,2),50);assert.equal(scaleScore(NaN,2),0);
  assert.equal(ratioText(1,'tr'),'aynı boyda');assert.equal(ratioText(.5,'en'),'2× smaller');
  for(const x of scaleItems)for(const r of [1/15,.5,1,3,15]){const f=frames(x,x,r,{w:130,h:170});for(const s of [f.a,f.b])assert.ok(s.w<=130&&s.h<=170&&s.w>=14&&s.h>=14,x.id+r+JSON.stringify(s))}
  const p=makeScale(SCALE2_START),s=scaleInitial();assert.equal(scaleAct(p,s,'next'),false);
  for(const r of p.rounds){s.value=Math.log(r.ratio)/Math.log(LIMIT_RATIO);assert.ok(scaleAct(p,s,'lock'));assert.equal(scaleAct(p,s,'lock'),false);assert.equal(outcome('magnitude',s),null);assert.ok(scaleAct(p,s,'next'))}
  assert.equal(s.status,'won');assert.equal(s.score,500);assert.equal(outcome('magnitude',s).display,'500/500');assert.deepEqual(scaleState(p,JSON.parse(JSON.stringify(s))),s);
  for(const bad of [null,{},{round:5,status:'won',score:500},{version:2,guesses:[3]},{version:2,guesses:Array(6).fill(0)},{version:2,guesses:['a']}])assert.deepEqual(scaleState(p,bad),scaleInitial());
  assert.equal(scaleState(p,{version:2,status:'won',score:500,guesses:[0]}).status,'playing');
});
