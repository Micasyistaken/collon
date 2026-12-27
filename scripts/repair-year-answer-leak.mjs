// One-time, id-preserving repair for a verified year question whose title includes its answer.
// Dry run: node scripts/repair-year-answer-leak.mjs; write: append --write.
import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {questionText} from '../src/core/questions.js';
import {exportQuestionPool} from '../src/core/export.js';

const id='q_94f4278f-f8a6-4b6a-9686-603700adb26b';
const dbFile=process.env.QUIZLORA_DATA_FILE||'data/quizlora-bot.json';
const poolFile='dist/question-pool.json',enFile='dist/assets/i18n-en.js';
const head='window.COLLON_TRANSLATIONS=';
const db=JSON.parse(readFileSync(dbFile,'utf8'));
const q=db.questions.find(item=>item.id===id);
const fact=db.knowledge_items.find(item=>item.id===q?.knowledge_item_id);
if(!q||!fact||q.status!=='approved'||fact.predicate!=='olay yılı'||fact.object!=='MÖ 338')throw Error('Source record changed; inspect manually');
const old="İlk Çağ'daki Heroneya Muharebesi (MÖ 338) hangi yılda gerçekleşmiştir?";
const next=questionText(fact);
if(next!=="İlk Çağ'daki Heroneya Muharebesi hangi yılda gerçekleşmiştir?")throw Error('Unexpected generated question');
if(q.question===next){console.log('Already repaired');process.exit(0)}
if(q.question!==old)throw Error('Stored question changed; inspect manually');
const en=JSON.parse(readFileSync(enFile,'utf8').slice(head.length).trim().replace(/;$/,''));
const translated=en.questionText[old];
if(typeof translated!=='string'||!translated.includes('(338 BC)')||en.questionText[next])throw Error('English catalogue changed; inspect manually');
console.log(JSON.stringify({id,old,next,english:translated.replace(' (338 BC)','')}));
if(process.argv.includes('--write')){
  mkdirSync('artifacts/backups',{recursive:true});
  const stamp=new Date().toISOString().replace(/[:.]/g,'-');
  for(const file of [dbFile,poolFile,enFile])copyFileSync(file,`artifacts/backups/${stamp}-${file.split(/[\\/]/).at(-1)}`);
  q.question=next;q.updated_at=new Date().toISOString();
  en.questionText[next]=translated.replace(' (338 BC)','');
  delete en.questionText[old];
  writeFileSync(dbFile,JSON.stringify(db,null,2)+'\n');
  await exportQuestionPool({load:async()=>db});
  writeFileSync(enFile,head+JSON.stringify(en)+';\n');
  console.log('Repaired; original files copied to artifacts/backups');
}
