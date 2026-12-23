import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const hero = html.slice(html.indexOf('function heroHtml(){'), html.indexOf('function countUp(){'));
const fan = html.slice(html.indexOf('function initFan(root){'), html.indexOf('A.carprev=', html.indexOf('function initFan(root){')));

test('hero card carousel keeps its dimensions and uses timed and explicit controls', () => {
  assert.ok(hero.includes('class="hero-fan-arrow prev"') && hero.includes('class="hero-fan-arrow next"'));
  assert.ok(!hero.includes('hero-fan-pause'), 'Separate pause/resume control must be absent.');
  assert.ok(hero.includes('data-daily="${mode.id}"'), 'Hero cards must represent playable daily games.');
  assert.ok(hero.includes('class="hero-card-hit"') && hero.includes('class="btn hero-card-play"'), 'Hero cards must reveal the game link only after selection.');
  assert.match(html, /#hero \.fan\{margin-top:180px\}/, 'Desktop card stack must leave room to rise without covering search.');
  assert.match(html, /#hero \.fan\{height:340px;margin-top:82px/, 'Mobile card stack must move down.');
  assert.match(html, /\.fan\{--cw:300px;--ch:446px/, 'Desktop card measurements must remain intact.');
  assert.match(html, /#hero \.fan \.fc\{display:block;position:absolute;[^}]*width:170px;height:304px/, 'Mobile side card measurements must remain intact.');
  assert.match(html, /#hero \.fan \.fc\[data-slot="0"\]\{width:212px;height:348px/, 'Mobile center card measurements must remain intact.');
  assert.match(fan, /if\(!hero\)\{\s*root\.addEventListener\('pointermove'/, 'Pointer-driven movement must be limited to the other carousel.');
  assert.match(fan, /setTimeout\(\(\)=>\{active=\(active\+1\)%n;layout\(\);schedule\(\)\},5000\)/, 'Hero must step left every five seconds.');
  assert.match(fan, /const step=d=>\{\s*const wasOpen=!!expanded/, 'Arrow controls must preserve the open state.');
  assert.match(fan, /expanded=cards\[active\];\s*expanded\.classList\.add\('is-open'\)/, 'The incoming arrow card must remain raised.');
  assert.match(fan, /reduce\.matches/, 'Reduced motion must disable automatic movement.');
  assert.match(hero, /<a class="btn hero-card-play" id="hero-card-play-\$\{i\}" href="#\/gunluk\/\$\{mode\.id\}" tabindex="-1">/, 'Inline card must point to its daily game.');
  assert.match(fan, /expanded=c;c\.classList\.add\('is-open'\)/, 'Selected card must open in place.');
  assert.match(fan, /document\.addEventListener\('click',e=>\{if\(expanded&&!expanded\.contains\(e\.target\)&&!e\.target\.closest\('\.hero-fan-arrow'\)\)/, 'Outside click must close the card, excluding carousel arrows.');
  assert.ok(!html.includes('hero-card-dialog'), 'Card must not create a dark modal backdrop.');
  assert.match(html, /#hero \.hero-fan-arrow\.prev\{left:calc\(50% - var\(--hero-arrow-offset,212px\)\)\}/, 'Desktop arrows must track the scaled center card.');
  assert.match(html, /#hero \.hero-fan-arrow\.prev\{left:calc\(50% - 160px\)\}/, 'Mobile arrows must sit beside the center card.');
  console.log('hero carousel behavior passed');
});

test('homepage discovery provides a fixed 1v1 entry, two rows of daily games and a link to the directory', () => {
  const home = html.slice(html.indexOf('V.home=()=>{'), html.indexOf('function searchHtml(q){'));
  assert.match(home, /duelSpotlight\(tr\)/);
  const spot = html.slice(html.indexOf('function duelSpotlight'),html.indexOf('V.home=()=>{'));
  assert.ok(spot.includes('href="#/duello"') && spot.includes('href="#/gunluk"'));
  assert.ok(!home.includes('homepick'));
  assert.doesNotMatch(home, /Bu hafta öne çıkanlar|İlgi alanından başla|home-feed-list/);
  assert.match(home, /mountGameGrid\(grid,tr,2\)/);
  assert.match(home, /games-more.*href="#\/gunluk"/);
  assert.match(home, /class="cta join-banner"/);
  assert.match(html, /brain:`<path/, 'Logic category artwork should not degrade to a missing symbol.');
});
