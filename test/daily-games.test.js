import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
import { utcDayKey, dailyIndex, dailySample, normalizeWord, evaluateFive, fiveKeyGrades, haversineKm, bearingDirection, mapScore } from '../dist/assets/daily-core.js';
import { fiveLetterWords, chainBank } from '../dist/assets/daily-words.js';

test('daily selection is stable within the UTC date and changes with the date',()=>{
  assert.equal(utcDayKey(new Date('2026-12-03T00:00:00Z')),'2026-12-03');
  assert.equal(utcDayKey(new Date('2026-12-03T23:59:59Z')),'2026-12-03');
  assert.equal(utcDayKey(new Date('2026-12-04T00:00:00Z')),'2026-12-04');
  assert.equal(dailyIndex('2026-12-03','word-en',90),dailyIndex('2026-12-03','word-en',90));
  assert.notEqual(dailyIndex('2026-12-03','word-en',90),dailyIndex('2026-12-04','word-en',90));
});

test('daily map selection is distinct and changes across dates',()=>{
  const items=Array.from({length:175},(_,i)=>i);
  const a=dailySample(items,'2026-12-03','map',5);
  const b=dailySample(items,'2026-12-04','map',5);
  assert.equal(new Set(a).size,5);
  assert.deepEqual(a,dailySample(items,'2026-12-03','map',5));
  assert.notDeepEqual(a,b);
});

test('five-letter evaluation handles duplicate letters and Turkish casing',()=>{
  assert.deepEqual(evaluateFive('allee','apple'),['correct','present','absent','absent','correct']);
  assert.deepEqual(evaluateFive('poppy','apple'),['present','absent','correct','absent','absent']);
  assert.equal(normalizeWord('  İPLİK  ','tr'),'İPLİK');
  assert.equal(normalizeWord('şehir','tr'),'ŞEHİR');
  assert.deepEqual(evaluateFive('ABONE','MERAK','tr'),['present','absent','absent','absent','present']);
  assert.deepEqual(evaluateFive('BRAIN','TRAIN','en'),['absent','correct','correct','correct','correct']);
});

test('five-letter keyboard keeps strongest evidence for each letter across guesses',()=>{
  const grades=fiveKeyGrades(['ABONE','MERAK'],'MERAK','tr');
  assert.equal(grades.A,'correct');
  assert.equal(grades.E,'correct');
  assert.equal(grades.B,'absent');
  assert.equal(fiveKeyGrades(['ABONE'],'MERAK','tr').A,'present');
  assert.equal(fiveKeyGrades(['ALLEE','APPLE'],'APPLE','en').L,'correct');
});

test('five-letter board and keyboard use distinct semantic colors',()=>{
  const css=readFileSync(new URL('../dist/assets/daily-games.css',import.meta.url),'utf8');
  assert.match(css,/\.daily-five-row span\.correct\{[^}]*var\(--five-correct\)/);
  assert.match(css,/\.daily-five-row span\.present\{[^}]*var\(--five-present\)/);
  assert.match(css,/\.daily-five-key\.correct\{[^}]*var\(--five-correct\)/);
  assert.match(css,/\.daily-five-key\.present\{[^}]*var\(--five-present\)/);
});

test('map distance and bearing support scoring without a network service',()=>{
  assert.equal(Math.round(haversineKm(0,0,0,0)),0);
  assert.ok(haversineKm(0,0,0,1)>100);
  assert.equal(bearingDirection(0,0,10,0),'N');
  assert.equal(mapScore(0),1000);
  assert.ok(mapScore(1000)<1000);
});

test('original daily word banks contain unique playable answers',()=>{
  const allowed=JSON.parse(readFileSync(new URL('../dist/assets/daily-allowed-words.json',import.meta.url),'utf8'));
  for(const [locale,words] of Object.entries(fiveLetterWords)){
    assert.ok(words.length>=80);
    assert.equal(new Set(words).size,words.length);
    assert.ok(words.every(word=>[...normalizeWord(word,locale)].length===5));
    const dictionary=new Set(allowed[locale]);
    assert.ok(words.every(word=>dictionary.has(word)),`${locale} answer missing from guess dictionary`);
    assert.ok(chainBank[locale].pair.length>=15);
    assert.ok(chainBank[locale].triple.length>=5);
    assert.ok(chainBank[locale].closest.length>=5);
  }
});

test('each daily country has coordinates, a valid region code and a local flag',()=>{
  const world=JSON.parse(readFileSync(new URL('../dist/assets/daily-world.json',import.meta.url),'utf8'));
  assert.match(world.source,/natural-earth-vector/);
  assert.ok(world.countries.length>=170);
  assert.equal(new Set(world.countries.map(country=>country.code)).size,world.countries.length);
  for(const country of world.countries){
    assert.match(country.code,/^[A-Z]{2}$/);
    assert.ok(Math.abs(country.lat)<=90&&Math.abs(country.lon)<=180);
    assert.ok(existsSync(new URL(`../dist/assets/daily-flags/${country.code.toLowerCase()}.svg`,import.meta.url)));
  }
});
