import assert from 'node:assert/strict';
import fs from 'node:fs';
import {root,read,write} from './io.js';
import {lexicon} from '../../dist/assets/daily-lexicon-v1.js';
import {hash} from '../sources/factory.js';
import {releases} from '../../dist/assets/manual-words.js';

const specs=`words five chain:5 ladder weave morse wend:4
logic mystery orbs enclose path queens tango one-up mines mini-sudoku merge domino patches captures lawn nodes districts
geography flag globe map:5 border
food food-duel:10 food-atlas:3
numbers estimate perception jar:5 rng magnitude:5 moreless:10
visual gradient mix putt
knowledge history:6 trivia-walk:9 revealed
animals animals`;
const names=new Map(Array.from(fs.readFileSync('dist/index.html','utf8').matchAll(/\{id:'([a-z-]+)',title:'[^']*',enTitle:'([^']+)'/g),m=>[m[1],m[2]]));
const clean=s=>s.toLowerCase().replace(/[ -]/g,'').replace('moreorless','moreless').replace('animaltree','animals');
export const games=specs.split('\n').flatMap(line=>{
 const [category,...ids]=line.split(' ');
 return ids.map(s=>{
  const [id,n]=s.split(':');
  const mode=['morse','wend'].includes(id)?'dictionary':['trivia-walk','revealed'].includes(id)?'shared sports + WDI':['animals','food-atlas','moreless'].includes(id)?'registry':['logic','visual'].includes(category)||['perception','jar','rng'].includes(id)?'generator':'existing pool';
  return {id,name:names.get(id)||id,category,rounds:Number(n||1),mode};
 });
});
export function report(){
 const sim=fs.existsSync(root+'simulation.json')?read(root+'simulation.json').unique:{};
 return games.map(g=>({...g,observed:sim[g.id]??Math.min(sim[g.id+'-en']??0,sim[g.id+'-tr']??0)})).sort((a,b)=>a.observed-b.observed);
}
export function parse(args){
 let ids,profile='balanced',limit,duration;
 const seen=new Set();
 for(let i=0;i<args.length;i++){
  const k=args[i];assert.ok(!seen.has(k),'duplicate argument');seen.add(k);
  if(k==='--limit')limit=Number(args[++i]);
  else if(k==='--duration')duration=Number(args[++i]);
  else if(k==='--profile')profile=args[++i].toLowerCase();
  else{
   assert.ok(!ids,'choose one selector');
   if(k==='--weakest')ids=report().slice(0,8).map(g=>g.id);
   else if(k==='--all')ids=games.map(g=>g.id);
   else{
    assert.ok(['--game','--category'].includes(k),'unknown argument');
    const value=clean(args[++i]);
    ids=games.filter(g=>clean(k==='--game'?g.id:g.category)===value||k==='--game'&&clean(g.name)===value).map(g=>g.id);
    assert.ok(ids.length,'unknown game/category');
   }
  }
 }
 assert.ok(['quick','balanced','deep'].includes(profile));
 for(const [x,max] of [[duration,120],[limit,1000]])if(x!==undefined)assert.ok(Number.isInteger(x)&&x>0&&x<=max);
 return {ids:ids||games.map(g=>g.id),profile,limit,duration};
}
export function tune(cfg,p){
 const factor={quick:.25,balanced:1,deep:3}[p.profile];
 return {...cfg,requests:Math.floor(cfg.requests*factor),invocations:Math.floor(cfg.invocations*factor),
 seconds:p.duration?60*p.duration:Math.ceil(cfg.seconds*factor),records:p.limit??Math.ceil(cfg.records*factor)};
}
export function dictionary(ids,limit){
 const dict=read('dist/assets/daily-ladder-words.json'),out=structuredClone(releases.at(-1)?.words||{});
 const input=read('src/factory/words.json');
 let added=0;
 for(const game of ['morse','wend'])if(ids.includes(game)){
  const key=game==='wend'?'short':'morse';
  for(const l of ['en','tr']){
   const allowed=new Set(dict[l].map(w=>w.toLocaleUpperCase(l)));
   const list=(out[key]??={})[l]??=[];
   for(const w of input[l].normalize('NFC').toLocaleUpperCase(l).split(/\s+/)){
    if(added>=limit||!allowed.has(w)||list.includes(w)||lexicon[l][key].includes(w))continue;
    if(!(l==='en'||game==='morse'?/^[A-Z]{4}$/:/^[A-ZÇĞİÖŞÜ]{4}$/).test(w))continue;
    list.push(w);added++;
   }
  }
 }
 return {words:out,version:hash(out),added,ids,limit};
}
export function verifyWords(){
 const p=read(root+'words.json');
 if(p.version===releases.at(-1)?.version&&hash(p.words)===p.version)return {...p,added:0};
 assert.deepEqual(p,dictionary(p.ids,p.limit));
 return p;
}
export function releaseWords(version,from){
 const p=verifyWords();
 assert.ok(p.added&&p.version===version&&new Date(from).toISOString().slice(0,10)===from&&from>new Date().toISOString().slice(0,10)&&from>(releases.at(-1)?.from||'2026-12-16'));
 write('dist/assets/manual-words.js','export const releases='+JSON.stringify([...releases,{version,from,words:p.words}])+';\n');
}
