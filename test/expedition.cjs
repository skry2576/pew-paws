'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'..','game',k+'.js'),'utf8');
const math=Object.assign(Object.create(Math),{random:()=>.45});
const {Game,moveSpeed,fieldHi,fieldLo,viewRect,inView,dist,gateRest,gateCall,gateReach,canEnterGate,dangerStep,
 pilotChoice,engineerPressure,reactorLoad,mountPower,weapon,batterySize,heavyCount,landmarks,flatGuard,weaponPoints}=
 new Function('Math',read('data')+'\n'+read('game')+'\nreturn {Game,moveSpeed,fieldHi,fieldLo,viewRect,inView,dist,gateRest,gateCall,gateReach,canEnterGate,dangerStep,pilotChoice,engineerPressure,reactorLoad,mountPower,weapon,batterySize,heavyCount,landmarks,flatGuard,weaponPoints}')(math);
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b),dt=1/60;
function arena(mode=2,h=3,view={w:400,h:900}){
 const q={mode,view,h,mount:0,difficulty:1,g:0,world:0};
 const g=new Game(q,[q]);
 return [g,g.ps[0]]
}
{
 const [g,p]=arena(0,0);g.lab=null;assert.equal(fieldHi-fieldLo,2342);
 p.x=p.y=fieldLo;
 for(const sign of [1,-1,1]){
  const goal=sign===1?fieldHi:fieldLo;p.motion=0;
  for(let tick=1;tick<=1200;tick++){
   g.steer(p,{x:sign,y:sign},dt);g.walk(p,dt*moveSpeed(p)*p.motion,dt);
   if(tick===1199)assert.notEqual(p.x,goal)
  }
  near(p.x,goal);near(p.y,goal)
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
   assert(e.x>=fieldLo&&e.x<=fieldHi&&e.y>=fieldLo&&e.y<=fieldHi);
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
 const gate=g.route.portal;
 near(dist(gate,p),800);g.time=120;g.t=dangerStep*4;
 g.step(dt,[{}]);assert(!g.collection&&g.phase==='play');assert.equal(g.d,5);
 p.x=gate.x+gateCall+1;p.y=gate.y;g.updateField(dt);assert.equal(gate.state,0);
 p.x=gate.x;g.updateField(dt);g.updateField(dt);
 const boss=g.en.find(e=>e.keeper);
 assert.equal(g.en.filter(e=>e.keeper).length,1);assert.equal(boss.rad,52);assert(!inView(boss,viewRect(g,0,100)));
 g.action(0,'portal');assert.equal(g.phase,'play');
 const survivor=g.arrive(0,0,0),id=survivor.id;
 g.shots.push({from:boss.id,enemy:true,t:2},{from:id,enemy:true,t:1});
 g.hurt(p,boss,1e8);assert.equal(gate.state,2);assert.equal(g.shots.length,1);
 p.x=gate.x+gateReach+1;assert(!canEnterGate(g,p));
 p.x=gate.x;assert(canEnterGate(g,p));
 const t=g.t,x=p.x,y=p.y;
 g.action(0,'portal');assert.equal(g.phase,'shop');assert.equal(p.book.waves,1);
 const coins=p.coins;g.action(0,'portal');near(p.coins,coins);g.action(0,'ready');
 near(g.t,t);near(p.x,x);near(p.y,y);assert(g.en.includes(survivor));assert.equal(g.shots[0].from,id);
 assert(!g.route.portal);g.t+=gateRest;g.updateField(dt);near(dist(p,g.route.portal),800)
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
 g.action(0,'pause');g.action(0,'ultimate',2);assert.notEqual(pilotChoice(p),2);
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
