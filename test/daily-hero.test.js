import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

test('hero fan opens playable daily games and keeps quiz discovery secondary', () => {
  assert.match(html, /const picked=selectHeroDailyModes\(DAILY_MODES,9/);
  assert.match(html, /class="fca daily-fan-art">\$\{dailyArt\(mode\.art\)\}/);
  assert.match(html, /href="#\/gunluk\/\$\{mode\.id\}" tabindex="-1"/);
  assert.doesNotMatch(html.slice(html.indexOf('function heroHtml(){'),html.indexOf('function countUp(){')), /href="#\/quiz\/\$\{q\.id\}"/);
  assert.match(html, /class="hero-discover desktop"><a href="#\/kesfet">Daha fazlasını keşfet/);
  assert.match(html, /<div class="hstats">[\s\S]*?class="hero-discover"><a href="#\/kesfet">\$\{tr\?'Quiz kataloğunu keşfet':'Explore the quiz library'\}/);
});

test('daily navigation exposes five playable games and preserves earlier routes', () => {
  assert.match(html, /\['#\/','Ana Sayfa','home'\],\['#\/gunluk','Günlük','sun'\],\['#\/kesfet','Keşfet','compass'\]/);
  assert.match(html, /gunluk:\(\)=>V\.gunluk\(a\)/);
  for (const id of ['chain','map','globe','flag','five','parolla', 'kelime', 'pixel', 'film']) {
    assert.match(html, new RegExp(`id:'${id}'`));
  }
  assert.match(html, /href="#\/gunluk\/\$\{mode\.id\}"/);
  assert.match(html, /const playable=DAILY_MODES\.filter\(mode=>mode\.playable\)/);
  assert.match(html, /module\[mountName\]\(id,host\)/);
  assert.match(html, /data-mini-game="\$\{mode\.id\}"/);
  assert.match(html, /\.mqb\{[^}]*min-height:350px/);
});

test('tilt effect is pointer-limited and motion-aware', () => {
  assert.match(html, /if\(e\.pointerType!=='mouse'\|\|reduced\.matches\)return/);
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.match(html, /card\.addEventListener\('pointercancel',reset\)/);
  assert.match(html, /card\.addEventListener\('focusin',reset\)/);
  assert.match(html, /state\.tx=sensitivity\(\.5-y\);state\.ty=sensitivity\(x-\.5\)/);
  assert.match(html, /Math\.tanh\(v\*3\.2\)\/Math\.tanh\(1\.6\)\*11/);
  assert.match(html, /state\.frame=requestAnimationFrame\(animate\)/);
  assert.match(html, /intro\.playDemo\(tile\.querySelector\('\.intro-demo'\)/);
  assert.match(html, /\.daily-card\.is-tilting::after\{clip-path:circle\(110%/);
});

test('home hero gives daily games the primary call to action', () => {
  const hero=html.slice(html.indexOf('function heroHtml(){'),html.indexOf('function countUp(){'));
  assert.match(hero, /What will you/);
  assert.match(hero, /Explore \$\{playableDaily\.length\} daily games/);
  assert.match(hero, /class="hero-daily-cta" href="#\/gunluk"/);
  assert.doesNotMatch(hero, /class="hsearch"/);
  assert.match(html, /#hero \.hh\{white-space:nowrap/);
});
