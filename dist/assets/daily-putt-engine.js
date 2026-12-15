// Daily Putt v2 physics and course builder. Pure and deterministic: no DOM, no clock.
export const PUTT2_START='2026-12-16',W=400,H=560,BALL=8,CUP=14,LIMIT=6,HOLES=3;
const STEP_FRICTION=.095,SAND=3.4,BOUNCE=.8,CATCH=5.4;
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
const inside=(r,x,y,pad=0)=>x>r.x-pad&&x<r.x+r.w+pad&&y>r.y-pad&&y<r.y+r.h+pad;
export function buildHole(tier,seed){
  const next=rng(seed*7919+tier*104729),int=(a,b)=>Math.floor(a+next()*(b-a+1)),flip=next()<.5;
  const hole={tier,walls:[],water:[],sand:[],posts:[]},mx=r=>flip?{...r,x:W-r.x-r.w}:r,px=p=>flip?{...p,x:W-p.x}:p;
  let tee={x:int(70,150),y:500},cup={x:int(250,330),y:int(56,90)};
  if(tier===0){
    const y=int(250,310),gap=int(90,130),left=int(70,200);
    hole.walls.push({x:0,y,w:left,h:22},{x:left+gap,y,w:W-left-gap,h:22});
    hole.sand.push({x:int(30,200),y:int(130,170),w:int(90,130),h:int(44,64)});
  }else if(tier===1){
    const a=int(350,390),b=int(190,230);
    hole.walls.push({x:0,y:a,w:int(190,240),h:22},{x:W-int(190,240),y:b,w:260,h:22});
    hole.water.push({x:int(30,90),y:int(250,275),w:int(80,120),h:int(46,60)});
    hole.sand.push({x:int(200,260),y:int(285,305),w:int(80,110),h:42});
    cup={x:int(300,345),y:int(60,110)};
  }else{
    const a=int(390,415),b=int(255,285),c=int(150,170);
    hole.walls.push({x:0,y:a,w:int(230,265),h:20},{x:W-int(230,265),y:b,w:280,h:20},{x:int(95,130),y:c,w:int(110,150),h:20});
    hole.water.push({x:int(120,180),y:int(306,325),w:int(80,110),h:int(38,48)});
    hole.posts.push({x:int(45,90),y:int(205,225),r:15},{x:int(285,345),y:int(330,365),r:15});
    hole.sand.push({x:int(250,290),y:int(180,200),w:int(70,100),h:40});
    cup={x:int(170,340),y:int(52,96)};
  }
  for(const k of ['walls','water','sand'])hole[k]=hole[k].map(r=>mx({...r,x:Math.min(r.x,W-10),w:Math.min(r.w,W-r.x)}));
  hole.posts=hole.posts.map(px);hole.tee=px(tee);hole.cup=px(cup);
  return hole;
}
// Everything must leave room around the tee and the cup.
export const clear=h=>[h.tee,h.cup].every(p=>p.x>30&&p.x<W-30&&![...h.walls,...h.water].some(r=>inside(r,p.x,p.y,26))&&!h.posts.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<o.r+28));
export function simulate(hole,from,angle,power,record=true){
  let {x,y}=from,v=Math.max(0,Math.min(100,power))*.11,dx=Math.cos(angle*Math.PI/180),dy=Math.sin(angle*Math.PI/180),bounces=0;
  const frames=record?[[x,y]]:null;
  for(let t=0;t<900&&v>0;t++){
    const parts=Math.ceil(v/3);
    for(let k=0;k<parts;k++){
      x+=dx*v/parts;y+=dy*v/parts;
      let nx=0,ny=0;
      if(x<BALL){x=BALL;nx=1}else if(x>W-BALL){x=W-BALL;nx=-1}
      if(nx&&dx*nx<0){dx=-dx;v*=BOUNCE;bounces++}
      if(y<BALL){y=BALL;ny=1}else if(y>H-BALL){y=H-BALL;ny=-1}
      if(ny&&dy*ny<0){dy=-dy;v*=BOUNCE;bounces++}
      for(const r of hole.walls){
        const qx=Math.max(r.x,Math.min(r.x+r.w,x)),qy=Math.max(r.y,Math.min(r.y+r.h,y));let ax=x-qx,ay=y-qy,d=Math.hypot(ax,ay);
        if(d>=BALL)continue;
        if(!d){ax=0;ay=y<r.y+r.h/2?-1:1;d=1;y=ay<0?r.y-BALL:r.y+r.h+BALL}else{ax/=d;ay/=d;x=qx+ax*BALL;y=qy+ay*BALL}
        const dot=dx*ax+dy*ay;if(dot<0){dx-=2*dot*ax;dy-=2*dot*ay;v*=BOUNCE;bounces++}
      }
      for(const o of hole.posts){
        let ax=x-o.x,ay=y-o.y;const d=Math.hypot(ax,ay)||1;if(d>=o.r+BALL)continue;
        ax/=d;ay/=d;x=o.x+ax*(o.r+BALL);y=o.y+ay*(o.r+BALL);const dot=dx*ax+dy*ay;if(dot<0){dx-=2*dot*ax;dy-=2*dot*ay;v*=.92;bounces++}
      }
      if(Math.hypot(x-hole.cup.x,y-hole.cup.y)<CUP&&v<CATCH){frames?.push([hole.cup.x,hole.cup.y]);return {x:hole.cup.x,y:hole.cup.y,result:'cup',frames,bounces}}
      if(hole.water.some(r=>inside(r,x,y))){frames?.push([x,y]);return {x:from.x,y:from.y,result:'water',frames,bounces}}
    }
    v-=STEP_FRICTION*(hole.sand.some(r=>inside(r,x,y))?SAND:1);
    frames?.push([x,y]);
  }
  return {x:Math.round(x*100)/100,y:Math.round(y*100)/100,result:'rest',frames,bounces};
}
// Straight guide up to the first obstacle.
export function guide(hole,from,angle,length){
  const dx=Math.cos(angle*Math.PI/180),dy=Math.sin(angle*Math.PI/180);let x=from.x,y=from.y;
  for(let d=0;d<length;d+=3){const a=x+dx*3,b=y+dy*3;if(a<BALL||a>W-BALL||b<BALL||b>H-BALL||hole.walls.some(r=>inside(r,a,b,BALL-1))||hole.posts.some(o=>Math.hypot(o.x-a,o.y-b)<o.r+BALL-1))break;x=a;y=b}
  return {x,y};
}
// Breadth-first search over sampled shots; used offline to build the bank.
export function solveHole(hole,max=4){
  let layer=[{at:hole.tee,shots:[]}];const seen=new Set();
  for(let n=1;n<=max;n++){
    const next=[];
    for(const node of layer)for(let a=0;a<360;a+=4)for(const p of [25,40,55,70,85,100]){
      const r=simulate(hole,node.at,a-180,p,false);
      if(r.result==='cup')return [...node.shots,[a-180,p]];
      if(r.result!=='rest')continue;
      const key=Math.round(r.x/34)+','+Math.round(r.y/34);if(seen.has(key))continue;seen.add(key);next.push({at:{x:r.x,y:r.y},shots:[...node.shots,[a-180,p]]});
    }
    layer=next.sort((a,b)=>Math.hypot(a.at.x-hole.cup.x,a.at.y-hole.cup.y)-Math.hypot(b.at.x-hole.cup.x,b.at.y-hole.cup.y)).slice(0,40);
  }
  return null;
}
