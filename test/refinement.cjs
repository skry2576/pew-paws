'use strict';
// The permanent tree is compact on disk. Only the totals travel with a run.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
const source=read('data')+'\n'+read('game')+'\n'+read('display').split('cfg.video=videoPrefs(')[0];
const api='Game,items,mutations,gearList,bonds,chargeItem,hitPoints,weaponPoints,cutMs,minorStats,minorCount,minorRanks,minorOwned,minorInfo,minorParents,trainingCard,validCard,profileOf,byLine,unlockNode,rebirth,attr,weapon,weaponPool,maxRank,rankPower,tierChances,volley,rateScale,attackPeriod,advanceWeapon,videoPrefs,shakePower';
const {Game,items,mutations,gearList,bonds,chargeItem,hitPoints,weaponPoints,cutMs,minorStats,minorCount,minorRanks,minorOwned,minorInfo,minorParents,trainingCard,validCard,profileOf,byLine,unlockNode,rebirth,attr,weapon,weaponPool,maxRank,rankPower,tierChances,volley,rateScale,attackPeriod,advanceWeapon,videoPrefs,shakePower}=
 new Function(source+'\nreturn {'+api+'}')();
const near=(x,y)=>assert(Math.abs(x-y)<1e-7,x+' != '+y);
const arena=(h,a)=>{
 const q={h,g:0,world:0,mode:2,mount:0,card:trainingCard(a,h)};
 const g=new Game(q,[q]);return [g,g.ps[0]]
};
const blank=()=>profileOf({core:[4,0,0],sparks:50000});
assert.equal(minorCount,675);
const a=blank();
for(let h=0;h<5;h++){
 const before=a.sparks;
 for(const n of [-1,.5,0,1,45,90,135,minorCount-1,minorCount])assert(!unlockNode(a,h,'minor',n));
 const [,prior]=arena(h,a);
 for(let n=10;n<50;n++)assert(unlockNode(a,h,'arm',n));
 for(let n=0;n<10;n++)for(let i=0;i<2;i++)assert(unlockNode(a,h,'study',n));
 for(let n=0;n<15;n++)assert(unlockNode(a,h,'style',n));
 assert.equal(before-a.sparks,595);
 for(let school=0;school<5;school++){
  const counts=minorStats.map(()=>0);
  for(let n=school*135;n<(school+1)*135;n++){
   const {stat,price}=minorInfo(n),cash=a.sparks;counts[stat]++;
   assert(minorParents(n).every(prev=>prev<n&&minorInfo(prev).school===school));
   assert(unlockNode(a,h,'minor',n));assert(minorOwned(a,h,n));
   assert(!unlockNode(a,h,'minor',n));assert.equal(cash-a.sparks,price)
  }
  assert.deepEqual(counts,Array(15).fill(9))
 }
 assert.equal(before-a.sparks,1810);
 const card=trainingCard(a,h);
 assert(validCard(card));assert(!validCard({...card,minor:[46,...card.minor.slice(1)]}));
 assert.deepEqual(card.minor,Array(15).fill(45));assert.deepEqual(prior.minor,Array(15).fill(0));
 const [,p]=arena(h,a);
 minorStats.forEach(([key,step])=>near(attr(p,key),45*step/100))
}
const copy=profileOf(JSON.parse(JSON.stringify(a)));assert.deepEqual(copy,a);
assert(rebirth(copy));assert.deepEqual(copy.forks,a.forks);assert.equal(copy.cores,1);
// Both halves of each fork must allow progression without buying the other.
for(const right of [false,true]){
 const b=blank(),buy=n=>unlockNode(b,3,'minor',n);
 for(let j=1;j<=4;j++)assert(unlockNode(b,3,'arm',byLine(3,0,j)));
 assert(!buy(90));assert(!buy(45));assert(!buy(1));
 b.sparks=0;assert(!buy(0));b.sparks=100;
 for(const n of right?[0,5,6,7,8]:[0,1,2,3,4]){assert(!buy(9));assert(buy(n))}
 assert(buy(9));assert(buy(right?1:5));
 assert.equal(minorRanks(b,3).reduce((x,y)=>x+y),7);
 assert(unlockNode(b,3,'study',1));assert(!buy(45));assert(unlockNode(b,3,'study',1));assert(buy(45))
}
for(const luck of [0,20,100,500])for(let stage=1;stage<=80;stage++){
 const odds=tierChances(stage,luck);near(odds.reduce((a,b)=>a+b),1);
 assert.equal(odds.length,5);assert(odds.every(v=>v>=0));
 near(odds[4],Math.min(.08,Math.max(0,(stage-7)*.0023*(1+luck/100))));
 assert(odds[3]<=.0900001);if(stage<6)near(odds[3],0)
}
assert.deepEqual(rankPower,[1,1.55,2.55,3.35,4.4,7.7,13.6,24]);
{
 const [g,p]=arena(3,blank());g.phase='shop';
 for(let r=0;r<maxRank;r++){
  p.ws=[weapon(0,r),weapon(0,r),weapon(1)];
  g.action(0,'merge',0);assert.equal(p.ws[0].r,r+1);assert.equal(p.ws.length,2)
 }
 assert(!weaponPool(p).includes(0));g.action(0,'sell',0);assert(weaponPool(p).includes(0));
 p.ws=Array.from({length:8},(_,i)=>weapon(i));
 for(const key of ['crowd','clock','shelling'])g.addItem(p,items.findIndex(row=>row[0]===key));
 p.near=60;p.unhurt=20;near(rateScale(p),1);near(cutMs(p),24);near(attackPeriod(p,.23),.206);
 p.near=1000;p.unhurt=1000;near(rateScale(p),1);near(cutMs(p),24)
}
for(const r of [0,3,4,6,7])for(const n of [1,5])for(const base of [1,2,5]){
 const {count,share}=volley({multi:1,salvo:1},{r,n},base);
 near(count*share,(base+Number(r>=6))*(n===5?1.18:1.08))
}
// Ordinary equipment cannot reintroduce percent stats through class aliases or sets.
for(let h=0;h<5;h++)for(const [key,,desc,,,tier,mods] of gearList(h)){
 if(tier>=3)continue;
 assert(!desc.includes('%'),key);
 for(const stat in mods)assert(['hp','regen','luck','melee','ranged','range','harvest'].includes(stat),key+' '+stat)
}
assert(bonds.every(b=>!b.desc.includes('%')));
assert(mutations.every(row=>row[2].includes('%')));
{
 const [,p]=arena(3,blank());
 p.it.fire=5;
 for(let i=0;i<12;i++)assert.equal(chargeItem(p,'fire'),Math.floor((i+1)*5/12)>Math.floor(i*5/12));
 p.it.power=1;near(weaponPoints(p),.5);
 p.it.fin=1;near(hitPoints(p,{kind:2,hp:20,max:20},false,'normal'),2);
 p.it.rate=10;assert.equal(cutMs(p),25);near(attackPeriod(p,.072),.062)
}
// A fractional haste node matters even when both periods round to 14 frames.
const cycles=bonus=>{
 const [,p]=arena(3,blank()),w=weapon(0);w.cd=0;p.mods.haste=bonus;
 const period=attackPeriod(p,.23),dt=1/60;
 let count=0;
 for(let i=0;i<60*230;i++){
  advanceWeapon(w,dt);
  if(w.cd<=0){count++;w.cd+=period}
 }
 for(let i=0;i<60;i++)advanceWeapon(w,dt);
 assert.equal(w.cd,0);return count
};
assert.equal(cycles(0),1000);assert.equal(cycles(.1),1001);
const p={id:0,x:0,y:0},effect={k:'boom',x:0,y:0,r:80},v=videoPrefs({strength:80});
assert(shakePower(effect,p,v)>0);
assert(!shakePower(effect,p,videoPrefs(null,true)));
assert(!shakePower(effect,p,{...v,blastKick:false}));
assert(!shakePower({...effect,x:500},p,v));
assert(!shakePower({k:'ouch',b:1},p,v));
assert(shakePower({k:'ouch',b:0},p,v)>0);
assert.equal(videoPrefs({flash:200}).flash,100);
assert.equal(videoPrefs({fps:-1}).fps,60);
console.log('3,750 unlocks, both routes, rebirth, 5 rarities, capped modifiers, fractional cadence and shake filters OK.');
