'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const core=['data','game'].map(k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8')).join('\n');
function run(){
 const start=(mode=0,difficulty=3)=>Game.solo({mode,difficulty,h:0,g:0,mount:0,world:0,view:{w:390,h:844}});
 const g=start(),p=g.ps[0],b=p.book;
 assert(rushEconomy(b));assert.equal(receiptTotal(b),0);
 const jump=t=>{g.t=t;g.rushClock()};
 jump(60);assert.equal(receiptTotal(b),3);
 jump(300);assert.equal(receiptTotal(b),17);
 jump(310);assert.equal(receiptTotal(b),19);
 jump(350);assert.equal(receiptTotal(b),27);
 jump(360);assert.equal(receiptTotal(b),30);
 b.drops=3;b.income=999;assert.equal(receiptTotal(b),34);
 const a=profileOf();assert.equal(awardRun(a,p).add,34);
 assert.equal(awardRun(a,p).add,0);
 const old={...b};delete old.ruleset;
 assert.equal(receiptTotal(old),(12+3+1)*128);
 assert.equal(a.records[0][3],0);
 for(const mode of [0,1,2]){
  const game=start(mode),q=game.ps[0],account=profileOf();
  q.style=challengeStyle[0];q.ws=[weapon(gearFor(0,planBranch(q.style),q.style%3),0)];
  for(let i=1;i<=20;i++)game.creditStage(q,i);
  awardRun(account,q);const count=mode===2?20:0;
  assert.equal(account.records[0][1],count);assert.equal(account.records[0][3],count)
 }
 const r=start(),q=r.ps[0];r.t=81;r.breach={id:++r.uid};r.crates=[{x:22,y:33,id:++r.uid}];
 const en=r.en,ids=en.map(x=>x.id),time=rushAge(r);
 r.enterRift(q);r.rift.spawned=r.rift.plan.count;
 const e=r.arrive(0,0,2,true,q);e.riftGuard=true;e.hp=1000;
 r.riftStep(q,8);r.t+=8;assert.equal(riftWait(r),8);assert(!canAbandonRift(r));
 r.hurt(q,e,1);assert.equal(riftWait(r),0);
 r.riftStep(q,19);r.t+=19;r.action(0,'leaveRift');assert(r.rift);
 r.riftStep(q,1);r.t++;assert(canAbandonRift(r));r.action(0,'leaveRift');
 assert(!r.rift&&!r.reel&&!r.opened);assert.equal(r.phase,'play');
 assert.equal(rushAge(r),time);assert.equal(r.nextRift,time+65);
 assert.deepEqual(r.en.map(x=>x.id),ids);assert.equal(r.crates.length,1);
 q.hp=maxhp(q)-2;r.restore(q,100);assert.equal(q.battle.healing,2);
 const victim=r.en[0];victim.hp=3;r.en=[victim];
 r.bomb(q,victim.x,victim.y,96,55,'red',0,'fire',1,'gas');
 assert.equal(q.battle.gas,3);assert.equal(q.battle.gasTargets,1);
 console.log('2.8.0: surge caps, legacy receipts, portal achievements, rift escape, healing and gas OK')
}
new Function('assert',core+'\n;('+run.toString()+')()')(assert);
