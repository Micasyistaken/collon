import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {ANIMALS2_START,makeSafari,safariState,safariInitial,safariAct,species,groupName} from '../dist/assets/daily-animals-v2.js';
import {outcome} from '../dist/assets/daily-records.js';
const addDays=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
test('animal photos carry a file, free licence and provenance',()=>{
  assert.ok(species.length>=55,'species '+species.length);
  assert.equal(new Set(species.map(a=>a.species)).size,species.length);
  for(const key of ['en','tr'])assert.equal(new Set(species.map(a=>a[key])).size,species.length,key+' names unique');
  for(const a of species){
    assert.ok(existsSync(new URL('../dist/assets/daily-animals/'+a.photo.file,import.meta.url)),a.species);
    assert.match(a.photo.license,/^(CC0|Public domain|CC BY(-SA)? \d|No restrictions)/i);
    assert.match(a.photo.source,/^https:\/\/commons\.wikimedia\.org\//);assert.ok(a.photo.creator&&a.photo.width&&a.photo.height);
    for(const k of ['class','order','family'])for(const l of ['en','tr'])assert.ok(groupName(a[k],l),a[k]);
  }
});
test('animal trivia: 365 days have one correct answer per round and no repeat inside a day',()=>{
  const days=new Set();
  for(let d=0;d<365;d++){
    const day=addDays(ANIMALS2_START,d),p=makeSafari(day);assert.deepEqual(p.rounds.map(r=>r.type),['name','kin','odd','name','kin','odd']);
    for(const r of p.rounds){
      const good=r.options[r.answer],others=r.options.filter(a=>a!==good);assert.equal(new Set(r.options).size,4,day);
      if(r.type==='name')assert.ok(others.every(a=>a.genus!==good.genus),day);
      if(r.type==='kin'){assert.equal(good.family,r.subject.family);assert.ok(others.every(a=>a.family!==r.subject.family),day);assert.ok(!r.options.includes(r.subject))}
      if(r.type==='odd'){assert.notEqual(good.order,r.order);assert.ok(others.every(a=>a.order===r.order),day)}
    }
    const main=[p.rounds[0].options[p.rounds[0].answer],p.rounds[3].options[p.rounds[3].answer],p.rounds[1].subject,p.rounds[4].subject];assert.equal(new Set(main).size,4);
    days.add(JSON.stringify(p.rounds.map(r=>r.options.map(a=>a.species))));assert.deepEqual(makeSafari(day),p);
  }
  assert.equal(days.size,365);
});
test('animal trivia: plays to a recorded score and rejects damaged saves',()=>{
  const p=makeSafari(ANIMALS2_START),s=safariInitial();
  assert.equal(safariAct(p,s,'next'),false);
  p.rounds.forEach((r,i)=>{assert.ok(safariAct(p,s,'pick-'+(i===2?(r.answer+1)%4:r.answer)));assert.equal(safariAct(p,s,'pick-0'),false);assert.equal(outcome('animals',s),null);assert.ok(safariAct(p,s,'next'))});
  assert.equal(s.status,'completed');assert.equal(outcome('animals',s).display,'5/6');
  assert.equal(safariState(p,JSON.parse(JSON.stringify(s))).score,5);
  assert.equal(safariState(p,{version:2,status:'completed',score:6,answers:[0],seen:false}).status,'playing');
  for(const bad of [null,{},{version:2,answers:[9]},{version:2,answers:Array(7).fill(0)},{status:'won',guesses:['x']}])assert.deepEqual(safariState(p,bad),safariInitial());
});
