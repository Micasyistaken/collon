import test from 'node:test';
import assert from 'node:assert/strict';
import {makeCourse,puttInitial,puttState,stroke,nextHole,PUTT2_START} from '../dist/assets/daily-putt-v2.js';
import {simulate,clear,W,H,BALL} from '../dist/assets/daily-putt-engine.js';
import {outcome} from '../dist/assets/daily-records.js';
const addDays=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
test('putt v2: 365 unique courses, every hole proven with real shots within par',()=>{
  const seen=new Set();
  for(let d=0;d<365;d++){
    const day=addDays(PUTT2_START,d),c=makeCourse(day),s=puttInitial(c);assert.equal(c.length,3);
    for(const h of c){assert.ok(clear(h),day);assert.ok(h.proof.length/2<=h.par&&h.par<=6);for(let i=0;i<h.proof.length;i+=2){s.angle=h.proof[i];s.power=h.proof[i+1];assert.ok(stroke(c,s),day)}assert.equal(s.over,'cup',day);nextHole(c,s)}
    assert.equal(s.status,'won',day);assert.match(outcome('putt',s).display,/^\d+\/18$/);seen.add(c.map(h=>h.seed).join());
  }
  assert.equal(seen.size,365);assert.deepEqual(makeCourse(PUTT2_START),makeCourse(PUTT2_START));
});
test('putt v2: ball always stays on the board and out of walls',()=>{
  for(let d=0;d<12;d++)for(const h of makeCourse(addDays(PUTT2_START,d)))for(let a=-180;a<180;a+=13)for(const p of [10,60,100]){
    const r=simulate(h,h.tee,a,p);for(const [x,y] of r.frames){assert.ok(x>=BALL-.01&&x<=W-BALL+.01&&y>=BALL-.01&&y<=H-BALL+.01);assert.ok(!h.walls.some(w=>x>w.x+1&&x<w.x+w.w-1&&y>w.y+1&&y<w.y+w.h-1))}
    assert.ok(r.frames.length<400);
  }
});
test('putt v2: water keeps the lie, six strokes close a hole, bad saves restart',()=>{
  const c=makeCourse(PUTT2_START),s=puttInitial(c);
  for(let i=0;i<6;i++){s.angle=90;s.power=10;stroke(c,s)}
  assert.equal(s.over,'limit');assert.equal(stroke(c,s),null);assert.ok(nextHole(c,s));assert.equal(nextHole(c,s),false);
  const pond={...c[0],walls:[],posts:[],sand:[],water:[{x:0,y:300,w:400,h:60}]},r=simulate(pond,{x:200,y:500},-90,100);assert.equal(r.result,'water');assert.deepEqual([r.x,r.y],[200,500]);
  assert.equal(puttState(c,JSON.parse(JSON.stringify(s))).hole,1);
  for(const bad of [null,{version:2,hole:9},{version:2,hole:1,strokes:[0,0,0],ball:{x:1,y:1},over:null,status:'playing'},{version:2,hole:0,strokes:[1,0,0],ball:{x:9999,y:1},over:null,status:'won'}])assert.deepEqual(puttState(c,bad),puttInitial(c));
  for(let k=0;k<2;k++){for(let i=0;i<6&&!s.over;i++){s.angle=90;s.power=10;stroke(c,s)}nextHole(c,s)}
  assert.equal(s.status,'lost');assert.equal(outcome('putt',s).display,'18/18');
});
