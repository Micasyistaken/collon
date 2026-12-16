import {oldEdition} from './daily-switch.js';
export function clearDailyProgress(storage,day,id,language,level){
  const matches=[];
  const keys=typeof storage.keys==='function'?storage.keys():Array.from({length:storage.length},(_,i)=>storage.key(i));
  for(const key of keys){
    // A result of the edition that was replaced today is not part of the board on screen.
    if(oldEdition(key))continue;
    const slot=key?.split(':')[2];
    // Graded games restart only the grade on screen; a board in the other language stays.
    if(level&&slot!==level&&slot!==language+'-'+level)continue;
    if(!level&&language && key?.split(':')[2]===(language==='tr'?'en':'tr'))continue;
    if(key?.startsWith('collon-daily-')&&key.split(':')[1]===day&&key.endsWith(`:${id}`))matches.push(key);
  }
  let removed=0;
  for(const key of matches){storage.removeItem(key);removed++}
  return removed;
}
