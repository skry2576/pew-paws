'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=k=>fs.readFileSync(path.join(__dirname,'..','game',k+'.js'),'utf8');
let seed=77191;
const math=Object.assign(Object.create(Math),{random:()=>((seed=seed*16807%2147483647)/2147483647)});
const {Game,Rule,grip,weapon,maxhp,rangedWave,fireDuration,onRail,scorched,swarmLimit}=
 new Function('Math',read('data')+'\n'+read('game')+'\nreturn {Game,Rule,grip,weapon,maxhp,rangedWave,fireDuration,onRail,scorched,swarmLimit}')(math);
const dt=1/60;
const make=(h=0,wave=1,difficulty=1,rules=0,world=0,duo=false)=>{
 const q={h,g:0,world,rules,difficulty,mount:0,mode:2},g=new Game(q,duo?[q,q]:[q]);
 if(wave>1){g.wave=wave-1;g.startWave()}
 return [g,...g.ps]
};
assert.equal(rangedWave,6);
let count=0;
for(let wave=1;wave<=5;wave++)for(let difficulty=0;difficulty<4;difficulty++)for(let world=0;world<4;world++)
 for(const rules of [0,Rule.honor,Rule.kin,Rule.dissonance|Rule.vengeance,Rule.swarms]){
  const [g,p]=make(1,wave,difficulty,rules,world,!!(world%2));
  g.time=1;g.reinforcements();g.time=g.dur*.45;g.ruleStep(dt);
  for(let j=0;j<13;j++){g.time=g.dur*(.46+j*.04);g.reinforcements()}
  assert(!g.en.some(e=>e.kind===3||e.gunner||e.dash||e.rush));
  assert(g.en.length<=swarmLimit);
  for(const e of g.en){e.cd=e.shoot=0;g.updateEnemy(e,dt)}
  assert(!g.en.some(e=>e.target));assert(!g.shots.some(s=>s.enemy));assert(!g.shells.length);
  const foe=g.spawn(0,112,3,true);foe.shoot=0;g.updateEnemy(foe,dt);
  g.bombard(foe,p);assert(!g.shells.length);assert(!g.shots.length);
  if(wave===5){
   const e=g.spawn(0,148,4);e.shoot=0;g.updateEnemy(e,dt);
   assert(g.shots.length&&g.shots.every(s=>s.enemy&&s.from===e.id));
   g.hurt(p,e,e.max*2);assert(!g.shots.length)
  }
  count++
 }
console.log(count+' contact-only openings, all worlds, difficulties, party sizes, artifacts and boss exception OK.');
for(const wave of [6,11,19,40])for(const difficulty of [0,1,2,3]){
 const [g,p]=make(0,wave,difficulty);g.en=[];p.inv=0;
 const a=g.spawn(0,90,3),b=g.spawn(1,92,3);
 for(const e of [a,b]){e.shoot=0;g.updateEnemy(e,dt);e.elite=e.gunner=true;g.bombard(e,p,true)}
 assert.equal(g.shots.length,2);assert.equal(g.shells.length,2);
 g.launch(p,p,-1,0,1,false);
 g.hurt(p,a,a.max*2);
 assert.equal(g.shells.length,1);assert.equal(g.shells[0].from,b.id);
 assert.equal(g.shots.length,2);assert(g.shots.some(s=>!s.enemy));
 assert(g.shots.some(s=>s.from===b.id));
 p.inv=10;g.artillery(g.shells[0].span+.18);g.hurt(p,b,b.max*2);
 assert(!g.shots.some(s=>s.enemy));assert.equal(g.shells.length,0);
 assert(!scorched(g,p));assert.equal(p.heat,0);
 // A projectile earlier in this physics tick kills the enemy, so its return
 // shot later in the same loop must never hit the player.
 const z=g.spawn(0,100,3);p.inv=0;g.shots=[];
 g.launch(p,{x:z.x-4,y:z.y},0,2,z.max*2,false);
 g.shots.push({x:p.x,y:p.y,enemy:true,t:1,dx:0,dy:0,n:50,from:z.id});
 g.bullets(dt);assert(z.hp<=0);assert.equal(p.hp,maxhp(p));assert(!g.shots.some(s=>s.enemy))
}
console.log('Projectile ownership, same-tick cancellation, shells, fire, beams and surviving enemies OK.');
// Forward targets are measured from the moving player. A far-away turret
// cannot fire beyond its own range and must fall back if the sector is empty.
let selected=0;
for(let h=0;h<5;h++)for(let gun=0;gun<50;gun++)for(let mount=0;mount<3;mount++){
 const [g,p]=make(h);g.en=[];p.path.fill(4);p.ws=[weapon(gun)];p.mount=mount;
 const theta=(gun*3+mount)*Math.PI/7;
 p.dx=Math.cos(theta);p.dy=Math.sin(theta);p.motion=1;p.advancing=true;
 const rear=g.spawn(theta+Math.PI,24,0),side=g.spawn(theta+Math.PI*.44,29,0);
 const lead=g.spawn(theta+.25,42,0),other=g.spawn(theta,60,0);
 assert.equal(g.aimEnemy(p,p,91),lead);
 p.advancing=false;assert.equal(g.aimEnemy(p,p,91),rear);
 p.advancing=true;assert.equal(g.aimEnemy(p,p,90,'device',[lead.id]),other);
 assert.equal(g.aimEnemy(p,rear,16),rear);
 assert.equal(g.aimEnemy(p,p,22),null);
 const w=p.ws[0],o=h===3?grip(p,0,0):p;
 if(h===2){g.shoot(p,w,0,dt);assert.equal(w.foe,lead.id)}
 else if(h===3){
  let shot;g.runDevice=(p,v)=>{shot=v};
  for(let k=0;k<18&&!shot;k++)g.shoot(p,w,0,dt);
  assert.equal(shot?.foe,lead.id);
  const fixed={...weapon(gun),x:p.x,y:p.y};
  shot=null;
  for(let k=0;k<18&&!shot;k++)g.operate(p,fixed,0,dt,true);
  assert.equal(shot?.foe,lead.id)
 }else{
  for(let k=0;k<18&&!w.n;k++)g.shoot(p,w,0,dt);
  assert.equal(w.n,1);
  const loc=mount?grip(p,0,0):o;
  const dir=Math.atan2(lead.y-loc.y,lead.x-loc.x);
  assert(Math.cos((mount?w.a:w.bearing)-dir)>.999)
 }
 lead.hp=other.hp=0;assert.equal(g.aimEnemy(p,p,100),rear);selected++
}
{
 const [g,p]=make();g.en=[];const ahead=g.spawn(0,72,0),rear=g.spawn(Math.PI,33,0);
 g.updateHero(p,{x:1,y:0},dt);assert.equal(g.aimEnemy(p,p,150),ahead);
 g.updateHero(p,{x:-1,y:0},dt);assert.equal(g.aimEnemy(p,p,150),rear);
 g.updateHero(p,{},dt);assert.equal(g.aimEnemy(p,p,150),rear)
}
console.log(selected+' aiming loadouts, fixed turrets, orbit mounts, turning and stick release OK.');
