import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';

const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../dist/assets/daily-visual-upgrade.css',import.meta.url),'utf8');
const e=readFileSync(new URL('../dist/assets/daily-extra-e.js',import.meta.url),'utf8');
const f=readFileSync(new URL('../dist/assets/daily-moreless.js',import.meta.url),'utf8');
const ids='chain map globe flag five food-duel perception estimate gradient jar mix enclose path tango queens history border food-atlas one-up putt mines ladder mini-sudoku merge weave patches domino captures lawn trivia-walk orbs rng wend nodes magnitude districts revealed animals morse mystery moreless'.split(' ');

test('every playable daily game has a scoped visual identity without changing its route',()=>{
  assert.equal(ids.length,41);
  assert.match(html,/daily-visual-upgrade\.css\?v=20261214/);
  for(const id of ids){
    assert.match(html,new RegExp(`id:'${id}'`),`${id} catalog entry`);
    assert.ok(css.includes(`data-mini-game="${id}"`),`${id} visual mapping`);
  }
});

test('planet artwork is derived from existing game data and target dimensions stay slider-controlled',()=>{
  assert.match(e,/daily-e-scale-stage/);
  assert.match(e,/planet-\$\{r\.reference\.en\.toLowerCase\(\)\}/);
  assert.match(e,/planet-\$\{r\.target\.en\.toLowerCase\(\)\}/);
  assert.match(e,/element\.querySelector\('\.daily-e-target'\)/);
  assert.match(f,/planet-\$\{item\.en\.toLowerCase\(\)\}/);
});

test('reference numeric targets remain visible in Perception while the slider keeps its visual feedback',()=>{
  const a=readFileSync(new URL('../dist/assets/daily-extra-a.js',import.meta.url),'utf8');
  assert.match(a,/rangeForm\(`\$\{target\.answer\}°`,0,359\)/);
  assert.match(a,/rangeForm\(`\$\{target\.fromRight\?100-target\.answer:target\.answer\}%/);
  assert.match(a,/completePerception\(kind,actual,target\)/);
});
