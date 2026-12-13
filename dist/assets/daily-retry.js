export function clearDailyProgress(storage,day,id,language){
  const matches=[];
  const keys=typeof storage.keys==='function'?storage.keys():Array.from({length:storage.length},(_,i)=>storage.key(i));
  for(const key of keys){
    if(language && key?.split(':')[2]===(language==='tr'?'en':'tr'))continue;
    if(key?.startsWith('collon-daily-')&&key.split(':')[1]===day&&key.endsWith(`:${id}`))matches.push(key);
  }
  let removed=0;
  for(const key of matches){storage.removeItem(key);removed++}
  return removed;
}
