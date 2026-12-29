'use strict';
// Focused checks on production rules. No network, browser or save files.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'../game/'+k+'.js'),'utf8');
const math=Object.assign(Object.create(Math),{random:()=>.42});
const {Game,Rule,profileOf,baseValue,unlockNode,prestigeGain,rebirth,trainingCard,validCard,
 crewIds,knowsCrew,gearRanks,fieldCombos,fieldKey,gasHeal,elementalPower,rebuildGear,
 crownSlot,crownStart,dangerStep,difficulties,schools,fieldWave}=
 new Function('Math',read('data')+'\n'+read('game')+'\nreturn {Game,Rule,profileOf,baseValue,unlockNode,prestigeGain,rebirth,trainingCard,validCard,crewIds,knowsCrew,gearRanks,fieldCombos,fieldKey,gasHeal,elementalPower,rebuildGear,crownSlot,crownStart,dangerStep,difficulties,schools,fieldWave}')(math);
const dt=1/60,near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' vs '+b);
const wallet=()=>profileOf({sparks:1e5});
function learn(a,node){
 for(let j=0;j<5;j++)assert(unlockNode(a,3,'perk',node));
 assert(!unlockNode(a,3,'perk',node))
}
function ready(a=wallet(),mode=0,difficulty=1,rules=0){
 const c={h:3,world:0,g:0,mount:0,view:{w:360,h:800},mode,difficulty,rules,card:trainingCard(a,3)};
 assert(validCard(c.card));
 const g=new Game(c,[c]),p=g.ps[0];
 g.en=[];g.pets=[];g.lab=null;p.autoIn=99;p.ws[0].cd=99;p.inv=0;
 return [g,p]
}
function dummy(g,x,y=0){
 const p=g.ps[0],e=g.spawn(0,0,0);
 return Object.assign(e,{x:p.x+x,y:p.y+y,hp:1e5,max:1e5})
}
{
 const a=wallet();
 for(let i=0;i<3;i++){
  const cash=a.sparks;
  for(let r=1;r<=100;r++){
   assert(unlockNode(a,3,'core',i));assert(baseValue(i,r)-baseValue(i,r-1)>=2)
  }
  assert(!unlockNode(a,3,'core',i));assert.equal(cash-a.sparks,700)
 }
 assert.equal(prestigeGain(a),60);assert(rebirth(a));assert.deepEqual(a.core,[0,0,0]);
 assert.equal(a.cores,60);assert(!rebirth(a));
 const old=profileOf({core:[4,1,3],forks:[[],[],[],[511]]});
 assert.deepEqual(old.core,[5,1,3]);assert.equal(old.sparks,4);assert.equal(old.perks[3][0],5);
 assert.deepEqual(profileOf(old),old);assert(rebirth(old));assert.deepEqual(old.core,[0,1,3]);
 assert.equal(old.perks[3][0],5);assert.equal(old.forks[3][0],511)
}
const a=wallet();
assert.deepEqual(crewIds.map((_,i)=>knowsCrew(a.path[3],i)),[true,false,false,false,false]);
assert(!validCard({...trainingCard(a,3),maneuver:4}));
for(let r=1;r<=10;r++){
 assert(unlockNode(a,3,'perk',r<=5?0:1));
 for(let i=0;i<5;i++)assert.equal(knowsCrew(a.path[3],i),!i||r>=gearRanks[i])
}
for(let k=0;k<5;k++){
 a.maneuver=k;const [g,p]=ready(a),e=dummy(g,55),other=dummy(g,75),far=dummy(g,400);
 p.fields=[];p.gardens=[];const startX=p.x;
 assert.equal(p.maneuver,k);g.steer(p,{x:1},dt);
 e.dash={};g.shots=[{enemy:true,from:e.id,t:1},{enemy:true,from:far.id,t:1}];
 g.skill(p);assert(p.inv>0&&p.cd>0);
 if(!k){
  for(let t=0;t<48;t++){g.t+=dt;g.updateHero(p,{x:1},dt)}
  near(p.x-startX,344);near(p.flight,0);assert(e.fire>0&&e.hp<e.max);assert.equal(far.hp,far.max)
 }else if(k<=3){
  assert.equal(e.dash,undefined);assert.deepEqual(g.shots.map(s=>s.from),[far.id]);
  const clock=['','airUntil','blindUntil','charmedUntil'][k];
  near(e[clock]-g.t,k+1);assert(!far[clock]);
  const x=e.x,hp=other.hp;g.updateEnemy(e,dt);
  if(k===3)assert(e.poison>0&&other.hp<hp);
  else{near(e.x,x);assert(!e.target)}
 }else{
  const hit=e.max-e.hp;assert(hit>0);assert.equal(p.whips,4);
  for(let t=0;t<59;t++){g.t+=dt;g.pilotStep(p,dt)}
  near(e.max-e.hp,5*hit);assert.equal(p.whips,0);assert(e.knx>0);assert.equal(far.hp,far.max)
 }
 g.action(0,'pause');p.talents=[4,4,4];g.action(0,'ultimate',1);assert(!p.ultimate)
}
{
 const combos=new Set();
 for(let s=0;s<5;s++)for(let q=s+1;q<5;q++){
  const a=wallet();learn(a,s*15);learn(a,q*15);
  assert.deepEqual(a.fields,[s,q]);const [g,p]=ready(a);p.hp=20;
  const e=dummy(g,18);
  assert.equal(p.gardens.length,2);const key=fieldKey(p);combos.add(key);
  for(let j=0;j<90;j++){g.t+=dt;g.gardenStep(p,dt)}
  assert.equal(p.bloom.key,key);assert(p.bloom.inside);assert(e.hp<e.max);assert(p.hp>=26);
  if(key===1){assert.equal(p.hp,26+gasHeal(p));assert(e.fire>0)}
  const hp=p.hp,until=p.fieldReady;
  g.refreshBattery(p);near(p.fieldReady,until);
  p.x+=500;
  for(let j=0;j<60;j++){g.t+=dt;g.gardenStep(p,dt)}
  near(p.hp,hp)
 }
 assert.equal(combos.size,10);assert.equal(Object.keys(fieldCombos).length,10)
}
for(let s=0;s<schools.length;s++)for(let q=0;q<schools.length;q++)if(s!==q){
 const [,p]=ready();
 p.it['focus'+q]=1;p.it['link'+s+q]=1;rebuildGear(p);
 assert.equal(elementalPower(p,s),4);assert.equal(elementalPower(p,q),4);
 p.it['link'+q+s]=1;rebuildGear(p);
 // A conversion can use an item's own flat stat but never its derived damage.
 assert.equal(elementalPower(p,s),4);assert.equal(elementalPower(p,q),6)
}
for(let mode=0;mode<=2;mode++)for(let d=0;d<difficulties.length;d++){
 const [g]=ready(wallet(),mode,d,Rule.honor);
 const start=[10,20,5][mode];assert.equal(crownStart(g),start);
 for(let j=1;j<start;j++){
  g.d=g.wave=j;g.t=(j-1)*dangerStep;assert(!crownSlot(g));
  const e=dummy(g,180);g.decorate(e);assert(!e.elite&&!e.chief)
 }
 g.t=(start-1)*dangerStep;g.d=g.wave=start;
 if(mode===2)assert.equal(fieldWave(g),start);
 assert(crownSlot(g));const first=dummy(g,180);g.decorate(first);assert(first.elite);
 assert(!crownSlot(g));g.en=[];assert(!crownSlot(g));
 g.t+=12;assert(crownSlot(g));
}
console.log('Workshop OK · core ×300, 5 maneuvers, 10 field reactions, 20 directed conversions, elite gates');
