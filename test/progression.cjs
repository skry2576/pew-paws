'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
const {Game,profileOf,awardRun,rebirth,prestigeGain,unlockNode,trainingCard,validCard,validBook,extraOptions,earn,receiptTotal,canUseWeapon,
 waveSparks,items,styleGear,styleReady,challengeStyle,skinForGoal,defaultLooks,ownedLook,canCopy,weapon,weaponPool,armCount,styleNames,
 schoolOf,designDepth,schools,armBase,rateScale,arsenal,Rule,rankPower,mastered,claimable,sparkRoll,maxhp,markedWith,lootRadius,byLine,schoolHit,hitBonus,tuning}=
new Function(read('data')+'\n'+read('game')+'\nreturn {Game,profileOf,awardRun,rebirth,prestigeGain,unlockNode,trainingCard,validCard,validBook,extraOptions,earn,receiptTotal,canUseWeapon,waveSparks,items,styleGear,styleReady,challengeStyle,skinForGoal,defaultLooks,ownedLook,canCopy,weapon,weaponPool,armCount,styleNames,schoolOf,designDepth,schools,armBase,rateScale,arsenal,Rule,rankPower,mastered,claimable,sparkRoll,maxhp,markedWith,lootRadius,byLine,schoolHit,hitBonus,tuning}')();
const start=(a,h=0,g=0,difficulty=1,mode=0,world=0)=>{
 const q={h,g,world,mount:0,mode,difficulty,card:trainingCard(a,h)};
 assert(extraOptions(q));
 const game=new Game(q,[q]);game.en=[];game.spawnCD=100;
 return [game,game.ps[0]]
};
const fresh=profileOf();assert.deepEqual(fresh.owned,defaultLooks.map(i=>1<<i));
const previous=profileOf(null,[4,2,5,0,1]);
assert(ownedLook(previous,1,2)&&ownedLook(previous,1,3));
assert.equal(profileOf({sparks:-100}).sparks,0);
assert(!validCard({path:[-1]}));assert(!extraOptions({g:10}));
for(let d=0;d<4;d++){
 const [game,p]=start(fresh,0,0,d);
 assert.equal(waveSparks(20,d),[20,25,30,40][d]);
 const a=profileOf();
 for(let wave=1;wave<=20;wave++){
  game.wave=wave;game.rewardWave(p);
  p.book.drops=wave%3?Math.floor(wave/3):wave/3;
  const got=awardRun(a,p);
  assert.equal(got.total,waveSparks(wave,d)+p.book.drops+Math.floor(p.book.income/500));
  assert.equal(a.sparks,receiptTotal(p.book));
  assert.equal(awardRun(a,p).add,0);
  assert.equal(awardRun(profileOf(JSON.parse(JSON.stringify(a))),p).add,0)
 }
 assert(ownedLook(a,0,skinForGoal(0,0)));
 assert.equal(ownedLook(a,0,skinForGoal(0,3)),d===3)
}
{
 const [g,p]=start(fresh);const a=profileOf();
 earn(p,499);assert.equal(receiptTotal(p.book),0);
 g.phase='shop';p.ws.push(weapon(4));g.action(0,'sell',1);
 assert(p.coins>500);assert.equal(receiptTotal(p.book),0);
 g.offers(p);g.action(0,'roll',0);assert.equal(p.book.income,499);
 earn(p,1);assert.equal(awardRun(a,p).add,1);
 p.book.rng=1;g.hurt(p,g.spawn(0,100,0),99999);
 assert.equal(p.book.drops,1);assert.equal(awardRun(a,p).add,1);
 const snapshot=JSON.parse(JSON.stringify(p));
 for(let j=0;j<28;j++){const [,ally]=start(fresh);ally.book.waves=1;awardRun(a,ally)}
 assert(!a.receipts.some(r=>r[0]===p.book.id));
 assert.equal(awardRun(a,snapshot).add,0);
 earn(snapshot,500);assert.equal(awardRun(a,snapshot).add,1);
 assert(validBook(p.book));assert(!validBook({...p.book,waves:-1}));
 const state={rng:1};let drops=0;
 for(let i=0;i<1000000;i++)drops+=Number(sparkRoll(state));
 assert(Math.abs(drops-10000)<450);
 console.log('Independent 1% drop stream, one million draws:',drops)
}
const a=profileOf({sparks:1e5}),initial=a.sparks;
for(let h=0;h<5;h++){
 const before=a.sparks;
 assert.equal(weaponPool(start(a,h)[1]).length,10);
 assert(!unlockNode(a,h,'arm',20));assert(!unlockNode(a,h,'style',0));
 for(let n=10;n<50;n++){
  assert(unlockNode(a,h,'arm',n));assert(!unlockNode(a,h,'arm',n));
  assert.equal(a.path[h][n%10],Math.floor(n/10));
  assert(canUseWeapon(trainingCard(a,h),n))
 }
 assert.equal(weaponPool(start(a,h)[1]).length,50);
 assert.equal(before-a.sparks,310);assert.equal(new Set(styleNames[h]).size,15);
 for(let n=0;n<15;n++){
  assert(styleReady(a,h,n));assert(unlockNode(a,h,'style',n));
  assert(!unlockNode(a,h,'style',n));assert.equal(a.using[h],n);
  const w=styleGear(h,n);assert.equal(schoolOf(h,w),Math.floor(n/3));
  const [game,p]=start(a,h,w);p.motion=1;
  const e=game.spawn(0,50,0);e.hp=e.max=1e7;
  if(n%3===0)for(let i=0;i<5;i++)game.onStrike(p,e,true,-1);
  else if(n%3===1){
   game.skill(p);if(h===1){p.ws[0].cd=999;for(let frame=0;frame<15;frame++)game.updateHero(p,{x:1,y:0},1/60)}
  }else game.travelProcs(p,275);
  assert(markedWith(e,Math.floor(n/3)),h+' style '+n)
 }
 assert.equal(before-a.sparks,465);
 a.using[h]=challengeStyle[h];
 const w=styleGear(h,a.using[h]),[g,p]=start(a,h,w,3,2);
 for(let j=1;j<=40;j++){
  g.wave=j;g.rewardWave(p);awardRun(a,p);
  assert.equal(ownedLook(a,h,skinForGoal(h,1)),j>=20);
  assert.equal(ownedLook(a,h,skinForGoal(h,2)),j===40);
  assert.equal(ownedLook(a,h,skinForGoal(h,3)),j>=20)
 }
 assert(!ownedLook(a,h,skinForGoal(h,0)));
 const [trip,b]=start(a,h,w,1,1);
 b.book.waves=40;awardRun(a,b);assert(ownedLook(a,h,skinForGoal(h,4)));
 assert(!ownedLook(a,h,skinForGoal(h,0)));
 const other=profileOf();
 for(let j=0;j<4;j++){
  const [,q]=start(a,h,w,0,0,j);q.book.waves=20;awardRun(other,q);
  assert.equal(ownedLook(other,h,skinForGoal(h,4)),j===3)
 }
}
{
 const keep=JSON.stringify([a.owned,a.path,a.plans,a.using]);
 assert.equal(prestigeGain(a),0);assert(!rebirth(a));
 const [g,q]=start(a);const hp=maxhp(q),cash=a.sparks;
 assert(unlockNode(a,0,'core',2));
 for(let i=0;i<4;i++)assert(unlockNode(a,0,'core',0));
 assert.equal(maxhp(start(a)[1]),hp+16);assert.equal(prestigeGain(a),0);
 assert(unlockNode(a,0,'core',0));assert.equal(a.sparks,cash-38);
 assert.equal(maxhp(start(a)[1]),hp+18);
 assert.equal(maxhp(q),hp);assert.equal(prestigeGain(a),1);
 assert(rebirth(a));assert.equal(a.cores,1);assert.deepEqual(a.core,[0,0,1]);
 assert(unlockNode(a,0,'echo',0));assert(!unlockNode(a,0,'echo',0));
 assert.equal(maxhp(start(a)[1]),Math.round(hp*1.03));assert.equal(start(a)[1].coins,5);
 for(let n=1;n<12;n++){
  const j=n%3;while(a.core[j]<5)assert(unlockNode(a,0,'core',j));
  assert(rebirth(a));assert(unlockNode(a,0,'echo',Math.floor(n/4)))
 }
 assert.deepEqual(a.echo,[4,4,4]);assert(!rebirth(a));
 // Spending the old twelfth core must not end account progression.
 for(let j=0;j<3;j++)while(a.core[j]<5)assert(unlockNode(a,0,'core',j));
 assert.equal(prestigeGain(a),3);assert(rebirth(a));
 for(let j=0;j<3;j++)assert(unlockNode(a,0,'echo',j));
 assert.deepEqual(a.echo,[5,5,5]);
 const [,u]=start(a);
 assert.equal(maxhp(u),Math.round(hp*1.15));
 assert.equal(lootRadius(u),104);
 assert.equal(hitBonus(u,{hp:100,max:100},false,'normal'),1.1);
 assert(validCard(JSON.parse(JSON.stringify(trainingCard(a,0)))));
 assert.equal(keep,JSON.stringify([a.owned,a.path,a.plans,a.using]));
 assert.deepEqual(profileOf(a),a)
}
{
 const a=profileOf({sparks:90,echo:[100,100,100]}),h=3,g=byLine(h,0,1);
 assert(!unlockNode(a,h,'study',0));
 assert(unlockNode(a,h,'arm',g));
 for(let k=0;k<2;k++){
  assert(unlockNode(a,h,'study',k));assert(unlockNode(a,h,'study',k));
  assert(!unlockNode(a,h,'study',k))
 }
 const [,p]=start(profileOf(a),h,g);
 assert.equal(schoolHit(p,'fire'),2);assert.equal(schoolHit(p,'poison'),0);
 assert.equal(tuning(p,g),2);assert.equal(tuning(p,byLine(h,2,1)),0);
 assert.equal(lootRadius(p),560);assert.equal(maxhp(p),432);
 assert.equal(hitBonus(p,{hp:10,max:10},false,'fire'),3);
 assert(!validCard({...trainingCard(a,h),study:[99]}))
}
console.log('Weapons, styles, specializations, unlimited prestige, skins and receipts OK');
