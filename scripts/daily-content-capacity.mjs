// Her günlük oyunun içerik çeşitliliğini ölçer: node scripts/daily-content-capacity.mjs [gün sayısı] [başlangıç]
// Yalnız okur. İlk tekrar: aynı tahta ya da aynı soru seti (sıra önemsiz) yeniden geldiğinde geçen gün sayısı.
import {readFileSync} from 'node:fs';
globalThis.window={};await import('../dist/assets/i18n-en.js');
const A='../dist/assets/',I=f=>import(A+f),rd=p=>JSON.parse(readFileSync('dist/'+p,'utf8'));
const [core,lex,chain,a,b,c,d,e,tr,ml,fac,an,sc,hi,pu,pa,wg,games]=await Promise.all(['daily-core.js','daily-lexicon-v1.js','daily-chain.js','daily-extra-a.js','daily-extra-b.js','daily-extra-c.js','daily-extra-d-engine.js','daily-extra-e-engine.js','daily-trivia.js','daily-moreless.js','daily-factory.js','daily-animals-v2.js','daily-scale-v2.js','daily-history-v2.js','daily-putt-v2.js','daily-patchwork-v2.js','word-groups-v2.js','daily-games.js'].map(I));
const countries=rd('assets/daily-world.json').countries,food=rd('assets/daily-extra-c-food.json');
const pool=tr.withRetired(rd('question-pool.json').questions,rd('assets/daily-retired-v1.json'),rd('assets/daily-ids-v1.json'),window.COLLON_TRANSLATIONS);
const pick=(arr,k,day)=>arr[core.dailyIndex(day,k,arr.length)],S=x=>typeof x==='string'?x:JSON.stringify(x);
const G={
 five:(day,l)=>[pick(lex.lexicon[l].five,'five-'+l,day)],
 chain:(day,l)=>chain.chainRounds(day,l).map(r=>r.row[0]),
 ladder:(day,l)=>[S(pick(lex.lexicon[l].ladder,'collon-ladder-'+l,day))],
 weave:(day,l)=>[S(d.makeWeave(day,l).solution)],
 morse:(day,l)=>[e.makeMorse(day,l).word],
 wend:(day,l)=>[S(e.makeWend(day,l).grid)],
 mystery:(day,l)=>{const m=e.makeMystery(day,l);return [S([m.suspects,m.weapons,m.rooms,m.culprit])]},
 orbs:(day,l)=>wg.board2(day,l).labels,
 flag:day=>games.flagRound(countries,day).map(v=>v.code),globe:day=>{const g=games.globeRound(countries,day);return [g.target.code+'<'+g.from.code]},
 map:day=>games.mapRound(countries,day).map(v=>v.code),
 'food-duel':day=>a.foodPairs(day).flat().map(x=>x.en||x.id||x.name?.en||S(x.name)),
 estimate:day=>a.estimateSet(day).map(x=>x.en),
 perception:day=>[S(a.perceptionTargets(day))],jar:day=>[S(a.jarTargets(day))],gradient:day=>[S(a.gradientPuzzle(day,11))],
 mix:day=>[b.generateMix(day).hex],enclose:day=>[S(b.generateEnclosure(day))],path:day=>[S(b.generatePath(day))],queens:day=>[S(b.generateQueens(day))],tango:day=>[S(b.generateTango(day))],
 history:day=>hi.makeHistory(day).events.map(x=>x.id||x.en),
 border:day=>{const x=c.makeBorderPuzzle(countries,day);return [x.a.code+x.b.code]},
 'food-atlas':day=>c.planFoodRounds(food.concat(fac.active(day)?.food??[]),day,5).map(r=>r.answer),
 'one-up':day=>[S(c.makeOneUp(day).givens)],putt:day=>[S(pu.makeCourse(day))],
 mines:day=>[S(d.makeMines(day,0).mines)],'mini-sudoku':day=>[S(d.makeSudoku(day).givens)],merge:day=>[S(d.makeMerge(day).tiles)],domino:day=>[S(d.makeDomino(day).pieces)],
 patches:day=>{const p=pa.makePatchwork(day);return [S([p.stock,p.fixed])]},captures:day=>[S(d.makeCaptures(day).board)],lawn:day=>{const x=d.makeLawn(day);return [S([x.pond,x.start,x.shed])]},
 'trivia-walk':day=>tr.walk(pool,day,4).map(q=>q.id),revealed:day=>[tr.arrange(pool,day).id],
 rng:day=>[S(e.makeDailyRoll(day))],nodes:day=>[S(e.makeNodes(day).points)],districts:day=>[S(e.makeDistricts(day).cells)],
 magnitude:day=>sc.makeScale(day).rounds.map(r=>[r.reference.id,r.target.id].sort().join('~')),
 animals:day=>an.makeSafari(day).rounds.map(r=>r.type+':'+(r.subject||r.options[r.answer]).species),
 moreless:day=>ml.makeMoreLess(day).map(m=>m.metric+[m.left.code||m.left.en,m.right.code||m.right.en].sort().join('/'))
};
const LANG=new Set(['five','chain','ladder','weave','morse','wend','mystery','orbs']);
export function measure(N=1100,from='2026-12-16',only=Object.keys(G)){
const out=[],start=Date.parse(from);
for(const [id,f] of Object.entries(G).filter(([id])=>only.includes(id)))for(const l of LANG.has(id)?['tr','en']:['tr+en']){
 const seen=new Map(),last=new Map(),gaps=[];let first=null,err=null,perDay=0;
 for(let i=0;i<N;i++){const day=new Date(start+i*864e5).toISOString().slice(0,10);let items;try{items=f(day,l)}catch(x){err=day+' '+x.message;break}
  perDay=items.length;const sig=S([...items].sort());if(seen.has(sig)&&first===null)first=i;if(!seen.has(sig))seen.set(sig,i);
  for(const it of new Set(items)){if(last.has(it))gaps.push(i-last.get(it));last.set(it,i)}}
 gaps.sort((x,y)=>x-y);
 out.push({id,l,first:first??'>'+N,unique:seen.size,perDay,items:last.size,minGap:gaps[0]??null,medGap:gaps[gaps.length>>1]??null,in7:gaps.length?Math.round(100*gaps.filter(g=>g<=7).length/gaps.length):0,err});
}
return out;
}
if(process.argv[1]?.endsWith('daily-content-capacity.mjs'))console.log(measure(Number(process.argv[2]||1100),process.argv[3]).map(o=>[o.id,o.l,'ilk='+o.first,'benzersiz='+o.unique,'günlük='+o.perDay,'öğe='+o.items,'min='+o.minGap,'ort='+o.medGap,'7gün%='+o.in7,o.err||''].join('\t')).join('\n'));
