// A failed write stays in this tab. Never reclaim space by deleting player history.
export function createDailyStorage(open,notify=()=>{}){
  const pending=new Map();
  let conflict=false;
  function read(key){
    try{return open().getItem(key)}catch{return undefined}
  }
  function write(key,value){
    const entry=pending.get(key);
    const original=entry?entry.original:read(key);
    const size=pending.size;
    try{
      if(entry&&original!==read(key)){
        conflict=true;
        pending.set(key,{value,original});
        notify();
        return;
      }
      if(value===null)open().removeItem(key);
      else open().setItem(key,value);
      pending.delete(key);
    }catch{
      pending.set(key,{value,original});
    }
    if(!pending.size)conflict=false;
    if(size!==pending.size)notify();
  }
  function keys(){
    const result=new Set();
    try{
      const disk=open();
      for(let i=0,n=disk.length;i<n;i++)result.add(disk.key(i));
    }catch{}
    for(const [key,entry] of pending)if(entry.value===null)result.delete(key);else result.add(key);
    return [...result];
  }
  return {
    get pending(){return pending.size},
    get conflict(){return conflict},
    get length(){return keys().length},
    key:i=>keys()[i]??null,
    keys,
    getItem:key=>pending.has(key)?pending.get(key).value:read(key)??null,
    setItem:(key,value)=>write(key,value),
    removeItem(key){
      // An explicit restart can clear the selected game only.
      const had=pending.delete(key);
      write(key,null);
      if(had)notify();
    },
    flush(){
      conflict=false;
      for(const [key,{value}] of pending)write(key,value);
      notify();
    }
  };
}
export const dailyStorage=createDailyStorage(()=>globalThis.localStorage,()=>{
  if(typeof window!=='undefined')window.dispatchEvent(new Event('collon:daily-storage'));
});
