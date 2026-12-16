// Human-style solver. Returns the hardest step a grid needs: 1 singles, 2 pairs and locked digits, 3 triples, X-wing, XY-wing. 0: logic is not enough.
const range=n=>Array.from({length:n},(_,i)=>i),bits=n=>{let c=0;for(;n;n&=n-1)c++;return c};
const rows=range(9).map(r=>range(9).map(c=>r*9+c)),cols=range(9).map(c=>range(9).map(r=>r*9+c)),boxes=range(9).map(b=>range(9).map(k=>(Math.floor(b/3)*3+Math.floor(k/3))*9+b%3*3+k%3));
export const units=[...rows,...cols,...boxes];
export const peers=range(81).map(i=>[...new Set(units.filter(u=>u.includes(i)).flat())].filter(j=>j!==i));
export function grade(givens){
  const cell=givens.slice(),can=range(81).map(i=>cell[i]?0:511);let hardest=1,left=81;
  const put=(i,d)=>{cell[i]=d+1;can[i]=0;for(const p of peers[i])can[p]&=~(1<<d)};
  givens.forEach((v,i)=>{if(v)put(i,v-1)});
  const cut=(i,mask)=>{if(can[i]&mask){can[i]&=~mask;return true}return false};
  const single=()=>{
    for(let i=0;i<81;i++)if(!cell[i]&&bits(can[i])===1){put(i,Math.log2(can[i]));return true}
    for(const u of units)for(let d=0;d<9;d++){const at=u.filter(i=>can[i]>>d&1);if(at.length===1&&!u.some(i=>cell[i]===d+1)){put(at[0],d);return true}}
    return false;
  };
  const locked=()=>{let hit=false;for(const u of units)for(let d=0;d<9;d++){const at=u.filter(i=>can[i]>>d&1);if(at.length<2||at.length>3)continue;for(const v of units)if(v!==u&&at.every(i=>v.includes(i)))for(const i of v)if(!at.includes(i))hit=cut(i,1<<d)||hit}return hit};
  const subsets=size=>{let hit=false;for(const u of units){const open=u.filter(i=>can[i]);if(open.length<=size)continue;
    const pick=(from,list,mask)=>{if(list.length===size){if(bits(mask)===size)for(const i of open)if(!list.includes(i))hit=cut(i,mask)||hit;return}for(let k=from;k<open.length;k++)if(bits(mask|can[open[k]])<=size)pick(k+1,[...list,open[k]],mask|can[open[k]])};pick(0,[],0);
    const digits=range(9).filter(d=>open.some(i=>can[i]>>d&1)),where=digits.map(d=>open.reduce((m,i,k)=>can[i]>>d&1?m|1<<k:m,0));
    const hide=(from,list,mask)=>{if(list.length===size){if(bits(mask)===size){const keep=list.reduce((m,d)=>m|1<<d,0);open.forEach((i,k)=>{if(mask>>k&1)hit=cut(i,511&~keep)||hit})}return}for(let k=from;k<digits.length;k++)if(bits(mask|where[k])<=size)hide(k+1,[...list,digits[k]],mask|where[k])};hide(0,[],0)}return hit};
  const wings=()=>{let hit=false;
    for(const [a,b] of [[rows,cols],[cols,rows]])for(let d=0;d<9;d++){const two=a.map(u=>u.map((i,k)=>can[i]>>d&1?k:-1).filter(k=>k>=0));for(let x=0;x<9;x++)for(let y=x+1;y<9;y++)if(two[x].length===2&&two[x].join()===two[y].join())for(const k of two[x])for(const i of b[k])if(i!==a[x][k]&&i!==a[y][k])hit=cut(i,1<<d)||hit}
    for(let p=0;p<81;p++)if(bits(can[p])===2)for(const x of peers[p])if(bits(can[x])===2&&bits(can[x]&can[p])===1)for(const y of peers[p])if(y>x&&bits(can[y])===2&&bits(can[y]&can[p])===1&&(can[x]&can[p])!==(can[y]&can[p])){const z=can[x]&can[y]&~can[p];if(bits(z)===1)for(const i of peers[x])if(i!==p&&peers[y].includes(i))hit=cut(i,z)||hit}
    return hit};
  for(;;){
    left=cell.filter(v=>!v).length;if(!left)return hardest;if(cell.some((v,i)=>!v&&!can[i]))return 0;
    if(single())continue;
    if(locked()||subsets(2)){hardest=Math.max(hardest,2);continue}
    if(subsets(3)||wings()){hardest=3;continue}
    return 0;
  }
}
