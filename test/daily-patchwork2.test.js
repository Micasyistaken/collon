import test from 'node:test';
import assert from 'node:assert/strict';
import {PATCH2_START,KINDS,makePatchwork,canPlace,solved,footprint,kindOf,orient,patchworkInitial,patchworkState,playPatchwork,remaining} from '../dist/assets/daily-patchwork-v2.js';
import {outcome} from '../dist/assets/daily-records.js';
const addDays=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);

test('patchwork v2: 365 days are tileable, varied and deterministic',()=>{
  const seen=new Set();let previous='';
  for(let d=0;d<365;d++){
    const day=addDays(PATCH2_START,d),p=makePatchwork(day);
    assert.ok(solved(p,p.solution),day);
    assert.equal(new Set([...p.fixed.cells,...p.solution.flatMap(x=>x.cells)]).size,36,day);
    assert.equal(Object.values(p.stock).reduce((a,b)=>a+b,0),8);
    const all={...p.stock};all[p.fixed.kind]++;
    assert.ok(KINDS.filter(k=>all[k]).length>=4&&Math.max(...Object.values(all))<=4,day);
    const sig=JSON.stringify([p.stock,p.fixed]);assert.notEqual(sig,previous,day);previous=sig;seen.add(sig);
    assert.deepEqual(makePatchwork(day),p);
  }
  assert.ok(seen.size>=330,'distinct boards '+seen.size);
});

test('patchwork v2: select, preview, confirm, pick up and win through the real actions',()=>{
  const p=makePatchwork(PATCH2_START),s=patchworkInitial();
  assert.equal(playPatchwork(p,s,{cell:0}),false,'no piece selected');
  for(const target of p.solution){
    assert.ok(playPatchwork(p,s,{piece:target.kind}));
    const want=target.cells.slice().sort((a,b)=>a-b).join();let found=false;
    for(const flip of [false,true])for(let turns=0;turns<4&&!found;turns++)for(let at=0;at<36&&!found;at++)
      if(footprint(target.kind,turns,flip,at).slice().sort((a,b)=>a-b).join()===want){s.turns=turns;s.flip=flip;s.at=at;found=true}
    assert.ok(found);
    const before=s.patches.length;assert.ok(playPatchwork(p,s,{act:'place'}));assert.equal(s.patches.length,before+1);
  }
  assert.equal(s.status,'won');assert.equal(outcome('patches',s).status,'won');
  assert.equal(patchworkState(p,JSON.parse(JSON.stringify(s))).status,'won');
  s.status='playing';const cell=s.patches[2].cells[1],kind=s.patches[2].kind;
  assert.ok(playPatchwork(p,s,{cell}));assert.equal(s.patches.length,7);assert.equal(s.kind,kind);
});

test('patchwork v2: rejects overlap, stock overrun, foreign shapes and forged saves',()=>{
  const p=makePatchwork(PATCH2_START),first=p.solution[0];
  assert.equal(canPlace(p,[],p.fixed.kind,p.fixed.cells),false);
  assert.equal(canPlace(p,[first],first.kind,first.cells),false);
  assert.equal(kindOf([0,1,2,35]),null);assert.equal(kindOf([4,5,6,7]),null);
  const none=KINDS.find(k=>!p.stock[k]);if(none)assert.equal(playPatchwork(p,patchworkInitial(),{piece:none}),false);
  assert.equal(patchworkState(p,{version:2,status:'won',patches:[]}).status,'playing');
  assert.equal(patchworkState(p,{version:2,status:'won',patches:[first,first]}).patches.length,0);
  assert.equal(patchworkState(p,{status:'won',patches:[]}).patches.length,0);
  assert.equal(remaining(p,[first])[first.kind],p.stock[first.kind]-1);
  for(const k of KINDS)for(let t=0;t<4;t++)for(let at=0;at<36;at++)assert.equal(kindOf(footprint(k,t,true,at)),k);
  assert.equal(orient('I',1).length,4);
});

test('7x7 word weave results are recorded with the 24 swap limit',()=>{
  const s={status:'won',letters:Array(49).fill('A'),swaps:20};
  assert.equal(outcome('weave',s).display,'20/24');
  assert.equal(outcome('weave',{...s,letters:Array(25).fill('A'),swaps:9}).display,'9/15');
});
