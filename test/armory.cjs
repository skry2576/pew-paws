'use strict';
// Run the same simulation kernel used by WebView. No UI, credentials or network.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=['data','game'].map(f=>fs.readFileSync(path.join(__dirname,'../game/'+f+'.js'),'utf8')).join('\n');
let seed=15569;
const rng=Object.assign(Object.create(Math),{random:()=>((seed=seed*16807%2147483647)/2147483647)});
function verify(){
 const dt=1/60,eq=assert.deepEqual,near=(a,b)=>assert(Math.abs(a-b)<.00001,a+' vs '+b);
 const start=(h=0,g=0,mode=0)=>{
  const game=Game.solo({mode,h,g,world:0,difficulty:1,mount:0,view:{w:390,h:844}});
  game.en=[];game.spawnCD=999;
  return [game,game.ps[0]]
 };
 const pickTrait=(game,p,id,tier=0)=>{
  game.offerChest(p,{id:++game.uid,source:'captain'});
  game.reel.options[0]={trait:id,tier};
  game.action(0,'takeReward',0)
 };
 const names=new Set();
 for(const h of roster){
  eq(soloIds[h].length,15);eq(new Set(soloIds[h]).size,15);
  for(let s=0;s<5;s++){
   const group=soloIds[h].filter(g=>kitSchool(h,g)===s);
   eq(group.length,3);
   const [field,hero]=start(h,group[0],1);
   hero.ws.push(weapon(group[0]));rebuildGear(hero);
   eq(elementalPower(hero,s),ownElement(hero,s),'duplicates cannot fake a link');
   hero.ws=group.map(g=>weapon(g));rebuildGear(hero);
   eq(elementalPower(hero,s)-ownElement(hero,s),schoolDamage[s]*2);
   const victim=field.spawn(.08,60,2,true,hero);victim.hp=victim.max=5000;
   const proc='duet'+s;
   field.weaponHit(hero,victim,4,false,'normal',false,group[0]);field.weaponHit(hero,victim,4,false,'normal',false,group[0]);
   eq(hero.proc[proc],undefined);field.t=2.01;
   field.weaponHit(hero,victim,4,false,'normal',false,group[1]);eq(hero.proc[proc],undefined);
   field.weaponHit(hero,victim,4,false,'normal',false,group[2]);near(hero.proc[proc],4.01);
   assert(Number.isFinite(hero.hp+victim.hp));eq(victim.duets[s],null)
  }
  for(const g of armIds(h,true)){
   const [game,p]=start(h,g),d=armDef(p,g),tag=h+'/'+g+' '+d.name;
   assert(d.desc&&armPerk(h,g)&&siblingId(h,g)!==g,tag);
   names.add(d.name);eq(p.ws[0].g,g,tag);eq(p.slots,6);
   const target=game.spawn(0,69,2,true,p);target.max=target.hp=1e6;
   let fired=false;
   for(let n=0;n<138;n++){
    target.x=p.x+69;target.y=p.y;target.knx=target.kny=0;
    game.step(dt,[{}]);fired||=p.ws[0].n>0;
    assert(Number.isFinite(p.hp+target.hp+p.x+p.y),tag)
   }
   assert(fired&&target.hp<target.max,tag+' never struck');
   assert(Number.isFinite(game.measuredLoad(p).hp),tag+' rift')
  }
 }
 eq(names.size,65);
 {
  const [game,p]=start(2,3),initial=maxhp(p);
  pickTrait(game,p,0);pickTrait(game,p,1);pickTrait(game,p,2);
  eq(maxhp(p),initial+20);eq(flatGuard(p),Math.floor(maxhp(p)/90));
  const tag=JSON.stringify(p.traits);
  for(const source of ['captain','field','rift']){
   let prior=[];
   for(let n=0;n<20;n++){
    const row=game.rollRewards(p,source,prior);
    eq(row.length,3);eq(new Set(row.map(x=>x.trait==null?'i'+x.item:'p'+x.trait)).size,3);
    if(source==='captain')assert(row.some(v=>v.tier>=2));
    for(const v of row){
     if(v.item!=null){assert(claimable(p,v.item));eq(v.tier,items[v.item][5]);assert(source!=='captain')}
     else assert([0,1,2].includes(v.trait));
     if(source==='rift')assert(v.tier===3||v.tier===4)
    }
    prior=row
   }
  }
  eq(tag,JSON.stringify(p.traits));
  p.kills=100;eq(maxhp(p),initial+25);
  near(recovery(p),maxhp(p)/195);near(generalDamage(p),maxhp(p)/45);
  const target=game.spawn(0,69,0);target.hp=1000;game.hurt(p,target,100);
  near(1000-target.hp,100+maxhp(p)/45);
  pickTrait(game,p,0,3);eq(p.traits.length,3);eq(p.traits[0].rank,2);assert(maxhp(p)>initial+25);
  const [,blade]=start(2,5);eq(dodgePct(blade),0);eq(attr(blade,'healing'),1);
  const [,other]=start(2,5,1);eq(dodgePct(other),4)
 }
 {
  const [game,p]=start();pickTrait(game,p,3);pickTrait(game,p,4);
  p.hp=20;const target=game.spawn(0,50,0);target.hp=10000;
  game.hurt(p,target,200);eq(p.hp,21);eq(p.bloodFed,1);assert(generalDamage(p)>0);
  game.hurt(p,target,100000);assert(p.hp-20<=traitLeechLimit(p));
  const first=p.hp;game.hurt(p,game.spawn(0,50,0),100000);eq(p.hp,first,'overkill cannot drain a dead foe')
 }
 {
  const [g,p]=start();const before=g.measuredLoad(p);
  g.t=g.time=35;g.rushClock();const chief=g.en.find(e=>e.captain);
  assert(chief&&chief.chief);g.hurt(p,chief,1e9);eq(g.loot.length,0);
  const gift=g.crates.find(c=>c.source==='captain');assert(gift);
  g.offerChest(p,gift);assert(g.reel.options.every(x=>x.trait!=null));g.action(0,'takeReward',1);
  const plan=g.measuredLoad(p);g.t=g.time=249;g.rushClock();eq(g.measuredLoad(p),plan);
  p.ws.push(weapon(3,4),weapon(6,3));rebuildGear(p);const load=g.measuredLoad(p);
  assert(load.hp>before.hp&&load.count===5&&g.breach);
  p.x=g.breach.x;p.y=g.breach.y;g.en=g.en.filter(e=>e.hp>0);g.step(dt,[{}]);assert(g.rift);
  const world=g.rift.frozen,old=JSON.stringify(world),time=g.time,age=rushAge(g),cx=p.x,cy=p.y;
  for(let i=0;g.rift&&i<400;i++){
   g.step(dt,[{x:-1,y:0}]);
   for(const e of g.en)if(e.riftGuard){assert(e.max>0&&e.strikePower===load.hit);g.hurt(p,e,1e9)}
  }
  eq(g.rift,null);eq(g.phase,'reel');eq(g.reel.source,'rift');eq(g.reel.free,3);
  eq(g.time,time);near(rushAge(g),age);eq([p.x,p.y],[cx,cy]);eq(g.crates,world.crates);
  eq(JSON.stringify(world),old,'outside fight unchanged');
  for(let n=0;n<4;n++){assert(g.reel.options.every(v=>v.tier>=3));g.action(0,'spin')}
  eq(g.reel.free,0)
 }
 for(const mode of [1,2]){
  const [game,p]=start(2,3,mode);
  game.phase='shop';p.coins=500;p.shop=[{key:0,cost:18},{g:4,r:1,cost:43}];
  for(const i of [0,1])game.action(0,'pin',i);
  const keep=structuredClone(p.shop);
  game.action(0,'roll');eq(p.shop.slice(0,2),keep);eq(p.shop.length,7);
  game.action(0,'ready');eq(game.phase,'play');game.rewardWave(p);
  eq(p.shop.slice(0,2),keep);eq(p.shop.filter(a=>a.g===4||a.key===0).length,2);
  game.phase='shop';game.action(0,'pin',1);game.offers(p);eq(p.shop.filter(o=>o?.locked),keep.slice(0,1));
  game.action(0,'buy',0);eq(p.it.power,1);eq(p.shop[0],null);game.offers(p);assert(!p.shop.some(o=>o?.locked))
 }
 {
  const [game,p]=start(4),[other,q]=start(0);
  for(let i=convoyStart;i<trialStart;i++){
   assert(game.pool(p).includes(i));assert(!other.pool(q).includes(i));game.addItem(p,i)
  }
  const e=game.spawn(0,110,2);e.elite=true;p.inv=0;game.skill(p);game.updateColumn(p,dt);
  eq(p.escorts.length,3);eq(p.reserves.length,5);assert(p.inv>=3);
  eq(game.shots.filter(s=>s.seek===e.id).length,5);
  const old=p.cd;game.columnContact(p,e,{pet:false});eq(p.quarry,e.id);near(p.huntUntil,3.2);eq(p.cd,old);
  p.hp-=10;const prior=p.hp;
  for(let i=0;i<10;i++){
   const n=game.columnContact(p,e,{pet:true,support:true});eq(n,i===0?12:0)
  }
  eq(p.hp,prior+2);const o=p.escorts[0];
  game.shots=[{x:o.x,y:o.y,t:1,dx:0,dy:0,enemy:true}];game.bullets(dt);eq(game.shots.length,0)
 }
 console.log('65 weapons, 20 school groups, HP/leech, 3 reels, captain, frozen rift, both stores and convoy OK')
}
new Function('Math','assert',source+'\n;('+verify.toString()+')()')(rng,assert);
