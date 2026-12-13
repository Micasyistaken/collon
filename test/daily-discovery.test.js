import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../dist/assets/daily-discovery.css',import.meta.url),'utf8');
const start=html.indexOf('function selectHeroDailyModes(');
const end=html.indexOf('const DAILY_CARD_TONES=',start);

test('home draws nine unique playable games across game families',()=>{
  assert.ok(start>0&&end>start);
  const pick=vm.runInNewContext(`${html.slice(start,end)};selectHeroDailyModes`,{Math});
  const modes=Array.from({length:20},(_,i)=>({id:`game-${i}`,family:['words','world','logic','visual','food','numbers','sports'][i%7],playable:true}));
  const first=pick([...modes,{id:'preview',family:'words',playable:false}],9,()=>.41);
  assert.equal(first.length,9);
  assert.equal(new Set(first.map(mode=>mode.id)).size,9);
  assert.equal(new Set(first.map(mode=>mode.family)).size,7);
  const again=pick(modes,9,()=>.41,first.map(mode=>mode.id));
  assert.notDeepEqual(Array.from(again,mode=>mode.id),Array.from(first,mode=>mode.id));
});

test('daily directory presents family filters before the 20-game board and links each tile to its game',()=>{
  const hub=html.slice(html.indexOf('V.gunluk=id=>{'),html.indexOf("window.addEventListener('collon:languagechange',()=>{if(location.hash",html.indexOf('V.gunluk=id=>{')));
  assert.ok(hub.indexOf('class="daily-filter"')<hub.indexOf('class="daily-tile-grid"'));
  assert.match(hub,/const playable=DAILY_MODES\.filter\(mode=>mode\.playable\)/);
  assert.match(hub,/href="#\/gunluk\/\$\{mode\.id\}" data-family="\$\{mode\.family\}"/);
  assert.match(hub,/tile\.hidden=selected!=='all'&&tile\.dataset\.family!==selected/);
  assert.match(css,/\.daily-filter\{display:flex;flex-wrap:wrap/);
  assert.match(css,/\.daily-tile\[hidden\]\{display:none\}/);
});
