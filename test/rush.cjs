'use strict';
// Fast deterministic checks, independent of the previous version and the UI.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=['data','game'].map(f=>fs.readFileSync(path.join(__dirname,'../game/'+f+'.js'),'utf8')).join('\n');
const random=Object.assign(Object.create(Math),{random:()=>.542});
function verify(){
 const dt=1/60,eq=assert.deepEqual;
 function start(h=0,g=0,difficulty=3,mode=0){
  const a=Game.solo({mode,h,g,world:0,difficulty,mount:0,view:{w:400,h:852}});
  a.en=[];a.spawnCD=999;a.shots=[];a.shells=[];
  return [a,a.ps[0]]
 }
 const item=k=>items.findIndex(a=>a[0]===k);
 function perk(p,...ids){
  p.traits=ids.map(id=>({id,rank:1,points:1,tier:0}));rebuildGear(p)
 }
 function dummy(a,p,d=65,angle=0,kind=0){
  const z=a.spawn(angle,d,kind,true,p);z.hp=z.max=100000;z.speed=0;z.rad=10;return z
 }
 // Both conditions matter: a visible but distant attacker and a nearby
 // attacker just outside of a zoomed-in view must both keep approaching.
 for(const w of [267,400,615]){
  const [a,p]=start();a.d=a.wave=7;a.views=[viewSize({w,h:900})];
  const z=dummy(a,p,80,0,3);z.shoot=0;
  z.y=p.y+350;eq(clearShot(a,z,p),false);
  z.gunner=true;a.bombard(z,p);eq(a.shells.length,0);
  z.x=p.x+126;z.y=p.y;
  eq(clearShot(a,z,p),w>267);
  z.x=p.x+w/2+16;z.gunner=false;a.updateEnemy(z,dt);
  eq(a.shots.length,0);eq(a.shells.length,0);
  z.trait=3;z.eliteCD=0;a.fieldRole(z,p,dt,dist(z,p));eq(a.shots.length,0);
  z.x=p.x+90;z.eliteCD=0;a.fieldRole(z,p,dt,90);
  eq(a.shots.length,6);assert(a.shots.every(o=>o.t*128<=204.01));a.shots=[];
  z.trait=0;z.shoot=0;a.updateEnemy(z,dt);
  eq(a.shots.length,1);assert(a.shots[0].t*116<=214.01);
  z.gunner=true;a.bombard(z,p);eq(a.shells.length,1);assert(railLength(a.shells[0])<=222);
  z.x=p.x+360;a.artillery(dt);eq(a.shells.length,0,'lost line of sight');
  z.x=p.x+105;a.bombard(z,p);eq(a.shells.length,1);
  a.hurt(p,z,1e9);eq([a.shots.length,a.shells.length],[0,0],'dead attacker');
  const heavy=dummy(a,p,121,0,2);heavy.cd=0;heavy.role=7;
  heavy.x=p.x+350;a.updateEnemy(heavy,dt);assert(!heavy.target);
  heavy.x=p.x+88;heavy.cd=0;a.updateEnemy(heavy,dt);assert(heavy.target);
  heavy.x=p.x+330;a.updateEnemy(heavy,dt);assert(!heavy.target);
  const boss=dummy(a,p,265,Math.PI/2,4);
  boss.shoot=0;a.updateEnemy(boss,dt);assert(a.shots.length>=4);
  a.shots=[];boss.y=p.y+290;boss.shoot=0;a.updateEnemy(boss,dt);eq(a.shots.length,0)
 }
 for(let s=0;s<5;s++){
  const group=sumoArms.slice(4*s,4*s+4);
  eq(group.map(g=>kitSchool(2,g)),[s,s,s,s]);
  eq(group.map(sumoForm),[0,1,2,3]);
  const [,owner]=start(2,group[0]);
  owner.ws=group.map(g=>weapon(g));rebuildGear(owner);
  eq(elementalPower(owner,s),ownElement(owner,s),'same school cannot trigger a reaction');
  eq(owner.forceKit.pairs,0);
  for(const [j,g] of group.entries()){
   const [a,p]=start(2,g),w=p.ws[0];
   const targets=[0,.55,Math.PI/2,Math.PI,-Math.PI/2].map(t=>dummy(a,p,75,t));
   const count=new Map(),hit=a.weaponHit.bind(a);
   a.weaponHit=(player,e,...arg)=>{count.set(e.id,(count.get(e.id)||0)+1);return hit(player,e,...arg)};
   if(j===3){
    const r=meleeRange(p,w);w.cd=0;a.pulseAura(p,w,dt);
    w.bloom=6;const base=meleeRange(p,w);assert(base>r*1.45);
    w.r=1;assert(meleeRange(p,w)>base);w.r=0;
    p.ws.push(weapon(15+(s+1)%5));rebuildGear(p);
    assert(meleeRange(p,w)>base);
    perk(p,15,16,17);assert(meleeRange(p,w)>base*1.12)
   }else{
    const lo=attackEdge(p,g),hi=attackEnd(p,g);
    const v={g,a:0,n:13,ids:[],side:1,from:lo,nSwing:1};
    for(let k=0;k<=46;k++)a.kataContact(p,v,lo+(hi-lo)*k/46)
   }
   const hits=targets.map(e=>count.get(e.id)||0);
   assert(hits[0]>=1,'miss at centre '+g);
   if(j===0)assert(hits[1]===1&&!hits[3],'sector '+g+' '+hits);
   if(j===1)eq(hits.slice(1),[0,0,0,0],'thrust '+g);
   if(j>=2)eq(hits,[1,1,1,1,1],'all directions '+g)
  }
 }
 for(const h of roster){
  const [a,p]=start(h),[b,q]=start(h,0,3,1),[c,r]=start(h,0,3,2);
  const ids=a.pool(p),gear=ids.filter(i=>i>=trialStart);
  eq(ids.length,h===4?84:h===0?73:72);eq(gear.length,h===2?23:26);eq(sealCount(p),21);
  assert(!b.pool(q).some(i=>i>=trialStart)&&!c.pool(r).some(i=>i>=trialStart));
  eq(armIds(h,trialRush(q)).length,15);eq(armIds(h,trialRush(r)).length,15);
  const legacy={...p,rushV:undefined,it:{...p.it,speed:1}};eq(sealCount(legacy),15);
  rebuildGear(legacy);eq(generalDamage(legacy),generalDamage(p));
  assert(!a.pool(legacy).some(i=>i>=trialStart));
  eq(rankDamage(p,7),2.4);eq(rankDamage(legacy,7),4.66);
  const delay=cool(p),period=attackPeriod(p,.9),hp=maxhp(p);
  const initial=attackPower(p,p.ws[0],false),base=moveSpeed(p);
  a.addItem(p,item('sauce'));assert(attackPower(p,p.ws[0],false)>initial);
  a.addItem(p,item('rice'));eq(maxhp(p),hp+14);eq(p.hp,hp+14);
  a.addItem(p,item('runnerSocks'));eq(moveSpeed(p),base+(h===2?0:4));
  eq(generalDamage(p),0);
  perk(p,15,16,17);
  eq(skillSize(p),1.06);eq(linger(p),.5);eq(skillTempo(p),5);
  assert(cool(p)<delay&&attackPeriod(p,.9)<period);
  const z=dummy(a,p,80);a.poison(p,z,3);a.ignite(p,z,3);
  eq(z.fire,3.5);eq(z.poison,3.5);
  const old=z.hp;a.afflict(p,z,4);assert(z.blight>3.5);p.lv+=7;a.t+=100;
  assert(a.pressure().health>1.4&&z.hp===old);
  for(const i of gear){a.addItem(p,i);assert(p.it[items[i][0]]>0)}
  assert(Number.isFinite(attackPower(p,p.ws[0])+maxhp(p)+recovery(p)+moveSpeed(p)));
  assert(!trialRush(q)&&!trialRush(r))
 }
 {
  const [a,p]=start(2,15);p.hp-=35;const prior=p.hp;
  a.addItem(p,item('scripture'));a.blasts=[];a.restore(p,14);eq(a.blasts.length,0);
  a.restore(p,1);eq(a.blasts.length,1);a.restore(p,1000);eq(a.blasts.length,2);
  eq(p.hp,prior+53);a.restore(p,1000);eq(a.blasts.length,2);
  const z=dummy(a,p,60);a.addItem(p,item('fruitIce'));a.addItem(p,item('cheese'));
  for(let j=1;j<=12;j++){
   a.weaponHit(p,z,1,false,'melee',false,15);
   eq(z.poison>0,j>=7);eq(z.stasis>0,j===12)
  }
  p.kills=70;a.addItem(p,item('stoker'));const n=weaponPoints(p);
  p.kills+=29;eq(weaponPoints(p),n);p.kills++;eq(weaponPoints(p),n+1);p.kills+=1e5;eq(weaponPoints(p),n+8)
 }
 {
  const [a,p]=start(0),z=dummy(a,p);
  perk(p,18,19,20);p.hp-=15;
  a.take(p,{g:99,v:0});eq(p.hp,maxhp(p)-15);
  a.take(p,{g:1,v:0});eq(p.hp,maxhp(p)-10);
  for(let n=1;n<=6;n++){a.weaponHit(p,z,10,false,'normal',false,0);eq(z.fire>0,n===6)}
  p.inv=0;a.damage(p,10);assert(a.blasts.some(o=>o[3]===140&&o[4]===ripostePower(p)))
 }
 const hp=[0,1,2,3].map(difficulty=>{
  const [a,p]=start(0,0,difficulty);
  return [[0,1],[60,5],[120,9],[300,21]].map(([t,l])=>{
   a.t=t;p.lv=l;return Math.round(a.spawn(0,60,0,true,p).max)
  })
 });
 eq(hp,[[23,33,48,133],[31,43,63,174],[40,56,81,225],[52,73,106,293]]);
 console.log('Rush 2.7: 3 zooms, live and cancelled fire, 20 hit patterns, 26 relics, 21 passives, HP budget and old rules OK')
}
new Function('Math','assert',src+'\n;('+verify.toString()+')()')(random,assert);
