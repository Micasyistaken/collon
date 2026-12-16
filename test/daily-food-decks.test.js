import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {FOOD_START,recipePairs,atlasRounds} from '../dist/assets/daily-food-decks.js';
import {dishes} from '../dist/assets/daily-dishes-data.js';
import {recipes,ingredientList} from '../dist/assets/daily-recipes-data.js';
import {outcome} from '../dist/assets/daily-records.js';
const addDays=n=>new Date(Date.parse(FOOD_START)+n*86400000).toISOString().slice(0,10);
const photoOk=(folder,p)=>{
  assert.ok(existsSync(new URL(`../dist/assets/${folder}/${p.file}`,import.meta.url)),p.file);
  assert.match(p.license,/^(CC0|Public domain|CC BY(-SA)? \d|No restrictions)/i);assert.match(p.source,/^https:\/\/commons\.wikimedia\.org\//);assert.ok(p.creator&&p.width&&p.height);
};
test('every dish has one sourced country and a licensed photo',()=>{
  assert.ok(dishes.length>=150,'dishes '+dishes.length);
  for(const l of ['en','tr'])assert.equal(new Set(dishes.map(d=>d.name[l])).size,dishes.length,l+' names unique');
  for(const d of dishes){assert.match(d.factSource,/^https:\/\/www\.wikidata\.org\/wiki\/Q\d+$/);assert.ok(d.country.en&&d.country.tr);photoOk('daily-dishes',d.photo)}
});
test('every recipe has a fixed source revision, distinct ingredients and a licensed photo',()=>{
  assert.ok(recipes.length>=70,'recipes '+recipes.length);
  for(const l of ['en','tr'])assert.equal(new Set(recipes.map(r=>r[l])).size,recipes.length,l+' names unique');
  for(const r of recipes){
    assert.match(r.recipe,/^https:\/\/en\.wikibooks\.org\/w\/index\.php\?title=.+&oldid=\d+$/);assert.equal(new Set(r.ingredients).size,r.ingredients.length);
    assert.ok(r.ingredients.every(i=>ingredientList[i]?.length===2));photoOk('daily-recipes',r.photo);
  }
});
test('Food Face Off: 730 days, five clear pairs, recipes rest',()=>{
  const last=new Map(),days=new Set(),rest=Math.floor(recipes.length/10/2);
  for(let n=0;n<730;n++){
    const pairs=recipePairs(recipes,addDays(n)),all=pairs.flat();assert.equal(pairs.length,5);assert.equal(new Set(all).size,10);
    for(const [a,b] of pairs){const gap=Math.abs(a.ingredients.length-b.ingredients.length);assert.ok(gap>=2&&gap<=8)}
    for(const r of all){if(last.has(r))assert.ok(n-last.get(r)>=rest,`${r.en} after ${n-last.get(r)} days`);last.set(r,n)}
    days.add(all.map(r=>r.en).sort().join('|'));
  }
  assert.equal(days.size,730);assert.equal(last.size,recipes.length);
});
test('Food Atlas: 730 days, five countries a day, one right answer, dishes rest',()=>{
  const byId=new Map(dishes.map(d=>[d.id,d])),last=new Map(),days=new Set(),rest=Math.floor(dishes.length/5/2);
  for(let n=0;n<730;n++){
    const rounds=atlasRounds(dishes,addDays(n)),answers=rounds.map(r=>r.answer);assert.deepEqual(rounds.map(r=>r.type),Array(5).fill('country'));
    assert.equal(new Set(answers.map(id=>byId.get(id).country.en)).size,5);
    for(const r of rounds){assert.ok(r.options.includes(r.answer));assert.ok(existsSync(new URL('../dist/assets/daily-dishes/'+byId.get(r.answer).photo.file,import.meta.url)),r.answer);assert.equal(new Set(r.options.map(id=>byId.get(id).country.en)).size,4)}
    for(const id of answers){if(last.has(id))assert.ok(n-last.get(id)>=rest,`${byId.get(id).name.en} after ${n-last.get(id)} days`);last.set(id,n)}
    days.add(answers.slice().sort().join());
  }
  assert.equal(days.size,730);assert.equal(last.size,dishes.length);
});
test('the shorter Food Face Off is scored out of five',()=>{
  assert.equal(outcome('food-duel',{version:2,round:4,results:[1,1,1,1].map(()=>({correct:true}))}),null);
  assert.equal(outcome('food-duel',{version:2,round:5,results:[1,1,1,1,0].map(n=>({correct:!!n}))}).display,'4/5');
});
test('the food boards already published for 15 December stay as they were',async()=>{
  globalThis.window??={};
  const {foodPairs}=await import('../dist/assets/daily-extra-a.js'),{planFoodRounds}=await import('../dist/assets/daily-extra-c.js'),{active}=await import('../dist/assets/daily-factory.js');
  const bank=JSON.parse(readFileSync(new URL('../dist/assets/daily-extra-c-food.json',import.meta.url))),day='2026-12-15';
  const boards=JSON.stringify({duel:foodPairs(day).map(p=>p.map(r=>r.en).join('~')),atlas:planFoodRounds(bank.concat(active(day)?.food??[]),day,5)});
  assert.equal(createHash('sha256').update(boards).digest('hex'),'602a113e8c1e4c522e8518ae1aabb679b507741c7f436f7747ff4f1688494684');
});
