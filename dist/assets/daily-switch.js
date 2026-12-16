// The third editions opened in the middle of this UTC day. Boards of the old editions that were already played
// today keep their saves for results, totals and streaks, but they do not count as a started new game.
export const SWITCH_DAY='2026-12-16';
const SWITCHED=new Set('mines jar gradient morse border mini-sudoku patches history captures mix tango weave trivia-walk magnitude perception moreless animals chain food-atlas food-duel ladder'.split(' '));
/** True for a save made today before the new editions opened. */
export function oldEdition(key){
  if(typeof key!=='string'||!key.startsWith('collon-daily-'))return false;
  const parts=key.split(':');
  return parts[1]===SWITCH_DAY&&SWITCHED.has(parts.at(-1))&&!parts[0].endsWith('-v3');
}
/** Games whose save format did not change still need their own slot on that day, because the questions did. */
export const editionKey=key=>oldEdition(key)?key.replace(/-v\d:/,'-v3:'):key;
