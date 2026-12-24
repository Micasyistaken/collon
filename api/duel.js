// Vercel serverless function for the 1v1 duel. POST JSON {op, pid, tab, ...}; see server/duel/service.js.
import {handle,storeError} from '../server/duel/service.js';
import {redisStore} from '../server/duel/redis-store.js';
const store=redisStore();
export default async function duel(req,res){
  res.setHeader('cache-control','no-store');
  if(req.method!=='POST'){res.status(405).json({error:'method'});return}
  if(!store){res.status(503).json({error:'not-configured'});return}
  try{
    const body=typeof req.body==='string'?JSON.parse(req.body||'{}'):req.body||{};
    res.status(200).json(await handle(store,body));
  }catch(e){const kind=storeError(e);console.error('duel',kind,e?.message);res.status(kind==='capacity'?503:500).json({error:kind})}
}
