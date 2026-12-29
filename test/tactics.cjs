'use strict';
// Exercise actual game data and the pure stance solver, without a DOM.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=id=>fs.readFileSync(path.join(__dirname,'../game/'+id+'.js'),'utf8');
function section(id,from,to){
 const source=read(id),a=source.indexOf(from),b=source.indexOf(to,a);
 assert(a!==-1&&b>a,id);return source.slice(a,b)
}
const core=[read('data'),read('game'),read('looks'),
 section('cast','const runPose=','function drawActor('),
 section('wear','function gaitOffset(','function equipmentBounds('),
 section('arsenal','const smoothStep=','const wrappedPaw=')].join('\n');
const names='Game,weapon,hero,Wardrobe,guardSide,weightPose,clubPose,difficulties,extraOptions,formationFor,scorched,emberLife,items,arsenal,skillTrees,bonds,linked,loadoutPlans,completesBond,bondCount,maxhp,attr,devicePoints,rebuildGear,powerColors';
let seed;
const math=Object.assign(Object.create(Math),{random:()=>seed?((seed=seed*16807%2147483647)/2147483647):.64});
const {Game,weapon,hero,Wardrobe,guardSide,weightPose,clubPose,difficulties,extraOptions,formationFor,scorched,
 emberLife,items,arsenal,skillTrees,bonds,linked,loadoutPlans,completesBond,bondCount,maxhp,attr,devicePoints,rebuildGear,powerColors}=
 new Function('Math',core+'\nreturn {'+names+'}')(math);
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b),dt=1/60;
function init(h=2,difficulty=1,wave=1,duo=false){
 const cfg={h,difficulty,world:0,g:0,mode:0,mount:0};
 const g=new Game(cfg,duo?[cfg,{...cfg,h:1}]:[cfg]);
 if(wave!==1){g.wave=wave-1;g.startWave()}
 g.en=[];g.spawnCD=100;g.ps[0].inv=0;
 return [g,...g.ps]
}
// Check every look, both sides, the alternating jab, the heavy punch,
// two-handed grips and the full weight transfer with or without foot motion.
{
 const p=hero({h:2,mount:0,g:0},0),poses=new Set();
 let attempts=0;
 for(let g=0;g<10;g++){
  const w=weapon(g),rest=clubPose(p,w,0);poses.add(JSON.stringify([rest.front,rest.back]));
  if(g===0)assert(rest.dual&&!rest.span&&rest.front.x>0&&rest.back.x<0);
  if(g===5)assert(!rest.dual&&rest.span>0);
  for(let skin=0;skin<6;skin++)for(const motion of [0,1])for(const hand of [-1,1]){
   p.skin=skin;p.motion=motion;p.face=-hand;
   for(let n=1;n<=3;n++)for(const a of [-1.55,-.45,0,.7,1.56]){
    Object.assign(w,{n,at:1,hand,span:.4,a:hand>0?a:Math.PI-a});
    for(const u of [0,.1,.21,.36,.51,.73,.99]){
     const t=1+u*w.span;p.walk=6*u;
     const z=clubPose(p,w,t),lean=weightPose(w,t),[x,y]=Wardrobe.balance[lean];
     assert.equal(guardSide(p,w,t),hand);
     for(const joint of [z.front,z.back]){
      assert(Object.values(joint).every(Number.isFinite));assert(Math.abs(joint.x)<54)
     }
     if(z.span){
      near(z.front.x-z.back.x,Math.cos(z.front.a)*z.span);
      near(z.front.y-z.back.y,Math.sin(z.front.a)*z.span)
     }
     for(const side of [1,-1]){
      const base=Wardrobe.foothold(g+1,side,motion),foot=Wardrobe.foothold(g+1+lean*10,side,motion);
      near(foot.x+x,base.x);near(foot.y+y,base.y)
     }
     attempts++
    }
   }
  }
 }
 assert.equal(poses.size,10);
 console.log(attempts+' mirrored attack poses, rigid grips and planted feet OK.')
}
// Loadout plans refer to real weapons, colours, talents and purchasable item IDs.
assert.equal(bonds.length,10);assert.equal(loadoutPlans.flat().length,23);assert.equal(loadoutPlans[3].length,15);
assert.equal(new Set(bonds.flatMap(b=>b.ids)).size,20);
assert.equal(new Set(loadoutPlans.flat().map(a=>a.pair)).size,10);
for(const plan of loadoutPlans.flat()){
 assert(arsenal(plan.h)[plan.g]&&skillTrees[plan.h][plan.skill]&&items[plan.extra]);
 const b=bonds[plan.pair];assert(powerColors[b.color]);
 const [g,p,q]=init(plan.h,1,1,true);
 const [x,y]=b.ids;assert(x>=0&&y>=0&&!b.ids.includes(plan.extra));
 g.addItem(p,x);g.addItem(q,y);
 assert.equal(bondCount(p,b),1);assert(!linked(p,b.key)&&!linked(q,b.key));assert(completesBond(p,y));
 g.addItem(p,y);assert.equal(bondCount(p,b),2);assert(linked(p,b.key)&&!completesBond(p,y));
 p.it[b.a]=0;rebuildGear(p);assert(!linked(p,b.key))
}
for(const [i,extra] of [3,3,1,2,2].entries()){
 const [g,p]=init(0),b=bonds[i],e=g.spawn(0,54,2);
 p.motion=1;g.addItem(p,b.ids[1]);
 function strike(){
  e.hp=e.max=1e6;e.mark=1;e.ice=2;
  g.hurt(p,e,100,true);
  return e.max-e.hp
 }
 // Keep the base modifier on the same target when testing Finisher.
 if(i===1){p.it.fin=1;p.it.lure=0}
 const plain=strike();
 p.it[b.a]=p.it[b.b]=1;rebuildGear(p);
 near(strike(),plain+extra);
 if(i===4){e.x=p.x+96;near(strike(),plain)}
}
{
 const [g,p]=init(3);
 for(const b of bonds.slice(5))for(const i of b.ids)g.addItem(p,i);
 p.hp=25;g.damage(p,10);assert.equal(p.hp,25+8);
 assert.equal(devicePoints(p),2.5);p.it.mech=0;rebuildGear(p);assert.equal(devicePoints(p),.5);
 const list=[0,1,2,3].map(i=>g.spawn(0,20+i*40,2));
 g.lightning(p,list[0],4,1);
 assert(list[1].hit>0&&list[2].hit>0&&list[3].hit===0);
 p.cd=5;g.pets=[{owner:0,k:4,life:10,cd:0}];g.updatePets(dt);assert.equal(p.cd,4);
 p.xp=0;p.finds=9;g.take(p,{v:0});assert.equal(p.xp,3);
 g.take(p,{v:0},false);assert.equal(p.xp,3);assert.equal(p.finds,10)
}
console.log('23 builds, 10 conditional bonuses, individual ownership and removal OK.');
// Spawn scaling is monotone. Existing enemies are never rescaled mid-fight.
{
 assert.equal(init(0,null)[0].difficulty,1);assert.equal(init(0,0)[0].difficulty,0);
 for(const value of [-1,4,null,1.1,'0'])assert(!extraOptions({difficulty:value}));
 assert.deepEqual(Array.from({length:10},(_,i)=>formationFor(11+i)),[0,1,2,3,4,1,0,3,2,4]);
 let last;
 for(let i=0;i<4;i++){
  const [g,p]=init(0,i),e=g.spawn(0,100,0),hp=e.hp;
  if(last){
   assert(e.hp>last.hp&&e.force>last.force&&e.speed>last.speed);
   assert(difficulties[i].rate>difficulties[i-1].rate&&difficulties[i].warning<difficulties[i-1].warning)
  }
  last=e;p.lv=11;
  const next=g.spawn(0,100,0);
  assert(e.hp===hp&&next.hp>hp&&next.speed>e.speed&&next.force>e.force);
  const [duo,a,b]=init(0,i,1,true);a.lv=1;b.lv=21;
  assert.deepEqual(g.pressure(),duo.pressure());
  const before=g.pressure();g.time=g.dur*.9;
  assert(g.pressure().health>before.health&&g.pressure().force>before.force);
  const boss=g.spawn(0,100,4),base=boss.reload;
  boss.hp=boss.max/2;g.updateEnemy(boss,dt);assert(boss.fury&&boss.reload>base);
  const reload=boss.reload;g.updateEnemy(boss,dt);assert.equal(boss.reload,reload);
  const captain=g.spawn(0,100,0);captain.chief=true;g.hurt(p,captain,1e6);
  assert.equal(g.loot[0].v,5);assert.equal(g.loot[0].g,6)
 }
 for(const i of [0,1,2,3]){
  const [g,p]=init(0,i);g.time=g.dur;
  g.loot=[{x:p.x+500,y:p.y,g:8,v:6,age:0,boost:6},{x:p.x+500,y:p.y,item:0,v:0,g:0,age:0}];
  p.hp=35;g.step(dt,[{}]);assert(g.collection);
  for(let j=0;j<240&&g.collection;j++)g.step(dt,[{}]);
  assert.equal(g.phase,'shop');assert.equal(p.it.power,0);assert.equal(p.scrap[0],3);near(p.hp,42.5);
  near(p.xp,1.8);near(p.coins,36+2.4+difficulties[i].bonus)
 }
}
// Warnings are fixed at launch. Leaving the hazard immediately restores healing.
for(const [difficulty,wave,elite] of [[0,12,true],[1,6,false],[1,6,true],[1,11,true],[2,12,false],[3,20,true]]){
 const [g,p]=init(2,difficulty,wave),source=g.spawn(0,150,3);
 source.gunner=true;source.elite=elite;
 const hot=!!difficulty&&elite&&wave>=11;
 g.bombard(source,p,true);const z=g.shells[0];assert.equal(z.hot,hot);
 p.y+=z.r+1;p.dx=-1;
 const hp=p.hp;g.artillery(z.span-.001);assert.equal(p.hp,hp);
 g.artillery(.002);assert.equal(p.hp,hp);assert(!scorched(g,p));
 p.y=z.y;p.hp=50;g.restore(p,5);assert.equal(p.hp,hot?50:55);
 p.x=z.x-z.r-1;g.restore(p,5);assert.equal(p.hp,hot?55:60);
 g.artillery(emberLife(z));assert.equal(g.shells.length,0);
 for(const where of hot?['inside','gap','line']:['inside','gap']){
  const [test,h]=init(2,difficulty,wave),attacker=test.spawn(0,150,3);
  attacker.gunner=true;attacker.elite=elite;test.bombard(attacker,h,true);
  const shell=test.shells[0];
  if(where==='gap')h.y+=shell.r+1;
  if(where==='line')h.x+=shell.gap;
  test.artillery(shell.span+.01);assert.equal(h.hp<maxhp(h),where!=='gap')
 }
}
{
 const [g,p]=init(2,1,2),e=g.spawn(0,115,1);
 e.rush=true;g.updateEnemy(e,dt);const a=e.dash.a;
 p.y+=100;for(let k=0;k<30;k++)g.updateEnemy(e,dt);
 assert.equal(e.dash.a,a);for(let k=0;k<60;k++)g.updateEnemy(e,dt);
 assert(!e.dash);assert.equal(p.hp,maxhp(p))
}
console.log('Difficulty, party level, wave heat, bosses, rewards, dodge lanes and hot ground OK.');
// A broad threshold catches a return of effortless idle farming without
// prescribing exact RNG outcomes for future balance adjustments.
let idle=0,moving=0;const breakdown=Array.from({length:5},()=>[0,0]);
for(const move of [0,1])for(let h=0;h<5;h++)for(let arm=0;arm<10;arm++){
 seed=19133+h*9401+arm*571;
 const cfg={h,g:arm,difficulty:1,mount:h===2?arm%3:0,mode:0,world:0},game=new Game(cfg,[cfg]);
 for(let step=1;step<=1560&&game.phase==='play';step++){
  const a=step*.018+arm*1.45;
  game.step(dt,[move?{x:Math.cos(a),y:Math.sin(a)}:{}])
 }
 if(game.phase==='shop'){breakdown[h][move]++;if(move)moving++;else idle++}
}
assert(idle<=12&&moving>=36&&moving-idle>=28,JSON.stringify({idle,moving,breakdown}));
console.log('Normal wave 1, no ability, 50 starts per style: '+idle+' idle, '+moving+' moving survived.');
