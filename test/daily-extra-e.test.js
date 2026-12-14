import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeOrbs,makeDailyRoll,makeWend,validWendPath,makeNodes,makeMagnitude,makeDistricts,checkDistricts,makeAnimals,animalRank,makeMorse,makeMystery,solveMystery} from '../dist/assets/daily-extra-e-engine.js';

const ids=['orbs','rng','wend','nodes','magnitude','districts','revealed','animals','morse','mystery'];
test('the ten daily concepts are catalogued and routed',()=>{
  const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
  for(const id of ids)assert.match(html,new RegExp(`id:'${id}'.*group:'e'.*playable:true`));
  assert.match(html,/daily-extra-e\.js\?v=20261215','mountGroupE'/);
});
test('daily generators are deterministic and have valid solutions in both languages',()=>{
  for(let n=1;n<=31;n++)for(const lang of ['en','tr']){
    const day=`2026-12-${String(n).padStart(2,'0')}`;
    const orbs=makeOrbs(day,lang);assert.equal(orbs.pairs.length,4);assert.equal(new Set(orbs.pairs.map(x=>x[1])).size,4);
    const wend=makeWend(day,lang);assert.equal(wend.grid.length,16);for(const route of wend.routes)assert.equal(validWendPath(route,wend.grid,[]),true);
    const nodes=makeNodes(day);assert.equal(nodes.faces.length,8);
    const magnitude=makeMagnitude(day);assert.equal(magnitude.rounds.length,5);assert.ok(magnitude.rounds.every(r=>r.reference.km>0&&r.target.km>0&&r.source));
    const districts=makeDistricts(day);assert.equal(checkDistricts(districts,districts.solution).valid,true);
    const animals=makeAnimals(day);assert.equal(animals.length>=12,true);assert.equal(animalRank(animals[0],animals[0]),'species');
    const morse=makeMorse(day,lang);assert.ok(morse.code.includes(' '));
    const mystery=makeMystery(day,lang);assert.equal(solveMystery(mystery).length,1);
    assert.deepEqual(makeOrbs(day,lang),orbs);
  }
});
test('Daily Roll gives every visitor the same result on one day and a varied result across days',()=>{
  const rolls=new Set();
  for(let n=1;n<=31;n++){
    const day=`2026-12-${String(n).padStart(2,'0')}`;
    const roll=makeDailyRoll(day);
    assert.equal(makeDailyRoll(day),roll);
    assert.ok(Number.isInteger(roll)&&roll>=1&&roll<=99999);
    rolls.add(roll);
  }
  assert.ok(rolls.size>=28);
});
test('word trails offer varied daily boards and correctly spelled Turkish tiles',()=>{
  for(const lang of ['en','tr']){
    const boards=new Set();
    for(let n=1;n<=31;n++)boards.add(makeWend(`2026-12-${String(n).padStart(2,'0')}`,lang).grid.join(''));
    assert.ok(boards.size>=20,`${lang} daily variety`);
  }
  const tr=makeWend('2026-12-03','tr');
  assert.equal(tr.words.every(word=>[...word].length===4),true);
});
test('node geometry and district solutions vary across daily puzzles',()=>{
  const nodeShapes=new Set(),districtShapes=new Set();
  for(let n=1;n<=31;n++){
    const day=`2026-12-${String(n).padStart(2,'0')}`;
    const nodes=makeNodes(day),districts=makeDistricts(day);
    nodeShapes.add(JSON.stringify([nodes.points,nodes.faces]));districtShapes.add(districts.solution.join(''));
    assert.equal(checkDistricts(districts,districts.solution).won,true);
  }
  assert.ok(nodeShapes.size>=20);assert.ok(districtShapes.size>=10);
});
