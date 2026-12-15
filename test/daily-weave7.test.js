import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWeave,WEAVE7_START} from '../dist/assets/daily-extra-d-engine.js';
import {weaveBank} from '../dist/assets/daily-weave-v2.js';

const addDays=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
const letters=s=>[...s].sort().join('');

test('word weave keeps 5x5 boards before the 7x7 launch',()=>{
  for(const lang of ['en','tr']){const p=makeWeave('2026-12-15',lang);assert.equal(p.size,5);assert.equal(p.solution.length,25);assert.equal(p.limit,15)}
});

test('7x7 word weave bank entries are consistent crosswords',()=>{
  for(const lang of ['en','tr']){
    const bank=weaveBank(lang),seen=new Set();
    assert.ok(bank.length>=(lang==='en'?1100:502),lang+' bank too small');
    for(const [rows,cols] of bank){
      const all=[...rows,...cols];
      assert.equal(new Set(all).size,8);
      for(const w of all)assert.equal([...w].length,7,w);
      for(let r=0;r<4;r++)for(let c=0;c<4;c++)assert.equal(rows[r][c*2],cols[c][r*2],all.join());
      const key=all.join();assert.ok(!seen.has(key),'duplicate board '+key);seen.add(key);
    }
  }
});

test('7x7 word weave: 365 days are unique, scrambled and solvable within the limit',()=>{
  for(const lang of ['en','tr']){
    const boards=new Set();
    for(let d=0;d<365;d++){
      const day=addDays(WEAVE7_START,d),p=makeWeave(day,lang);
      assert.equal(p.size,7);assert.equal(p.solution.length,49);assert.equal(p.active.length,40);
      assert.equal(letters(p.start.join('')),letters(p.solution.join('')),day);
      assert.ok(p.start.some((v,i)=>v!==p.solution[i]),day);
      for(let i=0;i<49;i++)if(!p.active.includes(i))assert.equal(p.solution[i],' ');
      // greedy swap count is an upper bound on the optimal solution
      const s=p.start.slice();let swaps=0;
      for(const i of p.active){if(s[i]===p.solution[i])continue;const j=p.active.find(j=>j>i&&s[j]===p.solution[i]&&s[j]!==p.solution[j]&&s[i]===p.solution[j])??p.active.find(j=>j>i&&s[j]===p.solution[i]&&s[j]!==p.solution[j]);[s[i],s[j]]=[s[j],s[i]];swaps++}
      assert.deepEqual(s,p.solution);assert.ok(swaps<p.limit,day+' needs '+swaps);
      const key=p.rows.join()+p.cols.join();assert.ok(!boards.has(key),'repeat '+day);boards.add(key);
      assert.deepEqual(makeWeave(day,lang),p,'deterministic');
    }
  }
});

test('7x7 word weave rejects a foreign or malformed board',()=>{
  const p=makeWeave(WEAVE7_START,'tr');
  assert.notDeepEqual(p.start,p.solution);
  assert.ok(p.rows.every(w=>/^[A-ZÇĞİÖŞÜ]{7}$/u.test(w)));
  assert.ok(makeWeave(WEAVE7_START,'en').rows.every(w=>/^[A-Z]{7}$/.test(w)));
});
