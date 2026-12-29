'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const load=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
const math=Object.assign(Object.create(Math),{random:()=>.67});
const {Game,guns,machines,heroes,items,talentMax,skillTrees,weapon,engineering,machine,grip,
 maxhp,Rule,netActions,gpower}=new Function('Math',load('data')+'\n'+load('game')+
 '\nreturn {Game,guns,machines,heroes,items,talentMax,skillTrees,weapon,engineering,machine,grip,maxhp,Rule,netActions,gpower}')(math);
const dt=1/60,eq=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
function start(h,g=0,mount=0,count=1,rules=0){
 const cfg={h,g,mount,rules,world:0,mode:2};
 const a=new Game(cfg,Array(count).fill(cfg));
 a.en=[];a.spawnCD=999;
 return [a,...a.ps]
}
function target(g,x=100,y=0){
 const e=g.spawn(0,100,0),p=g.ps[0];
 e.x=p.x+x;e.y=p.y+y;e.hp=e.max=1e6;e.speed=0;return e
}
function upgrade(g,p,i){
 const before=p.spare;
 g.action(p.id,'points');
 g.action(p.id,'talent',i);
 assert.equal(p.spare,before-1)
}
assert(netActions.includes('talent'));assert.equal(talentMax,4);
assert.equal(skillTrees.flat().length,15);
assert.equal(new Set(skillTrees.flat().map(t=>t[0])).size,15);
for(let h=0;h<heroes.length;h++){
 const [g,p,q]=start(h,0,0,2);p.spare=13;p.lv=14;q.spare=1;
 g.action(0,'talent',0);assert.equal(p.spare,13);
 g.action(0,'points');const old=JSON.stringify(p.choices);
 for(let n of [-1,3,4,.1,99,undefined,null,'0',NaN])g.action(0,'talent',n);
 g.action(1,'talent',1);assert.equal(q.spare,1);
 assert.equal(p.spare,13);assert.equal(old,JSON.stringify(p.choices));
 for(let i=0;i<3;i++)for(let rank=1;rank<=4;rank++){
  const before=p.spare;g.action(0,'talent',i);
  assert.equal(p.talents[i],rank);assert.equal(p.spare,before-1);
  assert.equal(p.found.k,7);assert.equal(p.found.r,rank-1);
  assert.equal(p.found.i,i);assert(skillTrees[h][i][2](rank).length);
  assert.equal(p.hp,maxhp(p))
 }
 g.action(0,'talent',0);assert.equal(p.spare,1);assert.equal(p.coins,0);
 g.action(0,'choose',p.choices[0]);assert.equal(g.phase,'play');
 assert.deepEqual(p.talents,[4,4,4]);assert.deepEqual(q.talents,[0,0,0]);
 g.phase='shop';upgrade(g,q,2);assert.equal(g.phase,'shop');
 g.startWave();assert.deepEqual(q.talents,[0,0,1]);assert.equal(p.hp,maxhp(p));
}
for(let r=0;r<=4;r++){
 const range=[r,r,r];
 {
  const [g,p]=start(0);p.talents=range;
  const list=Array.from({length:6},(_,j)=>target(g,98+j*10,j*12));
  g.skill(p);eq(p.inv,3+.5*r);eq(p.special,p.inv);
  g.shoot(p,p.ws[0],0,dt);assert(g.shots[0].crit);
  const dmg=14*(2+.22*r);eq(g.shots[0].n,dmg);
  for(let k=0;k<14;k++)g.bullets(dt);
  eq(list[0].hp,1e6-dmg);
  for(let i=1;i<list.length;i++)eq(list[i].hp,1e6-(i<=r?dmg*.35:0));
  if(r){const before=list[1].hp;g.classHit(p,list[0],{crit:true,n:50});eq(list[1].hp,before)}
 }
 {
  const [g,p]=start(1);p.talents=range;p.motion=1;target(g);
  g.shoot(p,p.ws[0],0,dt);eq(p.ws[0].cd,guns[0][2]/(1+.12*r));
  const blasts=[];g.bomb=(...args)=>blasts.push(args);
  g.skill(p);eq(p.special,(3+r)*.25);
  for(let k=0;k<140;k++)g.updateHero(p,{x:1},dt);
  assert.equal(blasts.length,3+r);assert.equal(p.jump,0);
  for(let b of blasts){eq(b[3],82+12*r);eq(b[4],89*(1+.25*r))}
 }
 {
  const [g,p]=start(2);p.talents=range;
  eq(maxhp(p),150+15*r);
  for(const d of [78,95,105,160,224,236,237]){
   g.en=[];const e=target(g,d);p.ws=[weapon(2)];
   for(let k=0;k<18;k++){g.t+=dt;g.shoot(p,p.ws[0],0,dt)}
   assert.equal(g.shots.length,0);
   eq(e.hp,d>224+e.rad?1e6:1e6-25*(d<=95?1+.12*r:1))
  }
  const blasts=[];g.bomb=(...args)=>blasts.push(args);g.skill(p);
  eq(p.inv,3+.5*r);for(let k=0;k<190;k++)g.updateHero(p,{},dt);
  assert.equal(blasts.length,1+r);assert.equal(blasts[0][4],140);
  for(let b of blasts.slice(1))assert.equal(b[4],70)
 }
 {
  const [g,p]=start(3);p.talents=range;
  p.ws=[weapon(3,3),weapon(7,1),weapon(1,0)];
  g.refreshBattery(p);g.skill(p);const total=1+r+(r===4?2:0);assert.equal(g.pets.length,total);
  for(let [i,o] of g.pets.entries()){
   assert.equal(o.k,0);eq(o.life,3);
   const j=i>=1+r?i-1-r:i%3;assert.equal(o.heavy,i>=1+r);
   assert.equal(o.g,p.ws[j].g);assert.equal(o.r,p.ws[j].r);
  }
  const old=g.pets.slice();
  p.autoIn=dt;g.updateHero(p,{x:1},dt);g.updatePets(dt);
  assert.equal(g.pets.length,total);assert(!g.pets.some(o=>old.includes(o)))
 }
 {
  const [g,p,q]=start(4,0,0,2);p.talents=range;p.hp=q.hp=35;
  g.skill(p);assert.equal(g.pets.length,3+r);eq(p.hp,35+8*r);eq(q.hp,p.hp);
  assert(g.pets.every(o=>o.life===16+2*r&&o.k===1));
  const pup=g.pets[0],a=target(g,100),b=target(g,-115);
  g.classHit(p,b,{crit:false,pet:false});assert.equal(p.quarry,b.id);
  const x=pup.x;g.updatePets(dt);eq(x-pup.x,dt*195*(1+.1*r));
  g.pets=[pup];pup.x=b.x;pup.y=b.y;g.updatePets(dt);
  eq(b.hp,1e6-27*(1+.25*r));eq(a.hp,1e6);
  g.updatePets(25);assert.equal(g.pets.length,0)
 }
}
{
 // Overlapping deployment zones, eight devices each, repeated skill.
 const [g,p,q]=start(3,0,0,2);
 for(const a of [p,q]){
  a.slots=8;a.ws=Array.from({length:8},(_,i)=>weapon(i,i%4));
  a.talents=[4,4,4];a.it.sentry=2;g.refreshBattery(a)
 }
 for(let n=0;n<2;n++)for(const a of [p,q]){a.cd=0;g.skill(a)}
 assert.equal(g.pets.length,18);assert.equal(g.pets.filter(o=>o.heavy).length,4);
 for(const [i,a] of g.pets.entries()){
  for(const b of g.pets.slice(0,i))assert(Math.hypot(a.x-b.x,a.y-b.y)>=32);
  for(const b of [p,q])assert(Math.hypot(a.x-b.x,a.y-b.y)>=42)
 }
}
let cases=0;
for(let gun=0;gun<guns.length;gun++)for(let mount=0;mount<3;mount++)for(let rank=0;rank<=4;rank++){
 const [g,p]=start(3,gun,mount);p.talents=[0,rank,0];
 p.ws[0].r=rank;p.it.mech=1;p.it.power=1;p.it.pierce=2;p.up.mech=20;
 const def=machines[gun];eq(engineering(p),1.3*1.2);eq(machine(p),1.3*1.2);
 const q=grip(p,0,g.t);assert(Math.hypot(q.x-p.x,q.y-p.y)>20);
 const dmg=def.damage*gpower(rank)*1.3*1.2*(1+rank*.07)+1.5;
 const run=(o,scale)=>{
  g.shots=[];g.traps=[];g.en=[];
  const e=target(g,o.x-p.x+80,o.y-p.y);
  const w=o.k===0?o:p.ws[0];
  for(let k=0;k<20&&!w.n;k++)o.k===0?g.updatePets(dt):g.shoot(p,w,0,dt);
  assert.equal(w.n,1);
  const expected=(dmg+([0,3].includes(gun)?0:2))*scale;
  if([0,1,3].includes(gun)){
   assert.equal(g.shots.length,def.count);
   for(const s of g.shots){
    assert(s.pet);assert.equal(s.device,gun);eq(s.n,expected);assert.equal(s.pierce,gun===1?999:2);
    assert.equal(s.blast,gun===3?43:0)
   }
  }else if(gun===6){assert.equal(g.traps.length,1);eq(g.traps[0].n,expected)}
  else eq(1e6-e.hp,expected)
 };
 run(q,1);g.refreshBattery(p);let o=g.pets[0];run(o,.5);
 assert.equal(o.k,0);assert(o.kick>0);cases++
}
{
 const [g,p]=start(3,3,2,1,Rule.metamorph);
 p.talents=[1,2,3];const previous=p.h;
 g.startWave();assert.notEqual(p.h,previous);assert.deepEqual(p.talents,[1,2,3]);
 assert(g.ps.every(o=>o.hp>0&&o.hp<=maxhp(o)))
}
console.log('15 talents × 4 ranks. All class actions, bonus caps and '+cases+' mobile / deployed device pairs OK.');
