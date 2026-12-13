import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const pool=JSON.parse(readFileSync('dist/question-pool.json','utf8'));
const sandbox={window:{}};
vm.runInNewContext(readFileSync('dist/assets/i18n-en.js','utf8'),sandbox);
const english=sandbox.window.COLLON_TRANSLATIONS;
if(!english?.ui||!english?.questionText||!english?.options)throw new Error('English catalog is missing');
let checked=0;
for(const row of pool.questions){
  const question=english.questionText[row.question];
  if(!question||question===row.question||!question.endsWith('?'))throw new Error(`Untranslated question: ${row.id}`);
  if(!row.options.every(option=>Object.hasOwn(english.options,option)))throw new Error(`Untranslated answer option: ${row.id}`);
  if(new Set(row.options.map(option=>english.options[option])).size!==4)throw new Error(`Translated options collide: ${row.id}`);
  checked++;
}
console.log(`English content verified: ${checked} sourced questions, ${Object.keys(english.options).length} option labels.`);
