// Exercise simulation data and effects without browser APIs or network access.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
let rng=.62;
const math=Object.assign(Object.create(Math),{random:()=>rng});
const {Game,items,training,tiers,rankLabel,rankTier,powerColors,attr,rollTier,drawItem,weapon,
 maxhp,critPct,shieldPct,dodgePct,machine,devicePoints,weaponPoints,cutMs,need}=new Function('Math',read('data')+'\n'+read('game')+
 '\nreturn {Game,items,training,tiers,rankLabel,rankTier,powerColors,attr,rollTier,drawItem,weapon,maxhp,critPct,shieldPct,dodgePct,machine,devicePoints,weaponPoints,cutMs,need}')(math);
const config={h:0,g:0,mount:0,mode:2,world:0},dt=1/60;
const id=k=>{const n=items.findIndex(([key])=>key===k);assert(n>=0,k);return n};
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' versus '+b);
function setup(...keys){
 rng=.62;
 const game=new Game(config,[config]),p=game.ps[0];
 game.en=[];game.spawnCD=100;p.inv=0;
 for(const k of keys)game.addItem(p,id(k));
 return [game,p]
}
assert.equal(training.length,16);assert.equal(new Set(training.map(a=>a[0])).size,16);
assert.equal(tiers.length,5);
assert.deepEqual(tiers.map((_,r)=>items.filter(row=>row[5]===r).length),[92,140,88,26,20]);
for(const [key,name,desc,cost,cap,tier,mods,meta] of items){
 assert(name&&desc&&(meta?.mode==='trial'?cost===0:cost>0)&&cap>0&&tiers[tier],key);
 if(mods)for(const k in mods)assert(k==='stridePoint'||training.some(stat=>stat[0]===k),key+' -> '+k)
}
for(let r=0;r<=7;r++){
 assert.equal(rankTier(r),Math.min(4,r));
 assert.equal(rankLabel(r),['I','II','III','IV','V','V +1','V +2','V +3'][r])
}
for(const [wave,chance,fortune,want] of [
 [1,0,500,0],[2,.059,0,1],[2,.06,0,0],[2,.10,100,1],[3,0,1000,1],
 [4,.019,0,2],[4,.02,0,1],[6,0,0,3],[7,0,750,3],[8,.0022,0,4],[8,.0024,0,3],[8,.025,0,2],
 [500,.079,1000,4],[500,.08,1000,3],[500,.17,1000,2],[500,.25,1000,1],[500,.6,1000,0]
]){rng=chance;assert.equal(rollTier(wave,fortune),want)}
assert.equal(drawItem([id('press')],2),undefined);
assert.equal(drawItem([id('plush')],3),id('plush'));
for(const [lv,tier] of [[1,0],[5,1],[10,2],[15,3],[20,3],[25,4],[30,4],[85,4]]){
 const [g,p]=setup();g.phase='upgrade';g.after='play';p.lv=lv;p.spare=1;p.coins=13;
 g.choose(p);assert.equal(p.choices.length,5);
 assert.equal(new Set(p.choices).size,5);
 for(const n of p.choices)assert.equal(n<items.length?items[n][5]:p.grades[n],tier);
 g.action(0,'reroll',0);assert.equal(p.coins,8);assert.equal(p.rerolls,1);
 g.action(0,'reroll',0);assert.equal(p.coins,0);assert.equal(p.rerolls,2);
 g.action(0,'reroll',0);assert.equal(p.rerolls,2);
 g.action(0,'choose',999);assert.equal(p.spare,1);
 g.action(0,'choose',p.choices[0]);assert.equal(g.phase,'play');assert.equal(p.rerolls,0);
}
for(const [j,[key,,values]] of training.entries()){
 assert.equal(values.length,5);
 for(let r=0;r<5;r++){
  const [g,p]=setup();p.lv=5;p.spare=1;g.phase='upgrade';g.after='play';
  const n=items.length+j;p.choices=[n];p.grades={[n]:r};
  g.action(0,'choose',n);near(attr(p,key),values[r]);assert.equal(g.phase,'play');
  if(key==='hp')assert.equal(p.hp,maxhp(p));
  g.addItem(p,id('medal'));p.grades[n]=r;g.train(p,n);near(attr(p,key),values[r]*2.1)
 }
}
{
 const [g,p]=setup('plush','match','straw','tea','amplify','battery','transmit','spring','scale','pearl','clover');
 assert.equal(maxhp(p),115);assert.equal(attr(p,'dmg'),0);assert.equal(attr(p,'harvest'),-2);
 near(attr(p,'regen'),.8);assert.equal(attr(p,'range'),61);assert.equal(attr(p,'haste'),0);
 near(machine(p),1);near(devicePoints(p),.5);near(weaponPoints(p),3);near(cutMs(p),11);
 p.up.evade=100;p.up.crit=100;p.up.armor=100;p.up.drain=100;
 assert.equal(dodgePct(p),70);assert.equal(critPct(p),100);assert.equal(shieldPct(p),75);
 p.spare=1;g.choose(p);
 for(const key of ['drain','armor','crit','evade'])assert(!p.choices.includes(items.length+training.findIndex(a=>a[0]===key)))
}

{
 const [g,p]=setup();g.startWave();assert.equal(g.en.length,28);assert.equal(g.wave,2);
 // First encounters in solo Endless apply the opening HP multiplier.
 for(const e of g.en)near(e.hp,(e.kind===1?20:29)*1.12065*1.12*.82);
 g.spawnCD=0;g.step(dt,[{}]);assert.equal(g.en.length,30);
 // The shop respects the earliest eligible wave, including its paired offer.
 for(const [wave,top] of [[1,0],[2,1],[3,1],[4,2],[5,2],[6,3],[7,3],[8,4]]){
  rng=0;g.wave=wave;p.ws=[weapon(0,3)];g.offers(p);
  assert.equal(p.shop.length,7);
  for(const a of p.shop)assert.equal(a.g!==undefined?a.r:items[a.key][5],top)
 }
}
{
 const [g,p]=setup('locker','tongs','tongs','fare','crown','press','seed');
 p.coins=200;g.phase='shop';rng=0;g.offers(p);assert.equal(p.shop[0].cost,21);
 p.shop=[{key:id('pin'),cost:17},{g:0,r:0,cost:20},{key:id('fare'),cost:20},{key:id('cannon'),cost:42}];
 g.action(0,'buy',0);assert.equal(p.it.pin,2);assert.equal(p.it.locker,0);assert.equal(p.coins,183);
 g.action(0,'buy',1);g.action(0,'merge',0);assert.equal(p.coins,179);assert.equal(p.ws[0].r,1);
 g.action(0,'buy',2);assert.equal(p.shop[3].cost,39);
 p.ws.push(weapon(3));g.rewardWave(p);assert.deepEqual(p.ws.map(a=>a.r),[1,1]);
 assert.equal(p.coins,159+33+3+7);assert.equal(maxhp(p),100);assert.equal(attr(p,'dmg'),.5);
 // Auto-fusion with a full belt still credits the tongs.
 p.shop=[{g:0,r:1,cost:30}];const prev=p.coins;g.action(0,'buy',0);
 assert.equal(p.coins,prev-30+16);assert.equal(p.ws[0].r,2)
}
{
 const [g,p]=setup('vial','mist','wick','lure','flask','relay','venom','fire','heartcore');
 const e=g.spawn(0,50,0),other=g.spawn(0,68,0);e.hp=e.max=5000;
 for(let j=0;j<10;j++)g.poison(p,e,4);
 assert.equal(e.doses,8);assert.equal(e.poison,5);
 e.ice=2;g.ignite(p,e,5);g.ignite(p,e,5);assert.equal(g.blasts.length,1);
 g.hurt(p,e,20,true);assert.equal(e.mark,4);assert.equal(g.fx.at(-1).c,powerColors.crit);
 const before=e.hp;g.hurt(p,e,20);near(before-e.hp,22);
 for(const k of ['fire','poison','ice','shock','blast','normal','melee','mech','plasma']){
  const prev=e.hp;g.hurt(p,e,10,false,k);const f=g.fx.at(-1);
  assert.equal(f.k,'hit');assert.equal(f.c,powerColors[k]);
  near(prev-e.hp,12+(['fire','poison','shock'].includes(k)?3:0))
 }
 g.hurt(p,e,10000);assert(other.emberAt>g.t&&other.poison>0);
 g.t=other.emberAt;g.step(dt,[{}]);assert(other.fire>0)
}
{
 const [g,p]=setup('nurse','tower','mirrorbot','mine','comet','ram');
 p.ws.push(weapon(3,3));g.startWave();g.en=[];p.hp-=30;
 assert.deepEqual(g.pets.map(a=>a.k),[2,3,4]);
 const e=g.spawn(0,48,2);e.hp=e.max=2000;
 g.updatePets(5);near(p.hp,maxhp(p)-24);
 assert(g.shots.some(s=>s.pet&&s.g===3));assert(g.fx.some(f=>f.k==='hit'&&f.c===powerColors.shock));
 p.motion=1;g.equipment(p,1.3);assert.deepEqual(g.traps.map(m=>m.k),[0,1]);
 assert(g.fx.some(f=>f.k==='hit'&&f.c===powerColors.melee));
 e.x=p.x+1;g.trapStep(.3);assert(e.fire>0);
 assert(g.fx.some(f=>f.k==='hit'&&f.c===powerColors.mech));assert.equal(g.traps.length,1)
}
{
 const [g,p]=setup('pillow','mantle','boot','carrot','phoenix','shield','rush');
 const e=g.spawn(0,50,0);p.hp=40;p.charges={evade:19};rng=0;g.damage(p,20);
 assert.equal(p.hp,44);assert.equal(p.dark,1);assert(e.hp<=0);
 assert(g.fx.some(f=>f.k==='float'&&f.c===powerColors.heal));
 assert(g.fx.some(f=>f.k==='float'&&f.c===powerColors.evade&&f.b===2));
 const frozen=g.spawn(0,100,0);rng=.95;p.inv=0;g.damage(p,20);
 assert.equal(p.hp,44);assert(g.fx.some(f=>f.k==='float'&&f.b===4));
 p.inv=0;g.damage(p,20);assert.equal(p.hp,24);assert.equal(p.escape,3);
 assert.equal(frozen.stasis,3);assert(g.fx.some(f=>f.k==='float'&&f.c===powerColors.ouch));
 p.inv=0;g.damage(p,80);assert(p.usedSaves.includes(id('phoenix')));assert.equal(p.it.phoenix,0);assert.equal(p.hp,30);
 p.inv=0;g.damage(p,80);assert.equal(p.hp,0)
}
{
 const [g,p]=setup('juice','bead','acorn','pollen','ribbon');
 p.hp=50;p.finds=23;p.xp=need(p)-1;g.spawn(0,70,1);g.take(p,{v:1,g:0});
 assert.equal(maxhp(p),104);assert.equal(p.hp,56);assert.equal(p.lv,2);
 assert.equal(g.loot[0].pull,true);assert(g.fx.some(f=>f.k==='zap'));
 for(let j=0;j<8;j++)g.hurt(p,g.spawn(0,77,2),300,true);
 assert(g.fx.some(f=>f.k==='float'&&f.c===powerColors.money))
}
{
 const [g,p]=setup('hook','ribbon');
 function kill(kind=0){g.hurt(p,g.spawn(.1,112,kind),1e6,true)}
 for(let i=0;i<70;i++)kill();
 assert.equal(g.loot.length,70);assert.equal(g.loot[2].pull,true);
 g.wave=5;g.startWave();g.en=[];
 for(let i=0;i<60;i++)kill();
 assert.equal(g.loot.length,60);kill();kill();assert.equal(g.loot.length,60);
 kill(4);assert.equal(g.loot.length,61);assert.equal(g.loot.at(-1).g,15);
 kill();assert.equal(g.loot.length,62);
 g.startWave();g.en=[];p.coins=0;p.charges.ribbon=0;
 for(let k=1;k<=16;k++){kill();assert.equal(p.coins,Math.floor(k/8))}
}
{
 const [g,p]=setup();g.phase='upgrade';g.after='shop';p.spare=1;
 p.shop=[{key:id('cannon'),cost:43}];p.choices=[id('fare')];
 g.action(0,'choose',id('fare'));assert.equal(p.shop[0].cost,41)
}
console.log('Gear OK. All 16 × 5 stat rolls, shop gates, saved ranks, combos, pets, statuses and damage colours.');
