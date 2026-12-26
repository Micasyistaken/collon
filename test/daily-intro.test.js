import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DEMOS} from '../dist/assets/daily-intro-demos.js';
import {needsIntro,passIntro} from '../dist/assets/daily-intro.js';
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
test('every playable daily game has rules and a moving example in both languages',()=>{
  const retired=/retiredGames=new Set\('([^']+)'/.exec(html)[1].split(' ');
  const ids=[...html.matchAll(/\{id:'([a-z-]+)',title:'[^\n]*playable:true\}/g)].map(m=>m[1]).filter(id=>!retired.includes(id));
  assert.equal(ids.length,31); // 30 daily titles + Fence the Field in the lab
  assert.equal(new Set(ids).size,ids.length);
  for(const id of ids){assert.ok(DEMOS[id],id);for(const l of ['en','tr']){const {say,play}=DEMOS[id],f=play(l);assert.ok(say[l].length>=1&&say[l].every(x=>x.length>8&&x.length<130),id);assert.ok(f.length>=3&&f.length<=7,id);
    assert.ok(f.every(x=>x.d.length>20&&!/NaN|undefined/.test(x.d)),id);assert.ok(new Set(f.map(x=>x.d+x.x+x.y)).size===f.length,id+' repeats a frame')}}
});
test('the intro opens once a day and never over a started game',()=>{
  const store=(o={})=>({o,getItem:k=>o[k]??null,setItem(k,v){o[k]=v},keys:()=>Object.keys(o)}),day='2026-12-17';
  const s=store();assert.equal(needsIntro(s,'2026-12-15','mines'),false);assert.equal(needsIntro(s,day,'mines'),true);passIntro(s,day,'mines');assert.equal(needsIntro(s,day,'mines'),false);assert.equal(needsIntro(s,'2026-12-18','mines'),true);assert.equal(needsIntro(s,day,'jar'),true);
  assert.equal(needsIntro(store({'collon-daily-d-v3:2026-12-17:hard:mines':'{}'}),day,'mines'),false);assert.equal(needsIntro(store({'collon-daily-d-v3:2026-12-16:hard:mines':'{}'}),day,'mines'),true);
  assert.equal(needsIntro(store({'collon-daily-d-v2:2026-12-16:hard:mines':'{}'}),'2026-12-16','mines'),true);assert.equal(needsIntro(store({'collon-daily-d-v3:2026-12-16:hard:mines':'{}'}),'2026-12-16','mines'),false);assert.equal(needsIntro(store({'collon-daily-v2:2026-12-16:tr:five':'{}'}),'2026-12-16','five'),false);
  assert.equal(needsIntro(store({'collon-daily-a-v1:2026-12-17:jar':'{}'}),day,'jar'),false);assert.equal(needsIntro(s,day,'no-such-game'),false);
});
