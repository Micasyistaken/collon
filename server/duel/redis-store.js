// Store for the live site: Upstash Redis over its REST API (free tier is enough). Set up from the Vercel dashboard
// (Storage → Upstash Redis); it adds KV_REST_API_URL and KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL/_TOKEN).
import {randomBytes} from 'node:crypto';
export function redisStore(env=process.env,fetcher=fetch){
  const url=env.KV_REST_API_URL||env.UPSTASH_REDIS_REST_URL,token=env.KV_REST_API_TOKEN||env.UPSTASH_REDIS_REST_TOKEN;
  if(!url||!token)return null;
  const call=async cmd=>{const r=await fetcher(url,{method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body:JSON.stringify(cmd)});if(r.status===429)throw Error('429 too many requests');const j=await r.json();if(j.error)throw Error(j.error);return j.result};
  return {
    async get(k){const v=await call(['GET',k]);return v==null?null:JSON.parse(v)},
    async mget(ks){const v=await call(['MGET',...ks]);return (v||[]).map(x=>x==null?null:JSON.parse(x))},
    async set(k,value,ms){await call(['SET',k,JSON.stringify(value),'PX',String(Math.ceil(ms))])},
    async del(k){await call(['DEL',k])},
    // A short lock so two requests for one room never interleave. Gives up after about 4 s.
    async lock(k,fn){
      const lk='lock:'+k,me=randomBytes(8).toString('hex');
      for(let i=0;i<80;i++){if(await call(['SET',lk,me,'NX','PX','5000']))break;if(i===79)throw Error('busy');await new Promise(s=>setTimeout(s,50))}
      // Release only our own lock, in one command.
      try{return await fn()}finally{await call(['EVAL',"if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end",'1',lk,me])}
    }
  };
}
