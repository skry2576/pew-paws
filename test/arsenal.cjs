'use strict';
// Class identity, close-contact geometry and engineering programmes.
// Keep the tests independent of renderer, mobile bridge and saved files.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'../game/'+f+'.js'),'utf8');
const math=Object.assign(Object.create(Math),{random:()=>.61});
const {Game,guns,arsenal,firearms,martial,machines,items,gearList,coursesFor,weapon,
  Rule,grip,inCut,rateScale,meleeRange,shieldPct,armBase,rebuildGear,visibleShot}=
 new Function('Math',read('data')+'\n'+read('game')+
  '\nreturn {Game,guns,arsenal,firearms,martial,machines,items,gearList,coursesFor,weapon,Rule,grip,inCut,rateScale,meleeRange,shieldPct,armBase,rebuildGear,visibleShot}')(math);
const dt=1/60,near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b);
function start(h,i=0,mount=0,rules=0){
 const option={h,g:i,world:0,mode:2,mount,rules,card:{core:[0,0,0],echo:[0,0,0],path:Array(10).fill(4),style:-1}},game=new Game(option,[option]);
 game.en=[];game.spawnCD=99;
 const p=game.ps[0],w=p.ws[0];
 const dummy=(x,y=0,base=p,kind=0)=>{
  const e=game.spawn(0,60,kind);e.x=base.x+x;e.y=base.y+y;
  e.hp=e.max=1e6;e.speed=0;return e
 };
 const frames=(n,act=()=>game.shoot(p,w,0,dt))=>{
  for(let i=0;i<n;i++){game.t+=dt;act();game.hazards(dt);game.bullets(dt)}
 };
 return {game,p,w,dummy,frames}
}
assert.equal(new Set([0,1,2,3,4].flatMap(h=>arsenal(h).map(b=>b.name))).size,230);
for(let h=0;h<5;h++){
 const list=arsenal(h);
 assert.deepEqual(list.slice(0,10),(h===2?martial:h===3?machines:firearms).slice(0,10));
 assert.equal(list.length,50);assert.equal(guns.length,10);
 for(let i=0;i<items.length;i++){
  const v=gearList(h)[i];
  assert.equal(v[0],items[i][0]);assert.deepEqual(v.slice(3),items[i].slice(3));
  assert(v[1]&&v[2])
 }
 assert.equal(coursesFor(h).length,16);
 for(let i=0;i<list.length;i++){
  const {p,w,game}=start(h,i);
  assert.equal(list[w.g].name,list[i].name);
  p.coins=5000;game.phase='shop';game.offers(p);
  assert(p.shop.every(o=>o.key!==undefined||list[o.g]));
  p.shop=[{g:i,r:0,cost:28}];game.action(0,'buy',0);
  game.action(0,'merge',1);assert.equal(p.ws.length,1);
  assert.equal(p.ws[0].r,1);assert.equal(p.ws[0].g,i);
  p.shop=[{g:(i+1)%10,r:2,cost:15},{g:i,r:1,cost:20}];
  game.action(0,'buy',0);game.action(0,'main',1);game.action(0,'buy',1);
  assert.deepEqual(p.ws.map(w=>[w.g,w.r]),[[(i+1)%10,2],[i,2]]);
  game.action(0,'style');game.action(0,'ready');
  assert.equal(p.mount,1);assert.deepEqual(p.ws.map(w=>w.r),[2,2]);
  assert.equal(arsenal(p.h)[p.ws[0].g],list[(i+1)%10])
 }
}
{
 const {p,w}=start(2);
 near(rateScale(p),1.15);assert.equal(meleeRange(p,w),118);
 p.mount=1;near(shieldPct(p),12);near(rateScale(p),1);
 p.mount=2;near(shieldPct(p),0);assert.equal(meleeRange(p,w),140);
 p.up.range=1e6;assert.equal(meleeRange(p,w),178);
 p.up.ranged=5;p.up.melee=20;p.it.pierce=2;near(armBase(p,w),(15+5+7)*1.16)
}
assert(!inCut(0,0,0,50,100,{x:-23,y:0,rad:11}));
assert(inCut(0,0,0,50,100,{x:52,y:0,rad:3}));
assert(!inCut(0,0,0,50,100,{x:54,y:0,rad:3}));
for(let i=0;i<10;i++){
 const {p,w,game,dummy,frames}=start(2,i);
 const reach=meleeRange(p,w),e=dummy(reach+36);
 frames(30);assert(!w.n);assert.equal(e.hp,e.max);
 e.x=p.x+reach-6;frames(1);assert(w.wind>0);near(e.hp,e.max);
 e.x=p.x+reach+40;frames(15);near(e.hp,e.max);
 assert.equal(game.shots.length,0);
 // Even a shot-generating legacy loadout uses exclusively close attacks.
 const v=start(2,i,1,Rule.enigma);const q=v.p;
 for(const key of ['sentry','star','salvo','echo','boom','tower','mine','urchin','mirrorbot','drone','multi','gyro'])q.it[key]=1;
 q.mutations=[5,9];q.followers=[0,1,2];q.surprise=3;q.slots=8;
 q.ws=Array.from({length:8},(_,j)=>weapon((i+j)%10,j%7));rebuildGear(q);
 v.game.startWave();v.game.en=[];q.inv=0;v.game.damage(q,12);
 v.game.skill(q);v.dummy(43);v.dummy(-47);v.dummy(490);
 assert.equal(q.afters,1);assert(v.game.pets.every(o=>o.k===5));
 v.frames(300,()=>{
  v.game.updateHero(q,{},dt);v.game.updatePets(dt);
  assert.equal(v.game.shots.length,0);assert(!v.game.fx.some(f=>f.k==='fire'))
 });
 assert.equal(v.game.en.at(-1).hp,1e6);assert.equal(v.game.traps.length,0)
}
{
 const {p,w,game,dummy,frames}=start(2);
 const a=dummy(41);frames(39);assert.equal(w.n,3);
 near(1e6-a.hp,60);assert(a.knx>200);
 p.ws=[weapon(0),weapon(0),weapon(0)];game.fx=[];dummy(-40);
 frames(15,()=>p.ws.forEach((u,i)=>game.shoot(p,u,i,dt)));
 const starts=p.ws.map(v=>v.at);
 assert(starts[0]<starts[1]&&starts[1]<starts[2]);assert.equal(p.ws[1].foe,p.ws[0].foe)
}
for(const i of [1,2,3,4,5,7,8,9]){
 const {dummy,frames}=start(2,i);
 const a=dummy(38),row=dummy(214),side=dummy(0,63),back=dummy(-47);
 frames(14);
 assert(a.hp<a.max);assert.equal(row.hp<row.max,i===2);
 assert.equal(back.hp<back.max,i===9);assert.equal(side.hp<side.max,i===9||i===1);
 if(i===3)near(a.stasis,.42);
 if(i===4)assert(a.fire>0);
 if(i===7)assert(a.ice>0);
 if(i===8){near(1e6-a.hp,12);frames(7);near(1e6-a.hp,24)}
}
{
 const {game,p,frames,dummy}=start(2,6);
 const e=dummy(-36);
 game.shots=[1,-1].map(i=>({enemy:true,x:p.x+60*i,y:p.y,dx:-i*91,dy:0,t:2,n:1}));
 frames(12);assert.equal(game.shots.length,1);assert(game.shots[0].x<p.x);near(e.hp,1e6)
}

// Run one device cycle from a stable position, without incidental enemy
// movement or spawning. Inspect the actual projectile or area contacts.
for(let i=0;i<10;i++){
 const {game,p,w,dummy,frames}=start(3,i);
 const o=grip(p,0,0),first=dummy(74,0,o),row=dummy(115,0,o),side=dummy(83,37,o),edge=dummy(84,82,o);
 const fire=()=>{
  const n=w.n;w.cd=0;
  for(let j=0;j<12&&n===w.n;j++)game.operate(p,w,0,dt);
  assert.equal(w.n,n+1)
 };
 fire();assert.equal(w.n,1);near(w.cd,machines[i].delay);
 assert(!game.fx.some(f=>f.k==='fire'));
 const damage=machines[i].damage*1.3;
 for(const s of game.shots){
  assert.equal(s.device,i);assert.equal(visibleShot(s).device,i);
  assert.equal(visibleShot(s).seek,undefined);assert.equal(visibleShot(s).hits,undefined)
 }
 if(i===0){
  assert.equal(game.shots.length,2);frames(12,()=>{});near(1e6-first.hp,damage*2)
 }
 if(i===1){
  frames(15,()=>{});near(1e6-first.hp,damage);frames(38,()=>{});near(1e6-first.hp,damage*2);near(1e6-row.hp,damage*2)
 }
 if(i===2){near(1e6-first.hp,damage);near(1e6-row.hp,damage);near(side.hp,1e6)}
 if(i===3){
  assert.equal(new Set(game.shots.map(s=>s.seek)).size,3);
  frames(39,()=>{});assert(first.hp<1e6&&row.hp<1e6&&side.hp<1e6)
 }
 if(i===4){for(let e of [first,row,side,edge])assert(e.hp<1e6)}
 if(i===5){assert(first.fire&&row.fire&&side.fire);assert(!edge.fire)}
 if(i===6){
  assert.equal(game.traps[0].k,2);frames(15,()=>{});near(first.hp,1e6);
  frames(5,()=>{});near(1e6-first.hp,damage);assert.equal(game.traps.length,0)
 }
 if(i===7){assert(first.ice>0&&side.ice>0&&!edge.ice);fire();fire();near(first.stasis,.72)}
 if(i===8){
  for(let j=0;j<10;j++)fire();assert.equal(w.heat,8);
  const prev=first.hp;fire();near(prev-first.hp,damage*2);first.hp=0;fire();assert.equal(w.heat,0)
 }
 if(i===9){assert(row.knx<0&&side.kny<0);assert(side.hp<side.max)}
}
{
 const {p,game}=start(2,4);
 p.slots=8;p.ws=[weapon(4,6),weapon(8,5),weapon(7,2)];p.talents=[2,3,4];
 game.rules=Rule.metamorph;math.random=()=>.62;game.startWave();
 assert.equal(p.h,3);assert.deepEqual(p.ws.map(w=>w.r),[6,5,2]);
 assert.deepEqual(p.ws.map(w=>arsenal(p.h)[w.g].name),['Катушка Теслы','Лазерный резак','Криобашня']);
 assert.equal(p.slots,8);game.skill(p);
 assert.deepEqual(game.pets.map(o=>[o.g,o.r]),[[4,6],[8,5],[7,2]]);
 math.random=()=>.56;game.startWave();assert.equal(p.h,2);assert.equal(game.pets.length,0);
 assert.deepEqual(p.talents,[2,3,4]);assert.equal(p.ws[0].r,6);assert.equal(arsenal(p.h)[4].key,'claw')
}
{
 const a={h:2,g:0,mount:0,mode:0,world:0},b={...a,h:3};
 const game=new Game(a,[a,b]),[tank,mate]=game.ps;
 game.en=[];tank.x=0;mate.x=225;
 const mob=game.spawn(0,60,0),boss=game.spawn(0,60,4);
 for(const e of [mob,boss]){e.x=197;e.y=mate.y;e.hp=e.max=1e6}
 game.skill(tank);
 game.updateEnemy(mob,dt);game.updateEnemy(boss,dt);
 assert(mob.x<197&&boss.x>197);
 tank.special=0;const old=mob.x;game.updateEnemy(mob,dt);assert(mob.x>old);
 tank.special=2;tank.hp=0;game.updateEnemy(mob,dt);assert(mob.x>old)
}
console.log('30 weapons, 50 loadouts, shops, merges, stances, no ranged attacks, class changes and 10 engineering cycles OK.');
