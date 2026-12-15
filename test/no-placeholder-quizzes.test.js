import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {hydrateVerifiedPool,generalMix,quizPool,fillCatalogQuizzes,drawAvoidingSeen} from '../dist/assets/question-pool.js';

const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8').replace(/\r\n/g,'\n');
const rows=JSON.parse(readFileSync(new URL('../dist/question-pool.json',import.meta.url),'utf8'));
const part=(from,to)=>{const a=html.indexOf(from),b=html.indexOf(to,a);assert.ok(a>=0&&b>a,from);return html.slice(a,b)};
// Runs the page's own catalogue and pool code against the shipped questions.
function site(payload=rows){
  const box=vm.createContext({console,JSON,buildStore:()=>[],MISSIONS:[]});
  vm.runInContext(part('const TREE=[','function paletteCategoryColor')+part('const GROUP_NAMES=[','const MAIN_RENAMES')+part('function seed(){','/* ================= veri')+'let DB=seed();'+part('const cat=id=>','const CATEGORY_SCENES')+part('const desc=id=>','function newUser')+
   ';globalThis.api={DB,cat,mainOf,poolOf,liveAreas,areaQuestions,quizzesIn,pubQuizzes,readyQuiz,isPlaceholder,load(p,m){VERIFIED_POOL=p;mixGeneral=m;VERIFIED_READY=true}}',box);
  const {api}=box;if(payload)api.load(hydrateVerifiedPool(payload,api.DB.cats),generalMix);
  return api;
}
const real=(s,q)=>{assert.ok(!s.isPlaceholder(q),JSON.stringify(q));assert.match(q.source_url,/^https:\/\//);assert.equal(new Set(q.o).size,4)};

test('the page cannot generate placeholder questions',()=>{
  assert.doesNotMatch(html,/'Cevap [A-D]'|'Soru '\+\(?[jn]|\|\|'Cevap'/);
  const s=site(null);
  assert.equal(s.pubQuizzes().length,0);
  assert.ok(s.DB.cats.every(c=>s.poolOf(c.id).length===0));
  assert.equal(s.poolOf('mix').length,0);
});

test('every listed quiz has ten sourced questions, the rest are hidden but kept',()=>{
  const s=site(),total=s.DB.quizzes.length;
  // A returning player still has the old placeholder copies in storage.
  for(const q of s.DB.quizzes)q.qs=Array.from({length:10},(_,j)=>({id:q.id+'-'+j,q:'Soru '+(j+1),o:['Cevap A','Cevap B','Cevap C','Cevap D'],a:0}));
  assert.equal(s.pubQuizzes().length,0);
  fillCatalogQuizzes(s.DB.quizzes,q=>s.poolOf(q.cat),s.isPlaceholder);
  assert.equal(s.DB.quizzes.length,total);
  assert.equal(s.pubQuizzes().map(q=>q.id).join(),'q1,q3,q4,q5,q21,q22');
  for(const q of s.pubQuizzes()){
    assert.equal(new Set(q.qs.map(x=>x.id)).size,10);q.qs.forEach(x=>real(s,x));
    // Starting the quiz draws again.
    drawAvoidingSeen(quizPool(q,s.poolOf(q.cat)),10).forEach(x=>real(s,x));
  }
  for(const c of s.DB.cats)for(const q of s.quizzesIn(c.id))assert.ok(s.readyQuiz(q));
  assert.ok(s.DB.quizzes.find(q=>q.id==='q5').qs.every(q=>/başkent/.test(q.q)));
});

test('exam, journey, duel and placement only ever draw sourced questions',()=>{
  const s=site(),names=new Set();
  for(const id of ['mix',...s.DB.cats.map(c=>c.id)])for(const q of s.poolOf(id))real(s,q);
  for(const c of s.DB.cats)if(s.poolOf(c.id).length)names.add(s.mainOf(c.id).n);
  assert.equal([...names].join(),'Genel Kültür,Tarih,Coğrafya,Spor');
  s.DB.s.groups.forEach((group,turn)=>{
    const areas=s.liveAreas(group,turn);assert.equal(new Set(areas).size,5);
    for(let n=0;n<40;n++){const qs=s.areaQuestions(areas,pool=>pool[Math.floor(Math.random()*pool.length)]);assert.equal(new Set(qs.map(q=>q.id)).size,5);qs.forEach(q=>real(s,q))}
  });
  assert.equal(s.areaQuestions(s.liveAreas(s.DB.s.groups[0]),()=>null),null);
});

test('a hidden quiz opens by itself when its topic gets ten questions',()=>{
  const row=i=>({id:'k'+i,category_name:'Kimya',question:`Kaynaklı soru ${i}?`,options:['H','He','Li','Be'],answer_index:0,source_knowledge_item_id:'ki'+i,source_url:'https://www.wikidata.org/wiki/Q'+i});
  for(const [n,open] of [[9,false],[10,true]]){
    const s=site({questions:Array.from({length:n},(_,i)=>row(i))});
    fillCatalogQuizzes(s.DB.quizzes,q=>s.poolOf(q.cat),s.isPlaceholder);
    assert.equal(s.readyQuiz(s.DB.quizzes.find(q=>q.t==='Temel Kimya')),open);
  }
});

test('renamed quizzes match what they ask, also for returning players',()=>{
  const s=site(),said=part('const QUIZ_ABOUT=','const RENAMED='),renamed=vm.runInNewContext(part('const RENAMED=','function paletteCategoryColor').replace('const RENAMED=','(').replace(/;\s*$/,')'));
  assert.deepEqual(Object.keys(renamed),['q3','q4','q21','q22']);
  const migrate=part('function migrate(){','function save(){');assert.match(migrate,/Object\.entries\(RENAMED\)/);
  globalThis.window??={};vm.runInNewContext(readFileSync(new URL('../dist/assets/i18n-en.js',import.meta.url),'utf8'),{window:globalThis.window});
  const ui=globalThis.window.COLLON_TRANSLATIONS.ui;
  for(const [id,[was,now]] of Object.entries(renamed)){
    const quiz=s.DB.quizzes.find(q=>q.id===id);assert.equal(quiz.t,now);assert.notEqual(was,now);assert.ok(ui[now]&&ui[now+' quizini aç'],now);
    const about=said.match(new RegExp(id+":'([^']+)'"))[1];assert.ok(ui[about],about);
  }
  // "2012" in the title holds only while every Olympic question is about those Games.
  for(const q of s.poolOf(s.DB.quizzes.find(q=>q.id==='q22').cat))assert.match(q.q,/^2012 Yaz Olimpiyatları/);
});
