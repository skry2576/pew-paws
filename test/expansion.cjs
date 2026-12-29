'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
let seed=91377,roll=null;
const rng=Object.assign(Object.create(Math),{random:()=>roll??((seed=seed*16807%2147483647)/2147483647)});
const {Game,Rule,hasRule,items,heroes,training,artifacts,boosts,mutations,attr,need,maxhp,cool,pace,dist,weapon,looksFor,
 mutationCost,ruleCount,extraOptions,ruleBits,claimable,netActions,swarmLimit}=
 new Function('Math',read('data')+'\n'+read('game')+
 '\nreturn {Game,Rule,hasRule,items,heroes,training,artifacts,boosts,mutations,attr,need,maxhp,cool,pace,dist,weapon,looksFor,mutationCost,ruleCount,extraOptions,ruleBits,claimable,netActions,swarmLimit}')(rng);
const dt=1/60,q={mode:0,world:0,mount:0,h:0,g:0,looks:[4,0,2,0,1]},id=k=>items.findIndex(x=>x[0]===k);
function start(rules=0,count=1,options={}){
 const cfg={...q,...options,rules};
 const g=new Game(cfg,Array.from({length:count},(_,j)=>({...cfg,h:j?4:cfg.h})));
 return [g,...g.ps]
}
function empty(g){g.en=[];g.spawnCD=1e6;g.shots=[];g.loot=[]}
function fakeStore(g){g.phase='shop';for(const p of g.ps){p.coins=1000;g.offers(p)}}
function checkWave(g){
 g.time=g.dur;g.step(dt,[{},{}]);
 for(let j=0;j<240&&g.collection;j++)g.step(dt,[{},{}]);
 assert.equal(g.phase,'shop')
}
const all=ruleCount-1;
assert.equal(ruleCount,1<<20);assert.equal(new Set(artifacts.map(x=>x[0])).size,20);
assert.equal(artifacts.filter(([k,t,d,c],i)=>Rule[k]===(1<<i)&&t&&d.length>40&&c.length===7).length,20);
for(const a of [-1,ruleCount,Infinity,1.25,'5'])assert.equal(ruleBits(a),0);
assert(extraOptions(q));assert(!extraOptions({...q,looks:[1,2]}));assert(!extraOptions({...q,legacy:26}));
assert(!extraOptions({...q,looks:[0,0,1,2,6]}));
assert.deepEqual(looksFor(null),[1,3,1,0,3]);
assert.equal(new Set(netActions).size,netActions.length);
{
 const [g,p]=start();empty(g);assert.equal(p.skin,4);assert.equal(g.rules,0);
 g.take(p,{v:need(p),g:5});assert.equal(p.lv,2);assert.equal(p.spare,1);
 g.step(dt,[{x:1}]);assert.equal(g.phase,'play');assert(p.x>320);assert.equal(p.choices.length,0);
 g.action(0,'points');assert.equal(g.phase,'upgrade');
 const choices=structuredClone([p.choices,p.grades]);const frozen=g.t;g.step(dt,[{}]);assert.equal(g.t,frozen);
 g.action(0,'later');assert.equal(g.phase,'play');g.action(0,'points');
 assert.deepEqual([p.choices,p.grades],choices);
 g.action(0,'later');g.take(p,{v:need(p)});checkWave(g);
 assert.equal(p.spare,2);const shop=structuredClone(p.shop);
 g.action(0,'points');g.action(0,'choose',p.choices[0]);assert.equal(g.phase,'upgrade');
 g.action(0,'later');assert.equal(g.phase,'shop');assert.deepEqual(p.shop,shop);
 g.action(0,'ready');assert.equal(g.wave,2);assert.equal(p.spare,1);
 g.action(0,'points');g.action(0,'choose',p.choices[0]);assert.equal(g.phase,'play');assert.equal(p.spare,0);
 g.action(0,'points');assert.equal(g.phase,'play')
}
{
 const [g,p,s]=start(0,2);empty(g);p.spare=2;s.spare=1;
 g.action(1,'points');const n=s.choices[0];g.action(0,'later');assert.equal(g.phase,'upgrade');
 g.action(0,'choose',n);assert.equal(p.spare,2);g.action(1,'choose',n);
 assert.equal(g.phase,'play');assert.equal(p.spare,2);assert.equal(s.spare,0)
}
{
 const [g,p]=start();empty(g);
 for(let i=0;i<9;i++)g.hurt(p,g.spawn(i,62,0),1e6);
 assert.equal(g.loot[0].boost,0);assert(g.loot.some(l=>l.item!==undefined));
 const l=g.loot.find(o=>o.item!==undefined);g.take(p,l);assert.equal(p.it[items[l.item][0]],1);assert.equal(p.worn[0],l.item);
 g.hurt(p,g.spawn(0,100,4),1e6);assert(items[g.loot.at(-1).item][5]>=1);
 g.take(p,{boost:0});p.hp=50;
 for(let i=0;i<61;i++)g.updateHero(p,{},dt);
 assert(p.hp>=54);assert.equal(attr(p,'regen'),4);
 const base=[attr(p,'dmg'),attr(p,'haste'),pace(p)];
 for(let i=1;i<boosts.length;i++)g.take(p,{boost:i});
 assert.equal(attr(p,'dmg'),base[0]+10);assert.equal(attr(p,'haste'),base[1]+12);assert.equal(pace(p),base[2]+12);assert(p.hp>=79);
 const prev=p.hp;p.inv=0;g.damage(p,80);assert.equal(p.hp,prev);
 empty(g);g.loot=[{x:p.x+388,y:p.y,age:0,g:1,v:0}];g.step(dt,[{}]);assert(g.loot[0].pull);
 const prevBuff=p.boosts[1];checkWave(g);g.action(0,'ready');empty(g);assert(p.boosts[1]>prevBuff-.1);
 for(let j=0;j<1000;j++)g.grow(p,dt);assert(p.boosts.every(n=>n===0));assert.equal(attr(p,'regen'),0)
}
{
 const [g,p,s]=start(0,2);assert(g.lab);assert(!g.lab.open);g.action(0,'mutate',0);assert.equal(p.mutations.length,0);
 g.discover(p);assert(!g.lab.open);s.x=g.lab.x;s.y=g.lab.y;g.step(dt,[{},{}]);assert(g.lab.open);
 assert.equal(g.lab.by,1);assert.equal(new Set(p.labMenu).size,5);assert.equal(new Set(s.labMenu).size,5);
 g.action(0,'mutate',p.labMenu[0]);assert.equal(p.mutations.length,0);
 empty(g);checkWave(g);const prev=p.coins;p.mutagen=s.mutagen=4;
 g.action(0,'mutate',77);assert.equal(p.mutations.length,0);
 const i=p.labMenu[0];g.action(0,'mutate',i);assert.equal(p.coins,prev);
 g.action(0,'mutate',p.labMenu[1]);assert.deepEqual(p.mutations,[i]);
 assert.equal(s.mutations.length,0);g.action(1,'mutate',s.labMenu[2]);
 g.action(0,'ready');g.action(1,'ready');assert.equal(g.wave,2);assert.deepEqual(p.mutations,[i]);
 assert(!g.lab?.open&&!p.labUsed);g.phase='shop';g.action(0,'mutate',i);assert.deepEqual(p.mutations,[i]);
 roll=.9;g.labMiss=0;g.startWave();assert(!g.lab);g.startWave();assert(!g.lab);g.startWave();assert(g.lab);roll=null
}
{
 const [g,p]=start();fakeStore(g);g.lab.open=true;
 assert.equal(mutations.length,30);p.coins=3000;
 for(let i=0;i<mutations.length;i++){
  p.labUsed=false;p.labMenu=[i];const spent=mutationCost(p),prev=p.coins;
  p.mutagen=spent-1;g.action(0,'mutate',i);assert(!p.labUsed);p.mutagen=spent;
  g.action(0,'mutate',i);assert(p.labUsed);assert.equal(p.coins,prev);assert.equal(p.mutagen,0)
 }
 assert.equal(p.mutations.length,30);assert.equal(maxhp(p),191);assert.equal(attr(p,'regen'),3);
 assert.equal(attr(p,'armor'),13);assert.equal(attr(p,'haste'),15);assert.equal(attr(p,'mech'),12);
 assert.equal(attr(p,'dmg'),9);assert.equal(attr(p,'crit'),13);assert.equal(attr(p,'luck'),40);assert.equal(cool(p),12/1.1);
 g.action(0,'ready');empty(g);const z=g.spawn(0,20,0);z.hp=z.max=10000;
 p.thorns=p.arc=p.splinters=0;g.grow(p,dt);assert(z.hp<z.max);assert.equal(g.shots.length,9);
 for(let i=0;i<3;i++)g.launch(p,z,0,0,4,false);
 g.bullets(dt);assert(z.poison>0)
}
console.log('Banked points, deferred choices, 8 boosts, real kill drops, 30 mutations, shared lab and individual purchases OK');
// Test each rule in isolation. The final block checks stacked rules.
{
 const [g,p]=start(Rule.command);const key=id('life');g.take(p,{item:key});assert.equal(p.it.life,0);assert.equal(p.seals[0],1);
 fakeStore(g);g.action(0,'claim',119);assert.equal(p.seals[0],1);g.action(0,'claim',key);g.action(0,'claim',key);
 assert.equal(p.it.life,1);assert.equal(p.seals[0],0)
}
{
 const [g,p]=start(Rule.sacrifice);empty(g);roll=.07;
 for(let j=0;j<2;j++)g.hurt(p,g.spawn(j,70,0),100);
 assert(g.loot.some(l=>l.item!==undefined));roll=null;
 fakeStore(g);assert.equal(p.shop.length,3);assert(p.shop.every(a=>a.g!==undefined))
}
{
 const [g]=start(Rule.swarms);assert.equal(g.en.length,56);
 assert.equal(g.en[0].hp,29*1.12*.5);assert.equal(g.spawn(0,200,4).hp,330*1.12);
 g.spawnCD=0;g.step(dt,[{}]);assert.equal(g.en.length,61)
}
{
 const [g,p]=start(Rule.glass);assert.equal(maxhp(p),10);assert.equal(p.hp,10);
 const z=g.spawn(0,50,2),before=z.hp;g.hurt(p,z,4);assert.equal(z.hp,before-20);
 g.addItem(p,id('life'));assert.equal(p.hp,13);assert.equal(p.hp,maxhp(p))
}
{
 const [g]=start(Rule.honor);assert(g.en.every(e=>!e.elite&&!e.chief));
 g.wave=9;g.startWave();assert(g.en.every(e=>e.elite));
 const [normal]=start();normal.wave=9;normal.startWave();
 assert.equal(g.en[0].hp,normal.en[0].hp*1.45);assert.equal(g.en[0].force,normal.en[0].force*1.2)
}
{
 const [g]=start(Rule.kin);assert.equal(new Set(g.en.map(e=>e.kind)).size,1);
 assert.equal(g.spawn(.2,100,2).kind,g.kin);assert.equal(g.spawn(0,99,4).kind,4)
}
{
 const [g]=start(Rule.dissonance);assert(new Set(g.en.map(e=>e.biome)).size>1);
 roll=.85;let e=g.spawn(0,99,3);assert.equal(e.biome,3);assert(e.reload>1);roll=null
}
{
 const [g]=start(Rule.evolution);for(let i=1;i<27;i++)g.startWave();
 assert.equal(g.evolution.reduce((a,b)=>a+b,0),12)
}
{
 const [g,p]=start(Rule.soul);empty(g);g.hurt(p,g.spawn(0,160,1),90);
 const soul=g.en.at(-1);assert.equal(soul.soul,7);assert.equal(soul.rad,8);g.hurt(p,soul,90);
 assert.equal(g.en.length,2);g.hurt(p,g.spawn(0,190,1),90);const z=g.en.at(-1);g.updateEnemy(z,7.1);assert.equal(z.hp,0)
}
{
 const [g,p]=start(Rule.spite);empty(g);p.inv=0;
 g.hurt(p,g.spawn(0,0,0),100);assert.equal(g.hazardsAt.length,2);
 g.ruleStep(1);assert.equal(p.hp,100);g.ruleStep(.31);assert.equal(g.hazardsAt.length,0);assert(p.hp<100)
}
{
 const [g,p,s]=start(Rule.chaos,2);empty(g);p.inv=s.inv=0;g.bomb(p,p.x,p.y,80,60);assert(p.hp<100&&s.hp<115);
 const z=g.spawn(0,160,2),before=z.hp;g.shots=[{x:z.x,y:z.y,t:1,n:2,enemy:true,from:900,dx:0,dy:0}];g.bullets(dt);
 assert.equal(z.hp,before-2)
}
{
 const [g,p]=start(Rule.frailty);empty(g);g.wave=g.d=6;p.inv=0;
 const z=g.spawn(1,200,2);z.target={x:p.x,y:p.y,r:48,t:.005};
 g.updateEnemy(z,dt);assert.equal(p.hp,maxhp(p)-Math.round((19+g.d)*z.force*2))
}
{
 const [g,p,s]=start(Rule.death,2);p.inv=0;p.it.heart=1;p.it.phoenix=1;
 g.damage(p,200);assert.equal(p.hp,0);assert(s.hp>0);g.step(dt,[{},{}]);assert.equal(g.phase,'lost')
}
{
 const [g,p]=start(Rule.vengeance);g.wave=2;g.startWave();empty(g);g.time=g.dur*.4;g.step(dt,[{}]);
 const z=g.en.find(e=>e.copy!==undefined);assert.equal(z.copy,p.h);assert.equal(z.skin,p.skin);
 g.time=g.dur;g.step(dt,[{}]);assert.equal(g.phase,'play');g.hurt(p,z,1e4);assert(items[g.loot[0].item][5]>=2);checkWave(g)
}
{
 const [g,p]=start(Rule.metamorph);const was=p.h;p.ws.push(weapon(3));g.addItem(p,id('drone'));
 g.startWave();assert.notEqual(p.h,was);assert.equal(p.skin,p.looks[p.h]);assert.equal(p.ws[1].g,3);assert.equal(p.it.drone,1);
 assert.equal(p.hp,maxhp(p))
}
{
 const [g,p]=start(Rule.enigma);empty(g);
 for(let i=0;i<4;i++){
  p.surprise=i;p.cd=0;p.hp=50;const e=g.spawn(0,120,1);g.skill(p);assert.notEqual(p.surprise,i);
  if(!i)assert(p.hp>50);if(i===1)assert(e.stasis>0);if(i===2)assert(e.hp<=0);if(i===3)assert(g.shots.length>=18)
 }
}
{
 const [g,p]=start(Rule.devotion);g.addItem(p,id('life'));fakeStore(g);g.action(0,'offer',id('life'));g.action(0,'offer',id('life'));
 assert.equal(p.it.life,0);assert.equal(p.hp,100);assert.equal(p.followers.length,1);g.action(0,'ready');
 assert(g.pets.some(o=>o.k===5));g.updatePets(.6);assert(g.shots.some(s=>s.pet))
}
{
 const [g,p]=start(Rule.delusion);fakeStore(g);g.action(0,'recall',(g.symbol+1)%4);assert.equal(p.coins,990);
 g.action(0,'recall',g.symbol);assert.equal(p.worn.length,0);g.startWave();fakeStore(g);g.action(0,'recall',g.symbol);
 assert.equal(p.coins,1000);assert.equal(p.worn.length,1)
}
{
 const [g,p]=start(Rule.prestige);fakeStore(g);g.action(0,'vow');g.action(0,'vow');assert.equal(g.oaths,1);
 g.startWave();assert.equal(g.en.filter(e=>e.warden).length,1);const prev=p.coins;g.rewardWave(p);
 assert.equal(p.coins,prev+33+g.wave*3+20);g.startWave();assert.equal(g.en.filter(e=>e.warden).length,1)
}
{
 const [,p]=start(Rule.rebirth,1,{legacy:119});assert.equal(p.it.heartcore,1);
 const [,s]=start(Rule.rebirth);assert.equal(s.worn.length,1);assert.equal(items[s.worn[0]][5],0);
 const [,b]=start(0,1,{legacy:119});assert.equal(b.it.heartcore,0)
}
for(let n=0;n<10;n++){
 const [g,p,s]=start(all,2,{g:n});assert.equal(g.en.length,56);
 assert(g.en.every(e=>e.elite&&e.kind===g.kin&&Number.isFinite(e.hp)&&Number.isInteger(e.biome)));
 for(let i=0;i<780&&g.phase==='play';i++){
  if(i%180===1)g.skill(p);
  for(const actor of [p,s])actor.inv=30;
  g.step(dt,[{x:Math.sin(i/33),y:Math.cos(i/33)},{x:Math.sin(i/27),y:Math.cos(i/27)}])
 }
 assert.equal(g.phase,'play');assert(g.en.length<=swarmLimit+4);
 assert(g.en.every(e=>Number.isFinite(e.hp+e.x+e.y)));
 assert(g.hazardsAt.length<=36);assert(g.shots.length<=450);assert(g.fx.length<=165);
 assert(hasRule(g,'death'));assert.equal(g.rules,all)
}
console.log('All 20 rule effects tested individually. Stacked rules verified across 10 co-op weapon configurations.');
