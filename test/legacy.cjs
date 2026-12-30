'use strict';
// One real Legacy item at a time. Run from the project root with
// node test/legacy.cjs [first] [last] > results.json
// The inclusive range (0..aidStart) permits smaller batches. 0 is a control.
// Item n has index n-1. Excludes medkit and used-once rescues.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
let seed;
const math=Object.assign(Object.create(Math),{random:()=>((seed=seed*16807%2147483647)/2147483647)});
const {Game,Rule,heroes,loadoutPlans,items,gearList,validGift,maxhp,lastChance,fitsClass,aidStart}=new Function('Math',
 read('data')+'\n'+read('game')+'\nreturn {Game,Rule,heroes,loadoutPlans,items,gearList,validGift,maxhp,lastChance,fitsClass,aidStart}')(math);
const [start=0,end=aidStart]=process.argv.slice(2).map(Number);
assert(Number.isInteger(start)&&Number.isInteger(end)&&0<=start&&start<=end&&end<=items.length);
const trials=10,table=[];
for(let n=start;n<=end;n++){
 const legacy=n-1;
 if(n&&(legacy>=aidStart||!validGift(legacy)||lastChance(legacy)))continue;
 const slots=[];
 for(const [index,plan] of loadoutPlans.flat().entries()){
  const {h,g}=plan;if(n&&!fitsClass(h,legacy))continue;
  let survived=0,health=0,kills=0;
  for(let repeat=0;repeat<trials;repeat++){
   seed=1117247+repeat*3313+index*7331;
   const cfg={mode:0,world:0,h,g,difficulty:2,mount:h===2?index%2:0,rules:n?Rule.rebirth:0,legacy};
   const a=new Game(cfg,[cfg]),p=a.ps[0];
   if(n)assert.equal(p.it[items[legacy][0]],1);
   for(let t=1;t<=1560&&a.phase==='play';t++){
    const angle=t*.018+repeat*1.45+index*.21;
    a.step(1/60,[{x:Math.cos(angle),y:Math.sin(angle)}])
   }
   assert(['shop','lost'].includes(a.phase));
   survived+=Number(a.phase==='shop');
   health+=p.hp/maxhp(p);kills+=p.kills
  }
  slots.push({hero:heroes[h][0],plan:plan.name,survived,health,kills})
 }
 const sum=k=>slots.reduce((a,b)=>a+b[k],0);
 table.push({n,key:n?items[legacy][0]:'control',tier:n?items[legacy][5]:-1,
  names:n?[...new Set([0,2,3].map(h=>gearList(h)[legacy][1]))]:[],
  survived:sum('survived'),hp:+(100*sum('health')/(trials*slots.length)).toFixed(1),
  kills:+(sum('kills')/(trials*slots.length)).toFixed(1),slots})
}
console.log(JSON.stringify(table))
