import {dailySample} from './daily-core.js';
import {rested} from './daily-deck.js?v=20261216';

// Both food games deal from sourced decks from this day. Earlier days keep their original boards.
export const FOOD_START='2026-12-16';

/** Five pairs a day. The counts differ by two to eight, so there is a clear answer but not a giveaway. */
export function recipePairs(recipes,day){
  const size=recipe=>recipe.ingredients.length;
  const ten=rested(recipes,day,'recipe-duel',10,order=>{
    const left=order.slice(),pairs=[];
    while(pairs.length<10){
      const a=left.shift(),at=left.findIndex(b=>Math.abs(size(a)-size(b))>=2&&Math.abs(size(a)-size(b))<=8);
      if(!a)throw new RangeError('Not enough recipes');
      if(at>=0)pairs.push(a,left.splice(at,1)[0]);
    }
    return pairs;
  },FOOD_START);
  return Array.from({length:5},(_,i)=>dailySample([ten[i*2],ten[i*2+1]],day,'recipe-side-'+i,2));
}

const demonym=/french|greek|polish|polonya|yunan|fransız|iskoç|scotch|macar|pekin|peking|chicago|yorkshire|buffalo/i;
/** Five dishes from five countries, one question each: where is the dish in the photo from? Every option belongs to a different country, so only one can be right. */
export function atlasRounds(dishes,day){
  const answers=rested(dishes,day,'food-atlas',5,order=>{
    const seen=new Set(),out=[];
    for(const dish of order)if(!seen.has(dish.country.en)){seen.add(dish.country.en);out.push(dish);if(out.length===5)break}
    return out;
  },FOOD_START);
  // Every round asks for the country of the dish in the photo. The seats keep the boards of days already begun.
  const ordered=[...answers].sort((a,b)=>demonym.test(b.name.en+b.name.tr)-demonym.test(a.name.en+a.name.tr));
  const seats=[0,3,1,2,4],rounds=[];ordered.forEach((dish,i)=>{rounds[seats[i]]=dish});
  return rounds.map((answer,index)=>{
    const seen=new Set([answer.country.en]),options=[answer];
    for(const dish of dailySample(dishes,day,'atlas-options-'+index,dishes.length)){
      if(seen.has(dish.country.en)||answers.includes(dish)||(index%3&&demonym.test(dish.name.en+dish.name.tr)))continue;
      seen.add(dish.country.en);options.push(dish);if(options.length===4)break;
    }
    return {type:'country',answer:answer.id,options:dailySample(options,day,'atlas-order-'+index,4).map(dish=>dish.id)};
  });
}
