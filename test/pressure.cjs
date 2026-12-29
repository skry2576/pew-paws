'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync(path.join(__dirname,'..','game',k+'.js'),'utf8');
const rng=Object.assign(Object.create(Math),{random:()=>.5});
const {Game,Rule,meleeRange,weapon,shieldPct,dodgePct,maxhp,swarmLimit,scorched,
 overheatAt,onRail,railWidth,wardTime,fireDuration,endlessDepth,visibleEnemy}=new Function('Math',
 read('data')+'\n'+read('game')+'\nreturn {Game,Rule,meleeRange,weapon,shieldPct,dodgePct,maxhp,swarmLimit,scorched,overheatAt,onRail,railWidth,wardTime,fireDuration,endlessDepth,visibleEnemy}')(rng);
const dt=1/60,near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
function arena(wave,mode=2,difficulty=1,count=1,rules=0){
 const cfg={h:2,g:0,mount:0,world:0,difficulty,mode,rules};
 const g=new Game(cfg,Array(count).fill(cfg));
 if(wave>1){g.wave=wave-1;g.startWave()}
 g.en=[];g.lab=null;g.spawnCD=999;
 for(const p of g.ps)p.inv=0;
 return [g,...g.ps]
}
// Verify exact doubling after rounding, independent of stance, bonuses,
// weapon slot, rarity and the presence of a temporary second strike.
{
 const base=[59,77,112,86,64,83,69,76,65,79];
 const [g,p]=arena(1);
 for(const stance of [0,1,2])for(const range of [-100,0,57,1e6])for(let i=0;i<10;i++){
  p.mount=stance;p.up.range=range;const w=weapon(i,i%7);
  const old=Math.round((base[i]+Math.min(16,Math.max(-6,range*.12)))*(stance===2?1.18:1));
  assert.equal(meleeRange(p,w),2*old);
  g.en=[];const inside=g.spawn(0,2*old-1,0),outside=g.spawn(0,2*old+14,0);
  g.strike(p,{g:i,a:0,n:1,off:true,crit:false,side:1});
  assert(inside.hp<inside.max&&outside.hp===outside.max);
  assert.equal(g.fx.findLast(f=>f.k==='cut').b,old*2)
 }
}
// Ordinary shots use a single narrow line, even on early waves with Honor.
for(const w of [1,6,10,11,16,32,61]){
 for(const difficulty of [0,1,2,3]){
  const [g,p]=arena(w,2,difficulty);
  g.time=g.nextShell;g.reinforcements();
  const first=g.shells[0],gunner=g.en.find(e=>e.gunner);
  assert(gunner);assert.equal(!!gunner.elite,w>=11);
  assert.equal(first.hot,w>=11&&difficulty>0);
  assert.equal(first.beam,w>=11&&difficulty===0);
  g.time=g.nextShell;g.reinforcements();assert.equal(g.shells.at(-1).hot,false);
  const plain=g.spawn(0,100,3);g.bombard(plain,p,true);assert.equal(g.shells.at(-1).hot,false)
 }
}
{
 const [g,p]=arena(10,2,1,1,Rule.honor);
 const e=g.spawn(0,146,3);e.gunner=true;g.bombard(e,p,true);
 const z=g.shells[0];assert(!z.hot&&onRail(p,z));
 p.y+=railWidth+1;e.y=p.y;e.hp=0;assert(!onRail(p,z));
 const hp=p.hp;g.artillery(z.span+dt);g.artillery(.2);
 assert.equal(p.hp,hp);assert.equal(g.shells.length,0);assert(!scorched(g,p));
 g.bombard({...e,hp:1},p);g.artillery(z.span);const after=p.hp;
 assert(after<hp);p.inv=0;g.artillery(.08);assert.equal(p.hp,after)
}
// On Walk, a veteran's narrow beam never burns the ground or blocks
// recovery. Crossing its edge avoids all remaining pulses.
{
 const [g,p]=arena(11,2,0);g.time=g.nextShell;g.reinforcements();
 const z=g.shells[0];assert(z.beam&&!z.hot);
 p.hp=50;p.inv=30;g.artillery(z.span);
 for(let i=0;i<260;i++)g.artillery(dt);
 assert(!scorched(g,p)&&p.heat>fireDuration);
 g.restore(p,4);assert.equal(p.hp,54);
 const a=Math.atan2(z.y-z.oy,z.x-z.ox);
 p.x-=Math.sin(a)*(railWidth+2);p.y+=Math.cos(a)*(railWidth+2);p.inv=0;
 for(let i=0;i<240;i++)g.artillery(dt);
 assert.equal(p.heat,0);assert.equal(p.hp,54);assert.equal(g.shells.length,0)
}
// Overlapping disks count time once. Entering an old disk late has the same
// grace period as entering a fresh one. A clean exit re-enables healing.
{
 const [g,p,q]=arena(11,2,1,2);
 const e=g.spawn(0,180,3);e.elite=e.gunner=true;p.inv=q.inv=30;
 g.bombard(e,p);g.bombard(e,p);
 g.artillery(g.shells[0].span);for(let j=0;j<60;j++)g.artillery(dt);
 assert(p.heat>=1&&p.heat<1.1);assert.equal(q.heat,0);
 q.x=p.x;for(let j=0;j<53;j++)g.artillery(dt);
 assert(p.heat>=overheatAt&&q.heat<1);
 p.hp=57;g.restore(p,5);assert.equal(p.hp,57);
 p.x+=96;g.artillery(dt);assert.equal(p.heat,0);g.restore(p,5);assert.equal(p.hp,62);
 p.x=q.x;g.artillery(dt);near(p.heat,dt);
 for(let j=0;j<120;j++)g.artillery(dt);
 assert.equal(g.shells.length,0);assert.equal(q.heat,0);
 p.heat=fireDuration;g.startWave();assert.equal(p.heat,0)
}
{
 const [g,p]=arena(15);p.up.armor=80;p.up.evade=80;
 assert.equal(shieldPct(p),75);assert.equal(dodgePct(p),70);
 const hp=p.hp;g.damage(p,80);assert.equal(p.hp,hp);
 p.inv=0;g.damage(p,80,true);assert.equal(p.hp,hp-50);
 g.damage(p,80,true);assert.equal(p.hp,hp-50);
 p.inv=0;p.it.shield=1;g.damage(p,80,true);assert(p.guard>0&&p.hp===hp-50);
 p.inv=0;g.skill(p);g.damage(p,80,true);assert.equal(p.hp,hp-50);
 p.inv=0;p.boosts[3]=1;g.damage(p,80,true);assert.equal(p.hp,hp-50)
}
// Actual damage-over-time ticks under stacked multipliers. The stated
// percentages must be applied once and must use remaining HP.
for(const role of ['grunt','heavy','elite','chief','boss']){
 const [g,p]=arena(20),e=g.spawn(0,100,role==='boss'?4:role==='heavy'?2:0);
 e.elite=role==='elite';e.chief=role==='chief';e.hp=100000;e.max=200000;
 p.up.dmg=420;p.up.elem=390;p.it.fin=4;p.it.quartz=3;p.glass=true;
 e.mark=2;e.ice=2;p.it.ember=1;g.ignite(p,e,0);g.updateEnemy(e,dt);
 near(e.hp,role==='grunt'?98500:99850);
 const before=e.hp;p.it.abyss=1;g.hurt(p,e,0,true);
 near(e.hp,before*(role==='grunt'?.97:.997))
}
// Fixed party, same world and formation. Test beyond the last movement,
// spawn and level caps, plus the transition from Journey to Endless.
{
 let prev;
 for(const n of [11,21,31,41,51,81,101,201,501,1001]){
  const [g,p]=arena(n);p.lv=100;g.world=0;
  const e=g.spawn(0,130,0),v=g.pressure();
  assert.equal(g.max,Infinity);
  if(prev){
   assert(e.hp>prev.e.hp&&e.force>prev.e.force);
   if(n>21)assert(e.reload>prev.e.reload&&e.speed>prev.e.speed&&v.pace>prev.v.pace)
  }
  prev={e,v}
 }
 const [g]=arena(40,1);assert.equal(endlessDepth(g.mode,40),0);
 g.phase='won';g.action(0,'extend');g.action(0,'ready');
 assert(g.mode===2&&g.max===Infinity&&g.wave===41&&g.world===0);
 assert(g.pressure().reload>1);
 const [full,p]=arena(41);full.time=full.nextShell;full.spawnCD=0;
 for(let j=0;j<swarmLimit;j++)full.spawn(0,260,j?0:3);
 full.step(dt,[{}]);assert.equal(full.en.length,swarmLimit);
 assert.equal(full.shells.length,1);assert(onRail(p,full.shells[0]));
}
for(const mode of [0,1,2]){
 const [g,p]=arena(mode===0?20:25,mode);
 const e=g.spawn(0,180,4);g.hurt(p,e,e.max*5);
 if(mode!==2){assert(e.hp<=0);continue}
 near(e.hp,e.max*.5);near(visibleEnemy(e).ward,wardTime);
 for(let j=0;j<60*wardTime-1;j++)g.updateEnemy(e,dt);
 assert(e.fury);g.hurt(p,e,e.max);near(e.hp,e.max*.5);
 g.updateEnemy(e,dt);g.updateEnemy(e,dt);g.hurt(p,e,e.max);assert(e.hp<=0)
}
// This reproduces a speed-stacked tank circling forever outside melee reach.
{
 const [g,p]=arena(80);p.up.pace=270;p.inv=1000;g.time=g.dur;g.bossIn=false;
 const boss=g.spawn(0,325,4);boss.ward=0;boss.ice=60;
 let closest=1000;
 for(let i=0;i<360;i++){
  g.step(dt,[{x:Math.cos(i*.018),y:Math.sin(i*.018)}]);
  closest=Math.min(closest,Math.hypot(p.x-boss.x,p.y-boss.y))
 }
 assert(closest<meleeRange(p,p.ws[0]));assert(g.volley>=1);
 assert(boss.hp<boss.max&&p.hp===maxhp(p));
}
console.log('Doubled melee reach, late elite fire, co-op heat, percentage relics, endless scaling and overtime OK.');
