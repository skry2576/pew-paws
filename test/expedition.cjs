'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'..','game',k+'.js'),'utf8');
const math=Object.assign(Object.create(Math),{random:()=>.45});
const {Game,moveSpeed,fieldHi,fieldLo,viewRect,inView,dist,gateRest,gateCall,gateReach,canEnterGate,dangerStep,huntWake,items,fieldWave,marketStage,scheduledRoute,
 squadSize,initialFlow,pilotChoice,engineerPressure,reactorLoad,mountPower,weapon,batterySize,heavyCount,landmarks,flatGuard,weaponPoints}=
 new Function('Math',read('data')+'\n'+read('game')+'\nreturn {Game,moveSpeed,fieldHi,fieldLo,viewRect,inView,dist,gateRest,gateCall,gateReach,canEnterGate,dangerStep,huntWake,items,fieldWave,marketStage,scheduledRoute,squadSize,initialFlow,pilotChoice,engineerPressure,reactorLoad,mountPower,weapon,batterySize,heavyCount,landmarks,flatGuard,weaponPoints}')(math);
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b),dt=1/60;
function arena(mode=2,h=3,view={w:400,h:900}){
 const q={mode,view,h,mount:0,difficulty:1,g:0,world:0};
 const g=new Game(q,[q]);
 return [g,g.ps[0]]
}
{
 const [g,p]=arena(0,0);g.lab=null;assert.equal(fieldHi-fieldLo,2342);
 for(const sign of [1,-1]){
  p.x=p.y=sign>0?fieldHi:fieldLo;p.motion=1;
  const x=p.x;
  for(let tick=1;tick<=1200;tick++){
   g.steer(p,{x:sign,y:sign},dt);g.walk(p,dt*moveSpeed(p)*p.motion,dt)
  }
  near(p.x,x+sign*20*moveSpeed(p)/Math.SQRT2);near(p.x,p.y)
 }
}
for(const view of [{w:400,h:900},{w:616,h:1500},{w:266,h:420},{w:615,h:2250}]){
 const [g,p]=arena(0,3,view);
 for(const e of g.en)assert(!inView(e,viewRect(g,0,50)));
 for(const x of [fieldLo,320,fieldHi])for(const y of [fieldLo,320,fieldHi]){
  p.x=x;p.y=y;g.en=[];
  for(let j=0;j<24;j++){
   const kind=j%5,e=g.arrive(j*Math.PI/12,0,kind,true,p);
   assert(!inView(e,viewRect(g,0,kind===4?210:65)));
   const from={x:e.x,y:e.y};g.updateEnemy(e,dt);
   near(dist(from,e),e.speed*dt);
   if(kind===4)assert.equal(e.rad,78)
  }
 }
}
{
 const [g,p]=arena(0);
 for(const s of g.sites){
  p.x=s.x;p.y=s.y;
  const before=p.coins,info=landmarks[s.k];p.hp=30;
  g.updateField(info.time-dt);assert(!s.used);
  g.updateField(dt);assert(s.used);
  g.updateField(2);
  if(s.k===0)near(p.coins,before+12);
  if(s.k===1)near(p.mutagen,2);
  if(s.k===2){near(p.hp,55);near(p.boosts[3],3)}
 }
}
{
 const [g,p]=arena();g.en=[];g.spawnCD=1e6;g.lab=null;
 assert(!g.route.portal);g.time=g.t=2*dangerStep-dt;
 g.action(0,'pause');g.step(10,[{}]);assert(!g.route.portal);near(g.t,64-dt);
 g.action(0,'resume');g.step(dt,[{}]);assert(!g.collection&&g.phase==='play');assert.equal(g.d,3);
 const gate=g.route.portal;near(dist(gate,p),800);near(gate.until,96);
 p.x=gate.x+gateCall+1;p.y=gate.y;g.updateField(dt);assert.equal(gate.state,0);
 p.x=gate.x;g.updateField(dt);g.updateField(dt);
 const boss=g.en.find(e=>e.keeper);
 assert.equal(g.en.filter(e=>e.keeper).length,1);assert.equal(boss.rad,52);assert(!inView(boss,viewRect(g,0,100)));
 g.action(0,'portal');assert.equal(g.phase,'play');
 const survivor=g.arrive(0,0,0),id=survivor.id;
 g.t=g.time=161;g.updateField(dt);assert.equal(g.route.portal,gate);assert.equal(gate.state,1);
 assert(g.route.clock.lair);
 g.shots.push({from:boss.id,enemy:true,t:2},{from:id,enemy:true,t:1});
 p.x=gate.x+gateReach+800;
 g.hurt(p,boss,1e8);assert.equal(gate.state,2);assert.equal(g.shots.length,1);
 assert.equal(g.phase,'shop');assert.equal(g.route.portal,null);assert(!canEnterGate(g,p));
 const t=g.t,x=p.x,y=p.y;
 g.action(0,'portal');assert.equal(g.phase,'shop');assert.equal(p.book.waves,1);
 const coins=p.coins;g.action(0,'portal');near(p.coins,coins);g.action(0,'ready');
 near(g.t,t);near(p.x,x);near(p.y,y);assert(g.en.includes(survivor));assert.equal(g.shots[0].from,id);
 assert(!g.route.portal);g.t=g.route.next;g.updateField(dt);near(dist(p,g.route.portal),800)
}
{
 const [g,p]=arena();const r=g.route,c=r.clock;p.lv=9;
 const at=t=>{g.t=g.time=t;g.d=fieldWave(g);g.updateField(dt)};
 at(63.99);assert(!r.portal);at(64);assert.equal(r.portal.state,0);
 at(95.999);assert(r.portal);at(96);assert(!r.portal);near(r.next,160);
 at(127.99);assert(!c.lair);at(128);const e=c.lair;
 assert(e&&e.hoarder&&!g.en.includes(e)&&!inView(e,viewRect(g,0,190)));
 const a=Math.atan2(p.y-e.y,p.x-e.x);
 p.x=e.x+(huntWake+2)*Math.cos(a);p.y=e.y+(huntWake+2)*Math.sin(a);
 at(129);assert.equal(c.lair,e);p.x=e.x;p.y=e.y;at(130);
 assert(!c.lair&&g.en.includes(e));assert.equal(e.rad,64);
 at(159.99);assert(!r.portal);at(160);assert(r.portal);assert.equal(marketStage(g),5);
 p.x=r.portal.x;p.y=r.portal.y;at(161);const guard=g.en.find(o=>o.keeper);
 assert(e.max>guard.max&&e.force>guard.force);assert(guard.max<=876);
 g.hurt(p,e,e.max*100);g.hurt(p,e,e.max*100);
 assert.equal(c.chests.length,1);assert.equal(r.portal.state,1);
 const z=c.chests[0],key=items[z.item][0],count=p.it[key],coins=p.coins,mu=p.mutagen;
 assert(items[z.item][5]>=2);
 p.x=z.x;p.y=z.y;at(161.49);assert.equal(c.chests.length,1);
 at(161.5);at(162);assert.equal(c.chests.length,0);assert.equal(p.it[key],count+1);
 near(p.mutagen,mu+2);near(p.coins,coins+25);
 at(192);assert.equal(r.portal.state,1);
 g.hurt(p,guard,guard.max*100);assert.equal(g.phase,'shop');g.action(0,'ready');at(288);assert(!r.portal);assert(c.lair);
 assert(c.lair.id!==e.id);near(c.huntAt,448)
}
{
 const [g,p]=arena();
 g.t=161;g.route={portal:{x:p.x+480,y:p.y,state:0,born:147},next:0,entered:1};
 scheduledRoute(g,true);near(g.route.portal.until,193);near(g.route.next,257);
 g.t=168;scheduledRoute(g,true);near(g.route.portal.until,193);
 g.route.portal.state=1;g.route.portal.guard=9999;
 g.t=260;g.updateField(dt);assert.equal(g.route.portal.guard,9999)
}
{
 const [g,p]=arena();g.en=[];g.lab=null;g.spawnCD=1e6;
 assert.equal(g.pets.length,1);
 p.talents=[4,4,0];p.ws=[weapon(0),weapon(2)];g.refreshBattery(p);
 assert.equal(g.pets.length,7);assert.equal(heavyCount(p),2);
 const before=g.pets[0];before.n=4;before.heat=5;before.cd=.7;
 for(let j=1;j<180;j++)g.updateHero(p,{x:1},dt);
 assert.equal(g.pets[0],before);g.updateHero(p,{x:1},dt);
 assert.notEqual(g.pets[0],before);assert.equal(g.pets.length,7);near(p.autoIn,3);
 assert.equal(g.pets[0].n,4);near(g.pets[0].cd,.7);near(g.pets[0].heat,5);
 assert(g.pets.every(o=>dist(p,o)<205));
 // Continue a checkpoint created before pilots were selected in the workshop.
 delete p.maneuver;g.action(0,'pause');g.action(0,'ultimate',2);assert.notEqual(pilotChoice(p),2);
 g.action(0,'ultimate',1);g.action(0,'resume');
 const e=g.spawn(0,90,0);e.hp=e.max=1e5;
 g.skill(p);near(e.max-e.hp,6*74);const cd=p.cd;assert(cd>0);
 p.talents[2]=4;g.action(0,'pause');g.action(0,'ultimate',2);g.action(0,'resume');g.skill(p);
 near(p.cd,cd);assert(!p.dome);
 p.cd=0;g.skill(p);near(p.screenHP,28);near(p.dome,4);
 p.inv=0;const hp=p.hp;g.damage(p,20);near(hp,p.hp);near(p.screenHP,8);
 p.cd=0;g.action(0,'pause');g.action(0,'ultimate',0);g.action(0,'resume');g.skill(p);
 near(p.overdrive,5)
}
// Entering a shop must not silently boost subsequent mobs. The first
// guardian and the next share the same class-specific baseline.
for(let h=0;h<5;h++){
 const [g,p]=arena(2,h);p.lv=10;g.t=72;g.d=fieldWave(g);
 const first=[initialFlow(g),g.pressure().health],start=g.spawn(0,90,0).max;
 g.wave=2;
 assert.deepEqual([initialFlow(g),g.pressure().health],first);
 near(g.spawn(0,90,0).max,start);
 g.d=5;const a=squadSize(g);g.d=6;near(squadSize(g),a);
 p.lv=14;near(squadSize(g),a+1);
 g.d=8;near(initialFlow(g),1)
}
{
 const [g,p]=arena();near(initialFlow(g),.55);
 for(const level of [1,5,11,12,13,14,16,17,22,30,53,100,200]){
  p.lv=level;let previous=0;
  for(const d of [1,5,6,7,11,12,20,99]){
   g.d=d;const sum=squadSize(g)+squadSize(g)+squadSize(g);
   near(sum,6+Math.max(0,Math.min(42,level-11)));if(previous)near(previous,sum);previous=sum
  }
 }
 near(initialFlow(g),1)
}
{
 const [g,p]=arena(0);let prev=0;
 for(let i=0;i<=4;i++){
  p.talents[0]=i;
  const n=1+mountPower(true,false,false,p)*batterySize(p)+mountPower(true,false,true,p)*heavyCount(p);
  assert(n>prev);prev=n
 }
 near(reactorLoad(p),1.45);near(prev,1+4/1.45);
 const e=g.spawn(0,100,0),hp=e.max;
 p.lv=13;near(engineerPressure(p),.5);const a=g.pressure();
 p.lv=19;const b=g.pressure();assert(b.health>a.health&&b.pace>a.pace&&b.force>a.force);
 near(e.hp,hp);assert(g.spawn(0,100,0).max>hp);
 p.it.plate=2;p.it.anchor=2;p.planted=1;near(flatGuard(p),2);near(weaponPoints(p),1);
 const [,luna]=arena(0,0);luna.lv=45;near(engineerPressure(luna),0)
}
console.log('Arena traversal, camera-safe spawns, activities, portal, engineer abilities and level scaling OK.');
