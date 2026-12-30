// Deterministic checks of game rules only, without browser APIs or a server.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'../game/'+f+'.js'),'utf8');
let roll=.6;
const {Game,items,rollCost,interest,maxhp,aidStart,trialStart}=new Function('Math',read('data')+'\n'+read('game')+
 '\nreturn {Game,items,rollCost,interest,maxhp,aidStart,trialStart}')(Object.assign(Object.create(Math),{random:()=>roll}));
assert.equal(items.length,366);
assert.equal(new Set(items.map(a=>a[0])).size,items.length);
assert.equal(items[26][0],'heal');assert.equal(items[35][0],'boom');
const dt=1/60;
function start(gear={},h=3,g=3){
 const opts={h,g,mode:0,world:0,mount:0};
 const world=new Game(opts,[opts]);world.en=[];world.spawnCD=99;
 const p=world.ps[0];p.inv=0;
 for(const [key,count] of Object.entries(gear)){
  let n=items.findIndex(row=>row[0]===key);assert(n>=0&&count<=items[n][4]);
  for(let i=0;i<count;i++)world.addItem(p,n)
 }
 return [world,p]
}
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
{
 const [g,p]=start({venom:4,gills:1});
 const e=g.spawn(0,50,0);e.hp=120;e.speed=0;
 for(let k=0;k<3;k++){g.launch(p,e,0,0,k===2?8:1,false);g.bullets(dt)}
 assert.equal(e.doses,1);assert.equal(e.poison,3);
 for(let k=0;k<7;k++)g.poison(p,e,3);
 assert.equal(e.doses,5);
 for(let i=0;i<180;i++)g.updateEnemy(e,dt);
 close(e.hp,20);g.updateEnemy(e,dt);assert(e.poison<=0);
 for(let j=0;j<6;j++)g.poison(p,g.spawn(.3,60,0),4);
 g.damage(p,50);close(p.hp,61);assert.equal(e.poison,3);
}
{
 const [g,p]=start({sludge:1});
 const survivor=g.spawn(0,90,2);
 for(let j=0;j<5;j++)g.hurt(p,g.spawn(0,85,0),50,false);
 assert.equal(g.pools.length,1);g.hazards(dt);assert(survivor.poison>0);
 for(let j=0;j<200;j++)g.hazards(dt);
 assert.equal(g.pools.length,0);
 for(let j=0;j<100;j++)g.hurt(p,g.spawn(0,70,0),50,false);
 assert.equal(g.pools.length,8)
}
{
 const [g,p]=start({anchor:2,skates:1},1);
 for(let i=0;i<42;i++)g.updateHero(p,{},dt);
 g.spawn(0,110,0);let w=p.ws[0];g.shoot(p,w,0,dt);close(g.shots[0].n,50);close(w.cd,.81);
 for(let i=0;i<7;i++)g.updateHero(p,{x:1},dt);
 w.cd=0;g.shoot(p,w,0,dt);close(g.shots[1].n,48);close(w.cd,.805);
}
{
 const [g,p]=start({cracker:1,life:1,compass:1});
 let e=g.spawn(0,30,2);e.hp=200;
 for(let i=0;i<5;i++)g.take(p,{g:0,v:1});
 close(e.hp,200-14);close(p.xp,5);
 for(let i=0;i<5;i++)g.take(p,{g:0,v:1},false);
 close(e.hp,200-14);
 g.loot.push({x:90,y:20,g:1,v:1,age:0});p.compass=dt;g.updateHero(p,{},dt);
 assert(g.loot[0].pull);
}
{
 const [g,p]=start({vault:1,voucher:1});p.coins=250;g.phase='shop';
 assert.equal(interest(p),5);assert.equal(rollCost(p),0);
 g.action(0,'roll',0);assert.equal(p.coins,250);assert.equal(rollCost(p),9);
 g.action(0,'roll',0);assert.equal(p.coins,241);p.coins=60;
 g.action(0,'ready',0);assert.equal(p.coins,65);
}
{
 const [g,p]=start({stasis:1,quartz:1,sentry:2});
 const e=g.spawn(0,80,0),boss=g.spawn(0,110,4),far=g.spawn(0,300,0);
 const x=e.x;g.skill(p);assert.equal(g.pets.length,3);assert.equal(g.pets.filter(o=>o.life===7).length,2);
 for(let i=0;i<90;i++)g.updateEnemy(e,dt);
 close(e.x,x);assert(!far.stasis);assert(!boss.stasis&&boss.ice===2);
 g.hurt(p,e,10,false);close(e.hp,e.max-12);for(let i=0;i<40;i++)g.updateEnemy(e,dt);assert(e.x<x);
 g.updatePets(7.01);assert.equal(g.pets.length,1)
}
{
 const [g,p]=start({echo:1,multi:1,quartz:1},1);
 let w=p.ws[0];w.n=3;g.spawn(0,100,0);
 g.shoot(p,w,0,dt);assert.equal(g.shots.length,2);assert.equal(g.echoes.length,2);
 g.t=.16;g.hazards(dt);assert.equal(g.shots.length,2);
 g.t=.19;g.hazards(dt);assert.equal(g.shots.length,4);let s=g.shots[2];
 assert(s.g===3&&Math.abs(s.n-48*1.08/2*.1)<1e-6&&s.blast===70);assert.equal(s.a,g.shots[0].a);
 w.cd=0;g.shoot(p,w,0,dt);assert(g.shots[4].chill);g.startWave();assert(!g.echoes.length&&!g.shots.length)
}
{
 const [g,p]=start({urchin:2});g.damage(p,5);g.damage(p,5);
 assert.equal(g.shots.length,10);assert(g.shots.every(shot=>shot.pierce>0&&shot.n===38));
}
{
 for(let i=36;i<items.length;i++){
  const [key,,,cost,max,,,{h=-1}={}]=items[i];let [g,p]=start({},h<0?3:h);
  if(i>=aidStart){
   assert(!g.pool(p).includes(i),'new items should stay out of legacy pools');
   g=Game.solo({h:h<0?3:h,g:3,mode:1,world:0,mount:0});p=g.ps[0];
   if(i>=trialStart){assert(!g.pool(p).includes(i),'Rush-only relic in siege');continue}
  }
  if(h>=0){
   const [other,q]=start({},(h+1)%5);
   assert(!other.pool(q).includes(i));other.addItem(q,i);assert.equal(q.it[key],0)
  }
  assert(g.pool(p).includes(i));
  for(let rank=1;rank<=max;rank++){
   g.phase='shop';p.shop=[{key:i,cost}];p.coins=cost;g.action(0,'buy',0);
   assert.equal(p.it[key],rank);assert.equal(p.coins,0);
  }
  assert(!g.pool(p).includes(i))
 }
}
{
 const [g,p]=start();
 for(let [key,,,,cap] of items)if(key!=='heal')p.it[key]=cap;
 p.spare=3;g.step(dt,[{}]);assert.equal(g.phase,'play');g.action(0,'points');assert.equal(g.phase,'upgrade');
 for(let i=0;i<3;i++){
  assert.equal(p.choices.length,4);assert(p.choices.every(n=>n>=items.length));
  g.action(0,'choose',p.choices[0]);
 }
 assert.equal(p.spare,0);assert.equal(p.it.power,15);assert.equal(g.phase,'play');
}
console.log(items.length,'distinct keys. Legacy interactions, shops, caps and level choices OK.');
