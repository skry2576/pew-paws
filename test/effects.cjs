'use strict';
// Boundary checks for the expansion. Every action uses the same Game methods
// as a phone. Inputs are exact points, thresholds and contact distances.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
let ticket=.5;
const math=Object.assign(Object.create(Math),{random:()=>ticket});
const {Game,Rule,claimable,maxhp,items,weapon,schools,markedWith,schoolOf,designDepth,drawItem,mutations,
  rescueKeys,validGift,fitsClass,lastChance,extraOptions,smashContact,smashZones,eliteWave,species,
  moveSpeed,rebuildGear,cool,profileOf,trainingCard,attr,canCopy}=
 new Function('Math',read('data')+'\n'+read('game')+
 '\nreturn {Game,Rule,claimable,maxhp,items,weapon,schools,markedWith,schoolOf,designDepth,drawItem,mutations,rescueKeys,validGift,fitsClass,lastChance,extraOptions,smashContact,smashZones,eliteWave,species,moveSpeed,rebuildGear,cool,profileOf,trainingCard,attr,canCopy}')(math);
const near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b);
const id=k=>items.findIndex(a=>a[0]===k);
const dt=1/60;
function start(h=0,rules=0,ally=-1){
 const setup=h=>({h,g:0,mount:0,mode:2,world:0,rules,difficulty:1});
 const q=setup(h),game=new Game(q,ally<0?[q]:[q,setup(ally)]);
 game.en=[];game.spawnCD=999;
 for(const p of game.ps)p.inv=0;
 return [game,...game.ps]
}
const dummy=(g,x=75,kind=0)=>{
 const e=g.spawn(0,x,kind,false,g.ps[0]);e.hp=e.max=1e6;e.speed=0;return e
};
const grant=(g,p,...keys)=>keys.forEach(k=>{assert(id(k)>=0,k);g.addItem(p,id(k))});
const hurt=(g,p,n)=>{p.inv=0;g.damage(p,n)};
for(let h=0;h<5;h++){
 const [g,p,friend]=start(h,0,(h+1)%5);
 const red=g.pool(p).filter(i=>items[i][5]===4),out=red.filter(lastChance);
 assert.equal(out.length,5);assert.equal(red.length,16);
 // Every interval of the weighted draw is sampled exactly once.
 const total=(red.length-out.length)*5+out.length,freq={};
 for(let i=0;i<total;i++){
  ticket=(i+.5)/total;const chosen=drawItem([...red],4);
  freq[chosen]=(freq[chosen]||0)+1
 }
 ticket=.5;
 for(const i of red)assert.equal(freq[i],lastChance(i)?1:5);
 grant(g,p,...rescueKeys);
 assert(!rescueKeys.map(id).includes(p.legacy));
 const enemy=dummy(g),all=maxhp(p);
 hurt(g,p,all-20);assert.equal(p.hp,60);assert.equal(p.inv,1.5);
 assert.deepEqual(p.usedSaves,[id('garnet')]);
 p.hp=all;hurt(g,p,all);assert.equal(p.hp,all);assert.equal(p.inv,1.8);assert(enemy.stasis>=2);
 g.damage(p,all*10);assert.equal(p.hp,all);
 hurt(g,p,all);assert.equal(p.hp,45);assert.equal(p.inv,2.5);assert(enemy.knx>0);
 hurt(g,p,45);assert.equal(p.hp,Math.ceil(all*.3));assert.equal(p.inv,2);
 hurt(g,p,all);assert.equal(p.hp,Math.ceil(all*.5));assert.equal(p.inv,3);
 hurt(g,p,all);assert.equal(p.hp,0);assert(!g.defeated());
 assert.equal(p.usedSaves.length,5);assert.deepEqual(friend.usedSaves,[]);
 g.startWave();p.it.locker=1;
 for(const key of rescueKeys){
  const i=id(key);assert(!p.worn.includes(i));assert(!claimable(p,i));assert(!canCopy(p,i));
  g.addItem(p,i);assert.equal(p.it[key],0);assert(claimable(friend,i))
 }
 const [death,z]=start(h,Rule.death);assert(!death.pool(z).some(lastChance));
 grant(death,z,...rescueKeys);hurt(death,z,maxhp(z));assert(death.defeated());
 const [once,q]=start(h);grant(once,q,'hourglass','garnet');
 q.hp=Math.ceil(all*.7)-1;hurt(once,q,all);assert.equal(q.hp,0);
 assert(!q.usedSaves.length);
 const [heritage,a]=start(h,Rule.rebirth);
 assert(!a.worn.some(lastChance));
 const item=id('cast'+h+0);
 assert.equal(g.recipient({x:friend.x,y:friend.y,item}),p);
 assert.equal(g.recipient({x:friend.x,y:friend.y,item:id('waders')}),friend)
}
console.log('Five rare saves, exact odds, fatal thresholds, one life, co-op ownership and no reuse OK.');
for(let h=0;h<5;h++){
 const [g,p,q]=start(h,0,h);p.hp=q.hp=40;
 const foe=dummy(g,h===2?182:83);
 grant(g,p,...[0,1,2,3].map(i=>'cast'+h+i));
 for(let i=0;i<4;i++)assert.equal(p.it['cast'+h+i],1);
 p.ws[0].cd=100;
 g.skill(p);
 if(h===0){
  near(p.special,3.75);near(foe.max-foe.hp,38);
  g.onStrike(p,foe,true,0);g.onStrike(p,foe,true,0);near(p.hp,43);
  p.special=dt;g.updateHero(p,{},dt);near(foe.stasis,1.4)
 }
 if(h===1){
  near(p.jump,4);let impacts=0;
  const original=g.bomb.bind(g);
  g.bomb=(...args)=>{impacts++;near(args[3],106);near(args[4],113);return original(...args)};
  for(let j=0;j<61;j++)g.updateHero(p,{x:1,y:0},dt);
  near(impacts,4);near(p.hp,52)
 }
 if(h===2){
  near(p.inv,3.6);near(p.afters,1);near(p.hp,52);near(foe.max-foe.hp,140);
  for(let j=0;j<36;j++)g.updateHero(p,{},dt);
  near(p.afters,0);near(foe.max-foe.hp,210)
 }
 if(h===3){
  g.refreshBattery(p);assert.equal(g.pets.filter(o=>o.owner===p.id).length,2);
  assert(g.pets.every(o=>o.life===3));near(p.overdrive,4);
  near(foe.stasis,2);near(p.hp,48);near(q.hp,48)
 }
 if(h===4){
  assert.equal(g.pets.length,4);assert(g.pets.every(o=>o.life===21));
  near(p.hp,50);near(q.hp,50);
  g.pets.length=1;g.pets[0].x=foe.x;g.pets[0].y=foe.y;
  g.updatePets(dt);near(foe.max-foe.hp,32)
 }
}
{
 const [g,p]=start();const e=dummy(g);
 const speed=moveSpeed(p),delay=cool(p);
 grant(g,p,'hourHand','sigil','barkskin','supply','waders');
 near(moveSpeed(p),speed+10);near(cool(p),delay-1);
 g.skill(p);near(e.max-e.hp,35);near(p.coins,3);near(p.bark,12);
 const full=p.hp;hurt(g,p,13);near(p.hp,full-1);near(p.bark,0);
 g.skill(p);near(p.coins,3);
 p.cd=0;g.skill(p);near(p.coins,3);
 g.t=8;p.cd=0;g.skill(p);near(p.coins,6);
 g.afflict(p,e,0);g.afflict(p,e,1);g.afflict(p,e,4);grant(g,p,'gyre','mortarKit');
 near(g.onStrike(p,e,false,0),34);near(g.onStrike(p,e,false,0),0);
 const boss=dummy(g,100,4);near(g.onStrike(p,boss,false,0),36);
 near(g.onStrike(p,boss,false,0),0);
 near(e.stasis,.6)
}
console.log('All twenty personal upgrades and general casting gear OK.');

// All class relics have real triggers. No extra activations per pellet.
let relicCount=0;
for(let h=0;h<5;h++)for(let j=0;j<20;j++){
 const [g,p]=start(h),i=id('tale'+h+'_'+j),{s,v,mode}=items[i][7];
 assert(fitsClass(h,i)&&!fitsClass((h+1)%5,i));
 g.addItem(p,i);assert.deepEqual(p.triggers[mode],[i]);relicCount++;
 const e=dummy(g),b=dummy(g,109);p.motion=1;
 if(mode==='tale0'){
  g.onStrike(p,e,true,0);assert(markedWith(e,s),items[i][1]);
  g.onStrike(p,b,true,0);assert(!markedWith(b,s));
  g.t=v;g.onStrike(p,b,true,0);assert(markedWith(b,s))
 }else if(mode==='tale1'){
  g.travelProcs(p,v-1);assert(!markedWith(e,s));
  g.travelProcs(p,1);assert(markedWith(e,s)&&markedWith(b,s))
 }else if(mode==='tale2'){
  g.afflict(p,e,s);assert.equal(g.onStrike(p,e,false,-1),0);
  g.afflict(p,e,v);assert.equal(g.onStrike(p,e,false,-1),24);
  assert.equal(g.onStrike(p,e,false,-1),0)
 }else if(mode==='tale3'){
  p.hp=45;p.cd=4;g.afflict(p,e,s);e.hp=0;g.onSlain(p,e);
  if(v===0)assert(markedWith(b,s));if(v===1)near(p.hp,48);
  if(v===2)assert(b.ice>0);if(v===3)near(p.cd,3.2);
  if(v===4)assert(g.blasts.some(v=>v[4]===17))
 }
}
for(let s=0;s<5;s++)for(let j=0;j<5;j++){
 const [g,p]=start(),e=dummy(g),b=dummy(g,92),k='channel'+s+j;
 grant(g,p,k);const index=id(k);
 if(j===0){
  g.time=g.t=3.99;g.travelProcs(p,0);assert(!markedWith(e,s));
  g.time=g.t=4;g.travelProcs(p,0);assert(markedWith(e,s)&&markedWith(b,s))
 }
 if(j===1){g.travelProcs(p,340);assert(markedWith(e,s)&&!markedWith(b,s))}
 if(j===2){g.skill(p);assert(markedWith(e,s)&&markedWith(b,s))}
 if(j===3){
  for(let i=0;i<6;i++)g.onStrike(p,e,false,0);
  assert(!markedWith(e,s));g.onStrike(p,e,false,0);assert(markedWith(e,s))
 }
 if(j===4){
  g.afflict(p,e,s);
  for(let i=0;i<12;i++)g.onStrike(p,e,false,0);
  assert.equal(g.blasts.length,1);near(g.blasts[0][4],19)
 }
 assert(p.proc[index]||j!==3)
}
{
 const [g,p]=start(),a=dummy(g),b=dummy(g,85),c=dummy(g,99),d=dummy(g,105);
 g.afflict(p,a,3);assert(b.knx<0);g.afflict(p,a,3);assert.equal(g.blasts.length,0);
 g.afflict(p,a,3);assert.equal(g.blasts.length,1);assert.equal(a.rift,0);
 g.bomb(...g.blasts.shift());near(d.max-d.hp,44);
 g.afflict(p,a,4);
 for(let i=0;i<185;i++)g.updateEnemy(a,dt);
 near(a.max-a.hp,60);assert(!(a.blight>0));
 g.afflict(p,a,4);g.hurt(p,a,2e6);
 assert.equal(b.hops,1);g.hurt(p,b,2e6);
 assert.equal(c.hops,0);g.hurt(p,c,2e6);
 assert(!markedWith(d,4));
 for(let i=0;i<10;i++)g.afflict(p,d,1);assert.equal(d.doses,5);
 const hp=d.hp;
 for(let i=0;i<180;i++)g.updateEnemy(d,dt);
 near(hp-d.hp,75)
}
console.log(relicCount+' exclusive relics, 25 shared elemental items, rift collapse, infection and poison OK.');
// One fully resolved attack on a single immobile target. This includes the
// real aiming path, projectile collision, remote pods, mines and melee arcs.
let count=0;
for(let h=0;h<5;h++)for(let i=0;i<50;i++){
 const [g,p]=start(h);p.path.fill(4);const w=weapon(i);p.ws=[w];
 const e=dummy(g,h===3?62:80);e.rad=16;
 for(let j=0;j<57;j++){
  g.t+=dt;g.shoot(p,w,0,dt);g.hazards(dt);g.moveCrew();g.bullets(dt);
  if(w.n&&!(w.wind>0))break
 }
 for(let j=0;j<75;j++){g.t+=dt;g.hazards(dt);g.moveCrew();g.bullets(dt)}
 const k=h+'/'+i;
 assert.equal(w.n,1,k);
 assert(e.hp<e.max&&Number.isFinite(e.hp),k+' missed');
 if(h===3&&i===35){assert(!e.fire&&g.fx.some(f=>f.k==='boom'),k+' burn not consumed on return')}
 else if(i>=10)assert(markedWith(e,schoolOf(h,i)),k+' no status');
 count++
}
console.log(count+' live weapon attacks hit, all 200 unlocked arms applied their school.');
