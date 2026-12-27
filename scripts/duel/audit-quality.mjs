// Read-only structural audit of the active duel bank. A flag is a review candidate, not a factual verdict.
import {activeQuestions} from '../../server/duel/service.js';
import {selectionFamily} from '../../server/duel/engine.js';

const familySummary=new Map();
const stems=new Map();
const answerLeaks=[];
for(const q of activeQuestions){
  const key=`${q.cat}:${q.level}`;
  const families=familySummary.get(key)||new Map();
  const family=selectionFamily(q);
  families.set(family,(families.get(family)||0)+1);
  familySummary.set(key,families);
  const stemKey=`${q.cat}:${q.tr.q}`;
  stems.set(stemKey,(stems.get(stemKey)||0)+1);
  for(const lang of ['tr','en']){
    const answer=q[lang].o[q.a]?.toLocaleLowerCase(lang==='tr'?'tr':'en');
    const question=q[lang].q.toLocaleLowerCase(lang==='tr'?'tr':'en');
    if(answer?.length>=3&&question.includes(answer))answerLeaks.push({id:q.id,lang});
  }
}
const groups=[...familySummary].sort(([a],[b])=>a.localeCompare(b,'tr')).map(([key,families])=>{
  const count=[...families.values()].reduce((a,b)=>a+b,0);
  const ranked=[...families].sort((a,b)=>b[1]-a[1]);
  const effectiveTypes=1/ranked.reduce((sum,[,n])=>sum+(n/count)**2,0);
  return {key,count,types:families.size,effectiveTypes:+effectiveTypes.toFixed(2),top:ranked.slice(0,3).map(([name,n])=>`${name} ${n}`)};
});
const repeated=[...stems.values()].filter(n=>n>1);
console.log(JSON.stringify({questions:activeQuestions.length,groups,repeatedStems:{groups:repeated.length,questions:repeated.reduce((a,b)=>a+b,0)},answerLeakCandidates:answerLeaks.length},null,2));
if(process.argv.includes('--candidates'))console.log(JSON.stringify(answerLeaks.slice(0,100),null,2));
