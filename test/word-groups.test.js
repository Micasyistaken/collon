import test from 'node:test';
import assert from 'node:assert/strict';
import {board,select} from '../dist/assets/word-groups.js';
test('daily word groups: distinct, stable, playable, no duplicate wins',()=>{
 for(const lang of ['en','tr']){
  const seen=new Set();
  for(let i=0;i<730;i++){
   const day=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
   const p=board(day,lang);
   assert.deepEqual(p,board(day,lang));
   assert.equal(new Set(p.words).size,16);
   const key=p.labels.slice().sort().join('|');
   assert(!seen.has(key));seen.add(key);
   const s={matches:[],route:[],score:0,status:'playing'};
   for(const k of [0,1,2,4])select(s,k,lang);
   select(s,'check',lang); assert.equal(s.score,0);
   select(s,4,lang);select(s,3,lang);select(s,'check',lang);
   select(s,0,lang);assert.deepEqual(s.route,[]);
   for(let g=1;g<4;g++){
    for(let j=0;j<4;j++)select(s,g*4+j,lang);
    select(s,'check',lang);
   }
   assert.equal(s.score,100);assert.equal(s.status,'won');
  }
 }
});
