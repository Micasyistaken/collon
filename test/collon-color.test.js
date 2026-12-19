import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const css = readFileSync(resolve('dist/assets/collon.css'), 'utf8');
const html = readFileSync(resolve('dist/index.html'), 'utf8');

function declarations(selector, last = true) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matches = [...css.matchAll(new RegExp(`${escaped}\\s*\\{([^}]+)\\}`, 'g'))];
  assert.ok(matches.length, `Missing CSS rule: ${selector}`);
  return (last ? matches.at(-1) : matches[0])[1];
}
function token(block, name) {
  const match = block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'));
  assert.ok(match, `Missing color token: ${name}`);
  return match[1];
}
function luminance(hex) {
  const channels = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test('Collon header lockup has a compact wordmark and mark without changing the artwork', () => {
  assert.ok(html.includes('logo(28)'), 'header mark should render at 28px');
  const word = [...css.matchAll(/\.brand-word\s*\{([^}]+)\}/g)].find(match => /width:/.test(match[1]))?.[1];
  assert.ok(word, 'wordmark sizing rule is missing');
  assert.match(word, /width:\s*(?:7\d|8[0-4])px/);
  assert.match(word, /collon-wordmark\.svg/);
  assert.ok(/@media\(max-width:899px\)[\s\S]*?\.brand-word\{width:(?:6\d|7[0-4])px/.test(css), 'mobile wordmark should be compact');
});

test('cool white, sampled charcoal, RGB lime and ocean blue expose readable theme roles', () => {
  const dark = declarations(':root', false);
  const light = declarations(':root[data-theme="light"]');
  assert.equal(token(dark, '--collon-cool-white'), '#D7E8FA');
  assert.equal(token(dark, '--collon-charcoal'), '#292B3A');
  assert.equal(token(dark, '--collon-lime'), '#5DFBC2');
  assert.equal(token(dark, '--collon-ocean'), '#3B1EFF');
  assert.equal(token(dark, '--brand-page'), '#292B3A');
  assert.equal(token(dark, '--brand-text'), '#D7E8FA');
  assert.equal(token(dark, '--brand-action'), '#5DFBC2');
  assert.equal(token(dark, '--brand-action-text'), '#16242E');
  assert.equal(token(dark, '--brand-secondary'), '#3B1EFF');
  assert.equal(token(dark, '--brand-display-accent'), '#5DFBC2');
  assert.equal(token(light, '--brand-page'), '#D7E8FA');
  assert.equal(token(light, '--brand-text'), '#292B3A');
  assert.equal(token(light, '--brand-action'), '#3B1EFF');
  assert.equal(token(light, '--brand-action-text'), '#F0F7FF');
  assert.equal(token(light, '--brand-secondary'), '#5DFBC2');
  assert.equal(token(light, '--brand-display-accent'), '#3B1EFF');
  for (const block of [dark, light]) {
    const page = token(block, '--brand-page');
    const surface = token(block, '--brand-surface');
    const text = token(block, '--brand-text');
    const muted = token(block, '--brand-muted');
    const action = token(block, '--brand-action');
    const actionText = token(block, '--brand-action-text');
    assert.ok(contrast(page, text) >= 4.5);
    assert.ok(contrast(surface, muted) >= 4.5);
    assert.ok(contrast(action, actionText) >= 4.5);
    assert.ok(contrast(page, token(block, '--brand-display-accent')) >= 3);
    for (const role of ['--brand-success', '--brand-info', '--brand-warning', '--brand-premium']) {
      assert.ok(contrast(surface, token(block, role)) >= 4.5, `${role} must remain readable as small text`);
    }
  }
  assert.doesNotMatch(css, /#(?:E2DED3|857671|4E413B|FF6D24|9D400C|FF8950|FFAD80|FFC09B)/i);
});

test('store premium state and core controls use semantic brand roles', () => {
  assert.match(declarations('.mgpr'), /--brand-premium/);
  assert.match(declarations('.mgxh'), /--brand-feature/);
  assert.match(declarations('.btn.pri,.btn.sun,.btn.mint,.btn.kxdark'), /--brand-action/);
  assert.match(declarations('.mgt.on .mgtb'), /--brand-action/);
  assert.match(declarations('.mgt.on .mgtb .mgti'), /--brand-action-text/);
  assert.match(declarations(':root[data-theme="light"] .mgpb:first-child .acc'), /--brand-premium/);
  assert.match(declarations('.tkm.d,.tkm.w,.tkm.l'), /--brand-surface/);
  assert.match(declarations('.tkmi', false), /--brand-soft/);
  assert.doesNotMatch(css.replace(/\[(?:fill|stroke)="#[0-9a-f]{6}" i\]/gi, ''), /#(?:5C50F1|9AA6FF|3E4FAE|70DAC0|F2BF68|252625|353633|E8DCC9|D0C2AD|AF8961|B6765F|8798A0)/i);
});

test('the color roles reach navigation, daily, discovery, quiz, modes and competition', () => {
  assert.match(html, /<linearGradient id="ag"[^>]*><stop offset="0" stop-color="currentColor"/);
  assert.match(html, /class="ln"[^>]*stroke="currentColor"/);
  assert.match(declarations('.docknav .dock-link.on'), /background:var\(--brand-action\)/);
  assert.match(declarations('.hero-daily-cta',false), /background:var\(--brand-action\)/);
  assert.match(declarations('.daily-stage'), /--brand-mint/);
  assert.match(declarations('.kxh'), /--brand-feature/);
  assert.match(css, /\.mqlist \.mqb\s*\{background:var\(--brand-feature\)/);
  assert.match(declarations('.tkh,.tkb,.tkb.d,.tkb.w,.tkb.l,.tkb.r'), /--brand-feature/);
  assert.match(declarations('.lbtab.on,.lbchip.on'), /--brand-action/);
  assert.match(declarations('.bar i'), /--brand-accent/);
  assert.match(declarations('.chart'), /--brand-display-accent/);
  assert.match(declarations('.tiles2 .t2'), /--collon-ocean/);
  assert.match(declarations('.mgxcta:hover'), /--brand-accent-hover/);
  assert.match(declarations('.mgtier.p,.mgtier.r'), /--brand-accent/);
  assert.match(declarations('.run-scene .opts.tiles'), /minmax\(0,1fr\)/);
});

test('sitewide decorative cards and category symbols use the four tone palette', () => {
  assert.match(html, /function paletteCategoryColor\(c\)/);
  assert.match(html, /--a:\$\{paletteCategoryColor\(m\)\}/);
  assert.match(declarations('[data-theme=dark] #hero .hero-daily-cta'), /background:linear-gradient/);
  assert.match(html, /const FXCOL=\{[^\n]*var\(--collon-lime\)/);
  assert.match(html, /const DAILY_MODES=\[[\s\S]*?bg:'var\(--brand-feature/);
  assert.match(html, /const MQ=\[[\s\S]*?ac:'var\(--collon-lime\)'/);
  assert.match(declarations('#hero .fan .fc'), /--card-foreground/);
  assert.match(css, /\.daily-card\s*\{background:var\(--brand-feature\)/);
  assert.match(css, /\.category-art\.concept-art\s*\{color:var\(--category-color/);
});
