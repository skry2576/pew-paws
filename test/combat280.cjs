'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=['data','game'].map(f=>fs.readFileSync(path.join(__dirname,'../game/'+f+'.js'),'utf8')).join('\n');
const random=Object.assign(Object.create(Math),{random:()=>.47});
function check(){
 const start=(mode,h=0,g=0,difficulty=1)=>Game.solo({mode,h,g,difficulty,world:0,mount:0,view:{w:400,h:852}});
 const a=start(0),p=a.ps[0];
 a.en=[];a.crates=[{x:p.x+410,y:p.y}];a.time=a.t=14;a.reinforcements();
 const guards=a.en.filter(e=>e.role===4);
 assert.equal(guards.length,6);
 assert(guards.every(e=>!inView(e,viewRect(a,0))&&e.kind===2&&!e.elite&&e.plates===3));
 assert(guards.every(e=>Math.abs(angle(p,e))>.79));
 for(const e of guards){
  e.x=p.x+50;e.y=p.y;e.cd=0;
  a.updateEnemy(e,1/60);
  assert(!e.target&&!a.shots.length&&!a.shells.length)
 }
 const veteran=start(0,0,0,3),v=veteran.ps[0];
 v.core=[35,35,35];v.echo=[8,10,6];v.path.fill(2);v.study.fill(1);
 const tuned=veteran.pressure();delete v.book.ruleset;
 const previous=veteran.pressure();
 assert(tuned.health<previous.health&&tuned.pace<previous.pace&&tuned.force<previous.force);
 for(const [h,g,current,old] of [[2,3,26,29],[3,10,16,14],[3,17,42,39],[4,7,26,23]]){
  const b=start(0,h,g),q=b.ps[0];
  assert.equal(armDef(q,g).damage,current);
  if(h===3){
   assert.equal(deviceDef(q,g).damage,current);
   q.lv=2;q.spare=1;b.chooseWeapons(q);
   assert.equal(new Set(q.choices).size,4);assert(q.choices.includes(15))
  }
  if(h===4)assert.equal(shotSpec(q,g)[1],current);
  if(h===2)assert.equal(dojoArm(q,g).reach,74);
  delete q.book.ruleset;assert.equal(armDef(q,g).damage,old)
 }
 const siege=start(1),tank=siege.ps[0];
 for(const wave of [3,4,9,10]){
  siege.wave=wave;siege.phase='shop';siege.prepareWave();
  tank.labMenu=[0,1];tank.mutations=[];tank.mutagen=20;
  siege.action(0,'mutate',0);siege.action(0,'mutate',1);
  const limited=wave===4||wave===9;
  assert.equal(tank.mutations.length,limited?1:2);
  assert.equal(tank.mutagen,limited?16:12);
  assert.equal(mutationBlocked(siege,tank),limited)
 }
 siege.wave=4;delete tank.book.ruleset;assert(!limitedLab(siege));
 const g=start(2);
 g.wave=2;g.d=6;g.t=166;
 const normal=initialFlow(g);
 g.route.portal={called:166,state:1};
 assert.equal(initialFlow(g),normal*.85);
 g.route.portal.called=158;
 assert.equal(initialFlow(g),normal);
 g.route.portal.called=166;delete g.ps[0].book.ruleset;
 assert.equal(initialFlow(g),normal);
 console.log('2.8 combat: starter arms, guide, flanking lane, veteran curve, per-wave mutation cap and portal relief OK');
}
new Function('Math','assert',src+'\n;('+check.toString()+')()')(random,assert);
