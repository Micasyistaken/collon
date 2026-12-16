// Yayındaki soru havuzu: bağlantı adresi, çevrilmemiş sözcük, boş/yinelenen şık ve anlamca çakışan şıklar.
// Güncel Wikidata kayıtlarıyla karşılaştırma: node scripts/audit-fetch.mjs && node scripts/audit-question-pool.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalize} from '../src/core/utils.js';
import {EVENTS,PLACES,POSITIONS} from '../src/core/labels-tr.js';
import {localizeHistoryLabel} from '../src/core/history-labels.js';
import {HISTORY_PLANS,historyCandidates} from '../src/sources/history-wikidata.js';
const rd=f=>JSON.parse(readFileSync(new URL('../dist/'+f,import.meta.url),'utf8')),pool=rd('question-pool.json').questions,live=new Set(pool.map(q=>q.id));
const ENGLISH=/(?<![\p{L}'’-])(Battle|Battles|War|Siege|Operation|Bombing|Bombardment|Capture|Attack|Raid|Incident|Massacre|Offensive|Campaign|Rebellion|Revolt|Mutiny|Skirmish|Action|Fall|River|County|District|Township|Castle|castle|Palace|Hospital|Kingdom|Eastern|Marshes|Peninsula|Valley|Duke|Count|Emperor|of|the|and|driving|winger|goalkeeper|stopper)(?![\p{L}-])/u;
// Özel adlar çevrilmez.
const NAMES=/Port of Spain|Battle, East Sussex|East Riding of Yorkshire/g;
const POSITION=[['savunma','stoper','bek','libero'],['orta saha','haf','ofansif orta saha','defansif orta saha'],['forvet','santrfor','kanat','sol kanat','iç forvet']];

test('options are four distinct, filled-in names',()=>{
  for(const q of pool){
    assert.equal(q.options.length,4,q.id);
    for(const o of q.options){assert(String(o).trim(),q.question);assert.doesNotMatch(String(o),/https?:|genid|^Q\d+$|[ƒ�]/,q.question)}
    assert.equal(new Set(q.options.map(normalize)).size,4,q.question+' '+q.options);
    assert(Number.isInteger(q.answer_index)&&q.answer_index>=0&&q.answer_index<4,q.id);
    assert.doesNotMatch(q.question,/https?:|genid|\bQ\d{3,}\b|[ƒ�]/,q.id);
  }
});

test('Turkish questions and options keep no untranslated English word',()=>{
  for(const q of pool){
    if(!q.source_url.includes('wikidata.org'))continue;
    for(const t of [q.question,...q.options])assert.doesNotMatch(t.replace(NAMES,''),ENGLISH,q.id+' '+t);
    for(const o of q.options){assert(!Object.hasOwn(PLACES,o),o);if(/mevkide/.test(q.question))assert(!Object.hasOwn(POSITIONS,o),q.question+' '+o)}
  }
  for(const [label,tr] of Object.entries(EVENTS))assert.equal(localizeHistoryLabel(label),tr);
});

test('a position answer has no broader or narrower position beside it',()=>{
  for(const q of pool){
    if(!/hangi mevkide/.test(q.question)||q.category_name==='Voleybol'||q.options.some(o=>/pasör|smaçör|orta oyuncu|hentbol/.test(o)))continue;
    const answer=q.options[q.answer_index];
    for(const [whole,...parts] of POSITION)for(const o of q.options)if(o!==answer)assert(!(answer===whole&&parts.includes(o)||o===whole&&parts.includes(answer)),q.question+' '+answer+' / '+o);
  }
});

test('questions sent to review are out of the pool but keep their place in the daily edition',()=>{
  const old=rd('assets/daily-retired-v1.json').questions,ids=new Set(rd('assets/daily-ids-v1.json'));
  assert.equal(old.length,41);assert.equal(old.filter(q=>/düşünürü .* hangi yılda (doğmuştur|ölmüştür)/.test(q.question)&&!q.from).length,10);
  for(const q of old){assert(!live.has(q.id),q.id);assert.ok(!q.from||q.from==='2026-12-17');assert(ids.has(q.id)||/https?:/.test(q.options.join()),q.id)}
});

test('an unknown source value never becomes an answer',()=>{
  const plan=HISTORY_PLANS.find(p=>p.slug==='orta-cag'),row=o=>({item:{value:'http://www.wikidata.org/entity/Q1'},itemLabel:{value:'Dagobert'},property:{value:'http://www.wikidata.org/prop/direct/P19'},object:{value:o},objectLabel:{value:o},sitelinks:{value:'9'}});
  assert.equal(historyCandidates(plan,'ruler',[row('http://www.wikidata.org/.well-known/genid/5dad9b747f11a677')]).length,0);
  assert.equal(historyCandidates(plan,'ruler',[row('Metz')]).length,1);
});
