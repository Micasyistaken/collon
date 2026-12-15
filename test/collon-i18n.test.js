import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {translateVerifiedQuestion} from '../scripts/translate-verified-question.mjs';

const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const payload=JSON.parse(readFileSync(new URL('../dist/question-pool.json',import.meta.url),'utf8'));
const source=readFileSync(new URL('../dist/assets/i18n-en.js',import.meta.url),'utf8');
const sandbox={window:{}};
vm.runInNewContext(source,sandbox);
const translations=sandbox.window.COLLON_TRANSLATIONS;

test('English is the default and EN/TR controls follow the theme toggle',()=>{
  assert.match(html,/<html lang="en"/);
  assert.match(html,/id="theme-switch"[\s\S]*?class="language-switch"/);
  assert.match(html,/data-language="en"/);
  assert.match(html,/data-language="tr"/);
  const runtime=readFileSync(new URL('../dist/assets/i18n-runtime.js',import.meta.url),'utf8');
  assert.match(runtime,/localStorage\.getItem\('collon_language'\)/);
  assert.match(runtime,/document\.documentElement\.lang=locale/);
  assert.match(runtime,/aria-pressed/);
});

test('every verified question has an English display text without changing source or answer data',()=>{
  const retired=JSON.parse(readFileSync(new URL('../dist/assets/daily-retired-v1.json',import.meta.url),'utf8')).questions;
  assert.equal(Object.keys(translations.questionText).length,new Set([...payload.questions,...retired].map(q=>q.question)).size);
  for(const question of payload.questions){
    const english=translations.questionText[question.question];
    assert.ok(english&&english!==question.question,question.id);
    assert.ok(english.endsWith('?'),question.id);
    assert.ok(/^https:\/\//.test(question.source_url),question.id);
    assert.ok(question.answer_index>=0&&question.answer_index<4,question.id);
    const options=question.options.map(value=>translations.options[value]||value);
    assert.equal(new Set(options).size,4,question.id);
  }
});

test('critical navigation, daily and category terms have curated English labels',()=>{
  const ui=translations.ui;
  for(const [turkish,english] of Object.entries({
    'Ana Sayfa':'Home','Günlük':'Daily','Keşfet':'Discover',
    'Tarih':'History','Karma bilgi':'Mixed knowledge',
    'Günlük Parolla':'Daily Password','Günlük Kelime Oyunu':'Daily Word Game',
    'Bilgini':'Put your knowledge','konuştur.':'to work.'
  }))assert.equal(ui[turkish],english);
});

test('verified question phrasing keeps regnal numerals and club abbreviations attached to the correct person',()=>{
  assert.equal(translateVerifiedQuestion('Osmanlı padişahı II. Selim nerede ölmüştür?'),'Where did Ottoman sultan II. Selim die?');
  assert.equal(translateVerifiedQuestion('A.C. Milan forması giymiş Luka Modrić hangi ülkenin vatandaşıdır?'),'Which country is Luka Modrić, who played for A.C. Milan, a citizen of?');
  const texts=Object.values(translations.questionText);
  assert.ok(texts.every(value=>!['. Where','. What','. Which','. In which','HUNGRY.'].some(fragment=>value.includes(fragment))));
});
