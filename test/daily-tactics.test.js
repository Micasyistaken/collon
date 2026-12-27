import test from 'node:test';
import assert from 'node:assert/strict';
import {puzzle,restore,action,position} from '../dist/assets/daily-tactics.js';
test('730 UTC puzzles, both sides, legal replies, checkmate and reload',()=>{
 const boards=new Set(),sides=new Set();
 for(let i=0;i<730;i++){
  const p=puzzle(new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10)),s=restore(p);
  boards.add(p.fen.split(' ')[0]);sides.add(p.side);
  for(const [j,m] of p.line.entries()){
   if(j%2)assert.ok(action(p,s,'reply'));
   else{
    assert.ok(action(p,s,'sq-'+m.slice(0,2)));
    assert.ok(action(p,s,'sq-'+m.slice(2)));
   }
  }
  assert.equal(restore(p,s).status,'won');assert.ok(position(p,s).isCheckmate());
  assert.equal(action(p,s,'hint'),false);
 }
 assert.equal(boards.size,730);assert.equal(sides.size,2);
});
test('mistakes do not move pieces, hints are bounded, stale progress rejected',()=>{
 const p=puzzle('2027-01-01'),s=restore(p);
 const m=position(p,s).moves({verbose:true}).find(m=>m.lan!==p.line[0]&&!m.promotion);
 action(p,s,'sq-'+m.from);action(p,s,'sq-'+m.to);assert.equal(s.errors,1);
 assert.equal(position(p,s).fen(),p.fen);
 for(let i=0;i<3;i++)assert.equal(action(p,s,'hint'),i<2);
 assert.equal(s.hints,2);assert.equal(s.from,p.line[0].slice(0,2));
 assert.equal(restore(p,{...s,moves:['a1a1']}).moves.length,0);
});
